"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Modo, OrdenWeb } from "@/lib/tipos";

type Fase = "inactivo" | "esperando" | "regando" | "deteniendo";
type Aviso = { texto: string; tipo: "ok" | "error" };

interface Props {
  zonaId: string;
  modoInicial: Modo;
  tiempoMaxMin: number;
  ordenInicial: OrdenWeb | null;
}

const ETIQUETAS: Record<Modo, string> = {
  automatico: "Automático",
  manual: "Manual",
};

const ESPERA_MAX_MS = 130_000; // la orden vence a los 2 minutos

function formatear(seg: number) {
  const m = Math.floor(seg / 60).toString().padStart(2, "0");
  const s = (seg % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function traducirError(mensaje: string) {
  if (mensaje.includes("orden pendiente"))
    return "Ya hay una orden esperando al dispositivo para esta zona.";
  if (mensaje.includes("duracion invalida"))
    return "La duración supera el máximo permitido para esta zona.";
  return `No se pudo enviar la orden: ${mensaje}`;
}

export default function ControlZona({
  zonaId,
  modoInicial,
  tiempoMaxMin,
  ordenInicial,
}: Props) {
  const router = useRouter();
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [minutos, setMinutos] = useState(Math.min(5, tiempoMaxMin));
  const [confirmando, setConfirmando] = useState(false);
  const [fase, setFase] = useState<Fase>("inactivo");
  const [ordenId, setOrdenId] = useState<string | null>(null);
  const [limiteMs, setLimiteMs] = useState(0); // hasta cuándo se espera respuesta
  const [finMs, setFinMs] = useState<number | null>(null); // cuándo termina el riego
  const [ahora, setAhora] = useState(0);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const duraciones = Array.from(new Set([3, 5, tiempoMaxMin]))
    .filter((d) => d <= tiempoMaxMin)
    .sort((a, b) => a - b);

  // Al cargar la página: retomar una orden que siga en curso
  useEffect(() => {
    const o = ordenInicial;
    if (!o || o.tipo !== "regar") return;
    const ahoraMs = Date.now();

    if (o.estado === "pendiente" && new Date(o.venceEn).getTime() > ahoraMs) {
      setOrdenId(o.id);
      setLimiteMs(new Date(o.venceEn).getTime() + 10_000);
      setFase("esperando");
    } else if (o.estado === "confirmada" && o.confirmadaEn && o.duracionMin) {
      const fin = new Date(o.confirmadaEn).getTime() + o.duracionMin * 60_000;
      if (fin > ahoraMs) {
        setFinMs(fin);
        setFase("regando");
      }
    }
    // solo al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Consulta el estado de la orden mientras se espera al dispositivo
  useEffect(() => {
    if (!ordenId || (fase !== "esperando" && fase !== "deteniendo")) return;

    const supabase = createClient();
    let activo = true;

    async function revisar() {
      const { data } = await supabase
        .from("ordenes")
        .select("estado, duracion_min")
        .eq("id", ordenId)
        .maybeSingle();
      if (!activo) return;

      const estado: string | undefined = data?.estado;

      if (estado === "confirmada") {
        setOrdenId(null);
        if (fase === "esperando") {
          setFinMs(Date.now() + (data?.duracion_min ?? 0) * 60_000);
          setFase("regando");
          setAviso(null);
        } else {
          setFinMs(null);
          setFase("inactivo");
          setAviso({ texto: "Riego detenido.", tipo: "ok" });
        }
        return;
      }

      const vencida = estado === "pendiente" && Date.now() > limiteMs;
      if (
        estado === "rechazada" ||
        estado === "cancelada" ||
        estado === "vencida" ||
        vencida
      ) {
        setOrdenId(null);
        const texto =
          estado === "rechazada"
            ? "El dispositivo rechazó la orden."
            : estado === "cancelada"
            ? "Orden cancelada."
            : "La orden venció: el dispositivo no respondió a tiempo.";
        setAviso({ texto, tipo: "error" });
        setFase(fase === "deteniendo" && finMs ? "regando" : "inactivo");
      }
    }

    revisar();
    const id = setInterval(revisar, 3000);
    return () => {
      activo = false;
      clearInterval(id);
    };
  }, [ordenId, fase, limiteMs, finMs]);

  // Reloj para la cuenta regresiva
  useEffect(() => {
    if (fase !== "regando" && fase !== "deteniendo") return;
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [fase]);

  const restantes =
    finMs && ahora ? Math.max(0, Math.round((finMs - ahora) / 1000)) : null;

  useEffect(() => {
    if (fase === "regando" && restantes === 0) {
      setFase("inactivo");
      setFinMs(null);
      setAviso({ texto: "Riego terminado.", tipo: "ok" });
    }
  }, [fase, restantes]);

  async function cambiarModo(nuevo: Modo) {
    if (nuevo === modo) return;
    setOcupado(true);
    setAviso(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("zonas")
      .update({ modo: nuevo })
      .eq("id", zonaId)
      .select("id");

    setOcupado(false);

    if (error || !data || data.length !== 1) {
      setAviso({ texto: "No se pudo cambiar el modo.", tipo: "error" });
      return;
    }
    setModo(nuevo);
    setConfirmando(false);
    router.refresh();
  }

  async function enviarOrden(tipo: "regar" | "detener") {
    setOcupado(true);
    setAviso(null);

    const supabase = createClient();
    const { data, error } = await supabase.rpc("crear_orden", {
      p_zona: zonaId,
      p_tipo: tipo,
      p_duracion: tipo === "regar" ? minutos : null,
    });

    setOcupado(false);

    if (error) {
      setAviso({ texto: traducirError(error.message), tipo: "error" });
      return;
    }

    setConfirmando(false);
    setOrdenId(data as string);
    setLimiteMs(Date.now() + ESPERA_MAX_MS);
    setFase(tipo === "regar" ? "esperando" : "deteniendo");
  }

  async function cancelarOrden() {
    if (!ordenId) return;
    const supabase = createClient();
    await supabase.rpc("cancelar_orden", { p_orden: ordenId });
    // el sondeo detecta el nuevo estado y actualiza la pantalla
  }

  const bloqueado = fase !== "inactivo" || ocupado;

  return (
    <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 text-sm">
        {(["automatico", "manual"] as Modo[]).map((m) => (
          <button
            key={m}
            onClick={() => cambiarModo(m)}
            disabled={bloqueado}
            className={`rounded-lg py-1.5 font-medium disabled:opacity-60 ${
              modo === m ? "bg-white shadow-sm" : "text-gray-500"
            }`}
          >
            {ETIQUETAS[m]}
          </button>
        ))}
      </div>

      {modo === "automatico" && (
        <p className="text-sm text-gray-500">
          El dispositivo riega solo según los horarios programados.
        </p>
      )}

      {modo === "manual" && (
        <div className="space-y-3">
          {fase === "inactivo" && (
            <>
              <div className="flex gap-2">
                {duraciones.map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setMinutos(d);
                      setConfirmando(false);
                    }}
                    className={`flex-1 rounded-lg border py-1.5 text-sm ${
                      minutos === d
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-200 text-gray-600"
                    }`}
                  >
                    {d} min
                  </button>
                ))}
              </div>

              {confirmando ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => enviarOrden("regar")}
                    disabled={ocupado}
                    className="flex-1 rounded-xl bg-green-600 py-2 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {ocupado ? "Enviando…" : `Confirmar ${minutos} min`}
                  </button>
                  <button
                    onClick={() => setConfirmando(false)}
                    className="flex-1 rounded-xl border border-gray-200 py-2 text-sm text-gray-600"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmando(true)}
                  disabled={ocupado}
                  className="w-full rounded-xl bg-blue-600 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  Regar ahora
                </button>
              )}
            </>
          )}

          {fase === "esperando" && (
            <>
              <p className="text-center text-sm text-gray-600">
                Esperando que el dispositivo confirme la orden…
              </p>
              <button
                onClick={cancelarOrden}
                className="w-full rounded-xl border border-gray-200 py-2 text-sm text-gray-600"
              >
                Cancelar orden
              </button>
            </>
          )}

          {(fase === "regando" || fase === "deteniendo") && (
            <>
              <div className="text-center">
                <p className="text-2xl font-semibold tabular-nums">
                  {restantes !== null ? formatear(restantes) : "--:--"}
                </p>
                <p className="text-xs text-gray-400">tiempo restante (aprox.)</p>
              </div>
              <button
                onClick={() => enviarOrden("detener")}
                disabled={fase === "deteniendo" || ocupado}
                className="w-full rounded-xl bg-red-500 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {fase === "deteniendo" ? "Enviando orden de detener…" : "Detener riego"}
              </button>
            </>
          )}
        </div>
      )}

      {aviso && (
        <p
          className={`text-sm ${
            aviso.tipo === "ok" ? "text-green-700" : "text-red-600"
          }`}
        >
          {aviso.texto}
        </p>
      )}

            <p className="text-xs text-gray-400">
        Las órdenes vencen a los 2 minutos y el dispositivo las confirma. Si el
        dispositivo pierde internet por más de 10 minutos, vuelve solo a automático.
      </p>
    </div>
  );
}