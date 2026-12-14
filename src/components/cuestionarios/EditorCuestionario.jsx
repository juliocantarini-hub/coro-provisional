import { useEffect, useState } from 'react'
import { TIPOS_PREGUNTA, ESCALAS_SUGERIDAS, CARAS_ESCALA, palabrasEscala, cargarObrasCoro, guardarCuestionario, publicarCuestionario, cargarCuestionarioCompleto, guardarComoPlantilla } from '../../hooks/useCuestionarios'

const VERDE = '#0F6E56'
const inputStyle = { width: '100%', height: '38px', border: '1px solid #D3D1C7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#1A1A18', background: '#FFFFFF', outline: 'none', boxSizing: 'border-box' }
const areaStyle = { ...inputStyle, height: 'auto', padding: '9px 12px', fontFamily: 'inherit', resize: 'vertical' }
const botonChico = { width: '30px', height: '30px', border: '1px solid #E8E6DF', borderRadius: '7px', background: '#FFFFFF', color: '#5F5E5A', cursor: 'pointer', fontSize: '13px', flexShrink: 0 }

let clave = 0
const nuevaClave = () => `n${++clave}`
const preguntaVacia = () => ({ _k: nuevaClave(), tipo: 'texto', texto: '', ayuda: '', opciones: ['', ''], obligatoria: false })

function Campo({ label, children }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#5F5E5A', marginBottom: '5px' }}>{label}</label>
      {children}
    </div>
  )
}

// Elegir qué obras aparecen: pastillas con × para sacar y "+ Agregar obra" para sumar.
// Lista vacía en la base = todas las obras publicadas (como venía funcionando).
function SelectorObras({ p, obrasCoro, set }) {
  const [agregando, setAgregando] = useState(false)
  const elegidas = (p.opciones || []).map(String).filter(Boolean)
  const todas = elegidas.length === 0
  const publicadas = obrasCoro.filter(o => o.publicada).map(o => o.titulo)
  const visibles = todas ? publicadas : elegidas
  const disponibles = obrasCoro.filter(o => !visibles.includes(o.titulo))
  const ESTADO_OBRA = { estudio: 'en estudio', activo: 'activa', concierto: 'concierto', archivado: 'archivada' }
  const etiqueta = (o) => (!o.publicada ? 'sin publicar' : o.estado === 'archivado' ? ESTADO_OBRA[o.estado] : '')

  const sacar = (t) => {
    const quedan = visibles.filter(x => x !== t)
    if (quedan.length) set('opciones', quedan)   // nunca queda vacía (vacía significaría "todas")
  }
  const sumar = (t) => { set('opciones', [...visibles, t]); setAgregando(false) }

  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{ fontSize: '11px', color: '#888780', marginBottom: '6px' }}>
        {todas ? 'Aparecen todas las obras publicadas. Sacá con × las que no quieras mostrar.' : `Aparecen ${visibles.length} obra${visibles.length !== 1 ? 's' : ''}.`}
        {' '}Pueden elegir más de una.
      </div>

      {obrasCoro.length === 0 ? (
        <div style={{ fontSize: '12px', color: '#B4B2A9' }}>No hay obras cargadas.</div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          {visibles.map(t => {
            const o = obrasCoro.find(x => x.titulo === t)
            const et = o ? etiqueta(o) : ''
            return (
              <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#3D1C6E', background: '#F3EFF8', border: '1px solid #DCD0EE', borderRadius: '16px', padding: '4px 4px 4px 11px' }}>
                ♪ {t}{et && <span style={{ fontSize: '10px', color: '#888780' }}>· {et}</span>}
                <button type="button" onClick={() => sacar(t)} disabled={visibles.length === 1}
                  title={visibles.length === 1 ? 'Tiene que quedar al menos una' : 'Sacar'}
                  aria-label={`Sacar ${t}`}
                  style={{ width: '20px', height: '20px', borderRadius: '50%', border: 'none', background: visibles.length === 1 ? 'transparent' : '#E6DCF3', color: '#5B3B8C', cursor: visibles.length === 1 ? 'default' : 'pointer', fontSize: '13px', lineHeight: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', opacity: visibles.length === 1 ? 0.3 : 1 }}>
                  ×
                </button>
              </span>
            )
          })}

          {disponibles.length > 0 && (
            agregando ? (
              <select autoFocus defaultValue="" onChange={e => e.target.value && sumar(e.target.value)} onBlur={() => setAgregando(false)}
                style={{ height: '30px', borderRadius: '16px', border: '1px solid #0F6E56', padding: '0 10px', fontSize: '12px', color: '#1A1A18', background: '#FFFFFF' }}>
                <option value="" disabled>Elegí una obra…</option>
                {disponibles.map(o => (
                  <option key={o.id} value={o.titulo}>{o.titulo}{etiqueta(o) ? ` (${etiqueta(o)})` : ''}</option>
                ))}
              </select>
            ) : (
              <button type="button" onClick={() => setAgregando(true)}
                style={{ fontSize: '12px', color: '#0F6E56', background: '#FFFFFF', border: '1px dashed #0F6E56', borderRadius: '16px', padding: '4px 11px', cursor: 'pointer', fontWeight: 500 }}>
                + Agregar obra
              </button>
            )
          )}
        </div>
      )}

      {!todas && (
        <button type="button" onClick={() => set('opciones', [])}
          style={{ fontSize: '11px', color: '#5F5E5A', background: 'none', border: 'none', padding: 0, marginTop: '8px', cursor: 'pointer', textDecoration: 'underline' }}>
          Volver a mostrar todas las publicadas
        </button>
      )}
    </div>
  )
}

function EditorPregunta({ p, i, total, onCambio, onMover, onQuitar, obrasCoro = [] }) {
  const set = (campo, valor) => onCambio({ ...p, [campo]: valor })
  const conOpciones = ['opcion', 'multiple'].includes(p.tipo)
  const opciones = p.opciones?.length ? p.opciones : ['', '']

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '14px', marginBottom: '10px' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#B4B2A9', width: '22px' }}>{i + 1}.</span>
        <select value={p.tipo} onChange={e => {
            const tipo = e.target.value
            // Las palabras de la escala y las opciones no se mezclan al cambiar de tipo
            const grupo = (t) => (t === 'escala' ? 'escala' : t === 'obras' ? 'obras' : 'otras')
            const cambia = grupo(tipo) !== grupo(p.tipo)
            onCambio({ ...p, tipo, opciones: cambia ? (tipo === 'escala' ? palabrasEscala({}) : tipo === 'obras' ? [] : ['', '']) : p.opciones })
          }} style={{ ...inputStyle, flex: 1, height: '32px', fontSize: '12px' }}>
          {TIPOS_PREGUNTA.map(t => <option key={t.valor} value={t.valor}>{t.label}</option>)}
        </select>
        <button type="button" onClick={() => onMover(-1)} disabled={i === 0} style={{ ...botonChico, opacity: i === 0 ? 0.35 : 1 }} title="Subir">↑</button>
        <button type="button" onClick={() => onMover(1)} disabled={i === total - 1} style={{ ...botonChico, opacity: i === total - 1 ? 0.35 : 1 }} title="Bajar">↓</button>
        <button type="button" onClick={onQuitar} style={{ ...botonChico, color: '#A32D2D', borderColor: '#F0C5B4' }} title="Quitar pregunta">×</button>
      </div>

      <input value={p.texto} onChange={e => set('texto', e.target.value)} placeholder="Escribí la pregunta" style={{ ...inputStyle, marginBottom: '6px', fontWeight: 500 }} />
      <input value={p.ayuda || ''} onChange={e => set('ayuda', e.target.value)} placeholder="Aclaración (opcional)" style={{ ...inputStyle, height: '32px', fontSize: '12px', color: '#5F5E5A' }} />

      {conOpciones && (
        <div style={{ marginTop: '10px' }}>
          {opciones.map((op, j) => (
            <div key={j} style={{ display: 'flex', gap: '6px', marginBottom: '5px' }}>
              <input value={op} onChange={e => set('opciones', opciones.map((o, k) => k === j ? e.target.value : o))}
                placeholder={`Opción ${j + 1}`} style={{ ...inputStyle, height: '32px' }} />
              {opciones.length > 2 && (
                <button type="button" onClick={() => set('opciones', opciones.filter((_, k) => k !== j))} style={{ ...botonChico, color: '#A32D2D', borderColor: '#F0C5B4' }}>×</button>
              )}
            </div>
          ))}
          {opciones.length < 12 && (
            <button type="button" onClick={() => set('opciones', [...opciones, ''])}
              style={{ fontSize: '12px', color: VERDE, background: '#E1F5EE', border: 'none', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: 500 }}>
              + Opción
            </button>
          )}
        </div>
      )}
      {p.tipo === 'obras' && <SelectorObras p={p} obrasCoro={obrasCoro} set={set} />}
      {p.tipo === 'escala' && (() => {
        // Mientras se escribe se respeta lo tipeado (aunque quede vacío); al guardar, una vacía toma la de siempre
        const palabras = p.opciones?.length === 5 ? p.opciones : palabrasEscala(p)
        return (
          <div style={{ marginTop: '10px' }}>
            <div style={{ fontSize: '11px', color: '#888780', marginBottom: '6px' }}>Palabras debajo de cada número:</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '5px' }}>
              {palabras.map((w, k) => (
                <div key={k} style={{ textAlign: 'center', minWidth: 0 }}>
                  <div style={{ fontSize: '16px' }}>{CARAS_ESCALA[k]}</div>
                  <input value={w} onChange={e => set('opciones', palabras.map((x, j) => j === k ? e.target.value : x))}
                    style={{ ...inputStyle, height: '30px', fontSize: '11px', padding: '0 4px', textAlign: 'center' }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: '#B4B2A9' }}>Usar:</span>
              {ESCALAS_SUGERIDAS.map(e => (
                <button key={e.nombre} type="button" onClick={() => set('opciones', [...e.palabras])}
                  style={{ fontSize: '11px', color: '#5F5E5A', background: '#F8F7F3', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '3px 9px', cursor: 'pointer' }}>
                  {e.palabras[0]} → {e.palabras[4]}
                </button>
              ))}
            </div>
          </div>
        )
      })()}

      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#5F5E5A', marginTop: '10px', cursor: 'pointer', width: 'fit-content' }}>
        <input type="checkbox" checked={!!p.obligatoria} onChange={e => set('obligatoria', e.target.checked)} />
        Obligatoria
      </label>
    </div>
  )
}

// Crear o editar un cuestionario. inicial: { titulo, descripcion, mensaje_final, preguntas } (plantilla) o id para editar
export default function EditorCuestionario({ id, inicial, plantillaId, onListo, onCancelar, onPlantillaGuardada }) {
  const [form, setForm] = useState(null)
  const [msgPlantilla, setMsgPlantilla] = useState('')
  const [obrasCoro, setObrasCoro] = useState([])
  useEffect(() => { cargarObrasCoro().then(setObrasCoro) }, [])
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      cargarCuestionarioCompleto(id).then(c => c && setForm({
        ...c, preguntas: c.preguntas.map(p => ({ ...p, _k: p.id, opciones: p.opciones?.length ? p.opciones : ['', ''] })),
      }))
    } else {
      const base = inicial || { titulo: '', descripcion: '', mensaje_final: '', preguntas: [preguntaVacia()] }
      setForm({ ...base, preguntas: base.preguntas.map(p => ({ ...preguntaVacia(), ...p, _k: nuevaClave(), opciones: p.opciones?.length ? p.opciones : ['', ''] })) })
    }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!form) return <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando…</div>

  const publicado = ['abierto', 'cerrado'].includes(form.estado)
  const set = (campo, valor) => setForm(f => ({ ...f, [campo]: valor }))
  const setPregunta = (i, p) => setForm(f => ({ ...f, preguntas: f.preguntas.map((x, k) => k === i ? p : x) }))
  const mover = (i, d) => setForm(f => {
    const ps = [...f.preguntas]; const j = i + d
    if (j < 0 || j >= ps.length) return f
    ;[ps[i], ps[j]] = [ps[j], ps[i]]
    return { ...f, preguntas: ps }
  })
  const quitar = (i) => setForm(f => ({ ...f, preguntas: f.preguntas.filter((_, k) => k !== i) }))

  async function guardarPlantilla() {
    setError(''); setMsgPlantilla(''); setGuardando(true)
    const r = await guardarComoPlantilla(form, plantillaId)
    setGuardando(false)
    if (!r.ok) { setError(r.error); return }
    setMsgPlantilla('Listo: la próxima vez que elijas "Balance de fin de año", aparece así.')
    onPlantillaGuardada?.(r.id)
  }

  async function guardar(publicar) {
    setError(''); setGuardando(true)
    const r = await guardarCuestionario({ id: form.id, ...form })
    if (!r.ok) { setError(r.error); setGuardando(false); return }
    if (publicar) {
      const c = await cargarCuestionarioCompleto(r.id)
      const p = await publicarCuestionario(c)
      if (!p.ok) { setError(p.error); setGuardando(false); return }
    }
    setGuardando(false)
    onListo(r.id)
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button onClick={onCancelar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888780', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
          Volver
        </button>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '20px', fontWeight: 'normal', color: '#1A1A18', margin: 0 }}>
          {form.id ? 'Editar cuestionario' : 'Nuevo cuestionario'}
        </h2>
      </div>

      {publicado && (
        <div style={{ background: '#FFF3D6', borderRadius: '8px', padding: '10px 12px', fontSize: '12px', color: '#6B4A00', marginBottom: '14px' }}>
          Ya está publicado. Podés corregir textos y agregar preguntas; si quitás una pregunta, se pierden sus respuestas.
        </div>
      )}

      <Campo label="Título">
        <input value={form.titulo} onChange={e => set('titulo', e.target.value)} placeholder="Ej: Balance 2026" style={inputStyle} />
      </Campo>
      <Campo label="Texto de presentación (opcional)">
        <textarea value={form.descripcion || ''} onChange={e => set('descripcion', e.target.value)} rows={2} style={areaStyle}
          placeholder="Lo que ve el cantante arriba, antes de las preguntas" />
      </Campo>

      <div style={{ fontSize: '12px', fontWeight: 500, color: '#5F5E5A', margin: '18px 0 8px' }}>Preguntas ({form.preguntas.length})</div>
      {form.preguntas.map((p, i) => (
        <EditorPregunta key={p._k} p={p} i={i} total={form.preguntas.length} obrasCoro={obrasCoro}
          onCambio={np => setPregunta(i, np)} onMover={d => mover(i, d)} onQuitar={() => quitar(i)} />
      ))}
      <button type="button" onClick={() => set('preguntas', [...form.preguntas, preguntaVacia()])}
        style={{ width: '100%', height: '40px', border: `1px dashed ${VERDE}`, borderRadius: '10px', background: '#F4FBF8', color: VERDE, fontSize: '13px', fontWeight: 500, cursor: 'pointer', marginBottom: '18px' }}>
        + Agregar pregunta
      </button>

      <Campo label="Mensaje al terminar (opcional)">
        <input value={form.mensaje_final || ''} onChange={e => set('mensaje_final', e.target.value)} style={inputStyle}
          placeholder="¡Gracias por responder!" />
      </Campo>

      {error && <div style={{ background: '#FCEBEB', border: '1px solid #E24B4A', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', color: '#501313', marginBottom: '12px' }}>{error}</div>}

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button onClick={() => guardar(false)} disabled={guardando}
          style={{ flex: '1 1 200px', height: '42px', borderRadius: '8px', border: 'none', background: guardando ? '#9FE1CB' : VERDE, color: '#FFFFFF', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
          {guardando ? 'Guardando…' : publicado ? 'Guardar cambios' : 'Guardar'}
        </button>
      </div>
      {!publicado && <div style={{ fontSize: '11px', color: '#B4B2A9', marginTop: '6px' }}>Se guarda sin enviar: nadie más lo ve. Cuando quieras, tocá "📨 Enviar ahora" en la lista de cuestionarios y le llega al coro con una notificación.</div>}

      <div style={{ marginTop: '22px', paddingTop: '16px', borderTop: '1px solid #E8E6DF' }}>
        <button onClick={guardarPlantilla} disabled={guardando}
          style={{ fontSize: '13px', color: '#3D1C6E', background: '#F3EFF8', border: '1px solid #DCD0EE', borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', fontWeight: 500 }}>
          🎄 Guardar como mi plantilla del Balance
        </button>
        <div style={{ fontSize: '11px', color: '#B4B2A9', marginTop: '6px' }}>
          Guarda estas preguntas y textos como tu Balance de fin de año, para usarlos siempre igual. No publica nada.
        </div>
        {msgPlantilla && <div style={{ fontSize: '12px', color: '#0F6E56', marginTop: '8px' }}>✓ {msgPlantilla}</div>}
      </div>
    </div>
  )
}
