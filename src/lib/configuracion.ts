import { TIEMPO_MAX_RIEGO_MIN } from "./limites";

export interface ConfigZona {
  zonaId: string; // identificador de la zona en la base de datos
  id: 1 | 2; // número de zona
  nombre: string;
  seco: number;
  humedo: number;
  umbralBajo: number;
  umbralAlto: number;
  tiempoMaxMin: number;
}

export type Errores = Partial<Record<keyof ConfigZona, string>>;

const esEntero = (n: number) => Number.isInteger(n);

export function validar(c: ConfigZona): Errores {
  const e: Errores = {};

  if (!esEntero(c.seco) || c.seco < 0 || c.seco > 4095)
    e.seco = "Número entero entre 0 y 4095.";
  if (!esEntero(c.humedo) || c.humedo < 0 || c.humedo > 4095)
    e.humedo = "Número entero entre 0 y 4095.";
  if (!e.seco && !e.humedo && c.seco - c.humedo < 300)
    e.seco = "Debe superar al valor húmedo por al menos 300.";

  if (!esEntero(c.umbralBajo) || c.umbralBajo < 0 || c.umbralBajo > 100)
    e.umbralBajo = "Número entero entre 0 y 100.";
  if (!esEntero(c.umbralAlto) || c.umbralAlto < 0 || c.umbralAlto > 100)
    e.umbralAlto = "Número entero entre 0 y 100.";
  if (!e.umbralBajo && !e.umbralAlto && c.umbralAlto - c.umbralBajo < 5)
    e.umbralAlto = "Debe superar al umbral bajo por al menos 5 puntos.";

  if (!esEntero(c.tiempoMaxMin) || c.tiempoMaxMin < 1 || c.tiempoMaxMin > TIEMPO_MAX_RIEGO_MIN)
    e.tiempoMaxMin = `Número entero entre 1 y ${TIEMPO_MAX_RIEGO_MIN} minutos.`;

  return e;
}