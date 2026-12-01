import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/pago/Pago.module.scss";
import Tienda from "@/components/pago/Tienda";
import { PRODUCTOS, formatoEuros, type Producto } from "@/lib/productos";

// Lo que se puede comprar, con sus fotos, en dos apartados: AR Academy (se paga aquí, con el TPV de
// CaixaBank) y AR Studio (se reserva y se paga en la web del estudio, con el mismo TPV). Es la
// página que pide Comercia para dar el pase a real: productos con imagen y un carrito que deja
// terminar la compra. La beca, las cuotas y las reservas no salen: son enlaces de las closers.
export function generateMetadata(): Metadata {
  return {
    title: "Productos · AR Academy",
    description: "La Comunidad AR Academy, The Perfect Model y el estudio AR Studio en Valencia.",
    // Escondida siempre: se vende por los enlaces de /pagar y por /comunidad. Se queda para Comercia
    // y por si el banco vuelve a revisar la web (Carlos, 01-12: «no lo necesitamos para nada»).
    robots: { index: false, follow: false },
  };
}

function Tarjeta({ p }: { p: Producto }) {
  return (
    <Link href={`/pagar/${p.id}`} className={styles.tarjeta}>
      <div className={`${styles.foto} ${p.marca === "AR Studio" ? styles.fotoEstudio : ""}`}>
        <Image src={p.foto} alt={p.nombre} fill sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 380px" />
      </div>
      <div className={styles.tarjetaCuerpo}>
        <h3 className={styles.tarjetaNombre}>{p.nombre}</h3>
        <p className={styles.tarjetaResumen}>{p.resumen}</p>
        <span className={styles.precio}>{formatoEuros(p.euros)}</span>
        <span className={styles.boton}>Lo quiero</span>
      </div>
    </Link>
  );
}

export default function Productos() {
  const de = (marca: Producto["marca"]) => PRODUCTOS.filter((p) => p.visible && p.marca === marca);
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
          <h2 className={styles.seccionTitulo}>
            <Image src="/img/logos/ar-academy-negro.svg" alt="AR Academy" width={92} height={35} />
          </h2>
          <div className={styles.rejilla}>
            {de("AR Academy").map((p) => (
              <Tarjeta key={p.id} p={p} />
            ))}
          </div>
        </section>

        <section className={styles.seccion}>
          <h2 className={styles.seccionTitulo}>
            <Image src="/img/logos/ar-studio.svg" alt="AR Studio" width={144} height={28} />
            <span className={styles.seccionLugar}>Valencia</span>
          </h2>
          <div className={styles.rejilla}>
            {de("AR Studio").map((p) => (
              <Tarjeta key={p.id} p={p} />
            ))}
          </div>
        </section>
      </main>
    </Tienda>
  );
}
