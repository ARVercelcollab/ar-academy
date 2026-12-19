/**
 * Los enlaces de pago de la gestión, sin el banco y sin la gestión: la firma de lo que llega, la página
 * que lleva al banco y el resultado que se le reenvía, con fetch simulado.
 *
 *   npx --yes tsx --test src/lib/pagos/gestion.test.ts
 */
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { firmar } from "./redsys";
import { avisarGestion, esPedidoDeGestion, insistirEnLaGestion, PAUSAS_DE_INSISTIR, leerPagoDeGestion, vueltaCon } from "./gestion";
import { nuevoPedido } from "./pedido";

process.env.REDSYS_COMERCIO = "999008881";
process.env.REDSYS_TERMINAL = "1";
process.env.REDSYS_CLAVE = randomBytes(24).toString("base64");
process.env.REDSYS_ENTORNO = "pruebas";
const CLAVE = randomBytes(32).toString("hex");
process.env.GESTION_AVISOS_CLAVE_WEB = CLAVE;
process.env.GESTION_URL = "https://gestion.example/";

const hex = (texto: string, clave = CLAVE) => createHmac("sha256", clave).update(texto).digest("hex");
const ahora = () => Math.floor(Date.now() / 1000);
const PAGO = { pedido: "2612G7UYF9SA", importe_cent: 150000, concepto: "The Perfect Model 1 a 1 · 1 de 3", vuelta: "https://pagar.ariannyrivasacademy.com/b9ie3j7rd8" };

function sellar(datos: Record<string, unknown>, clave = CLAVE) {
  const d = Buffer.from(JSON.stringify(datos), "utf8").toString("base64url");
  return { datos: d, firma: hex(d, clave) };
}

function avisoDelBanco(datos: Record<string, string>) {
  const b64 = Buffer.from(JSON.stringify(datos), "utf8").toString("base64");
  return new NextRequest("https://x/api/redsys/notificacion", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ Ds_SignatureVersion: "HMAC_SHA256_V1", Ds_MerchantParameters: b64, Ds_Signature: firmar(b64, datos.Ds_Order, process.env.REDSYS_CLAVE!) }).toString(),
  });
}

test("los pedidos de la gestión llevan una G y no chocan con los de la web", () => {
  assert.ok(esPedidoDeGestion("2612G7UYF9SA"));
  assert.ok(!esPedidoDeGestion(nuevoPedido()));
  assert.ok(!esPedidoDeGestion("261200000123"));
});

test("solo se abre lo que viene firmado, entero y reciente", () => {
  const bien = sellar({ ...PAGO, t: ahora() });
  const leido = leerPagoDeGestion(bien.datos, bien.firma);
  assert.ok("pago" in leido);
  assert.equal(leido.pago.importeCent, 150000);

  const otroImporte = sellar({ ...PAGO, importe_cent: 100, t: ahora() });
  assert.deepEqual(leerPagoDeGestion(otroImporte.datos, bien.firma), { motivo: "firma" });
  const otraClave = sellar({ ...PAGO, t: ahora() }, randomBytes(32).toString("hex"));
  assert.deepEqual(leerPagoDeGestion(otraClave.datos, otraClave.firma), { motivo: "firma" });
  assert.deepEqual(leerPagoDeGestion(bien.datos, null), { motivo: "firma" });

  const viejo = sellar({ ...PAGO, t: ahora() - 16 * 60 });
  assert.deepEqual(leerPagoDeGestion(viejo.datos, viejo.firma), { motivo: "caducado" });
  for (const mal of [{ pedido: "2612A7UYF9SA" }, { importe_cent: 0 }, { importe_cent: 10.5 }, { vuelta: "https://otra.com/x" }, { vuelta: "http://pagar.ariannyrivasacademy.com/x" }, { vuelta: "https://malariannyrivasacademy.com/x" }, { t: "ayer" }]) {
    const s = sellar({ ...PAGO, t: ahora(), ...mal });
    assert.deepEqual(leerPagoDeGestion(s.datos, s.firma), { motivo: "datos" }, JSON.stringify(mal));
  }
});

test("sin la clave compartida no se abre nada", () => {
  const s = sellar({ ...PAGO, t: ahora() });
  process.env.GESTION_AVISOS_CLAVE_WEB = "corta";
  try {
    assert.deepEqual(leerPagoDeGestion(s.datos, s.firma), { motivo: "sin_clave" });
  } finally {
    process.env.GESTION_AVISOS_CLAVE_WEB = CLAVE;
  }
});

test("la página lleva al banco con el importe firmado y vuelve a su enlace", async () => {
  const { GET } = await import("../../app/api/redsys/enlace/route");
  const s = sellar({ ...PAGO, concepto: 'Con "comillas" <b>', t: ahora() });
  const res = await GET(new NextRequest(`https://x/api/redsys/enlace?datos=${s.datos}&firma=${s.firma}`));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const html = await res.text();
  assert.match(html, /action="https:\/\/sis-t\.redsys\.es:25443\/sis\/realizarPago"/);
  const b64 = /name="Ds_MerchantParameters" value="([^"]+)"/.exec(html)![1];
  const p = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  assert.equal(p.DS_MERCHANT_AMOUNT, "150000");
  assert.equal(p.DS_MERCHANT_ORDER, "2612G7UYF9SA");
  assert.equal(p.DS_MERCHANT_URLOK, "https://pagar.ariannyrivasacademy.com/b9ie3j7rd8?pagado=2612G7UYF9SA");
  assert.equal(p.DS_MERCHANT_URLKO, "https://pagar.ariannyrivasacademy.com/b9ie3j7rd8?rechazado=2612G7UYF9SA");
  assert.match(p.DS_MERCHANT_MERCHANTURL, /\/api\/redsys\/notificacion$/);
  assert.equal(vueltaCon(new URL("https://pagar.ariannyrivasacademy.com/x?a=1"), "pagado", "P"), "https://pagar.ariannyrivasacademy.com/x?a=1&pagado=P");

  const mala = await GET(new NextRequest(`https://x/api/redsys/enlace?datos=${s.datos}&firma=${"0".repeat(64)}`));
  assert.equal(mala.status, 400);
  assert.doesNotMatch(await mala.text(), /redsys\.es/);
});

test("el resultado del banco llega firmado a la gestión, pagado o no; en pruebas no sale nada", async () => {
  const { POST } = await import("../../app/api/redsys/notificacion/route");
  const llamadas: { url: string; firma: string; cuerpo: string }[] = [];
  let estados = [200];
  const real = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    llamadas.push({ url: String(url), firma: new Headers(init?.headers).get("x-ar-firma") ?? "", cuerpo: String(init?.body) });
    return new Response("{}", { status: estados.length > 1 ? estados.shift()! : estados[0] });
  }) as typeof fetch;
  const pagado = { Ds_Order: "2612G7UYF9SA", Ds_Amount: "150000", Ds_Response: "0000", Ds_MerchantCode: "999008881", Ds_AuthorisationCode: "123456" };
  try {
    assert.equal((await POST(avisoDelBanco(pagado))).status, 200);
    assert.equal(llamadas.length, 0, "con el TPV en pruebas no se avisa");

    process.env.REDSYS_ENTORNO = "real";
    assert.equal((await POST(avisoDelBanco(pagado))).status, 200);
    assert.equal(llamadas.length, 1);
    assert.equal(llamadas[0].url, "https://gestion.example/api/avisos/tpv");
    const [, t, v1] = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(llamadas[0].firma)!;
    assert.equal(v1, hex(`${t}.${llamadas[0].cuerpo}`));
    const c = JSON.parse(llamadas[0].cuerpo);
    assert.deepEqual([c.emisor, c.pedido, c.importe_cent, c.resultado, c.codigo_respuesta, c.autorizacion], ["web", "2612G7UYF9SA", 150000, "pagado", "0000", "123456"]);

    await POST(avisoDelBanco({ ...pagado, Ds_Response: "0190" }));
    assert.equal(JSON.parse(llamadas[1].cuerpo).resultado, "rechazado");

    // Si falla ella, se repite; si el aviso está mal, no.
    llamadas.length = 0;
    estados = [503, 200];
    const r = { pedido: "2612G7UYF9SA", pagado: true, importeCent: 1, codigo: "0000", autorizacion: null, metodo: null, datosComercio: "", datos: {} };
    assert.deepEqual(await avisarGestion(r, [0, 0]), { ok: true });
    assert.equal(llamadas.length, 2);
    llamadas.length = 0;
    estados = [422];
    assert.equal((await avisarGestion(r, [0, 0])).ok, false);
    assert.equal(llamadas.length, 1);
    llamadas.length = 0;
    estados = [500];
    const caida = await avisarGestion(r, [0, 0]);
    assert.equal(caida.ok, false);
    assert.equal(llamadas.length, 3);

    // Luego se insiste: si vuelve, se apunta y no se molesta a nadie
    process.env.AVISOS_DISCORD_URL = "https://discord.example/hook";
    llamadas.length = 0;
    estados = [502, 200];
    assert.deepEqual(await insistirEnLaGestion(r, caida, [0, 0, 0]), { ok: true });
    assert.deepEqual(llamadas.map((x) => x.url), ["https://gestion.example/api/avisos/tpv", "https://gestion.example/api/avisos/tpv"]);
    // Si no vuelve, se dice en el Discord del equipo, sin datos de ella
    llamadas.length = 0;
    estados = [502];
    assert.equal((await insistirEnLaGestion(r, caida, [0, 0])).ok, false);
    assert.equal(llamadas.length, 3);
    assert.equal(llamadas[2].url, "https://discord.example/hook");
    assert.match(JSON.parse(llamadas[2].cuerpo).content, /2612G7UYF9SA/);
    // Un 4xx no se repite, pero se dice; un rechazado que no llega, ni eso
    llamadas.length = 0;
    await insistirEnLaGestion(r, { error: "La gestión respondió 422", repetir: false }, [0, 0]);
    assert.deepEqual(llamadas.map((x) => x.url), ["https://discord.example/hook"]);
    llamadas.length = 0;
    await insistirEnLaGestion({ ...r, pagado: false }, { error: "x", repetir: false }, [0]);
    assert.equal(llamadas.length, 0);

    // Con el TPV en pruebas nunca se avisa a la gestión de verdad por no haber dicho otra
    process.env.REDSYS_ENTORNO = "pruebas";
    const dicha = process.env.GESTION_URL;
    delete process.env.GESTION_URL;
    const sinUrl = await avisarGestion(r, []);
    process.env.GESTION_URL = dicha;
    assert.equal(sinUrl.ok, false);
    assert.match(sinUrl.error!, /GESTION_URL/);
    assert.equal(llamadas.length, 0);
  } finally {
    globalThis.fetch = real;
    process.env.REDSYS_ENTORNO = "pruebas";
  }
});

test("aunque la gestión se quede colgada, da tiempo a avisar al equipo antes de que Vercel corte", async () => {
  const { maxDuration } = await import("../../app/api/redsys/notificacion/route");
  const intento = 12000;
  const primera = 3 * intento + 2000 + 6000;
  const segunda = PAUSAS_DE_INSISTIR.reduce((a, p) => a + p + intento, 0);
  assert.ok(primera + segunda + 8000 < (maxDuration - 20) * 1000);
});
