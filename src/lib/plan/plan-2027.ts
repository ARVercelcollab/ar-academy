import type { Ficha } from "./ghl";
import {
  C,
  CASOS,
  MENTE,
  OBJETIVO,
  OCUPACION,
  PISTAS_OBJETIVO,
  PISTAS_OCUPACION,
  PISTAS_PROBLEMA,
  POR_OCUPACION,
  PROBLEMA,
  START_OBJETIVO,
  caso,
  clave,
  cuantoGana,
  elegirCaso,
  type CasoElegido,
  type ClaveCaso,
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
 *   - tres preguntas nuevas: la 5 (marcas), la 6 (tiempo) y la 7, un párrafo con sus palabras que
 *     sale citado en el plan y que, por palabras, cambia el caso o añade una clase (sin IA);
 *   - los primeros pasos van por semanas: mente, la clase de Carlos (solo en el plan), una chica
 *     que empezó donde ella y una clase por lo que contó;
 *   - el cierre es la revisión de su perfil por WhatsApp: ni oferta del mes ni precios.
 *
 * Hasta que Carlos dé el OK, en producción se sigue sirviendo el plan de antes
 * (PLAN_2027_EN_PRODUCCION). En las previews de Vercel se ve este.
 */
export const PLAN_2027_EN_PRODUCCION = false;

// El vídeo de Ari de arriba del plan (Bunny). Vacío: todavía no está grabado.
export const VIDEO_ARI_2027 = "";
// La clase de Carlos «Tu marca personal en 2027», montada con fragmentos del módulo. Vacío: en montaje.
export const VIDEO_CARLOS_2027 = "";

// ── Opciones literales de las preguntas nuevas (public/plan/index.html, `var S`) ───────────────
export const MARCAS = {
  nunca: "Nunca",
  producto: "A cambio de producto",
  alguna: "Alguna vez pagada",
  regular: "Cobro de marcas con regularidad",
} as const;
export const TIEMPO = {
  menos2: "Menos de 2 horas",
  de2a5: "De 2 a 5 horas",
  de5a10: "De 5 a 10 horas",
  mas10: "Más de 10 horas",
} as const;
type ClaveMarcas = keyof typeof MARCAS;
type ClaveTiempo = keyof typeof TIEMPO;

const PISTAS_MARCAS: [RegExp, ClaveMarcas][] = [
  [/regularidad|con frecuencia/, "regular"],
  [/pagada|me pagaron/, "alguna"],
  [/producto|canje/, "producto"],
  [/nunca/, "nunca"],
];
const PISTAS_TIEMPO: [RegExp, ClaveTiempo][] = [
  [/menos de 2/, "menos2"],
  [/2 a 5/, "de2a5"],
  [/5 a 10/, "de5a10"],
  [/mas de 10/, "mas10"],
];

// ── Tipos ─────────────────────────────────────────────────────────────────────
export type Video2027 = { yt: string; start?: number; titulo: string; etiqueta: string };
export type Semana = {
  n: number;
  etiqueta: string; // «Semana 1 · 6 min»
  titulo: string;
  porQue: string;
  video?: Video2027; // sin vídeo: hueco (la clase de Carlos, mientras se monta)
  soloEnTuPlan?: boolean;
  imagen?: string;
};
export type Paso2027 = {
  n: number;
  nombre: string;
  porQue: string;
  mentora: string;
  clase?: { texto: string; yt: string; start?: number };
  aqui: boolean;
  destacado: boolean;
};
export type CasoMini = { nombre: string; linea: string; video: Video2027 };
export type Plan2027 = {
  token: string;
  previa: boolean; // vista de la setter: no cuenta como abierto
  demo: boolean; // plan de demostración (preview): sin token ni avisos
  huecos: boolean; // enseña lo que falta (vídeos sin grabar, caso de Ali)
  nombre: string;
  cita: string;
  citaEsSuya: boolean; // el párrafo de la pregunta 7 (si no, la opción que marcó en la 3)
  chips: string[];
  pasoInicio: number;
  donde: { titulo: [string, string]; parrafos: string[] };
  objetivo: { cifra: string; linea: string; parrafos: string[]; clase: Video2027 & { porQue: string }; salida: string };
  ruta: Paso2027[];
  salida: { porQue: string; clase: { texto: string; yt: string } };
  semanas: Semana[];
  otrosCasos: CasoMini[];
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

// ── 01 · Dónde estás, por problema, con la numeración de la hoja de ruta de 2027 ─────────────────
const DONDE: Record<ClaveProblema, { titulo: [string, string]; parrafos: string[]; inicio: number }> = {
  empezar: {
    titulo: ["Hiciste lo más difícil", "en el orden equivocado."],
    inicio: 1,
    parrafos: [
      "Has mirado, has probado cosas sueltas, y de tanto intento sin respuesta a lo mejor has llegado a pensar que esto no es para ti.",
      "Mira lo que pasa sin que nadie te lo diga: **casi todo el mundo empieza por las fotos y la pasarela**, que son el paso 8 de 10. Lo que hace que las marcas te paguen va antes: la cabeza, la base, tu imagen y tu marca personal. No fallaste tú. Falló el orden.",
    ],
  },
  marca: {
    titulo: ["Imagen ya tienes.", "Falta que se entienda."],
    inicio: 5,
    parrafos: [
      "Haces trabajos, o estás cerca, pero cobras lo que te ofrecen y no lo que vale lo que haces. No es falta de talento: es que todavía no está claro, ni para ti ni para las marcas, **qué te hace distinta.**",
      "Eso tiene nombre: **marca personal.** Es el paso 5 de tu hoja de ruta, y casi nadie llega a él porque se queda en las fotos, creyendo que con mejores fotos le van a pagar más. No funciona así: **pagan más a quien saben por qué contratar.**",
    ],
  },
  negociar: {
    titulo: ["Te escriben.", "Ahora toca cobrar bien."],
    inicio: 9,
    parrafos: [
      "Te llegan propuestas, y eso es lo que la mayoría todavía no consigue. Pero cuando llega una, dudas: cuánto pedir, qué incluye, qué pasa con los derechos de uso, si aceptar un canje. Y por miedo a perderla, dices que sí a lo primero.",
      "Eso es el paso 9, **técnicas de casting:** presentarte, que te contraten, **cobrar bien y estar protegida legalmente.** Y casi nadie te lo cuenta entero.",
    ],
  },
  colaboraciones: {
    titulo: ["Colaboras a veces.", "Falta que sea siempre."],
    inicio: 5,
    parrafos: [
      "Te sale un trabajo, luego nada durante semanas, y vuelta a empezar. No es mala suerte: es que tus colaboraciones dependen de que alguien te encuentre, y no de **un sistema que haga que te encuentren.**",
      "Ese sistema son tres pasos de tu hoja de ruta: **marca personal (5), redes sociales (7) y UGC (10).** Cuando están en orden, las marcas empiezan a llegar, y puedes elegir con quién trabajar.",
    ],
  },
};

const LINEA_MARCAS: Record<ClaveMarcas, { chip: string; linea: string }> = {
  nunca: {
    chip: "Nunca con marcas",
    linea: "Todavía no has trabajado con marcas, y no pasa nada: es el punto de partida de casi todas mis alumnas.",
  },
  producto: {
    chip: "Con marcas, a cambio de producto",
    linea: "Ya has colaborado con marcas a cambio de producto. **El siguiente paso es que te paguen.**",
  },
  alguna: {
    chip: "Alguna marca ya te ha pagado",
    linea: "Alguna marca ya te ha pagado. **Ahora toca que no sea algo puntual.**",
  },
  regular: {
    chip: "Ya cobras de marcas",
    linea: "Ya cobras de marcas con regularidad. **Ahora toca cobrar más y elegir con quién.**",
  },
};

const LINEA_TIEMPO: Record<ClaveTiempo, string> = {
  menos2:
    "Me dijiste que le puedes dedicar **menos de 2 horas a la semana.** Se puede empezar así: lo importante no es cuántas horas, es no saltarte el orden.",
  de2a5:
    "Me dijiste que le puedes dedicar **de 2 a 5 horas a la semana.** Es suficiente para avanzar paso a paso, si las usas en lo que toca.",
  de5a10:
    "Me dijiste que le puedes dedicar **de 5 a 10 horas a la semana.** Con ese tiempo, y siguiendo el orden, vas a pasos agigantados.",
  mas10:
    "Me dijiste que le puedes dedicar **más de 10 horas a la semana.** Tienes algo que muchas no tienen: tiempo de verdad. Úsalo en el orden correcto.",
};

const CHIP_OCUPACION: Record<ClaveOcupacion, string> = {
  vive: "Ya vives de tu imagen",
  colabora: "Trabajas y ya colaboras",
  cero: "Trabajas y empiezas de cero",
  estudia: "Estudias",
  nada: "Puedes dedicarle tiempo",
};

// ── 02 · A dónde vas ──────────────────────────────────────────────────────────
const CIFRA: Record<ClaveObjetivo, string> = { extra: "1.000-2.000 €", fuente: "2.000-5.000 €", todo: "Más de 5.000 €" };
const POR_QUE_CUANTO: Record<ClaveObjetivo, string> = {
  extra: "Te la dejo en el nivel de la que empieza, y justo después viene el de la que ya tiene experiencia: ahí ves qué hace falta para dar el salto.",
  fuente: "Te la dejo en el nivel de la modelo con experiencia, y después viene el de la profesional: ahí ves qué separa una de otra.",
  todo: "Te la dejo en el nivel de la profesional. Justo después vienen los derechos de imagen, que es donde está ese nivel.",
};

// ── 03 · La hoja de ruta de The Perfect Model (negocio.md §2bis) ────────────────────────────────
function ruta(inicio: number, kc: ClaveOcupacion | null): Paso2027[] {
  const organiza = kc ? POR_OCUPACION[kc].organiza : "con todo lo que ya tienes encima.";
  const pasos: Omit<Paso2027, "aqui" | "destacado">[] = [
    {
      n: 1,
      nombre: "Mentalidad",
      porQue: "La cabeza antes que la técnica. Sin esto, cada silencio se convierte en un veredicto sobre ti, y ya sabes cómo acaba eso.",
      mentora: "Con **Arianny** y **Flor Caminero**",
      clase: { texto: "La mentalidad que necesitas para triunfar como modelo · 1 h", yt: "DOq5-LsbM7s" },
    },
    {
      n: 2,
      nombre: "La base de todo",
      porQue: "Las bases de todo el programa: cómo funciona el sector por dentro y lo que tienes que saber antes de presentarte en ningún sitio.",
      mentora: "",
    },
    {
      n: 3,
      nombre: "Organización",
      porQue: `Aquí es donde tus ganas se convierten en calendario: tu tiempo, ordenado para que el plan se cumpla, ${organiza}`,
      mentora: "Con **Victoria Poggioli**",
      clase: { texto: "¿Cómo definir tus metas y objetivos? · desde el 7:58", yt: "Y7Qs_G8TRX0", start: 478 },
    },
    {
      n: 4,
      nombre: "Asesoría de imagen y estilismo",
      porQue: "Quién eres tú delante de una cámara, antes de ponerte delante de una. Tu imagen habla antes de que tú lo hagas.",
      mentora: "Con **Jazmín Pérez**",
      clase: { texto: "Mentoría de estilismo para modelos · 11 min", yt: "SprugSv8TZQ" },
    },
    {
      n: 5,
      nombre: "Marca personal",
      porQue: "Que las marcas te encuentren a ti, confíen en ti y te paguen más por ello. Aquí se construye.",
      mentora: "Con **Carlos Correa**",
      clase: { texto: "Cómo construir tu marca personal como modelo desde cero · 44 min", yt: "PHyImmNq_oE" },
    },
    {
      n: 6,
      nombre: "Oratoria",
      porQue: "Comunicar bien en castings, eventos y redes. De esto dependen tus relaciones, tus contactos y tus oportunidades.",
      mentora: "Con **Angélica Triana**",
    },
    {
      n: 7,
      nombre: "Redes sociales",
      porQue: "Todo lo anterior, llevado a tu contenido: perder el miedo a la cámara, crear, editar, publicar. Es donde miran las marcas.",
      mentora: "Con **Pierina Alves**",
      clase: { texto: "Pierina Alves: ¿se puede vivir de las redes y el UGC? · 75 min", yt: "f2sdsrpO1C0" },
    },
    {
      n: 8,
      nombre: "Pasarela y fotopose",
      porQue: "La técnica. Es donde casi todas empiezan, con un book por delante y los pasos de antes sin hacer. Ahora sí le toca.",
      mentora: "Con **Arianny** y **Mili Wirtz**",
      clase: { texto: "Domina la pasarela con estos pasos · 6 min", yt: "uxNjzq3DRrg" },
    },
    {
      n: 9,
      nombre: "Técnicas de casting",
      porQue: "Presentarte, que te contraten, cobrar bien y estar protegida legalmente. Lo que casi nadie te cuenta, contado entero.",
      mentora: "Con **Arianny** y **Mili Wirtz**",
      clase: { texto: "Errores que te hacen perder un casting (y cómo evitarlos) · 10 min", yt: "M5yvR_AKbUo" },
    },
    {
      n: 10,
      nombre: "UGC",
      porQue: "Otra vía de cobrar de las marcas, cada vez más pedida.",
      mentora: "Con **Pierina Alves**",
      clase: { texto: "¿Por qué las marcas usan más a creadoras UGC que a influencers? · desde el 8:15", yt: "7V3QsgfGKV8", start: 495 },
    },
  ];
  return pasos.map((p) => ({ ...p, aqui: p.n === inicio, destacado: p.n === 5 }));
}

const SALIDA = {
  porQue:
    "Cuando el equipo se cerciora de que estás formada y preparada, nuestra agencia internacional te representa: castings de campaña, revistas, pasarela, contenido. **Y durante todo el camino, acompañada por el equipo.**",
  clase: { texto: "Agencia de modelos sin estereotipos, ¿existe? · 14 min", yt: "C8eHs2rVncc" },
};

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

// Más chicas que empezaron donde ella (sin repetir la de la semana 3).
const LINEA_CASO: Partial<Record<ClaveCaso, [string, string]>> = {
  frida: ["Frida", "Madre de dos, con 30 años. Dejó de esconder la cara y empezaron a llamarla marcas."],
  kim: ["Kim", "Empezó de cero y muy insegura con las redes. Hoy le escriben marcas y fotógrafos."],
  monica: ["Mónica", "Empezó con 37 años. Hoy es modelo y crea contenido UGC para marcas."],
  laura: ["Laura", "No podía hacerse fotos en la calle. Hoy desfila, y lo compagina con su trabajo."],
  alba: ["Alba", "No se atrevía ni a modelar. A la tercera colaboración ya le pagaron."],
  mar: ["Mar", "Llegó con cero experiencia y siguió una hoja de ruta, paso a paso."],
};

function otrosCasos(elegido: ClaveCaso, edad: number | null): CasoMini[] {
  const orden: ClaveCaso[] =
    edad !== null && edad >= 30 ? ["frida", "monica", "kim", "laura", "alba", "mar"] : ["frida", "kim", "alba", "laura", "mar", "monica"];
  return orden
    .filter((k) => k !== elegido)
    .slice(0, 3)
    .map((k) => {
      const c = CASOS[k];
      const [nombre, linea] = LINEA_CASO[k] as [string, string];
      return { nombre, linea, video: { yt: c.yt, start: c.start, titulo: c.titulo, etiqueta: c.etiqueta } };
    });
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
  const rm = clave(MARCAS, f.marcas || "", PISTAS_MARCAS);
  const rt = clave(TIEMPO, f.tiempo || "", PISTAS_TIEMPO);
  const kp: ClaveProblema = rp?.k ?? "empezar";
  const ko = ro?.k ?? null;
  const kc = rc?.k ?? null;
  const edad = typeof f.edad === "number" && Number.isFinite(f.edad) ? Math.round(f.edad) : null;

  const texto = (f.texto2027 || "").replace(/\s+/g, " ").trim();
  const regla = reglaDe(texto, edad, ko);

  // La cita: su párrafo de la pregunta 7, tal cual. Si no lo hay, la opción de la 3, solo si es
  // letra por letra una de las opciones: nunca se le pone en la boca algo que no dijo.
  const cita = texto ? (texto.length > 600 ? texto.slice(0, 597).replace(/\s+\S*$/, "") + "…" : texto) : rp?.exacta ? PROBLEMA[kp] : "";

  const pais = f.pais && !/^otro/i.test(f.pais) ? f.pais.replace(/^Resto de Europa$/, "Europa") : "";
  const chips = [
    kc ? CHIP_OCUPACION[kc] : "",
    rm ? LINEA_MARCAS[rm.k].chip : "",
    rt ? `${TIEMPO[rt.k]} a la semana` : "",
    pais,
    edad !== null && edad >= 10 && edad <= 99 ? `${edad} años` : "",
  ].filter(Boolean);

  const d = DONDE[kp];
  const donde = {
    titulo: d.titulo,
    parrafos: [...d.parrafos, rm ? LINEA_MARCAS[rm.k].linea : "", rt ? LINEA_TIEMPO[rt.k] : ""].filter(Boolean),
  };

  const cuanto = cuantoGana(ko ? START_OBJETIVO[ko] : 0);
  const objetivo = {
    cifra: ko ? CIFRA[ko] : "Tu meta",
    linea: "al mes con tu imagen y tu marca personal en 2027",
    parrafos: [
      kc ? POR_OCUPACION[kc].linea : "",
      ko === "todo"
        ? "Ese nivel existe: campañas, derechos de uso, contratos con marcas, representación. Pero no se llega saltando pasos ni de un día para otro: se llega con **una marca que las marcas reconocen y alguien que negocie por ti.**"
        : "No te voy a prometer una cifra, porque depende de ti: de tu constancia y del tiempo que le dediques. Lo que sí te digo es que **ese mercado existe.** En esta clase te cuento cuánto se paga en cada nivel.",
    ].filter(Boolean),
    clase: {
      yt: cuanto.yt,
      start: cuanto.start,
      titulo: cuanto.titulo,
      etiqueta: cuanto.etiqueta,
      porQue: ko ? POR_QUE_CUANTO[ko] : "Para que sepas cuánto se paga en cada nivel, de la que empieza a la profesional, antes de ponerte una meta.",
    },
    salida: "Y al final del camino está la salida: **AR Agency, nuestra agencia internacional,** que representa a las alumnas cuando están preparadas.",
  };

  // Semana 3: el caso de la regla de la pregunta 7; si no, el de siempre (por edad, ocupación y problema).
  const elegido = regla.caso ?? elegirCaso(kp, ko, kc, edad);
  const casoBase = CASOS[elegido.k];
  const claseExtra = regla.clase ?? claseDelProblema(kp, !!rp);

  const semanas: Semana[] = [
    {
      n: 1,
      etiqueta: "Semana 1 · 6 min",
      titulo: "Reprogramar tu mente",
      porQue: "La cabeza va antes que la técnica. Es el paso 1 de tu hoja de ruta, y el que casi todas se saltan.",
      video: { yt: MENTE.yt, titulo: MENTE.titulo, etiqueta: MENTE.etiqueta },
    },
    {
      n: 2,
      etiqueta: "Semana 2 · con Carlos",
      titulo: "Tu marca personal en 2027",
      porQue:
        "Lo esencial para construir tu marca personal: tu personaje, a quién le hablas, con qué marcas quieres trabajar y tu puente hacia ellas. Esta clase no está en YouTube.",
      video: VIDEO_CARLOS_2027 ? { yt: VIDEO_CARLOS_2027, titulo: "Tu marca personal en 2027", etiqueta: "Clase · con Carlos" } : undefined,
      soloEnTuPlan: true,
      imagen: "/plan/2027/carlos-marca-personal.jpg",
    },
    {
      n: 3,
      etiqueta: `Semana 3 · ${regla.casoEtiqueta ?? "Una chica que empezó donde tú"}`,
      titulo: casoBase.titulo,
      porQue: elegido.clase.porQue,
      video: { yt: casoBase.yt, start: casoBase.start, titulo: casoBase.titulo, etiqueta: casoBase.etiqueta },
    },
    {
      n: 4,
      etiqueta: `Semana 4 · ${claseExtra.etiqueta}`,
      titulo: claseExtra.base.titulo,
      porQue: claseExtra.porQue,
      video: claseExtra.base,
    },
  ];

  const codigo = (f.codigo || "").replace(/\D/g, "").slice(0, 6);
  const msgRevision = `Hola Ari, ya vi mi plan 2027 y quiero que revisemos mi perfil${codigo ? ` (código ${codigo})` : ""}`;

  return {
    token,
    previa: opts.previa,
    demo: opts.demo,
    huecos: opts.huecos,
    nombre: f.nombre || "",
    cita,
    citaEsSuya: !!texto,
    chips,
    pasoInicio: d.inicio,
    donde,
    objetivo,
    ruta: ruta(d.inicio, kc),
    salida: SALIDA,
    semanas,
    otrosCasos: otrosCasos(elegido.k, edad),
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
    objetivo: OBJETIVO.extra,
    tags: [],
    marcas: MARCAS.nunca,
    tiempo: TIEMPO.de2a5,
    texto2027:
      "Quiero trabajar con marcas de cosmética este año. Me frena la cámara: me da mucha vergüenza grabarme y no sé qué publicar.",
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
    marcas: MARCAS.producto,
    tiempo: TIEMPO.de5a10,
    texto2027:
      "Quiero que las marcas me paguen y no solo me manden producto. Tengo 34 años y dos hijos, y a veces siento que ya es tarde para empezar en serio.",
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
    marcas: MARCAS.alguna,
    tiempo: TIEMPO.mas10,
    texto2027:
      "Ya hago trabajos para marcas, pero nunca sé cuánto cobrar ni cómo negociar los derechos de imagen. En 2027 quiero vivir de esto.",
    codigo: "9062",
  },
];

export const ETIQUETA_EJEMPLO = [
  "Valentina · empieza de cero y le frena la cámara",
  "Carolina · madre, 34 años, colabora a cambio de producto",
  "Lucía · ya trabaja y no sabe cobrar",
];
