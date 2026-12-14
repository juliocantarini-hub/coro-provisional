// Un campo para responder una pregunta del cuestionario (o para mostrarla en solo lectura)
import { CARAS_ESCALA, palabrasEscala } from '../../hooks/useCuestionarios'

const VERDE = '#0F6E56'

function Chip({ activo, onClick, children, deshabilitado }) {
  return (
    <button type="button" onClick={onClick} disabled={deshabilitado}
      style={{
        padding: '8px 14px', borderRadius: '20px', fontSize: '13px', cursor: deshabilitado ? 'default' : 'pointer',
        border: `1px solid ${activo ? VERDE : '#D3D1C7'}`, background: activo ? '#E1F5EE' : '#FFFFFF',
        color: activo ? '#04342C' : '#5F5E5A', fontWeight: activo ? 600 : 400, textAlign: 'left',
      }}>
      {activo ? '✓ ' : ''}{children}
    </button>
  )
}

export default function CampoPregunta({ pregunta, numero, valor, onCambio, obras = [], soloLectura = false, marcarFalta = false }) {
  const p = pregunta
  const lista = (v) => (Array.isArray(v) ? v : [])
  const alternar = (op) => {
    const actual = lista(valor)
    onCambio(actual.includes(op) ? actual.filter(x => x !== op) : [...actual, op])
  }
  const elegidasDireccion = (p.opciones || []).filter(Boolean)
  const base = p.tipo === 'obras' ? (elegidasDireccion.length ? elegidasDireccion : obras)
    : p.tipo === 'sino' ? ['Sí', 'No'] : (p.opciones || [])
  // Si ya había elegido algo que después se quitó de la lista, se sigue mostrando
  const elegidas = Array.isArray(valor) ? valor : (typeof valor === 'string' && valor ? [valor] : [])
  const opciones = [...base, ...elegidas.filter(x => !base.includes(x))]

  return (
    <div style={{
      background: '#FFFFFF', border: `1px solid ${marcarFalta ? '#E24B4A' : '#E8E6DF'}`, borderRadius: '12px',
      padding: '16px', marginBottom: '12px',
    }}>
      <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A18', marginBottom: p.ayuda ? '3px' : '10px', lineHeight: 1.4 }}>
        <span style={{ color: '#B4B2A9', fontWeight: 500, marginRight: '6px' }}>{numero}.</span>
        {p.texto}
        {p.obligatoria && <span style={{ color: '#D85A30', marginLeft: '4px' }} title="Obligatoria">*</span>}
      </div>
      {p.ayuda && <div style={{ fontSize: '12px', color: '#888780', marginBottom: '10px' }}>{p.ayuda}</div>}

      {p.tipo === 'texto' && (
        soloLectura
          ? <div style={{ fontSize: '13px', color: valor ? '#2C2C2A' : '#B4B2A9', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{valor || 'Sin responder'}</div>
          : <textarea value={valor || ''} onChange={e => onCambio(e.target.value)} rows={3}
              placeholder="Escribí tu respuesta…"
              style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #D3D1C7', borderRadius: '8px', padding: '10px 12px', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical', outline: 'none', color: '#1A1A18' }} />
      )}

      {p.tipo === 'escala' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '6px' }}>
          {palabrasEscala(p).map((txt, i) => ({ v: i + 1, cara: CARAS_ESCALA[i], txt })).map(e => {
            const activo = Number(valor) === e.v
            return (
              <button key={e.v} type="button" disabled={soloLectura} onClick={() => onCambio(e.v)}
                style={{
                  padding: '8px 2px', borderRadius: '10px', cursor: soloLectura ? 'default' : 'pointer',
                  border: `1px solid ${activo ? VERDE : '#E8E6DF'}`, background: activo ? '#E1F5EE' : '#FFFFFF',
                  opacity: soloLectura && !activo ? 0.45 : 1, minWidth: 0,
                }}>
                <div style={{ fontSize: '22px', lineHeight: 1 }}>{e.cara}</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: activo ? VERDE : '#5F5E5A', marginTop: '4px' }}>{e.v}</div>
                <div style={{ fontSize: '10px', color: '#888780', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.txt}</div>
              </button>
            )
          })}
        </div>
      )}

      {['opcion', 'sino'].includes(p.tipo) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {opciones.map(op => (
            <Chip key={op} activo={valor === op} deshabilitado={soloLectura} onClick={() => onCambio(valor === op ? null : op)}>{op}</Chip>
          ))}
        </div>
      )}

      {['multiple', 'obras'].includes(p.tipo) && (
        <>
          {!soloLectura && <div style={{ fontSize: '11px', color: '#B4B2A9', marginBottom: '6px' }}>Podés elegir más de una.</div>}
          {opciones.length === 0
            ? <div style={{ fontSize: '12px', color: '#B4B2A9' }}>No hay obras cargadas.</div>
            : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {opciones.map(op => (
                  <Chip key={op} activo={lista(valor).includes(op)} deshabilitado={soloLectura} onClick={() => alternar(op)}>{op}</Chip>
                ))}
              </div>
            )}
        </>
      )}

      {marcarFalta && <div style={{ fontSize: '12px', color: '#A32D2D', marginTop: '8px' }}>Esta pregunta es obligatoria.</div>}
    </div>
  )
}
