import { useNavigate } from 'react-router-dom'
import { useCuestionariosPendientes } from '../../hooks/useCuestionarios'

// Tarjeta en Inicio: aparece solo si hay un cuestionario abierto que todavía no envié
export default function CuestionarioPendienteInicio() {
  const navigate = useNavigate()
  const { pendientes, cargando } = useCuestionariosPendientes()
  if (cargando || !pendientes.length) return null
  const c = pendientes[0]

  return (
    <button onClick={() => navigate(`/encuestas?cuestionario=${c.id}`)}
      style={{
        width: '100%', textAlign: 'left', background: '#F3EFF8', border: '1px solid #DCD0EE', borderRadius: '14px',
        padding: '16px 18px', marginBottom: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px',
      }}>
      <div style={{ fontSize: '28px', flexShrink: 0 }}>📝</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '11px', fontWeight: 600, color: '#5B3B8C', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {c.miEstado === 'a_medias' ? 'Cuestionario sin terminar' : 'Cuestionario para responder'}
        </div>
        <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A18', marginTop: '2px' }}>{c.titulo}</div>
        <div style={{ fontSize: '12px', color: '#5F5E5A', marginTop: '2px' }}>
          {c.cantidadPreguntas} preguntas{pendientes.length > 1 ? ` · y ${pendientes.length - 1} más` : ''}
        </div>
      </div>
      <span style={{ fontSize: '13px', color: '#5B3B8C', fontWeight: 600, whiteSpace: 'nowrap' }}>Responder →</span>
    </button>
  )
}
