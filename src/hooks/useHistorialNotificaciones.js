import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { getCoroActual } from '../lib/coro'

// Historial de notificaciones (solo dirección): lo anota la función enviar-notificaciones.
// Cada envío trae sus destinatarios: a cuántos dispositivos se mandó, si falló y si la abrió.
export function useHistorialNotificaciones() {
  const [envios, setEnvios] = useState([])
  const [perfiles, setPerfiles] = useState({})
  const [activos, setActivos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [falta, setFalta] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    const coro = await getCoroActual()
    if (!coro) { setEnvios([]); setCargando(false); return }
    const [{ data, error }, { data: perf }] = await Promise.all([
      supabase.from('notificaciones_envios')
        .select('*, notificaciones_destinos(perfil_id, dispositivos, enviadas, fallidas, vencidas, abierta_en)')
        .eq('coro_id', coro.id)
        .order('creado_en', { ascending: false })
        .limit(150),
      // Join manual: perfiles tiene PK compuesta (id, coro_id)
      supabase.from('perfiles').select('id, nombre, voz, rol, estado').eq('coro_id', coro.id),
    ])
    if (error) { setFalta(true); setEnvios([]); setCargando(false); return }
    setPerfiles(Object.fromEntries((perf || []).map(p => [p.id, p])))
    setActivos((perf || []).filter(p => p.estado === 'activo'))
    setEnvios(data || [])
    setFalta(false)
    setCargando(false)
  }, [])

  useEffect(() => { cargar() }, [cargar])
  return { envios, perfiles, activos, cargando, falta, recargar: cargar }
}
