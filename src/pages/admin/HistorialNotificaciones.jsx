import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHistorialNotificaciones } from '../../hooks/useHistorialNotificaciones'

const VERDE = '#0F6E56'
const fechaHora = (iso) => {
  const d = new Date(iso)
  const hoy = new Date()
  const mismoDia = d.toDateString() === hoy.toDateString()
  const hora = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  return mismoDia ? `Hoy ${hora}` : `${d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })} · ${hora}`
}
const ORDEN = { abrio: 0, enviada: 1, fallo: 2, vencido: 3 }
// Aparato que no abre la app hace más de 30 días
const usoViejo = (iso) => {
  if (!iso) return ''
  const dias = Math.floor((Date.now() - new Date(iso)) / 86400000)
  return dias > 30 ? ` (sin abrir la app hace ${dias} días)` : ''
}

function estadoDestino(d) {
  if (d.abierta_en) return { clave: 'abrio', txt: `👆 La abrió · ${fechaHora(d.abierta_en)}`, color: '#04342C', bg: '#E1F5EE' }
  if (d.enviadas > 0) return { clave: 'enviada', txt: '✓ Enviada', color: '#5F5E5A', bg: '#F1EFE8' }
  if (d.vencidas > 0 && d.fallidas === 0) return { clave: 'vencido', txt: '♻ Dispositivo vencido', color: '#6B4A00', bg: '#FFF3D6' }
  return { clave: 'fallo', txt: '⚠ No se pudo mandar', color: '#A32D2D', bg: '#FCEBEB' }
}

function Chip({ children, color = '#5F5E5A', bg = '#F1EFE8' }) {
  return <span style={{ fontSize: '12px', color, background: bg, borderRadius: '12px', padding: '3px 9px', whiteSpace: 'nowrap' }}>{children}</span>
}

function Envio({ e, perfiles, activos }) {
  const [abierto, setAbierto] = useState(false)
  const destinos = (e.notificaciones_destinos || [])
    .map(d => ({ ...d, perfil: perfiles[d.perfil_id], estado: estadoDestino(d) }))
    .sort((a, b) => ORDEN[a.estado.clave] - ORDEN[b.estado.clave] || (a.perfil?.nombre || '').localeCompare(b.perfil?.nombre || '', 'es'))
  const abrieron = destinos.filter(d => d.abierta_en).length
  const conDispositivo = new Set(destinos.map(d => d.perfil_id))
  // Solo para envíos a todo el coro: quiénes no tienen las notificaciones activadas (hoy)
  const sinActivar = e.perfil_destino ? [] : activos.filter(p => !conDispositivo.has(p.id))
  const para = e.perfil_destino ? (perfiles[e.perfil_destino]?.nombre || 'una persona') : null

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', marginBottom: '10px', overflow: 'hidden' }}>
      <button onClick={() => setAbierto(a => !a)}
        style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '14px 16px', cursor: 'pointer' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', alignItems: 'baseline' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A18', minWidth: 0 }}>{e.titulo}</span>
          <span style={{ fontSize: '12px', color: '#888780', whiteSpace: 'nowrap' }}>{fechaHora(e.creado_en)} {abierto ? '▴' : '▾'}</span>
        </div>
        {e.cuerpo && <div style={{ fontSize: '12px', color: '#888780', marginTop: '2px' }}>{e.cuerpo}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '9px' }}>
          {para && <Chip color="#3D1C6E" bg="#F3EFF8">Para: {para}</Chip>}
          <Chip>👥 {e.personas} {e.personas === 1 ? 'persona' : 'personas'} · {e.dispositivos} {e.dispositivos === 1 ? 'dispositivo' : 'dispositivos'}</Chip>
          {e.dispositivos > 0 && <Chip color="#04342C" bg="#E1F5EE">✓ {e.enviadas} {e.enviadas === 1 ? 'enviada' : 'enviadas'}</Chip>}
          {e.fallidas > 0 && <Chip color="#A32D2D" bg="#FCEBEB">⚠ {e.fallidas} {e.fallidas === 1 ? 'falló' : 'fallaron'}</Chip>}
          {e.vencidas > 0 && <Chip color="#6B4A00" bg="#FFF3D6">♻ {e.vencidas} {e.vencidas === 1 ? 'vencida' : 'vencidas'}</Chip>}
          <Chip color={abrieron ? '#FFFFFF' : '#5F5E5A'} bg={abrieron ? VERDE : '#F1EFE8'}>👆 {abrieron} la {abrieron === 1 ? 'abrió' : 'abrieron'}</Chip>
          {e.dispositivos === 0 && <Chip color="#A32D2D" bg="#FCEBEB">Nadie tenía las notificaciones activadas</Chip>}
        </div>
      </button>

      {abierto && (
        <div style={{ borderTop: '1px solid #F1EFE8', padding: '10px 16px 14px', background: '#FCFBF9' }}>
          {destinos.map(d => (
            <div key={d.perfil_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #F1EFE8' }}>
              <span style={{ fontSize: '13px', color: '#1A1A18', minWidth: 0, flex: 1 }}>
                {d.perfil?.nombre || 'Sin nombre'}
                {d.perfil?.voz && <span style={{ fontSize: '11px', color: '#888780', textTransform: 'capitalize' }}> · {d.perfil.voz}</span>}
                {d.dispositivos > 1 && <span style={{ fontSize: '11px', color: '#B4B2A9' }}> · {d.dispositivos} dispositivos</span>}
                {d.detalle?.length > 0 && (
                  <span style={{ display: 'block', fontSize: '11px', color: '#888780', marginTop: '2px', lineHeight: 1.5 }}>
                    {d.detalle.map((x, i) => (
                      <span key={i} style={{ display: 'inline-block', marginRight: '10px' }}>
                        {x.estado === 'enviada' ? '✓' : x.estado === 'vencida' ? '♻' : '⚠'} {x.aparato}{usoViejo(x.visto_en)}
                      </span>
                    ))}
                  </span>
                )}
              </span>
              <span style={{ fontSize: '11px', fontWeight: 600, color: d.estado.color, background: d.estado.bg, borderRadius: '10px', padding: '2px 8px', whiteSpace: 'nowrap', flexShrink: 0 }}>{d.estado.txt}</span>
            </div>
          ))}
          {sinActivar.length > 0 && (
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#5F5E5A', lineHeight: 1.6 }}>
              <b>Sin notificaciones activadas ({sinActivar.length}):</b> {sinActivar.map(p => p.nombre).sort((a, b) => a.localeCompare(b, 'es')).join(', ')}
              <div style={{ fontSize: '11px', color: '#B4B2A9' }}>A ellos no les llega ninguna notificación. Pueden activarlas desde Mi perfil.</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function HistorialNotificaciones() {
  const navigate = useNavigate()
  const { envios, perfiles, activos, cargando, falta, recargar } = useHistorialNotificaciones()

  return (
    <div style={{ maxWidth: '760px' }}>
      <button onClick={() => navigate('/admin/estadistica')}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: VERDE, fontSize: '13px', padding: 0, marginBottom: '10px' }}>
        ← Estadística
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 4px' }}>Notificaciones enviadas</h2>
          <p style={{ fontSize: '12px', color: '#888780', margin: 0, maxWidth: '520px', lineHeight: 1.5 }}>
            Cada notificación que mandó la app: a cuántas personas y dispositivos, si alguna falló y quiénes la abrieron. Se guarda 12 meses.
          </p>
        </div>
        <button onClick={recargar} style={{ fontSize: '12px', color: '#5F5E5A', background: '#FFFFFF', border: '1px solid #D3D1C7', borderRadius: '8px', padding: '7px 12px', cursor: 'pointer' }}>↻ Actualizar</button>
      </div>

      {falta && (
        <div style={{ background: '#FFF3D6', borderRadius: '10px', padding: '12px 14px', fontSize: '13px', color: '#6B4A00' }}>
          Falta preparar la base para el historial (archivo <code>supabase/historial_notificaciones.sql</code>).
        </div>
      )}
      {cargando && !falta && <div style={{ height: '90px', background: '#F1EFE8', borderRadius: '12px' }} />}
      {!cargando && !falta && envios.length === 0 && (
        <div style={{ textAlign: 'center', padding: '32px', color: '#888780', fontSize: '13px' }}>
          Todavía no hay notificaciones registradas. Aparecen acá desde la próxima que mande la app.
        </div>
      )}
      {!cargando && envios.map(e => <Envio key={e.id} e={e} perfiles={perfiles} activos={activos} />)}

      {!cargando && envios.length > 0 && (
        <p style={{ fontSize: '11px', color: '#B4B2A9', lineHeight: 1.5, marginTop: '14px' }}>
          "Enviada" quiere decir que Google o Apple la recibieron para entregarla. Si el celular la muestra depende de sus permisos,
          del ahorro de batería y del modo "No molestar". "La abrió" es seguro: esa persona tocó la notificación.
          "Vencida": el dispositivo ya no existe (se desinstaló o se borraron los datos); la app lo quita sola.
        </p>
      )}
    </div>
  )
}
