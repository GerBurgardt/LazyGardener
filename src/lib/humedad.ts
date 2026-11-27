const SECO = 2200;
const HUMEDO = 1100;

export function lecturaAPorcentaje(lectura: number): number {
  const pct = ((SECO - lectura) / (SECO - HUMEDO)) * 100;
  return Math.round(Math.min(100, Math.max(0, pct)));
}