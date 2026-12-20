'use client'

import React from 'react'
import { useCurrencyStore } from '@/store/currency'
import { gastoPorDiaSemana, type MovimientoBase } from '@/lib/month-stats'

// Gasto por día de la semana (CHG-032). SVG propio, sin librerías ni llamadas de red.
// Naranja de marca (#f47230 claro, #e76624 oscuro); la barra mayor a opacidad completa y con su valor.

const CORTOS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']
const LARGOS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

const ANCHO = 320
const ALTO = 170
const TOP = 24
const BASE = ALTO - 22
const RADIO = 4

export default function GastoPorDiaSemana({ movimientos }: { movimientos: MovimientoBase[] }) {
  const fmt = useCurrencyStore(s => s.fmt)
  const totales = gastoPorDiaSemana(movimientos)
  const max = Math.max(...totales)
  if (!(max > 0)) return null

  const iMax = totales.indexOf(max)
  const paso = ANCHO / 7
  const anchoBarra = paso * 0.62
  const aria = `Gasto por día de la semana. ${totales.map((t, i) => `${LARGOS[i]}: ${fmt(t)}`).join(', ')}. Mayor gasto: ${LARGOS[iMax]}.`

  return (
    <div className="card p-4 sm:p-5">
      <h2 className="text-sm font-bold text-slate-900">Gasto por día de la semana</h2>
      <p className="text-xs text-slate-500 mb-3">Suma de lo gastado cada día</p>

      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="w-full h-auto" role="img" aria-label={aria}>
        <line x1={0} x2={ANCHO} y1={BASE} y2={BASE} strokeWidth={1} className="stroke-slate-200 dark:stroke-slate-700" />
        {totales.map((t, i) => {
          const alto = t > 0 ? Math.max((t / max) * (BASE - TOP), 2) : 0
          const x = i * paso + (paso - anchoBarra) / 2
          const y = BASE - alto
          const r = Math.min(RADIO, alto, anchoBarra / 2)
          // Extremo superior redondeado, base recta
          const d = `M${x},${BASE}V${y + r}Q${x},${y} ${x + r},${y}H${x + anchoBarra - r}Q${x + anchoBarra},${y} ${x + anchoBarra},${y + r}V${BASE}Z`
          const principal = i === iMax
          return (
            <g key={i} aria-hidden>
              {alto > 0 && <path d={d} className="fill-[#f47230] dark:fill-[#e76624]" opacity={principal ? 1 : 0.4} />}
              {principal && (
                <text x={x + anchoBarra / 2} y={y - 6} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-slate-900 dark:fill-slate-100">{fmt(t)}</text>
              )}
              <text x={x + anchoBarra / 2} y={ALTO - 6} textAnchor="middle" fontSize={11} className="fill-slate-500 dark:fill-slate-400">{CORTOS[i]}</text>
            </g>
          )
        })}
      </svg>

      <p className="text-sm text-slate-700 mt-2">Tu día de mayor gasto este mes fue el {LARGOS[iMax]}.</p>

      <table className="sr-only">
        <caption>Gasto por día de la semana</caption>
        <thead><tr><th scope="col">Día</th><th scope="col">Gasto</th></tr></thead>
        <tbody>
          {totales.map((t, i) => (
            <tr key={i}><th scope="row">{LARGOS[i]}</th><td>{fmt(t)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
