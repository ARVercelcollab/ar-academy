import { test } from "node:test";
import assert from "node:assert/strict";
import { contactoDeToken, tokenDePlan } from "./token";

process.env.PLAN_TOKEN_SECRET = "clave-de-prueba-para-los-tests";

// Un id inventado cuya firma lleva guion, para probar justo el caso que fallaba.
const ids = Array.from({ length: 400 }, (_, i) => "contactoDePrueba" + String(i).padStart(4, "0"));
const conGuion = ids.find((id) => /-/.test(tokenDePlan(id).split(".")[1]))!;

test("el enlace entero abre", () => {
  for (const id of ids) assert.equal(contactoDeToken(tokenDePlan(id)), id);
});

test("el enlace que ha perdido un guion al copiarlo también abre", () => {
  const roto = tokenDePlan(conGuion).replace("-", "");
  assert.notEqual(roto, tokenDePlan(conGuion));
  assert.equal(contactoDeToken(roto), conGuion);
});

test("el enlace al que le falta la última letra también abre", () => {
  assert.equal(contactoDeToken(tokenDePlan(conGuion).slice(0, -1)), conGuion);
});

test("no abre con la firma de otra, cortada de más, con una letra cambiada o con caracteres raros", () => {
  const [id, f] = tokenDePlan(conGuion).split(".");
  const limpia = f.replace(/[-_]/g, "");
  assert.equal(contactoDeToken(id + "." + tokenDePlan(ids.find((x) => x !== id)!).split(".")[1]), null);
  assert.equal(contactoDeToken(id + "." + limpia.slice(0, -3)), null);
  assert.equal(contactoDeToken(id + "." + limpia + "x"), null);
  assert.equal(contactoDeToken(id + "." + "ñ".repeat(limpia.length)), null);
  assert.equal(contactoDeToken(id + "." + (limpia[0] === "A" ? "B" : "A") + limpia.slice(1)), null);
  assert.equal(contactoDeToken(id + "."), null);
  assert.equal(contactoDeToken(id + ".--"), null);
  assert.equal(contactoDeToken(id), null);
});
