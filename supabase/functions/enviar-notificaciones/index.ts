import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT')!

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

const CORS = { 'Access-Control-Allow-Origin': '*' }

// Agrega ?notif=<id> (o &notif=) a la dirección: al tocar la notificación,
// la app avisa que esa persona la abrió.
function conMarca(url: string, envioId: string | null) {
  if (!envioId) return url
  return url + (url.includes('?') ? '&' : '?') + 'notif=' + envioId
}

// Nombre del aparato: el que anotó la app; si es un registro viejo, se deduce del servicio
function aparato(s: any) {
  if (s.dispositivo) return s.dispositivo
  const e = String(s.endpoint || '')
  if (e.includes('push.apple.com')) return 'Apple (iPhone o Mac)'
  if (e.includes('fcm.googleapis.com')) return 'Chrome / Android'
  if (e.includes('mozilla')) return 'Firefox'
  if (e.includes('notify.windows.com')) return 'Edge'
  return 'Sin identificar'
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: { ...CORS, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
    })
  }

  try {
    const body = await req.json()

    // Los Database Webhooks de Supabase mandan {type, table, schema, record, old_record}
    // en vez de {coro_id, titulo, cuerpo, url}. Se detecta y se normaliza acá.
    const esWebhookEjercicio = body.table === 'ejercicios_entrenamiento' && !!body.record

    if (esWebhookEjercicio && body.record.activo === false) {
      return new Response(JSON.stringify({ ok: true, omitido: true }), {
        headers: { 'Content-Type': 'application/json', ...CORS }
      })
    }

    const coro_id = esWebhookEjercicio ? null : body.coro_id
    const titulo  = esWebhookEjercicio ? `Nuevo ejercicio: ${body.record.nombre}` : body.titulo
    const cuerpo  = esWebhookEjercicio ? 'Ya está disponible en Entrenamiento' : (body.cuerpo || '')
    const url     = esWebhookEjercicio ? '/entrenamiento' : (body.url || '/')
    const origen  = esWebhookEjercicio ? 'ejercicio' : (body.origen || 'app')

    if (!titulo) {
      return new Response(JSON.stringify({ error: 'Faltan parámetros' }), { status: 400 })
    }

    let query = supabase.from('push_suscripciones').select('*')
    if (coro_id) query = query.eq('coro_id', coro_id)
    // Opcional: mandar a una sola persona (por ejemplo, el reporte de temporada)
    const perfil_id = esWebhookEjercicio ? null : body.perfil_id
    if (perfil_id) query = query.eq('perfil_id', perfil_id)

    const { data: suscripciones, error } = await query
    if (error) throw error

    // Un registro de historial por coro (un ejercicio nuevo llega a todos los coros del proyecto)
    const grupos = new Map<string, any[]>()
    for (const s of suscripciones || []) {
      const clave = s.coro_id ?? coro_id ?? ''
      if (!grupos.has(clave)) grupos.set(clave, [])
      grupos.get(clave)!.push(s)
    }
    if (!grupos.size && (coro_id || perfil_id)) grupos.set(coro_id ?? '', [])   // también queda anotado si no había a quién mandar

    let totalEnviadas = 0, totalFallidas = 0

    for (const [clave, subs] of grupos) {
      // Anotar el envío (si la tabla no existe todavía, se manda igual sin historial)
      let envioId: string | null = null
      try {
        const { data: envio } = await supabase.from('notificaciones_envios').insert({
          coro_id: clave || null, titulo, cuerpo, url, origen,
          perfil_destino: perfil_id || null,
          personas: new Set(subs.map(s => s.perfil_id)).size,
          dispositivos: subs.length,
        }).select('id').single()
        envioId = envio?.id ?? null
      } catch (_) { envioId = null }

      const payload = JSON.stringify({ title: titulo, body: cuerpo || '', url: conMarca(url || '/', envioId) })

      const porPersona = new Map<string, { dispositivos: number, enviadas: number, fallidas: number, vencidas: number, detalle: any[] }>()
      const resultados = await Promise.allSettled(subs.map(async (s) => {
        const p = porPersona.get(s.perfil_id) ?? { dispositivos: 0, enviadas: 0, fallidas: 0, vencidas: 0, detalle: [] }
        p.dispositivos++
        porPersona.set(s.perfil_id, p)
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload,
            { urgency: 'high', TTL: 60 * 60 * 24 })   // high: Android la entrega enseguida aunque el celu esté en reposo
          p.enviadas++
          p.detalle.push({ aparato: aparato(s), estado: 'enviada', visto_en: s.visto_en ?? null })
        } catch (err: any) {
          if (err.statusCode === 410 || err.statusCode === 404) {
            p.vencidas++
            p.detalle.push({ aparato: aparato(s), estado: 'vencida', visto_en: s.visto_en ?? null })
            await supabase.from('push_suscripciones').delete().eq('id', s.id)
          } else {
            p.fallidas++
            p.detalle.push({ aparato: aparato(s), estado: 'fallo', codigo: err.statusCode ?? null, visto_en: s.visto_en ?? null })
          }
          throw err
        }
      }))

      const enviadas = resultados.filter(r => r.status === 'fulfilled').length
      const fallidas = resultados.length - enviadas
      totalEnviadas += enviadas
      totalFallidas += fallidas

      if (envioId) {
        try {
          const filas = [...porPersona.entries()].map(([pid, p]) => ({ envio_id: envioId, perfil_id: pid, ...p }))
          if (filas.length) {
            const { error: errDest } = await supabase.from('notificaciones_destinos').insert(filas)
            // Base sin la columna "detalle" todavía: se guarda sin el detalle por aparato
            if (errDest) await supabase.from('notificaciones_destinos').insert(filas.map(({ detalle, ...resto }) => resto))
          }
          const vencidas = filas.reduce((a, f) => a + f.vencidas, 0)
          await supabase.from('notificaciones_envios')
            .update({ enviadas, fallidas: fallidas - vencidas, vencidas }).eq('id', envioId)
        } catch (_) { /* el historial es secundario: el envío ya salió */ }
      }
    }

    return new Response(
      JSON.stringify({ ok: true, enviadas: totalEnviadas, fallidas: totalFallidas }),
      { headers: { 'Content-Type': 'application/json', ...CORS } }
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 })
  }
})
