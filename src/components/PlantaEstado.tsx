import { EstadoHumedad } from "@/lib/estadoHumedad";

interface Props {
  estado: EstadoHumedad;
  regando?: boolean;
  className?: string;
}

export default function PlantaEstado({
  estado,
  regando = false,
  className = "h-24 w-24",
}: Props) {
  const seca = estado === "seca";
  const ok = estado === "ok";
  const mojada = estado === "mojada";

  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label={`Planta: ${estado}`}>
      {/* maceta */}
      <path d="M22 56 L58 56 L54 76 Q54 78 52 78 L28 78 Q26 78 26 76 Z" fill="#ea580c" />
      <rect x="19" y="51" width="42" height="7" rx="2" fill="#c2410c" />

      {/* tierra agrietada (seca) o charquito (bien regada) */}
      {seca && (
        <path
          d="M27 54 L30 57 M51 53 L49 57 M40 55 L42 57"
          stroke="#7c2d12"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
      {mojada && <ellipse cx="40" cy="51" rx="17" ry="3" fill="#93c5fd" />}

      {/* cara de la maceta */}
      <g stroke="#7c2d12" strokeLinecap="round" fill="none" strokeWidth="1.8">
        {mojada ? (
          <path d="M33 66 Q35 63 37 66 M43 66 Q45 63 47 66" />
        ) : (
          <>
            <circle cx="35" cy="65" r="1.2" fill="#7c2d12" stroke="none" />
            <circle cx="45" cy="65" r="1.2" fill="#7c2d12" stroke="none" />
          </>
        )}
        {seca && <path d="M36 72 Q40 69 44 72" />}
        {ok && <path d="M36 69 Q40 73 44 69" />}
        {mojada && <path d="M36 69 Q40 76 44 69 Z" fill="#7c2d12" />}
      </g>
      {mojada && (
        <>
          <circle cx="31" cy="69" r="2" fill="#fca5a5" />
          <circle cx="49" cy="69" r="2" fill="#fca5a5" />
        </>
      )}

      {/* SECA: caída y amarillenta */}
      {seca && (
        <g>
          <path
            d="M40 52 C40 40 44 32 52 30"
            stroke="#a16207"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M52 30 C61 28 65 35 62 43 C56 43 52 37 52 30 Z" fill="#ca8a04" />
          <path d="M41 42 C34 40 29 45 31 52 C37 52 41 48 41 42 Z" fill="#a16207" />
          <ellipse
            cx="66"
            cy="75"
            rx="5"
            ry="2.2"
            fill="#a16207"
            transform="rotate(-15 66 75)"
          />
        </g>
      )}

      {/* CONTENTA: erguida, con un capullo */}
      {ok && (
        <g>
          <path d="M40 52 L40 28" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 38 C50 30 60 34 58 42 C50 44 44 42 40 38 Z" fill="#22c55e" />
          <path d="M40 44 C30 36 20 40 22 48 C30 50 36 48 40 44 Z" fill="#16a34a" />
          <ellipse cx="40" cy="24" rx="3.5" ry="5.5" fill="#f472b6" />
        </g>
      )}

      {/* BIEN REGADA: frondosa, con flor y gotitas */}
      {mojada && (
        <g>
          <path d="M40 52 L40 24" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M40 34 C52 24 64 28 62 38 C52 40 44 38 40 34 Z" fill="#4ade80" />
          <path d="M40 36 C28 26 16 30 18 40 C28 42 36 40 40 36 Z" fill="#22c55e" />
          <path d="M40 45 C50 39 60 43 58 50 C50 52 44 50 40 45 Z" fill="#16a34a" />
          <path d="M40 47 C32 41 24 44 26 50 C33 52 38 51 40 47 Z" fill="#15803d" />
          <g fill="#f472b6">
            <circle cx="40" cy="13" r="3.8" />
            <circle cx="46.7" cy="17.8" r="3.8" />
            <circle cx="44.1" cy="25.7" r="3.8" />
            <circle cx="35.9" cy="25.7" r="3.8" />
            <circle cx="33.3" cy="17.8" r="3.8" />
          </g>
          <circle cx="40" cy="20" r="4" fill="#fde047" />
          <g fill="#bfdbfe" stroke="#60a5fa" strokeWidth="0.8">
            <circle cx="57" cy="33" r="1.8" />
            <circle cx="22" cy="35" r="1.8" />
            <circle cx="54" cy="46" r="1.6" />
          </g>
        </g>
      )}

      {/* brillitos (bien regada, sin riego en curso) */}
      {mojada && !regando && (
        <g fill="#facc15">
          <path d="M68 19 L69.5 22.5 L73 24 L69.5 25.5 L68 29 L66.5 25.5 L63 24 L66.5 22.5 Z" />
          <path d="M12 16 L13 19 L16 20 L13 21 L12 24 L11 21 L8 20 L11 19 Z" />
        </g>
      )}

      {/* gotas cayendo: la zona está regando */}
      {regando && (
        <g fill="#60a5fa" className="animate-pulse">
          <path d="M16 12 C16 12 12 18 12 21 a4 4 0 0 0 8 0 C20 18 16 12 16 12 Z" />
          <path d="M66 6 C66 6 62 12 62 15 a4 4 0 0 0 8 0 C70 12 66 6 66 6 Z" />
          <path d="M72 30 C72 30 69 34 69 36 a3 3 0 0 0 6 0 C75 34 72 30 72 30 Z" />
        </g>
      )}
    </svg>
  );
}