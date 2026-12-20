# Estado actual (traspaso de sesión)

> Se actualiza al cerrar cada cambio. Para retomar: leer este archivo y `docs/MAPA.md`; nada más hasta tener una tarea.

**Fecha:** 2026-12-09 · **`origin/main`:** el último commit real se ve con `git log -1 origin/main`. Cada push a `main` despliega (Vercel + Railway).
**Rama de trabajo:** `claude/glass-sidebar-ld16rh` (ya integrada en `main`). No hacer push a `main` sin aprobación del dueño.

## Desplegado en `main` (verificar en producción tras cada push)
Auth persistente (CHG-020), exportar (CHG-018), cuentas con saldo, transferencias y fase (c) (CHG-019/024/025), panel de usuarios del Dueño (CHG-023), ejecutor propio de transacciones (CHG-026), rango de fechas (CHG-027), Monitor (CHG-017), tope de montos `NUMERIC(12,2)` (CHG-029, BL-017) y rediseño visual «vidrio Océano» (ver abajo).

## Rediseño visual (2026-12-09, solo frontend, modo rápido)
Barra lateral de vidrio colapsable (`components/Sidebar.tsx`, `lib/use-media-query.ts`, con `framer-motion` y `lucide-react`), paleta Océano (azul cielo y cian), fondo difuminado y tarjetas de vidrio (`.card`), logo de dona con F (`FinanzyLogo`, `app/icon.svg`), portada, pantallas de acceso y páginas legales con el mismo estilo. Sin cambios de comportamiento, backend ni SQL.

## Migraciones SQL (`backend/sql/`)
- Aplicadas en Supabase: todas las anteriores del repo y `2026-11-25_cuentas.sql`, `2026-11-25_transferencias.sql`, `2026-11-25_cuentas_integracion.sql`.
- `2026-11-25_admin_usuarios.sql`: aplicada y verificada en Supabase (8 funciones de admin, columnas `users.suspendida` y `ultimo_acceso`, tabla `auditoria_admin`).
- Regla: el SQL se ejecuta ANTES del push que lo usa.

## Cambio en curso
CHG-032 (cuatro gráficos nuevos en Reportes, modo rápido, REQ-F-010 CA-6 a CA-9): implementado en la rama `claude/eloquent-newton-4miw45` (commits 75dd5f3, d788dcc, 6e702c9, 2ee8770, cfee335); 135 pruebas, eslint 0, build ok; **pendiente: revisión visual del dueño y su aprobación para el push a `main`**. Antes: CHG-031 (rediseño del Inicio «Saldo primero», aprobado y desplegado en `main` el 2026-12-20, commit 9b9a555, Vercel READY; falta solo la revisión visual del dueño). Antes: CHG-030 (tarjeta «Saldo total en cuentas» en el Inicio, REQ-F-022, modo estándar): implementado y aprobado por el validador (124 pruebas, eslint 0, build ok) en la rama `claude/eloquent-newton-4miw45` (commits 08606be, a9d3ea1, 87c0e26). **Aprobado por el dueño y desplegado en `main` el 2026-12-20 (commit 147c4fb, Vercel READY en finanzyapp.vercel.app).** Falta solo su revisión visual de la tarjeta en producción.

## Fichas
`work/changes/` está vacío; todas están en `work/archivo/`.

## Pendientes abiertos (`work/BACKLOG.md`)
BL-005 (RLS con Security Advisor), BL-008 (columna `metas.estado`), BL-016 (cerrar PR #2), BL-019 (columna `mes_año`), BL-032 (asistente en la moneda elegida), BL-036, BL-040 (limitadores en memoria), BL-044 (tope por usuario en cuentas), BL-048 (modo demo sin Supabase en producción).

## Riesgos aceptados
BL-044 (4 hilos de cuentas compartidos), BL-040 (limitadores del asistente, WhatsApp y Monitor en memoria), BL-048 (rutas de finanzas caen a modo demo si no hay Supabase).

## Siguiente paso sugerido
Elegir un pendiente del backlog (p. ej. BL-049, BL-005). Abrir una sesión nueva leyendo solo este archivo y `docs/MAPA.md`.
