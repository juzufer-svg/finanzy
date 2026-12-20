'use client'

/**
 * Tarjeta «Saldo total en cuentas» del Inicio (CHG-030, REQ-F-022). Suma el saldo de las cuentas no archivadas
 * (GET /api/v1/cuentas). Maneja su propio error: nunca muestra un total parcial y no tumba el resto del Inicio.
 */
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import apiClient from '@/lib/api-client'
import { mensajeErrorCuenta, normalizarCuentas, repartoCuentas, saldoTotalCuentas, textoSaldo, type Cuenta, type RepartoCuenta, type SaldoTotal } from '@/lib/cuentas'
import { useCurrencyStore } from '@/store/currency'
import ErrorState from '@/components/ErrorState'
import EmptyState from '@/components/EmptyState'

type Estado = { cargando: boolean; datos: SaldoTotal | null; activas: Cuenta[]; error: string }

/** Colores fijos por orden (CHG-031); el nombre y el saldo van siempre en la lista, el color solo acompaña. */
const PALETA = ['bg-sky-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500']
const MAX_LISTA = 5

const MENSAJE_ERROR = 'No se pudo calcular tu saldo total.'
const ENLACE = 'text-xs font-semibold text-blue-600 hover:underline flex-shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'

export default function SaldoTotalCuentas() {
  const fmt = useCurrencyStore(s => s.fmt)
  const [estado, setEstado] = useState<Estado>({ cargando: true, datos: null, activas: [], error: '' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let isActive = true
    apiClient.get('/api/v1/cuentas')
      .then(r => {
        if (!isActive) return
        const cuentas = normalizarCuentas(r.data)
        const datos = saldoTotalCuentas(cuentas)
        setEstado(datos
          ? { cargando: false, datos, activas: cuentas.filter(c => !c.archivada), error: '' }
          : { cargando: false, datos: null, activas: [], error: MENSAJE_ERROR })
      })
      .catch(err => {
        if (isActive) setEstado({ cargando: false, datos: null, activas: [], error: mensajeErrorCuenta(err, MENSAJE_ERROR) })
      })
    return () => { isActive = false }
  }, [intento])

  const reintentar = useCallback(() => {
    setEstado({ cargando: true, datos: null, activas: [], error: '' })
    setIntento(i => i + 1)
  }, [])

  if (estado.cargando) {
    return <section aria-busy="true" aria-label="Saldo total en cuentas" className="card h-28 sm:h-36 animate-pulse bg-slate-100" />
  }

  if (estado.error || !estado.datos) {
    return <ErrorState message={estado.error || MENSAJE_ERROR} onRetry={reintentar} />
  }

  const { total, cantidad, deudaTarjetas } = estado.datos

  if (cantidad === 0) {
    return (
      <section aria-labelledby="saldo-total-titulo" className="card">
        <h2 id="saldo-total-titulo" className="sr-only">Saldo total en cuentas</h2>
        <EmptyState compact title="Aún no tienes cuentas" description="Crea una para ver aquí cuánto dinero tienes en total." actionLabel="Crear una cuenta" actionHref="/dashboard/cuentas" />
      </section>
    )
  }

  const negativo = total < 0
  const reparto = repartoCuentas(estado.activas)
  // Sin reparto (saldo negativo) la lista sigue mostrándose, de mayor a menor saldo
  const filas: (RepartoCuenta | { id: string; nombre: string; saldo: number })[] = reparto
    ?? [...estado.activas]
      .map(c => ({ id: c.id, nombre: c.nombre, saldo: c.saldo ?? 0 }))
      .sort((a, b) => b.saldo - a.saldo || a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
  const visibles = filas.slice(0, MAX_LISTA)
  const ocultas = filas.length - visibles.length

  return (
    <section aria-labelledby="saldo-total-titulo" className="card overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-sky-500 to-blue-600" />
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-2 sm:mb-3">
          <h2 id="saldo-total-titulo" className="text-sm font-semibold text-slate-600">Saldo total en cuentas</h2>
          <span className="text-xs font-medium text-slate-600 bg-slate-100 rounded-full px-2.5 py-0.5 flex-shrink-0">Al día de hoy</span>
        </div>
        <p className={`text-3xl sm:text-4xl font-bold tracking-tight tabular-nums break-words ${negativo ? 'text-red-600 dark:text-red-400' : 'text-slate-900'}`}>
          {negativo ? `−${fmt(Math.abs(total))}` : fmt(total)}
          {negativo && <span className="ml-2 text-sm font-semibold">en deuda</span>}
        </p>
        <p className="text-xs text-slate-500 mt-1">en {cantidad} {cantidad === 1 ? 'cuenta' : 'cuentas'}</p>
        {reparto && (
          <div className="mt-4 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            {reparto.map((r, i) => (
              <div key={r.id} className={`${PALETA[i % PALETA.length]} h-full`} style={{ width: `${r.porcentaje}%` }} />
            ))}
          </div>
        )}
        <ul className="mt-3 space-y-1.5">
          {visibles.map((f, i) => (
            <li key={f.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 min-w-0">
                {reparto && <span className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${PALETA[i % PALETA.length]}`} aria-hidden="true" />}
                <span className="truncate text-slate-700">{f.nombre}</span>
              </span>
              <span className={`tabular-nums font-medium flex-shrink-0 ${f.saldo < 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900'}`}>{textoSaldo(f.saldo, fmt)}</span>
            </li>
          ))}
        </ul>
        {ocultas > 0 && <p className="text-xs text-slate-500 mt-1.5">y {ocultas} más</p>}
        {deudaTarjetas > 0 && (
          <p className="text-xs text-slate-500 mt-2 tabular-nums">Incluye {fmt(deudaTarjetas)} de deuda en tarjetas</p>
        )}
        <div className="mt-3 text-right">
          <Link href="/dashboard/cuentas" className={ENLACE}>Ver cuentas →</Link>
        </div>
      </div>
    </section>
  )
}
