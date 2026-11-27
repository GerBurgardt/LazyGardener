export type EstadoHumedad = "seca" | "ok" | "mojada";

export function estadoHumedad(
  pct: number,
  umbralBajo: number,
  umbralAlto: number
): EstadoHumedad {
  if (pct < umbralBajo) return "seca";
  if (pct >= umbralAlto) return "mojada";
  return "ok";
}

export const TEXTO_ESTADO: Record<
  EstadoHumedad,
  { titulo: string; detalle: string; color: string }
> = {
  seca: { titulo: "Sedienta", detalle: "necesita agua", color: "text-amber-600" },
  ok: { titulo: "Contenta", detalle: "humedad en rango", color: "text-green-600" },
  mojada: { titulo: "Bien regada", detalle: "no necesita agua", color: "text-blue-600" },
};