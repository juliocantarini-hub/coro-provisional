import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useEncuestasCantante, useEncuestaPorId } from '../hooks/useEncuestas'
import { useCuestionariosCantante } from '../hooks/useCuestionarios'
import EncuestaWidget from '../components/EncuestaWidget'
import ListaCuestionariosCantante from '../components/cuestionarios/ListaCuestionariosCantante'
import ResponderCuestionario from '../components/cuestionarios/ResponderCuestionario'

function EncuestaCantanteItem({ encuestaId }) {
  const { encuesta, resultados, miVoto, votar } = useEncuestaPorId(encuestaId)

  if (!encuesta) return null

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '16px', marginBottom: '14px' }}>
      <EncuestaWidget
        encuesta={encuesta}
        resultados={resultados}
        miVoto={miVoto}
        votar={votar}
      />
    </div>
  )
}

// Pestañas como en Admin: abre en Encuestas; Cuestionarios muestra cuántos faltan responder
function Pestanas({ activa, onCambio, pendientes }) {
  const tab = (on) => ({
    flex: '0 1 auto', padding: '7px 14px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
    background: on ? '#FFFFFF' : 'transparent', color: on ? '#1A1A18' : '#888780', fontWeight: on ? 600 : 400,
    boxShadow: on ? '0 1px 2px rgba(0,0,0,0.08)' : 'none', display: 'inline-flex', alignItems: 'center', gap: '6px',
  })
  return (
    <div style={{ display: 'inline-flex', gap: '4px', background: '#F1EFE8', borderRadius: '10px', padding: '4px', marginBottom: '18px' }}>
      <button style={tab(activa === 'encuestas')} onClick={() => onCambio('encuestas')}>📊 Encuestas</button>
      <button style={tab(activa === 'cuestionarios')} onClick={() => onCambio('cuestionarios')}>
        📝 Cuestionarios
        {pendientes > 0 && (
          <span style={{ minWidth: '18px', height: '18px', borderRadius: '9px', background: '#D85A30', color: '#FFFFFF', fontSize: '11px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>
            {pendientes}
          </span>
        )}
      </button>
    </div>
  )
}

export default function Encuestas() {
  const { encuestas, cargando: cargandoEncuestas } = useEncuestasCantante()
  const { cuestionarios, cargando: cargandoCuestionarios, recargar: recargarCuestionarios } = useCuestionariosCantante()
  const [params, setParams] = useSearchParams()
  const cuestionarioId = params.get('cuestionario')
  const [pestana, setPestana] = useState(() => {
    try { return sessionStorage.getItem('encuestas_pestana_cantante') || 'encuestas' } catch { return 'encuestas' }
  })
  const cambiarPestana = (p) => { setPestana(p); try { sessionStorage.setItem('encuestas_pestana_cantante', p) } catch { /* sin almacenamiento */ } }

  if (cuestionarioId) {
    return <ResponderCuestionario cuestionarioId={cuestionarioId}
      onVolver={() => { cambiarPestana('cuestionarios'); setParams({}); recargarCuestionarios() }} />
  }

  const enCuestionarios = pestana === 'cuestionarios'
  const cargando = enCuestionarios ? cargandoCuestionarios : cargandoEncuestas
  const lista = enCuestionarios ? cuestionarios : encuestas
  const pendientes = cuestionarios.filter(c => ['abierto', 'prueba'].includes(c.estado) && c.miEstado !== 'enviado').length
  const nombre = enCuestionarios ? 'cuestionario' : 'encuesta'

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '20px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 2px' }}>
          {enCuestionarios ? 'Cuestionarios' : 'Encuestas'}
        </h2>
        <p style={{ fontSize: '12px', color: '#888780', margin: 0 }}>
          {cargando ? 'Cargando...' : `${lista.length} ${nombre}${lista.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      <Pestanas activa={pestana} onCambio={cambiarPestana} pendientes={pendientes} />

      {cargando && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[1, 2].map(i => <div key={i} style={{ height: '90px', background: '#F1EFE8', borderRadius: '12px', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
          <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
        </div>
      )}

      {!cargando && lista.length === 0 && (
        <div style={{ textAlign: 'center', padding: '32px', color: '#888780', fontSize: '13px' }}>
          {enCuestionarios ? 'Todavía no hay cuestionarios.' : 'Todavía no hay encuestas.'}
        </div>
      )}

      {!cargando && enCuestionarios && (
        <ListaCuestionariosCantante cuestionarios={cuestionarios} onAbrir={id => { setParams({ cuestionario: id }); window.scrollTo(0, 0) }} />
      )}

      {!cargando && !enCuestionarios && encuestas.map(e => (
        <EncuestaCantanteItem key={e.id} encuestaId={e.id} />
      ))}
    </div>
  )
}
