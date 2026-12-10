import { useState } from 'react'
import { useResultadosCuestionario, tieneRespuesta, textoRespuesta, tipoLabel, descargarCSV } from '../../hooks/useCuestionarios'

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
          return <Barra key={v} etiqueta={`${['😞', '🙁', '😐', '🙂', '😄'][v - 1]} ${v}`} cantidad={quienes.length} total={con.length} nombres={quienes.map(r => r.nombre)} />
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

function RespuestasPersona({ r, preguntas }) {
  const [abierta, setAbierta] = useState(false)
  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', marginBottom: '8px', overflow: 'hidden' }}>
      <button onClick={() => setAbierta(a => !a)}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', gap: '10px' }}>
        <span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A18' }}>{r.nombre}</span>
          <span style={{ fontSize: '12px', color: '#888780', textTransform: 'capitalize' }}>{r.voz ? ` · ${r.voz}` : ''}</span>
        </span>
        <span style={{ fontSize: '11px', color: r.enviado_en ? VERDE : '#8A5A00', whiteSpace: 'nowrap' }}>
          {r.enviado_en ? `✓ ${fecha(r.enviado_en)}` : 'Sin terminar'} {abierta ? '▴' : '▾'}
        </span>
      </button>
      {abierta && (
        <div style={{ padding: '0 16px 14px', borderTop: '1px solid #F1EFE8' }}>
          {preguntas.map((p, i) => (
            <div key={p.id} style={{ paddingTop: '10px' }}>
              <div style={{ fontSize: '12px', color: '#888780' }}>{i + 1}. {p.texto}</div>
              <div style={{ fontSize: '13px', color: tieneRespuesta(r.respuestas?.[p.id]) ? '#2C2C2A' : '#B4B2A9', whiteSpace: 'pre-wrap', marginTop: '2px' }}>
                {p.tipo === 'escala' && tieneRespuesta(r.respuestas?.[p.id])
                  ? `${r.respuestas[p.id]} de 5 ${['😞', '🙁', '😐', '🙂', '😄'][Number(r.respuestas[p.id]) - 1] || ''}`
                  : (textoRespuesta(r.respuestas?.[p.id]) || 'Sin responder')}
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
            {cuestionario.estado === 'abierto' ? 'Abierto' : cuestionario.estado === 'cerrado' ? 'Cerrado' : 'Borrador'} · {preguntas.length} preguntas
          </div>
        </div>
        <button onClick={() => descargarCSV(datos)} disabled={!respuestas.length}
          style={{ fontSize: '12px', color: VERDE, background: '#E1F5EE', border: 'none', borderRadius: '8px', padding: '8px 12px', cursor: respuestas.length ? 'pointer' : 'default', fontWeight: 500, opacity: respuestas.length ? 1 : 0.5 }}>
          ↓ Descargar (Excel / CSV)
        </button>
      </div>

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
