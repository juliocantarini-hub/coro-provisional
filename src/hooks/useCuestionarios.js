import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { getCoroActual } from '../lib/coro'

// Cuestionarios: varias preguntas, no anónimo. El cantante responde y ve solo lo suyo;
// los resultados de todos los ve solo el director (lo asegura la base, no solo la app).
//
// respuestas (jsonb) = { "<id de pregunta>": valor }
//   texto → "…"   escala → 1..5   opcion / sino → "…"   multiple / obras → ["…", "…"]

export const TIPOS_PREGUNTA = [
  { valor: 'texto',    label: 'Texto libre',              ayuda: 'Respuesta escrita' },
  { valor: 'escala',   label: 'Escala del 1 al 5',        ayuda: 'Con caritas y una palabra en cada número' },
  { valor: 'opcion',   label: 'Una opción',               ayuda: 'Elige una' },
  { valor: 'multiple', label: 'Varias opciones',          ayuda: 'Puede elegir más de una' },
  { valor: 'obras',    label: 'Obras del repertorio',     ayuda: 'Elige entre las obras cargadas' },
  { valor: 'sino',     label: 'Sí / No',                  ayuda: '' },
]

export const tipoLabel = (t) => TIPOS_PREGUNTA.find(x => x.valor === t)?.label || t

// Palabras de la escala 1 a 5. Cada pregunta puede tener las suyas (se guardan en opciones).
export const CARAS_ESCALA = ['😞', '🙁', '😐', '🙂', '😄']
export const ESCALAS_SUGERIDAS = [
  { nombre: 'Cantidad', palabras: ['Muy poco', 'Poco', 'Regular', 'Bastante', 'Muchísimo'] },
  { nombre: 'Cómo te sentiste', palabras: ['Muy mal', 'Mal', 'Regular', 'Bien', 'Muy bien'] },
  { nombre: 'Satisfacción', palabras: ['Nada conforme', 'Poco', 'Más o menos', 'Conforme', 'Muy conforme'] },
  { nombre: 'Acuerdo', palabras: ['Nada de acuerdo', 'Poco', 'Neutral', 'De acuerdo', 'Totalmente'] },
]
export const palabrasEscala = (p) => {
  const base = ESCALAS_SUGERIDAS[0].palabras
  if (!Array.isArray(p?.opciones) || p.opciones.length !== 5) return base
  return p.opciones.map((x, i) => String(x ?? '').trim() || base[i])  // una vacía toma la de siempre
}

// Plantilla "Balance de fin de año" (se puede editar antes de publicar)
export function plantillaBalance(anio = new Date().getFullYear()) {
  return {
    titulo: `Balance ${anio}`,
    descripcion: 'Hola! Quiero saber cómo te sentiste este año en el coro. Tus respuestas me ayudan a preparar el que viene. ¡Gracias por tomarte este ratito!',
    mensaje_final: '¡Gracias por responder! Voy a considerar cada respuesta. Abrazo! 🫂🎶',
    preguntas: [
      { tipo: 'escala',   texto: '¿Cómo te sentiste en el coro este año?', obligatoria: true, opciones: ['Muy mal', 'Mal', 'Regular', 'Bien', 'Muy bien'] },
      { tipo: 'texto',    texto: '¿Qué fue lo que más disfrutaste este año?' },
      { tipo: 'obras',    texto: '¿Cuál fue tu obra favorita del año?' },
      { tipo: 'obras',    texto: '¿Qué obra te costó más?' },
      { tipo: 'multiple', texto: '¿En qué te gustaría que mejoremos?',
        opciones: ['Puntualidad', 'Comunicación', 'Elección del repertorio', 'Trabajo por cuerdas', 'Técnica vocal', 'Conciertos y salidas'] },
      { tipo: 'texto',    texto: '¿Alguna idea o sugerencia?' },
      { tipo: 'texto',    texto: '¿Qué te gustaría cantar el año que viene?', ayuda: 'Obras, autores, estilos…' },
      { tipo: 'texto',    texto: '¿Qué obras de repertorios anteriores te gustaría volver a cantar?' },
      { tipo: 'escala',   texto: '¿Cuánto te ayudó la app para estudiar y estar al tanto?' },
      { tipo: 'texto',    texto: '¿Algo más que quieras contarme?' },
    ],
  }
}

// ¿La pregunta tiene una respuesta cargada?
export function tieneRespuesta(valor) {
  if (valor === null || valor === undefined) return false
  if (Array.isArray(valor)) return valor.length > 0
  if (typeof valor === 'string') return valor.trim().length > 0
  return true
}

async function miPerfilId() {
  const { data } = await supabase.auth.getSession()
  return data?.session?.user?.id || null
}

async function enviarNotificacionCuestionario(coroId, titulo, id) {
  try {
    if (!coroId) return
    await supabase.functions.invoke('enviar-notificaciones', {
      body: { coro_id: coroId, titulo: `Nuevo cuestionario: ${titulo}`, cuerpo: 'Tomate unos minutos para responderlo.', url: `/encuestas?cuestionario=${id}` }   // al tocarla, abre el cuestionario
    })
  } catch (err) {
    console.error('Error al enviar notificación:', err)
  }
}

// ─── Cantante: cuestionarios publicados del coro, con el estado de mi respuesta ───
export function useCuestionariosCantante() {
  const [cuestionarios, setCuestionarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [falta, setFalta] = useState(false)  // la tabla todavía no existe en esta base

  const cargar = useCallback(async () => {
    setCargando(true)
    const coro = await getCoroActual()
    if (!coro) { setCuestionarios([]); setCargando(false); return }
    const perfilId = await miPerfilId()

    const { data, error } = await supabase
      .from('cuestionarios')
      .select('*, cuestionario_preguntas(id)')
      .eq('coro_id', coro.id)
      .in('estado', ['abierto', 'cerrado', 'prueba'])   // 'prueba' solo lo devuelve la base a directores y admins
      .order('publicado_en', { ascending: false, nullsFirst: false })
    if (error) { setFalta(true); setCuestionarios([]); setCargando(false); return }

    const lista = data || []
    let mias = []
    if (lista.length && perfilId) {
      const { data: r } = await supabase
        .from('cuestionario_respuestas')
        .select('cuestionario_id, enviado_en')
        .eq('perfil_id', perfilId)
        .in('cuestionario_id', lista.map(c => c.id))
      mias = r || []
    }
    const porId = Object.fromEntries(mias.map(r => [r.cuestionario_id, r]))
    setCuestionarios(lista
      .map(c => ({
        ...c,
        cantidadPreguntas: c.cuestionario_preguntas?.length || 0,
        miEstado: porId[c.id]?.enviado_en ? 'enviado' : porId[c.id] ? 'a_medias' : 'pendiente',
      }))
      // Los cerrados que no respondí no me sirven de nada
      .filter(c => c.estado === 'abierto' || c.estado === 'prueba' || c.miEstado !== 'pendiente'))
    setFalta(false)
    setCargando(false)
  }, [])

  useEffect(() => { cargar() }, [cargar])
  return { cuestionarios, cargando, falta, recargar: cargar }
}

// Cantidad de cuestionarios abiertos sin enviar (para el menú y para Inicio)
export function useCuestionariosPendientes() {
  const { cuestionarios, cargando, recargar } = useCuestionariosCantante()
  const pendientes = cuestionarios.filter(c => ['abierto', 'prueba'].includes(c.estado) && c.miEstado !== 'enviado')
  return { pendientes, cargando, recargar }
}

// ─── Un cuestionario con sus preguntas y MI respuesta ───
export function useCuestionarioParaResponder(cuestionarioId) {
  const [cuestionario, setCuestionario] = useState(null)
  const [preguntas, setPreguntas] = useState([])
  const [miRespuesta, setMiRespuesta] = useState(null)
  const [obras, setObras] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    if (!cuestionarioId) return
    setCargando(true)
    const perfilId = await miPerfilId()
    const [{ data: c }, { data: p }, { data: r }] = await Promise.all([
      supabase.from('cuestionarios').select('*').eq('id', cuestionarioId).maybeSingle(),
      supabase.from('cuestionario_preguntas').select('*').eq('cuestionario_id', cuestionarioId).order('orden'),
      supabase.from('cuestionario_respuestas').select('*').eq('cuestionario_id', cuestionarioId).eq('perfil_id', perfilId).maybeSingle(),
    ])
    setCuestionario(c || null)
    setPreguntas(p || [])
    setMiRespuesta(r || null)
    if (c && (p || []).some(x => x.tipo === 'obras')) {
      const { data: o } = await supabase.from('obras').select('id, titulo')
        .eq('coro_id', c.coro_id).eq('publicada', true).order('titulo')
      setObras((o || []).map(x => x.titulo))
    }
    setCargando(false)
  }, [cuestionarioId])

  useEffect(() => { cargar() }, [cargar])

  // enviar = false → "guardar y seguir después"
  async function guardar(respuestas, enviar) {
    const perfilId = await miPerfilId()
    if (!cuestionario || !perfilId) return { ok: false, error: 'No se pudo identificar tu usuario.' }
    const fila = {
      cuestionario_id: cuestionario.id,
      coro_id: cuestionario.coro_id,
      perfil_id: perfilId,
      respuestas,
      actualizado_en: new Date().toISOString(),
      enviado_en: enviar ? new Date().toISOString() : (miRespuesta?.enviado_en || null),
    }
    const { error } = await supabase.from('cuestionario_respuestas')
      .upsert(fila, { onConflict: 'cuestionario_id,perfil_id' })
    if (error) return { ok: false, error: error.message }
    setMiRespuesta(prev => ({ ...(prev || {}), ...fila }))
    return { ok: true }
  }

  return { cuestionario, preguntas, miRespuesta, obras, cargando, guardar, recargar: cargar }
}

// ─── Director: lista de cuestionarios con cuántos respondieron ───
export function useCuestionariosAdmin() {
  const [cuestionarios, setCuestionarios] = useState([])
  const [plantilla, setPlantilla] = useState(null)   // la versión propia del Balance, si se guardó
  const [integrantes, setIntegrantes] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [falta, setFalta] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    const coro = await getCoroActual()
    if (!coro) { setCuestionarios([]); setCargando(false); return }
    const { data, error } = await supabase
      .from('cuestionarios')
      .select('*, cuestionario_preguntas(id), cuestionario_respuestas(id, enviado_en)')
      .eq('coro_id', coro.id)
      .order('creado_en', { ascending: false })
    if (error) { setFalta(true); setCuestionarios([]); setCargando(false); return }
    const { data: activos } = await supabase.from('perfiles').select('id')
      .eq('coro_id', coro.id).eq('rol', 'cantante').eq('estado', 'activo')
    setIntegrantes(activos?.length || 0)
    const todos = (data || []).map(c => ({
      ...c,
      cantidadPreguntas: c.cuestionario_preguntas?.length || 0,
      enviados: (c.cuestionario_respuestas || []).filter(r => r.enviado_en).length,
      aMedias: (c.cuestionario_respuestas || []).filter(r => !r.enviado_en).length,
    }))
    setPlantilla(todos.find(c => c.es_plantilla) || null)
    setCuestionarios(todos.filter(c => !c.es_plantilla))
    setFalta(false)
    setCargando(false)
  }, [])

  useEffect(() => { cargar() }, [cargar])
  return { cuestionarios, plantilla, integrantes, cargando, falta, recargar: cargar }
}

// ─── Director: crear, editar, publicar, cerrar, duplicar, eliminar ───
// Obras del coro para elegir cuáles aparecen en una pregunta de tipo "obras"
export async function cargarObrasCoro() {
  const coro = await getCoroActual()
  if (!coro) return []
  const { data } = await supabase.from('obras').select('id, titulo, estado, publicada').eq('coro_id', coro.id).order('titulo')
  return data || []
}

export async function cargarCuestionarioCompleto(id) {
  const [{ data: c }, { data: p }] = await Promise.all([
    supabase.from('cuestionarios').select('*').eq('id', id).maybeSingle(),
    supabase.from('cuestionario_preguntas').select('*').eq('cuestionario_id', id).order('orden'),
  ])
  return c ? { ...c, preguntas: p || [] } : null
}

function limpiarPreguntas(preguntas) {
  return preguntas
    .filter(p => p.texto?.trim())
    .map((p, i) => ({
      orden: i,
      tipo: p.tipo,
      texto: p.texto.trim(),
      ayuda: p.ayuda?.trim() || null,
      // obras: las elegidas por la dirección (vacío = todas las publicadas)
      opciones: ['opcion', 'multiple', 'obras'].includes(p.tipo) ? (p.opciones || []).map(o => String(o).trim()).filter(Boolean)
        : p.tipo === 'escala' ? palabrasEscala({ opciones: (p.opciones || []).map(o => String(o).trim()) }) : [],
      obligatoria: !!p.obligatoria,
    }))
}

// Guarda título, textos y preguntas. Si el cuestionario ya tiene respuestas, las
// preguntas existentes se actualizan (mismo id) para no perder lo respondido.
export async function guardarCuestionario({ id, titulo, descripcion, mensaje_final, preguntas }) {
  const coro = await getCoroActual()
  if (!coro) return { ok: false, error: 'No se pudo identificar el coro.' }
  if (!titulo?.trim()) return { ok: false, error: 'Falta el título.' }
  const limpias = limpiarPreguntas(preguntas)
  if (!limpias.length) return { ok: false, error: 'Agregá al menos una pregunta.' }
  const sinOpciones = limpias.find(p => ['opcion', 'multiple'].includes(p.tipo) && p.opciones.length < 2)
  if (sinOpciones) return { ok: false, error: `"${sinOpciones.texto}" necesita al menos 2 opciones.` }

  const datos = { titulo: titulo.trim(), descripcion: descripcion?.trim() || null, mensaje_final: mensaje_final?.trim() || null }
  let cuestionarioId = id
  if (id) {
    const { error } = await supabase.from('cuestionarios').update(datos).eq('id', id)
    if (error) return { ok: false, error: error.message }
  } else {
    const { data, error } = await supabase.from('cuestionarios')
      .insert({ ...datos, coro_id: coro.id, estado: 'borrador' }).select().single()
    if (error) return { ok: false, error: error.message }
    cuestionarioId = data.id
  }

  // Preguntas: actualizar las que ya existen, crear las nuevas, borrar las quitadas
  const { data: actuales } = await supabase.from('cuestionario_preguntas').select('id').eq('cuestionario_id', cuestionarioId)
  const idsActuales = new Set((actuales || []).map(p => p.id))
  const conservar = new Set()
  for (let i = 0; i < limpias.length; i++) {
    const original = preguntas.filter(p => p.texto?.trim())[i]
    const fila = { ...limpias[i], cuestionario_id: cuestionarioId }
    if (original.id && idsActuales.has(original.id)) {
      conservar.add(original.id)
      const { error } = await supabase.from('cuestionario_preguntas').update(fila).eq('id', original.id)
      if (error) return { ok: false, error: error.message }
    } else {
      const { error } = await supabase.from('cuestionario_preguntas').insert(fila)
      if (error) return { ok: false, error: error.message }
    }
  }
  const quitar = [...idsActuales].filter(x => !conservar.has(x))
  if (quitar.length) await supabase.from('cuestionario_preguntas').delete().in('id', quitar)

  return { ok: true, id: cuestionarioId }
}

export async function publicarCuestionario(c) {
  // Si estaba en prueba, las respuestas de prueba (de la dirección) no cuentan
  if (c.estado === 'prueba') await supabase.from('cuestionario_respuestas').delete().eq('cuestionario_id', c.id)
  const { error } = await supabase.from('cuestionarios')
    .update({ estado: 'abierto', publicado_en: c.publicado_en || new Date().toISOString() }).eq('id', c.id)
  if (error) return { ok: false, error: error.message }
  if (!c.publicado_en) await enviarNotificacionCuestionario(c.coro_id, c.titulo, c.id)
  return { ok: true }
}

export async function cambiarEstadoCuestionario(id, estado) {
  const { error } = await supabase.from('cuestionarios').update({ estado }).eq('id', id)
  return { ok: !error, error: error?.message }
}

export async function duplicarCuestionario(id) {
  const c = await cargarCuestionarioCompleto(id)
  if (!c) return { ok: false, error: 'No se encontró el cuestionario.' }
  return guardarCuestionario({
    titulo: `${c.titulo} (copia)`, descripcion: c.descripcion, mensaje_final: c.mensaje_final,
    preguntas: c.preguntas.map(({ id: _id, cuestionario_id: _c, ...p }) => p),
  })
}

// ─── Plantilla propia del Balance ───
// Se guarda como un cuestionario más, marcado es_plantilla y siempre en borrador.
// Al elegir "Balance de fin de año" se usa esta versión en lugar de la que viene con la app.
export async function guardarComoPlantilla(form, plantillaId) {
  const r = await guardarCuestionario({
    id: plantillaId || null,
    titulo: form.titulo, descripcion: form.descripcion, mensaje_final: form.mensaje_final,
    // Sin ids: las preguntas de la plantilla son copias, nunca las del cuestionario abierto
    preguntas: form.preguntas.map(({ id: _id, _k, cuestionario_id: _c, ...p }) => p),
  })
  if (!r.ok) return r
  const { error } = await supabase.from('cuestionarios').update({ es_plantilla: true, estado: 'borrador' }).eq('id', r.id)
  if (error) {
    if (!plantillaId) await supabase.from('cuestionarios').delete().eq('id', r.id)
    return { ok: false, error: 'Falta actualizar la base: corré de nuevo supabase/cuestionarios.sql.' }
  }
  return { ok: true, id: r.id }
}

// Arma el formulario de un nuevo Balance a partir de la plantilla propia (año actualizado)
export async function inicialDesdePlantilla(plantillaId) {
  const c = await cargarCuestionarioCompleto(plantillaId)
  if (!c) return plantillaBalance()
  const anio = String(new Date().getFullYear())
  return {
    titulo: (c.titulo || '').replace(/\b20\d\d\b/, anio),
    descripcion: c.descripcion, mensaje_final: c.mensaje_final,
    preguntas: c.preguntas.map(({ id: _id, cuestionario_id: _c, ...p }) => p),
  }
}

export async function eliminarCuestionario(id) {
  // Las preguntas y respuestas se borran solas (ON DELETE CASCADE)
  const { error } = await supabase.from('cuestionarios').delete().eq('id', id)
  return { ok: !error, error: error?.message }
}

// ─── Director: resultados (todas las respuestas, con nombre y cuerda) ───
export function useResultadosCuestionario(id) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    if (!id) return
    setCargando(true)
    const c = await cargarCuestionarioCompleto(id)
    if (!c) { setDatos(null); setCargando(false); return }
    const [{ data: resp }, { data: perf }] = await Promise.all([
      supabase.from('cuestionario_respuestas').select('*').eq('cuestionario_id', id),
      // Join manual: perfiles tiene PK compuesta (id, coro_id)
      supabase.from('perfiles').select('id, nombre, voz, rol, estado').eq('coro_id', c.coro_id),
    ])
    const perfiles = Object.fromEntries((perf || []).map(p => [p.id, p]))
    const respuestas = (resp || []).map(r => ({
      ...r,
      nombre: perfiles[r.perfil_id]?.nombre || 'Sin nombre',
      voz: perfiles[r.perfil_id]?.voz || '',
    })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    const respondieron = new Set(respuestas.filter(r => r.enviado_en).map(r => r.perfil_id))
    const aMedias = new Set(respuestas.filter(r => !r.enviado_en).map(r => r.perfil_id))
    const faltan = (perf || [])
      .filter(p => p.rol === 'cantante' && p.estado === 'activo' && !respondieron.has(p.id))
      .map(p => ({ nombre: p.nombre, voz: p.voz, aMedias: aMedias.has(p.id) }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    setDatos({ cuestionario: c, preguntas: c.preguntas, respuestas, faltan })
    setCargando(false)
  }, [id])

  useEffect(() => { cargar() }, [cargar])
  return { datos, cargando, recargar: cargar }
}

// Texto de una respuesta para mostrar o exportar
export function textoRespuesta(valor) {
  if (!tieneRespuesta(valor)) return ''
  if (Array.isArray(valor)) return valor.join(', ')
  return String(valor)
}

export function descargarCSV(datos, soloEnviadas = false) {
  const { cuestionario, preguntas, respuestas } = datos
  const filas = respuestas.filter(r => !soloEnviadas || r.enviado_en)
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const cab = ['Nombre', 'Cuerda', 'Estado', 'Fecha', ...preguntas.map(p => p.texto)]
  const lineas = [cab.map(esc).join(';')]
  for (const r of filas) {
    lineas.push([
      r.nombre, r.voz, r.enviado_en ? 'Enviado' : 'Sin terminar',
      new Date(r.enviado_en || r.actualizado_en).toLocaleDateString('es-AR'),
      ...preguntas.map(p => textoRespuesta(r.respuestas?.[p.id])),
    ].map(esc).join(';'))
  }
  const blob = new Blob(['﻿' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${cuestionario.titulo.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'cuestionario'}.csv`
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
