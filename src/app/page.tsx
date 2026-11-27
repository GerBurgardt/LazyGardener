import ZonaCard from "@/components/ZonaCard";
import Encabezado from "@/components/Encabezado";
import { obtenerEstado } from "@/lib/datos";

export default async function Home() {
  const estado = await obtenerEstado();

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-100 via-green-50 to-gray-50 p-6 text-gray-900">
      <div className="mx-auto max-w-3xl space-y-8">
        <Encabezado
          online={estado?.online ?? false}
          ultimaComunicacion={estado?.ultimaComunicacion ?? ""}
        />

        {estado && estado.zonas.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {estado.zonas.map((zona) => (
              <ZonaCard key={zona.id} zona={zona} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
            No se encontró ningún dispositivo con zonas para tu usuario.
          </p>
        )}
      </div>
    </main>
  );
}