/**
 * Pruebas del cobro con el TPV de CaixaBank (Redsys), sin el banco: la firma, el número de pedido,
 * los datos que viajan en el pago y el aviso (/api/redsys/notificacion), con fetch simulado.
 *
 *   npx --yes tsx --test src/lib/pagos/redsys.test.ts
 *
 * La clave es una al azar (no la del TPV): la firma funciona igual con cualquier clave 3DES.
 */
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { crearPago, verificar, firmar } from "./redsys";
import { nuevoPedido, esPedidoDeEstaWeb } from "./pedido";
import { codificarDatos, leerDatos } from "./datos-pedido";
import { producto, formatoEuros, PRODUCTOS } from "../productos";

process.env.REDSYS_COMERCIO = "999008881";
process.env.REDSYS_TERMINAL = "1";
process.env.REDSYS_CLAVE = randomBytes(24).toString("base64");
process.env.REDSYS_ENTORNO = "pruebas";
// (Las funciones leen las variables al llamarlas, no al importarlas.)

/** Lo que mandaría Redsys en el aviso: sus parámetros en base64 y firmados con la clave. */
function avisoDeRedsys(datos: Record<string, string>) {
  const b64 = Buffer.from(JSON.stringify(datos), "utf8").toString("base64");
  return { Ds_SignatureVersion: "HMAC_SHA256_V1", Ds_MerchantParameters: b64, Ds_Signature: firmar(b64, datos.Ds_Order, process.env.REDSYS_CLAVE!) };
}

test("el número de pedido: AAMM + A (o S, el estudio) + 7, y no choca con los de la app del estudio", () => {
  const p = nuevoPedido("AR Academy", new Date("2026-12-01T10:00:00Z"));
  assert.match(p, /^2612A[0-9A-Z]{7}$/);
  assert.equal(p.length, 12);
  assert.match(nuevoPedido("AR Studio", new Date("2026-12-01T10:00:00Z")), /^2612S[0-9A-Z]{7}$/);
  assert.ok(esPedidoDeEstaWeb(p));
  assert.ok(!esPedidoDeEstaWeb("261200000123"), "los de la app del estudio son solo cifras");
  const muchos = new Set(Array.from({ length: 2000 }, () => nuevoPedido()));
  assert.equal(muchos.size, 2000);
});

test("los datos del pedido van y vuelven, con acentos, y nunca pasan de 1024", () => {
  const d = { p: "comunidad", n: "María José Núñez", e: "maria@gmail.com", t: "+34612345678", i: "mariajo", r: "2026-12-01T10:00:00.000Z" };
  const b = codificarDatos(d);
  assert.deepEqual(leerDatos(b), d);
  const largo = codificarDatos({ ...d, u: { source: "x".repeat(40), medium: "y".repeat(40), campaign: "z".repeat(40), content: "w".repeat(40) }, nav: { ip: "1.2.3.4", ua: "u".repeat(200), fbp: "f".repeat(60), fbc: "c".repeat(400) }, pg: "/comunidad" });
  assert.ok(largo.length <= 1024);
  assert.equal(leerDatos(largo)?.e, d.e);
  assert.equal(leerDatos("basura"), null);
});

test("los precios: 1 a 1, 4.500 € y 3.997 € con beca; grupal, 3.200 € y 2.897 € (Carlos, 24-12)", () => {
  const euros = (id: string) => producto(id)?.euros;
  assert.equal(euros("comunidad"), 199);
  assert.equal(euros("the-perfect-model-grupal"), 3200);
  assert.equal(euros("the-perfect-model-grupal-beca"), 2897);
  assert.equal(euros("the-perfect-model-grupal-2-cuotas"), 1536);
  assert.equal(euros("the-perfect-model-grupal-3-cuotas"), 1092);
  assert.equal(euros("the-perfect-model-1a1"), 4500);
  assert.equal(euros("the-perfect-model-1a1-beca"), 3997);
  assert.equal(euros("the-perfect-model-1a1-2-cuotas"), 2099);
  assert.equal(euros("the-perfect-model-1a1-3-cuotas"), 1499);
  assert.deepEqual(PRODUCTOS.filter((p) => p.id.startsWith("reserva")).map((p) => p.euros), [200, 300, 500]);
  assert.deepEqual(PRODUCTOS.filter((p) => p.visible).map((p) => p.id), ["comunidad", "the-perfect-model-grupal", "the-perfect-model-1a1", "estudio-2-horas"]);
  assert.equal(producto("estudio-2-horas")?.marca, "AR Studio");
  assert.equal(formatoEuros(3000), "3.000 €");
  assert.equal(formatoEuros(942), "942 €");
  assert.equal(formatoEuros(96.8), "96,80 €");
  for (const p of PRODUCTOS) assert.ok(p.concepto.length <= 125, p.id);
});

test("el pago firmado lleva el importe, «AR Academy» y la URL del aviso", () => {
  const { accion, campos } = crearPago({
    pedido: "2612AABCDEFG",
    importeCent: 19900,
    descripcion: "Comunidad AR Academy · pago único",
    titular: "María",
    urlOk: "https://x/pago/ok?p=comunidad",
    urlKo: "https://x/pago/ko?p=comunidad",
    urlNotificacion: "https://x/api/redsys/notificacion",
    datosComercio: "abc",
  });
  assert.equal(accion, "https://sis-t.redsys.es:25443/sis/realizarPago");
  const p = JSON.parse(Buffer.from(campos.Ds_MerchantParameters, "base64").toString("utf8"));
  assert.equal(p.DS_MERCHANT_AMOUNT, "19900");
  assert.equal(p.DS_MERCHANT_MERCHANTNAME, "AR Academy");
  assert.equal(p.DS_MERCHANT_MERCHANTDATA, "abc");
  assert.equal(p.DS_MERCHANT_MERCHANTURL, "https://x/api/redsys/notificacion");
  assert.equal(campos.Ds_Signature, firmar(campos.Ds_MerchantParameters, "2612AABCDEFG", process.env.REDSYS_CLAVE!));
  assert.throws(() => crearPago({ pedido: "AB12", importeCent: 100, descripcion: "", titular: "", urlOk: "", urlKo: "", urlNotificacion: "" }));
});

test("la vuelta: firma buena → pagado; firma cambiada → error; 0190 → denegado", () => {
  const datos = codificarDatos({ p: "comunidad", n: "Ana", e: "ana@gmail.com", t: "+34600000000" });
  const ok = avisoDeRedsys({ Ds_Order: "2612AABCDEFG", Ds_Amount: "19900", Ds_Response: "0000", Ds_MerchantCode: "999008881", Ds_MerchantData: datos, Ds_AuthorisationCode: "123456" });
  const r = verificar(ok);
  assert.equal(r.pagado, true);
  assert.equal(r.importeCent, 19900);
  assert.equal(leerDatos(r.datosComercio)?.e, "ana@gmail.com");
  assert.throws(() => verificar({ ...ok, Ds_Signature: ok.Ds_Signature.replace(/^./, (c) => (c === "A" ? "B" : "A")) }));
  const otro = avisoDeRedsys({ Ds_Order: "2612AABCDEFG", Ds_Amount: "19900", Ds_Response: "0000", Ds_MerchantCode: "111111111" });
  assert.throws(() => verificar(otro), /otro comercio/);
  assert.equal(verificar(avisoDeRedsys({ Ds_Order: "2612AABCDEFG", Ds_Amount: "19900", Ds_Response: "0190" })).pagado, false);
  // Redsys a veces devuelve Ds_MerchantData codificado como en un formulario.
  const codificado = avisoDeRedsys({ Ds_Order: "2612AABCDEFG", Ds_Amount: "19900", Ds_Response: "0000", Ds_MerchantData: encodeURIComponent(datos) });
  assert.equal(leerDatos(verificar(codificado).datosComercio)?.n, "Ana");
});

test("el aviso: en pruebas no avisa a nadie; en real avisa a Make con los datos de la compra", async () => {
  const { POST } = await import("../../app/api/redsys/notificacion/route");
  const { NextRequest } = await import("next/server");
  const llamadas: { url: string; cuerpo: unknown }[] = [];
  const fetchReal = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    llamadas.push({ url: String(url), cuerpo: init?.body ? JSON.parse(String(init.body)) : null });
    return new Response(JSON.stringify({ data: {} }), { status: 200, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
  const aviso = (datos: Record<string, string>) =>
    new NextRequest("https://x/api/redsys/notificacion", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(avisoDeRedsys(datos)).toString(),
    });
  const datos = codificarDatos({ p: "comunidad", n: "Ana Pérez", e: "ana@gmail.com", t: "+34600000000" });
  const pagado = { Ds_Order: "2612AABCDEFG", Ds_Amount: "19900", Ds_Response: "0000", Ds_MerchantData: datos };
  try {
    process.env.MAKE_WEBHOOK_URL = "https://make.example/hook";
    let res = await POST(aviso(pagado));
    assert.equal(res.status, 200);
    assert.equal(llamadas.length, 0, "en pruebas no sale nada");

    process.env.REDSYS_ENTORNO = "real";
    res = await POST(aviso(pagado));
    assert.equal(res.status, 200);
    const make = llamadas.find((l) => l.url === "https://make.example/hook");
    assert.ok(make, "avisa a Make");
    assert.equal((make.cuerpo as { email: string }).email, "ana@gmail.com");
    assert.equal((make.cuerpo as { amount: number }).amount, 199);
    assert.equal((make.cuerpo as { pedido: string }).pedido, "2612AABCDEFG");

    // Un importe que no es el de la Comunidad: no da acceso.
    llamadas.length = 0;
    res = await POST(aviso({ ...pagado, Ds_Amount: "100" }));
    assert.equal(res.status, 200);
    assert.equal(llamadas.length, 0);

    // The Perfect Model: no se avisa a Make.
    res = await POST(aviso({ ...pagado, Ds_Amount: "300000", Ds_MerchantData: codificarDatos({ p: "the-perfect-model-grupal", n: "Ana", e: "ana@gmail.com", t: "+34600000000" }) }));
    assert.equal(res.status, 200);
    assert.equal(llamadas.length, 0);

    // Firma mala: 400.
    const malo = new NextRequest("https://x/api/redsys/notificacion", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ ...avisoDeRedsys(pagado), Ds_Signature: "xxxx" }).toString(),
    });
    assert.equal((await POST(malo)).status, 400);
  } finally {
    globalThis.fetch = fetchReal;
    process.env.REDSYS_ENTORNO = "pruebas";
    delete process.env.MAKE_WEBHOOK_URL;
  }
});
