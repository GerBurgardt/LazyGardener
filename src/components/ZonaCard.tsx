import { Zona } from "@/lib/tipos";
import { estadoHumedad, TEXTO_ESTADO } from "@/lib/estadoHumedad";
import ControlZona from "./ControlZona";
import Enredadera from "./Enredadera";

export default function ZonaCard({ zona }: { zona: Zona }) {
  const estado = estadoHumedad(zona.humedadPct, zona.umbralBajo, zona.umbralAlto);
  const texto = TEXTO_ESTADO[estado];

  return (
    <div className="relative rounded-2xl border border-gray-200 bg-white py-5 pl-[72px] pr-5 text-gray-900 shadow-sm">
      <Enredadera estado={estado} />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{zona.nombre}</h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            zona.rele ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
          }`}
        >
          {zona.rele ? "Regando" : "En espera"}
        </span>
      </div>

      <div className="mt-4 rounded-xl bg-green-50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
          Riega a las
        </p>
        {zona.programas.length > 0 ? (
          <ul className="mt-1 space-y-1">
            {zona.programas.map((p) => (
              <li key={p.hora} className="flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-green-900">
                  {p.hora}
                </span>
                <span className="text-sm text-green-800">{p.min} min</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-gray-500">Sin horarios cargados</p>
        )}
      </div>

      <p data-tope-enredadera className="mt-5 text-2xl font-semibold">
        {zona.humedadPct}%
      </p>
      <p className="text-sm text-gray-500">Humedad del suelo</p>
      <p className={`mt-2 text-sm font-semibold ${texto.color}`}>
        {texto.titulo}{" "}
        <span className="font-normal text-gray-400">· {texto.detalle}</span>
      </p>

      <div className="relative mt-3 h-3 rounded-full bg-gray-100">
        <div
          className="h-3 rounded-full bg-green-500"
          style={{ width: `${zona.humedadPct}%` }}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <dt className="text-gray-500">Lectura cruda</dt>
        <dd className="text-right font-medium">{zona.lecturaCruda}</dd>
      </dl>

      <ControlZona
        key={zona.modo}
        zonaId={zona.zonaId}
        modoInicial={zona.modo}
        tiempoMaxMin={zona.tiempoMaxMin}
        ordenInicial={zona.orden}
      />
    </div>
  );
}