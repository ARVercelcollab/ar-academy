import { contactoDeToken } from "./token";
import { leerFicha } from "./ghl";
import { armarPlan } from "./contenido";
import { renderPlan, esc } from "./render";
import { SUBIDA_COMUNIDAD } from "@/lib/comunidad";
import { armarPlan2027 } from "./plan-2027";
import { usarPlan2027 } from "./version";
import { renderPlan2027 } from "./render-2027";

// Hasta el 30-11, todas ven el cierre del workshop y la Comunidad, también con el enlace de la
// formación que ya tengan en el WhatsApp (Carlos, 2026-11-03 y 2026-11-04). Solo la que lleva esta
// etiqueta sigue viendo el de la formación: la muy calificada y las que ya pulsaron para entrar en
// ella. Desde el 1-12, cada enlace vuelve a su cierre.
export const TAG_CIERRE_FORMACION = "plan · cierre formación";

/**
 * GET /plan/{token}            → el plan con el cierre de la formación («¡QUIERO ACCEDER!»); hasta
 *                                el 30-11, el de la Comunidad, salvo con TAG_CIERRE_FORMACION
 * GET /plan/{token}/comunidad  → el mismo plan con el cierre de la Comunidad
 * ?previa=1                    → vista de la setter: no cuenta como abierto ni carga el píxel
 */
export async function servirPlan(req: Request, token: string, cierre: "formacion" | "comunidad") {
  const cabeceras = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer",
  };
  let id: string | null;
  try {
    id = contactoDeToken(token);
  } catch (e) {
    // Sin PLAN_TOKEN_SECRET en Vercel no se puede comprobar ningún enlace.
    console.error("plan/[token]: no se puede comprobar el enlace", String(e).slice(0, 200));
    return new Response(paginaNoEncontrada(true), { status: 503, headers: cabeceras });
  }
  if (!id) return new Response(paginaNoEncontrada(), { status: 404, headers: cabeceras });

  let ficha;
  try {
    ficha = await leerFicha(id);
  } catch (e) {
    console.error("plan/[token]: error leyendo GHL", String(e).slice(0, 200));
    return new Response(paginaNoEncontrada(true), { status: 503, headers: cabeceras });
  }
  if (!ficha) return new Response(paginaNoEncontrada(), { status: 404, headers: cabeceras });

  const previa = new URL(req.url).searchParams.get("previa") === "1";
  if (cierre === "formacion" && Date.now() < SUBIDA_COMUNIDAD && !ficha.tags.includes(TAG_CIERRE_FORMACION)) {
    cierre = "comunidad";
  }
  try {
    // El plan 2027 solo para las que rellenaron el formulario nuevo (etiqueta `plan 2027`); los planes
    // de antes, igual que siempre (src/lib/plan/version.ts). En las previews, siempre el 2027.
    const produccion = process.env.VERCEL_ENV === "production";
    if (usarPlan2027(ficha.tags, produccion)) {
      const html2027 = renderPlan2027(armarPlan2027(ficha, token, { previa, demo: false, huecos: !produccion }));
      return new Response(html2027, { status: 200, headers: cabeceras });
    }
    const html = renderPlan(armarPlan(ficha, token, { previa, cierre }));
    return new Response(html, { status: 200, headers: cabeceras });
  } catch (e) {
    // Un dato de la ficha que las tablas no esperan no puede dejarla ante una página rota.
    console.error("plan/[token]: error armando el plan", (e instanceof Error && e.stack ? e.stack : String(e)).slice(0, 800));
    return new Response(paginaNoEncontrada(true), { status: 500, headers: cabeceras });
  }
}

function paginaNoEncontrada(temporal = false) {
  const msg = temporal
    ? "Ahora mismo no puedo abrir tu plan. Prueba otra vez en un minuto."
    : "Este enlace no es válido. Escríbeme por WhatsApp y te mando el tuyo.";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Tu plan · AR Academy</title>
<style>body{margin:0;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;background:#fff;color:#161616;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center}a{display:inline-block;margin-top:18px;background:#25D366;color:#04240F;padding:14px 22px;text-decoration:none;text-transform:uppercase;font-size:14px}</style></head>
<body><div><p>${esc(msg)}</p><a href="https://wa.me/34722655343?text=${encodeURIComponent("Hola Arianny, quiero mi plan personalizado.")}">Escribir por WhatsApp</a></div></body></html>`;
}
