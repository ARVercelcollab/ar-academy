import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import styles from "@/components/pago/Pago.module.scss";
import Tienda from "@/components/pago/Tienda";
import FormularioPago from "@/components/pago/FormularioPago";
import { PRODUCTOS, producto, formatoEuros } from "@/lib/productos";
import { redsysConfigurado } from "@/lib/pagos/redsys";

// La página de pago de cada producto: el «carrito». A un lado lo que compra (foto, lo que incluye
// y el total); al otro, sus datos y el botón que la lleva a la página de pago de Redsys. Los
// enlaces que mandan las closers (beca, cuotas y reservas) son estas mismas páginas.
type Props = { params: Promise<{ producto: string }> };

export function generateStaticParams() {
  return PRODUCTOS.map((p) => ({ producto: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = producto((await params).producto);
  return {
    title: p ? `${p.nombre} · ${p.marca}` : "AR Academy",
    // Ninguna página de pago se indexa: se llega desde /productos o desde un enlace.
    robots: { index: false, follow: false },
  };
}

export default async function Pagar({ params }: Props) {
  const p = producto((await params).producto);
  if (!p) notFound();

  return (
    <Tienda marca={p.marca}>
      <main className={styles.contenido}>
        <h1 className={styles.titulo}>
          {/* Como la landing: la primera parte fina y la segunda en negrita. */}
          {p.nombre.includes(" · ") ? (
            <>
              {p.nombre.split(" · ")[0]} <strong>{p.nombre.split(" · ").slice(1).join(" · ")}</strong>
            </>
          ) : (
            <strong>{p.nombre}</strong>
          )}
        </h1>
        <p className={styles.entradilla}>{p.resumen}</p>
        <div className={styles.carrito}>
          <aside className={styles.resumen}>
            <div className={styles.resumenFoto}>
              <Image src={p.foto} alt={p.nombre} fill sizes="(max-width: 860px) 100vw, 480px" priority />
            </div>
            <div className={styles.resumenCuerpo}>
              <strong>Lo que incluye</strong>
              <ul className={styles.incluye}>
                {p.incluye.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div style={{ marginTop: 20 }}>
                <div className={styles.linea}>
                  <span>{p.cuotas ? `Cuota (1 de ${p.cuotas})` : p.desde ? `Precio con beca (antes ${p.desde})` : "Pago único"}</span>
                  <span>{formatoEuros(p.euros)}</span>
                </div>
                {p.cuotas ? (
                  <div className={styles.linea}>
                    <span>Total en {p.cuotas} cuotas, una al mes</span>
                    <span>{formatoEuros(p.euros * p.cuotas)}</span>
                  </div>
                ) : null}
                <div className={`${styles.linea} ${styles.total}`}>
                  <span>Pagas hoy</span>
                  <span>{formatoEuros(p.euros)}</span>
                </div>
                <p className={styles.seguro}>
                  Precio final. La factura va a nombre de Arianny Rivas (NIF Y4869806F)
                  {p.marca === "AR Studio" ? ", titular de AR Studio." : ", titular de AR Academy."}
                </p>
              </div>
            </div>
          </aside>
          <section>
            {redsysConfigurado() ? (
              <FormularioPago producto={p.id} euros={p.euros} accesoInmediato={!!p.accesoInmediato} />
            ) : (
              <p className={styles.error}>
                El pago no está disponible ahora mismo. Escríbenos a admin@ariannyrivasacademy.com y te
                ayudamos.
              </p>
            )}
          </section>
        </div>
      </main>
    </Tienda>
  );
}
