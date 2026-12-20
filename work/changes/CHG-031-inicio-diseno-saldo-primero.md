# CHG-031 — Rediseño del Inicio: «Saldo primero» (opción A)

- **Estado:** cerrado (aprobado y desplegado el 2026-12-20)
- **Fecha:** 2026-12-20 · **Solicitante:** dueño (juzufer)
- **Riesgo:** bajo · **Modo:** `rapido` (estilos y presentación en pantalla; sin lógica de negocio, datos, dinero ni seguridad; sin backend, SQL ni contratos). Sin clasificador (tabla de `docs/PROTOCOLO-AGENTES.md`).

## 1. Pedido original (literal, sin reinterpretar)
> Mejor trabajemos mejor en el diseño en la forma en que se presentan los datos en el inicio qué propuesta me tienes o preview … Si elijo la opción A

Contexto: el dueño vio tres maquetas (lienzo «Finanzy · Propuestas de diseño del Inicio», https://claude.ai/artifact/6aFmYvwkUc4rppb6t84A4b) y eligió la **A · Saldo primero**. Maqueta de referencia: `/tmp/claude-0/s/738525144933/scratchpad/inicio/project/Main.dc.html`.

## 2. Alcance (solo presentación; no cambia ningún cálculo ni regla)
- **Tarjeta «Saldo total en cuentas» (REQ-F-022):** número grande; etiqueta «Al día de hoy»; barra segmentada con el reparto entre cuentas (solo si todos los saldos son ≥ 0 y el total > 0; cada segmento con su nombre en la lista, no solo color); lista de cuentas (punto de color, nombre, saldo); línea de deuda en tarjetas si existe; enlace «Ver cuentas». Los estados de carga, vacío y error no cambian.
- **Resumen del mes (REQ-F-005):** las tres tarjetas (Ingresos, Gastos, Balance) pasan a **una sola tarjeta «Este mes»** con tres columnas, **conservando la comparación con el mes anterior** de cada una (CHG-006); se añade la barra «Gastaste el X % de lo que ingresó este mes» (si hay ingresos) y la nota «El balance del mes es ingresos menos gastos. No es el dinero que tienes en las cuentas: ese es el saldo de arriba.»
- **Fuera de alcance:** el cálculo del Balance, el resto del Inicio (presupuestos, gasto por categoría, metas, recientes), temas claro/oscuro (se mantienen), backend, SQL.

## 3. Pruebas nombradas (a crear)
`frontend/tests/cuentas.test.mjs`: `repartoCuentas ordena por saldo y suma 100 %`, `repartoCuentas devuelve null con saldo negativo o total cero`, `repartoCuentas ignora archivadas`.
`frontend/tests/month-stats.test.mjs`: `porcentajeGastado calcula gastos sobre ingresos`, `porcentajeGastado sin ingresos devuelve null`, `porcentajeGastado no pasa de 100`.
Interfaz: `npx eslint .` + `npx next build` + revisión visual del dueño.

## 4. Plan
| Tarea | Alcance (archivos exactos) | Estado |
|---|---|---|
| T1 | `frontend/lib/cuentas.ts` (+`repartoCuentas`), `frontend/lib/month-stats.ts` (+`porcentajeGastado`), sus pruebas | hecha (faab905) |
| T2 | `frontend/components/SaldoTotalCuentas.tsx`, `frontend/components/DashboardSummary.tsx` | hecha (c11d48d) |

## 5. Registro de ejecución
| Fecha | Agente | Acción | Resultado / evidencia |
|---|---|---|---|
| 2026-12-20 | generador (sonnet) | T1 y T2 | `npm test` 130/130, eslint 0, `next build` ok; confianza 85 % |
| 2026-12-20 | coordinador | Suite una vez (modo rápido) | `npm test` 130 pasan/0 fallan; `npx eslint .` 0 problemas; `npx next build` compila; diff solo en 6 archivos de frontend; `DashboardSummary`: cálculos y `Comparison` intactos (solo cambia la presentación); sin backend ni SQL |
| 2026-12-20 | coordinador | Recepción; modo `rapido` | Presentación sin lógica de negocio; se conserva la comparación mensual para no quitar comportamiento (REQ-F-005 / CHG-006) |

## 6. Cierre
- Decisiones: se conserva la comparación con el mes anterior dentro de «Este mes»; la barra de reparto solo se dibuja con todos los saldos ≥ 0; el relleno del % gastado pasa a rojo al llegar a 100 %.
- Archivos modificados: `frontend/lib/cuentas.ts`, `frontend/lib/month-stats.ts`, `frontend/tests/cuentas.test.mjs`, `frontend/tests/month-stats.test.mjs`, `frontend/components/SaldoTotalCuentas.tsx`, `frontend/components/DashboardSummary.tsx`, `spec/REQUIREMENTS.md`, `spec/TRACEABILITY.md`, `spec/USE-CASES/UC-008-…`, esta ficha.
- Pruebas ejecutadas y resultado: `npm test` 130/130, `npx eslint .` 0, `npx next build` ok.
- Pendientes: revisión visual del dueño en claro y oscuro (no hay pruebas de render); aprobación y push a `main` (solo frontend, sin SQL ni variables).
- **Aprobación humana final:** dueño (juzufer), 2026-12-20; push a `main` (9b9a555), Vercel `dpl_ApzRYGsNf6bsvNatsK1w533KJDxF` en READY.
