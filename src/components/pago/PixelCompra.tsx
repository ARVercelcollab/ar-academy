"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/tracking";
import { leerPedidoGuardado, pedidoGuardadoCrudo } from "@/lib/pagos/cliente";

// sessionStorage no avisa de cambios en la misma pestaña: basta con leerlo una vez.
const sinCambios = () => () => {};

/**
 * En /pago/ok: la compra en el píxel, con el número de pedido como id. El aviso de Redsys la manda
 * también desde el servidor con el mismo id, y Meta las une en una sola (src/lib/meta.ts).
 *
 * El pedido sale de los datos firmados de la vuelta si Redsys los manda (`verificado`), o si no del
 * que se guardó en esta pestaña al salir al banco (src/lib/pagos/cliente.ts). En ese caso enseña
 * también el número de pedido y el correo, para que ella los tenga a mano.
 */
export default function PixelCompra({
  producto,
  verificado,
  contar,
}: {
  producto: string;
  verificado: { pedido: string; euros: number; contenido: string } | null;
  /** Si se cuenta en el píxel (solo la Comunidad y no en pruebas); si no, solo enseña el pedido. */
  contar: boolean;
}) {
  const hecho = useRef(false);
  const crudo = useSyncExternalStore(sinCambios, pedidoGuardadoCrudo, () => "");
  const guardado = useMemo(() => (verificado ? null : leerPedidoGuardado(crudo, producto)), [crudo, producto, verificado]);
  const compra = useMemo(
    () => verificado ?? (guardado ? { pedido: guardado.pedido, euros: guardado.euros, contenido: guardado.contenido } : null),
    [verificado, guardado],
  );

  useEffect(() => {
    if (hecho.current || !compra || !contar) return;
    hecho.current = true;
    const clave = `compra_${compra.pedido}`;
    try {
      if (sessionStorage.getItem(clave)) return; // al recargar, no cuenta otra vez
      sessionStorage.setItem(clave, "1");
    } catch {
      // sin sessionStorage: se manda igual (Meta deduplica por el id)
    }
    trackEvent("Purchase", { content_name: compra.contenido, currency: "EUR", value: compra.euros }, compra.pedido);
  }, [compra, contar]);

  if (!guardado) return null;
  return (
    <>
      <div>
        <strong>Número de pedido:</strong> {guardado.pedido}
      </div>
      {guardado.email && (
        <div>
          <strong>Correo:</strong> {guardado.email}
        </div>
      )}
    </>
  );
}
