import Link from "next/link";
import styles from "./Pago.module.scss";
import { redsysConfigurado, redsysEnPruebas } from "@/lib/pagos/redsys";

/**
 * El marco de las páginas de la tienda: la cabecera, el aviso de pruebas y el pie con los datos
 * del titular y las páginas legales (Comercia las revisa antes de dar el pase a real).
 */
export default function Tienda({ children }: { children: React.ReactNode }) {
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
        <Link href="/" className={styles.marca}>
          AR ACADEMY
        </Link>
        <Link href="/productos" className={styles.enlaceCabecera}>
          Productos
        </Link>
      </header>
      {children}
      <footer className={styles.pie}>
        <p>
          Arianny Rivas — AR Model Agency · NIF: Y4869806F · Calle San Vicente Mártir 338,
          Valencia (España) · admin@ariannyrivasacademy.com · +34 661 855 612
        </p>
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
