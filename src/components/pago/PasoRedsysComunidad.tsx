"use client";

import { useEffect, useState } from "react";
import styles from "../RegistrationForm.module.scss";
import ArrowIcon from "../ArrowIcon";
import { alVolverAtras, irARedsys } from "@/lib/pagos/cliente";
import { producto } from "@/lib/productos";

/**
 * El paso 2 del formulario de /comunidad con el TPV de CaixaBank (Redsys), en lugar del de Stripe.
 * Sale cuando NEXT_PUBLIC_PAGOS_COMUNIDAD=redsys (src/components/RegistrationForm.tsx). Las
 * condiciones de compra y la privacidad ya se aceptan en el paso 1, con lo del desistimiento dentro
 * (Carlos, 02-12). Manda a la clienta a la página de pago del banco, donde paga con tarjeta o con
 * Bizum, y vuelve a /pago/ok o a /pago/ko.
 */
export default function PasoRedsysComunidad({
  userData,
  onBack,
}: {
  userData: { name: string; email: string; phone: string };
  onBack: () => void;
}) {
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  useEffect(() => alVolverAtras(() => setEnviando(false)), []);
  const euros = producto("comunidad")?.euros ?? 199;

  const pagar = async () => {
    setError("");
    setEnviando(true);
    const fallo = await irARedsys({
      producto: "comunidad",
      nombre: userData.name,
      email: userData.email,
      telefono: userData.phone,
      terminos: true,
      renuncia: true,
      pagina: "/comunidad",
      euros,
      contenido: "AR Academy",
      pixel: false, // el formulario ya contó el InitiateCheckout al pasar al paso 2
    });
    if (fallo) {
      setError(fallo);
      setEnviando(false);
    }
  };

  return (
    <div className={styles.paymentStep}>
      <p style={{ fontSize: 14, lineHeight: "21px", margin: "4px 0 0", textTransform: "none" }}>
        Pagas <strong>{euros} €</strong>, una sola vez, con tarjeta o con Bizum en la página segura de
        CaixaBank. Los datos de tu tarjeta nunca pasan por nuestra web.
      </p>
      {error && <p className={styles.errorMsg}>{error}</p>}
      <div className={styles.paymentActions}>
        <button className={styles.backBtn} onClick={onBack} type="button" disabled={enviando}>
          VOLVER
        </button>
        <button className={styles.submitBtn} onClick={pagar} disabled={enviando} type="button">
          <span>{enviando ? "UN MOMENTO..." : "IR AL PAGO"}</span>
          {!enviando && <ArrowIcon />}
        </button>
      </div>
    </div>
  );
}
