/**
 * Pruebas de lo que /api/plan/lead deja en GHL para el workflow de WhatsApp del plan 2027: la etiqueta
 * del audio y el texto con su enlace. Sin GHL de verdad: en la de la ruta, fetch está simulado y se
 * mira lo que se habría mandado.
 *
 *   npx --yes tsx --test src/lib/plan/whatsapp-2027.test.ts
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { OBJETIVO, OCUPACION, PROBLEMA } from "./contenido";
import { EJEMPLOS, MARCAS, armarPlan2027 } from "./plan-2027";
import { audio2027, mensajeWhatsApp2027, pasoDeInicio2027, tagAudio2027 } from "./whatsapp-2027";

const URL_PRUEBA = "https://www.ariannyrivasacademy.com/plan/PRUEBA";

test("audio 5: cobra de marcas con regularidad o ya vive de ello, pase lo que pase en la 3", () => {
  assert.equal(audio2027({ ocupacion: OCUPACION.cero, dolor: PROBLEMA.negociar, marcas: MARCAS.regular }), 5);
  assert.equal(audio2027({ ocupacion: OCUPACION.vive, dolor: PROBLEMA.empezar, marcas: MARCAS.nunca }), 5);
  assert.equal(audio2027({ ocupacion: OCUPACION.vive, dolor: "", marcas: "" }), 5);
});

test("audio 1 a 4: según la pregunta 3", () => {
  const base = { ocupacion: OCUPACION.colabora, marcas: MARCAS.alguna };
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.empezar }), 1);
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.marca }), 2);
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.negociar }), 3);
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.colaboraciones }), 4);
});

test("audio 1 si no encaja ninguna", () => {
  assert.equal(audio2027({ ocupacion: "", dolor: "", marcas: "" }), 1);
  assert.equal(audio2027({ ocupacion: "Otra cosa", dolor: "Otra cosa", marcas: "Otra cosa" }), 1);
});

test("la etiqueta del audio", () => {
  assert.equal(tagAudio2027(3), "plan 2027 · audio 3");
});

test("el mensaje de los tres planes de ejemplo", () => {
  const msg = (k: number) =>
    mensajeWhatsApp2027({ nombre: EJEMPLOS[k].nombre, objetivo: EJEMPLOS[k].objetivo, dolor: EJEMPLOS[k].dolor, url: URL_PRUEBA });
  assert.equal(
    msg(0),
    `Valentina, aquí tienes tu plan 2027 🤍\nTu objetivo: de 2.000 € a 5.000 € al mes con tu imagen. Y empiezas por la mentalidad.\n${URL_PRUEBA}`,
  );
  assert.equal(
    msg(1),
    `Carolina, aquí tienes tu plan 2027 🤍\nTu objetivo: de 2.000 € a 5.000 € al mes con tu imagen. Y empiezas por la marca personal.\n${URL_PRUEBA}`,
  );
  assert.equal(
    msg(2),
    `Lucía, aquí tienes tu plan 2027 🤍\nTu objetivo: más de 5.000 € al mes con tu imagen. Y empiezas por las técnicas de casting.\n${URL_PRUEBA}`,
  );
});

test("sin objetivo, sin la línea del medio; el nombre y el enlace van siempre", () => {
  assert.equal(
    mensajeWhatsApp2027({ nombre: "maría josé", objetivo: "", dolor: PROBLEMA.empezar, url: URL_PRUEBA }),
    `María, aquí tienes tu plan 2027 🤍\n${URL_PRUEBA}`,
  );
  assert.equal(
    mensajeWhatsApp2027({ nombre: "", objetivo: OBJETIVO.extra, dolor: "", url: URL_PRUEBA }),
    `Aquí tienes tu plan 2027 🤍\nTu objetivo: de 1.000 € a 2.000 € al mes con tu imagen. Y empiezas por la mentalidad.\n${URL_PRUEBA}`,
  );
});

test("el objetivo es el mismo texto que META en /plan, empezando en minúscula", () => {
  const html = readFileSync(path.join(__dirname, "../../../public/plan/index.html"), "utf8");
  const bloque = html.match(/var META=\{([\s\S]*?)\};/);
  assert.ok(bloque, "no está var META en public/plan/index.html");
  const pares = [...bloque[1].matchAll(/"([^"]+)":"([^"]+)"/g)];
  assert.equal(pares.length, 3);
  for (const [, opcion, texto] of pares) {
    const m = mensajeWhatsApp2027({ nombre: "A", objetivo: opcion, dolor: PROBLEMA.empezar, url: URL_PRUEBA });
    assert.ok(m.includes(`Tu objetivo: ${texto.charAt(0).toLowerCase()}${texto.slice(1)}.`), m);
  }
});

test("el paso de inicio es el «estás aquí» de su plan", () => {
  for (const f of EJEMPLOS) {
    const p = armarPlan2027(f, "", { previa: true, demo: true, huecos: false });
    const aqui = p.ruta.find((s) => s.aqui);
    assert.ok(aqui);
    assert.equal(pasoDeInicio2027(f.dolor).replace(/^(la|las|el|los) /, ""), aqui.nombre.toLowerCase());
  }
});

// ── La ruta, con fetch simulado ──────────────────────────────────────────────────────────────────
type Llamada = { metodo: string; url: string; cuerpo: Record<string, unknown> | null };

async function enviar(cuerpo: Record<string, unknown>): Promise<Llamada[]> {
  process.env.VERCEL_ENV = "production";
  process.env.GHL_TOKEN = "falso";
  process.env.GHL_LOCATION_ID = "LOCPRUEBA";
  process.env.PLAN_TOKEN_SECRET = "prueba-secreta-solo-para-test-0123456789";
  const llamadas: Llamada[] = [];
  globalThis.fetch = (async (entrada: string | URL | Request, init?: RequestInit) => {
    const url = String(entrada instanceof Request ? entrada.url : entrada);
    const c = typeof init?.body === "string" ? JSON.parse(init.body) : null;
    llamadas.push({ metodo: init?.method || "GET", url, cuerpo: c });
    if (url.endsWith("/contacts/upsert")) return Response.json({ contact: { id: "CONTACTOPRUEBA000001", tags: [] } });
    if (url.endsWith("/contacts/search")) return Response.json({ contacts: [] });
    return Response.json({});
  }) as typeof fetch;

  // Lo que pone Next en su servidor antes de cargar las rutas; aquí, a mano.
  const g = globalThis as { AsyncLocalStorage?: unknown };
  g.AsyncLocalStorage ??= (await import("node:async_hooks")).AsyncLocalStorage;
  const { workAsyncStorage } = await import("next/dist/server/app-render/work-async-storage.external.js");
  const { POST } = await import("../../app/api/plan/lead/route");
  const tareas: Promise<unknown>[] = [];
  const almacen = { afterContext: { after: (t: () => Promise<unknown>) => void tareas.push(t()) } };
  const req = new Request("https://www.ariannyrivasacademy.com/api/plan/lead", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://www.ariannyrivasacademy.com" },
    body: JSON.stringify(cuerpo),
  });
  const r = (await workAsyncStorage.run(almacen as never, () => POST(req))) as Response;
  assert.equal(r.status, 200, await r.clone().text());
  await Promise.all(tareas);
  return llamadas;
}

const RESPUESTAS = {
  nombre: "carolina pérez",
  email: "prueba@example.com",
  telefono: "+34600000000",
  pais: "España",
  pais_nombre: "España",
  edad: "29",
  instagram: "",
  ocupacion: OCUPACION.colabora,
  ingresos_actuales: "Entre 750 € y 1.500 €",
  dolor_principal: PROBLEMA.colaboraciones,
  objetivo_ingresos: OBJETIVO.fuente,
  experiencia_marcas: MARCAS.producto,
  tiempo_semana: "De 2 a 5 horas",
  conseguir_2027: "Trabajar con marcas de moda.",
  codigo: "4821",
};

test("ruta: el quiz 2027 deja la etiqueta del audio y el mensaje junto a plan_url", async () => {
  const ll = await enviar({ ...RESPUESTAS, version: "2027" });
  const tags = ll.find((l) => l.metodo === "POST" && l.url.endsWith("/contacts/CONTACTOPRUEBA000001/tags"));
  assert.ok(tags, "no se sumaron etiquetas");
  const lista = (tags.cuerpo as { tags: string[] }).tags;
  assert.ok(lista.includes("plan 2027"));
  assert.ok(lista.includes("plan 2027 · audio 4"), lista.join(", "));
  assert.equal(lista.filter((t) => t.startsWith("plan 2027 · audio")).length, 1);

  const put = ll.find(
    (l) =>
      l.metodo === "PUT" &&
      l.url.endsWith("/contacts/CONTACTOPRUEBA000001") &&
      (l.cuerpo?.customFields as { id: string }[] | undefined)?.some((c) => c.id === "tNATA2ZlyZ95UDQiRrkg"),
  );
  assert.ok(put, "no se escribió plan_url");
  const campos = put.cuerpo!.customFields as { id: string; value: string }[];
  const planUrl = campos.find((c) => c.id === "tNATA2ZlyZ95UDQiRrkg")!.value;
  const mensaje = campos.find((c) => c.id === "BjfLqS9JwgjhXde0m8DW")?.value;
  assert.equal(
    mensaje,
    `Carolina, aquí tienes tu plan 2027 🤍\nTu objetivo: de 2.000 € a 5.000 € al mes con tu imagen. Y empiezas por la marca personal.\n${planUrl}`,
  );
});

test("ruta: el formulario de antes (sin version 2027) no lleva ni audio ni mensaje", async () => {
  const ll = await enviar({ ...RESPUESTAS });
  const tags = ll.find((l) => l.metodo === "POST" && l.url.endsWith("/tags"));
  const lista = (tags!.cuerpo as { tags: string[] }).tags;
  assert.ok(!lista.some((t) => t.startsWith("plan 2027")), lista.join(", "));
  const conMensaje = ll.some((l) => JSON.stringify(l.cuerpo || {}).includes("BjfLqS9JwgjhXde0m8DW"));
  assert.equal(conMensaje, false);
});

test("ruta: fuera de producción no se llama a nadie", async () => {
  process.env.VERCEL_ENV = "preview";
  const llamadas: string[] = [];
  globalThis.fetch = (async (u: string) => {
    llamadas.push(String(u));
    return Response.json({});
  }) as typeof fetch;
  const { POST } = await import("../../app/api/plan/lead/route");
  const r = await POST(
    new Request("https://x.vercel.app/api/plan/lead", { method: "POST", body: JSON.stringify({ ...RESPUESTAS, version: "2027" }) }),
  );
  assert.deepEqual(await r.json(), { ok: true, demo: true });
  assert.equal(llamadas.length, 0);
});
