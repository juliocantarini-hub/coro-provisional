import { useEffect, useState } from 'react'
import { useCuestionarioParaResponder, tieneRespuesta } from '../../hooks/useCuestionarios'
import CampoPregunta from './CampoPregunta'

const VERDE = '#0F6E56'

// Pantalla del cantante: todas las preguntas juntas. Puede guardar a medias y seguir después.
// Ve solo sus propias respuestas.
export default function ResponderCuestionario({ cuestionarioId, onVolver }) {
  const { cuestionario, preguntas, miRespuesta, obras, cargando, guardar } = useCuestionarioParaResponder(cuestionarioId)
  const [respuestas, setRespuestas] = useState({})
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [error, setError] = useState('')
  const [faltan, setFaltan] = useState([])
  const [recienEnviado, setRecienEnviado] = useState(false)

  useEffect(() => {
    if (miRespuesta?.respuestas) setRespuestas(miRespuesta.respuestas)
  }, [miRespuesta?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (cargando) return <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando…</div>
  if (!cuestionario) return (
    <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>
      No encontramos este cuestionario. <button onClick={onVolver} style={{ color: VERDE, background: 'none', border: 'none', cursor: 'pointer' }}>Volver</button>
    </div>
  )

  const abierto = cuestionario.estado === 'abierto' || cuestionario.estado === 'prueba'
  const enviado = !!miRespuesta?.enviado_en
  const soloLectura = !abierto || (enviado && !editando)
  const respondidas = preguntas.filter(p => tieneRespuesta(respuestas[p.id])).length

  function cambiar(id, valor) {
    setRespuestas(prev => ({ ...prev, [id]: valor }))
    setFaltan(prev => prev.filter(x => x !== id))
    setAviso('')
  }

  async function guardarAMedias() {
    setGuardando(true); setError('')
    const r = await guardar(respuestas, false)
    setGuardando(false)
    if (!r.ok) { setError('No se pudo guardar. Probá de nuevo.'); return }
    setAviso('Guardado. Podés seguir cuando quieras.')
  }

  async function enviar() {
    const sinResponder = preguntas.filter(p => p.obligatoria && !tieneRespuesta(respuestas[p.id])).map(p => p.id)
    if (sinResponder.length) {
      setFaltan(sinResponder)
      setAviso('')
      setError(sinResponder.length === 1 ? 'Falta responder una pregunta obligatoria.' : `Faltan responder ${sinResponder.length} preguntas obligatorias.`)
      document.getElementById(`preg-${sinResponder[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setGuardando(true); setError(''); setAviso('')
    const r = await guardar(respuestas, true)
    setGuardando(false)
    if (!r.ok) { setError('No se pudo enviar. Probá de nuevo.'); return }
    setEditando(false)
    setRecienEnviado(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div style={{ maxWidth: '680px' }}>
      <button onClick={onVolver}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888780', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', padding: 0, marginBottom: '14px' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Encuestas
      </button>

      <div style={{ background: '#F3EFF8', borderRadius: '14px', padding: '18px', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 600, color: '#5B3B8C', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
          📝 Cuestionario · {preguntas.length} preguntas
        </div>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 6px' }}>{cuestionario.titulo}</h2>
        {cuestionario.descripcion && <p style={{ fontSize: '13px', color: '#5F5E5A', margin: 0, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{cuestionario.descripcion}</p>}
        {!soloLectura && preguntas.some(p => p.obligatoria) && (
          <p style={{ fontSize: '11px', color: '#888780', margin: '8px 0 0' }}>Las preguntas con <span style={{ color: '#D85A30' }}>*</span> son obligatorias.</p>
        )}
      </div>

      {(recienEnviado || (enviado && !editando)) && (
        <div style={{ background: '#E1F5EE', borderRadius: '12px', padding: '14px 16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#04342C' }}>✓ {recienEnviado ? (cuestionario.mensaje_final || '¡Gracias por responder!') : 'Ya respondiste este cuestionario'}</div>
            {!recienEnviado && miRespuesta?.enviado_en && (
              <div style={{ fontSize: '12px', color: '#0F6E56', marginTop: '2px' }}>
                Enviado el {new Date(miRespuesta.enviado_en).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}. Estas son tus respuestas.
              </div>
            )}
          </div>
          {abierto && (
            <button onClick={() => { setEditando(true); setRecienEnviado(false) }}
              style={{ fontSize: '12px', color: VERDE, background: '#FFFFFF', border: `1px solid ${VERDE}`, borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontWeight: 500 }}>
              Editar mis respuestas
            </button>
          )}
        </div>
      )}

      {cuestionario.estado === 'prueba' && (
        <div style={{ background: '#FFF3D6', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: '#6B4A00', lineHeight: 1.45 }}>
          🧪 <b>Modo prueba:</b> lo ves solo vos. Respondelo para ver cómo queda; cuando lo envíes al coro, estas respuestas se borran.
        </div>
      )}

      {!abierto && !enviado && (
        <div style={{ background: '#F1EFE8', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: '#5F5E5A' }}>
          Este cuestionario ya cerró.
        </div>
      )}

      {preguntas.map((p, i) => (
        <div key={p.id} id={`preg-${p.id}`}>
          <CampoPregunta pregunta={p} numero={i + 1} valor={respuestas[p.id]} onCambio={v => cambiar(p.id, v)}
            obras={obras} soloLectura={soloLectura} marcarFalta={faltan.includes(p.id)} />
        </div>
      ))}

      {!soloLectura && (
        <div style={{ position: 'sticky', bottom: 0, background: 'linear-gradient(to top, #F1EFE8 75%, rgba(241,239,232,0))', paddingTop: '16px', paddingBottom: '12px' }}>
          {error && <div style={{ background: '#FCEBEB', border: '1px solid #E24B4A', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', color: '#501313', marginBottom: '10px' }}>{error}</div>}
          {aviso && <div style={{ fontSize: '12px', color: VERDE, marginBottom: '8px' }}>✓ {aviso}</div>}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button onClick={enviar} disabled={guardando}
              style={{ flex: '1 1 180px', height: '44px', borderRadius: '10px', border: 'none', background: guardando ? '#9FE1CB' : VERDE, color: '#FFFFFF', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
              {guardando ? 'Guardando…' : enviado ? 'Guardar cambios' : 'Enviar respuestas'}
            </button>
            {!enviado && (
              <button onClick={guardarAMedias} disabled={guardando}
                style={{ flex: '0 1 auto', height: '44px', borderRadius: '10px', border: '1px solid #D3D1C7', background: '#FFFFFF', color: '#5F5E5A', fontSize: '13px', cursor: 'pointer', padding: '0 14px' }}>
                Guardar y seguir después
              </button>
            )}
          </div>
          <div style={{ fontSize: '11px', color: '#B4B2A9', marginTop: '6px' }}>
            {respondidas} de {preguntas.length} respondidas · Tus respuestas las ve solo la dirección del coro.
          </div>
        </div>
      )}
    </div>
  )
}
