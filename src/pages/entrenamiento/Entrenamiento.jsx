import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useEjerciciosEntrenamiento, useEjerciciosHoy } from '../../hooks/useEntrenamiento'
import EjercicioPlayer from '../../components/EjercicioPlayer'
import PianoInteractivo, { BotonPiano } from '../../components/PianoInteractivo'
import { usePartituras, usePartitura } from '../../hooks/usePartituras'
import PartituraPlayer from '../../components/PartituraPlayer'
import RitmoEntrenamiento from '../../components/RitmoEntrenamiento'
import AuditivaEntrenamiento from '../../components/AuditivaEntrenamiento'
import BotonVolver from '../../components/BotonVolver'
import { useRitmoProgreso } from '../../hooks/useRitmoProgreso'
import { useRitmoDictadoProgreso } from '../../hooks/useRitmoDictadoProgreso'
import { useAuditivaProgreso } from '../../hooks/useAuditivaProgreso'
import TeoriaEntrenamiento from '../../components/teoria/TeoriaEntrenamiento'
import { useTeoriaProgreso } from '../../hooks/useTeoriaProgreso'
import { COLOR_TEORIA, FONDO_TEORIA } from '../../lib/teoria'
import { MOSTRAR_PRACTICA_AUDITIVA, MOSTRAR_DICTADO_RITMICO } from '../../lib/funcionesEntrenamiento'
import { useEstadoApp } from '../../hooks/useEstadoApp'
import { useMiDesafio } from '../../hooks/useDesafioReceso'

// Receso con desafío: cuántos días lleva
function DesafioChip() {
  const { estado, modo } = useEstadoApp()
  const activo = modo === 'receso' && !!estado?.desafio_dias
  const { dias, cargando } = useMiDesafio(estado?.desde, activo)
  if (!activo || cargando) return null
  const ok = dias >= estado.desafio_dias
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: ok ? '#E1F5EE' : '#FBF3DF', border: `1px solid ${ok ? '#9FE1CB' : '#E8DBAE'}`, borderRadius: '20px', padding: '5px 12px' }}>
      <span style={{ fontSize: '15px' }}>{ok ? '🏆' : '🎯'}</span>
      <span style={{ fontSize: '13px', fontWeight: '600', color: ok ? '#0F6E56' : '#8A6D1D' }}>
        Desafío del receso: {Math.min(dias, estado.desafio_dias)}/{estado.desafio_dias} días
      </span>
    </div>
  )
}

function useEsMovil() {
  const [esMovil, setEsMovil] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setEsMovil(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return esMovil
}

const CATEGORIAS = {
  respiracion:  { label: 'Respiración',  color: '#0F6E56', bg: '#E1F5EE' },
  resonancia:   { label: 'Resonancia',   color: '#378ADD', bg: '#E6F1FB' },
  vocalizacion: { label: 'Vocalización', color: '#C0392B', bg: '#FBE5E3' },
}

const ORDEN_CATEGORIAS = ['respiracion', 'resonancia', 'vocalizacion']

function formatoTiempoPartitura(seg) {
  if (!seg || !isFinite(seg)) return ''
  const m = Math.floor(seg / 60)
  const s = Math.round(seg % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

// Tocar la obra abre la práctica en pantalla completa (en vez de expandirla
// adentro de la tarjeta, dentro del scroll de la página): así el panel de
// control queda siempre entero a la vista, sin tener que bajar la página, y
// la partitura tiene el máximo espacio posible para leerse.
function PartituraCard({ resumen }) {
  const [abierta, setAbierta] = useState(false)
  const { partitura, cargando } = usePartitura(abierta ? resumen.id : null)
  // La voz (cuerda) se resuelve adentro de PartituraPlayer, a partir del
  // perfil del cantante — PartituraPlayer la reporta acá por este callback
  // para poder mostrarla junto al título ("Going Home | Tenor"), ya que el
  // encabezado de la pantalla completa lo arma este componente, no el player.
  const [voz, setVoz] = useState(null)

  return (
    <>
      <div onClick={() => setAbierta(true)}
        style={{
          background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '12px',
          padding: '14px 16px', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px',
        }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: '500', color: '#1A1A18' }}>{resumen.titulo}</div>
          <div style={{ fontSize: '12px', color: '#888780' }}>
            {resumen.compositor ? `${resumen.compositor} · ` : ''}{formatoTiempoPartitura(resumen.duracion_seg)}
          </div>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#B4B2A9" style={{ flexShrink: 0 }}>
          <path d="M8 5v14l11-7z"/>
        </svg>
      </div>

      {abierta && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200, background: '#F1EFE8',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
            // env(safe-area-inset-top) para que el botón de cerrar no quede tapado
            // por la barra de estado del teléfono cuando esto tapa toda la pantalla.
            padding: 'calc(12px + env(safe-area-inset-top, 0px)) 16px 12px',
            borderBottom: '1px solid #E8E6DF', background: '#FFFFFF',
          }}>
            <button onClick={() => setAbierta(false)} title="Cerrar"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                width: '32px', height: '32px', borderRadius: '50%', border: '1px solid #D3D1C7',
                background: '#FFFFFF', cursor: 'pointer',
              }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5F5E5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#1A1A18', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {resumen.titulo}{voz ? ` | ${voz}` : ''}
            </div>
          </div>
          <div style={{ flex: '1 1 auto', minHeight: 0, padding: '12px', display: 'flex', flexDirection: 'column' }}>
            {cargando && <div style={{ fontSize: '13px', color: '#888780' }}>Cargando...</div>}
            {partitura && <PartituraPlayer partitura={partitura} pantallaCompleta onVoz={setVoz} />}
          </div>
        </div>
      )}
    </>
  )
}

function TarjetaSeccion({ icono, titulo, descripcion, detalle, color, bg, onClick }) {
  return (
    <div onClick={onClick}
      style={{
        background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '14px',
        padding: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px',
      }}>
      <div style={{
        width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0, background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px',
      }}>{icono}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: '17px', color: '#1A1A18', marginBottom: '2px' }}>{titulo}</div>
        <div style={{ fontSize: '12px', color: '#888780', lineHeight: 1.4 }}>{descripcion}</div>
        {detalle && <div style={{ fontSize: '12px', fontWeight: 600, color, marginTop: '4px' }}>{detalle}</div>}
      </div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#B4B2A9" style={{ flexShrink: 0 }}>
        <path d="M8 5v14l11-7z"/>
      </svg>
    </div>
  )
}

const SECCIONES = {
  tecnica: { titulo: 'Técnica vocal', subtitulo: 'Respiración, resonancia y vocalización.' },
  obras:   { titulo: 'Practicá tu afinación', subtitulo: 'Cantá, grabate y mirá tu informe.' },
  ritmo:   { titulo: 'Ritmo', subtitulo: 'Aprendé a leer y marcar el ritmo, nivel por nivel.' },
  teoria:  { titulo: 'Entendé la partitura', subtitulo: 'Tu voz, los signos y las notas, paso a paso.' },
  auditiva: { titulo: 'Práctica auditiva', subtitulo: 'Entrená el oído, nivel por nivel. No hace falta saber música.' },
}

function Esqueleto({ cantidad = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} style={{ height: '90px', background: '#F1EFE8', borderRadius: '12px', animation: 'pulse 1.5s ease-in-out infinite' }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </div>
  )
}

export default function Entrenamiento() {
  const { perfil } = useAuth()
  const { ejercicios, porCategoria, cargando, error, recargar } = useEjerciciosEntrenamiento()
  const { partituras, cargando: cargandoPartituras } = usePartituras()
  const { cantidad: ejerciciosHoy } = useEjerciciosHoy()
  const ritmo = useRitmoProgreso()
  const ritmoDictado = useRitmoDictadoProgreso()
  const auditiva = useAuditivaProgreso()
  const teoria = useTeoriaProgreso()
  const [seccion, setSeccion] = useState(null) // null = pantalla de inicio con las tarjetas
  // Tocar "Entrenamiento" en el menú estando adentro de una sección vuelve a la pantalla de inicio:
  // el menú navega a la misma ruta, que no recarga la página pero sí cambia la clave de la ubicación
  const ubicacion = useLocation()
  useEffect(() => { setSeccion(null) }, [ubicacion.key])
  const [categoriaActiva, setCategoriaActiva] = useState('respiracion')
  const [pianoAbierto, setPianoAbierto] = useState(false)
  const esMovil = useEsMovil()

  const TABS = ORDEN_CATEGORIAS.map(cat => ({ id: cat, label: CATEGORIAS[cat]?.label || cat }))

  const nivelActual = ritmo.estado.find(n => n.abierto && !n.superado)?.id ?? ritmo.estado.length
  const detalleRitmo = ritmo.cargando
    ? null
    : ritmo.estrellas > 0 || ritmo.filas.length > 0
      ? `Nivel ${nivelActual} · ★ ${ritmo.estrellas}`
      : 'Empezá por el nivel 1'

  const nivelAuditiva = auditiva.estado.find(n => n.abierto && !n.superado)?.id ?? auditiva.estado.length
  const detalleAuditiva = auditiva.cargando
    ? null
    : auditiva.estrellas > 0 || auditiva.filas.length > 0
      ? `Nivel ${nivelAuditiva} · ★ ${auditiva.estrellas}`
      : 'Empezá por el nivel 1'

  return (
    <div style={{ position: 'relative' }}>
      {/* En mobile "Buscá tu nota" flota fijo arriba a la derecha, a la misma
          altura que el botón de hamburguesa de AppLayout (fixed, top 12px) —
          así se mantiene la estética que ya tienen los demás coros. */}
      {esMovil && !seccion && (
        <div style={{ position: 'fixed', top: '12px', right: '16px', zIndex: 30 }}>
          <BotonPiano abierto={pianoAbierto} onClick={() => setPianoAbierto(v => !v)} />
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 2px' }}>
            {seccion ? SECCIONES[seccion].titulo : 'Entrenamiento'}
          </h2>
          <p style={{ fontSize: '13px', color: '#888780', margin: 0 }}>
            {seccion ? SECCIONES[seccion].subtitulo : 'Elegí qué querés trabajar hoy.'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {!seccion && <DesafioChip />}
          {!seccion && ejerciciosHoy > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#FBF3DF', border: '1px solid #E8DBAE', borderRadius: '20px', padding: '5px 12px' }}>
              <span style={{ fontSize: '16px' }}>⭐</span>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#8A6D1D' }}>
                Entrenaste con {ejerciciosHoy} {ejerciciosHoy === 1 ? 'ejercicio' : 'ejercicios'} hoy
              </span>
            </div>
          )}
          {!esMovil && !seccion && <BotonPiano abierto={pianoAbierto} onClick={() => setPianoAbierto(v => !v)} />}
        </div>
      </div>

      {!seccion && <PianoInteractivo abierto={pianoAbierto} voz={perfil?.voz} />}

      {(seccion === 'tecnica' || seccion === 'obras') && <BotonVolver texto="Entrenamiento" onClick={() => setSeccion(null)} />}

      {/* Inicio: las tarjetas */}
      {!seccion && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <TarjetaSeccion icono="🌬️" titulo="Técnica vocal" color="#0F6E56" bg="#E1F5EE"
            descripcion="Respiración, resonancia y vocalización."
            detalle={!cargando && !error ? `${ejercicios.length} ${ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}` : null}
            onClick={() => setSeccion('tecnica')} />
          <TarjetaSeccion icono="🎼" titulo="Entendé la partitura" color={COLOR_TEORIA} bg={FONDO_TEORIA}
            descripcion="Tu voz, los signos y las notas, paso a paso."
            detalle={teoria.vistas.length > 0 ? `${teoria.vistas.length} de ${teoria.total} lecciones` : 'Empezá por la lección 1'}
            onClick={() => setSeccion('teoria')} />
          <TarjetaSeccion icono="🥁" titulo="Ritmo" color="#B5791B" bg="#FBF3DF"
            descripcion="Escuchá, leé y marcá el ritmo. Se desbloquea nivel por nivel."
            detalle={detalleRitmo}
            onClick={() => setSeccion('ritmo')} />
          <TarjetaSeccion icono="🎤" titulo="Practicá tu afinación" color="#378ADD" bg="#E6F1FB"
            descripcion="Cantá, grabate y mirá tu informe."
            detalle={!cargandoPartituras ? `${partituras.length} ${partituras.length === 1 ? 'práctica' : 'prácticas'}` : null}
            onClick={() => setSeccion('obras')} />
          {MOSTRAR_PRACTICA_AUDITIVA && (
            <TarjetaSeccion icono="👂" titulo="Práctica auditiva" color="#6B58B8" bg="#EEEAF9"
              descripcion="Entrená el oído con el pentagrama: ¿cuál sonó?, eco, saltos, acordes y melodías."
              detalle={detalleAuditiva}
              onClick={() => setSeccion('auditiva')} />
          )}
        </div>
      )}

      {/* Técnica vocal */}
      {seccion === 'tecnica' && (
        <>
          <div style={{
            display: 'flex', gap: '4px', background: '#EAE7DD', borderRadius: '22px',
            padding: '4px', marginBottom: '16px',
          }}>
            {TABS.map(tab => {
              const activa = categoriaActiva === tab.id
              return (
                <button key={tab.id} onClick={() => setCategoriaActiva(tab.id)} style={{
                  flex: '1 1 0', minWidth: 0, padding: '8px 6px', borderRadius: '18px',
                  border: 'none', cursor: 'pointer', fontSize: '12px',
                  fontWeight: activa ? '700' : '500',
                  background: activa ? '#FFFFFF' : 'transparent',
                  color: activa ? '#04342C' : '#5F5E5A',
                  boxShadow: activa ? '0 1px 3px rgba(26,26,24,0.12)' : 'none',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {error && (
            <div style={{ background: '#FCEBEB', border: '1px solid #E24B4A', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', color: '#501313', marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
              {error}
              <button onClick={recargar} style={{ background: 'none', border: 'none', color: '#A32D2D', cursor: 'pointer', fontWeight: '500', fontSize: '12px' }}>Reintentar</button>
            </div>
          )}

          {cargando && <Esqueleto />}

          {!cargando && !error && (
            (porCategoria[categoriaActiva] || []).length === 0 ? (
              <div style={{ fontSize: '13px', color: '#888780', padding: '30px 0', textAlign: 'center' }}>
                Todavía no hay ejercicios cargados en esta categoría.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {porCategoria[categoriaActiva].map(ej => (
                  <EjercicioPlayer key={ej.id} ejercicio={ej} />
                ))}
              </div>
            )
          )}
        </>
      )}

      {/* Práctica de obras */}
      {seccion === 'obras' && (
        cargandoPartituras ? <Esqueleto cantidad={2} /> : partituras.length === 0 ? (
          <div style={{ fontSize: '13px', color: '#888780', padding: '30px 0', textAlign: 'center' }}>
            Todavía no hay prácticas de afinación cargadas.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {partituras.map(p => (
              <PartituraCard key={p.id} resumen={p} />
            ))}
          </div>
        )
      )}

      {/* Ritmo */}
      {seccion === 'ritmo' && <RitmoEntrenamiento prog={ritmo} progDictado={MOSTRAR_DICTADO_RITMICO ? ritmoDictado : null} onSalir={() => setSeccion(null)} />}

      {/* Entendé la partitura */}
      {seccion === 'teoria' && <TeoriaEntrenamiento prog={teoria} voz={perfil?.voz} onSalir={() => setSeccion(null)} onIrRitmo={() => setSeccion('ritmo')} />}

      {/* Práctica auditiva */}
      {MOSTRAR_PRACTICA_AUDITIVA && seccion === 'auditiva' && <AuditivaEntrenamiento prog={auditiva} voz={perfil?.voz} onSalir={() => setSeccion(null)} />}
    </div>
  )
}
