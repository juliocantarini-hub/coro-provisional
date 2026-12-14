import { useState } from 'react'
import { useResultadosCuestionario, tieneRespuesta, tipoLabel, descargarCSV, palabrasEscala } from '../../hooks/useCuestionarios'
import { imprimirCuestionario } from '../../lib/pdfCuestionario'

const VERDE = '#0F6E56'
const CUERDAS = ['soprano', 'mezzo', 'contralto', 'tenor', 'baritono', 'bajo']
const nombreCuerda = (v) => ({ soprano: 'Sopranos', mezzo: 'Mezzos', contralto: 'Contraltos', tenor: 'Tenores', baritono: 'Barítonos', bajo: 'Bajos' }[v] || 'Otros')
const fecha = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })

function Barra({ etiqueta, cantidad, total, color = VERDE, nombres }) {
  const pct = total ? Math.round((cantidad / total) * 100) : 0
  const [ver, setVer] = useState(false)
  return (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#2C2C2A', marginBottom: '3px', gap: '8px' }}>
        <span style={{ minWidth: 0 }}>{etiqueta}</span>
        <span style={{ color: '#888780', whiteSpace: 'nowrap' }}>
          {pct}% ({cantidad})
          {nombres?.length > 0 && (
            <button onClick={() => setVer(v => !v)} style={{ marginLeft: '6px', fontSize: '11px', color: VERDE, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
              {ver ? 'ocultar' : 'quiénes'}
            </button>
          )}
        </span>
      </div>
      <div style={{ height: '8px', background: '#F1EFE8', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '4px' }} />
      </div>
      {ver && <div style={{ fontSize: '12px', color: '#5F5E5A', marginTop: '4px' }}>{nombres.join(', ')}</div>}
    </div>
  )
}

function ResultadoPregunta({ p, numero, respuestas }) {
  const con = respuestas.filter(r => tieneRespuesta(r.respuestas?.[p.id]))
  const valor = (r) => r.respuestas[p.id]

  let cuerpo
  if (p.tipo === 'texto') {
    cuerpo = con.length === 0 ? null : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {con.map(r => (
          <div key={r.id} style={{ background: '#F8F7F3', borderRadius: '8px', padding: '10px 12px' }}>
            <div style={{ fontSize: '13px', color: '#2C2C2A', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{valor(r)}</div>
            <div style={{ fontSize: '11px', color: '#888780', marginTop: '4px' }}>— {r.nombre}{r.voz ? ` · ${r.voz}` : ''}</div>
          </div>
        ))}
      </div>
    )
  } else if (p.tipo === 'escala') {
    const nums = con.map(r => Number(valor(r))).filter(n => n >= 1 && n <= 5)
    const prom = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0
    const porCuerda = CUERDAS.map(cu => {
      const n = con.filter(r => (r.voz || '').toLowerCase() === cu).map(r => Number(valor(r)))
      return n.length ? { cu, prom: n.reduce((a, b) => a + b, 0) / n.length, n: n.length } : null
    }).filter(Boolean)
    cuerpo = con.length === 0 ? null : (
      <>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '10px' }}>
          <span style={{ fontSize: '30px', fontWeight: 700, color: VERDE }}>{prom.toFixed(1).replace('.', ',')}</span>
          <span style={{ fontSize: '12px', color: '#888780' }}>promedio sobre 5</span>
        </div>
        {[5, 4, 3, 2, 1].map(v => {
          const quienes = con.filter(r => Number(valor(r)) === v)
          return <Barra key={v} etiqueta={`${['😞', '🙁', '😐', '🙂', '😄'][v - 1]} ${v} · ${palabrasEscala(p)[v - 1]}`} cantidad={quienes.length} total={con.length} nombres={quienes.map(r => r.nombre)} />
        })}
        {porCuerda.length > 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            {porCuerda.map(x => (
              <span key={x.cu} style={{ fontSize: '12px', background: '#F1EFE8', color: '#5F5E5A', padding: '4px 9px', borderRadius: '12px' }}>
                {nombreCuerda(x.cu)}: <b>{x.prom.toFixed(1).replace('.', ',')}</b>
              </span>
            ))}
          </div>
        )}
      </>
    )
  } else {
    // opcion, sino, multiple, obras: conteo por opción
    const conteo = {}
    for (const r of con) {
      const vals = Array.isArray(valor(r)) ? valor(r) : [valor(r)]
      for (const v of vals) (conteo[v] = conteo[v] || []).push(r.nombre)
    }
    const base = p.tipo === 'sino' ? ['Sí', 'No'] : (p.opciones || [])
    const orden = [...base.filter(o => conteo[o]), ...Object.keys(conteo).filter(o => !base.includes(o))]
      .sort((a, b) => (conteo[b]?.length || 0) - (conteo[a]?.length || 0))
    const sinVotos = base.filter(o => !conteo[o])
    cuerpo = con.length === 0 ? null : (
      <>
        {orden.map(o => <Barra key={o} etiqueta={o} cantidad={conteo[o].length} total={con.length} nombres={conteo[o]} />)}
        {sinVotos.length > 0 && <div style={{ fontSize: '11px', color: '#B4B2A9', marginTop: '6px' }}>Nadie eligió: {sinVotos.join(', ')}</div>}
      </>
    )
  }

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
      <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A18', marginBottom: '2px' }}>
        <span style={{ color: '#B4B2A9', fontWeight: 500, marginRight: '6px' }}>{numero}.</span>{p.texto}
      </div>
      <div style={{ fontSize: '11px', color: '#888780', marginBottom: '12px' }}>{tipoLabel(p.tipo)} · {con.length} {con.length === 1 ? 'respuesta' : 'respuestas'}</div>
      {cuerpo || <div style={{ fontSize: '12px', color: '#B4B2A9' }}>Todavía no hay respuestas.</div>}
    </div>
  )
}

const VOCES_COLOR = {
  soprano:   { bg: '#FAECE7', color: '#712B13' },
  mezzo:     { bg: '#FBEFF3', color: '#6E1C3D' },
  contralto: { bg: '#F3EFF8', color: '#3D1C6E' },
  tenor:     { bg: '#E6F1FB', color: '#042C53' },
  baritono:  { bg: '#E9F0F7', color: '#1C3A5A' },
  bajo:      { bg: '#E1F5EE', color: '#04342C' },
}
const colorVoz = (v) => VOCES_COLOR[(v || '').toLowerCase()] || { bg: '#F1EFE8', color: '#5F5E5A' }
const iniciales = (n) => (n || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase()
const CARAS = ['😞', '🙁', '😐', '🙂', '😄']

// Una respuesta, mostrada según el tipo de pregunta
function ValorRespuesta({ p, valor }) {
  if (!tieneRespuesta(valor)) return <div style={{ fontSize: '13px', color: '#B4B2A9', fontStyle: 'italic' }}>Sin responder</div>

  if (p.tipo === 'escala') {
    const n = Number(valor)
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          {[1, 2, 3, 4, 5].map(v => (
            <span key={v} style={{
              width: '30px', height: '30px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: v === n ? '18px' : '13px', background: v === n ? '#E1F5EE' : '#F8F7F3',
              border: `1px solid ${v === n ? VERDE : 'transparent'}`, color: '#B4B2A9', fontWeight: 600,
            }}>{v === n ? CARAS[v - 1] : v}</span>
          ))}
        </div>
        <span style={{ fontSize: '13px', color: VERDE, fontWeight: 600 }}>{n} de 5 · {palabrasEscala(p)[n - 1]}</span>
      </div>
    )
  }
  if (p.tipo === 'texto') {
    return (
      <div style={{ fontSize: '14px', color: '#2C2C2A', lineHeight: 1.55, whiteSpace: 'pre-wrap', borderLeft: '3px solid #DCD0EE', paddingLeft: '12px' }}>
        {valor}
      </div>
    )
  }
  const lista = Array.isArray(valor) ? valor : [valor]
  const icono = p.tipo === 'obras' ? '♪ ' : ''
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      {lista.map(v => (
        <span key={v} style={{
          fontSize: '13px', padding: '5px 12px', borderRadius: '16px', fontWeight: 500,
          background: p.tipo === 'obras' ? '#F3EFF8' : '#E1F5EE', color: p.tipo === 'obras' ? '#3D1C6E' : '#04342C',
        }}>{icono}{v}</span>
      ))}
    </div>
  )
}

function RespuestasPersona({ r, preguntas }) {
  const [abierta, setAbierta] = useState(false)
  const cv = colorVoz(r.voz)
  const respondidas = preguntas.filter(p => tieneRespuesta(r.respuestas?.[p.id])).length

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '14px', marginBottom: '10px', overflow: 'hidden', boxShadow: abierta ? '0 2px 10px rgba(0,0,0,0.05)' : 'none' }}>
      <button onClick={() => setAbierta(a => !a)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ width: '40px', height: '40px', borderRadius: '50%', background: cv.bg, color: cv.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, flexShrink: 0 }}>
          {iniciales(r.nombre)}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: '15px', fontWeight: 600, color: '#1A1A18' }}>{r.nombre}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
            {r.voz && <span style={{ fontSize: '11px', fontWeight: 600, color: cv.color, background: cv.bg, padding: '2px 8px', borderRadius: '10px', textTransform: 'capitalize' }}>{r.voz}</span>}
            <span style={{ fontSize: '12px', color: '#888780' }}>{respondidas} de {preguntas.length} respondidas</span>
          </span>
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 9px', borderRadius: '10px', whiteSpace: 'nowrap',
            color: r.enviado_en ? VERDE : '#8A5A00', background: r.enviado_en ? '#E1F5EE' : '#FFF3D6' }}>
            {r.enviado_en ? `✓ ${fecha(r.enviado_en)}` : 'Sin terminar'}
          </span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#888780" style={{ transform: abierta ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>
            <path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>
          </svg>
        </span>
      </button>

      {abierta && (
        <div style={{ padding: '4px 16px 16px', background: '#FCFBF9', borderTop: '1px solid #F1EFE8' }}>
          {preguntas.map((p, i) => (
            <div key={p.id} style={{ display: 'flex', gap: '12px', padding: '14px 0', borderBottom: i < preguntas.length - 1 ? '1px solid #F1EFE8' : 'none' }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#F1EFE8', color: '#888780', fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                {i + 1}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#5F5E5A', marginBottom: '8px', lineHeight: 1.4 }}>{p.texto}</div>
                <ValorRespuesta p={p} valor={r.respuestas?.[p.id]} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ResultadosCuestionario({ id, onVolver }) {
  const { datos, cargando } = useResultadosCuestionario(id)
  const [vista, setVista] = useState('pregunta')
  const [verFaltan, setVerFaltan] = useState(false)
  const [verImprimir, setVerImprimir] = useState(false)
  const [conNombres, setConNombres] = useState(true)
  const [avisoImprimir, setAvisoImprimir] = useState('')

  if (cargando) return <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando…</div>
  if (!datos) return <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>No se encontró el cuestionario.</div>

  const { cuestionario, preguntas, respuestas, faltan } = datos
  const enviadas = respuestas.filter(r => r.enviado_en)
  const total = enviadas.length + faltan.length
  const tab = (on) => ({
    flex: 1, height: '34px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
    background: on ? '#FFFFFF' : 'transparent', color: on ? '#1A1A18' : '#888780', fontWeight: on ? 600 : 400,
    boxShadow: on ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
  })

  return (
    <div style={{ maxWidth: '720px' }}>
      <button onClick={onVolver}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888780', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', padding: 0, marginBottom: '14px' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Cuestionarios
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 2px' }}>{cuestionario.titulo}</h2>
          <div style={{ fontSize: '12px', color: '#888780' }}>
            {cuestionario.estado === 'abierto' ? 'Abierto' : cuestionario.estado === 'cerrado' ? 'Cerrado' : cuestionario.estado === 'prueba' ? 'En prueba (respuestas de prueba)' : 'Borrador'} · {preguntas.length} preguntas
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={() => setVerImprimir(v => !v)}
            style={{ fontSize: '12px', color: '#3D1C6E', background: '#F3EFF8', border: 'none', borderRadius: '8px', padding: '8px 12px', cursor: 'pointer', fontWeight: 500 }}>
            🖨 Imprimir / PDF
          </button>
          <button onClick={() => descargarCSV(datos)} disabled={!respuestas.length}
            style={{ fontSize: '12px', color: VERDE, background: '#E1F5EE', border: 'none', borderRadius: '8px', padding: '8px 12px', cursor: respuestas.length ? 'pointer' : 'default', fontWeight: 500, opacity: respuestas.length ? 1 : 0.5 }}>
            ↓ Descargar (Excel / CSV)
          </button>
        </div>
      </div>

      {verImprimir && (
        <div style={{ background: '#FFFFFF', border: '1px solid #DCD0EE', borderRadius: '12px', padding: '14px 16px', marginBottom: '14px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A18', marginBottom: '4px' }}>¿Qué querés imprimir?</div>
          <div style={{ fontSize: '11px', color: '#888780', marginBottom: '10px' }}>Se abre la ventana de impresión: ahí podés elegir la impresora o "Guardar como PDF".</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[['pregunta', 'Resumen por pregunta'], ['persona', 'Respuestas de cada uno'], ['todo', 'Todo']].map(([que, label]) => (
              <button key={que}
                onClick={() => {
                  const ok = imprimirCuestionario(datos, { que, conNombres, nombreCoro: import.meta.env.VITE_CORO_NOMBRE || '' })
                  setAvisoImprimir(ok ? '' : 'El navegador bloqueó la ventana nueva. Permití las ventanas emergentes para esta página y probá de nuevo.')
                }}
                style={{ fontSize: '12px', color: '#FFFFFF', background: '#5B3B8C', border: 'none', borderRadius: '8px', padding: '7px 12px', cursor: 'pointer', fontWeight: 500 }}>
                {label}
              </button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#5F5E5A', marginTop: '10px', cursor: 'pointer', width: 'fit-content' }}>
            <input type="checkbox" checked={conNombres} onChange={e => setConNombres(e.target.checked)} />
            En el resumen, mostrar quién eligió cada opción
          </label>
          {avisoImprimir && <div style={{ fontSize: '12px', color: '#A32D2D', marginTop: '8px' }}>{avisoImprimir}</div>}
        </div>
      )}

      {/* Avance */}
      <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '14px 16px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', color: '#1A1A18' }}><b style={{ fontSize: '20px', color: VERDE }}>{enviadas.length}</b> de {total} respondieron</span>
          {faltan.length > 0 && (
            <button onClick={() => setVerFaltan(v => !v)} style={{ fontSize: '12px', color: VERDE, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
              {verFaltan ? 'Ocultar' : `Ver quiénes faltan (${faltan.length})`}
            </button>
          )}
        </div>
        <div style={{ height: '8px', background: '#F1EFE8', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${total ? (enviadas.length / total) * 100 : 0}%`, height: '100%', background: VERDE }} />
        </div>
        {verFaltan && (
          <div style={{ fontSize: '12px', color: '#5F5E5A', marginTop: '10px', lineHeight: 1.7 }}>
            {faltan.map((f, i) => (
              <span key={f.nombre + i}>{i > 0 && ', '}{f.nombre}{f.aMedias && <span style={{ color: '#8A5A00' }}> (empezó)</span>}</span>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '4px', background: '#F1EFE8', borderRadius: '10px', padding: '4px', marginBottom: '14px' }}>
        <button style={tab(vista === 'pregunta')} onClick={() => setVista('pregunta')}>Por pregunta</button>
        <button style={tab(vista === 'persona')} onClick={() => setVista('persona')}>Por persona</button>
      </div>

      {vista === 'pregunta' && preguntas.map((p, i) => (
        <ResultadoPregunta key={p.id} p={p} numero={i + 1} respuestas={enviadas} />
      ))}
      {vista === 'persona' && (
        respuestas.length === 0
          ? <div style={{ textAlign: 'center', padding: '24px', color: '#888780', fontSize: '13px' }}>Todavía nadie respondió.</div>
          : respuestas.map(r => <RespuestasPersona key={r.id} r={r} preguntas={preguntas} />)
      )}
      {vista === 'pregunta' && respuestas.some(r => !r.enviado_en) && (
        <div style={{ fontSize: '11px', color: '#B4B2A9' }}>Los resultados por pregunta cuentan solo las respuestas enviadas. Las que quedaron sin terminar se ven en "Por persona".</div>
      )}
    </div>
  )
}
