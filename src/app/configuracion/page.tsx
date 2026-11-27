import Link from "next/link";
import FormularioConfig from "@/components/FormularioConfig";
import { obtenerConfig } from "@/lib/datos";

export default async function Configuracion() {
  const config = await obtenerConfig();

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-1">
          <Link href="/" className="text-sm text-blue-600">
            ← Volver al panel
          </Link>
          <h1 className="text-2xl font-bold">Configuración</h1>
        </header>

        {config ? (
          <FormularioConfig inicial={config} />
        ) : (
          <p className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
            No se encontró ningún dispositivo con zonas para tu usuario.
          </p>
        )}
      </div>
    </main>
  );
}