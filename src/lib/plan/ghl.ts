/**
 * Lectura y escritura mínima en GHL para el plan de cada chica.
 * Mismo token y misma versión de API que /api/plan/lead.
 */

const API = "https://services.leadconnectorhq.com";

// Ids de los campos personalizados de la location (los mismos que escribe /api/plan/lead).
export const CAMPO = {
  pais: "Fa3wIcXiLSVPqSiPh8IT",
  edad: "88m7ssAx938v1EDSUkwy",
  ocupacion: "ZUijgP2DDrGjc7QtABn4",
  dolor_principal: "Qa2YdPWLsrlU1AZxPwkv",
  ig_handle: "HZp3lXGMOGol5cU7RvvW",
  ingresos_actuales: "Y3m8c3leyhSexHnd3fUI",
  objetivo_ingresos: "KEy5615AVTdYDoTLHVLv",
} as const;

// Las preguntas nuevas del plan 2027 (5, 6 y 7) y el código del mensaje de WhatsApp. Creados en GHL
// el 2026-11-30 con «Plan 2027 ·» delante (Carlos). Si uno se deja vacío, ese dato no se guarda y el
// plan sale sin él (sin la cita de la pregunta 7, por ejemplo).
export const CAMPO_2027 = {
  // «Plan 2027 · Experiencia con marcas» (0bYJpIXWORjtlKcx8MN0) ya no se usa desde el 30-11: la pregunta
  // se quitó del quiz. El campo sigue en GHL, sin borrar.
  tiempo_semana: "AnycZpv9ev8H7Y1o48A8", // Plan 2027 · Tiempo a la semana: las horas de la pregunta 5 (contact.plan_2027__tiempo_a_la_semana)
  conseguir_2027: "zkLWlh3Ui2isGQSWq2lK", // Plan 2027 · Qué quiere conseguir en 2027: la 6 (contact.plan_2027__qu_quiere_conseguir_en_2027)
  impedimento_2027: "ydBSg9Z9GkzSWMvMzXDh", // Plan 2027 · Qué le ha impedido: la 7 (contact.plan_2027__qu_le_ha_impedido)
  // Cómo conoció a Ari y desde cuándo la sigue (Carlos, 22-12-2026): una pantalla del formulario.
  como_me_conocio: "4oniIcTj1PpG2g4BgI9X", // contact.como_me_conocio
  me_sigue_desde: "Y3clVB9u6Z7MopKgaB8a", // contact.me_sigue_desde
  codigo_plan: "CxSaAWQ4E16nsBXgcPo4", // Plan 2027 · Código (contact.plan_2027__cdigo)
  // El texto con su enlace para el workflow de WhatsApp (src/lib/plan/whatsapp-2027.ts). Lo escribe
  // /api/plan/lead junto a plan_url; en GHL: {{contact.plan_2027__mensaje_whatsapp}}.
  mensaje_whatsapp: "BjfLqS9JwgjhXde0m8DW", // Plan 2027 · Mensaje WhatsApp
} as const;

export type Ficha = {
  id: string;
  nombre: string; // solo el nombre de pila
  pais: string;
  edad: number | null;
  ocupacion: string;
  dolor: string;
  ingresos: string;
  objetivo: string;
  tags: string[];
  // Plan 2027 (vacías si no se preguntaron o si el campo aún no existe en GHL)
  tiempo?: string; // pregunta 5: las horas a la semana
  texto2027?: string; // pregunta 6: qué quiere conseguir en 2027
  impedimento2027?: string; // pregunta 7: qué se lo ha impedido (puede ir vacía)
  codigo?: string;
};

async function ghl(metodo: string, ruta: string, cuerpo?: unknown) {
  const r = await fetch(API + ruta, {
    method: metodo,
    headers: {
      Authorization: `Bearer ${process.env.GHL_TOKEN}`,
      Version: "2021-07-28",
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    cache: "no-store",
    // Ella está esperando a que cargue su plan: si GHL no contesta, mejor el aviso de
    // «prueba en un minuto» que una página en blanco hasta que Vercel corte la función.
    signal: AbortSignal.timeout(8000),
  });
  const texto = await r.text();
  let datos: Record<string, unknown> = {};
  try {
    datos = JSON.parse(texto || "{}");
  } catch {
    datos = {};
  }
  return { ok: r.ok, status: r.status, datos };
}

type CampoGHL = { id: string; value?: unknown; fieldValue?: unknown };

export async function leerFicha(contactId: string): Promise<Ficha | null> {
  if (!process.env.GHL_TOKEN) throw new Error("plan/ghl: falta GHL_TOKEN");
  const r = await ghl("GET", `/contacts/${contactId}`);
  if (!r.ok) {
    // GHL responde 400 a un id que no existe (comprobado el 2026-10-07): eso sí es «este
    // enlace no vale». Lo demás (401 token caducado, 429 límite, 5xx caído) es temporal y
    // tiene que quedar en el registro: si no, todas verían «enlace no válido» sin rastro.
    if (r.status === 400 || r.status === 404 || r.status === 422) return null;
    throw new Error(`plan/ghl: GHL respondió ${r.status} al leer la ficha`);
  }
  const c = (r.datos as { contact?: Record<string, unknown> }).contact;
  if (!c || (process.env.GHL_LOCATION_ID && c.locationId !== process.env.GHL_LOCATION_ID)) return null;
  const campos = (c.customFields as CampoGHL[] | undefined) || [];
  const v = (id: string) => {
    const f = campos.find((x) => x.id === id);
    const val = f?.value ?? f?.fieldValue;
    return typeof val === "string" ? val.trim() : Array.isArray(val) ? String(val[0] ?? "").trim() : val != null ? String(val) : "";
  };
  const edad = parseInt(v(CAMPO.edad), 10);
  const nombre = String(c.firstName || c.name || "").trim().split(/\s+/)[0] || "";
  return {
    id: contactId,
    nombre: nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase() : "",
    pais: v(CAMPO.pais),
    edad: Number.isFinite(edad) ? edad : null,
    ocupacion: v(CAMPO.ocupacion),
    dolor: v(CAMPO.dolor_principal),
    ingresos: v(CAMPO.ingresos_actuales),
    objetivo: v(CAMPO.objetivo_ingresos),
    tags: ((c.tags as string[] | undefined) || []).map(String),
    tiempo: CAMPO_2027.tiempo_semana ? v(CAMPO_2027.tiempo_semana) : "",
    texto2027: CAMPO_2027.conseguir_2027 ? v(CAMPO_2027.conseguir_2027) : "",
    impedimento2027: CAMPO_2027.impedimento_2027 ? v(CAMPO_2027.impedimento_2027) : "",
    codigo: CAMPO_2027.codigo_plan ? v(CAMPO_2027.codigo_plan) : "",
  };
}

/** Suma etiquetas (nunca sustituye). */
export async function sumarEtiquetas(contactId: string, tags: string[]) {
  return ghl("POST", `/contacts/${contactId}/tags`, { tags });
}

export async function anadirNota(contactId: string, body: string) {
  return ghl("POST", `/contacts/${contactId}/notes`, { body });
}
