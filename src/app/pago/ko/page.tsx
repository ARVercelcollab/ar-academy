import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/pago/Pago.module.scss";
import Tienda from "@/components/pago/Tienda";
import { verificar, redsysConfigurado } from "@/lib/pagos/redsys";
import { producto } from "@/lib/productos";

// Adonde vuelve la clienta si el pago no se ha completado (DS_MERCHANT_URLKO): el banco lo ha
// denegado o ella lo ha cancelado (código 9915). No se le ha cobrado nada.
export const metadata: Metadata = { title: "Pago no completado · AR Academy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PagoKo({ searchParams }: Props) {
  const q = await searchParams;
  const uno = (k: string) => (Array.isArray(q[k]) ? q[k]?.[0] : q[k]) ?? "";
  let cancelado = false;
  if (redsysConfigurado() && uno("Ds_MerchantParameters")) {
    try {
      cancelado = verificar({ Ds_MerchantParameters: uno("Ds_MerchantParameters"), Ds_Signature: uno("Ds_Signature") }).codigo === "9915";
    } catch {
      // sin firma buena: el mensaje general
    }
  }
  const prod = producto(uno("p"));
  const volver = prod?.id === "comunidad" ? "/comunidad#registro" : prod ? `/pagar/${prod.id}` : "/productos";

  return (
    <Tienda>
      <main className={styles.contenido}>
        <div className={styles.resultado}>
          <h1 className={styles.titulo}>{cancelado ? "Has cancelado el pago" : "El pago no se ha completado"}</h1>
          <p className={styles.entradilla} style={{ margin: "0 auto" }}>
            No se te ha cobrado nada.{" "}
            {cancelado
              ? "Cuando quieras, puedes volver a intentarlo."
              : "Puede que el banco lo haya rechazado o que algún dato no fuera correcto. Prueba otra vez, con otra tarjeta o con Bizum."}
          </p>
          <div className={styles.acciones}>
            <Link href={volver} className={styles.boton}>
              Volver a intentarlo
            </Link>
          </div>
          <p className={styles.seguro} style={{ marginTop: 24 }}>
            ¿Te sigue fallando? Escríbenos a{" "}
            <a href="mailto:admin@ariannyrivasacademy.com">admin@ariannyrivasacademy.com</a> y te ayudamos.
          </p>
        </div>
      </main>
    </Tienda>
  );
}
