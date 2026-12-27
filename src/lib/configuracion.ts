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
  riego1Activo: boolean;
  riego1Hora: string; // "HH:MM" en 24 horas
  riego1Min: number;
  riego2Activo: boolean;
  riego2Hora: string;
  riego2Min: number;
}

export type Errores = Partial<Record<keyof ConfigZona, string>>;

const esEntero = (n: number) => Number.isInteger(n);

const aMinutos = (hora: string): number => {
  const m = /^(\d{2}):(\d{2})$/.exec(hora);
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};

const HORA_MAX = 23 * 60 + 30; // 23:30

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

  // horarios de riego
  const topeDuracion = Math.min(
    TIEMPO_MAX_RIEGO_MIN,
    esEntero(c.tiempoMaxMin) && c.tiempoMaxMin >= 1 ? c.tiempoMaxMin : TIEMPO_MAX_RIEGO_MIN
  );
  const h1 = aMinutos(c.riego1Hora);
  const h2 = aMinutos(c.riego2Hora);

  if (!(h1 >= 0 && h1 <= HORA_MAX)) e.riego1Hora = "Hora entre 00:00 y 23:30.";
  if (!(h2 >= 0 && h2 <= HORA_MAX)) e.riego2Hora = "Hora entre 00:00 y 23:30.";

  if (!esEntero(c.riego1Min) || c.riego1Min < 1 || c.riego1Min > topeDuracion)
    e.riego1Min = `Entre 1 y ${topeDuracion} minutos.`;
  if (!esEntero(c.riego2Min) || c.riego2Min < 1 || c.riego2Min > topeDuracion)
    e.riego2Min = `Entre 1 y ${topeDuracion} minutos.`;

  if (c.riego1Activo && c.riego2Activo && !e.riego1Hora && !e.riego2Hora) {
    const dif = Math.abs(h2 - h1);
    if (Math.min(dif, 1440 - dif) < 60)
      e.riego2Hora = "Tiene que haber al menos 1 hora entre los dos horarios.";
  }

  return e;
}