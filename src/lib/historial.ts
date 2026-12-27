import { createClient } from "@/lib/supabase/server";

export interface PuntoHumedad {
  hora: string;
  zona1: number | null;
  zona2: number | null;
}

export interface Riego {
  nombreZona: string;
  inicio: string;
  duracion: string;
  origen: string;
}

const TZ = "America/Argentina/Buenos_Aires";
const fmtHora = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TZ,
});
const fmtFechaHora = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TZ,
});

export async function obtenerHistorial(horas = 24) {
  const supabase = await createClient();

  const { data: zonas, error: errZonas } = await supabase
    .from("zonas")
    .select("numero, nombre, umbral_bajo, umbral_alto")
    .order("numero");
  if (errZonas) console.error("zonas:", errZonas.message);
  if (!zonas || zonas.length === 0) return null;

  const nombres: Record<number, string> = {};
  for (const z of zonas) nombres[z.numero] = z.nombre;

  // promedios por franja de 30 minutos, calculados en la base
  const { data: filas, error: errHist } = await supabase.rpc("historial_humedad", {
    p_horas: horas,
  });
  if (errHist) console.error("historial_humedad:", errHist.message);

  const porHora = new Map<string, PuntoHumedad>();
  for (const f of filas ?? []) {
    const clave: string = f.hora;
    const punto = porHora.get(clave) ?? {
      hora: fmtHora.format(new Date(clave)),
      zona1: null,
      zona2: null,
    };
    const valor = Math.round(Number(f.humedad));
    if (f.zona === 1) punto.zona1 = valor;
    if (f.zona === 2) punto.zona2 = valor;
    porHora.set(clave, punto);
  }
  const puntos = [...porHora.entries()]
    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
    .map(([, p]) => p);

  const { data: filasRiegos, error: errRiegos } = await supabase
    .from("riegos")
    .select("inicio, fin, origen, zonas ( numero, nombre )")
    .order("inicio", { ascending: false })
    .limit(8);
  if (errRiegos) console.error("riegos:", errRiegos.message);

  const riegos: Riego[] = (filasRiegos ?? []).map((r) => {
    const z = Array.isArray(r.zonas) ? r.zonas[0] : r.zonas;
    const inicio = new Date(r.inicio);
    const minutos = r.fin
      ? Math.max(1, Math.round((new Date(r.fin).getTime() - inicio.getTime()) / 60000))
      : null;
    return {
      nombreZona: z?.nombre ?? "Zona",
      inicio: fmtFechaHora.format(inicio),
      duracion: minutos === null ? "en curso" : `${minutos} min`,
      origen: r.origen === "manual" ? "Manual" : "Programado",
    };
  });

  return {
    puntos,
    riegos,
    umbralBajo: zonas[0].umbral_bajo as number,
    umbralAlto: zonas[0].umbral_alto as number,
    nombre1: nombres[1] ?? "Zona 1",
    nombre2: nombres[2] ?? "Zona 2",
  };
}