"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ConfigZona, Errores, validar } from "@/lib/configuracion";

type Campo = Exclude<keyof ConfigZona, "id" | "nombre" | "zonaId">;
type CampoDef = { clave: Campo; etiqueta: string; unidad: string };

const BASICOS: CampoDef[] = [
  { clave: "umbralBajo", etiqueta: "Umbral bajo (empieza a regar)", unidad: "%" },
  { clave: "umbralAlto", etiqueta: "Umbral alto (deja de regar)", unidad: "%" },
  { clave: "tiempoMaxMin", etiqueta: "Tiempo máximo de riego", unidad: "min" },
];

const AVANZADOS: CampoDef[] = [
  { clave: "seco", etiqueta: "Calibración seco", unidad: "lectura" },
  { clave: "humedo", etiqueta: "Calibración húmedo", unidad: "lectura" },
];

export default function FormularioConfig({ inicial }: { inicial: ConfigZona[] }) {
  const router = useRouter();
  const [zonas, setZonas] = useState<ConfigZona[]>(inicial);
  const [guardadas, setGuardadas] = useState<ConfigZona[]>(inicial);
  const [errores, setErrores] = useState<Record<number, Errores>>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const hayCambios = JSON.stringify(zonas) !== JSON.stringify(guardadas);

  function cambiar(id: number, clave: Campo, valor: number) {
    setZonas((prev) => prev.map((z) => (z.id === id ? { ...z, [clave]: valor } : z)));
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
            onChange={(e) => cambiar(z.id, c.clave, e.target.valueAsNumber)}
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

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {BASICOS.map((c) => renderCampo(z, c, err))}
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