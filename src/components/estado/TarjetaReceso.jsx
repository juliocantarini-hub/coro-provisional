import { useNavigate } from 'react-router-dom'
import { SECCIONES_RECESO, TEXTOS_POR_DEFECTO, diasHasta, fechaLarga } from '../../hooks/useEstadoApp'

// Tarjeta del receso en Inicio: mensaje de la dirección, cuenta regresiva hasta la
// vuelta, desafío de entrenamiento y accesos a lo que queda abierto.
// "vistaPrevia" la usa la pantalla de la dirección para mostrar cómo se verá.
export default function TarjetaReceso({ estado, nombre, diasEntrenados = 0, vistaPrevia = false }) {
  const navigate = useNavigate()
  const ir = (ruta) => { if (!vistaPrevia) navigate(ruta) }
  const titulo = estado?.titulo_receso?.trim() || TEXTOS_POR_DEFECTO.titulo_receso
  const mensaje = estado?.mensaje_receso?.trim() || TEXTOS_POR_DEFECTO.mensaje_receso
  const faltan = diasHasta(estado?.regreso)
  const meta = estado?.desafio_dias || 0
  const hecho = Math.min(diasEntrenados, meta)
  const pct = meta ? Math.round((hecho / meta) * 100) : 0
  const secciones = SECCIONES_RECESO.filter(s => (estado?.secciones || []).includes(s.clave))

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #0A4A3A 0%, #0F6E56 60%, #1D9E75 100%)',
        borderRadius: '18px', padding: '24px 22px', color: '#FFFFFF', position: 'relative', overflow: 'hidden',
      }}>
        <div aria-hidden="true" style={{ position: 'absolute', right: '-18px', top: '-22px', fontSize: '110px', opacity: 0.16, lineHeight: 1 }}>☀️</div>
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#9FE1CB', marginBottom: '6px' }}>
          Receso{nombre ? ` · Hola, ${nombre}` : ''}
        </div>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '24px', fontWeight: 'normal', margin: '0 0 8px', position: 'relative' }}>
          {titulo}
        </h2>
        <p style={{ fontSize: '14px', lineHeight: 1.55, margin: 0, color: 'rgba(255,255,255,0.88)', whiteSpace: 'pre-line', position: 'relative', maxWidth: '560px' }}>
          {mensaje}
        </p>

        {estado?.regreso && faltan !== null && faltan > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '18px', background: 'rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px 16px', position: 'relative' }}>
            <div style={{ textAlign: 'center', minWidth: '58px' }}>
              <div style={{ fontFamily: 'Georgia, serif', fontSize: '34px', lineHeight: 1 }}>{faltan}</div>
              <div style={{ fontSize: '11px', color: '#9FE1CB', marginTop: '3px' }}>{faltan === 1 ? 'día' : 'días'}</div>
            </div>
            <div style={{ fontSize: '13px', lineHeight: 1.45 }}>
              {faltan === 1 ? '¡Mañana volvemos!' : 'para volver a cantar juntos'}
              <div style={{ color: '#9FE1CB' }}>{fechaLarga(estado.regreso)}</div>
            </div>
          </div>
        )}
      </div>

      {meta > 0 && (
        <button onClick={() => ir('/entrenamiento')}
          style={{ display: 'block', width: '100%', textAlign: 'left', marginTop: '12px', background: '#FBF3DF', border: '1px solid #E8DBAE', borderRadius: '14px', padding: '14px 16px', cursor: vistaPrevia ? 'default' : 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#6B4A00' }}>
              {hecho >= meta ? '🏆 ¡Desafío cumplido!' : `🎯 Desafío del receso: entrená ${meta} días`}
            </span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#8A6D1D', whiteSpace: 'nowrap' }}>{hecho} / {meta}</span>
          </div>
          <div style={{ height: '8px', background: '#F0E3BE', borderRadius: '4px', marginTop: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: hecho >= meta ? '#1D9E75' : '#E0A526', borderRadius: '4px', transition: 'width 0.4s' }} />
          </div>
          <div style={{ fontSize: '12px', color: '#8A6D1D', marginTop: '8px' }}>
            {hecho >= meta ? 'Seguí entrenando: la voz te lo va a agradecer a la vuelta.'
              : 'Cuenta cada día que completes al menos un ejercicio de Entrenamiento. Entrenar ahora →'}
          </div>
        </button>
      )}

      {secciones.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px', marginTop: '12px' }}>
          {secciones.map(s => (
            <button key={s.clave} onClick={() => ir(s.ruta)}
              style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '14px', cursor: vistaPrevia ? 'default' : 'pointer', textAlign: 'left' }}>
              <div style={{ fontSize: '22px', marginBottom: '6px' }}>{s.emoji}</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A18' }}>{s.label}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
