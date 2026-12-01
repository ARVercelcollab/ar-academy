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
import { EJEMPLOS, armarPlan2027 } from "./plan-2027";
import { audio2027, mensajeWhatsApp2027, pasoDeInicio2027, tagAudio2027 } from "./whatsapp-2027";


test("audio 5: solo si ya vive de ello (pregunta 1), pase lo que pase en la 3", () => {
  assert.equal(audio2027({ ocupacion: OCUPACION.vive, dolor: PROBLEMA.empezar }), 5);
  assert.equal(audio2027({ ocupacion: OCUPACION.vive, dolor: PROBLEMA.negociar }), 5);
  assert.equal(audio2027({ ocupacion: OCUPACION.vive, dolor: "" }), 5);
});

test("audio 1 a 4: según la pregunta 3", () => {
  const base = { ocupacion: OCUPACION.colabora };
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.empezar }), 1);
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.marca }), 2);
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.negociar }), 3);
  assert.equal(audio2027({ ...base, dolor: PROBLEMA.colaboraciones }), 4);
});

test("audio 1 si no encaja ninguna", () => {
  assert.equal(audio2027({ ocupacion: "", dolor: "" }), 1);
  assert.equal(audio2027({ ocupacion: "Otra cosa", dolor: "Otra cosa" }), 1);
});

test("la etiqueta del audio", () => {
  assert.equal(tagAudio2027(3), "plan 2027 · audio 3");
});

test("el mensaje de los tres planes de ejemplo", () => {
  const msg = (k: number) =>
    mensajeWhatsApp2027({ nombre: EJEMPLOS[k].nombre, objetivo: EJEMPLOS[k].objetivo, dolor: EJEMPLOS[k].dolor });
  assert.equal(
    msg(0),
    `Valentina, aquí tienes tu plan personalizado 2027 🤍\nTu objetivo: de 2.000 € a 5.000 € al mes con tu imagen. Y empiezas por la mentalidad.`,
  );
  assert.equal(
    msg(1),
    `Carolina, aquí tienes tu plan personalizado 2027 🤍\nTu objetivo: de 2.000 € a 5.000 € al mes con tu imagen. Y empiezas por la marca personal.`,
  );
  assert.equal(
    msg(2),
    `Lucía, aquí tienes tu plan personalizado 2027 🤍\nTu objetivo: más de 5.000 € al mes con tu imagen. Y empiezas por las técnicas de casting.`,
  );
});

test("sin objetivo, solo la primera línea; nunca lleva el enlace", () => {
  assert.equal(
    mensajeWhatsApp2027({ nombre: "maría josé", objetivo: "", dolor: PROBLEMA.empezar }),
    `María, aquí tienes tu plan personalizado 2027 🤍`,
  );
  assert.equal(
    mensajeWhatsApp2027({ nombre: "", objetivo: OBJETIVO.extra, dolor: "" }),
    `Aquí tienes tu plan personalizado 2027 🤍\nTu objetivo: de 1.000 € a 2.000 € al mes con tu imagen. Y empiezas por la mentalidad.`,
  );
});

test("el objetivo es el mismo texto que META en /plan, empezando en minúscula", () => {
  const html = readFileSync(path.join(__dirname, "../../../public/plan/index.html"), "utf8");
  const bloque = html.match(/var META=\{([\s\S]*?)\};/);
  assert.ok(bloque, "no está var META en public/plan/index.html");
  const pares = [...bloque[1].matchAll(/"([^"]+)":"([^"]+)"/g)];
  assert.equal(pares.length, 3);
  for (const [, opcion, texto] of pares) {
    const m = mensajeWhatsApp2027({ nombre: "A", objetivo: opcion, dolor: PROBLEMA.empezar });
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

test("la cita es la 7, o la 6 si la 7 está vacía; las reglas miran las dos", () => {
  const f = EJEMPLOS[0];
  const con7 = armarPlan2027(f, "", { previa: true, demo: true, huecos: false });
  assert.equal(con7.cita, f.impedimento2027);
  const sin7 = armarPlan2027({ ...f, impedimento2027: "" }, "", { previa: true, demo: true, huecos: false });
  assert.equal(sin7.cita, f.texto2027);
  // Las dos vacías: sin «Esto me lo contaste tú», y el plan sale igual.
  const sinNada = armarPlan2027({ ...f, texto2027: "", impedimento2027: "" }, "", { previa: true, demo: true, huecos: false });
  assert.equal(sinNada.cita, "");
  assert.equal(sinNada.citaRespuesta, "");
  assert.equal(sinNada.clases.length, 3);
  // Las reglas miran la 6 y la 7 juntas: da igual en cuál de las dos esté cada palabra.
  const caso = (p: ReturnType<typeof armarPlan2027>) => p.clases[p.clases.length - 1].yt;
  const todoEn6 = armarPlan2027({ ...f, texto2027: `${f.texto2027} ${f.impedimento2027}`, impedimento2027: "" }, "", { previa: true, demo: true, huecos: false });
  assert.equal(caso(todoEn6), caso(con7));
  // Carolina: «34 años y dos hijos» está en la 7 y la lleva al caso de Frida (madre, 30 años).
  const c = armarPlan2027(EJEMPLOS[1], "", { previa: true, demo: true, huecos: false });
  const c6 = armarPlan2027({ ...EJEMPLOS[1], impedimento2027: "" }, "", { previa: true, demo: true, huecos: false });
  assert.notEqual(caso(c), caso(c6));
});

test("caso: a la que ya vive de su imagen o ingresa 1.500 € o más, Mar, antes que las reglas de palabras", () => {
  const opts = { previa: true, demo: true, huecos: false };
  const caso = (p: ReturnType<typeof armarPlan2027>) => p.clases[p.clases.length - 1];
  // Ejemplo 3, Lucía: ya vive de ello.
  const lucia = caso(armarPlan2027(EJEMPLOS[2], "", opts));
  assert.equal(lucia.yt, "oP92cnKRY64");
  assert.equal(lucia.porQueTitulo, "Hasta dónde se puede llegar:");
  assert.ok(lucia.porQue.startsWith("ya generas ingresos con tu imagen"));
  // Empieza de cero pero ingresa 1.500 € o más, y habla de vergüenza (la regla daría Laura o Kim): Mar.
  const v = EJEMPLOS[0];
  for (const ingresos of ["Entre 1.500 € y 3.000 €", "Entre 3.000 € y 5.000 €", "Más de 5.000 €"]) {
    assert.equal(caso(armarPlan2027({ ...v, ingresos }, "", opts)).yt, "oP92cnKRY64", ingresos);
  }
  // Por debajo de 1.500 € y sin vivir de ello, las reglas de siempre.
  for (const ingresos of ["Menos de 750 €", "Entre 750 € y 1.500 €"]) {
    assert.notEqual(caso(armarPlan2027({ ...v, ingresos }, "", opts)).yt, "oP92cnKRY64", ingresos);
  }
  // Nunca Alba a quien ya genera ingresos (Alba sale por «negociar»).
  const negocia = armarPlan2027({ ...EJEMPLOS[1], dolor: PROBLEMA.negociar, ingresos: "Más de 5.000 €" }, "", opts);
  assert.notEqual(caso(negocia).yt, "Y579S4qK0BY");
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
  tiempo_semana: "De 5 a 10 horas",
  conseguir_2027: "Trabajar con marcas de moda.",
  impedimento_2027: "No sé a quién escribir.",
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
  assert.ok(campos.find((c) => c.id === "tNATA2ZlyZ95UDQiRrkg")!.value.includes("/plan/"));
  const mensaje = campos.find((c) => c.id === "BjfLqS9JwgjhXde0m8DW")?.value;
  // Las preguntas 5, 6 y 7, en sus campos; la de las marcas ya no se escribe.
  const up = ll.find((l) => l.url.endsWith("/contacts/upsert"))!;
  const cf = (up.cuerpo!.customFields as { id: string; value: string }[]).reduce<Record<string, string>>((o, c) => ((o[c.id] = c.value), o), {});
  assert.equal(cf["AnycZpv9ev8H7Y1o48A8"], "De 5 a 10 horas");
  assert.equal(cf["zkLWlh3Ui2isGQSWq2lK"], "Trabajar con marcas de moda.");
  assert.equal(cf["ydBSg9Z9GkzSWMvMzXDh"], "No sé a quién escribir.");
  assert.equal(cf["0bYJpIXWORjtlKcx8MN0"], undefined);
  const nota = ll.find((l) => l.url.endsWith("/notes"))!;
  const cuerpoNota = String((nota.cuerpo as { body: string }).body);
  // La nota del plan 2027: un enlace (el de la formación) y el de revisar; ni código ni Comunidad.
  const planUrl2027 = campos.find((c) => c.id === "tNATA2ZlyZ95UDQiRrkg")!.value;
  assert.ok(!planUrl2027.endsWith("/comunidad"), planUrl2027);
  assert.ok(
    cuerpoNota.endsWith(
      `\nSu plan (cierre con «¡QUIERO ACCEDER!» y la revisión de su perfil):\n${planUrl2027}\nPara revisarlo sin que cuente como abierto:\n${planUrl2027}?previa=1`,
    ),
    cuerpoNota,
  );
  assert.ok(!/Código|código|Comunidad|muy, muy calificada/.test(cuerpoNota), cuerpoNota);
  assert.ok(cuerpoNota.includes("¿Qué te gustaría conseguir en 2027, específicamente?") && cuerpoNota.includes("Trabajar con marcas de moda."));
  assert.ok(cuerpoNota.includes("¿Y qué te ha impedido conseguirlo hasta ahora?") && cuerpoNota.includes("No sé a quién escribir."));
  assert.equal(
    mensaje,
    `Carolina, aquí tienes tu plan personalizado 2027 🤍\nTu objetivo: de 2.000 € a 5.000 € al mes con tu imagen. Y empiezas por la marca personal.`,
  );
});

test("ruta: la nota del formulario de antes sigue con sus dos enlaces", async () => {
  const ll = await enviar({ ...RESPUESTAS });
  const nota = String((ll.find((l) => l.url.endsWith("/notes"))!.cuerpo as { body: string }).body);
  assert.ok(nota.includes("para la muy, muy calificada"), nota);
  assert.ok(nota.includes("/comunidad"), nota);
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
