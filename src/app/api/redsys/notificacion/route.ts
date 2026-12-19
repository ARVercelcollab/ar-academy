import { after, NextRequest, NextResponse } from "next/server";
import { verificar, redsysConfigurado, redsysEnPruebas } from "@/lib/pagos/redsys";
import { esPedidoDeEstaWeb } from "@/lib/pagos/pedido";
import { leerDatos } from "@/lib/pagos/datos-pedido";
import { producto } from "@/lib/productos";
import { trasElPago } from "@/lib/pagos/tras-el-pago";
import { avisarGestion, esPedidoDeGestion, insistirEnLaGestion } from "@/lib/pagos/gestion";

// El aviso de Redsys, servidor a servidor (DS_MERCHANT_MERCHANTURL), cuando termina un pago: llega
// por POST como un formulario, con Ds_SignatureVersion, Ds_MerchantParameters y Ds_Signature. Es
// lo único que da un pago por bueno: la vuelta de la clienta a /pago/ok puede no llegar nunca (si
// cierra la pestaña) y la de /pago/ok no avisa a nadie.
// Los 300 segundos son para insistir con la gestión después de haber contestado al banco.
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  if (!redsysConfigurado()) return NextResponse.json({ error: "TPV sin configurar" }, { status: 503 });

  let entrada: Record<string, unknown> = {};
  try {
    const tipo = req.headers.get("content-type") || "";
    if (tipo.includes("application/json")) entrada = await req.json();
    else entrada = Object.fromEntries(new URLSearchParams(await req.text()));
  } catch {
    return NextResponse.json({ error: "Aviso ilegible" }, { status: 400 });
  }

  let r;
  try {
    r = verificar(entrada);
  } catch (e) {
    console.error("redsys: aviso rechazado", String(e).slice(0, 200));
    return NextResponse.json({ error: "Firma no válida" }, { status: 400 });
  }

  // Los enlaces de pago de la gestión: se le reenvía el resultado, pagado o no, y es ella quien apunta el
  // cobro y da de alta a la chica. Con el TPV en pruebas no se le avisa, para no apuntar un cobro
  // inventado en los libros (salvo REDSYS_PRUEBAS_AVISOS=1, con una gestión de prueba).
  if (esPedidoDeGestion(r.pedido)) {
    if (redsysEnPruebas() && process.env.REDSYS_PRUEBAS_AVISOS !== "1") {
      console.log(`redsys [pruebas]: ${r.pedido} ${r.pagado ? "pagado" : "no pagado"}. Se habría avisado a la gestión.`);
      return NextResponse.json({ ok: true });
    }
    const aviso = await avisarGestion(r);
    if (!aviso.ok) after(() => insistirEnLaGestion(r, aviso));
    return NextResponse.json({ ok: aviso.ok }, { status: aviso.ok ? 200 : 500 });
  }

  // El mismo terminal cobra la app del estudio, pero cada pago avisa a la URL de su web: aquí solo
  // llegan los de esta web. Por si acaso, el resto se ignora.
  if (!esPedidoDeEstaWeb(r.pedido)) {
    console.warn("redsys: aviso de un pedido que no es de esta web", r.pedido);
    return NextResponse.json({ ok: true });
  }

  if (!r.pagado) {
    console.log(`redsys: ${r.pedido} no pagado (código ${r.codigo})`);
    return NextResponse.json({ ok: true });
  }

  const d = leerDatos(r.datosComercio);
  const prod = d ? producto(d.p) : null;
  if (!d || !prod) {
    console.error(`redsys: ${r.pedido} pagado pero sin datos del pedido. Hay que mirarlo en Canales.`);
    return NextResponse.json({ ok: true });
  }
  // El importe tiene que ser el del producto: si no, no se da acceso (lo firma la propia web, así que
  // no debería pasar nunca).
  if (r.importeCent !== Math.round(prod.euros * 100)) {
    console.error(`redsys: ${r.pedido} pagado con un importe que no es el de ${prod.id}: ${r.importeCent}`);
    return NextResponse.json({ ok: true });
  }

  const hecho = await trasElPago(prod, d, r);
  return NextResponse.json(hecho.ok ? { ok: true } : { ok: false, error: hecho.error }, { status: hecho.ok ? 200 : 500 });
}
