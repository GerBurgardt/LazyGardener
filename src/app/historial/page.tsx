import Link from "next/link";
import GraficoHumedad from "@/components/GraficoHumedad";
import { obtenerHistorial } from "@/lib/historial";

export default async function Historial() {
  const historial = await obtenerHistorial(24);

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-1">
          <Link href="/" className="text-sm text-blue-600">
            ← Volver al panel
          </Link>
          <h1 className="text-2xl font-bold">Historial</h1>
        </header>

        {!historial ? (
          <p className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
            No se encontró ningún dispositivo con zonas para tu usuario.
          </p>
        ) : (
          <>
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Humedad, últimas 24 horas</h2>
              <p className="mb-4 text-xs text-gray-400">
                Línea roja: umbral bajo ({historial.umbralBajo}%). Línea azul: umbral alto (
                {historial.umbralAlto}%).
              </p>
              {historial.puntos.length > 0 ? (
                <GraficoHumedad
                  datos={historial.puntos}
                  umbralBajo={historial.umbralBajo}
                  umbralAlto={historial.umbralAlto}
                />
              ) : (
                <p className="text-sm text-gray-500">
                  Todavía no hay lecturas en las últimas 24 horas.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Últimos riegos</h2>
              {historial.riegos.length > 0 ? (
                <table className="mt-3 w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500">
                      <th className="py-1 font-medium">Zona</th>
                      <th className="py-1 font-medium">Inicio</th>
                      <th className="py-1 font-medium">Origen</th>
                      <th className="py-1 text-right font-medium">Duración</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.riegos.map((r, i) => (
                      <tr key={i} className="border-t border-gray-100">
                        <td className="py-2">Zona {r.zona}</td>
                        <td className="py-2">{r.inicio}</td>
                        <td className="py-2">{r.origen}</td>
                        <td className="py-2 text-right">{r.duracion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="mt-3 text-sm text-gray-500">
                  Todavía no hay riegos registrados.
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}