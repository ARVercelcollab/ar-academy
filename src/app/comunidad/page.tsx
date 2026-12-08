import type { Metadata } from "next";
import styles from "./page.module.scss";
import HeroReordered from "@/components/HeroReordered";
import UrgencyToast from "@/components/UrgencyToast";
import SuccessCases from "@/components/SuccessCases";
import SocialProof from "@/components/SocialProof";
import PainPoints from "@/components/PainPoints";
import AboutArianny from "@/components/AboutArianny";
import Alumnas from "@/components/Alumnas";
import WhyAcademy from "@/components/WhyAcademy";
import Pricing from "@/components/Pricing";
import Urgency from "@/components/Urgency";
import Objections from "@/components/Objections";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import { precioComunidad } from "@/lib/comunidad";

// Lo que sale al compartir el enlace (WhatsApp, Instagram, Facebook). En noviembre /comunidad era la
// página del workshop, con su imagen (public/workshop/og-workshop.jpg), y como esta no traía la suya,
// las apps seguían enseñando la del workshop (Carlos, 2026-12-08). La imagen se hace con
// 02-marketing-y-contenido/embudo/landing/og-comunidad/ del repo setter-ia-ar. Sin precio.
const TITULO = "Comunidad AR Academy · Clases con Ari para siempre";
const DESCRIPCION =
  "Las clases para conseguir tus primeras colaboraciones con fotógrafos y tus primeros ingresos con una marca. Pago único, acceso para siempre. +400 alumnas en 19 países.";
const IMAGEN = "https://www.ariannyrivasacademy.com/img/og-comunidad.jpg";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  openGraph: {
    type: "website",
    siteName: "AR Academy",
    locale: "es_ES",
    url: "https://www.ariannyrivasacademy.com/comunidad",
    title: TITULO,
    description: DESCRIPCION,
    images: [{ url: IMAGEN, width: 1200, height: 630, alt: "Comunidad AR Academy: tus primeros logros como modelo" }],
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION, images: [IMAGEN] },
};

// Se rehace cada minuto: así el 1-12 pasa sola de 99 € a 199 € (src/lib/comunidad.ts).
export const revalidate = 60;

export default function ComunidadPage() {
  const { euros, subio } = precioComunidad();
  return (
    <main>
      <UrgencyToast />
      <HeroReordered euros={euros} subio={subio} />
      <div className={styles.noOverlap}>
        <SuccessCases />
      </div>
      <SocialProof />
      <PainPoints />
      <AboutArianny />
      <Alumnas />
      <WhyAcademy />
      <Pricing euros={euros} />
      <Urgency subio={subio} />
      <Objections euros={euros} />
      <FinalCta euros={euros} subio={subio} />
      <Footer euros={euros} />
    </main>
  );
}
