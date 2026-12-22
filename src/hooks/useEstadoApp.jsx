import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getCoroActual } from '../lib/coro'

// ─────────────────────────────────────────────────────────────────────────────
// Estado de la app: normal, receso o mantenimiento (lo cambia la dirección en
// Admin → Estado de la app). Se guarda en la tabla estado_app, una fila por coro.
//
//   receso        → los cantantes ven solo Inicio, Mi perfil y las secciones
//                   elegidas; Inicio muestra la tarjeta del receso. Si tiene fecha
//                   de regreso, ese día la app vuelve sola a normal.
//   mantenimiento → los cantantes ven solo una pantalla con el mensaje.
//
// La dirección (admin y director) siempre ve toda la app, con una franja arriba.
// ─────────────────────────────────────────────────────────────────────────────

export const SECCIONES_RECESO = [
  { clave: 'entrenamiento', label: 'Entrenamiento',  ruta: '/entrenamiento', emoji: '🎙️' },
  { clave: 'repertorio',    label: 'Repertorio',     ruta: '/repertorio',    emoji: '🎵' },
  { clave: 'encuestas',     label: 'Encuestas & Q',  ruta: '/encuestas',     emoji: '📊' },
  { clave: 'avisos',        label: 'Avisos',         ruta: '/avisos',        emoji: '🔔' },
  { clave: 'calendario',    label: 'Calendario',     ruta: '/calendario',    emoji: '📅' },
  { clave: 'blog',          label: 'Textos',         ruta: '/blog',          emoji: '📖' },
  { clave: 'companeros',    label: 'Mis compañeros', ruta: '/companeros',    emoji: '👥' },
  { clave: 'asistencia',    label: 'Mi asistencia',  ruta: '/asistencia',    emoji: '✅' },
]
// Siempre a mano, aun en receso
const RUTAS_SIEMPRE = ['/perfil', '/temporada', '/ayuda']

export const TEXTOS_POR_DEFECTO = {
  titulo_receso: '¡Felices vacaciones!',
  mensaje_receso: 'El coro se toma un descanso. Mientras tanto, la voz no se olvida: date una vuelta por Entrenamiento cuando puedas. ¡Nos vemos a la vuelta!',
  mensaje_mantenimiento: 'Estamos haciendo mejoras en la app. Volvé a entrar en un rato. ¡Gracias por la paciencia!',
}

export function hoyLocal(ahora = new Date()) {
  const m = String(ahora.getMonth() + 1).padStart(2, '0')
  const d = String(ahora.getDate()).padStart(2, '0')
  return `${ahora.getFullYear()}-${m}-${d}`
}

// El modo que rige hoy: el receso con fecha de regreso se termina solo ese día
export function modoEfectivo(e, ahora = new Date()) {
  if (!e?.modo) return 'normal'
  if (e.modo === 'receso' && e.regreso && hoyLocal(ahora) >= e.regreso) return 'normal'
  return e.modo
}

export function rutaPermitidaEnReceso(pathname, secciones = []) {
  if (pathname === '/' || pathname === '') return true
  if (RUTAS_SIEMPRE.some(r => pathname === r || pathname.startsWith(r + '/'))) return true
  return SECCIONES_RECESO.some(s => secciones.includes(s.clave) && (pathname === s.ruta || pathname.startsWith(s.ruta + '/')))
}

export function diasHasta(fechaISO, ahora = new Date()) {
  if (!fechaISO) return null
  const [a, m, d] = fechaISO.split('-').map(Number)
  const destino = new Date(a, m - 1, d)
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
  return Math.round((destino - hoy) / 86400000)
}

export function fechaLarga(fechaISO) {
  if (!fechaISO) return ''
  const [a, m, d] = fechaISO.split('-').map(Number)
  const t = new Date(a, m - 1, d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  return t.charAt(0).toUpperCase() + t.slice(1)
}

const EstadoAppContext = createContext({ estado: null, modo: 'normal', cargando: false, recargar: () => {} })

// La usa AppLayout para cargar el estado y compartirlo con el menú y las pantallas
export function useCargarEstadoApp() {
  const [estado, setEstado] = useState(null)
  const [cargando, setCargando] = useState(true)

  const recargar = useCallback(async () => {
    try {
      const coro = await getCoroActual()
      let q = supabase.from('estado_app').select('*')
      if (coro) q = q.eq('coro_id', coro.id)
      const { data, error } = await q.limit(1).maybeSingle()
      setEstado(error ? null : (data || null))   // sin tabla todavía: todo normal
    } catch {
      setEstado(null)
    }
    setCargando(false)
  }, [])

  useEffect(() => {
    recargar()
    const alVolver = () => { if (document.visibilityState === 'visible') recargar() }
    document.addEventListener('visibilitychange', alVolver)
    const cada = setInterval(recargar, 5 * 60 * 1000)
    return () => { document.removeEventListener('visibilitychange', alVolver); clearInterval(cada) }
  }, [recargar])

  return { estado, modo: modoEfectivo(estado), cargando, recargar }
}

export const EstadoAppProvider = EstadoAppContext.Provider

export function useEstadoApp() {
  return useContext(EstadoAppContext)
}
