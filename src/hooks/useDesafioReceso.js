import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getCoroActual } from '../lib/coro'

// Desafío del receso: cuántos días distintos entrenó cada cantante desde que empezó
// el receso. Cuenta un día cuando completó al menos un ejercicio de Entrenamiento
// (lo mismo que la racha).

const dia = (iso) => (iso || '').slice(0, 10)

// Mis días entrenados desde "desde" y cuántos días pasaron desde la última vez
export function useMiDesafio(desde, activo = true) {
  const [dias, setDias] = useState(0)
  const [diasSinEntrenar, setDiasSinEntrenar] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vivo = true
    async function cargar() {
      if (!activo) { setCargando(false); return }
      const { data: { session } } = await supabase.auth.getSession()
      const uid = session?.user?.id
      if (!uid) { setCargando(false); return }
      const { data } = await supabase.from('actividad_entrenamiento')
        .select('completado_en').eq('cantante_id', uid)
        .order('completado_en', { ascending: false }).limit(500)
      if (!vivo) return
      const filas = data || []
      setDias(new Set(filas.filter(r => !desde || dia(r.completado_en) >= desde).map(r => dia(r.completado_en))).size)
      setDiasSinEntrenar(filas.length ? Math.floor((Date.now() - new Date(filas[0].completado_en)) / 86400000) : null)
      setCargando(false)
    }
    cargar()
    return () => { vivo = false }
  }, [desde, activo])

  return { dias, diasSinEntrenar, cargando }
}

// Para la dirección: días entrenados por cada cantante activo del coro
export function useDesafioCoro(desde, activo = true) {
  const [filas, setFilas] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    if (!activo || !desde) { setFilas([]); setCargando(false); return }
    setCargando(true)
    const coro = await getCoroActual()
    let qa = supabase.from('actividad_entrenamiento').select('cantante_id, completado_en').gte('completado_en', desde)
    let qp = supabase.from('perfiles').select('id, nombre, voz, rol, estado').eq('estado', 'activo')
    if (coro) { qa = qa.eq('coro_id', coro.id); qp = qp.eq('coro_id', coro.id) }
    const [{ data: act }, { data: perf }] = await Promise.all([qa.limit(10000), qp])
    const porPersona = {}
    for (const r of act || []) (porPersona[r.cantante_id] ||= new Set()).add(dia(r.completado_en))
    setFilas((perf || [])
      .filter(p => p.rol !== 'director' && p.rol !== 'admin')
      .map(p => ({ ...p, dias: porPersona[p.id]?.size || 0 }))
      .sort((a, b) => b.dias - a.dias || (a.nombre || '').localeCompare(b.nombre || '', 'es')))
    setCargando(false)
  }, [desde, activo])

  useEffect(() => { cargar() }, [cargar])
  return { filas, cargando, recargar: cargar }
}
