import { NextRequest, NextResponse } from "next/server";
import { crearPago, redsysConfigurado } from "@/lib/pagos/redsys";
import { nuevoPedido } from "@/lib/pagos/pedido";
import { codificarDatos } from "@/lib/pagos/datos-pedido";
import { producto } from "@/lib/productos";
import { datosNavegador } from "@/lib/meta";
import { normalizaHandle } from "@/lib/plan/instagram";
import { baseDeLaWeb, urlAviso } from "@/lib/pagos/urls";

/**
 * Empieza un pago con el TPV de CaixaBank (Redsys). La página (/pagar/<id> o el formulario de
 * /comunidad) manda el producto y los datos de la clienta; esta ruta los comprueba, saca el precio
 * de src/lib/productos.ts (nunca del navegador) y devuelve el formulario firmado que la lleva a la
 * página de pago de Redsys. Ahí paga con tarjeta o con Bizum y vuelve a /pago/ok o /pago/ko.
 *
 * Aquí todavía no se cobra nada ni se avisa a nadie: eso pasa cuando Redsys confirma el pago
 * (/api/redsys/notificacion).
 */
export async function POST(req: NextRequest) {
  if (!redsysConfigurado()) {
    return NextResponse.json({ error: "El pago no está disponible ahora mismo. Escríbenos a admin@ariannyrivasacademy.com." }, { status: 503 });
  }
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición no válida" }, { status: 400 });
  }
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return NextResponse.json({ error: "Petición no válida" }, { status: 400 });
  }

  const prod = producto(String(cuerpo.producto ?? ""));
  if (!prod) return NextResponse.json({ error: "Ese producto no existe" }, { status: 404 });

  const nombre = String(cuerpo.nombre ?? "").trim().slice(0, 80);
  const email = String(cuerpo.email ?? "").trim().toLowerCase().slice(0, 120);
  const telefono = String(cuerpo.telefono ?? "").replace(/[^\d+]/g, "").slice(0, 20);
  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || telefono.replace(/\D/g, "").length < 6) {
    return NextResponse.json({ error: "Revisa tu nombre, tu correo y tu teléfono." }, { status: 400 });
  }
  if (cuerpo.terminos !== true) {
    return NextResponse.json({ error: "Acepta los términos y condiciones para continuar." }, { status: 400 });
  }
  if (prod.accesoInmediato && cuerpo.renuncia !== true) {
    return NextResponse.json({ error: "Marca la casilla para continuar con el pago." }, { status: 400 });
  }

  const origen = (cuerpo.origen && typeof cuerpo.origen === "object" ? cuerpo.origen : {}) as Record<string, unknown>;
  const utms: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer"]) {
    const v = origen[k];
    if (typeof v === "string" && v.trim()) utms[k.replace("utm_", "")] = v.trim().slice(0, 40);
  }
  const nav = datosNavegador(req, origen.fbclid, origen.ts);
  const pagina = String(cuerpo.pagina ?? "").startsWith("/") ? String(cuerpo.pagina).slice(0, 60) : `/pagar/${prod.id}`;

  const pedido = nuevoPedido(prod.marca);
  const base = baseDeLaWeb(req);
  try {
    const { accion, campos } = crearPago({
      pedido,
      importeCent: Math.round(prod.euros * 100),
      descripcion: prod.concepto,
      titular: nombre,
      nombreComercio: prod.marca,
      urlOk: `${base}/pago/ok?p=${encodeURIComponent(prod.id)}`,
      urlKo: `${base}/pago/ko?p=${encodeURIComponent(prod.id)}`,
      urlNotificacion: urlAviso(base),
      datosComercio: codificarDatos({
        p: prod.id,
        n: nombre,
        e: email,
        t: telefono,
        ...(normalizaHandle(String(cuerpo.instagram ?? "")) ? { i: normalizaHandle(String(cuerpo.instagram ?? "")).slice(0, 30) } : {}),
        ...(cuerpo.renuncia === true ? { r: new Date().toISOString() } : {}),
        ...(Object.keys(utms).length ? { u: utms } : {}),
        nav: { ip: nav.ip, ua: nav.ua.slice(0, 200), fbp: nav.fbp, fbc: nav.fbc },
        pg: pagina,
      }),
    });
    console.log("redsys: pago empezado", pedido, prod.id, prod.euros);
    return NextResponse.json({ accion, campos, pedido, euros: prod.euros });
  } catch (e) {
    console.error("redsys: no se pudo preparar el pago", String(e).slice(0, 200));
    return NextResponse.json({ error: "No hemos podido preparar el pago. Inténtalo de nuevo." }, { status: 500 });
  }
}
