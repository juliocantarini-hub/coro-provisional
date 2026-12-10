const ESTADO = {
  pendiente: { txt: 'Para responder', color: '#D85A30', bg: '#FAECE7' },
  a_medias:  { txt: 'Sin terminar',   color: '#8A5A00', bg: '#FFF3D6' },
  enviado:   { txt: '✓ Respondido',   color: '#0F6E56', bg: '#E1F5EE' },
}

// Tarjetas de cuestionarios en la pantalla Encuestas del cantante
export default function ListaCuestionariosCantante({ cuestionarios, onAbrir }) {
  if (!cuestionarios?.length) return null

  return (
    <div style={{ marginBottom: '22px' }}>
      <div style={{ fontSize: '11px', fontWeight: 600, color: '#888780', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
        Cuestionarios
      </div>
      {cuestionarios.map(c => {
        const est = c.estado === 'cerrado' && c.miEstado !== 'enviado' ? { txt: 'Cerrado', color: '#888780', bg: '#F1EFE8' } : ESTADO[c.miEstado]
        return (
          <button key={c.id} onClick={() => onAbrir(c.id)}
            style={{
              width: '100%', textAlign: 'left', background: '#FFFFFF', border: '1px solid #E8E6DF', borderLeft: '4px solid #7B5BB0',
              borderRadius: '12px', padding: '14px 16px', marginBottom: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
            }}>
            <div style={{ fontSize: '24px', flexShrink: 0 }}>📝</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A18', marginBottom: '3px' }}>{c.titulo}</div>
              <div style={{ fontSize: '12px', color: '#888780' }}>
                {c.cantidadPreguntas} preguntas · unos {Math.max(2, Math.round(c.cantidadPreguntas * 0.6))} minutos
              </div>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color: est.color, background: est.bg, padding: '4px 9px', borderRadius: '12px', whiteSpace: 'nowrap', flexShrink: 0 }}>
              {est.txt}
            </span>
          </button>
        )
      })}
    </div>
  )
}
