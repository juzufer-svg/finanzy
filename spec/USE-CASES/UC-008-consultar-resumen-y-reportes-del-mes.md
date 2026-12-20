# UC-008 — Consultar resumen y reportes del mes

- **REQ:** REQ-F-005, REQ-F-010, REQ-F-022
- **Actor principal:** Usuario
- **Disparador:** Abre el dashboard o «Reportes»
- **Precondiciones:** Sesión activa
- **Postcondiciones:** —
- **Invariantes involucrados:** INV-001, INV-005

## Flujo principal
1. El usuario elige el mes.
2. El sistema muestra ingresos, gastos, balance, transacciones por categoría y reportes. En el Inicio, encima de ingresos, gastos y balance,
   muestra también el **saldo total en cuentas** (REQ-F-022, CHG-030): la suma de los saldos de las cuentas de dinero no archivadas «al día de hoy»,
   con su reparto entre cuentas, que no cambia con el mes elegido y sirve para compararlo con el saldo del banco (el «balance» del mes es otra cosa: ingresos − gastos).
3. En Reportes ve primero una frase con la conclusión del mes, los indicadores (con la variación frente al mes
   anterior), el gráfico del gasto acumulado (con línea de proyección en el mes en curso), las barras de ingresos y gastos de los últimos 6 meses, el gasto por día de la semana, los 5 mayores gastos del mes y la tabla de gastos por categoría frente al mes anterior.
4. En Transacciones puede buscar por texto y filtrar por categoría.

## Flujos alternativos / excepciones
- 2a. Falla la carga → mensaje de error con «Reintentar».
- 2b. (REQ-F-022) Sin cuentas de dinero → la tarjeta del saldo total invita a crear la primera; si falla su carga o algún saldo no es válido → «No se pudo calcular» con «Reintentar», sin afectar el resto del Inicio.

## Reglas de negocio
- Gasto diario promedio = gastos ÷ días transcurridos: los días reales del mes si ya cerró, el día de hoy si es el
  mes en curso; si el mes no ha empezado se muestra "—" (CHG-006, resuelve la pregunta abierta 2).
- Proyección al cierre (solo mes en curso) = promedio diario × días del mes, nunca menor que lo ya anotado en el mes.
- En el mes en curso, los movimientos con fecha posterior a hoy (p. ej. un arriendo anotado para el día 30) sí suman
  en los totales del mes, pero no cuentan para el promedio, la proyección ni la comparación con el mes anterior, que
  se hace hasta el mismo día; la tarjeta de Gastos de Reportes indica cuánto está anotado a futuro.
- Presupuesto total del mes = suma de los límites de las categorías de gasto (`presupuestos/{mes}`).
- Variación = (actual − anterior) ÷ anterior × 100; sin valor anterior se muestra "Sin datos"/"Nueva".
- (CHG-031) Ingresos, gastos y balance del mes van en una sola tarjeta «Este mes», con la comparación con el mes anterior, la barra de porcentaje gastado (`porcentajeGastado` = gastos ÷ ingresos, tope 100 %, sin barra si no hay ingresos) y una nota que aclara que el balance no es el dinero en cuentas.
- Saldo total en cuentas (REQ-F-022) = suma de `saldo` (el del servidor, INV-047) de las cuentas no archivadas, incluida la deuda de las tarjetas de crédito (resta); se indica cuánta deuda incluye. Nunca se suma un saldo inválido como 0.
- Los cálculos viven en `frontend/lib/month-stats.ts` (mes) y `frontend/lib/cuentas.ts` (`saldoTotalCuentas`) y se prueban con `npm test`.

## Contrato asociado
`CONTRACTS/CT-003` · **BDD:** BDD-TRANSACCIONES
