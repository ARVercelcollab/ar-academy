import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import styles from "@/components/pago/Pago.module.scss";
import Tienda from "@/components/pago/Tienda";
import PixelCompra from "@/components/pago/PixelCompra";
import { verificar, redsysConfigurado, redsysEnPruebas, type Resultado } from "@/lib/pagos/redsys";
import { leerDatos } from "@/lib/pagos/datos-pedido";
import { producto, formatoEuros } from "@/lib/productos";

// Adonde vuelve la clienta cuando el pago ha ido bien (DS_MERCHANT_URLOK). Redsys añade a la
// dirección los datos del pago firmados; si la firma cuadra, se le enseña lo que ha comprado y se
// cuenta la compra en el píxel. El acceso a Skool NO sale de aquí: sale del aviso de Redsys
// (/api/redsys/notificacion), que llega aunque ella cierre la pestaña.
export const metadata: Metadata = { title: "Pago completado · AR Academy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PagoOk({ searchParams }: Props) {
  const q = await searchParams;
  const uno = (k: string) => (Array.isArray(q[k]) ? q[k]?.[0] : q[k]) ?? "";
  let r: Resultado | null = null;
  if (redsysConfigurado() && uno("Ds_MerchantParameters")) {
    try {
      r = verificar({ Ds_MerchantParameters: uno("Ds_MerchantParameters"), Ds_Signature: uno("Ds_Signature") });
    } catch {
      r = null;
    }
  }
  // Si los datos firmados dicen que no se pagó, a la página de «no se ha completado».
  if (r && !r.pagado) redirect(`/pago/ko?p=${encodeURIComponent(uno("p"))}`);
  const datos = r ? leerDatos(r.datosComercio) : null;
  const prod = producto(datos?.p || uno("p"));
  const pagado = !!r?.pagado;
  const euros = r?.importeCent != null ? r.importeCent / 100 : prod?.euros ?? 0;
  const esComunidad = prod?.id === "comunidad";
  const nombre = (datos?.n || "").split(/\s+/)[0];
  // La compra en el píxel: como con Stripe, solo la de la Comunidad (las campañas optimizan por
  // ella) y nunca con el TPV en pruebas (las compras de prueba de Comercia no cuentan).
  const contar = esComunidad && !redsysEnPruebas();

  return (
    <Tienda>
      <main className={styles.contenido}>
        <div className={styles.resultado}>
          <h1 className={styles.titulo}>
            {esComunidad ? (
              <>
                ¡Bienvenida a <strong>AR Academy</strong>{nombre ? `, ${nombre}` : ""}!
              </>
            ) : (
              <>
                ¡Pago completado{nombre ? `, ${nombre}` : ""}!
              </>
            )}
          </h1>
          <p className={styles.entradilla} style={{ margin: "0 auto" }}>
            {esComunidad
              ? "Tu pago se ha completado. En unos minutos te llega un correo con tu acceso a la Comunidad: revisa también la carpeta de spam o promociones."
              : prod?.marca === "AR Studio"
                ? "Tu pago se ha completado. Te escribimos por WhatsApp para elegir el día y la hora de tu sesión en el estudio."
                : "Tu pago se ha completado. Te escribimos por WhatsApp para darte la bienvenida y contarte los siguientes pasos."}
          </p>
          {(prod || r) && (
            <div className={styles.detalles}>
              {prod && (
                <div>
                  <strong>Producto:</strong> {prod.nombre}
                </div>
              )}
              {euros > 0 && (
                <div>
                  <strong>Importe:</strong> {formatoEuros(euros)}
                </div>
              )}
              {r && (
                <div>
                  <strong>Número de pedido:</strong> {r.pedido}
                </div>
              )}
              {datos?.e && (
                <div>
                  <strong>Correo:</strong> {datos.e}
                </div>
              )}
              {prod && !r && <PixelCompra producto={prod.id} verificado={null} contar={contar} />}
            </div>
          )}
          {prod && r && pagado && (
            <PixelCompra
              producto={prod.id}
              verificado={{ pedido: r.pedido, euros, contenido: "AR Academy" }}
              contar={contar}
            />
          )}
          <p className={styles.seguro}>
            Si en una hora no te ha llegado nada, escríbenos a{" "}
            <a href="mailto:admin@ariannyrivasacademy.com">admin@ariannyrivasacademy.com</a> con tu número de
            pedido.
          </p>
          <div className={styles.acciones}>
            <Link href="/" className={`${styles.boton} ${styles.botonSecundario}`}>
              Volver a la web
            </Link>
          </div>
        </div>
      </main>
    </Tienda>
  );
}
