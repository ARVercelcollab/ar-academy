import { GRUPO, altaEnMailerLite } from "@/lib/mailerlite";
import { compradoraEnGHL } from "@/lib/compradora";
import { compraEnMeta, puedeIrAMeta } from "@/lib/meta";
import { redsysEnPruebas, type Resultado } from "@/lib/pagos/redsys";
import type { DatosPedido } from "@/lib/pagos/datos-pedido";
import type { Producto } from "@/lib/productos";

/**
 * Lo que pasa cuando Redsys confirma un pago. Para la Comunidad, lo mismo que hoy hace el aviso de
 * Stripe con el pago único (src/app/api/stripe-webhook/route.ts):
 *
 *   1. Make: el correo con el acceso a Skool. Se espera su respuesta; si falla, se devuelve el
 *      error para que quede en los registros de Vercel (Redsys no reintenta).
 *   2. MailerLite: pasa a «Alumnas Comunidad» (deja de recibir ofertas de la Comunidad).
 *   3. GHL: su ficha, con la etiqueta de compradora, para que las setters la vean.
 *   4. Meta: la compra, con el número de pedido como id (el mismo que usa el píxel en /pago/ok).
 *
 * The Perfect Model, las reservas y la muestra del estudio: como con los enlaces de Stripe, no se
 * avisa a nadie; el pago se ve en Canales (el portal del TPV) y el equipo le escribe.
 *
 * EN PRUEBAS NO SE AVISA A NADIE: con el TPV en pruebas (REDSYS_ENTORNO distinto de «real») solo
 * se escribe en los registros lo que se habría hecho, para que una compra de prueba no dé acceso a
 * Skool ni cuente en Meta. Para probar los avisos de verdad: REDSYS_PRUEBAS_AVISOS=1.
 */
export async function trasElPago(prod: Producto, d: DatosPedido, r: Resultado): Promise<{ ok: boolean; error?: string }> {
  const euros = (r.importeCent ?? Math.round(prod.euros * 100)) / 100;

  if (redsysEnPruebas() && process.env.REDSYS_PRUEBAS_AVISOS !== "1") {
    console.log(
      `redsys [pruebas]: ${r.pedido} pagado (${prod.id}, ${euros} €, método ${r.metodo ?? "?"}).`,
      prod.daComunidad ? "Se habría avisado a Make, MailerLite, GHL y Meta." : "Sin avisos (no es la Comunidad).",
    );
    return { ok: true };
  }

  if (!prod.daComunidad) {
    console.log(`redsys: ${r.pedido} pagado (${prod.id}, ${euros} €). Sin avisos: no es la Comunidad.`);
    return { ok: true };
  }

  // 1 · Make (Skool). El escenario espera los mismos campos que con Stripe.
  let errorMake = "";
  if (process.env.MAKE_WEBHOOK_URL) {
    const url = process.env.MAKE_WEBHOOK_URL;
    const cuerpo = JSON.stringify({
        event: "subscription_created",
        pago: "unico",
        proveedor: "redsys",
        name: d.n,
        email: d.e,
        phone: d.t,
        customerId: null,
        subscriptionId: null,
        plan: "AR Academy",
        amount: euros,
        currency: "EUR",
        stripeEventId: null,
        invoiceId: r.pedido,
        pedido: r.pedido,
        timestamp: new Date().toISOString(),
    });
    const enviar = () =>
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: cuerpo }).catch((e: unknown) => {
        console.error("redsys: Make no respondió", String(e).slice(0, 200));
        return null;
      });
    // Redsys no reintenta el aviso: si Make falla, se prueba otra vez a los 3 segundos. Solo si no
    // contestó o dio error de su lado (5xx); un 4xx no se repite. Make recibe `pedido` para no dar
    // dos accesos si alguna vez le llega dos veces.
    let res = await enviar();
    if (!res || res.status >= 500) {
      await new Promise((ok) => setTimeout(ok, 3000));
      res = await enviar();
    }
    if (!res || !res.ok) errorMake = `Make respondió ${res ? res.status : "sin respuesta"}`;
  } else {
    errorMake = "Falta MAKE_WEBHOOK_URL";
  }
  if (errorMake) console.error(`redsys: ${r.pedido} pagado pero SIN ACCESO A SKOOL: ${errorMake}. Hay que darlo a mano.`);

  // 2, 3 y 4 · No esperan: si fallan, el pago y el acceso no se enteran.
  const tareas: Promise<unknown>[] = [
    altaEnMailerLite({
      email: d.e,
      grupo: GRUPO.alumnasComunidad,
      nombre: d.n,
      etapa: "comunidad",
      consentimiento: "compra comunidad",
    }),
    compradoraEnGHL({
      nombre: d.n,
      email: d.e,
      telefono: d.t,
      edad: null,
      instagram: d.i ?? "",
      euros,
      workshop: false,
      descripcion: prod.concepto,
    }),
  ];
  if (puedeIrAMeta(null)) {
    tareas.push(
      compraEnMeta({
        facturaId: r.pedido,
        euros,
        contenido: "AR Academy",
        email: d.e,
        telefono: d.t,
        nombre: d.n,
        clienteId: d.e,
        navegador: d.nav?.ua ? { ip: d.nav.ip ?? "", ua: d.nav.ua, fbp: d.nav.fbp ?? "", fbc: d.nav.fbc ?? "" } : null,
        pagina: d.pg || "/comunidad",
      }),
    );
  }
  await Promise.allSettled(tareas);
  return errorMake ? { ok: false, error: errorMake } : { ok: true };
}
