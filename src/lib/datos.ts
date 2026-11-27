import { createClient } from "@/lib/supabase/server";
import { ConfigZona } from "./configuracion";
import { EstadoDispositivo, Modo, OrdenWeb, Zona } from "./tipos";

const MINUTOS_ONLINE = 5; // si no hubo comunicación en este tiempo, figura sin conexión
const MINUTOS_ORDEN_RECIENTE = 15;

export async function obtenerEstado(): Promise<EstadoDispositivo | null> {
  const supabase = await createClient();

  const { data: dispositivo, error: errDisp } = await supabase
    .from("dispositivos")
    .select("id, ultima_comunicacion")
    .limit(1)
    .maybeSingle();
  if (errDisp) console.error("dispositivos:", errDisp.message);
  if (!dispositivo) return null;

  const { data: filas, error: errZonas } = await supabase
    .from("zonas")
    .select("id, numero, nombre, modo, seco, umbral_bajo, umbral_alto, tiempo_max_min")
    .eq("dispositivo_id", dispositivo.id)
    .order("numero");
  if (errZonas) console.error("zonas:", errZonas.message);
  if (!filas) return null;

  const desde = new Date(Date.now() - MINUTOS_ORDEN_RECIENTE * 60_000).toISOString();

  const zonas: Zona[] = await Promise.all(
    filas.map(async (z) => {
      const { data: lectura } = await supabase
        .from("lecturas")
        .select("lectura_cruda, humedad_pct, rele")
        .eq("zona_id", z.id)
        .order("creada_en", { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: o } = await supabase
        .from("ordenes")
        .select("id, tipo, estado, duracion_min, creada_en, vence_en, confirmada_en")
        .eq("zona_id", z.id)
        .gte("creada_en", desde)
        .order("creada_en", { ascending: false })
        .limit(1)
        .maybeSingle();

      const orden: OrdenWeb | null = o
        ? {
            id: o.id,
            tipo: o.tipo,
            estado: o.estado,
            duracionMin: o.duracion_min,
            creadaEn: o.creada_en,
            venceEn: o.vence_en,
            confirmadaEn: o.confirmada_en,
          }
        : null;

      return {
        zonaId: z.id,
        id: z.numero as 1 | 2,
        nombre: z.nombre,
        lecturaCruda: lectura?.lectura_cruda ?? z.seco,
        humedadPct: lectura?.humedad_pct ?? 0,
        rele: lectura?.rele ?? false,
        modo: z.modo as Modo,
        umbralBajo: z.umbral_bajo,
        umbralAlto: z.umbral_alto,
        tiempoMaxMin: z.tiempo_max_min,
        orden,
      };
    })
  );

  const ultima: string | null = dispositivo.ultima_comunicacion;
  const online =
    !!ultima && Date.now() - new Date(ultima).getTime() < MINUTOS_ONLINE * 60_000;

  return { ultimaComunicacion: ultima ?? "", online, zonas };
}

export async function obtenerConfig(): Promise<ConfigZona[] | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("zonas")
    .select("id, numero, nombre, seco, humedo, umbral_bajo, umbral_alto, tiempo_max_min")
    .order("numero");
  if (error) console.error("zonas:", error.message);
  if (!data || data.length === 0) return null;

  return data.map((z) => ({
    zonaId: z.id,
    id: z.numero as 1 | 2,
    nombre: z.nombre,
    seco: z.seco,
    humedo: z.humedo,
    umbralBajo: z.umbral_bajo,
    umbralAlto: z.umbral_alto,
    tiempoMaxMin: z.tiempo_max_min,
  }));
}