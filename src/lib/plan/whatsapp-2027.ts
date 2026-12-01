import { OBJETIVO, PISTAS_OBJETIVO, PISTAS_PROBLEMA, PROBLEMA, clave, type ClaveObjetivo } from "./contenido";
import { INICIO } from "./plan-2027";

/**
 * Lo que deja preparado /api/plan/lead en la ficha de GHL de cada chica que rellena el quiz del plan
 * 2027, para el workflow que contesta a su WhatsApp «quiero recibir mi plan personalizado 2027»: el
 * texto (sin el enlace, que va en otro mensaje), en el campo «Plan 2027 · Mensaje WhatsApp»
 * ({{contact.plan_2027__mensaje_whatsapp}}). Sale de sus respuestas, tal cual llegan del formulario.
 * El audio de Ari es uno solo para todas (Carlos, 01-12): la web no elige ninguno. Pruebas:
 * whatsapp-2027.test.ts.
 */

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
 *   {nombre}, aquí tienes tu plan personalizado 2027 🤍
 *   Tu objetivo: {objetivo}. Y empiezas por {paso de inicio}.
 * Sin el enlace: el workflow lo manda después, en su propio mensaje ({{contact.plan_url}}; Carlos, 30-11).
 * Si falta el objetivo o el paso, la segunda línea no va.
 */
export function mensajeWhatsApp2027(d: { nombre: string; objetivo: string; dolor: string }): string {
  const nombre = (d.nombre || "").trim().split(/\s+/)[0] || "";
  const saludo = nombre
    ? `${nombre.charAt(0).toLocaleUpperCase("es")}${nombre.slice(1)}, aquí tienes tu plan personalizado 2027 🤍`
    : "Aquí tienes tu plan personalizado 2027 🤍";
  const ko = clave(OBJETIVO, d.objetivo, PISTAS_OBJETIVO)?.k;
  const objetivo = ko ? META[ko] : "";
  const paso = pasoDeInicio2027(d.dolor);
  const medio = objetivo && paso ? `Tu objetivo: ${objetivo}. Y empiezas por ${paso}.` : "";
  return [saludo, medio].filter(Boolean).join("\n");
}
