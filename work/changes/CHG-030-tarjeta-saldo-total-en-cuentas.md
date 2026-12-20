# CHG-030 — Tarjeta «Saldo total en cuentas» en el Inicio

- **Estado:** cerrado (aprobado por el dueño y desplegado el 2026-12-20)
- **Fecha:** 2026-12-20 · **Solicitante:** dueño (juzufer)
- **Riesgo:** medio según el coordinador · alto según el clasificador → **modo `estandar` decidido por el dueño** (2026-12-20); el validador ejecuta y mide; el revisor solo si el validador marca algo dudoso o el dueño lo pide

## 1. Pedido original (literal, sin reinterpretar)
> Tarjeta "Saldo total en cuentas" en el Inicio (dashboard): suma de los saldos de las cuentas de dinero no archivadas (GET /cuentas), para compararlo con el saldo total del banco. El "Balance" mensual (ingresos − gastos) se queda igual.

**Origen:** el dueño comparó Finanzy con Davivienda. Las cuentas de dinero cuadran con el banco (Nómina = saldo disponible; Prima + Bolsillo Juli = bolsillos), pero el «Balance» del Inicio (ingresos − gastos del mes, REQ-F-005) se leyó como saldo y no coincide. El Inicio hoy no muestra el dinero total.

## 2. Clasificación
Clasificador (haiku, 2026-12-20): tipo nueva-funcionalidad · módulo `fe/app/dashboard/page.tsx`, `fe/lib/cuentas.ts`, `fe/lib/use-cuentas.ts` (sin backend ni SQL) · REQ nuevo REQ-F-022 (propuesto), relacionados REQ-F-020, REQ-F-005 (no cambia), REQ-F-011; UC-008 se amplía · requiere cambio de spec: sí · **riesgo alto** (suma montos de dinero y hay una regla abierta: tarjetas de crédito con saldo negativo, INV-048) · **modo recomendado `completo`, mínimo aceptable `estandar`**, no `rapido` · CT-012 verificado: `GET /cuentas` ya trae `saldo` y solo las no archivadas por defecto; no cambia · **confianza 80 % (< 85 %: se escala al dueño)**.
Coordinador: había propuesto `estandar` (solo lectura de un endpoint existente; el saldo lo calcula el servidor). Desacuerdo solo en el modo; se aplica el más estricto hasta que el dueño elija.

## 3. Análisis
- **Alcance:** una tarjeta nueva en el Inicio con la suma de `saldo` de `GET /cuentas` (por defecto solo no archivadas), con enlace a `/dashboard/cuentas`. Solo lectura de un endpoint que ya existe.
- **Fuera de alcance:** cambiar el «Balance» mensual (`DashboardSummary`, REQ-F-005); backend, SQL y contratos (CT-012 no cambia); transferencias; conversión de reglas de saldo.
- **Actores y permisos:** el usuario con sesión; ve solo sus cuentas (INV-001 ya lo garantiza el backend).
- **Reglas y restricciones:**
  - El saldo viene del servidor en COP (INV-047, «saldo actual»); el frontend solo suma y formatea con `fmt` (REQ-F-011). No se recalcula el saldo en el cliente.
  - La tarjeta no depende del mes elegido en `PeriodPicker` (es el saldo de hoy); debe decirlo en texto («Al día de hoy»).
  - Un `saldo` `null` (respuesta inválida) no se suma como 0 sin avisar (ver pregunta 2).
  - Accesibilidad y diseño: clases de `globals.css`, `role="alert"`/`<ErrorState onRetry>` en fallos, guardia `isActive`, sin `setState` síncrono en efectos (CLAUDE.md).
- **Dependencias y riesgos:** reutiliza `frontend/lib/cuentas.ts` (`normalizarCuentas`, `separarCuentas`) y el patrón de carga de `lib/use-cuentas.ts` (que hoy pide `incluir_archivadas=true`; aquí hace falta la lista por defecto). Riesgo principal: que el número se lea como otra cosa; se mitiga con rótulo claro. Una cuenta fallida no debe tumbar el resto del Inicio.

## 4. Preguntas abiertas
| # | Pregunta | Impacto | Propuesta del coordinador (por defecto) | Respuesta | Quién |
|---|---|---|---|---|---|
| 1 | **Tarjetas de crédito:** su saldo puede ser negativo (deuda, INV-048). ¿El total las incluye (resta la deuda) o solo suma el dinero disponible? Es una regla de negocio, no la decido yo. | Alto (cambia el número) | Total = suma de **todas** las no archivadas (neto, incluye deuda) y, si hay tarjetas con deuda, una línea «incluye $X de deuda en tarjetas». El dueño hoy no tiene tarjetas | Por defecto: suma todas las no archivadas (neto) + línea «incluye $X de deuda en tarjetas» | dueño, 2026-12-20 |
| 2 | Si algún `saldo` llega inválido (`null`): ¿se oculta la tarjeta con aviso o se suma como 0? | Medio | No mostrar un total falso: mostrar «No se pudo calcular» con «Reintentar» | Por defecto: «No se pudo calcular», sin sumar como 0 | dueño, 2026-12-20 |
| 3 | Con **0 cuentas** de dinero: ¿se oculta la tarjeta o invita a crear la primera? | Bajo | Invitación a crear una cuenta (enlace a `/dashboard/cuentas`), como las demás tarjetas vacías | Por defecto: invitación a crear la primera cuenta | dueño, 2026-12-20 |
| 4 | Posición: ¿antes de Ingresos/Gastos/Balance (arriba) o después, como fila propia? | Bajo | Fila propia **encima** de las tarjetas de ingresos/gastos/balance, para que se distinga del balance mensual | Por defecto: fila propia encima de ingresos/gastos/balance | dueño, 2026-12-20 |
| 5 | **Modo:** el clasificador recomienda `completo` (revisor independiente en Opus además del validador) y yo propuse `estandar`. ¿Cuál quieres? | Costo y tiempo del proceso | `estandar`: no hay backend, SQL ni contrato nuevo y el saldo lo calcula el servidor. Si prefieres máxima cautela con cifras de dinero, `completo` | `estandar` (decidido por el dueño) | dueño, 2026-12-20 |

## 5. Spec afectada
- **REQ:** nuevo **REQ-F-022** (propuesto; criterios abajo). Relacionados: REQ-F-020 (cuentas), REQ-F-005 (Balance mensual, no cambia), REQ-F-011 (moneda).
- **UC:** se amplía UC-008 (flujo 2: «muestra también el saldo total en cuentas»); no se crea UC nuevo.
- **Invariantes:** ninguna nueva. Aplican INV-001, INV-046/047 (el saldo es el del servidor), INV-048 (el saldo de tarjeta puede ser negativo: no se «corrige»).
- **Contratos:** ninguno (CT-012 `GET /cuentas` sin cambios). **ADR:** ninguno. **BDD:** ninguno.
- **Criterios de aceptación propuestos (REQ-F-022):**
  - CA-1: el Inicio muestra «Saldo total en cuentas» = suma de `saldo` de las cuentas de dinero **no archivadas**, formateada en la moneda elegida, con el texto «Al día de hoy» y sin depender del mes elegido.
  - CA-2: el «Balance» mensual y las tarjetas de ingresos/gastos no cambian.
  - CA-3: tarjetas de crédito según la respuesta a la pregunta 1; un saldo negativo se muestra con signo y palabra, no solo color.
  - CA-4: sin cuentas → invitación a crear una; con fallo de carga → mensaje con «Reintentar» (el resto del Inicio sigue funcionando); nunca un total parcial sin avisar.
  - CA-5: el total puede abrir `/dashboard/cuentas` (detalle por cuenta).
- **Pruebas nombradas (a crear):** `frontend/tests/cuentas.test.mjs`: `saldoTotalCuentas suma solo las no archivadas`, `saldoTotalCuentas incluye saldo negativo de tarjeta de crédito`, `saldoTotalCuentas devuelve null si algún saldo es inválido`, `saldoTotalCuentas con lista vacía es 0 y sin cuentas`, `saldoTotalCuentas no pierde precisión con 2 decimales`. La tarjeta React se verifica con `npx eslint .` + `npx next build` + revisión visual (el repo no tiene pruebas de componentes).
- **Aprobación de la spec:** dueño, 2026-12-20 (respuestas por defecto a las preguntas 1 a 4; modo `estandar`).

## 6. Plan de tareas (se detalla al aprobar la ficha)
| Tarea | Alcance (archivos exactos) | Depende de | Estado | Ciclos |
|---|---|---|---|---|
| T1 | `frontend/lib/cuentas.ts` (+ `saldoTotalCuentas`) y `frontend/tests/cuentas.test.mjs` | ficha aprobada | hecha (08606be) | 0 |
| T2 | `frontend/components/SaldoTotalCuentas.tsx` (nuevo) y su montaje en `frontend/app/dashboard/page.tsx` | T1 | hecha (a9d3ea1) | 0 |
| T3 | Spec y trazabilidad: `spec/REQUIREMENTS.md` (REQ-F-022), `spec/USE-CASES/UC-008…`, `spec/TRACEABILITY.md`, `work/ESTADO.md` | T1, T2 | hecha (87c0e26 y cierre) | 0 |

## 7. Registro de ejecución
| Fecha | Agente | Acción | Resultado / evidencia |
|---|---|---|---|
| 2026-12-20 | clasificador (haiku) | Clasificó: riesgo alto, modo `completo` (mínimo `estandar`), confianza 80 % | Por debajo del umbral de 85 %: escalado al dueño (§4 pregunta 5) |
| 2026-12-20 | generador (sonnet) | T1 y T2 | T1: `npm test` 124/124, eslint 0 · T2: eslint 0, `next build` ok, `npm test` 124/124 |
| 2026-12-20 | validador (sonnet) | Validación (ciclo 1) | **APROBADO**: `npm test` 124 pasan/0 fallan, eslint exit 0, `next build` exit 0; 5 pruebas nombradas existen y pasan; límites (NaN, Infinity, tarjeta archivada, 1690800+44200,20+900000 = 2635000,2, no muta); CA-1..CA-5 cumplidos; alcance solo frontend + spec; sin secretos. Hallazgos menores: estados de la trazabilidad (corregido al cerrar) y sin prueba de render del componente (cubierto por eslint, build y revisión visual). Sin revisor (no hubo dudas, modo estándar). 1 ciclo. |
| 2026-12-20 | coordinador | Recepción; modo propuesto `estandar` | Una tarjeta nueva en pantalla sería `rapido`, pero muestra saldos de dinero y hay una decisión de regla de negocio abierta (tarjetas de crédito, pregunta 1): ante la duda, el modo más estricto. Sin cambio de contrato, SQL ni backend. |

## 8. Cierre
- Decisiones: respuestas por defecto 1 a 4 y modo `estandar` (dueño, 2026-12-20); suma en centavos enteros; total neto con deuda de tarjetas incluida; la tarjeta maneja su propio error y no tumba el Inicio.
- Archivos modificados: `frontend/lib/cuentas.ts`, `frontend/tests/cuentas.test.mjs`, `frontend/components/SaldoTotalCuentas.tsx` (nuevo), `frontend/app/dashboard/page.tsx`, `spec/REQUIREMENTS.md`, `spec/TRACEABILITY.md`, `spec/USE-CASES/UC-008-…`, `work/ESTADO.md`, esta ficha.
- Pruebas ejecutadas y resultado: `npm test` 124/124, `npx eslint .` 0 problemas, `npx next build` compila (validador, ciclo 1).
- Pendientes: revisión visual por el dueño (no hay pruebas de render del componente); aprobación final; push a `main` (solo frontend, sin SQL ni variables de entorno). Nota de carga: el Inicio hace una llamada más (`GET /cuentas`) al ejecutor de cuentas de 4 hilos (BL-044, riesgo ya aceptado).
- **Aprobación humana final:** dueño (juzufer), 2026-12-20; push a `main` (147c4fb) y despliegue de Vercel en READY (`dpl_Gbu1QU1vqx6EJcPLwqbMpEVaaZwL`).
