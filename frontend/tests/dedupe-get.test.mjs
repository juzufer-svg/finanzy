// Pruebas de la reutilización de GET repetidos (mejora de rendimiento del Inicio). Se ejecutan con `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { conDeduplicacion, claveDeduplicable } from '../lib/dedupe-get.ts'

const respuesta = (data) => ({ data, status: 200 })

test('dos GET idénticos simultáneos hacen una sola llamada y reciben copias independientes', async () => {
  let llamadas = 0
  const ejecutar = conDeduplicacion(async () => { llamadas++; await new Promise(r => setTimeout(r, 10)); return respuesta([{ id: 1 }]) })
  const cfg = { method: 'get', url: '/api/v1/categorias' }
  const [a, b] = await Promise.all([ejecutar(cfg), ejecutar({ ...cfg })])
  assert.equal(llamadas, 1)
  assert.deepEqual(a.data, b.data)
  assert.notEqual(a.data, b.data)
  a.data.push({ id: 2 })
  assert.equal(b.data.length, 1)
})

test('una repetición secuencial dentro del tiempo reutiliza la respuesta; vencido el tiempo vuelve al servidor', async () => {
  let llamadas = 0
  let reloj = 1000
  const ejecutar = conDeduplicacion(async () => { llamadas++; return respuesta(llamadas) }, { ttlMs: 4000, ahora: () => reloj })
  const cfg = { method: 'get', url: '/api/v1/metas' }
  assert.equal((await ejecutar(cfg)).data, 1)
  reloj += 1000
  assert.equal((await ejecutar(cfg)).data, 1)
  assert.equal(llamadas, 1)
  reloj += 4000
  assert.equal((await ejecutar(cfg)).data, 2)
  assert.equal(llamadas, 2)
})

test('cualquier POST/PUT/DELETE borra lo guardado (no se ven datos viejos tras un cambio ni entre sesiones)', async () => {
  let llamadas = 0
  const ejecutar = conDeduplicacion(async (c) => { llamadas++; return respuesta(c.url + llamadas) })
  const get = { method: 'get', url: '/api/v1/transacciones' }
  await ejecutar(get)
  await ejecutar({ method: 'post', url: '/api/v1/transacciones' })
  assert.equal((await ejecutar(get)).data, '/api/v1/transacciones3')
  await ejecutar({ method: 'post', url: '/api/v1/auth/logout' })
  assert.equal((await ejecutar(get)).data, '/api/v1/transacciones5')
})

test('una respuesta que llega después de un cambio no se guarda', async () => {
  let llamadas = 0
  const ejecutar = conDeduplicacion(async () => { llamadas++; const n = llamadas; await new Promise(r => setTimeout(r, 15)); return respuesta(n) })
  const get = { method: 'get', url: '/api/v1/metas' }
  const lenta = ejecutar(get)            // empieza antes del cambio
  await ejecutar({ method: 'post', url: '/api/v1/metas' })
  await lenta
  const r = await ejecutar(get)          // debe ir de nuevo al servidor
  assert.equal(r.data, 3)
})

test('URL o parámetros distintos no se mezclan', async () => {
  let llamadas = 0
  const ejecutar = conDeduplicacion(async () => { llamadas++; await new Promise(r => setTimeout(r, 5)); return respuesta(llamadas) })
  await Promise.all([
    ejecutar({ method: 'get', url: '/api/v1/transacciones', params: { mes: '2026-12' } }),
    ejecutar({ method: 'get', url: '/api/v1/transacciones', params: { mes: '2026-11' } }),
    ejecutar({ method: 'get', url: '/api/v1/transacciones?mes=2026-12' }),
  ])
  assert.equal(llamadas, 3)
})

test('POST, PUT y DELETE nunca se deduplican; tampoco descargas ni peticiones cancelables', async () => {
  let llamadas = 0
  const ejecutar = conDeduplicacion(async () => { llamadas++; await new Promise(r => setTimeout(r, 5)); return respuesta(1) })
  await Promise.all([
    ejecutar({ method: 'post', url: '/api/v1/transacciones' }), ejecutar({ method: 'post', url: '/api/v1/transacciones' }),
    ejecutar({ method: 'delete', url: '/api/v1/transacciones/1' }), ejecutar({ method: 'delete', url: '/api/v1/transacciones/1' }),
    ejecutar({ method: 'get', url: '/x', responseType: 'blob' }), ejecutar({ method: 'get', url: '/x', responseType: 'blob' }),
    ejecutar({ method: 'get', url: '/y', signal: {} }), ejecutar({ method: 'get', url: '/y', signal: {} }),
  ])
  assert.equal(llamadas, 8)
  assert.equal(claveDeduplicable({ method: 'put', url: '/z' }), null)
})

test('un error se propaga a todos los que esperaban y no queda guardado', async () => {
  let llamadas = 0
  const ejecutar = conDeduplicacion(async () => { llamadas++; await new Promise(r => setTimeout(r, 5)); if (llamadas === 1) throw new Error('503'); return respuesta('ok') })
  const cfg = { method: 'get', url: '/api/v1/cuentas' }
  const resultados = await Promise.allSettled([ejecutar(cfg), ejecutar(cfg)])
  assert.deepEqual(resultados.map(r => r.status), ['rejected', 'rejected'])
  const r = await ejecutar(cfg)
  assert.equal(r.data, 'ok')
  assert.equal(llamadas, 2)
})
