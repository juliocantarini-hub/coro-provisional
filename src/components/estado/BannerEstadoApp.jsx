import { useNavigate } from 'react-router-dom'
import { SECCIONES_RECESO, fechaLarga } from '../../hooks/useEstadoApp'

// Franja para la dirección cuando la app no está en modo normal
export default function BannerEstadoApp({ estado, modo, vistaCantante = false }) {
  const navigate = useNavigate()
  if (modo === 'normal') return null
  const receso = modo === 'receso'
  const ven = ['Inicio', ...SECCIONES_RECESO.filter(s => (estado?.secciones || []).includes(s.clave)).map(s => s.label), 'Mi perfil']
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap',
      background: receso ? '#FBF3DF' : '#FCEBEB', border: `1px solid ${receso ? '#E8DBAE' : '#F2C4C4'}`,
      borderRadius: '12px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px',
      color: receso ? '#6B4A00' : '#7A1F1F',
    }}>
      <span style={{ flex: 1, minWidth: '200px', lineHeight: 1.45 }}>
        {receso
          ? (vistaCantante
            ? <>☀️ <b>Vista de cantante en receso:</b> ves lo mismo que ellos. Para el resto de la app, pasá a Admin.</>
            : <>☀️ <b>App en receso</b>{estado?.regreso ? <> hasta el {fechaLarga(estado.regreso).toLowerCase()}</> : null}. Los cantantes ven: {ven.join(', ')}.</>)
          : <>🛠️ <b>App en mantenimiento.</b> Los cantantes solo ven el cartel; vos seguís usando todo.</>}
      </span>
      <button onClick={() => navigate('/admin/estado-app')}
        style={{ background: '#FFFFFF', border: '1px solid rgba(0,0,0,0.12)', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', color: 'inherit' }}>
        Cambiar
      </button>
    </div>
  )
}
