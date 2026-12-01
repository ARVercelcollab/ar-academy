import crypto from "node:crypto";

/**
 * El TPV virtual de CaixaBank (Comercia, Cyberpac), que funciona sobre Redsys. Carlos, 2026-12-01:
 * «vamos a dejar de utilizar Stripe». Integración por REDIRECCIÓN, con firma HMAC_SHA256_V1:
 *
 *   1. La web firma los datos del pago y la clienta sale a la página de pago de Redsys (tarjeta o
 *      Bizum; nunca vemos el número de la tarjeta).
 *   2. Redsys avisa del resultado, servidor a servidor, a DS_MERCHANT_MERCHANTURL
 *      (/api/redsys/notificacion), y devuelve a la clienta a URLOK o URLKO con los mismos datos
 *      firmados.
 *
 * Es el mismo código que el del estudio (AR-Studio/ar-studio-reservas, lib/pagos/redsys.js), que ya
 * está probado de principio a fin. Los dos usan el MISMO terminal: el estudio manda «AR Studio» y
 * números de pedido solo con cifras; la academia, «AR Academy» y números con una «A» (src/lib/pagos/
 * pedido.ts). Plan completo: 06-infraestructura/tpv-caixabank/LEEME.md en el repo de la empresa.
 *
 * Variables de entorno (en Vercel; nunca en git):
 *   REDSYS_COMERCIO   número de comercio (FUC)
 *   REDSYS_TERMINAL   terminal, 1 si no se dice otra cosa
 *   REDSYS_CLAVE      clave secreta SHA-256 del comercio (base64)
 *   REDSYS_ENTORNO    «pruebas» o «real»
 *   REDSYS_METODOS    opcional: «C» solo tarjeta, «z» solo Bizum; vacío = lo que tenga el terminal
 */

const URLS = {
  pruebas: "https://sis-t.redsys.es:25443/sis/realizarPago",
  real: "https://sis.redsys.es/sis/realizarPago",
} as const;

export type Entorno = keyof typeof URLS;

export function configRedsys() {
  const comercio = process.env.REDSYS_COMERCIO;
  const clave = process.env.REDSYS_CLAVE;
  if (!comercio || !clave) throw new Error("Faltan REDSYS_COMERCIO o REDSYS_CLAVE");
  return {
    comercio,
    clave,
    terminal: process.env.REDSYS_TERMINAL || "1",
    entorno: (process.env.REDSYS_ENTORNO === "real" ? "real" : "pruebas") as Entorno,
    metodos: process.env.REDSYS_METODOS || "",
  };
}

/** ¿Está el TPV configurado? (Sin decir nada de los valores.) */
export function redsysConfigurado(): boolean {
  return !!process.env.REDSYS_COMERCIO && !!process.env.REDSYS_CLAVE;
}

export function redsysEnPruebas(): boolean {
  return process.env.REDSYS_ENTORNO !== "real";
}

// La clave de cada operación: 3DES (CBC, IV a ceros, relleno con ceros) del número de pedido.
export function claveOperacion(claveBase64: string, pedido: string): Buffer {
  const clave = Buffer.from(claveBase64, "base64");
  const datos = Buffer.from(pedido, "utf8");
  const relleno = Buffer.alloc((8 - (datos.length % 8)) % 8, 0);
  const cifrador = crypto.createCipheriv("des-ede3-cbc", clave, Buffer.alloc(8, 0));
  cifrador.setAutoPadding(false);
  return Buffer.concat([cifrador.update(Buffer.concat([datos, relleno])), cifrador.final()]);
}

export function firmar(parametrosBase64: string, pedido: string, claveBase64: string): string {
  return crypto.createHmac("sha256", claveOperacion(claveBase64, pedido)).update(parametrosBase64).digest("base64");
}

// Redsys a veces usa base64 «URL safe» (- y _ en vez de + y /).
const normal = (b64: string) => String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
const urlSafe = (b64: string) => String(b64 || "").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Un campo sin mirar mayúsculas (Redsys devuelve «Ds_Order» y a veces «DS_ORDER»). */
export function campo(obj: Record<string, unknown>, nombre: string): unknown {
  const k = Object.keys(obj).find((x) => x.toLowerCase() === nombre.toLowerCase());
  return k ? obj[k] : undefined;
}

export type CamposFirmados = {
  Ds_SignatureVersion: "HMAC_SHA256_V1";
  Ds_MerchantParameters: string;
  Ds_Signature: string;
};

function parametrosFirmados(parametros: Record<string, string>, pedido: string, clave: string): CamposFirmados {
  const base64 = Buffer.from(JSON.stringify(parametros), "utf8").toString("base64");
  return { Ds_SignatureVersion: "HMAC_SHA256_V1", Ds_MerchantParameters: base64, Ds_Signature: firmar(base64, pedido, clave) };
}

export type Pago = {
  /** 4 a 12 caracteres, los 4 primeros números (src/lib/pagos/pedido.ts). */
  pedido: string;
  importeCent: number;
  /** Lo que ve la clienta en la página de pago y en el recibo (125 caracteres como mucho). */
  descripcion: string;
  titular: string;
  urlOk: string;
  urlKo: string;
  urlNotificacion: string;
  /** Lo que Redsys devuelve tal cual en el aviso (Ds_MerchantData), 1024 caracteres como mucho. */
  datosComercio?: string;
  /** «AR Academy» o «AR Studio»: el nombre que ve la clienta. */
  nombreComercio?: string;
};

/** El formulario que lleva a la clienta a la página de pago de Redsys. */
export function crearPago(p: Pago) {
  const c = configRedsys();
  if (!Number.isInteger(p.importeCent) || p.importeCent <= 0) throw new Error("Importe no válido");
  if (!/^\d{4}[A-Za-z0-9]{0,8}$/.test(p.pedido)) throw new Error("Número de pedido no válido");
  const parametros: Record<string, string> = {
    DS_MERCHANT_AMOUNT: String(p.importeCent),
    DS_MERCHANT_ORDER: p.pedido,
    DS_MERCHANT_MERCHANTCODE: c.comercio,
    DS_MERCHANT_CURRENCY: "978",
    DS_MERCHANT_TRANSACTIONTYPE: "0",
    DS_MERCHANT_TERMINAL: c.terminal,
    DS_MERCHANT_MERCHANTURL: p.urlNotificacion,
    DS_MERCHANT_URLOK: p.urlOk,
    DS_MERCHANT_URLKO: p.urlKo,
    DS_MERCHANT_PRODUCTDESCRIPTION: String(p.descripcion || "").slice(0, 125),
    DS_MERCHANT_TITULAR: String(p.titular || "").slice(0, 60),
    DS_MERCHANT_MERCHANTNAME: p.nombreComercio || "AR Academy",
    DS_MERCHANT_CONSUMERLANGUAGE: "001",
  };
  if (p.datosComercio) {
    if (p.datosComercio.length > 1024) throw new Error("Ds_MerchantData pasa de 1024 caracteres");
    parametros.DS_MERCHANT_MERCHANTDATA = p.datosComercio;
  }
  if (c.metodos) parametros.DS_MERCHANT_PAYMETHODS = c.metodos;
  return { accion: URLS[c.entorno], campos: parametrosFirmados(parametros, p.pedido, c.clave) };
}

export type Resultado = {
  pedido: string;
  pagado: boolean;
  importeCent: number | null;
  /** Ds_Response: de 0000 a 0099, pagado; el resto, denegado (9915 = lo canceló ella). */
  codigo: string;
  autorizacion: string | null;
  /** «C» tarjeta, «z» Bizum… (Ds_ProcessedPayMethod), si lo manda. */
  metodo: string | null;
  datosComercio: string;
  datos: Record<string, unknown>;
};

/**
 * Comprueba la firma de lo que manda Redsys (el aviso por POST o la vuelta por GET) y devuelve el
 * resultado. Si la firma no cuadra, lanza un error: nunca se da nada por pagado sin firma buena.
 */
export function verificar(entrada: Record<string, unknown>): Resultado {
  const c = configRedsys();
  const parametros = String(campo(entrada, "Ds_MerchantParameters") ?? "");
  const firma = String(campo(entrada, "Ds_Signature") ?? "");
  if (!parametros || !firma) throw new Error("Faltan los datos de Redsys");
  const datos = JSON.parse(Buffer.from(normal(parametros), "base64").toString("utf8")) as Record<string, unknown>;
  const pedido = String(campo(datos, "Ds_Order") ?? "");
  if (!pedido) throw new Error("Redsys no manda el número de pedido");
  const a = Buffer.from(urlSafe(firmar(parametros, pedido, c.clave)));
  const b = Buffer.from(urlSafe(firma));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new Error("Firma de Redsys no válida");
  if (String(campo(datos, "Ds_MerchantCode") ?? c.comercio) !== c.comercio) throw new Error("El pago es de otro comercio");
  const respuesta = Number.parseInt(String(campo(datos, "Ds_Response") ?? "9999"), 10);
  const importe = campo(datos, "Ds_Amount");
  const autorizacion = String(campo(datos, "Ds_AuthorisationCode") ?? "").trim();
  // Ds_MerchantData vuelve codificado como en un formulario (%7B…): se deshace con cuidado.
  let datosComercio = String(campo(datos, "Ds_MerchantData") ?? "");
  try {
    datosComercio = decodeURIComponent(datosComercio.replace(/\+/g, " "));
  } catch {
    // se queda como venía
  }
  return {
    pedido,
    pagado: Number.isFinite(respuesta) && respuesta >= 0 && respuesta <= 99,
    importeCent: importe != null && importe !== "" ? Number(importe) : null,
    codigo: String(campo(datos, "Ds_Response") ?? ""),
    autorizacion: autorizacion || null,
    metodo: campo(datos, "Ds_ProcessedPayMethod") != null ? String(campo(datos, "Ds_ProcessedPayMethod")) : null,
    datosComercio,
    datos,
  };
}
