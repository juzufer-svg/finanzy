'use client'

/**
 * Tarjeta «Ingresos y gastos por mes» (CHG-032). Barras agrupadas SVG propias (sin librerías) con los últimos
 * 6 meses. Carga GET /api/v1/transacciones/resumen/{m} por mes; si cualquiera falla muestra un error, nunca barras parciales.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react'
import apiClient from '@/lib/api-client'
import { apiErrorMessage } from '@/lib/api-error'
import { ultimosMeses, monthTitle } from '@/lib/month-stats'
import { useCurrencyStore } from '@/store/currency'
import ErrorState from '@/components/ErrorState'

interface FilaMes { mes: string; ingresos: number; gastos: number; balance: number }
type Estado = { cargando: boolean; filas: FilaMes[]; error: string }

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MENSAJE_ERROR = 'No se pudo cargar el resumen de los últimos meses.'
const ALTO = 240
const M = { top: 22, right: 76, bottom: 26, left: 54 }

// Colores de la serie (claro / oscuro) en las clases: azul #257de0 / #338ced, naranja #f47230 / #e76624.
// El texto nunca lleva el color de la serie.

function pasoRedondo(bruto: number): number {
  const base = Math.pow(10, Math.floor(Math.log10(Math.max(bruto, 1))))
  const f = bruto / base
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * base
}

function numero(v: unknown): number {
  const n = typeof v === 'string' && v.trim() === '' ? NaN : Number(v)
  if (!Number.isFinite(n)) throw new Error('Resumen inválido')
  return n
}

function etiquetaMes(mes: string): string {
  return MESES_CORTOS[Number(mes.slice(5, 7)) - 1] ?? mes
}

/** Barra con 4 px de redondeo arriba y base recta. */
function rutaBarra(x: number, yTop: number, base: number, w: number): string {
  const h = base - yTop
  if (h <= 0) return ''
  const r = Math.min(4, h, w / 2)
  return `M${x},${base}V${yTop + r}Q${x},${yTop} ${x + r},${yTop}H${x + w - r}Q${x + w},${yTop} ${x + w},${yTop + r}V${base}Z`
}

export default function IngresosGastosPorMes({ mes }: { mes: string }) {
  const fmt = useCurrencyStore(s => s.fmt)
  const convert = useCurrencyStore(s => s.convert)
  const [estado, setEstado] = useState<Estado>({ cargando: true, filas: [], error: '' })
  const [intento, setIntento] = useState(0)
  const [ancho, setAncho] = useState(480)
  const [activo, setActivo] = useState<number | null>(null)
  const contenedor = useRef<HTMLDivElement>(null)
  const hayGrafico = !estado.cargando && !estado.error

  useEffect(() => {
    let isActive = true
    const meses = ultimosMeses(mes, 6)
    Promise.all(meses.map(m => apiClient.get(`/api/v1/transacciones/resumen/${m}`)))
      .then(respuestas => {
        if (!isActive) return
        try {
          const filas = respuestas.map((r, i) => ({
            mes: meses[i],
            ingresos: numero(r.data?.ingresos),
            gastos: numero(r.data?.gastos),
            balance: numero(r.data?.balance),
          }))
          setEstado({ cargando: false, filas, error: '' })
        } catch {
          setEstado({ cargando: false, filas: [], error: MENSAJE_ERROR })
        }
      })
      .catch(err => {
        if (isActive) setEstado({ cargando: false, filas: [], error: apiErrorMessage(err, MENSAJE_ERROR) })
      })
    return () => { isActive = false }
  }, [mes, intento])

  useEffect(() => {
    const el = contenedor.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      const w = Math.round(entries[0].contentRect.width)
      if (w > 0) setAncho(w)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [hayGrafico, estado.filas.length])

  const reintentar = useCallback(() => {
    setEstado({ cargando: true, filas: [], error: '' })
    setIntento(i => i + 1)
  }, [])

  if (estado.cargando) {
    return <section aria-busy="true" aria-label="Ingresos y gastos por mes" className="card h-72 animate-pulse bg-slate-100" />
  }
  if (estado.error) return <ErrorState message={estado.error} onRetry={reintentar} />

  const { filas } = estado
  const ultimo = filas[filas.length - 1]
  const vacio = filas.every(f => f.ingresos === 0 && f.gastos === 0)

  const simbolo = fmt(0).replace(/[\d.,\s]/g, '') || '$'
  const compacto = (v: number) => {
    const c = convert(v)
    if (Math.abs(c) >= 999_500) return `${simbolo}${(c / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`
    if (Math.abs(c) >= 1e3) return `${simbolo}${Math.round(c / 1e3).toLocaleString('es-CO')} mil`
    return `${simbolo}${Math.round(c)}`
  }

  const left = ancho < 420 ? 46 : M.left
  const right = ancho < 420 ? 64 : M.right
  const maxDato = Math.max(...filas.flatMap(f => [f.ingresos, f.gastos]), 1)
  const paso = pasoRedondo(maxDato / 3)
  const maxY = Math.max(Math.ceil(maxDato / paso) * paso, paso)
  const base = ALTO - M.bottom
  const y = (v: number) => M.top + (1 - Math.max(v, 0) / maxY) * (base - M.top)
  const anchoGrupo = Math.max(ancho - left - right, 60) / filas.length
  const anchoBarra = Math.min(22, Math.max(anchoGrupo * 0.3, 6))
  const gap = 2
  const xGrupo = (i: number) => left + i * anchoGrupo + (anchoGrupo - (2 * anchoBarra + gap)) / 2
  const marcas: number[] = []
  for (let v = 0; v <= maxY + paso / 2; v += paso) marcas.push(v)

  const mover = (clientX: number) => {
    const el = contenedor.current
    if (!el) return
    const px = clientX - el.getBoundingClientRect().left - left
    const i = Math.floor(px / anchoGrupo)
    setActivo(i >= 0 && i < filas.length ? i : null)
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setActivo(a => Math.min((a ?? -1) + 1, filas.length - 1)) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setActivo(a => Math.max((a ?? filas.length) - 1, 0)) }
    else if (e.key === 'Escape') setActivo(null)
  }

  const fAct = activo !== null ? filas[activo] : null
  const centro = activo !== null ? xGrupo(activo) + anchoBarra + gap / 2 : 0
  const tooltipIzq = Math.min(Math.max(centro > ancho / 2 ? centro - 172 : centro + 16, 0), Math.max(ancho - 166, 0))
  const resumen = `Ingresos y gastos de los últimos 6 meses. ${monthTitle(ultimo.mes)}: ingresos ${fmt(ultimo.ingresos)}, gastos ${fmt(ultimo.gastos)}, balance ${fmt(ultimo.balance)}. Usa las flechas para recorrer los meses.`

  return (
    <section aria-labelledby="ingresos-gastos-titulo" className="card p-4 sm:p-5">
      <h2 id="ingresos-gastos-titulo" className="text-sm font-semibold text-slate-600">Ingresos y gastos por mes</h2>
      <p className="text-xs text-slate-500 mb-2">Últimos 6 meses</p>

      {vacio ? (
        <p className="text-sm text-slate-500 py-8 text-center">Aún no hay movimientos en estos meses.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 mb-2">
            <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-2.5 rounded-sm bg-[#257de0] dark:bg-[#338ced]" />Ingresos</span>
            <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-2.5 rounded-sm bg-[#f47230] dark:bg-[#e76624]" />Gastos</span>
          </div>

          <div
            ref={contenedor}
            className="relative w-full select-none rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{ height: ALTO }}
            tabIndex={0}
            role="img"
            aria-label={resumen}
            onPointerMove={e => mover(e.clientX)}
            onPointerLeave={() => setActivo(null)}
            onKeyDown={onKey}
            onBlur={() => setActivo(null)}
          >
            <svg width={ancho} height={ALTO} className="absolute inset-0 overflow-visible" aria-hidden>
              {marcas.map(v => (
                <g key={v}>
                  <line x1={left} x2={ancho - right + 8} y1={y(v)} y2={y(v)} className="stroke-slate-200 dark:stroke-slate-700" strokeWidth={1} />
                  <text x={left - 8} y={y(v) + 4} textAnchor="end" fontSize={11} className="fill-slate-500 dark:fill-slate-400">{compacto(v)}</text>
                </g>
              ))}
              {filas.map((f, i) => {
                const x0 = xGrupo(i)
                const esUltimo = i === filas.length - 1
                return (
                  <g key={f.mes} opacity={activo !== null && activo !== i ? 0.55 : 1}>
                    <path d={rutaBarra(x0, y(f.ingresos), base, anchoBarra)} className="fill-[#257de0] dark:fill-[#338ced]" />
                    <path d={rutaBarra(x0 + anchoBarra + gap, y(f.gastos), base, anchoBarra)} className="fill-[#f47230] dark:fill-[#e76624]" />
                    {esUltimo && (
                      <>
                        <text x={x0 + anchoBarra / 2} y={y(f.ingresos) - 5} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-slate-700 dark:fill-slate-200">{compacto(f.ingresos)}</text>
                        <text x={x0 + 2 * anchoBarra + gap + 6} y={Math.min(y(f.gastos) + 4, base - 2)} textAnchor="start" fontSize={11} fontWeight={600} className="fill-slate-700 dark:fill-slate-200">{compacto(f.gastos)}</text>
                      </>
                    )}
                    <text x={left + i * anchoGrupo + anchoGrupo / 2} y={ALTO - 8} textAnchor="middle" fontSize={11} fontWeight={esUltimo ? 700 : 400} className={esUltimo ? 'fill-slate-900 dark:fill-slate-100' : 'fill-slate-500 dark:fill-slate-400'}>{etiquetaMes(f.mes)}</text>
                  </g>
                )
              })}
            </svg>

            {fAct && (
              <div
                className="absolute top-2 z-10 pointer-events-none rounded-lg border border-slate-200 bg-[#fff] dark:bg-slate-900 dark:border-slate-700 px-3 py-2 text-xs shadow-lg w-[160px]"
                style={{ left: tooltipIzq }}
                aria-live="polite"
              >
                <p className="font-semibold text-slate-900">{monthTitle(fAct.mes)}</p>
                <p className="text-slate-700">Ingresos: <span className="font-semibold">{fmt(fAct.ingresos)}</span></p>
                <p className="text-slate-700">Gastos: <span className="font-semibold">{fmt(fAct.gastos)}</span></p>
                <p className="text-slate-500">Balance: {fmt(fAct.balance)}</p>
              </div>
            )}
          </div>

          <table className="sr-only">
            <caption>Ingresos y gastos de los últimos 6 meses</caption>
            <thead><tr><th scope="col">Mes</th><th scope="col">Ingresos</th><th scope="col">Gastos</th></tr></thead>
            <tbody>
              {filas.map(f => (
                <tr key={f.mes}><th scope="row">{monthTitle(f.mes)}</th><td>{fmt(f.ingresos)}</td><td>{fmt(f.gastos)}</td></tr>
              ))}
            </tbody>
          </table>

          <p className="text-xs text-slate-500 mt-3">
            {monthTitle(ultimo.mes)}: ingresos − gastos = <span className="font-semibold tabular-nums text-slate-700">{fmt(ultimo.balance)}</span>. Es el balance del mes, no el saldo de tus cuentas.
          </p>
        </>
      )}
    </section>
  )
}
