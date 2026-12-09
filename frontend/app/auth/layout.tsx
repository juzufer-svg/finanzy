/**
 * Layout de las pantallas de autenticación: mismo fondo y vidrio que el resto de la app (paleta Océano)
 */

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative isolate flex items-center justify-center min-h-screen p-4 py-8 overflow-hidden bg-gradient-to-br from-sky-900 via-sky-950 to-slate-950">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-sky-400/40 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-[30rem] w-[30rem] rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-blue-500/30 blur-3xl" />
      </div>
      <div className="w-full max-w-sm md:max-w-md">
        {children}
      </div>
    </div>
  )
}
