export type Modo = "automatico" | "manual";

export interface OrdenWeb {
  id: string;
  tipo: "regar" | "detener";
  estado: "pendiente" | "confirmada" | "rechazada" | "vencida" | "cancelada";
  duracionMin: number | null;
  creadaEn: string;
  venceEn: string;
  confirmadaEn: string | null;
}

export interface ProgramaRiego {
  hora: string; // "HH:MM" en 24 horas
  min: number;
}

export interface Zona {
  zonaId: string; // identificador de la zona en la base
  id: 1 | 2;
  nombre: string;
  lecturaCruda: number;
  humedadPct: number;
  rele: boolean;
  modo: Modo;
  umbralBajo: number;
  umbralAlto: number;
  tiempoMaxMin: number;
  programas: ProgramaRiego[]; // solo los horarios activos
  orden: OrdenWeb | null; // ultima orden reciente de la zona
}

export interface EstadoDispositivo {
  ultimaComunicacion: string; // ISO
  online: boolean;
  zonas: Zona[];
}