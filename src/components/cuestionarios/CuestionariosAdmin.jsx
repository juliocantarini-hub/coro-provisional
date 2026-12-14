import { useState } from 'react'
import {
  useCuestionariosAdmin, plantillaBalance, publicarCuestionario, cambiarEstadoCuestionario,
  duplicarCuestionario, eliminarCuestionario, inicialDesdePlantilla,
} from '../../hooks/useCuestionarios'
import EditorCuestionario from './EditorCuestionario'
import ResultadosCuestionario from './ResultadosCuestionario'

const VERDE = '#0F6E56'
const ESTADOS = {
  borrador: { txt: 'Borrador', color: '#5F5E5A', bg: '#F1EFE8' },
  prueba:   { txt: '🧪 En prueba', color: '#6B4A00', bg: '#FFF3D6' },
  abierto:  { txt: 'Abierto',  color: '#0F6E56', bg: '#E1F5EE' },
  cerrado:  { txt: 'Cerrado',  color: '#712B13', bg: '#FAECE7' },
}
const link = (color = VERDE) => ({ fontSize: '12px', color, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' })

function Tarjeta({ c, integrantes, onResultados, onEditar, onRecargar }) {
  const [confirmar, setConfirmar] = useState(false)
  const [confirmarEnvio, setConfirmarEnvio] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const est = ESTADOS[c.estado]

  async function hacer(fn) {
    setOcupado(true)
    await fn()
    setOcupado(false)
    onRecargar()
  }

  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderLeft: '4px solid #7B5BB0', borderRadius: '12px', padding: '14px 16px', marginBottom: '12px', opacity: ocupado ? 0.6 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', alignItems: 'flex-start' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A18' }}>📝 {c.titulo}</div>
          <div style={{ fontSize: '12px', color: '#888780', marginTop: '3px' }}>
            {c.cantidadPreguntas} preguntas
            {c.estado !== 'borrador' && <> · <b style={{ color: '#1A1A18' }}>{c.enviados}</b> de {integrantes} respondieron{c.aMedias ? ` · ${c.aMedias} sin terminar` : ''}</>}
          </div>
        </div>
        <span style={{ fontSize: '11px', fontWeight: 600, color: est.color, background: est.bg, padding: '3px 9px', borderRadius: '12px', whiteSpace: 'nowrap' }}>{est.txt}</span>
      </div>

      {c.estado === 'prueba' && (
        <div style={{ fontSize: '12px', color: '#6B4A00', background: '#FFF8E6', borderRadius: '8px', padding: '8px 10px', marginTop: '10px', lineHeight: 1.45 }}>
          Lo ves solo vos (y los admins) en la vista <b>Cantante → Encuestas &amp; Q → Cuestionarios</b>. Respondelo para ver cómo queda; el coro no lo ve ni recibe aviso.
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginTop: '12px' }}>
        {c.estado !== 'borrador' && (
          <button onClick={onResultados}
            style={{ fontSize: '12px', color: '#FFFFFF', background: VERDE, border: 'none', borderRadius: '7px', padding: '6px 12px', cursor: 'pointer', fontWeight: 500 }}>
            Ver respuestas
          </button>
        )}
        {c.estado === 'borrador' && !confirmarEnvio && (
          <button onClick={() => hacer(() => cambiarEstadoCuestionario(c.id, 'prueba'))} disabled={ocupado || !c.cantidadPreguntas}
            title="Aparece en tu vista Cantante para responderlo y ver cómo queda. El coro no lo ve."
            style={{ fontSize: '12px', color: '#6B4A00', background: '#FFF3D6', border: '1px solid #F2D48A', borderRadius: '7px', padding: '6px 12px', cursor: 'pointer', fontWeight: 500 }}>
            🧪 Probar en mi perfil
          </button>
        )}
        {['borrador', 'prueba'].includes(c.estado) && !confirmarEnvio && (
          <button onClick={() => setConfirmarEnvio(true)} disabled={ocupado || !c.cantidadPreguntas}
            style={{ fontSize: '12px', color: '#FFFFFF', background: VERDE, border: 'none', borderRadius: '7px', padding: '6px 12px', cursor: 'pointer', fontWeight: 500 }}>
            📨 Enviar ahora
          </button>
        )}
        {['borrador', 'prueba'].includes(c.estado) && confirmarEnvio && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', flexWrap: 'wrap', background: '#E1F5EE', borderRadius: '8px', padding: '5px 8px' }}>
            <span style={{ color: '#04342C' }}>¿Enviarlo al coro? Les llega una notificación.{c.estado === 'prueba' ? ' Tus respuestas de prueba se borran.' : ''}</span>
            <button onClick={() => { setConfirmarEnvio(false); hacer(() => publicarCuestionario(c)) }}
              style={{ color: '#FFFFFF', background: VERDE, border: 'none', borderRadius: '5px', padding: '3px 9px', cursor: 'pointer', fontWeight: 500 }}>Sí, enviar</button>
            <button onClick={() => setConfirmarEnvio(false)}
              style={{ color: '#5F5E5A', background: '#FFFFFF', border: '1px solid #D3D1C7', borderRadius: '5px', padding: '3px 9px', cursor: 'pointer' }}>Todavía no</button>
          </span>
        )}
        <button onClick={onEditar} style={link('#5F5E5A')}>Editar</button>
        {c.estado === 'prueba' && <button onClick={() => hacer(() => cambiarEstadoCuestionario(c.id, 'borrador'))} style={link('#5F5E5A')}>Terminar prueba</button>}
        {c.estado === 'abierto' && <button onClick={() => hacer(() => cambiarEstadoCuestionario(c.id, 'cerrado'))} style={link('#5F5E5A')}>Cerrar</button>}
        {c.estado === 'cerrado' && <button onClick={() => hacer(() => cambiarEstadoCuestionario(c.id, 'abierto'))} style={link('#5F5E5A')}>Reabrir</button>}
        <button onClick={() => hacer(() => duplicarCuestionario(c.id))} style={link('#5F5E5A')} title="Crea una copia en borrador, sin respuestas">Duplicar</button>
        {!confirmar ? (
          <button onClick={() => setConfirmar(true)} style={link('#A32D2D')}>Eliminar</button>
        ) : (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
            <span style={{ color: '#5F5E5A' }}>¿Eliminar{c.enviados + c.aMedias ? ' con todas sus respuestas' : ''}?</span>
            <button onClick={() => hacer(() => eliminarCuestionario(c.id))}
              style={{ color: '#FFFFFF', background: '#A32D2D', border: 'none', borderRadius: '5px', padding: '3px 9px', cursor: 'pointer', fontWeight: 500 }}>Sí, eliminar</button>
            <button onClick={() => setConfirmar(false)}
              style={{ color: '#5F5E5A', background: 'none', border: '1px solid #D3D1C7', borderRadius: '5px', padding: '3px 9px', cursor: 'pointer' }}>Cancelar</button>
          </span>
        )}
      </div>
    </div>
  )
}

export default function CuestionariosAdmin({ pestanas }) {
  const { cuestionarios, plantilla, integrantes, cargando, falta, recargar } = useCuestionariosAdmin()
  const [confirmarBorrarPlantilla, setConfirmarBorrarPlantilla] = useState(false)
  const [pantalla, setPantalla] = useState({ tipo: 'lista' })
  const [elegirInicio, setElegirInicio] = useState(false)

  const volver = () => { setPantalla({ tipo: 'lista' }); recargar() }

  if (pantalla.tipo === 'editor') {
    return <EditorCuestionario id={pantalla.id} inicial={pantalla.inicial} onCancelar={volver}
      plantillaId={plantilla?.id} onPlantillaGuardada={() => recargar()}
      onListo={() => volver()} />
  }
  if (pantalla.tipo === 'resultados') {
    return <ResultadosCuestionario id={pantalla.id} onVolver={volver} />
  }

  return (
    <div>
      {/* Misma cabecera que la pestaña Encuestas: título, cantidad y botón; abajo las pestañas */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '20px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 2px' }}>
            Cuestionarios
          </h2>
          <p style={{ fontSize: '12px', color: '#888780', margin: 0 }}>
            {cargando ? 'Cargando...' : `${cuestionarios.length} cuestionario${cuestionarios.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button onClick={() => setElegirInicio(v => !v)} disabled={falta}
          style={{ background: VERDE, color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px', opacity: falta ? 0.5 : 1 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
          Nuevo cuestionario
        </button>
      </div>

      {pestanas}

      {elegirInicio && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '18px' }}>
          <div style={{ background: '#F3EFF8', border: '1px solid #DCD0EE', borderRadius: '12px', overflow: 'hidden' }}>
            <button onClick={async () => {
                setElegirInicio(false)
                setPantalla({ tipo: 'editor', inicial: plantilla ? await inicialDesdePlantilla(plantilla.id) : plantillaBalance() })
              }}
              style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '14px', cursor: 'pointer' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#3D1C6E' }}>🎄 Balance de fin de año</div>
              <div style={{ fontSize: '12px', color: '#5F5E5A', marginTop: '4px', lineHeight: 1.4 }}>
                {plantilla
                  ? <>Tu versión · {plantilla.cantidadPreguntas} preguntas. Las podés cambiar antes de publicar.</>
                  : <>10 preguntas listas: cómo se sintieron, qué disfrutaron, obra favorita, qué mejorar, qué cantar… Las podés cambiar.</>}
              </div>
            </button>
            {plantilla && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', padding: '0 14px 12px', fontSize: '11px' }}>
                <button onClick={() => { setElegirInicio(false); setPantalla({ tipo: 'editor', inicial: plantillaBalance() }) }}
                  style={{ fontSize: '11px', color: '#5B3B8C', background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>
                  Usar la original de CORUM
                </button>
                {!confirmarBorrarPlantilla ? (
                  <button onClick={() => setConfirmarBorrarPlantilla(true)}
                    style={{ fontSize: '11px', color: '#A32D2D', background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>
                    Borrar mi versión
                  </button>
                ) : (
                  <span style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ color: '#5F5E5A' }}>¿Volver a la original?</span>
                    <button onClick={async () => { await eliminarCuestionario(plantilla.id); setConfirmarBorrarPlantilla(false); recargar() }}
                      style={{ fontSize: '11px', color: '#FFFFFF', background: '#A32D2D', border: 'none', borderRadius: '5px', padding: '2px 8px', cursor: 'pointer' }}>Sí</button>
                    <button onClick={() => setConfirmarBorrarPlantilla(false)}
                      style={{ fontSize: '11px', color: '#5F5E5A', background: 'none', border: '1px solid #D3D1C7', borderRadius: '5px', padding: '2px 8px', cursor: 'pointer' }}>No</button>
                  </span>
                )}
              </div>
            )}
          </div>
          <button onClick={() => { setElegirInicio(false); setPantalla({ tipo: 'editor' }) }}
            style={{ textAlign: 'left', background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px', padding: '14px', cursor: 'pointer' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A18' }}>✏️ En blanco</div>
            <div style={{ fontSize: '12px', color: '#5F5E5A', marginTop: '4px', lineHeight: 1.4 }}>Armás tus propias preguntas desde cero.</div>
          </button>
        </div>
      )}

      {falta && (
        <div style={{ background: '#FFF3D6', borderRadius: '10px', padding: '12px 14px', fontSize: '13px', color: '#6B4A00' }}>
          Falta preparar la base para los cuestionarios (archivo <code>supabase/cuestionarios.sql</code>).
        </div>
      )}

      {cargando && !falta && <div style={{ height: '90px', background: '#F1EFE8', borderRadius: '12px' }} />}

      {!cargando && !falta && cuestionarios.length === 0 && !elegirInicio && (
        <div style={{ textAlign: 'center', padding: '32px', color: '#888780', fontSize: '13px' }}>
          No hay cuestionarios todavía. Creá el primero.
          <div style={{ fontSize: '12px', color: '#B4B2A9', marginTop: '6px' }}>
            Varias preguntas a la vez, con nombre. Cada cantante ve solo sus respuestas; los resultados los ves vos.
          </div>
        </div>
      )}

      {!cargando && cuestionarios.map(c => (
        <Tarjeta key={c.id} c={c} integrantes={integrantes} onRecargar={recargar}
          onResultados={() => setPantalla({ tipo: 'resultados', id: c.id })}
          onEditar={() => setPantalla({ tipo: 'editor', id: c.id })} />
      ))}
    </div>
  )
}
