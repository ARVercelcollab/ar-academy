import Image from "next/image";
import Link from "next/link";
import styles from "./Pago.module.scss";
import { redsysConfigurado, redsysEnPruebas } from "@/lib/pagos/redsys";

/**
 * El marco de las páginas de la tienda: la cabecera con el logo, el aviso de pruebas y el pie con
 * los datos de la titular y las páginas legales (Comercia las revisa antes de dar el pase a real).
 * Todo se factura a nombre de Arianny Rivas: AR Academy y AR Studio son sus marcas (Carlos, 01-12).
 * `marca`: en la página de pago del estudio, su logo.
 */
export default function Tienda({ children, marca = "AR Academy" }: { children: React.ReactNode; marca?: "AR Academy" | "AR Studio" }) {
  // Solo si el TPV está puesto y en pruebas: en la web real, mientras no lo esté, no sale nada.
  const pruebas = redsysConfigurado() && redsysEnPruebas();
  return (
    <div className={styles.pagina}>
      {pruebas && (
        <div className={styles.aviso}>
          El pago con tarjeta está en pruebas: todavía no se cobra nada desde esta página.
        </div>
      )}
      <header className={styles.cabecera}>
        <Link href={marca === "AR Studio" ? "/productos" : "/"} className={styles.marca}>
          {marca === "AR Studio" ? (
            <Image src="/img/logos/ar-studio-negro.svg" alt="AR Studio" width={154} height={30} priority />
          ) : (
            <Image src="/img/logos/ar-academy-negro.svg" alt="AR Academy" width={110} height={42} priority />
          )}
        </Link>
        <Link href="/productos" className={styles.enlaceCabecera}>
          Productos
        </Link>
      </header>
      {children}
      <footer className={styles.pie}>
        <p>
          Arianny Rivas — AR Academy · NIF: Y4869806F · Calle San Vicente Mártir 338, Valencia
          (España) · admin@ariannyrivasacademy.com · +34 661 855 612
        </p>
        <p>AR Academy y AR Studio son marcas de Arianny Rivas: todas las compras se facturan a su nombre.</p>
        <p>
          <Link href="/legal/aviso-legal">Aviso legal</Link>
          <Link href="/legal/condiciones-de-compra">Condiciones de compra y devoluciones</Link>
          <Link href="/legal/politica-privacidad">Privacidad</Link>
          <Link href="/legal/politica-cookies">Cookies</Link>
        </p>
      </footer>
    </div>
  );
}
