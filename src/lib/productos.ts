/**
 * Lo que se cobra con el TPV de CaixaBank (Redsys), con sus precios. Carlos, 2026-12-01: precios
 * redondos («en vez de tener precios acabados en 97… vendiéramos en 3.000 y 4.500»), salvo la
 * Comunidad, que se queda en 199 €. Las cuotas van sobre el precio con beca, con el porcentaje de
 * siempre. Lo demás de Stripe no se rehace.
 *
 * Cada producto tiene su página de pago en /pagar/<id>. Los que tienen `visible` salen en
 * /productos, por marca (AR Academy y AR Studio); los otros (beca, cuotas, reservas) son enlaces que
 * mandan Ari, las closers y las setters, y no se indexan. Para añadir un producto basta con
 * añadirlo aquí: Comercia no tiene que aprobar cada uno.
 *
 * CUOTAS: hoy cada enlace de cuota cobra UNA cuota, como los enlaces de Stripe (la alumna lo paga
 * cada mes). Cuando Comercia active el pago por referencia (COF), la primera cuota guardará la
 * tarjeta y las siguientes se cobrarán solas (paso 10 del plan del TPV).
 *
 * Fuente de los precios: 00-contexto/negocio.md del repo de la empresa. Si cambia un precio, se
 * cambia allí y aquí.
 */

export type Marca = "AR Academy" | "AR Studio";

export type Producto = {
  id: string;
  marca: Marca;
  nombre: string;
  /** Lo que ve la clienta en la página de Redsys y en su recibo (125 caracteres como mucho). */
  concepto: string;
  /** Lo que se cobra en este pago, en euros. */
  euros: number;
  /** Si es una cuota: cuántas son en total (la página lo dice). */
  cuotas?: number;
  /** El precio normal, para la página (sin beca). */
  desde?: string;
  resumen: string;
  incluye: string[];
  foto: string;
  /** Sale en /productos. */
  visible: boolean;
  /** Le da acceso a la Comunidad en Skool al pagar (aviso a Make, como hoy con Stripe). */
  daComunidad?: boolean;
  /** Pierde el desistimiento al acceder: la casilla es obligatoria. */
  accesoInmediato?: boolean;
};

const TPM_GRUPAL_INCLUYE = [
  "La ruta probada de The Perfect Model, paso a paso, durante 6 meses",
  "Clases grabadas y mentorías en grupo",
  "Soporte por WhatsApp, en chat 1 a 1 y en el grupo",
  "Corrección de tus prácticas por tu mentora",
];

const TPM_1A1_INCLUYE = [
  "Tu hoja de ruta personalizada",
  "Una mentora dedicada durante 6 meses, con seguimiento semanal",
  "Mentorías privadas con cada especialista",
  "Clases presenciales con Arianny en Valencia, eventos y AR Xperience",
  "Representación con AR Agency al cumplir los requisitos",
];

const COMUNIDAD_INCLUYE = [
  "Los 3 módulos fundamentales: Bienvenida, Mentalidad y La Base de Todo",
  "Una llamada de bienvenida",
  "La comunidad, los eventos y la opción de AR Xperience",
  "Para siempre, en un solo pago",
];

const tpmGrupal = {
  marca: "AR Academy" as const,
  resumen:
    "El programa para formarte como modelo profesional con la ruta de la academia, en grupo y con tu mentora corrigiendo tus prácticas.",
  incluye: TPM_GRUPAL_INCLUYE,
  foto: "/img/productos/portada-tpm-grupal.jpg",
};

const tpm1a1 = {
  marca: "AR Academy" as const,
  resumen:
    "El programa completo con una mentora solo para ti: tu ruta personalizada, mentorías privadas y clases presenciales con Arianny.",
  incluye: TPM_1A1_INCLUYE,
  foto: "/img/productos/portada-tpm-1a1.jpg",
};

export const PRODUCTOS: Producto[] = [
  {
    id: "comunidad",
    marca: "AR Academy",
    nombre: "Comunidad AR Academy",
    concepto: "Comunidad AR Academy · pago único",
    euros: 199,
    resumen:
      "Las clases para conseguir tus primeros logros como modelo: tus primeras colaboraciones con fotógrafos y tus primeros ingresos con una marca.",
    incluye: COMUNIDAD_INCLUYE,
    foto: "/img/productos/portada-comunidad.jpg",
    visible: true,
    daComunidad: true,
    accesoInmediato: true,
  },
  {
    id: "the-perfect-model-grupal",
    nombre: "The Perfect Model · Grupal",
    concepto: "The Perfect Model Grupal · pago único",
    euros: 3200,
    visible: true,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-1a1",
    nombre: "The Perfect Model · 1 a 1",
    concepto: "The Perfect Model 1 a 1 · pago único",
    euros: 4500,
    visible: true,
    ...tpm1a1,
  },

  // Los enlaces de las closers y las setters (no salen en /productos). Con beca, 2.897 € y 3.997 €
  // (Carlos, 24-12: es lo que ofrece Ari; el grupal normal, 3.200 €); las cuotas van sobre el precio con beca.
  {
    id: "the-perfect-model-grupal-beca",
    nombre: "The Perfect Model · Grupal, con beca",
    concepto: "The Perfect Model Grupal con beca · pago único",
    euros: 2897,
    desde: "3.200 €",
    visible: false,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-grupal-2-cuotas",
    nombre: "The Perfect Model · Grupal, en 2 cuotas",
    concepto: "The Perfect Model Grupal · cuota (2 cuotas de 1.536 €)",
    euros: 1536,
    cuotas: 2,
    visible: false,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-grupal-3-cuotas",
    nombre: "The Perfect Model · Grupal, en 3 cuotas",
    concepto: "The Perfect Model Grupal · cuota (3 cuotas de 1.092 €)",
    euros: 1092,
    cuotas: 3,
    visible: false,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-1a1-beca",
    nombre: "The Perfect Model · 1 a 1, con beca",
    concepto: "The Perfect Model 1 a 1 con beca · pago único",
    euros: 3997,
    desde: "4.500 €",
    visible: false,
    ...tpm1a1,
  },
  {
    id: "the-perfect-model-1a1-2-cuotas",
    nombre: "The Perfect Model · 1 a 1, en 2 cuotas",
    concepto: "The Perfect Model 1 a 1 · cuota (2 cuotas de 2.099 €)",
    euros: 2099,
    cuotas: 2,
    visible: false,
    ...tpm1a1,
  },
  {
    id: "the-perfect-model-1a1-3-cuotas",
    nombre: "The Perfect Model · 1 a 1, en 3 cuotas",
    concepto: "The Perfect Model 1 a 1 · cuota (3 cuotas de 1.499 €)",
    euros: 1499,
    cuotas: 3,
    visible: false,
    ...tpm1a1,
  },
  // AR Studio: una sola muestra para la tienda (Carlos, 01-12: «solo se pone una para que vean qué
  // es»). El estudio tiene más duraciones y su plan mensual, que se reservan en su propia web con el
  // calendario. Lleva «AR Studio» en la página del banco y su propio principio de pedido («S»).
  {
    id: "estudio-2-horas",
    marca: "AR Studio",
    nombre: "Alquiler de AR Studio · 2 horas",
    concepto: "Alquiler de AR Studio · 2 horas entre semana",
    euros: 96.8,
    resumen:
      "Nuestro estudio de 89 m² en Valencia, con luz natural, luces profesionales y todo el material incluido, para tus fotos o tu contenido.",
    incluye: [
      "2 horas de estudio, de lunes a viernes",
      "Luz natural y luces profesionales",
      "Todo el material del estudio incluido",
      "Después del pago te escribimos para elegir el día y la hora",
    ],
    foto: "/img/productos/estudio-horas.jpg",
    visible: true,
  },
  // Las 15 que pagan la Comunidad antigua a 27 €/mes y prefieren pasar al pago único (Carlos,
  // 01-12): ya están en Skool, así que este pago no avisa a Make (no les llega otra bienvenida).
  // Al pagar, Yusbely cancela su suscripción de Stripe.
  {
    id: "comunidad-pago-unico-alumnas",
    marca: "AR Academy",
    nombre: "Comunidad AR Academy · pago único",
    concepto: "Comunidad AR Academy · paso de 27 €/mes a pago único",
    euros: 199,
    resumen:
      "Dejas la cuota de 27 €/mes y te quedas en la Comunidad para siempre, con un solo pago.",
    incluye: COMUNIDAD_INCLUYE,
    foto: "/img/productos/portada-comunidad.jpg",
    visible: false,
  },
  // La prueba de la compra real que pide Comercia antes de empezar (02-12): 1 € con una tarjeta de
  // verdad, y luego se devuelve desde Canales. No avisa a nadie. Se puede quitar después.
  {
    id: "prueba-1-euro",
    marca: "AR Academy",
    nombre: "Prueba del TPV · 1 €",
    concepto: "Prueba del TPV de AR Academy (se devuelve)",
    euros: 1,
    resumen: "Un pago de prueba de 1 € para comprobar el TPV en real. Se devuelve después.",
    incluye: ["Nada: es solo para comprobar que el pago funciona", "Se devuelve desde el portal del banco"],
    foto: "/img/productos/portada-comunidad.jpg",
    visible: false,
  },
  ...[200, 300, 500].map(
    (euros): Producto => ({
      id: `reserva-${euros}`,
      marca: "AR Academy",
      nombre: `Reserva de plaza · ${euros} €`,
      concepto: `Reserva de plaza en The Perfect Model · ${euros} €`,
      euros,
      resumen:
        "Reservas tu plaza en The Perfect Model. Lo que pagas ahora se descuenta del precio del programa.",
      incluye: [
        "Tu plaza guardada en The Perfect Model",
        "Se descuenta del precio del programa",
      ],
      foto: "/img/productos/portada-reserva.jpg",
      visible: false,
    }),
  ),
  // Dos pagos sueltos para las llamadas (Carlos, 03-12: «dos enlaces, uno de 700 y otro de 1.000
  // euros para la academia»). Se descuentan del precio del programa, como las reservas.
  ...[700, 1000].map(
    (euros): Producto => ({
      id: `pago-${euros}`,
      marca: "AR Academy",
      nombre: `The Perfect Model · pago a cuenta de ${formatoEuros(euros)}`,
      concepto: `The Perfect Model · pago a cuenta de ${formatoEuros(euros)}`,
      euros,
      resumen:
        "Un pago a cuenta de The Perfect Model, el que acordaste en tu llamada. Se descuenta del precio del programa.",
      incluye: [
        "Tu plaza en The Perfect Model",
        "Se descuenta del precio del programa",
      ],
      foto: "/img/productos/portada-pago-a-cuenta.jpg",
      visible: false,
    }),
  ),
];

export function producto(id: string): Producto | null {
  return PRODUCTOS.find((p) => p.id === id) ?? null;
}

/** Los euros como se escriben en la página: 3.000 €, 942 €, 96,80 €. */
export function formatoEuros(euros: number): string {
  // A mano: en español, toLocaleString no pone el punto en los números de 4 cifras (3000).
  const cent = Math.round(euros * 100);
  const enteros = String(Math.floor(cent / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return cent % 100 ? `${enteros},${String(cent % 100).padStart(2, "0")} €` : `${enteros} €`;
}
