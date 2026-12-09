interface FinanzyLogoProps {
  /** Modo: 'full' muestra icono + nombre + tagline, 'icon' solo el icono, 'horizontal' icono + nombre */
  variant?: 'full' | 'icon' | 'horizontal'
  /** Tamaño del icono en píxeles */
  size?: number
  /** Forzar texto claro (para fondos oscuros) */
  lightText?: boolean
  className?: string
}

function LogoIcon({ size }: { size: number }) {
  // Dona (presupuesto) con un gajo destacado y la F de Finanzy al centro
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="50" cy="50" r="48" fill="#0c4a6e" />
      <circle cx="50" cy="50" r="33" stroke="#38bdf8" strokeWidth="12" strokeDasharray="130 78" transform="rotate(-90 50 50)" />
      <circle cx="50" cy="50" r="33" stroke="#e0f2fe" strokeWidth="12" strokeDasharray="52 156" strokeDashoffset="-130" transform="rotate(-90 50 50)" />
      <path d="M41 64V37h20M41 50h14" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function FinanzyLogo({
  variant = 'horizontal',
  size = 48,
  lightText = false,
  className = '',
}: FinanzyLogoProps) {
  const textColor = lightText ? 'text-white' : 'text-sky-950'
  const taglineColor = lightText ? 'text-sky-300' : 'text-sky-600'

  if (variant === 'icon') {
    return (
      <span className={`inline-flex ${className}`} role="img" aria-label="Finanzy">
        <LogoIcon size={size} />
      </span>
    )
  }

  if (variant === 'horizontal') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <LogoIcon size={size} />
        <span className={`font-extrabold tracking-tight leading-none ${textColor}`} style={{ fontSize: size * 0.6 }}>
          Finanzy
        </span>
      </div>
    )
  }

  // full: icono centrado + nombre + tagline
  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <LogoIcon size={size} />
      <span className={`font-extrabold tracking-tight leading-none ${textColor}`} style={{ fontSize: size * 0.65 }}>
        Finanzy
      </span>
      <span className={`font-semibold tracking-[0.2em] uppercase text-xs ${taglineColor}`}>
        Control a tu medida
      </span>
    </div>
  )
}
