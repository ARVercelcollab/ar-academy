import { randomInt } from "node:crypto";

/**
 * El número de pedido de esta web: 12 caracteres, AAMM + una letra + 7 letras o cifras al azar
 * (p. ej. 2612A7K3Q9XZ). La letra es «A» si es de AR Academy y «S» si es de AR Studio (la muestra
 * del estudio de /productos). Redsys pide entre 4 y 12, con los 4 primeros numéricos, y no deja
 * repetir un número en el mismo terminal.
 *
 * La app del estudio usa el MISMO terminal con números solo de cifras (AAMM + 8 cifras de su
 * contador), así que nunca chocan, y en Canales se distingue de un vistazo.
 */
const ALFABETO = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // sin I ni O, que se confunden

export function nuevoPedido(marca: "AR Academy" | "AR Studio" = "AR Academy", ahora: Date = new Date()): string {
  const madrid = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    year: "2-digit",
    month: "2-digit",
  }).formatToParts(ahora);
  const aa = madrid.find((p) => p.type === "year")?.value ?? "00";
  const mm = madrid.find((p) => p.type === "month")?.value ?? "00";
  let azar = "";
  for (let i = 0; i < 7; i++) azar += ALFABETO[randomInt(ALFABETO.length)];
  return `${aa}${mm}${marca === "AR Studio" ? "S" : "A"}${azar}`;
}

/** ¿Lo empezó esta web? (Los de la app del estudio son solo cifras y avisan a la suya.) */
export const esPedidoDeEstaWeb = (pedido: string) => /^\d{4}[AS][0-9A-Z]{7}$/.test(pedido);
