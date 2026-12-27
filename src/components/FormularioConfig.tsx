"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ConfigZona, Errores, validar } from "@/lib/configuracion";

type Campo = "umbralBajo" | "umbralAlto" | "tiempoMaxMin" | "seco" | "humedo";
type CampoDef = { clave: Campo; etiqueta: string; unidad: string };

const AVISO: CampoDef[] = [
  { clave: "umbralBajo", etiqueta: "Tierra seca por debajo de", unidad: "%" },
  { clave: "umbralAlto", etiqueta: "Tierra húmeda por encima de", unidad: "%" },
];

const SEGURIDAD: CampoDef[] = [
  { clave: "tiempoMaxMin", etiqueta: "Tiempo máximo de un riego", unidad: "min" },
];

const AVANZADOS: CampoDef[] = [
  { clave: "seco", etiqueta: "Calibración seco", unidad: "lectura" },
  { clave: "humedo", etiqueta: "Calibración húmedo", unidad: "lectura" },
];

const HORAS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTOS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

function SelectorHora({
  valor,
  onCambio,
  conError,
}: {
  valor: string;
  onCambio: (nuevo: string) => void;
  conError: boolean;
}) {
  const [h, m] = valor.split(":");
  const minutos = MINUTOS.includes(m) ? MINUTOS : [...MINUTOS, m].sort();
  const estilo = `rounded-lg border bg-white px-2 py-2 text-gray-900 ${
    conError ? "border-red-400" : "border-gray-300"
  }`;

  return (
    <div className="flex items-center gap-1">
      <select
        value={h}
        onChange={(e) => onCambio(`${e.target.value}:${m}`)}
        className={estilo}
      >
        {HORAS.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <span>:</span>
      <select
        value={m}
        onChange={(e) => onCambio(`${h}:${e.target.value}`)}
        className={estilo}
      >
        {minutos.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <span className="text-xs text-gray-400">hs</span>
    </div>
  );
}

export default function FormularioConfig({ inicial }: { inicial: ConfigZona[] }) {
  const router = useRouter();
  const [zonas, setZonas] = useState<ConfigZona[]>(inicial);
  const [guardadas, setGuardadas] = useState<ConfigZona[]>(inicial);
  const [errores, setErrores] = useState<Record<number, Errores>>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const hayCambios = JSON.stringify(zonas) !== JSON.stringify(guardadas);

  function actualizar(id: number, cambio: (z: ConfigZona) => ConfigZona) {
    setZonas((prev) => prev.map((z) => (z.id === id ? cambio(z) : z)));
    setAviso(null);
    setFallo(null);
  }

  async function guardar() {
    const nuevos: Record<number, Errores> = {};
    let hayErrores = false;
    for (const z of zonas) {
      const e = validar(z);
      if (Object.keys(e).length > 0) {
        nuevos[z.id] = e;
        hayErrores = true;
      }
    }
    setErrores(nuevos);
    setAviso(null);
    setFallo(null);
    if (hayErrores) return;

    setGuardando(true);
    const supabase = createClient();
    const confirmadas = [...guardadas];

    for (let i = 0; i < zonas.length; i++) {
      const z = zonas[i];
      if (JSON.stringify(z) === JSON.stringify(guardadas[i])) continue;

      const { data, error } = await supabase
        .from("zonas")
        .update({
          seco: z.seco,
          humedo: z.humedo,
          umbral_bajo: z.umbralBajo,
          umbral_alto: z.umbralAlto,
          tiempo_max_min: z.tiempoMaxMin,
          riego1_activo: z.riego1Activo,
          riego1_hora: z.riego1Hora,
          riego1_min: z.riego1Min,
          riego2_activo: z.riego2Activo,
          riego2_hora: z.riego2Hora,
          riego2_min: z.riego2Min,
        })
        .eq("id", z.zonaId)
        .select("id");

      if (error || !data || data.length !== 1) {
        setGuardadas(confirmadas);
        setFallo(
          error
            ? `No se pudo guardar ${z.nombre}: ${error.message}`
            : `No se pudo guardar ${z.nombre}: sin permiso o la zona no existe.`
        );
        setGuardando(false);
        return;
      }
      confirmadas[i] = z;
    }

    setGuardadas(confirmadas);
    setGuardando(false);
    setAviso("Configuración guardada.");
    router.refresh();
  }

  function descartar() {
    setZonas(guardadas);
    setErrores({});
    setAviso(null);
    setFallo(null);
  }

  function renderCampo(z: ConfigZona, c: CampoDef, err: Errores) {
    return (
      <label key={c.clave} className="block text-sm">
        <span className="text-gray-600">{c.etiqueta}</span>
        <div className="mt-1 flex items-center gap-2">
          <input
            type="number"
            value={Number.isNaN(z[c.clave]) ? "" : z[c.clave]}
            onChange={(e) => {
              const valor = e.target.valueAsNumber;
              actualizar(z.id, (x) => ({ ...x, [c.clave]: valor }));
            }}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-gray-900 ${
              err[c.clave] ? "border-red-400" : "border-gray-300"
            }`}
          />
          <span className="w-14 text-xs text-gray-400">{c.unidad}</span>
        </div>
        {err[c.clave] && (
          <span className="mt-1 block text-xs text-red-600">{err[c.clave]}</span>
        )}
      </label>
    );
  }

  function renderHorario(z: ConfigZona, n: 1 | 2, err: Errores) {
    const activo = n === 1 ? z.riego1Activo : z.riego2Activo;
    const hora = n === 1 ? z.riego1Hora : z.riego2Hora;
    const min = n === 1 ? z.riego1Min : z.riego2Min;
    const errHora = n === 1 ? err.riego1Hora : err.riego2Hora;
    const errMin = n === 1 ? err.riego1Min : err.riego2Min;

    return (
      <div key={n} className="rounded-xl border border-gray-100 p-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={activo}
            onChange={(e) => {
              const v = e.target.checked;
              actualizar(z.id, (x) =>
                n === 1 ? { ...x, riego1Activo: v } : { ...x, riego2Activo: v }
              );
            }}
          />
          Riego {n}
        </label>

        <div className={`mt-2 flex flex-wrap items-center gap-4 ${activo ? "" : "opacity-50"}`}>
          <SelectorHora
            valor={hora}
            conError={!!errHora}
            onCambio={(nuevo) =>
              actualizar(z.id, (x) =>
                n === 1 ? { ...x, riego1Hora: nuevo } : { ...x, riego2Hora: nuevo }
              )
            }
          />
          <div className="flex items-center gap-1">
            <input
              type="number"
              value={Number.isNaN(min) ? "" : min}
              onChange={(e) => {
                const v = e.target.valueAsNumber;
                actualizar(z.id, (x) =>
                  n === 1 ? { ...x, riego1Min: v } : { ...x, riego2Min: v }
                );
              }}
              className={`w-20 rounded-lg border bg-white px-3 py-2 text-gray-900 ${
                errMin ? "border-red-400" : "border-gray-300"
              }`}
            />
            <span className="text-xs text-gray-400">min</span>
          </div>
        </div>

        {errHora && <span className="mt-1 block text-xs text-red-600">{errHora}</span>}
        {errMin && <span className="mt-1 block text-xs text-red-600">{errMin}</span>}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {zonas.map((z) => {
        const err = errores[z.id] ?? {};
        return (
          <section
            key={z.id}
            className="rounded-2xl border border-gray-200 bg-white p-5 text-gray-900 shadow-sm"
          >
            <h2 className="text-lg font-semibold">{z.nombre}</h2>

            <h3 className="mt-4 text-sm font-semibold text-gray-700">
              Horarios de riego (todos los días)
            </h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {renderHorario(z, 1, err)}
              {renderHorario(z, 2, err)}
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Hora de 00:00 a 23:30, con al menos 1 hora entre un riego y el otro.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {SEGURIDAD.map((c) => renderCampo(z, c, err))}
            </div>

            <h3 className="mt-5 text-sm font-semibold text-gray-700">
              Aviso de humedad (solo informativo)
            </h3>
            <p className="text-xs text-gray-400">
              Define cuándo la tierra se muestra como seca o húmeda en el panel. No
              controla el riego.
            </p>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              {AVISO.map((c) => renderCampo(z, c, err))}
            </div>

            <details
              className="mt-5 border-t border-gray-100 pt-4"
              open={!!(err.seco || err.humedo)}
            >
              <summary className="cursor-pointer text-sm font-medium text-gray-600">
                Opciones avanzadas: calibración del sensor
              </summary>
              <p className="mt-2 text-xs text-gray-400">
                Modificar solo al cambiar el sensor o el tipo de suelo. Valores
                incorrectos hacen que la humedad se muestre mal.
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {AVANZADOS.map((c) => renderCampo(z, c, err))}
              </div>
            </details>
          </section>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={guardar}
          disabled={!hayCambios || guardando}
          className="rounded-xl bg-green-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        <button
          onClick={descartar}
          disabled={!hayCambios || guardando}
          className="rounded-xl border border-gray-300 px-5 py-2 text-sm text-gray-600 disabled:opacity-40"
        >
          Descartar cambios
        </button>
        {aviso && <span className="text-sm text-green-700">{aviso}</span>}
        {fallo && <span className="text-sm text-red-600">{fallo}</span>}
      </div>
    </div>
  );
}