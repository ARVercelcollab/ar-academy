import { OBJETIVO, OCUPACION, PISTAS_OBJETIVO, PISTAS_PROBLEMA, PROBLEMA, clave, type ClaveObjetivo, type ClaveProblema } from "./contenido";
import { INICIO, MARCAS } from "./plan-2027";

/**
 * Lo que deja preparado /api/plan/lead en la ficha de GHL de cada chica que rellena el quiz del plan
 * 2027, para el workflow que contesta a su WhatsApp «quiero recibir mi plan 2027» (Carlos, 30-11):
 *   1. la etiqueta del audio de Ari que le toca (`plan 2027 · audio N`);
 *   2. el texto con su enlace, en el campo «Plan 2027 · Mensaje WhatsApp»
 *      ({{contact.plan_2027__mensaje_whatsapp}}).
 * Las dos salen de sus respuestas, tal cual llegan del formulario. Pruebas: whatsapp-2027.test.ts.
 */

export type Audio2027 = 1 | 2 | 3 | 4 | 5;

export const tagAudio2027 = (n: Audio2027) => `plan 2027 · audio ${n}`;

// Pregunta 3 → audio, si no le toca el 5.
const AUDIO_PROBLEMA: Record<ClaveProblema, Audio2027> = { empezar: 1, marca: 2, negociar: 3, colaboraciones: 4 };

/**
 * El audio, en este orden:
 *   5 · cobra de marcas con regularidad (pregunta 5) o ya vive de ello (pregunta 1);
 *   1 a 4 · según la pregunta 3: por dónde empezar, marca personal, negociar, colaboraciones;
 *   1 · si no encaja ninguna.
 */
export function audio2027(r: { ocupacion: string; dolor: string; marcas: string }): Audio2027 {
  if (clave(MARCAS, r.marcas, [])?.k === "regular" || clave(OCUPACION, r.ocupacion, [])?.k === "vive") return 5;
  const kp = clave(PROBLEMA, r.dolor, PISTAS_PROBLEMA)?.k;
  return kp ? AUDIO_PROBLEMA[kp] : 1;
}

// El objetivo, con el mismo texto que META en public/plan/index.html (el adelanto de /plan/gracias),
// empezando en minúscula.
const META: Record<ClaveObjetivo, string> = {
  extra: "de 1.000 € a 2.000 € al mes con tu imagen",
  fuente: "de 2.000 € a 5.000 € al mes con tu imagen",
  todo: "más de 5.000 € al mes con tu imagen",
};

// El paso de la hoja de ruta (numeración de The Perfect Model, plan-2027.ts) con su artículo.
const PASO: Record<number, string> = {
  1: "la mentalidad",
  2: "la base de todo",
  3: "la organización",
  4: "la asesoría de imagen y estilismo",
  5: "la marca personal",
  6: "la oratoria",
  7: "las redes sociales",
  8: "la pasarela y fotopose",
  9: "las técnicas de casting",
  10: "el UGC",
};

/** El paso por el que empieza, como en su plan: sin respuesta que encaje, por el principio. */
export function pasoDeInicio2027(dolor: string): string {
  const kp = clave(PROBLEMA, dolor, PISTAS_PROBLEMA)?.k ?? "empezar";
  return PASO[INICIO[kp]] || "";
}

/**
 *   {nombre}, aquí tienes tu plan 2027 🤍
 *   Tu objetivo: {objetivo}. Y empiezas por {paso de inicio}.
 *   {enlace}
 * Si falta el objetivo o el paso, la línea del medio no va; el nombre y el enlace van siempre.
 */
export function mensajeWhatsApp2027(d: { nombre: string; objetivo: string; dolor: string; url: string }): string {
  const nombre = (d.nombre || "").trim().split(/\s+/)[0] || "";
  const saludo = nombre
    ? `${nombre.charAt(0).toLocaleUpperCase("es")}${nombre.slice(1)}, aquí tienes tu plan 2027 🤍`
    : "Aquí tienes tu plan 2027 🤍";
  const ko = clave(OBJETIVO, d.objetivo, PISTAS_OBJETIVO)?.k;
  const objetivo = ko ? META[ko] : "";
  const paso = pasoDeInicio2027(d.dolor);
  const medio = objetivo && paso ? `Tu objetivo: ${objetivo}. Y empiezas por ${paso}.` : "";
  return [saludo, medio, d.url].filter(Boolean).join("\n");
}
