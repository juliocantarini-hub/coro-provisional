import { TEXTOS_POR_DEFECTO } from '../../hooks/useEstadoApp'

// Lo único que ve un cantante mientras la app está en mantenimiento
export default function PantallaMantenimiento({ estado, onReintentar, onSalir }) {
  const mensaje = estado?.mensaje_mantenimiento?.trim() || TEXTOS_POR_DEFECTO.mensaje_mantenimiento
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px',
      background: 'linear-gradient(160deg, #0A4A3A 0%, #0F6E56 100%)', boxSizing: 'border-box',
    }}>
      <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '32px 26px', maxWidth: '420px', width: '100%', textAlign: 'center', boxShadow: '0 12px 40px rgba(0,0,0,0.25)' }}>
        <div style={{ fontSize: '48px', marginBottom: '8px' }} aria-hidden="true">🛠️</div>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: '22px', color: '#1A1A18', marginBottom: '10px' }}>
          {import.meta.env.VITE_CORO_NOMBRE || 'CORUM'}
        </div>
        <p style={{ fontSize: '15px', lineHeight: 1.6, color: '#3D3C38', margin: '0 0 24px', whiteSpace: 'pre-line' }}>{mensaje}</p>
        <button onClick={onReintentar}
          style={{ width: '100%', height: '44px', borderRadius: '10px', border: 'none', background: '#0F6E56', color: '#FFFFFF', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
          Volver a intentar
        </button>
        <button onClick={onSalir}
          style={{ marginTop: '10px', background: 'none', border: 'none', color: '#888780', fontSize: '13px', cursor: 'pointer' }}>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
