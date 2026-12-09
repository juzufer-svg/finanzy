import Link from 'next/link'
import FinanzyLogo from '@/components/FinanzyLogo'

// Página pública (CHG-012, B3; rediseño Océano con vidrio): íconos SVG coherentes con la app (antes emojis) y textos que
// describen lo que la app hace de verdad. La vista previa es una maqueta ilustrativa, sin datos reales.

const FEATURES = [
  {
    title: 'Ingresos y gastos en segundos',
    text: 'Anota cada movimiento con su categoría y medio de pago, y encuéntralo después con el buscador.',
    icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z',
  },
  {
    title: 'Gastos fijos sin repetir trabajo',
    text: 'Guarda tu arriendo, sueldo o suscripciones una vez. Cuando llega la fecha, los confirmas con un toque.',
    icon: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99',
  },
  {
    title: 'Presupuestos con avisos',
    text: 'Pon un límite por categoría y mira cuánto te queda. Te avisamos al llegar al 75 % y al pasarte.',
    icon: 'M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
  {
    title: 'Metas de ahorro',
    text: 'Define cuánto quieres juntar y para cuándo. Cada abono suma a tu meta y queda registrado.',
    icon: 'M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5',
  },
  {
    title: 'Reportes del mes',
    text: 'Compara con el mes anterior, mira tu gasto diario promedio y una proyección al cierre del mes.',
    icon: 'M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z',
  },
  {
    title: 'Asistente con IA',
    text: 'Pregunta en tus palabras: «¿cuánto gasté en comida este mes?». Solo consulta, nunca cambia tus datos.',
    icon: 'M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z',
  },
]

/** Maqueta de la app (ilustrativa): barra lateral de vidrio y tarjetas, como en la app real. Sin datos reales. */
function AppPreview() {
  const barras = [
    { nombre: 'Mercado', pct: 82 },
    { nombre: 'Transporte', pct: 48 },
    { nombre: 'Ocio', pct: 31 },
  ]
  const menu = ['Inicio', 'Transacciones', 'Cuentas', 'Presupuestos', 'Metas']
  return (
    <div className="relative mx-auto w-full max-w-xl" aria-hidden>
      <div className="flex gap-3 rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl shadow-black/30 backdrop-blur-[16px]">
        <div className="hidden w-32 flex-shrink-0 rounded-2xl border border-white/15 bg-sky-950/40 p-3 sm:block">
          <FinanzyLogo variant="horizontal" size={22} lightText />
          <ul className="mt-4 space-y-1">
            {menu.map((m, i) => (
              <li key={m} className={`rounded-lg px-2 py-1.5 text-[11px] ${i === 0 ? 'border border-white/25 bg-white/20 text-white' : 'text-white/65'}`}>{m}</li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 flex-1 space-y-2.5 text-left">
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: 'Ingresos', v: '$ 4,2 M' },
              { l: 'Gastos', v: '$ 2,9 M' },
              { l: 'Balance', v: '$ 1,3 M' },
            ].map(k => (
              <div key={k.l} className="rounded-xl border border-white/60 bg-white/75 p-2.5">
                <p className="text-[10px] text-slate-500">{k.l}</p>
                <p className="text-sm font-bold text-slate-900">{k.v}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-white/60 bg-white/75 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Presupuesto · Mercado</span>
              <span className="font-bold text-amber-600">82 %</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-2 w-[82%] rounded-full bg-amber-400" /></div>
          </div>
          <div className="space-y-2.5 rounded-xl border border-white/60 bg-white/75 p-3">
            <p className="text-xs font-semibold text-slate-700">En qué gastaste</p>
            {barras.map(b => (
              <div key={b.nombre}>
                <div className="flex justify-between text-[11px] text-slate-500"><span>{b.nombre}</span><span>{b.pct} %</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-1.5 rounded-full bg-sky-500" style={{ width: `${b.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const PASOS = [
  { n: '1', t: 'Crea tu cuenta', d: 'Con tu correo; te enviamos un código para confirmarlo.' },
  { n: '2', t: 'Anota tus movimientos', d: 'Ingresos y gastos con su categoría. Los fijos se guardan una sola vez.' },
  { n: '3', t: 'Mira cómo vas', d: 'Presupuestos, metas y reportes del mes, siempre al día.' },
]

const botonClaro = 'bg-sky-300 text-sky-950 hover:bg-sky-200 font-semibold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-sky-950'
const botonVidrio = 'border border-white/25 bg-white/10 text-white hover:bg-white/20 font-semibold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300'

export default function Home() {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-gradient-to-br from-sky-900 via-sky-950 to-slate-950 text-white flex flex-col">
      {/* Fondo difuminado: el mismo del vidrio de la app */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-24 top-0 h-[30rem] w-[30rem] rounded-full bg-sky-400/40 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-[32rem] w-[32rem] rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-blue-500/30 blur-3xl" />
      </div>

      {/* Navegación */}
      <div className="px-3 md:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-5">
        <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-3xl border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-[16px]" aria-label="Principal">
          <FinanzyLogo variant="horizontal" size={32} lightText />
          <div className="flex items-center gap-2">
            <Link href="/auth/login" className={`${botonVidrio} px-3 md:px-5 py-2 text-sm whitespace-nowrap`}>Iniciar sesión</Link>
            <Link href="/auth/register" className={`${botonClaro} px-3 md:px-5 py-2 text-sm whitespace-nowrap`}>Crear cuenta</Link>
          </div>
        </nav>
      </div>

      <main className="flex-1">
        {/* Portada */}
        <section className="px-4 md:px-8 pt-12 md:pt-20 pb-16 md:pb-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div>
              <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Anota lo que entra y lo que sale. Finanzy hace las cuentas.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-sky-100/80 sm:text-lg">
                Registra tus ingresos y gastos, ponles límite por categoría y avanza hacia tus metas de ahorro. Todo en un solo lugar, en español.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/auth/register" className={`${botonClaro} px-6 py-3.5 text-center text-base`}>Empieza gratis</Link>
                <Link href="/auth/login" className={`${botonVidrio} px-6 py-3.5 text-center text-base`}>Ya tengo cuenta</Link>
              </div>
              <p className="mt-4 text-sm text-sky-100/60">Gratis · funciona en el navegador y en el celular</p>
            </div>
            <AppPreview />
          </div>
        </section>

        {/* Funciones */}
        <section className="px-4 md:px-8 pb-16 md:pb-24" aria-labelledby="funciones-titulo">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div className="lg:sticky lg:top-8 lg:self-start">
              <h2 id="funciones-titulo" className="text-2xl font-bold tracking-tight md:text-3xl">Lo que puedes hacer con tus finanzas personales</h2>
              <p className="mt-3 text-sky-100/70">Sin hojas de cálculo ni fórmulas: tú anotas, Finanzy organiza.</p>
            </div>
            <ul className="divide-y divide-white/15 overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-[16px]">
              {FEATURES.map(f => (
                <li key={f.title} className="flex gap-4 p-5 md:p-6">
                  <span className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-sky-300/20 text-sky-200" aria-hidden>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={f.icon} />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-base font-semibold md:text-lg">{f.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-sky-100/70">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cómo empezar */}
        <section className="px-4 md:px-8 pb-16 md:pb-24" aria-labelledby="pasos-titulo">
          <div className="mx-auto max-w-6xl">
            <h2 id="pasos-titulo" className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">Cómo empezar</h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {PASOS.map(p => (
                <li key={p.n} className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-[16px]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-300 text-sm font-bold text-sky-950">{p.n}</span>
                  <h3 className="mt-4 text-lg font-semibold">{p.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-sky-100/70">{p.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Llamado final */}
        <section className="px-4 md:px-8 pb-16 md:pb-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur-[16px] md:flex-row md:items-center md:p-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Registra tu primer movimiento hoy</h2>
              <p className="mt-2 text-sky-100/70">Crea tu cuenta con tu correo; toma menos de un minuto.</p>
            </div>
            <Link href="/auth/register" className={`${botonClaro} flex-shrink-0 px-6 py-3.5 text-base`}>Crear mi cuenta gratis</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/15 px-6 md:px-8 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-sm text-sky-100/60">
        <p>© {new Date().getFullYear()} Finanzy · Hecho por Julian Zuñiga · <Link href="/privacidad" className="underline hover:text-white">Privacidad</Link> · <Link href="/terminos" className="underline hover:text-white">Condiciones</Link></p>
      </footer>
    </div>
  )
}
