'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import {
  ChevronDown, ChevronLeft, ChevronRight, LogOut, Moon, Search, Sun, X, Zap,
  type LucideIcon,
} from 'lucide-react'
import { useMediaQuery } from '@/lib/use-media-query'

/** Subelemento de un ítem desplegable (p. ej. una cuenta de dinero), con su punto de color. */
export interface NavSubItem {
  id: string
  label: string
  href: string
  /** Clase Tailwind del punto, p. ej. `bg-lime-300`. */
  dotClass?: string
}

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  /** Pastilla lima con un número (alertas, pendientes). Se oculta si es 0 o no viene. */
  badge?: number
  /** Punto lima de novedad. */
  dot?: boolean
  /** Hace al ítem desplegable; se llama la primera vez que se expande. Los errores se ignoran (lista vacía). */
  loadChildren?: () => Promise<NavSubItem[]>
}

export interface NavSection {
  id: string
  title: string
  items: NavItem[]
}

export interface SidebarUser {
  name: string
  /** Texto tras la arroba, sin la «@». */
  handle: string
  initial: string
}

export interface SidebarProps {
  sections: NavSection[]
  /** Ruta actual (decide el ítem activo). */
  pathname: string
  user: SidebarUser
  dark: boolean
  onToggleDark: () => void
  onLogout: () => void
  /** Escritorio: barra colapsada (70 px, solo íconos) o expandida (250 px). */
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
  /** Menú móvil (<768px): visible o no. En escritorio se ignora. */
  mobileOpen: boolean
  onMobileOpenChange: (open: boolean) => void
}

const WIDTH_COLLAPSED = 70
const WIDTH_EXPANDED = 250
const TRANSITION = { duration: 0.3, ease: 'easeInOut' } as const

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300'

function isItemActive(href: string, pathname: string): boolean {
  return href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)
}

export default function Sidebar({
  sections, pathname, user, dark, onToggleDark, onLogout, collapsed, onCollapsedChange, mobileOpen, onMobileOpenChange,
}: SidebarProps) {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [query, setQuery] = useState('')
  const [hoverKey, setHoverKey] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const uid = useId()

  // En móvil el menú siempre se muestra expandido
  const expanded = isMobile || !collapsed
  const visible = isMobile ? mobileOpen : true

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sections
    return sections
      .map(s => ({ ...s, items: s.items.filter(i => i.label.toLowerCase().includes(q)) }))
      .filter(s => s.items.length > 0)
  }, [sections, query])

  const closeMobile = useCallback(() => onMobileOpenChange(false), [onMobileOpenChange])

  // Escape cierra el menú móvil; bloquea el scroll del fondo mientras está abierto
  useEffect(() => {
    if (!isMobile || !mobileOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMobile() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [isMobile, mobileOpen, closeMobile])

  // Atajo ⌘K / Ctrl+K: abre/expande la barra y enfoca el buscador
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isMobile) onMobileOpenChange(true)
        else onCollapsedChange(false)
        // espera a que el campo exista/esté visible
        setTimeout(() => searchRef.current?.focus(), 50)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isMobile, onMobileOpenChange, onCollapsedChange])

  const openSearchFromIcon = () => {
    onCollapsedChange(false)
    setTimeout(() => searchRef.current?.focus(), 320)
  }

  const gutter = expanded ? WIDTH_EXPANDED : WIDTH_COLLAPSED

  const panel = (
    <motion.aside
      aria-label="Menú principal"
      initial={false}
      animate={{ width: gutter }}
      transition={TRANSITION}
      className={`relative flex h-full flex-col rounded-3xl border border-white/20 text-white shadow-2xl shadow-black/20 backdrop-blur-[16px] ${dark ? 'bg-black/40' : 'bg-white/10'}`}
      style={{ WebkitBackdropFilter: 'blur(16px)' }}
    >
      {/* Cabecera */}
      <div className={`flex items-center gap-3 px-3 pt-4 pb-3 ${expanded ? '' : 'justify-center'}`}>
        <Link
          href="/dashboard"
          aria-label="Finanzy, ir al inicio"
          onClick={isMobile ? closeMobile : undefined}
          className={`flex min-w-0 items-center gap-3 rounded-full ${focusRing}`}
        >
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-lime-300 text-stone-900 shadow-lg shadow-lime-300/30" aria-hidden>
            <Zap className="h-5 w-5" fill="currentColor" />
          </span>
          {expanded && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-base font-semibold">Finanzy</span>
              <span className="block truncate text-xs text-white/60">Control financiero</span>
            </span>
          )}
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={closeMobile}
            aria-label="Cerrar menú"
            className={`ml-auto flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:bg-white/15 hover:text-white ${focusRing}`}
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>

      {/* Buscador */}
      <div className="px-3 pb-2">
        {expanded ? (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" aria-hidden />
            <input
              ref={searchRef}
              id={`${uid}-search`}
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar sección"
              aria-label="Buscar sección del menú"
              autoComplete="off"
              className="w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-9 pr-14 text-sm text-white placeholder:text-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
            />
            {!isMobile && (
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-white/20 px-1.5 py-0.5 text-[10px] text-white/60" aria-hidden>
                Ctrl K
              </kbd>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={openSearchFromIcon}
            aria-label="Buscar sección del menú (Ctrl K)"
            title="Buscar (Ctrl K)"
            className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-white/80 hover:bg-white/15 ${focusRing}`}
          >
            <Search className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>

      {/* Navegación */}
      <nav aria-label="Secciones" className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-2 py-2" onMouseLeave={() => setHoverKey(null)}>
        {filtered.length === 0 && expanded && (
          <p className="px-3 text-sm text-white/60" role="status">Sin resultados</p>
        )}
        {filtered.map(section => (
          <div key={section.id}>
            {expanded ? (
              <h2 className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/50">{section.title}</h2>
            ) : (
              <div className="mx-3 mb-1 border-t border-white/10" aria-hidden />
            )}
            <ul className="space-y-0.5">
              {section.items.map(item => (
                <NavRow
                  key={item.href}
                  item={item}
                  expanded={expanded}
                  active={isItemActive(item.href, pathname)}
                  pathname={pathname}
                  hoverKey={hoverKey}
                  setHoverKey={setHoverKey}
                  onNavigate={isMobile ? closeMobile : undefined}
                />
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pie: modo noche + perfil */}
      <div className="px-3 pb-3">
        <NightSwitch dark={dark} onToggle={onToggleDark} expanded={expanded} />
        <div className="my-3 border-t border-white/15" />
        <div className={`flex items-center gap-2 ${expanded ? '' : 'flex-col'}`}>
          <Link
            href="/dashboard/profile"
            aria-label={`Perfil de ${user.name}`}
            title={expanded ? undefined : user.name}
            onClick={isMobile ? closeMobile : undefined}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-1.5 hover:bg-white/10 ${focusRing}`}
          >
            <span className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-bold" aria-hidden>
              {user.initial}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-stone-800 bg-green-400" />
            </span>
            {expanded && (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate text-xs text-white/60">@{user.handle}</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-red-500/30 hover:text-white ${focusRing}`}
          >
            <LogOut className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* Botón flotante expandir / colapsar (solo escritorio) */}
      {!isMobile && (
        <button
          type="button"
          onClick={() => onCollapsedChange(!collapsed)}
          aria-label={expanded ? 'Contraer menú' : 'Expandir menú'}
          aria-expanded={expanded}
          aria-controls={`${uid}-panel`}
          className="absolute -right-3 top-8 flex h-7 w-7 items-center justify-center rounded-full bg-[#ffffff] text-stone-800 shadow-lg transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
        >
          {expanded ? <ChevronLeft className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />}
        </button>
      )}
    </motion.aside>
  )

  // Degradado cálido difuminado detrás del vidrio, para que se note el efecto
  const backdropGradient = (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl bg-stone-600" aria-hidden>
      <div className="absolute -left-10 top-0 h-72 w-72 rounded-full bg-amber-400/70 blur-3xl" />
      <div className="absolute -left-16 top-1/2 h-72 w-72 rounded-full bg-lime-300/60 blur-3xl" />
      <div className="absolute bottom-0 left-10 h-64 w-64 rounded-full bg-stone-400/60 blur-3xl" />
      {dark && <div className="absolute inset-0 bg-black/60" />}
    </div>
  )

  const shell = (
    <div id={`${uid}-panel`} className="relative h-full">
      <motion.div className="absolute inset-0" initial={false} animate={{ width: gutter }} transition={TRANSITION}>
        {backdropGradient}
      </motion.div>
      {panel}
    </div>
  )

  return (
    <MotionConfig reducedMotion="user">
      {isMobile ? (
        <AnimatePresence>
          {visible && (
            <motion.div
              key="mobile-overlay"
              className="fixed inset-0 z-50 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={TRANSITION}
              onClick={closeMobile}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Menú"
                className="absolute bottom-3 left-3 top-3"
                initial={{ x: -WIDTH_EXPANDED - 24 }}
                animate={{ x: 0 }}
                exit={{ x: -WIDTH_EXPANDED - 24 }}
                transition={TRANSITION}
                onClick={e => e.stopPropagation()}
              >
                {shell}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        <div className="fixed bottom-3 left-3 top-3 z-40">{shell}</div>
      )}
    </MotionConfig>
  )
}

interface NavRowProps {
  item: NavItem
  expanded: boolean
  active: boolean
  pathname: string
  hoverKey: string | null
  setHoverKey: (key: string | null) => void
  onNavigate?: () => void
}

function NavRow({ item, expanded, active, pathname, hoverKey, setHoverKey, onNavigate }: NavRowProps) {
  const uid = useId()
  const Icon = item.icon
  const expandable = Boolean(item.loadChildren)
  const [open, setOpen] = useState(false)
  const [children, setChildren] = useState<NavSubItem[] | null>(null)
  const loadingRef = useRef(false)
  const showBadge = typeof item.badge === 'number' && item.badge > 0

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next && children === null && !loadingRef.current && item.loadChildren) {
      loadingRef.current = true
      item.loadChildren()
        .then(list => setChildren(list))
        .catch(() => setChildren([]))
        .finally(() => { loadingRef.current = false })
    }
  }

  return (
    <li>
      <div className="relative flex items-center" onMouseEnter={() => setHoverKey(item.href)}>
        {hoverKey === item.href && (
          <motion.span layoutId="sidebar-hover" className="absolute inset-0 rounded-xl bg-white/15" transition={{ duration: 0.2 }} aria-hidden />
        )}
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          aria-label={expanded ? undefined : item.label}
          title={expanded ? undefined : item.label}
          className={`relative flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium ${focusRing} ${expanded ? '' : 'justify-center'} ${
            active ? 'border-white/25 bg-white/20' : 'border-transparent text-white/80'
          }`}
        >
          <span className="relative flex-shrink-0">
            <Icon className="h-5 w-5" aria-hidden />
            {!expanded && (showBadge || item.dot) && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-lime-300" aria-hidden />
            )}
          </span>
          {expanded && <span className="truncate">{item.label}</span>}
          {expanded && showBadge && (
            <span className="ml-auto rounded-full bg-lime-300 px-2 py-0.5 text-[11px] font-bold text-stone-900" aria-label={`${item.badge} pendientes`}>
              {item.badge}
            </span>
          )}
          {expanded && !showBadge && item.dot && (
            <span className="ml-auto h-2 w-2 rounded-full bg-lime-300" role="img" aria-label="Novedad" />
          )}
        </Link>
        {expandable && expanded && (
          <button
            type="button"
            onClick={toggle}
            aria-label={`${open ? 'Ocultar' : 'Mostrar'} ${item.label.toLowerCase()}`}
            aria-expanded={open}
            aria-controls={`${uid}-sub`}
            className={`relative mr-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white/70 hover:bg-white/15 ${focusRing}`}
          >
            <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {expandable && expanded && open && (
          <motion.ul
            id={`${uid}-sub`}
            key="sub"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={TRANSITION}
            className="ml-6 overflow-hidden border-l border-white/20 pl-3"
          >
            {children === null && <li className="py-1.5 text-xs text-white/50" role="status">Cargando…</li>}
            {children?.length === 0 && <li className="py-1.5 text-xs text-white/50">Sin elementos</li>}
            {children?.map(sub => (
              <li key={sub.id} className="relative">
                <span className="absolute -left-3 top-1/2 h-px w-3 bg-white/20" aria-hidden />
                <Link
                  href={sub.href}
                  onClick={onNavigate}
                  aria-current={pathname === sub.href ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-white/75 hover:bg-white/10 hover:text-white ${focusRing}`}
                >
                  <span className={`h-2 w-2 flex-shrink-0 rounded-full ${sub.dotClass ?? 'bg-lime-300'}`} aria-hidden />
                  <span className="truncate">{sub.label}</span>
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  )
}

function NightSwitch({ dark, onToggle, expanded }: { dark: boolean; onToggle: () => void; expanded: boolean }) {
  const labelId = useId()
  const Icon = dark ? Moon : Sun
  return (
    <div className={`flex items-center ${expanded ? 'justify-between px-1.5' : 'justify-center'}`}>
      {expanded && (
        <span id={labelId} className="flex items-center gap-2 text-sm text-white/80">
          <Icon className="h-4 w-4" aria-hidden />
          Modo noche
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-labelledby={expanded ? labelId : undefined}
        aria-label={expanded ? undefined : 'Modo noche'}
        title="Modo noche"
        onClick={onToggle}
        className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-300 ${focusRing} ${dark ? 'bg-lime-300' : 'bg-white/25'}`}
      >
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#ffffff] shadow transition-transform duration-300 ${dark ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}
