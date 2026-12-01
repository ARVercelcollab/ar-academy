/**
 * Lo que se cobra con el TPV de CaixaBank (Redsys), con sus precios. Carlos, 2026-12-01: precios
 * redondos («en vez de tener precios acabados en 97… vendiéramos en 3.000 y 4.500»), salvo la
 * Comunidad, que se queda en 199 €. Las cuotas van sobre el precio con beca, con el porcentaje de
 * siempre. Lo demás de Stripe no se rehace.
 *
 * Cada producto tiene su página de pago en /pagar/<id>. Los que tienen `visible` salen en
 * /productos; los otros (beca, cuotas, reservas) son enlaces que mandan Ari, las closers y las
 * setters, y no se indexan.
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
  foto: "/img/productos/tpm-grupal.jpg",
};

const tpm1a1 = {
  marca: "AR Academy" as const,
  resumen:
    "El programa completo con una mentora solo para ti: tu ruta personalizada, mentorías privadas y clases presenciales con Arianny.",
  incluye: TPM_1A1_INCLUYE,
  foto: "/img/productos/tpm-1a1.jpg",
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
    foto: "/img/productos/comunidad.jpg",
    visible: true,
    daComunidad: true,
    accesoInmediato: true,
  },
  {
    id: "the-perfect-model-grupal",
    nombre: "The Perfect Model · Grupal",
    concepto: "The Perfect Model Grupal · pago único",
    euros: 3000,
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

  // Los enlaces de las closers y las setters (no salen en /productos).
  {
    id: "the-perfect-model-grupal-beca",
    nombre: "The Perfect Model · Grupal, con beca",
    concepto: "The Perfect Model Grupal con beca · pago único",
    euros: 2500,
    desde: "3.000 €",
    visible: false,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-grupal-2-cuotas",
    nombre: "The Perfect Model · Grupal, en 2 cuotas",
    concepto: "The Perfect Model Grupal · cuota (2 cuotas de 1.325 €)",
    euros: 1325,
    cuotas: 2,
    visible: false,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-grupal-3-cuotas",
    nombre: "The Perfect Model · Grupal, en 3 cuotas",
    concepto: "The Perfect Model Grupal · cuota (3 cuotas de 942 €)",
    euros: 942,
    cuotas: 3,
    visible: false,
    ...tpmGrupal,
  },
  {
    id: "the-perfect-model-1a1-beca",
    nombre: "The Perfect Model · 1 a 1, con beca",
    concepto: "The Perfect Model 1 a 1 con beca · pago único",
    euros: 4000,
    desde: "4.500 €",
    visible: false,
    ...tpm1a1,
  },
  {
    id: "the-perfect-model-1a1-2-cuotas",
    nombre: "The Perfect Model · 1 a 1, en 2 cuotas",
    concepto: "The Perfect Model 1 a 1 · cuota (2 cuotas de 2.100 €)",
    euros: 2100,
    cuotas: 2,
    visible: false,
    ...tpm1a1,
  },
  {
    id: "the-perfect-model-1a1-3-cuotas",
    nombre: "The Perfect Model · 1 a 1, en 3 cuotas",
    concepto: "The Perfect Model 1 a 1 · cuota (3 cuotas de 1.500 €)",
    euros: 1500,
    cuotas: 3,
    visible: false,
    ...tpm1a1,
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
    foto: "/img/productos/comunidad.jpg",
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
      foto: "/img/productos/tpm-grupal.jpg",
      visible: false,
    }),
  ),
];

export function producto(id: string): Producto | null {
  return PRODUCTOS.find((p) => p.id === id) ?? null;
}

/** Los euros como se escriben en la página: 3.000 €, 942 €. */
export function formatoEuros(euros: number): string {
  // A mano: en español, toLocaleString no pone el punto en los números de 4 cifras (3000).
  return `${String(Math.round(euros)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} €`;
}

/** Los servicios del estudio: se reservan y se pagan en su propia web, con el mismo TPV. */
export const SERVICIOS_ESTUDIO = [
  {
    nombre: "Alquiler del estudio por horas",
    resumen:
      "89 m² en Valencia con luz natural, luces profesionales y todo el material incluido. Eliges día y hora en el calendario.",
    precio: "Desde 96,80 € (2 horas entre semana)",
    foto: "/img/productos/estudio-horas.jpg",
    url: "https://www.studioar.es/reservar",
  },
  {
    nombre: "Plan mensual del estudio",
    resumen:
      "Tus horas de estudio cada mes para crear tu contenido, con todo el material incluido.",
    precio: "Desde 129 €/mes",
    foto: "/img/productos/estudio-plan.jpg",
    url: "https://www.studioar.es/planmensual",
  },
] as const;
