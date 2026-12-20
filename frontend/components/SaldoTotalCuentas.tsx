'use client'

/**
 * Tarjeta «Saldo total en cuentas» del Inicio (CHG-030, REQ-F-022). Suma el saldo de las cuentas no archivadas
 * (GET /api/v1/cuentas). Maneja su propio error: nunca muestra un total parcial y no tumba el resto del Inicio.
 */
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import apiClient from '@/lib/api-client'
import { mensajeErrorCuenta, normalizarCuentas, saldoTotalCuentas, type SaldoTotal } from '@/lib/cuentas'
import { useCurrencyStore } from '@/store/currency'
import ErrorState from '@/components/ErrorState'
import EmptyState from '@/components/EmptyState'

type Estado = { cargando: boolean; datos: SaldoTotal | null; error: string }

const MENSAJE_ERROR = 'No se pudo calcular tu saldo total.'
const ENLACE = 'text-xs font-semibold text-blue-600 hover:underline flex-shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'

export default function SaldoTotalCuentas() {
  const fmt = useCurrencyStore(s => s.fmt)
  const [estado, setEstado] = useState<Estado>({ cargando: true, datos: null, error: '' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let isActive = true
    apiClient.get('/api/v1/cuentas')
      .then(r => {
        if (!isActive) return
        const datos = saldoTotalCuentas(normalizarCuentas(r.data))
        setEstado(datos ? { cargando: false, datos, error: '' } : { cargando: false, datos: null, error: MENSAJE_ERROR })
      })
      .catch(err => {
        if (isActive) setEstado({ cargando: false, datos: null, error: mensajeErrorCuenta(err, MENSAJE_ERROR) })
      })
    return () => { isActive = false }
  }, [intento])

  const reintentar = useCallback(() => {
    setEstado({ cargando: true, datos: null, error: '' })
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

  return (
    <section aria-labelledby="saldo-total-titulo" className="card overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-sky-500 to-blue-600" />
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-2 sm:mb-3">
          <h2 id="saldo-total-titulo" className="text-sm font-semibold text-slate-600">Saldo total en cuentas</h2>
          <Link href="/dashboard/cuentas" className={ENLACE}>Ver cuentas</Link>
        </div>
        <p className={`text-2xl sm:text-3xl font-bold tracking-tight tabular-nums break-words ${negativo ? 'text-red-600' : 'text-slate-900'}`}>
          {negativo ? `−${fmt(Math.abs(total))}` : fmt(total)}
          {negativo && <span className="ml-2 text-sm font-semibold">en deuda</span>}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Al día de hoy · en {cantidad} {cantidad === 1 ? 'cuenta' : 'cuentas'}
        </p>
        {deudaTarjetas > 0 && (
          <p className="text-xs text-slate-500 mt-1 tabular-nums">Incluye {fmt(deudaTarjetas)} de deuda en tarjetas</p>
        )}
      </div>
    </section>
  )
}
