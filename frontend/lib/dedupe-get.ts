/**
 * Evita peticiones GET repetidas del mismo dato (p. ej. el Inicio y una de sus tarjetas piden `/transacciones?mes=…`
 * una tras otra): las llamadas idénticas simultáneas comparten una sola petición y la respuesta se reutiliza
 * unos segundos (`ttlMs`). Cualquier POST/PUT/PATCH/DELETE (también login y logout) borra todo lo guardado, y una
 * respuesta que llega después de un cambio no se guarda. Los errores nunca se guardan. Las descargas (blob) y las
 * peticiones cancelables no pasan por aquí. Cada quien recibe su propia copia de los datos.
 * Sin dependencias de React ni del navegador, para poder probarla con `npm test`.
 */

interface ConfigMinima {
  method?: string
  url?: string
  baseURL?: string
  params?: unknown
  responseType?: string
  signal?: unknown
}

interface RespuestaMinima {
  data: unknown
}

/** Segundos que se reutiliza una respuesta: lo justo para cubrir la carga de una pantalla. */
export const TTL_POR_DEFECTO_MS = 4000

/** Clave de una petición reutilizable, o `null` si no debe reutilizarse. */
export function claveDeduplicable(config: ConfigMinima): string | null {
  if ((config.method ?? 'get').toLowerCase() !== 'get') return null
  if (!config.url) return null
  if (config.responseType && config.responseType !== 'json') return null
  if (config.signal) return null
  let params = ''
  if (config.params !== undefined) {
    try { params = JSON.stringify(config.params) } catch { return null }
  }
  return `${config.baseURL ?? ''}${config.url}|${params}`
}

export interface OpcionesDeduplicacion {
  ttlMs?: number
  /** Reloj inyectable para las pruebas. */
  ahora?: () => number
}

export type EjecutorConCache<C, R> = ((config: C) => Promise<R>) & { limpiar: () => void }

/** Envuelve `ejecutar` con la reutilización de GET descrita arriba. */
export function conDeduplicacion<C extends ConfigMinima, R extends RespuestaMinima>(
  ejecutar: (config: C) => Promise<R>,
  { ttlMs = TTL_POR_DEFECTO_MS, ahora = Date.now }: OpcionesDeduplicacion = {},
): EjecutorConCache<C, R> {
  const enVuelo = new Map<string, Promise<R>>()
  const guardadas = new Map<string, { vence: number; respuesta: R }>()
  let generacion = 0

  const copia = (r: R): R => ({ ...r, data: structuredClone(r.data) })
  const limpiar = () => { generacion++; enVuelo.clear(); guardadas.clear() }

  const envuelto = (config: C): Promise<R> => {
    const clave = claveDeduplicable(config)
    if (clave === null) {
      // Un cambio de datos (o login/logout) invalida todo, al empezar y al terminar
      if ((config.method ?? 'get').toLowerCase() !== 'get') {
        limpiar()
        const p = ejecutar(config)
        p.then(limpiar, limpiar)
        return p
      }
      return ejecutar(config)
    }
    const g = guardadas.get(clave)
    if (g && g.vence > ahora()) return Promise.resolve(copia(g.respuesta))
    const existente = enVuelo.get(clave)
    if (existente) return existente.then(copia)
    const generacionInicial = generacion
    const nueva = ejecutar(config)
    enVuelo.set(clave, nueva)
    nueva.then(
      r => {
        if (generacion === generacionInicial) {
          enVuelo.delete(clave)
          guardadas.set(clave, { vence: ahora() + ttlMs, respuesta: copia(r) })
        }
      },
      () => { if (generacion === generacionInicial) enVuelo.delete(clave) },
    )
    return nueva
  }
  return Object.assign(envuelto, { limpiar })
}
