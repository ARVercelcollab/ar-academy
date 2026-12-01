import type { NextRequest } from "next/server";

/**
 * La dirección de la web desde la que se paga, para las vueltas de Redsys (URLOK y URLKO) y para el
 * aviso. Sale de la propia petición: así funciona igual en www.ariannyrivasacademy.com, en una
 * vista previa de Vercel y en el ordenador (localhost).
 */
export function baseDeLaWeb(req: NextRequest): string {
  // En la web real, siempre la misma: no se fía de las cabeceras de la petición.
  if (process.env.VERCEL_ENV === "production") return "https://www.ariannyrivasacademy.com";
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "www.ariannyrivasacademy.com";
  const proto = req.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Adonde avisa Redsys (servidor a servidor). En una vista previa de Vercel, protegida con
 * contraseña, Redsys no podría entrar: se le añade el permiso de Vercel para automatizaciones
 * (VERCEL_AUTOMATION_BYPASS_SECRET, que pone Vercel si se activa «Protection Bypass for
 * Automation»). En la web real no hace falta.
 */
export function urlAviso(base: string): string {
  const url = new URL("/api/redsys/notificacion", base);
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (process.env.VERCEL_ENV === "preview" && bypass) url.searchParams.set("x-vercel-protection-bypass", bypass);
  return url.toString();
}
