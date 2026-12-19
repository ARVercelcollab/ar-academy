import { NextRequest, NextResponse } from "next/server";
import { crearPago, redsysConfigurado } from "@/lib/pagos/redsys";
import { leerPagoDeGestion, vueltaCon } from "@/lib/pagos/gestion";
import { baseDeLaWeb, urlAviso } from "@/lib/pagos/urls";

/**
 * Abre el pago de un enlace de la gestión. La chica pulsa «Pagar» en pagar.ariannyrivasacademy.com/<código>,
 * la gestión la manda aquí con el pedido y el importe firmados, y esta página la lleva al banco. Al
 * terminar vuelve a su enlace. El resultado lo da por bueno solo el aviso del banco
 * (/api/redsys/notificacion), nunca la vuelta.
 */
export const dynamic = "force-dynamic";

const escapar = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function pagina(cuerpo: string, status: number) {
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Tu pago · AR Academy</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff;color:#111;font:17px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
main{max-width:22rem;padding:2rem;text-align:center}
h1{font-size:1.35rem;margin:0 0 .5rem}
p{margin:0 0 1.5rem;color:#555}
button{font:inherit;font-weight:600;background:#111;color:#fff;border:0;border-radius:999px;padding:.85rem 1.75rem;cursor:pointer}
</style>
</head>
<body><main>${cuerpo}</main></body>
</html>`;
  return new NextResponse(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

const noSePuede = (status: number, texto: string) => pagina(`<h1>No hemos podido abrir tu pago</h1><p>${escapar(texto)}</p>`, status);

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const leido = leerPagoDeGestion(q.get("datos"), q.get("firma"));
  if ("motivo" in leido) {
    if (leido.motivo === "sin_clave") console.error("redsys: falta GESTION_AVISOS_CLAVE_WEB, no se abre ningún enlace de la gestión");
    if (leido.motivo === "caducado") return noSePuede(410, "Ha pasado un rato desde que pulsaste pagar. Vuelve a abrir tu enlace de pago y pulsa pagar otra vez.");
    return noSePuede(leido.motivo === "sin_clave" ? 503 : 400, "Vuelve a abrir tu enlace de pago. Si sigue sin salir, escríbele a quien te lo mandó.");
  }
  if (!redsysConfigurado()) return noSePuede(503, "El pago no está disponible ahora mismo. Escríbele a quien te mandó el enlace.");

  const { pedido, importeCent, concepto, vuelta } = leido.pago;
  try {
    const { accion, campos } = crearPago({
      pedido,
      importeCent,
      descripcion: concepto,
      titular: "",
      nombreComercio: "AR Academy",
      urlOk: vueltaCon(vuelta, "pagado", pedido),
      urlKo: vueltaCon(vuelta, "rechazado", pedido),
      urlNotificacion: urlAviso(baseDeLaWeb(req)),
    });
    console.log("redsys: pago de un enlace de la gestión empezado", pedido, importeCent);
    const ocultos = Object.entries(campos)
      .map(([n, v]) => `<input type="hidden" name="${escapar(n)}" value="${escapar(v)}">`)
      .join("");
    return pagina(
      `<form id="pago" method="post" action="${escapar(accion)}">${ocultos}<h1>Te llevamos al banco</h1><p>Si no cambia de página en unos segundos, pulsa aquí.</p><button type="submit">Ir a pagar</button></form><script>document.getElementById("pago").submit()</script>`,
      200,
    );
  } catch (e) {
    console.error("redsys: no se pudo preparar el pago de un enlace de la gestión", pedido, String(e).slice(0, 200));
    return noSePuede(500, "Vuelve a abrir tu enlace de pago e inténtalo de nuevo.");
  }
}
