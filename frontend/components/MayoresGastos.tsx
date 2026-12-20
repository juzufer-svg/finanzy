'use client'

import React from 'react'
import { useCurrencyStore } from '@/store/currency'
import { mayoresGastos, type MovimientoBase } from '@/lib/month-stats'

// Mayores gastos del mes (CHG-032): hasta 5 filas con barra naranja proporcional al mayor.
// El monto va escrito en cada fila, así que la barra nunca es la única fuente del dato.

export default function MayoresGastos({ movimientos }: { movimientos: MovimientoBase[] }) {
  const fmt = useCurrencyStore(s => s.fmt)
  const filas = mayoresGastos([...movimientos], 5)
  if (filas.length === 0) return null
  const max = Math.max(...filas.map(f => Number(f.monto)), 1)

  return (
    <div className="card p-4 sm:p-5">
      <h2 className="text-sm font-bold text-slate-900">Mayores gastos del mes</h2>
      <p className="text-xs text-slate-500 mb-3">Los 5 más grandes</p>
      <ul className="space-y-3">
        {filas.map(f => (
          <li key={f.id} className="text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-slate-800">{f.descripcion?.trim() || 'Sin descripción'}</span>
              <span className="shrink-0 tabular-nums font-semibold text-slate-900 whitespace-nowrap">{fmt(Number(f.monto))}</span>
            </div>
            <span className="mt-1 block h-2 rounded-r bg-slate-100 dark:bg-slate-700" aria-hidden>
              <span className="block h-full rounded-r bg-[#f47230] dark:bg-[#e76624]" style={{ width: `${Math.max((Number(f.monto) / max) * 100, 1)}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
