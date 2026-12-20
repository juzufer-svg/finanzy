import React, { useCallback, useEffect, useState } from 'react'
import apiClient from '@/lib/api-client'
import { apiErrorMessage } from '@/components/DialogProvider'
import ErrorState from '@/components/ErrorState'
import { useCurrencyStore } from '@/store/currency'
import { comparablePrevious, monthOf, pctChange, porcentajeGastado, shiftMonth, sumByTipo, upToToday, type MovimientoBase } from '@/lib/month-stats'

interface SummaryCardProps {
  title: string
  value: number
  type: 'ingreso' | 'gasto' | 'balance'
  /** Valor del mes anterior (CHG-006); `null` si no se pudo cargar. */
  previous: number | null
  previousLabel: string
  /** Valor que se compara: en el mes en curso, sin lo anotado con fecha posterior a hoy. */
  current: number
}

/** "▲ 12 % más que octubre": flecha + palabras, el color solo acompaña. */
function Comparison({ type, current: value, previous, previousLabel }: Omit<SummaryCardProps, 'title' | 'value'>) {
  const fmt = useCurrencyStore(s => s.fmt)
  if (previous === null) return <>Período actual</>
  if (type === 'balance') {
    const diff = value - previous
    if (Math.round(diff) === 0) return <>Igual que {previousLabel}</>
    return <span className={diff > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
      {diff > 0 ? '▲' : '▼'} {fmt(Math.abs(diff))} {diff > 0 ? 'más' : 'menos'} que {previousLabel}
    </span>
  }
  const change = pctChange(value, previous)
  if (change === null) return <>Sin datos de {previousLabel} para comparar</>
  if (Math.round(change) === 0) return <>Igual que {previousLabel}</>
  const up = change > 0
  const bad = type === 'gasto' ? up : !up
  return <span className={bad ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}>
    {up ? '▲' : '▼'} {Math.round(Math.abs(change)).toLocaleString('es-CO')} % {up ? 'más' : 'menos'} que {previousLabel}
  </span>
}

function SummaryColumn({ title, value, type, previous, previousLabel, current }: SummaryCardProps) {
  const fmt = useCurrencyStore(s => s.fmt)
  const color = type === 'balance' && value < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900'
  return (
    <div className="min-w-0">
      <p className="text-sm font-semibold text-slate-600">{title}</p>
      <p className={`mt-1 text-xl sm:text-2xl font-bold tracking-tight tabular-nums break-words ${color}`}>{fmt(value)}</p>
      <p className="text-xs text-slate-500 mt-1"><Comparison type={type} current={current} previous={previous} previousLabel={previousLabel} /></p>
    </div>
  )
}

export default function DashboardSummary({ mes }: { mes: string }) {
  const [summary, setSummary] = useState({ ingresos: 0, gastos: 0, balance: 0 })
  // Lo que se compara con el mes anterior: en el mes en curso, sin lo anotado con fecha posterior a hoy
  const [comparable, setComparable] = useState({ ingresos: 0, gastos: 0, balance: 0 })
  const [previous, setPrevious] = useState<{ ingresos: number; gastos: number; balance: number } | null>(null)
  const previousMonth = shiftMonth(mes, -1)
  const today = new Date()
  // En el mes en curso se compara con el mes anterior hasta el mismo día
  const previousLabel = new Date(Number(previousMonth.slice(0, 4)), Number(previousMonth.slice(5, 7)) - 1, 1)
    .toLocaleDateString('es-ES', { month: 'long' }) + (mes === monthOf(today) ? ` al día ${today.getDate()}` : '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Devuelve una función de cancelación: si cambia el mes antes de que llegue
  // la respuesta anterior, esa respuesta se ignora.
  const fetchSummary = useCallback(() => {
    let active = true
    // El mes anterior es solo para comparar: si falla, la tarjeta dice "Período actual".
    const anterior = apiClient.get<MovimientoBase[]>(`/api/v1/transacciones?mes=${shiftMonth(mes, -1)}`)
      .then(r => {
        const items = comparablePrevious(r.data, mes, new Date())
        const ingresos = sumByTipo(items, 'ingreso')
        const gastos = sumByTipo(items, 'gasto')
        return { ingresos, gastos, balance: ingresos - gastos }
      })
      .catch(() => null)
    const totales = (items: MovimientoBase[]) => {
      const ingresos = sumByTipo(items, 'ingreso')
      const gastos = sumByTipo(items, 'gasto')
      return { ingresos, gastos, balance: ingresos - gastos }
    }
    Promise.all([apiClient.get<MovimientoBase[]>(`/api/v1/transacciones?mes=${mes}`), anterior])
      .then(([response, prev]) => {
        if (!active) return
        setSummary(totales(response.data))
        setComparable(totales(upToToday(response.data, mes, new Date())))
        setPrevious(prev)
        setError('')
      })
      .catch(err => {
        if (active) setError(apiErrorMessage(err, 'No se pudo cargar el resumen del mes.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [mes])

  useEffect(() => fetchSummary(), [fetchSummary])

  if (loading) {
    return (
      <div className="card h-40 sm:h-44 animate-pulse bg-slate-100" />
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => { setLoading(true); fetchSummary() }} />
  }

  const pct = porcentajeGastado(summary.ingresos, summary.gastos)

  return (
    <section aria-labelledby="este-mes-titulo" className="card overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600" />
      <div className="p-4 sm:p-5">
        <h2 id="este-mes-titulo" className="text-sm font-semibold text-slate-600 mb-3">Este mes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SummaryColumn title="Ingresos" value={summary.ingresos} type="ingreso" previous={previous?.ingresos ?? null} previousLabel={previousLabel} current={comparable.ingresos} />
          <SummaryColumn title="Gastos" value={summary.gastos} type="gasto" previous={previous?.gastos ?? null} previousLabel={previousLabel} current={comparable.gastos} />
          <SummaryColumn title="Balance" value={summary.balance} type="balance" previous={previous?.balance ?? null} previousLabel={previousLabel} current={comparable.balance} />
        </div>
        {pct !== null && (
          <div className="mt-4">
            <div
              role="progressbar"
              aria-label="Porcentaje de lo ingresado este mes que se gastó"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
            >
              <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-slate-600 mt-1.5">Gastaste el {pct} % de lo que ingresó este mes</p>
          </div>
        )}
        <p className="text-xs text-slate-500 mt-3">El balance del mes es ingresos menos gastos. No es el dinero que tienes en las cuentas: ese es el saldo de arriba.</p>
      </div>
    </section>
  )
}
