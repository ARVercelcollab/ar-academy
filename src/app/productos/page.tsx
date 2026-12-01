import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/pago/Pago.module.scss";
import Tienda from "@/components/pago/Tienda";
import { PRODUCTOS, SERVICIOS_ESTUDIO, formatoEuros } from "@/lib/productos";
import { redsysEnPruebas } from "@/lib/pagos/redsys";

// Lo que se puede comprar, con sus fotos, en dos apartados: AR Academy (se paga aquí, con el TPV de
// CaixaBank) y AR Studio (se reserva y se paga en la web del estudio, con el mismo TPV). Es la
// página que pide Comercia para dar el pase a real: productos con imagen y un carrito que deja
// terminar la compra. La beca, las cuotas y las reservas no salen: son enlaces de las closers.
export function generateMetadata(): Metadata {
  return {
    title: "Productos · AR Academy",
    description: "La Comunidad AR Academy, The Perfect Model y el estudio AR Studio en Valencia.",
    // Mientras el TPV esté en pruebas, que no la encuentre nadie por Google.
    ...(redsysEnPruebas() ? { robots: { index: false, follow: false } } : {}),
  };
}

export default function Productos() {
  const academia = PRODUCTOS.filter((p) => p.visible);
  return (
    <Tienda>
      <main className={styles.contenido}>
        <h1 className={styles.titulo}>
          Formación y estudio, <strong>en un solo sitio</strong>
        </h1>
        <p className={styles.entradilla}>
          Todo lo de AR Academy y AR Studio. Elige lo que quieres, mira lo que incluye y paga con
          tarjeta o con Bizum.
        </p>

        <section className={styles.seccion}>
          <h2 className={styles.seccionTitulo}>AR Academy</h2>
          <div className={styles.rejilla}>
            {academia.map((p) => (
              <Link key={p.id} href={`/pagar/${p.id}`} className={styles.tarjeta}>
                <div className={styles.foto}>
                  <Image src={p.foto} alt={p.nombre} fill sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 380px" />
                </div>
                <div className={styles.tarjetaCuerpo}>
                  <h3 className={styles.tarjetaNombre}>{p.nombre}</h3>
                  <p className={styles.tarjetaResumen}>{p.resumen}</p>
                  <span className={styles.precio}>{formatoEuros(p.euros)}</span>
                  <span className={styles.boton}>Lo quiero</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.seccion}>
          <h2 className={styles.seccionTitulo}>AR Studio · Valencia</h2>
          <div className={styles.rejilla}>
            {SERVICIOS_ESTUDIO.map((s) => (
              <a key={s.url} href={s.url} className={styles.tarjeta}>
                <div className={`${styles.foto} ${styles.fotoEstudio}`}>
                  <Image src={s.foto} alt={s.nombre} fill sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 380px" />
                </div>
                <div className={styles.tarjetaCuerpo}>
                  <h3 className={styles.tarjetaNombre}>{s.nombre}</h3>
                  <p className={styles.tarjetaResumen}>{s.resumen}</p>
                  <span className={styles.precioPequeno}>{s.precio}</span>
                  <span className={`${styles.boton} ${styles.botonSecundario}`}>Ver el calendario</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </Tienda>
  );
}
