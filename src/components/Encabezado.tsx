import BotonSalir from "./BotonSalir";
import Link from "next/link";
import { Fredoka } from "next/font/google";
import Logo from "./Logo";
import EstadoConexion from "./EstadoConexion";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["600", "700"] });

interface Props {
  online: boolean;
  ultimaComunicacion: string;
}

export default function Encabezado({ online, ultimaComunicacion }: Props) {
  return (
    <header className="space-y-4">
      <div className="flex items-center gap-4">
        <Logo className="h-20 w-20 shrink-0 drop-shadow-sm sm:h-24 sm:w-24" />
        <div>
          <h1
            className={`${fredoka.className} text-4xl font-bold tracking-tight text-green-700 sm:text-5xl`}
          >
            Lazy<span className="text-amber-500">Gardener</span>
          </h1>
          <p className="text-sm text-green-800/70">
            Tus plantas toman agua. Vos, la siesta.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <EstadoConexion online={online} ultimaComunicacion={ultimaComunicacion} />
        <nav className="flex gap-2 text-sm font-medium">
          <Link
            href="/historial"
            className="rounded-full bg-white px-4 py-1.5 text-green-700 shadow-sm ring-1 ring-green-100 hover:bg-green-50"
          >
            Historial
          </Link>
          <Link
            href="/configuracion"
            className="rounded-full bg-white px-4 py-1.5 text-green-700 shadow-sm ring-1 ring-green-100 hover:bg-green-50"
          >
            Configuración
          </Link>
          <BotonSalir />
        </nav>
      </div>
    </header>
  );
}