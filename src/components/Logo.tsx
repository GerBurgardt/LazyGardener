export default function Logo({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Jardinero vago echando una siesta"
    >
      <defs>
        <clipPath id="lg-clip">
          <circle cx="50" cy="52" r="46" />
        </clipPath>
      </defs>

      {/* fondo */}
      <circle cx="50" cy="52" r="46" fill="#dcfce7" />

      {/* cuerpo: overol verde */}
      <g clipPath="url(#lg-clip)">
        <path d="M22 100 Q24 80 50 80 Q76 80 78 100 Z" fill="#16a34a" />
        <circle cx="38" cy="86" r="2.5" fill="#fbbf24" />
        <circle cx="62" cy="86" r="2.5" fill="#fbbf24" />
      </g>

      {/* cara */}
      <circle cx="50" cy="64" r="19" fill="#fcd9b6" />
      <circle cx="38" cy="72" r="3.5" fill="#fca5a5" opacity="0.6" />
      <circle cx="62" cy="72" r="3.5" fill="#fca5a5" opacity="0.6" />
      <path
        d="M40 65 Q44 69 48 65 M52 65 Q56 69 60 65"
        stroke="#78350f"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="50" cy="75" rx="3.2" ry="4" fill="#9a3412" />

      {/* sombrero de paja */}
      <path d="M29 46 Q29 20 50 20 Q71 20 71 46 Z" fill="#fcd34d" />
      <ellipse cx="50" cy="47" rx="40" ry="8" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
      <path d="M30 42 Q50 49 70 42 L71 46 Q50 53 29 46 Z" fill="#16a34a" />

      {/* brote */}
      <path d="M50 20 C50 14 50 12 50 9" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M50 12 C58 5 67 9 63 16 C57 18 52 16 50 12 Z" fill="#22c55e" />
      <path d="M50 14 C42 7 33 11 37 18 C43 20 48 18 50 14 Z" fill="#16a34a" />

      {/* zzz */}
      <g fill="#15803d" fontFamily="sans-serif" fontWeight="700">
        <text x="73" y="36" fontSize="10">z</text>
        <text x="79" y="27" fontSize="12">z</text>
        <text x="86" y="16" fontSize="14">z</text>
      </g>
    </svg>
  );
}