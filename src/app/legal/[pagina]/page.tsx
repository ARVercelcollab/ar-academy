import type { Metadata } from "next";
import { notFound } from "next/navigation";
import styles from "@/components/pago/Pago.module.scss";
import Tienda from "@/components/pago/Tienda";

/**
 * Las páginas legales que enlaza el pie de la web (src/components/Footer.tsx) y la tienda. Hasta el
 * 1-12-2026 daban 404. Comercia las mira antes de dar el pase a real del TPV, y la ley las pide
 * para vender por internet (LSSI-CE, RGPD y la Ley de Consumidores).
 *
 * PENDIENTE DE REVISIÓN LEGAL: las escribió Claude con los datos que ya usaba la web (titular, NIF,
 * dirección; el desistimiento del contenido digital, que desde el 02-12 se acepta con estas
 * condiciones y no con una casilla aparte). Conviene que las revise quien lleve lo legal.
 */
const TITULAR = "Arianny Rivas — AR Academy";
const NIF = "Y4869806F";
const DIRECCION = "Calle San Vicente Mártir 338, Valencia (España)";
const EMAIL = "admin@ariannyrivasacademy.com";
const TELEFONO = "+34 661 855 612";

const Email = () => <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

const PAGINAS: Record<string, { titulo: string; cuerpo: React.ReactNode }> = {
  "aviso-legal": {
    titulo: "Aviso legal",
    cuerpo: (
      <>
        <p>
          En cumplimiento de la Ley 34/2002, de Servicios de la Sociedad de la Información y de
          Comercio Electrónico (LSSI-CE), estos son los datos del titular de www.ariannyrivasacademy.com:
        </p>
        <ul>
          <li>Titular: {TITULAR}</li>
          <li>NIF: {NIF}</li>
          <li>Domicilio: {DIRECCION}</li>
          <li>Correo: <Email /></li>
          <li>Teléfono: {TELEFONO}</li>
          <li>Actividad: formación de modelos (AR Academy) y alquiler de estudio fotográfico (AR Studio).</li>
        </ul>
        <p>
          AR Academy y AR Studio son marcas comerciales de Arianny Rivas, que es quien presta los
          servicios y factura todas las compras a su nombre.
        </p>
        <h2>Uso de la web</h2>
        <p>
          Usar esta web implica aceptar este aviso legal. Te comprometes a hacer un uso adecuado de
          ella y a no emplearla para actividades ilícitas o contrarias a la buena fe.
        </p>
        <h2>Propiedad intelectual</h2>
        <p>
          Los textos, imágenes, vídeos, logotipos y clases de esta web y de la plataforma de AR
          Academy son de su titular o de terceros que lo han autorizado. No se pueden reproducir,
          distribuir ni transformar sin permiso por escrito.
        </p>
        <h2>Enlaces</h2>
        <p>
          Esta web puede enlazar a páginas de terceros (por ejemplo, la página de pago del banco o la
          web de AR Studio). No respondemos del contenido de páginas que no son nuestras.
        </p>
        <h2>Legislación</h2>
        <p>
          Este aviso se rige por la ley española. Para cualquier conflicto, los juzgados y tribunales
          que correspondan según la ley; si eres consumidora, los de tu domicilio.
        </p>
      </>
    ),
  },
  "condiciones-de-compra": {
    titulo: "Condiciones de compra y devoluciones",
    cuerpo: (
      <>
        <p>
          Estas condiciones se aplican a lo que compras en www.ariannyrivasacademy.com, de AR Academy y
          de AR Studio. La vendedora es Arianny Rivas (NIF {NIF}, {DIRECCION}), titular de las dos
          marcas, y todas las compras se facturan a su nombre.
        </p>
        <h2>Qué compras</h2>
        <ul>
          <li>
            <strong>Comunidad AR Academy:</strong> acceso para siempre, en un solo pago, a los módulos
            fundamentales y a la comunidad en la plataforma de AR Academy.
          </li>
          <li>
            <strong>The Perfect Model (grupal o 1 a 1):</strong> el programa de formación de la
            academia, con la duración y lo que incluye cada modalidad según su página de pago. Se puede
            pagar en un solo pago o en cuotas mensuales.
          </li>
          <li>
            <strong>Reserva de plaza:</strong> un pago a cuenta para reservar tu plaza en The Perfect
            Model, que se descuenta del precio del programa.
          </li>
          <li>
            <strong>Alquiler de AR Studio:</strong> horas en el estudio de Valencia. Después del pago se
            elige el día y la hora. Las normas de uso y de cancelación del estudio son las de{" "}
            <a href="https://www.studioar.es/condiciones">studioar.es/condiciones</a>.
          </li>
        </ul>
        <p>
          Los precios que ves en cada página de pago son finales, en euros. Si necesitas la factura
          con tus datos, pídela a <Email />.
        </p>
        <h2>Cómo se paga</h2>
        <p>
          Con tarjeta o con Bizum, en la página de pago segura de CaixaBank (Redsys). Los datos de tu
          tarjeta no pasan por nuestra web. Si pagas en cuotas, cada cuota se paga una vez al mes hasta
          completar el total que indica la página de pago.
        </p>
        <h2>Derecho de desistimiento</h2>
        <p>
          Tienes 14 días naturales desde la compra para desistir sin dar explicaciones, escribiendo a{" "}
          <Email /> con tu nombre y tu número de pedido. Te devolvemos lo que pagaste, por el mismo
          medio de pago, en un máximo de 14 días.
        </p>
        <p>
          <strong>Excepción: el contenido digital.</strong> La Comunidad y las clases grabadas son
          contenido digital que recibes enseguida. Al pagar nos pides acceder ya y aceptas que, en
          cuanto entras en la Comunidad o empiezas a ver las clases, pierdes el derecho de
          desistimiento (art. 103.m del Texto Refundido de la Ley General para la Defensa de los
          Consumidores y Usuarios). Al marcar, antes de pagar, que aceptas estas condiciones de compra,
          nos das ese consentimiento expreso.
        </p>
        <p>
          Si desistes de The Perfect Model cuando ya ha empezado tu formación porque nos lo pediste
          dentro de esos 14 días, se descuenta la parte ya recibida.
        </p>
        <h2>Atención y reclamaciones</h2>
        <p>
          Para cualquier duda o reclamación, escríbenos a <Email /> o llámanos al {TELEFONO}. Te
          contestamos lo antes posible.
        </p>
      </>
    ),
  },
  "politica-privacidad": {
    titulo: "Política de privacidad",
    cuerpo: (
      <>
        <h2>Quién trata tus datos</h2>
        <p>
          {TITULAR}, NIF {NIF}, {DIRECCION}. Correo: <Email />.
        </p>
        <h2>Para qué</h2>
        <ul>
          <li>Gestionar tu compra, cobrarla y darte acceso a la plataforma de AR Academy.</li>
          <li>Escribirte por WhatsApp y por email sobre tu compra y tu formación.</li>
          <li>Mandarte información de AR Academy, si nos das tu consentimiento.</li>
          <li>Medir qué anuncios y páginas funcionan (ver la política de cookies).</li>
        </ul>
        <h2>Con qué base legal</h2>
        <p>
          La ejecución del contrato de compra (art. 6.1.b RGPD), tu consentimiento (art. 6.1.a RGPD),
          que puedes retirar cuando quieras, y el cumplimiento de obligaciones legales, como las
          fiscales (art. 6.1.c RGPD).
        </p>
        <h2>Quién más los ve</h2>
        <p>
          Solo los proveedores que necesitamos para darte el servicio, con contrato de encargo de
          tratamiento: el banco y Redsys para el pago, la plataforma de formación, el email, el CRM y
          la herramienta de medición de anuncios. No se hacen transferencias fuera del Espacio
          Económico Europeo sin las garantías que pide la ley.
        </p>
        <h2>Cuánto tiempo</h2>
        <p>
          Mientras tengas acceso a la formación o no pidas que los borremos y, después, durante los
          plazos que exige la ley.
        </p>
        <h2>Tus derechos</h2>
        <p>
          Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad
          escribiendo a <Email /> con el asunto «Derechos RGPD». Si crees que no los hemos atendido,
          puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).
        </p>
      </>
    ),
  },
  "politica-cookies": {
    titulo: "Política de cookies",
    cuerpo: (
      <>
        <p>
          Las cookies son pequeños archivos que la web guarda en tu navegador. Esta web usa:
        </p>
        <ul>
          <li>
            <strong>Técnicas</strong>, necesarias para que funcione (por ejemplo, recordar si aceptaste
            las cookies). No necesitan tu consentimiento.
          </li>
          <li>
            <strong>De medición y publicidad</strong>: el píxel de Meta (Facebook e Instagram), para
            saber qué anuncios funcionan, y Microsoft Clarity, para ver cómo se usa la web. Solo se
            activan si las aceptas en el aviso de cookies.
          </li>
        </ul>
        <p>
          Puedes aceptarlas o rechazarlas en el aviso de cookies, y borrarlas cuando quieras desde los
          ajustes de tu navegador. La página de pago del banco (Redsys) tiene sus propias cookies,
          técnicas, para procesar el pago.
        </p>
        <p>
          Más información o dudas: <Email />.
        </p>
      </>
    ),
  },
};

// La «política de devolución» del pie de la web es la misma página.
const ALIAS: Record<string, string> = { "politica-devolucion": "condiciones-de-compra" };

type Props = { params: Promise<{ pagina: string }> };

export function generateStaticParams() {
  return [...Object.keys(PAGINAS), ...Object.keys(ALIAS)].map((pagina) => ({ pagina }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pagina } = await params;
  const p = PAGINAS[ALIAS[pagina] ?? pagina];
  return { title: p ? `${p.titulo} · AR Academy` : "AR Academy" };
}

export default async function Legal({ params }: Props) {
  const { pagina } = await params;
  const p = PAGINAS[ALIAS[pagina] ?? pagina];
  if (!p) notFound();
  return (
    <Tienda>
      <main className={styles.contenido}>
        <div className={styles.legal}>
          <h1 className={styles.titulo}>{p.titulo}</h1>
          {p.cuerpo}
          <p style={{ marginTop: 32, fontSize: 13, color: "#868686" }}>Última actualización: 1 de diciembre de 2026.</p>
        </div>
      </main>
    </Tienda>
  );
}
