import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 768, 1024, 1200, 1440],
  },
  compress: true,
  // CORS en los assets estáticos para que herramientas de session-replay
  // (Microsoft Clarity) puedan reconstruir la página con sus estilos. Sin acceso
  // cross-origin, el visor de Clarity (otro origen) no puede leer los CSS/recursos
  // de estilo y la grabación se ve sin CSS. Cubrimos los chunks de Next y los
  // assets públicos (imágenes usadas en CSS, etc.).
  // Ref: https://learn.microsoft.com/en-us/clarity/session-recordings/troubleshooting-recordings
  async headers() {
    const corsHeader = [
      { key: "Access-Control-Allow-Origin", value: "*" },
    ];
    return [
      { source: "/_next/static/:path*", headers: corsHeader },
      { source: "/img/:path*", headers: corsHeader },
      { source: "/:file(.*\\.(?:css|woff|woff2|ttf|otf|svg))", headers: corsHeader },
    ];
  },
  async redirects() {
    return [
      {
        source: "/gracias",
        destination: "/sesionconfirmada",
        permanent: true,
      },
      // Los enlaces de las bios de Instagram (Carlos, 2026-12-01): cortos, para que en el
      // perfil se lea el enlace y no la UTM, y por dentro con su UTM, para saber de qué perfil
      // viene cada solicitud (en GHL, «bio IG Ari» o «bio IG academia»: /api/plan/lead).
      // Temporales (307), para poder cambiarlos sin que el navegador los recuerde.
      {
        source: "/plan2027",
        destination: "/plan?utm_source=instagram&utm_medium=bio&utm_content=ari",
        permanent: false,
      },
      {
        source: "/tuplan2027",
        destination: "/plan?utm_source=instagram&utm_medium=bio&utm_content=academia",
        permanent: false,
      },
      // Un enlace corto por vídeo de YouTube (Carlos, 2026-12-16): en la descripción de cada
      // vídeo va /yt/<id del vídeo>, y por dentro lleva su UTM para saber qué vídeo trae cada
      // solicitud del plan (en la nota de GHL: «Origen: youtube · utm_content <id>»).
      {
        source: "/yt/:id",
        destination: "/plan?utm_source=youtube&utm_medium=descripcion&utm_content=:id",
        permanent: false,
      },
    ];
  },
  // /plan es la landing del plan personalizado. Es un HTML que se basta solo (fuentes,
  // estilos y el quiz van dentro) y vive en public/plan/index.html; su formulario
  // escribe en GHL a través de /api/plan/lead. Next sirve public/ por ruta exacta, así
  // que /plan necesita esta regla para llegar al index. Hasta el 2026-09-17 esto era
  // una reescritura a un subdominio aparte; se trajo aquí para tener una sola casa.
  // /plan/gracias es la página de después del formulario (el botón de WhatsApp).
  async rewrites() {
    return [
      { source: "/plan", destination: "/plan/index.html" },
      { source: "/plan/gracias", destination: "/plan/gracias/index.html" },
      // La plantilla del plan personalizado, rellena con un perfil de ejemplo.
      { source: "/plan/ejemplo", destination: "/plan/ejemplo/index.html" },
      // La de después de pagar el workshop (el grupo de WhatsApp). /comunidad y /workshop
      // los decide src/proxy.ts, porque cambian el 1-12.
      { source: "/workshop/gracias", destination: "/workshop/gracias/index.html" },
    ];
  },
};

export default nextConfig;
