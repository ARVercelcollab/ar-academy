import { createHmac, timingSafeEqual } from "node:crypto";
import { redsysEnPruebas, type Resultado } from "@/lib/pagos/redsys";

/**
 * Los enlaces de pago de la gestión (gestion.ariannyrivasacademy.com): la gestión dice qué cobrar, esta
 * web abre el pago con la clave del banco, que no sale de Vercel, y le reenvía el resultado. El contrato
 * completo está en el repo de la empresa: 06-infraestructura/gestion/docs/tpv-web.md.
 *
 *   gestión → web   GET  /api/redsys/enlace?datos=<base64url>&firma=<hex>
 *   web → gestión   POST <GESTION_URL>/api/avisos/tpv, con la cabecera X-AR-Firma
 *
 * Variables de entorno (en Vercel; nunca en git):
 *   GESTION_AVISOS_CLAVE_WEB   la clave compartida con la gestión, de 32 caracteres o más (no es la del TPV)
 *   GESTION_URL                opcional con el TPV real: https://gestion.ariannyrivasacademy.com si no se dice otra
 *                              cosa. Con el TPV en pruebas es obligatoria: sin ella no se avisa a nadie, para que un
 *                              pago de prueba no pueda llegar nunca a la gestión de verdad.
 *   AVISOS_DISCORD_URL         un webhook del Discord del equipo. Si un pago no se ha podido apuntar en la gestión, lo
 *                              dice ahí (solo el pedido, el importe y el motivo). Sin ella, solo queda en los registros de Vercel.
 */

/** Lo que tarda como mucho en valer un enlace firmado por la gestión. */
export const MINUTOS_DEL_ENLACE = 15;

export function claveGestion(): string | null {
  const c = process.env.GESTION_AVISOS_CLAVE_WEB?.trim();
  return c && c.length >= 32 ? c : null;
}

const hmac = (clave: string, texto: string) => createHmac("sha256", clave).update(texto, "utf8").digest("hex");

function iguales(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** ¿Es de un enlace de la gestión? (AAMM + G + 7; los de esta web llevan A o S.) */
export const esPedidoDeGestion = (pedido: string) => /^\d{4}G[0-9A-Z]{7}$/.test(pedido);

export type PagoDeGestion = {
  pedido: string;
  importeCent: number;
  concepto: string;
  /** Su enlace de pago, adonde vuelve al terminar. */
  vuelta: URL;
};

/** A qué direcciones se puede volver: las de la casa y, fuera de la web real, el ordenador. */
function vueltaValida(texto: unknown): URL | null {
  try {
    const u = new URL(String(texto ?? ""));
    const casa = u.hostname === "ariannyrivasacademy.com" || u.hostname.endsWith(".ariannyrivasacademy.com");
    if (u.protocol === "https:" && casa) return u;
    if (process.env.VERCEL_ENV !== "production" && u.hostname === "localhost") return u;
    return null;
  } catch {
    return null;
  }
}

/**
 * Lee lo que manda la gestión. Devuelve el pago, o el motivo por el que no se abre: nunca se abre un
 * pago con un importe que no venga firmado.
 */
export function leerPagoDeGestion(
  datos: string | null,
  firma: string | null,
  ahoraSegundos = Math.floor(Date.now() / 1000),
): { pago: PagoDeGestion } | { motivo: "sin_clave" | "firma" | "caducado" | "datos" } {
  const clave = claveGestion();
  if (!clave) return { motivo: "sin_clave" };
  if (!datos || !firma || !iguales(hmac(clave, datos), firma.toLowerCase())) return { motivo: "firma" };
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(Buffer.from(datos, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    return { motivo: "datos" };
  }
  if (!o || typeof o !== "object") return { motivo: "datos" };
  const t = Number(o.t);
  if (!Number.isInteger(t)) return { motivo: "datos" };
  if (Math.abs(ahoraSegundos - t) > MINUTOS_DEL_ENLACE * 60) return { motivo: "caducado" };
  const pedido = String(o.pedido ?? "");
  const importeCent = Number(o.importe_cent);
  const vuelta = vueltaValida(o.vuelta);
  if (!esPedidoDeGestion(pedido) || !Number.isInteger(importeCent) || importeCent <= 0 || !vuelta) return { motivo: "datos" };
  return { pago: { pedido, importeCent, concepto: String(o.concepto ?? "AR Academy").slice(0, 125), vuelta } };
}

/** Su enlace de pago, con el resultado: `?pagado=<pedido>` o `?rechazado=<pedido>`. */
export function vueltaCon(vuelta: URL, resultado: "pagado" | "rechazado", pedido: string): string {
  const u = new URL(vuelta);
  u.searchParams.set(resultado, pedido);
  return u.toString();
}

const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/**
 * Le reenvía a la gestión lo que ha dicho el banco. Repetir es seguro: la gestión apunta cada pedido una
 * sola vez. Se prueba hasta tres veces si no contesta o falla ella (5xx); un 4xx no se repite
 * (`repetir: false`). Lo que viene después si no entra está en `insistirEnLaGestion`.
 */
export async function avisarGestion(r: Resultado, pausas: number[] = [2000, 6000]): Promise<{ ok: boolean; error?: string; repetir?: boolean }> {
  const clave = claveGestion();
  if (!clave) return { ok: false, error: "Falta GESTION_AVISOS_CLAVE_WEB", repetir: false };
  const dicha = process.env.GESTION_URL?.trim();
  if (!dicha && redsysEnPruebas()) return { ok: false, error: "Con el TPV en pruebas hace falta GESTION_URL, la de una gestión de prueba", repetir: false };
  const base = (dicha || "https://gestion.ariannyrivasacademy.com").replace(/\/+$/, "");
  const cuerpo = JSON.stringify({
    emisor: "web",
    pedido: r.pedido,
    importe_cent: r.importeCent,
    resultado: r.pagado ? "pagado" : "rechazado",
    cobrado_en: new Date().toISOString(),
    codigo_respuesta: r.codigo,
    autorizacion: r.autorizacion,
  });
  let error = "";
  for (let i = 0; i <= pausas.length; i++) {
    if (i > 0) await esperar(pausas[i - 1]);
    const t = Math.floor(Date.now() / 1000);
    try {
      const res = await fetch(`${base}/api/avisos/tpv`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-ar-firma": `t=${t},v1=${hmac(clave, `${t}.${cuerpo}`)}` },
        body: cuerpo,
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) return { ok: true };
      error = `La gestión respondió ${res.status}`;
      if (res.status < 500) return { ok: false, error, repetir: false };
    } catch (e) {
      error = `La gestión no respondió (${String(e).slice(0, 120)})`;
    }
  }
  return { ok: false, error, repetir: true };
}

/**
 * Las pausas de la segunda tanda. Los 300 segundos de la función tienen que dar para todo aunque la gestión se quede colgada y
 * cada intento agote su espera: 3 intentos y 8 s de pausas, estas pausas con otros 3 intentos, y el aviso al equipo.
 */
export const PAUSAS_DE_INSISTIR = [20000, 60000, 90000];

/**
 * Después de contestar al banco, se insiste si la gestión no estaba (Redsys no repite sus avisos) y, si tampoco entra, se
 * avisa al equipo. En la gestión, el pedido sale además en «Por revisar» a las 2 horas, salvo que antes hubiera llegado un
 * rechazo del mismo pedido: por eso el aviso al equipo es el que cuenta.
 */
export async function insistirEnLaGestion(
  r: Resultado,
  primero: { error?: string; repetir?: boolean },
  pausas: number[] = PAUSAS_DE_INSISTIR,
): Promise<{ ok: boolean; error?: string }> {
  let ultimo: { ok: boolean; error?: string; repetir?: boolean } = { ok: false, ...primero };
  for (const p of pausas) {
    if (ultimo.repetir === false) break;
    await esperar(p);
    ultimo = await avisarGestion(r, []);
    if (ultimo.ok) return { ok: true };
  }
  console.error(`redsys: ${r.pedido} ${r.pagado ? "PAGADO pero SIN APUNTAR en la gestión" : "no pagado y sin avisar a la gestión"}: ${ultimo.error}. Hay que mirarlo en Canales.`);
  // Un rechazado que no llega no corre prisa: la chica sigue con su enlace sin pagar.
  if (r.pagado) await decirloAlEquipo(`Un pago ha entrado en el banco y no se ha podido apuntar en la gestión. Pedido ${r.pedido}, ${(r.importeCent ?? 0) / 100} €. Motivo: ${ultimo.error}. Hay que mirarlo en Canales y apuntarlo a mano.`);
  return { ok: false, error: ultimo.error };
}

async function decirloAlEquipo(content: string): Promise<void> {
  const url = process.env.AVISOS_DISCORD_URL?.trim();
  if (!url) return;
  try {
    await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ content, allowed_mentions: { parse: [] } }), signal: AbortSignal.timeout(8000) });
  } catch (e) {
    console.error("redsys: tampoco se ha podido avisar al equipo", String(e).slice(0, 120));
  }
}
