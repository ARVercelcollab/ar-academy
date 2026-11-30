/**
 * Qué plan ve cada chica: el de antes o el 2027. Se decide POR CONTACTO, nunca de forma global
 * (Carlos, 2026-11-29: «no quiero que cambien los anteriores»).
 *
 *   · Solo las que rellenan el formulario nuevo de /plan llevan la etiqueta `plan 2027` en GHL
 *     (la pone /api/plan/lead con el endpoint que suma). Ven el plan 2027.
 *   · Cualquier contacto sin esa etiqueta —todos los planes de antes— ve el plan de antes
 *     (render.ts + contenido.ts), exactamente como hoy, para siempre.
 *   · En las previews de Vercel y en local se fuerza el 2027 para poder verlo.
 *   · PLAN_2027_ACTIVO es solo un interruptor de emergencia: en false, también las nuevas vuelven al
 *     plan de antes. No puede encender el 2027 a quien no tenga la etiqueta.
 */
export const TAG_PLAN_2027 = "plan 2027";
export const PLAN_2027_ACTIVO = true;

export function usarPlan2027(tags: string[], produccion: boolean): boolean {
  if (!produccion) return true;
  return PLAN_2027_ACTIVO && tags.includes(TAG_PLAN_2027);
}
