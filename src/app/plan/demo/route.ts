import type { Ficha } from "@/lib/plan/ghl";
import { EJEMPLOS, armarPlan2027 } from "@/lib/plan/plan-2027";
import { renderPlan2027 } from "@/lib/plan/render-2027";

export const dynamic = "force-dynamic";

/**
 * El plan 2027 de demostración, SOLO fuera de producción (previews de Vercel y `next dev`).
 *
 *   GET  /plan/demo?ejemplo=1|2|3  → uno de los tres perfiles de ejemplo (src/lib/plan/plan-2027.ts);
 *                                    con &captura=1, sin franja ni huecos (para las capturas de /plan)
 *   POST /plan/demo                → el plan con las respuestas del formulario de /plan, que en la
 *                                    preview no se guardan en ningún sitio: llegan por POST (nada en
 *                                    la URL) desde /plan/gracias y se pintan.
 *
 * En producción, 404: allí el plan sale de la ficha de GHL (/plan/{token}).
 */

const cabeceras = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

function fuera(): Response | null {
  if (process.env.VERCEL_ENV === "production") {
    return new Response("No encontrado", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return null;
}

export async function GET(req: Request) {
  const no = fuera();
  if (no) return no;
  const n = parseInt(new URL(req.url).searchParams.get("ejemplo") || "1", 10);
  const k = Number.isFinite(n) && n >= 1 && n <= EJEMPLOS.length ? n : 1;
  // ?captura=1: el ejemplo sin franja ni huecos, para las imágenes de «Esto es lo que te llega» en /plan.
  const captura = new URL(req.url).searchParams.get("captura") === "1";
  const plan = armarPlan2027(EJEMPLOS[k - 1], "", { previa: true, demo: true, huecos: !captura });
  // &vista=hoja|pasos|niveles: una parte del plan en una pantalla de móvil (las capturas de la cabecera).
  const v = new URL(req.url).searchParams.get("vista");
  const vista = captura && (v === "hoja" || v === "pasos" || v === "niveles") ? v : undefined;
  return new Response(renderPlan2027(plan, { ejemplo: k, limpio: captura, vista }), { status: 200, headers: cabeceras });
}

const txt = (v: FormDataEntryValue | null, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const no = fuera();
  if (no) return no;
  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return new Response("Petición mal formada", { status: 400 });
  }
  const edad = parseInt(txt(fd.get("edad"), 3), 10);
  const ficha: Ficha = {
    id: "demo",
    nombre: (txt(fd.get("nombre"), 80).split(/\s+/)[0] || "").replace(/^./, (c) => c.toUpperCase()),
    pais: txt(fd.get("pais"), 60),
    edad: Number.isFinite(edad) ? edad : null,
    ocupacion: txt(fd.get("ocupacion")),
    dolor: txt(fd.get("dolor")),
    ingresos: txt(fd.get("ingresos")),
    objetivo: txt(fd.get("objetivo")),
    tags: [],
    tiempo: txt(fd.get("tiempo")),
    texto2027: txt(fd.get("texto"), 1500),
    impedimento2027: txt(fd.get("impedimento"), 1500),
    codigo: txt(fd.get("codigo"), 6),
  };
  const plan = armarPlan2027(ficha, "", { previa: true, demo: true, huecos: true });
  return new Response(renderPlan2027(plan), { status: 200, headers: cabeceras });
}
