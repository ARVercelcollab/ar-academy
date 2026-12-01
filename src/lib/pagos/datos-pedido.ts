import type { Navegador } from "@/lib/meta";

/**
 * Lo que la web necesita saber del pedido cuando Redsys avisa de que está pagado: qué compró y
 * quién es. La web de la academia no tiene base de datos, así que viaja DENTRO del pago, en
 * Ds_MerchantData, y Redsys lo devuelve firmado en el aviso y en la vuelta. Nadie lo puede cambiar
 * por el camino: si la firma no cuadra, el aviso se rechaza (src/lib/pagos/redsys.ts).
 *
 * Va en base64url, para que ni los acentos ni los signos dependan de cómo lo codifique Redsys.
 * Redsys admite 1024 caracteres: en base64 son unos 760 bytes de datos. Si no cabe todo, se va
 * soltando lo menos importante (el navegador para Meta y luego los utm), nunca el producto ni el
 * email.
 */
export type DatosPedido = {
  /** El id del producto (src/lib/productos.ts). */
  p: string;
  n: string; // nombre
  e: string; // email
  t: string; // teléfono, con prefijo
  i?: string; // su @ de Instagram, sin arroba
  /** Marcó la casilla del desistimiento, con la hora (ISO). */
  r?: string;
  u?: Record<string, string>; // utm_* y referrer
  nav?: Partial<Navegador>;
  /** La página donde empezó la compra (/comunidad o /pagar/<id>). */
  pg?: string;
};

const MAX = 1024;

const aB64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");

export function codificarDatos(d: DatosPedido): string {
  const intentos: DatosPedido[] = [
    d,
    { ...d, nav: d.nav ? { ip: d.nav.ip, fbp: d.nav.fbp, fbc: d.nav.fbc } : undefined },
    { ...d, nav: d.nav ? { fbc: d.nav.fbc } : undefined },
    { ...d, nav: undefined },
    { ...d, nav: undefined, u: undefined },
    { p: d.p, n: d.n.slice(0, 60), e: d.e, t: d.t, r: d.r },
  ];
  for (const x of intentos) {
    const b = aB64(JSON.stringify(x));
    if (b.length <= MAX) return b;
  }
  throw new Error("Los datos del pedido no caben en Ds_MerchantData");
}

export function leerDatos(b64: string): DatosPedido | null {
  try {
    const d = JSON.parse(Buffer.from(String(b64 || ""), "base64url").toString("utf8"));
    if (!d || typeof d !== "object" || typeof d.p !== "string" || typeof d.e !== "string") return null;
    return d as DatosPedido;
  } catch {
    return null;
  }
}
