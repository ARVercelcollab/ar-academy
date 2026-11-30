import type { Ficha } from "./ghl";
import {
  C,
  MENTE,
  OBJETIVO,
  OCUPACION,
  PISTAS_OBJETIVO,
  PISTAS_OCUPACION,
  PISTAS_PROBLEMA,
  POR_OCUPACION,
  POR_PROBLEMA,
  PROBLEMA,
  caso,
  clave,
  VIDEO_RUTA,
  cuantoGana,
  elegirCaso,
  type CasoElegido,
  type ClaveObjetivo,
  type ClaveOcupacion,
  type ClaveProblema,
} from "./contenido";

/**
 * El plan 2027 (propuesta-plan-2027.md, versión 5, Carlos, 2026-11-26).
 *
 * Lo que cambia respecto al plan de ahora (src/lib/plan/contenido.ts, que se queda igual):
 *   - el enfoque es 2027 y la marca personal va delante;
 *   - la hoja de ruta es la de The Perfect Model, con «La base de todo» como paso 2 y la marca
 *     personal en el 5 (negocio.md §2bis), y la salida a AR Agency;
 *   - tres preguntas nuevas (Carlos, 30-11): la 5 (horas a la semana), la 6 (qué quiere conseguir) y la
 *     7 (qué se lo ha impedido, puede ir vacía), con sus palabras: la 7 (o la 6) sale citada y las dos,
 *     sale citado en el plan y que, por palabras, cambia el caso o añade una clase (sin IA);
 *   - una sola sección, «Tu hoja de ruta entera», con su objetivo 2027 y cuánto se paga de verdad
 *     según el trabajo (Carlos, 29-11 y 30-11: sin «Dónde estás» ni «A dónde vas» por separado);
 *   - «Tus primeros pasos», sin semanas: la mente, la clase de Carlos (solo en el plan, cuando esté
 *     montada), la de posado de Ari, una chica que empezó donde ella y una clase por lo que contó,
 *     para verlas antes de la llamada;
 *   - de extra, como un premio, la revisión de su perfil por WhatsApp: ni oferta del mes ni precios.
 * El diseño es el de la página del plan de producción (render-2027.ts parte de render.ts).
 *
 * Quién ve este plan y quién el de antes: src/lib/plan/version.ts. Es por contacto, con la etiqueta
 * `plan 2027` que pone el formulario nuevo; los planes de antes no cambian nunca.
 */

// El vídeo de Ari de arriba del plan (Bunny). Vacío: todavía no está grabado.
export const VIDEO_ARI_2027 = "";
// La clase de Carlos «Tu marca personal en 2027» (id de YouTube, oculto), montada con fragmentos del
// módulo de marca personal. Vacío: en montaje, y su tarjeta NO sale en ningún plan (ni en producción ni
// en la preview). En cuanto se pone aquí el id, aparece sola en todos los planes 2027, la segunda
// (Carlos, 30-11).
export const VIDEO_CARLOS_2027 = "";

// ── Las imágenes de las clases ──────────────────────────────────────────────────────────────
// En el plan que recibe cada chica, la portada de YouTube de cada vídeo con el play grande en el centro,
// como en YouTube (Carlos, 29-11). Solo en las capturas de la cabecera de /plan (`captura=1`), donde nada
// debe parecer YouTube, va un fotograma limpio del vídeo con nuestra etiqueta encima: están en
// public/plan/2027/clases/{id}.webp.
export const FOTOGRAMA_CLASE = new Set([
  "pGJ-HgohR-8", // Reprogramar tu mente
  "yf1uPBwX3gg", // Cómo ser modelo profesional desde cero
  "Rt9QCiGn90Q", // Sin marca personal no hay carrera
  "xlgModVDtgM", // El trabajo mejor pagado
  "lCrUKF0oWdQ", // Cuánto gana una modelo
  "oP92cnKRY64", // Mar
  "gV6qMJvgieQ", // Frida
  "Y579S4qK0BY", // Alba
  "RW784i33ILU", // Kim
  "PWlRaa5xLs8", // Mónica
  "LwOLf5d-TX8", // Laura
  "7S7mD0gX4iM", // Después de esta clase sabrás posar como modelo profesional (Ari posando)
]);
export const TITULO_CORTO: Record<string, string> = {
  "pGJ-HgohR-8": "Reprogramar tu mente",
  "yf1uPBwX3gg": "Cómo ser modelo profesional, empezando de cero",
  "Rt9QCiGn90Q": "Sin marca personal no hay carrera",
  "xlgModVDtgM": "El trabajo mejor pagado del modelaje",
  "lCrUKF0oWdQ": "Cuánto gana una modelo, de la que empieza a la profesional",
  "oP92cnKRY64": "Mar: el paso a paso para vivir del modelaje",
  "gV6qMJvgieQ": "Frida: ser madre y tener 30 años no la frenó",
  "Y579S4qK0BY": "Alba: de no atreverse a modelar a cobrar por su imagen",
  "RW784i33ILU": "Kim: de cero a trabajar con marcas y desfilar",
  "PWlRaa5xLs8": "Mónica: nunca es tarde para empezar",
  "LwOLf5d-TX8": "Laura: de no hacerse fotos en la calle a desfilar",
  "7S7mD0gX4iM": "Posar como modelo profesional",
};

// En las capturas de la cabecera, la clase de posado lleva una foto profesional de Ari en vez de un
// fotograma (Carlos, 29-11: «una foto de Ari que se vea muy bien»). Para cambiarla basta con sustituir
// ese webp (640×360, recorte 16:9 de cara y hombros) y volver a sacar la captura de la izquierda.
export const FOTO_CAPTURA: Record<string, string> = {
  "7S7mD0gX4iM": "/plan/2027/clases/posado-ari.webp",
};

// ── El caso de las que ya generan ingresos (Carlos, 30-11) ─────────────────────────────────────────
// Pregunta 1 «…ya vivo de ello» o pregunta 2 de 1.500 € en adelante.
const INGRESOS_ALTOS = ["Entre 1.500 € y 3.000 €", "Entre 3.000 € y 5.000 €", "Más de 5.000 €"];
export function yaGeneraIngresos(kc: ClaveOcupacion | null, ingresos: string): boolean {
  return kc === "vive" || INGRESOS_ALTOS.includes((ingresos || "").replace(/\s+/g, " ").trim());
}
// Mar, con lo que ya está publicado: su vídeo (oP92cnKRY64: de cero experiencia a la Mercedes-Benz
// Fashion Week de Madrid en 6 meses, fichada por cuatro agencias) y Vogue (el plan de antes, render.ts).
// Miriam, para las que hablan de contenido, no tiene vídeo suyo en el canal (solo la nombra Ari en
// otros): cuando lo haya, va aquí.
const CASO_AVANZADA = caso(
  "mar",
  "ya generas ingresos con tu imagen, así que te dejo a una de las que más lejos han llegado. Mar empezó sin experiencia y en seis meses estaba desfilando en la Mercedes-Benz Fashion Week de Madrid; la han fichado cuatro agencias y ha salido en Vogue. Fíjate en cómo dio cada paso.",
  "Hasta dónde se puede llegar:",
);

// La tarjeta de la clase de Carlos (sin id: se pone VIDEO_CARLOS_2027).
const CLASE_CARLOS: Clase2027 = {
  yt: "",
  titulo: "Tu marca personal en 2027 · con Carlos",
  etiqueta: "Solo en tu plan",
  porQueTitulo: "Por qué:",
  porQue:
    "lo esencial para construir tu marca personal: tu personaje, a quién le hablas, con qué marcas quieres trabajar y tu puente hacia ellas.",
  imagen: "/plan/2027/carlos-marca-personal.jpg",
};

// Las tres tarjetas de la captura de la izquierda de la cabecera de /plan (Carlos, 30-11: «súper
// importante» que salga la de Carlos, la segunda después de la mentalidad; después, la de posar con la foto de estudio de
// Ari). SOLO para esa captura: en el plan, la de Carlos no sale hasta que tenga vídeo y la de posado
// ya no va.
export function clasesCaptura2027(): Clase2027[] {
  return [
    { ...MENTE, porQueTitulo: "Por qué la primera:" },
    CLASE_CARLOS,
    { ...CLASE_POSADO, porQueTitulo: "Por qué:", porQue: "" },
  ];
}

// La clase de posado de Ari, en «Tus primeros pasos» después de la de Carlos (Carlos, 29-11: «que se
// vea alguien enseñando, alguna clase de posando»). Del canal de Ari, 8:22.
export const CLASE_POSADO = {
  yt: "7S7mD0gX4iM",
  titulo: "Después de esta clase sabrás POSAR como MODELO PROFESIONAL",
  etiqueta: "Clase · 8 min",
};

// ── Opciones literales de las preguntas nuevas (public/plan/index.html, `var S`) ───────────────
export const TIEMPO = {
  menos5: "Menos de 5 horas",
  de5a10: "De 5 a 10 horas",
  de10a20: "De 10 a 20 horas",
  todo: "Las que hagan falta: voy con todo",
} as const;
type ClaveTiempo = keyof typeof TIEMPO;

const PISTAS_TIEMPO: [RegExp, ClaveTiempo][] = [
  [/menos de 5/, "menos5"],
  [/5 a 10/, "de5a10"],
  [/10 a 20/, "de10a20"],
  [/hagan falta|con todo/, "todo"],
];

// ── Tipos ─────────────────────────────────────────────────────────────────────
export type Video2027 = { yt: string; start?: number; titulo: string; etiqueta: string };
/** Una clase de «Tus primeros pasos», con la forma de las de producción (render.ts). */
export type Clase2027 = Video2027 & { porQueTitulo: string; porQue: string; hueco?: boolean; imagen?: string };
export type Nivel = { s: number; nombre: string; cifras: string; ejemplo?: string; suyo: boolean };
export type Paso2027 = {
  n: string;
  nombre: string;
  porQue: string;
  mentora: string;
  clase?: { texto: string; yt: string; start?: number };
  aqui: boolean;
  destacado: boolean;
  entraTodoElMundo: boolean;
  final?: boolean;
};
export type Plan2027 = {
  token: string;
  previa: boolean; // vista de la setter o demostración: no cuenta como abierto
  demo: boolean; // plan de demostración (preview): sin token ni avisos
  huecos: boolean; // enseña lo que falta (vídeos sin grabar)
  nombre: string;
  h1: [string, string];
  chips: string[];
  cita: string;
  citaRespuesta: string;
  pasoInicio: number;
  objetivo: { cifra: string; linea: string; parrafos: string[] };
  niveles: Nivel[];
  videoNiveles: Video2027;
  videoRuta: Video2027; // la hoja de ruta contada por Ari (la del plan de antes), antes de los 10 pasos
  ruta: Paso2027[];
  clases: Clase2027[];
  waRevision: string;
  videoAri: string;
  codigo: string;
};

function normal(v: string): string {
  return (v || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// ── La hoja de ruta entera (Carlos, 29-11: en vez de «Dónde estás» y «A dónde vas») ─────────────
// Dónde está ella, según lo que marcó en la pregunta 3, con la numeración de The Perfect Model.
export const INICIO: Record<ClaveProblema, number> = { empezar: 1, marca: 5, negociar: 9, colaboraciones: 5 };

// Las horas de la pregunta 5 (Carlos, 30-11).
const LINEA_TIEMPO: Record<ClaveTiempo, { chip: string; linea: string }> = {
  menos5: {
    chip: "Menos de 5 h a la semana",
    linea: "Le vas a dedicar **menos de 5 horas a la semana.** Se puede empezar así: lo importante no es cuántas horas, es no saltarte el orden.",
  },
  de5a10: {
    chip: "De 5 a 10 h a la semana",
    linea: "Le vas a dedicar **de 5 a 10 horas a la semana.** Es suficiente para avanzar paso a paso, si las usas en lo que toca.",
  },
  de10a20: {
    chip: "De 10 a 20 h a la semana",
    linea: "Le vas a dedicar **de 10 a 20 horas a la semana.** Con ese tiempo, y siguiendo el orden, vas a pasos agigantados.",
  },
  todo: {
    chip: "Las horas que hagan falta",
    linea: "Le vas a dedicar **las horas que hagan falta.** Tienes algo que muchas no tienen: ganas de ir con todo. Úsalas en el orden correcto.",
  },
};

const CIFRA: Record<ClaveObjetivo, string> = { extra: "De 1.000 € a 2.000 €", fuente: "De 2.000 € a 5.000 €", todo: "Más de 5.000 €" };

// Cuánto se paga de verdad, por tipo de trabajo y no solo por nivel (Carlos, 30-11: «hay muchas marcas
// que pagan más y va a depender del modelo de trabajo que elijan; en campañas publicitarias se paga
// mucho más»). SOLO cifras ya publicadas, pendientes del OK de Carlos:
//   · para empezar y con experiencia, del vídeo público de Ari «La verdad sobre cuánto gana una modelo»
//     (lCrUKF0oWdQ): 1:50 y 2:54;
//   · campañas, la cifra que decidió Carlos (30-11): de 450 € (los castings que enseña /plan) a 5.000 €
//     (el vídeo, 3:35: «campañas publicitarias de 1.000 a 5.000 €»), y los derechos aparte. Sin sumar
//     jornada y derechos. Abre el vídeo en el 3:35.
// «Por aquí va tu objetivo», según lo que marcó en la pregunta del objetivo.
function niveles(ko: ClaveObjetivo | null): Nivel[] {
  const suyo = ko === "extra" ? 0 : ko === "fuente" ? 1 : ko === "todo" ? 2 : -1;
  return [
    {
      s: 110,
      nombre: "Para empezar",
      cifras: "UGC, de 50 a 150 € por vídeo · e-commerce, de 80 a 200 € · marcas pequeñas, de 100 a 300 €",
      suyo: suyo === 0,
    },
    { s: 174, nombre: "Con experiencia", cifras: "De 200 a 500 € la jornada", suyo: suyo === 1 },
    {
      s: 215,
      nombre: "Campañas publicitarias",
      cifras: "De 450 a 5.000 € la jornada, según lo que haya que hacer. Y los derechos de imagen, aparte.",
      suyo: suyo === 2,
    },
  ];
}

// Los 10 pasos de The Perfect Model (negocio.md §2bis) y la salida a AR Agency.
function ruta(inicio: number, kc: ClaveOcupacion | null): Paso2027[] {
  const organiza = kc ? POR_OCUPACION[kc].organiza : "con todo lo que ya tienes encima.";
  const pasos: Omit<Paso2027, "aqui" | "destacado" | "entraTodoElMundo">[] = [
    {
      n: "01",
      nombre: "Mentalidad",
      porQue: "La cabeza antes que la técnica. Sin esto, cada silencio se convierte en un veredicto sobre ti, y ya sabes cómo acaba eso.",
      mentora: "Con **Arianny** y **Flor Caminero**",
      clase: { texto: "La mentalidad que necesitas para triunfar como modelo · 1 h", yt: "DOq5-LsbM7s" },
    },
    {
      n: "02",
      nombre: "La base de todo",
      porQue: "Las bases de todo el programa: cómo funciona el sector por dentro y lo que tienes que saber antes de presentarte en ningún sitio.",
      mentora: "Con **Arianny**",
    },
    {
      n: "03",
      nombre: "Organización",
      porQue: `Aquí es donde tus ganas se convierten en calendario: tu tiempo, ordenado para que el plan se cumpla, ${organiza}`,
      mentora: "Con **Victoria Poggioli**",
      clase: { texto: "¿Cómo definir tus metas y objetivos? · desde el 7:58", yt: "Y7Qs_G8TRX0", start: 478 },
    },
    {
      n: "04",
      nombre: "Asesoría de imagen y estilismo",
      porQue: "Quién eres tú delante de una cámara, antes de ponerte delante de una. Tu imagen habla antes de que tú lo hagas.",
      mentora: "Con **Jazmín Pérez**",
      clase: { texto: "Tu imagen está a nivel de Prada? · 11 min", yt: "SprugSv8TZQ" },
    },
    {
      n: "05",
      nombre: "Marca personal",
      porQue: "Que las marcas te encuentren a ti, confíen en ti y te paguen más por ello. Aquí se construye.",
      mentora: "Con **Carlos Correa**",
      clase: { texto: "Cómo construir tu marca personal como modelo desde cero · 44 min", yt: "PHyImmNq_oE" },
    },
    {
      n: "06",
      nombre: "Oratoria",
      porQue: "Comunicar bien en castings, eventos y redes. De esto dependen tus relaciones, tus contactos y tus oportunidades.",
      mentora: "Con **Angélica Triana**",
      // Carlos, 30-11. Solo en el plan 2027: el de antes sigue sin clase en este paso.
      clase: { texto: "Comienza a nutrir tu oratoria · 1 h", yt: "pAMobOuoh-U" },
    },
    {
      n: "07",
      nombre: "Redes sociales",
      porQue: "Todo lo anterior, llevado a tu contenido: perder el miedo a la cámara, crear, editar, publicar. Es donde miran las marcas.",
      mentora: "Con **Pierina Alves**",
      clase: { texto: "Pierina Alves: ¿se puede vivir de las redes y el UGC? · 75 min", yt: "f2sdsrpO1C0" },
    },
    {
      n: "08",
      nombre: "Pasarela y fotopose",
      porQue: "La técnica. Es donde casi todas empiezan, con un book por delante y los pasos de antes sin hacer. Ahora sí le toca.",
      mentora: "Con **Arianny** y **Mili Wirtz**",
      clase: { texto: "Domina la pasarela con estos pasos · 6 min", yt: "uxNjzq3DRrg" },
    },
    {
      n: "09",
      nombre: "Técnicas de casting",
      porQue: "Presentarte, que te contraten, cobrar bien y estar protegida legalmente. Lo que casi nadie te cuenta, contado entero.",
      mentora: "Con **Arianny** y **Mili Wirtz**",
      clase: { texto: "Errores que te hacen perder un casting (y cómo evitarlos) · 10 min", yt: "M5yvR_AKbUo" },
    },
    {
      n: "10",
      nombre: "UGC",
      porQue: "Otra vía de cobrar de las marcas, cada vez más pedida.",
      mentora: "Con **Pierina Alves**",
      clase: { texto: "¿Por qué las marcas usan más a creadoras UGC que a influencers? · desde el 8:15", yt: "7V3QsgfGKV8", start: 495 },
    },
    {
      n: "AR",
      nombre: "La salida: AR Agency",
      porQue:
        "Cuando el equipo se cerciora de que estás formada y preparada, nuestra agencia internacional te representa: castings de campaña, revistas, pasarela, contenido. **Y durante todo el camino, acompañada por el equipo.**",
      mentora: "Nuestra **agencia internacional** · te representamos nosotros",
      clase: { texto: "Agencia de modelos sin estereotipos, ¿existe? · 14 min", yt: "C8eHs2rVncc" },
      final: true,
    },
  ];
  return pasos.map((p) => ({ ...p, aqui: p.n === String(inicio).padStart(2, "0"), destacado: p.n === "05", entraTodoElMundo: p.n === "08" }));
}

// ── La pregunta 7: reglas por palabras (propuesta-plan-2027.md §4) ────────────────────────────
// Si salen varias, gana la primera de la tabla. Sin ninguna, el plan se arma como siempre.
type Regla = "verguenza" | "edad" | "hijos" | "cobrar" | "marca" | "fisico";
const REGLAS: [Regla, RegExp][] = [
  ["verguenza", /\b(verguenza|timid\w*|insegur\w*|camara|miedo)\b/],
  ["edad", /\b(edad|tarde|mayor)\b|\btengo [3-9]\d\b|\b[3-9]\d anos\b/],
  ["hijos", /\b(hij[oa]s?|madre|mama|tiempo|trabajo)\b/],
  ["cobrar", /\b(cobr\w*|negoci\w*|me pagan|precios?|tarifas?)\b/],
  ["marca", /\b(marcas?|colabora\w*|ugc|contenido)\b/],
  ["fisico", /\b(altura|bajita|talla|cuerpo)\b/],
];

const DE_QUE: Record<string, string> = {
  verguenza: "de la vergüenza",
  timida: "de tu timidez",
  timido: "de tu timidez",
  insegura: "de tu inseguridad",
  inseguridad: "de tu inseguridad",
  inseguro: "de tu inseguridad",
  camara: "de la cámara",
  miedo: "del miedo",
};

type Resultado = {
  regla: Regla | null;
  palabra: string;
  caso?: CasoElegido;
  casoEtiqueta?: string;
  clase?: { base: Video2027; porQue: string; etiqueta: string };
};

function reglaDe(texto: string, edad: number | null, ko: ClaveObjetivo | null): Resultado {
  const t = normal(texto);
  if (!t) return { regla: null, palabra: "" };
  for (const [regla, re] of REGLAS) {
    const m = t.match(re);
    if (!m) continue;
    const palabra = m[0];
    switch (regla) {
      case "verguenza": {
        const de = DE_QUE[palabra] || "de la cámara";
        const laura = /\b(calle|fotos?)\b/.test(t);
        return {
          regla,
          palabra,
          casoEtiqueta: `Por lo que me contaste ${de}`,
          caso: laura
            ? caso("laura", "Laura no podía ni hacerse fotos en la calle, y hoy desfila en pasarela. Escúchala entera.")
            : caso(
                "kim",
                "Kim era muy insegura con las redes, y ahora son fotógrafos y marcas quienes le escriben para colaborar. Te la dejo en el momento en que lo cuenta.",
              ),
        };
      }
      case "edad": {
        const mencion = t.match(/\b([3-9]\d)\b/);
        const anos = edad ?? (mencion ? +mencion[1] : null);
        const monica = anos !== null && anos >= 35;
        return {
          regla,
          palabra,
          casoEtiqueta: "Por lo que me contaste de la edad",
          caso: monica
            ? caso(
                "monica",
                "Mónica empezó con 37 años, siendo bailarina, y ahora es modelo y crea contenido UGC para marcas. Hay un mercado para cada persona, y no tienes que encajar en todos.",
              )
            : caso(
                "frida",
                "Frida tiene 30 años y es madre de dos, y aun así empezó. Te la dejo en el momento en que cuenta cómo dejó de esconder la cara y empezaron a llamarla marcas.",
              ),
        };
      }
      case "hijos": {
        const madre = /\b(hij[oa]s?|madre|mama)\b/.test(t);
        return {
          regla,
          palabra,
          casoEtiqueta: madre ? "Por lo que me contaste de tus hijos" : "Por lo que me contaste de tu tiempo",
          caso: madre
            ? caso(
                "frida",
                "Frida es madre de dos, tiene 30 años y no dejó que eso la frenara. Te la dejo en el momento en que cuenta cómo dejó de esconder la cara y empezaron a llamarla marcas.",
              )
            : caso(
                "laura",
                "Laura trabaja en administración y lo compagina con el modelaje, que es justo lo que me contaste: hacerlo sin dejar lo tuyo.",
              ),
        };
      }
      case "cobrar": {
        const base = { yt: C.publicidad.yt, start: C.publicidad.start, titulo: C.publicidad.titulo, etiqueta: C.publicidad.etiqueta };
        return {
          regla,
          palabra,
          clase: {
            base,
            etiqueta: "Por lo que me contaste de cobrar",
            porQue:
              "Te la dejo en el minuto en que explico qué es una jornada, qué son los derechos de imagen y qué tienes que preguntar antes de aceptar un trabajo.",
          },
        };
      }
      case "marca": {
        const base = { yt: C.marcaCorta.yt, titulo: C.marcaCorta.titulo, etiqueta: C.marcaCorta.etiqueta };
        return {
          regla,
          palabra,
          casoEtiqueta: "Por las marcas con las que quieres trabajar",
          caso: caso(
            "kim",
            "Kim empezó de cero y muy insegura con las redes, y ahora son fotógrafos y marcas quienes le escriben para colaborar. Te la dejo en el momento en que lo cuenta.",
          ),
          clase: {
            base,
            etiqueta: "Por las marcas con las que quieres trabajar",
            porQue: "Lo que hace que una marca te escriba a ti, y no a otra, es tu marca personal. Aquí te cuento por qué hoy pesa más que la foto.",
          },
        };
      }
      case "fisico":
        // No hay una clase para esto en el plan: se queda la de siempre y la setter lo trata en la llamada.
        return { regla, palabra };
    }
  }
  void ko;
  return { regla: null, palabra: "" };
}

// La clase de la semana 4 si la pregunta 7 no da ninguna: la de su problema.
function claseDelProblema(kp: ClaveProblema, dijo: boolean): { base: Video2027; porQue: string; etiqueta: string } {
  switch (kp) {
    case "marca":
      return {
        base: { yt: C.marcaCorta.yt, titulo: C.marcaCorta.titulo, etiqueta: C.marcaCorta.etiqueta },
        etiqueta: "Por lo que marcaste",
        porQue: "Es tu pregunta: qué es la marca personal, por qué hoy pesa más que la foto y cinco pasos para construirla.",
      };
    case "negociar":
      return {
        base: { yt: C.publicidad.yt, start: C.publicidad.start, titulo: C.publicidad.titulo, etiqueta: C.publicidad.etiqueta },
        etiqueta: "Por lo que marcaste",
        porQue: "Es tu pregunta. Te la dejo en el minuto en que explico qué es una jornada, qué son los derechos de imagen y qué preguntar antes de aceptar un trabajo.",
      };
    case "colaboraciones":
      return {
        base: { yt: C.marcaCorta.yt, titulo: C.marcaCorta.titulo, etiqueta: C.marcaCorta.etiqueta },
        etiqueta: "Por lo que marcaste",
        porQue: "Lo que hace que las marcas te escriban a ti, y no a otra, es tu marca personal. Corta y al grano.",
      };
    default:
      return {
        base: { yt: C.mapa.yt, titulo: C.mapa.titulo, etiqueta: C.mapa.etiqueta },
        etiqueta: "Por lo que marcaste",
        porQue: dijo
          ? "Me pediste una guía paso a paso, y esto es el mapa: cómo funciona el modelaje hoy, de principio a fin."
          : "Es el mapa: cómo funciona el modelaje hoy, de principio a fin. Por aquí se empieza.",
      };
  }
}

export const WA_NUM = "34722655343"; // +34 722 65 53 43 — el número de AR Academy en GHL

/** Lo que hace falta para armarlo: la ficha de GHL o las respuestas del formulario (demo). */
export function armarPlan2027(
  f: Ficha,
  token: string,
  opts: { previa: boolean; demo: boolean; huecos: boolean },
): Plan2027 {
  const rp = clave(PROBLEMA, f.dolor, PISTAS_PROBLEMA);
  const ro = clave(OBJETIVO, f.objetivo, PISTAS_OBJETIVO);
  const rc = clave(OCUPACION, f.ocupacion, PISTAS_OCUPACION);
  const rt = clave(TIEMPO, f.tiempo || "", PISTAS_TIEMPO);
  const kp: ClaveProblema = rp?.k ?? "empezar";
  const ko = ro?.k ?? null;
  const kc = rc?.k ?? null;
  const edad = typeof f.edad === "number" && Number.isFinite(f.edad) ? Math.round(f.edad) : null;
  const bp = POR_PROBLEMA[kp];

  // Las dos abiertas (Carlos, 30-11): la 6, qué quiere conseguir, y la 7, qué se lo ha impedido. Las
  // reglas de palabras miran las dos juntas; la cita es la 7, o la 6 si la 7 está vacía.
  const limpio = (x?: string) => (x || "").replace(/\s+/g, " ").trim();
  const conseguir = limpio(f.texto2027);
  const impedimento = limpio(f.impedimento2027);
  const regla = reglaDe([conseguir, impedimento].filter(Boolean).join(" "), edad, ko);

  // «Esto me lo contaste tú»: su respuesta tal cual. Si no hay ninguna, la opción de la 3, solo si es
  // letra por letra una de las opciones: nunca se le pone en la boca algo que no dijo.
  const texto = impedimento || conseguir;
  const cita = texto ? (texto.length > 600 ? texto.slice(0, 597).replace(/\s+\S*$/, "") + "…" : texto) : rp?.exacta ? PROBLEMA[kp] : "";
  const citaRespuesta = texto
    ? "Gracias por contármelo. **Todo lo que viene ahora está construido sobre lo que me contaste.**"
    : cita
      ? bp.citaRespuesta
      : "";

  const pais = f.pais && !/^otro/i.test(f.pais) ? f.pais.replace(/^Resto de Europa$/, "Europa") : "";
  const chips = [
    pais,
    edad !== null && edad >= 10 && edad <= 99 ? `${edad} años` : "",
    kc ? POR_OCUPACION[kc].chip : "",
    rp ? bp.chip : "",
    rt ? LINEA_TIEMPO[rt.k].chip : "",
  ].filter(Boolean);

  const objetivo = {
    cifra: ko ? CIFRA[ko] : "",
    linea: "al mes con tu imagen y tu marca personal",
    parrafos: [
      kc ? POR_OCUPACION[kc].linea : "",
      rt ? LINEA_TIEMPO[rt.k].linea : "",
      "No te voy a prometer una cifra, porque depende de ti: de tu constancia y del tiempo que le dediques. Lo que sí te enseño es **cuánto se paga de verdad según el trabajo**, para que tu meta tenga los pies en la tierra:",
    ].filter(Boolean),
  };
  const cuanto = cuantoGana(0);

  // Tus primeros pasos (sin semanas): para tener claridad antes de la llamada.
  // A la que ya vive de su imagen o ya ingresa 1.500 € o más, un caso de los mejores, nunca una que esté
  // empezando (Carlos, 30-11). Va antes que las reglas de palabras.
  const avanzada = yaGeneraIngresos(kc, f.ingresos);
  const elegido = avanzada ? CASO_AVANZADA : (regla.caso ?? elegirCaso(kp, ko, kc, edad));
  const extra = regla.clase ?? claseDelProblema(kp, !!rp);
  const clases: Clase2027[] = [
    {
      yt: MENTE.yt,
      titulo: MENTE.titulo,
      etiqueta: MENTE.etiqueta,
      porQueTitulo: "Por qué la primera:",
      porQue: "la cabeza va antes que la técnica. Es el paso 1 de tu hoja de ruta, y el que casi todas se saltan.",
    },
    // La de Carlos, solo cuando tenga vídeo (VIDEO_CARLOS_2027): mientras tanto no sale.
    ...(VIDEO_CARLOS_2027 ? [{ ...CLASE_CARLOS, yt: VIDEO_CARLOS_2027 }] : []),
    // Una clase por lo que pidió o contó, y después una alumna que empezó donde ella (Carlos, 30-11:
    // el orden del plan de antes; sin la de posado).
    { ...extra.base, porQueTitulo: `${extra.etiqueta}:`, porQue: extra.porQue },
    {
      ...elegido.clase,
      porQueTitulo: !avanzada && regla.casoEtiqueta ? `${regla.casoEtiqueta}:` : elegido.clase.porQueTitulo,
    },
  ];

  const codigo = (f.codigo || "").replace(/\D/g, "").slice(0, 6);
  const msgRevision = `Hola Ari, ya vi mi plan 2027 y quiero la revisión de mi perfil${codigo ? ` (código ${codigo})` : ""}`;

  return {
    token,
    previa: opts.previa,
    demo: opts.demo,
    huecos: opts.huecos,
    nombre: f.nombre || "",
    h1: bp.h1,
    chips,
    cita,
    citaRespuesta,
    pasoInicio: INICIO[kp],
    objetivo,
    niveles: niveles(ko),
    videoNiveles: { yt: cuanto.yt, titulo: cuanto.titulo, etiqueta: "Clase · 9 min" },
    videoRuta: { yt: VIDEO_RUTA.yt, titulo: VIDEO_RUTA.titulo, etiqueta: VIDEO_RUTA.etiqueta },
    ruta: ruta(INICIO[kp], kc),
    clases,
    waRevision: `https://wa.me/${WA_NUM}?text=${encodeURIComponent(msgRevision)}`,
    videoAri: VIDEO_ARI_2027,
    codigo,
  };
}

// ── Perfiles de ejemplo para la preview (/plan/demo?ejemplo=1|2|3) ─────────────────────────────
export const EJEMPLOS: Ficha[] = [
  {
    id: "demo1",
    nombre: "Valentina",
    pais: "España",
    edad: 24,
    ocupacion: OCUPACION.cero,
    dolor: PROBLEMA.empezar,
    ingresos: "Menos de 750 €",
    objetivo: OBJETIVO.fuente, // el de las capturas de la cabecera de /plan (Carlos, 29-11)
    tags: [],
    tiempo: TIEMPO.menos5,
    texto2027: "Quiero trabajar con marcas de cosmética este año y cobrar por mis fotos.",
    impedimento2027: "Me frena la cámara: me da mucha vergüenza grabarme y no sé qué publicar.",
    codigo: "4821",
  },
  {
    id: "demo2",
    nombre: "Carolina",
    pais: "México",
    edad: 34,
    ocupacion: OCUPACION.colabora,
    dolor: PROBLEMA.colaboraciones,
    ingresos: "Entre 750 € y 1.500 €",
    objetivo: OBJETIVO.fuente,
    tags: [],
    tiempo: TIEMPO.de5a10,
    texto2027: "Quiero que las marcas me paguen y no solo me manden producto.",
    impedimento2027: "Tengo 34 años y dos hijos, y a veces siento que ya es tarde para empezar en serio.",
    codigo: "3175",
  },
  {
    id: "demo3",
    nombre: "Lucía",
    pais: "Colombia",
    edad: 27,
    ocupacion: OCUPACION.vive,
    dolor: PROBLEMA.negociar,
    ingresos: "Entre 1.500 € y 3.000 €",
    objetivo: OBJETIVO.todo,
    tags: [],
    tiempo: TIEMPO.todo,
    texto2027: "En 2027 quiero vivir de esto.",
    impedimento2027: "Ya hago trabajos para marcas, pero nunca sé cuánto cobrar ni cómo negociar los derechos de imagen.",
    codigo: "9062",
  },
];

export const ETIQUETA_EJEMPLO = [
  "Valentina · empieza de cero y le frena la cámara",
  "Carolina · madre, 34 años, colabora a cambio de producto",
  "Lucía · ya trabaja y no sabe cobrar",
];
