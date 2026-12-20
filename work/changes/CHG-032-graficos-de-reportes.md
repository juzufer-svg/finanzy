# CHG-032 — Cuatro gráficos nuevos en Reportes

- **Estado:** pendiente-aprobación-humana
- **Fecha:** 2026-12-20 · **Solicitante:** dueño (juzufer)
- **Riesgo:** bajo · **Modo:** `rapido` (solo frontend y presentación de datos que ya existen; sin backend, SQL, contratos, autenticación ni cambios de regla). Sin clasificador. El dueño vio las maquetas D, E y F del lienzo «Finanzy · Propuestas de diseño» (https://claude.ai/artifact/6aFmYvwkUc4rppb6t84A4b).

## 1. Pedido original (literal, sin reinterpretar)
> Programa los cuatro gráficos de riesgo bajo

Los cuatro (propuestos antes por el coordinador y aceptados por el dueño): **ingresos y gastos por mes**, **proyección de fin de mes**, **gasto por día de la semana** y **mayores gastos del mes**. Quedan fuera (riesgo alto, necesitan base de datos): evolución del saldo total en el tiempo, flujo por cuenta, ingreso «aparte».

## 2. Alcance (todo en la pantalla Reportes, `frontend/app/dashboard/reports/page.tsx`)
1. **Ingresos y gastos por mes:** barras agrupadas de los últimos 6 meses terminando en el mes elegido; usa `GET /transacciones/resumen/{mes}` (CT-003, ya existe) una vez por mes. Un solo bloque de carga/error con «Reintentar»; nunca un total parcial.
2. **Proyección de fin de mes:** se añade al gráfico existente «Gasto acumulado día a día» (`SpendingChart`) una línea punteada desde hoy hasta el último día, **solo en el mes en curso y solo si hay proyección** (`projectMonthEnd`, regla de UC-008: promedio diario × días del mes, nunca menor a lo ya anotado). No cambia el cálculo.
3. **Gasto por día de la semana:** 7 barras (lun a dom) con el gasto del mes elegido; resalta el día de mayor gasto; se oculta sin gastos.
4. **Mayores gastos del mes:** los 5 gastos individuales más grandes del mes (descripción y monto) en barras ordenadas; se oculta sin gastos.
- **Colores:** ingresos azul y gastos naranja (pasan el verificador de paletas, también con daltonismo); texto con tokens de texto; recesivos la cuadrícula y ejes; etiqueta directa del valor destacado y leyenda cuando hay 2 series; vista de tabla accesible (`sr-only`) en el gráfico mensual. Temas claro y oscuro.
- **Fuera de alcance:** backend, SQL, contratos, el saldo total en el tiempo, el flujo por cuenta.

## 3. Pruebas nombradas (a crear, `frontend/tests/month-stats.test.mjs`)
`ultimosMeses devuelve n meses en orden terminando en el mes`, `gastoPorDiaSemana suma por día de la semana de lunes a domingo`, `gastoPorDiaSemana ignora ingresos`, `mayoresGastos ordena de mayor a menor y limita a n`, `mayoresGastos ignora ingresos`.
Interfaz: `npx eslint .` + `npx next build` + revisión visual del dueño.

## 4. Plan
| Tarea | Alcance (archivos exactos) | Depende de | Estado |
|---|---|---|---|
| T1 | `frontend/lib/month-stats.ts` (+`ultimosMeses`, `gastoPorDiaSemana`, `mayoresGastos`), `frontend/tests/month-stats.test.mjs` | — | hecho |
| T2 | `frontend/components/IngresosGastosPorMes.tsx` (nuevo) | T1 | hecho |
| T3 | `frontend/components/GastoPorDiaSemana.tsx`, `frontend/components/MayoresGastos.tsx` (nuevos) | T1 | hecho |
| T4 | `frontend/components/SpendingChart.tsx` (línea de proyección) | — | hecho |
| T5 | `frontend/app/dashboard/reports/page.tsx` (montaje) y spec (REQ-F-010, UC-008, trazabilidad) | T2, T3, T4 | hecho |
T2, T3 y T4 son de archivos distintos y van en paralelo.

## 5. Registro de ejecución
| Fecha | Agente | Acción | Resultado / evidencia |
|---|---|---|---|

## 6. Cierre
- Decisiones: modo rápido (sin backend ni reglas); azul/naranja validados con `validate_palette.js`; el gráfico mensual hace 6 llamadas a `resumen/{mes}` en paralelo y, si una falla, muestra error con «Reintentar» (nunca un total parcial); proyección solo en el mes en curso y sin cambiar el cálculo.
- Archivos modificados: `frontend/lib/month-stats.ts`, `frontend/tests/month-stats.test.mjs`, `frontend/components/{SpendingChart,IngresosGastosPorMes,GastoPorDiaSemana,MayoresGastos}.tsx`, `frontend/app/dashboard/reports/page.tsx`, `spec/REQUIREMENTS.md` (REQ-F-010 CA-6 a CA-9), `spec/USE-CASES/UC-008-…`, `spec/TRACEABILITY.md`, `work/ESTADO.md`.
- Pruebas ejecutadas y resultado: `npm test` 135/135 (5 nuevas), `npx eslint .` 0 problemas, `npx next build` compila (comprobado por el coordinador tras T5).
- Pendientes: revisión visual del dueño (claro y oscuro; ningún agente vio los gráficos renderizados); push a `main` solo con su aprobación explícita (lleva también el cierre de CHG-031, 1ef704d).
- **Aprobación humana final:** {{persona, fecha}}
