"use client";

import { useEffect, useState } from "react";
import styles from "./Pago.module.scss";
import { phonePrefixes } from "@/lib/phonePrefixes";
import { alVolverAtras, irARedsys } from "@/lib/pagos/cliente";
import { formatoEuros } from "@/lib/productos";

/**
 * Los datos de la clienta y el botón de pagar de /pagar/<id>. El precio no viaja desde aquí: lo
 * pone el servidor (src/lib/productos.ts). `accesoInmediato` (la Comunidad): la casilla del
 * desistimiento es obligatoria (Carlos, 2026-11-07).
 */
export default function FormularioPago({
  producto,
  euros,
  accesoInmediato,
}: {
  producto: string;
  euros: number;
  accesoInmediato: boolean;
}) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [prefijo, setPrefijo] = useState("+34");
  const [telefono, setTelefono] = useState("");
  const [instagram, setInstagram] = useState("");
  const [terminos, setTerminos] = useState(false);
  const [renuncia, setRenuncia] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  useEffect(() => alVolverAtras(() => setEnviando(false)), []);
  const [mal, setMal] = useState<Record<string, boolean>>({});

  const pagar = async () => {
    const fallos: Record<string, boolean> = {
      nombre: !nombre.trim(),
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
      telefono: telefono.replace(/\D/g, "").length < 6,
    };
    setMal(fallos);
    if (fallos.nombre || fallos.email || fallos.telefono) {
      setError("Revisa tu nombre, tu correo y tu teléfono.");
      return;
    }
    if (!terminos) {
      setError("Acepta las condiciones de compra para continuar.");
      return;
    }
    if (accesoInmediato && !renuncia) {
      setError("Marca la casilla del acceso inmediato para continuar.");
      return;
    }
    setError("");
    setEnviando(true);
    const fallo = await irARedsys({
      producto,
      nombre: nombre.trim(),
      email: email.trim(),
      telefono: `${prefijo}${telefono.replace(/\s/g, "")}`,
      instagram: instagram.trim(),
      terminos,
      renuncia,
      pagina: `/pagar/${producto}`,
      euros,
      contenido: producto === "comunidad" ? "AR Academy" : producto,
    });
    if (fallo) {
      setError(fallo);
      setEnviando(false);
    }
  };

  return (
    <div className={styles.formulario}>
      <strong>Tus datos</strong>

      <label className={styles.etiqueta} htmlFor="nombre">Nombre completo</label>
      <input id="nombre" className={`${styles.campo} ${mal.nombre ? styles.campoError : ""}`} autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} />

      <label className={styles.etiqueta} htmlFor="email">Correo electrónico</label>
      <input id="email" type="email" className={`${styles.campo} ${mal.email ? styles.campoError : ""}`} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />

      <label className={styles.etiqueta} htmlFor="telefono">Teléfono (WhatsApp)</label>
      <div className={styles.telefono}>
        <select className={styles.campo} value={prefijo} onChange={(e) => setPrefijo(e.target.value)} aria-label="Prefijo">
          {phonePrefixes.map((p, i) => (
            <option key={`${p.label}-${i}`} value={p.code}>
              {p.label} {p.code}
            </option>
          ))}
        </select>
        <input id="telefono" type="tel" inputMode="numeric" className={`${styles.campo} ${mal.telefono ? styles.campoError : ""}`} autoComplete="tel-national" value={telefono} onChange={(e) => setTelefono(e.target.value.replace(/[^0-9\s]/g, ""))} />
      </div>

      <label className={styles.etiqueta} htmlFor="instagram">Tu Instagram (opcional)</label>
      <input id="instagram" className={styles.campo} placeholder="@" value={instagram} onChange={(e) => setInstagram(e.target.value)} />

      <label className={styles.casilla}>
        <input type="checkbox" checked={terminos} onChange={(e) => setTerminos(e.target.checked)} />
        <span>
          He leído y acepto las <a href="/legal/condiciones-de-compra" target="_blank">condiciones de compra</a> y la{" "}
          <a href="/legal/politica-privacidad" target="_blank">política de privacidad</a>.
        </span>
      </label>
      {accesoInmediato && (
        <label className={styles.casilla}>
          <input type="checkbox" checked={renuncia} onChange={(e) => setRenuncia(e.target.checked)} />
          <span>
            Quiero acceder ya y acepto que, en cuanto entre en la Comunidad, pierdo el derecho de
            desistimiento de 14 días.
          </span>
        </label>
      )}

      {error && <p className={styles.error}>{error}</p>}

      <button type="button" className={`${styles.boton} ${styles.pagar}`} onClick={pagar} disabled={enviando}>
        {enviando ? "Un momento…" : `Pagar ${formatoEuros(euros)}`}
      </button>
      <p className={styles.seguro}>
        Pagas con tarjeta o con Bizum en la página segura de CaixaBank (Redsys). Los datos de tu
        tarjeta nunca pasan por nuestra web.
      </p>
    </div>
  );
}
