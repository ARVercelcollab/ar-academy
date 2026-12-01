"use client";

import { trackEvent } from "@/lib/tracking";

/**
 * En el navegador: pide a /api/redsys/pago el formulario firmado y lleva a la clienta a la página
 * de pago de Redsys. Se usa en /pagar/<id> y en el formulario de /comunidad.
 */

/** Los utm_*, el fbclid y de dónde viene: los mismos que guardaba la compra con Stripe. */
export function origenDeLaVisita(): Record<string, string | number> {
  const o: Record<string, string | number> = {};
  try {
    const q = new URLSearchParams(window.location.search);
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]) {
      const v = q.get(k);
      if (v) o[k] = v;
    }
    if (o.fbclid) o.ts = Date.now();
    if (document.referrer) {
      const r = new URL(document.referrer);
      if (r.hostname !== window.location.hostname) o.referrer = r.hostname;
    }
  } catch {
    // sin URL o sin referrer: se paga igual
  }
  return o;
}

export type DatosClienta = {
  producto: string;
  nombre: string;
  email: string;
  telefono: string;
  instagram?: string;
  terminos: boolean;
  renuncia: boolean;
  /** La página donde empieza la compra (para Meta). */
  pagina: string;
  /** Lo que se cobra, para el píxel (InitiateCheckout). */
  euros: number;
  /** Cómo lo llama el píxel («AR Academy» para la Comunidad). */
  contenido: string;
  /** false si la página ya contó el InitiateCheckout (el formulario de /comunidad). */
  pixel?: boolean;
};

/** Devuelve un mensaje de error, o nada si ya se va a Redsys. */
export async function irARedsys(d: DatosClienta): Promise<string | null> {
  let res: Response;
  try {
    res = await fetch("/api/redsys/pago", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        producto: d.producto,
        nombre: d.nombre,
        email: d.email,
        telefono: d.telefono,
        instagram: d.instagram,
        terminos: d.terminos,
        renuncia: d.renuncia,
        pagina: d.pagina,
        origen: origenDeLaVisita(),
      }),
    });
  } catch {
    return "Error de conexión. Comprueba tu internet e inténtalo de nuevo.";
  }
  const datos = (await res.json().catch(() => ({}))) as {
    accion?: string;
    campos?: Record<string, string>;
    pedido?: string;
    error?: string;
  };
  if (!res.ok || !datos.accion || !datos.campos) {
    return datos.error || "No hemos podido preparar el pago. Inténtalo de nuevo.";
  }
  if (d.pixel !== false) trackEvent("InitiateCheckout", { content_name: d.contenido, currency: "EUR", value: d.euros });
  // El pedido, para /pago/ok: el terminal de Comercia no añade los datos del pago a la dirección de
  // vuelta («Parámetros en las URLs» apagado), así que la página de gracias lo lee de aquí para
  // contar la compra en el píxel con el mismo id que manda el servidor. Redsys solo devuelve a
  // /pago/ok si el pago ha ido bien. Sin nada personal en la URL.
  guardarPedido({ pedido: datos.pedido || "", producto: d.producto, euros: d.euros, contenido: d.contenido, nombre: d.nombre, email: d.email });

  // Un formulario oculto, enviado por POST: así lo pide Redsys en la integración por redirección.
  const form = document.createElement("form");
  form.method = "POST";
  form.action = datos.accion;
  for (const [nombre, valor] of Object.entries(datos.campos)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = nombre;
    input.value = valor;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  // Si vuelve con «atrás», el navegador puede enseñar la página tal como la dejó: que no quede
  // el formulario dentro.
  setTimeout(() => form.remove(), 0);
  return null;
}

/**
 * Llama a `listo` si ella vuelve a la página con «atrás» desde el banco y el navegador la enseña
 * tal como la dejó (bfcache): así el botón de pagar no se queda en «Un momento…».
 */
export function alVolverAtras(listo: () => void): () => void {
  const f = (e: PageTransitionEvent) => {
    if (e.persisted) listo();
  };
  window.addEventListener("pageshow", f);
  return () => window.removeEventListener("pageshow", f);
}

export type PedidoGuardado = {
  pedido: string;
  producto: string;
  euros: number;
  contenido: string;
  nombre: string;
  email: string;
  ts?: number;
};

const CLAVE = "pago_redsys";

function guardarPedido(p: PedidoGuardado) {
  if (!p.pedido) return;
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ ...p, ts: Date.now() }));
  } catch {
    // sin sessionStorage: la página de gracias sale sin número de pedido
  }
}

/** Lo guardado, tal cual (para useSyncExternalStore). */
export function pedidoGuardadoCrudo(): string {
  try {
    return sessionStorage.getItem(CLAVE) || "";
  } catch {
    return "";
  }
}

/** El pedido que se empezó en esta pestaña, si es de ese producto. */
export function leerPedidoGuardado(crudo: string, producto: string): PedidoGuardado | null {
  try {
    const p = JSON.parse(crudo || "null") as PedidoGuardado | null;
    if (!p || p.producto !== producto || !p.pedido) return null;
    return p;
  } catch {
    return null;
  }
}
