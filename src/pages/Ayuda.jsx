import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { CAPITULOS_CANTANTE, CAPITULOS_DIRECCION, PROBLEMAS, buscar } from '../lib/ayuda'

const VERDE = '#0F6E56'
const CORO = import.meta.env.VITE_CORO_NOMBRE || 'tu coro'

function useMovil() {
  const [m, setM] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setM(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return m
}

// **negrita** dentro de un texto
export function Rico({ texto }) {
  const partes = String(texto).split(/(\*\*[^*]+\*\*)/g)
  return partes.map((p, i) => p.startsWith('**') && p.endsWith('**')
    ? <strong key={i} style={{ fontWeight: 600, color: '#1A1A18' }}>{p.slice(2, -2)}</strong>
    : <span key={i}>{p}</span>)
}

function Bloque({ b }) {
  const parrafo = { fontSize: '14.5px', lineHeight: 1.65, color: '#3D3C38', margin: '0 0 14px' }
  if (typeof b === 'string') return <p style={parrafo}><Rico texto={b} /></p>
  if (b.sub) return <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1A1A18', margin: '22px 0 8px' }}>{b.sub}</h3>
  if (b.nota) return (
    <div style={{ display: 'flex', gap: '10px', background: '#F4F9F7', border: '1px solid #CFE9DF', borderRadius: '12px', padding: '11px 14px', margin: '0 0 14px', fontSize: '13.5px', lineHeight: 1.55, color: '#2F4A41' }}>
      <span aria-hidden="true">💡</span><span><Rico texto={b.nota} /></span>
    </div>
  )
  if (b.pasos) return (
    <ol style={{ listStyle: 'none', padding: 0, margin: '0 0 14px' }}>
      {b.pasos.map((t, i) => (
        <li key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '10px' }}>
          <span style={{ flexShrink: 0, width: '24px', height: '24px', borderRadius: '50%', background: VERDE, color: '#FFFFFF', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px' }}>{i + 1}</span>
          <span style={{ fontSize: '14.5px', lineHeight: 1.6, color: '#3D3C38' }}><Rico texto={t} /></span>
        </li>
      ))}
    </ol>
  )
  if (b.lista) return (
    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 14px' }}>
      {b.lista.map((t, i) => (
        <li key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '8px', fontSize: '14.5px', lineHeight: 1.6, color: '#3D3C38' }}>
          <span style={{ flexShrink: 0, width: '6px', height: '6px', borderRadius: '50%', background: '#1D9E75', marginTop: '9px' }} />
          <span><Rico texto={t} /></span>
        </li>
      ))}
    </ul>
  )
  return null
}

function TarjetaCapitulo({ c, onAbrir }) {
  return (
    <button onClick={onAbrir}
      style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', textAlign: 'left', width: '100%', background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '14px', padding: '15px 16px', cursor: 'pointer', transition: 'transform 0.12s, box-shadow 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.06)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}>
      <span style={{ flexShrink: 0, width: '42px', height: '42px', borderRadius: '12px', background: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '21px' }}>{c.emoji}</span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: '15px', fontWeight: 600, color: '#1A1A18', marginBottom: '3px' }}>{c.titulo}</span>
        <span style={{ display: 'block', fontSize: '13px', color: '#888780', lineHeight: 1.45 }}>{c.fragmento || c.resumen}</span>
      </span>
    </button>
  )
}

function Problema({ p, abierto, onToggle }) {
  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '14px', marginBottom: '10px', overflow: 'hidden' }}>
      <button onClick={onToggle} aria-expanded={abierto}
        style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '12px', textAlign: 'left', background: 'none', border: 'none', padding: '15px 16px', cursor: 'pointer' }}>
        <span style={{ flex: 1, fontSize: '14.5px', fontWeight: 600, color: '#1A1A18' }}>{p.pregunta}</span>
        <span style={{ color: '#888780', fontSize: '13px', transform: abierto ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
      </button>
      {abierto && (
        <div style={{ padding: '0 16px 4px' }}>
          {p.respuesta.map((b, i) => <Bloque key={i} b={b} />)}
        </div>
      )}
    </div>
  )
}

export default function Ayuda() {
  const navigate = useNavigate()
  const movil = useMovil()
  const { perfil, esDirector } = useAuth()
  const [params, setParams] = useSearchParams()
  const capituloId = params.get('capitulo')
  const todos = useMemo(() => esDirector ? [...CAPITULOS_CANTANTE, ...CAPITULOS_DIRECCION] : CAPITULOS_CANTANTE, [esDirector])
  const capitulo = todos.find(c => c.id === capituloId) || null
  const esDeDireccion = !!CAPITULOS_DIRECCION.find(c => c.id === capituloId)
  const [pestana, setPestana] = useState(params.get('ver') || (esDeDireccion ? 'direccion' : 'cantante'))
  const [consulta, setConsulta] = useState('')
  const [abierto, setAbierto] = useState(null)
  const arriba = useRef(null)

  useEffect(() => { arriba.current?.scrollIntoView({ block: 'start' }); window.scrollTo(0, 0) }, [capituloId])

  const abrir = (id) => { setConsulta(''); setParams({ capitulo: id }) }
  const volver = () => { setParams(pestana !== 'cantante' ? { ver: pestana } : {}) }
  const resultados = useMemo(() => buscar(consulta, todos), [consulta, todos])
  const buscando = consulta.trim().length >= 2

  // ─── Un capítulo ───
  if (capitulo) {
    const lista = esDeDireccion ? CAPITULOS_DIRECCION : CAPITULOS_CANTANTE
    const i = lista.indexOf(capitulo)
    const anterior = lista[i - 1], siguiente = lista[i + 1]
    return (
      <div ref={arriba} style={{ maxWidth: '720px' }}>
        <button onClick={volver} style={{ background: 'none', border: 'none', cursor: 'pointer', color: VERDE, fontSize: '13px', padding: 0, marginBottom: '14px' }}>
          ← Ayuda
        </button>
        <div style={{ background: capitulo.color, borderRadius: '18px', padding: movil ? '20px 18px' : '24px 26px', marginBottom: '22px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span style={{ width: '56px', height: '56px', flexShrink: 0, borderRadius: '16px', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>{capitulo.emoji}</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#5F5E5A', marginBottom: '3px' }}>
              {esDeDireccion ? 'Para la dirección' : 'Para cantantes'}
            </div>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: movil ? '22px' : '26px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 4px' }}>{capitulo.titulo}</h2>
            <div style={{ fontSize: '13.5px', color: '#5F5E5A', lineHeight: 1.45 }}>{capitulo.resumen}</div>
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '16px', padding: movil ? '18px 16px 6px' : '24px 26px 10px' }}>
          {capitulo.bloques.map((b, k) => <Bloque key={k} b={b} />)}
        </div>

        {capitulo.ir && (
          <button onClick={() => navigate(capitulo.ir)}
            style={{ marginTop: '16px', height: '42px', padding: '0 18px', borderRadius: '10px', border: 'none', background: VERDE, color: '#FFFFFF', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
            Ir a {capitulo.titulo} →
          </button>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '24px', flexWrap: 'wrap' }}>
          {anterior ? (
            <button onClick={() => abrir(anterior.id)} style={navBtn}>← {anterior.emoji} {anterior.titulo}</button>
          ) : <span />}
          {siguiente && (
            <button onClick={() => abrir(siguiente.id)} style={navBtn}>{siguiente.emoji} {siguiente.titulo} →</button>
          )}
        </div>
      </div>
    )
  }

  // ─── Portada ───
  const pestanas = [
    { v: 'cantante', t: movil ? '🎵 Cantantes' : '🎵 Para cantantes' },
    ...(esDirector ? [{ v: 'direccion', t: movil ? '🎼 Dirección' : '🎼 Para la dirección' }] : []),
    { v: 'problemas', t: movil ? '🛟 Problemas' : '🛟 Problemas frecuentes' },
  ]
  const lista = pestana === 'direccion' ? CAPITULOS_DIRECCION : CAPITULOS_CANTANTE

  return (
    <div ref={arriba} style={{ maxWidth: '900px' }}>
      <div style={{ background: 'linear-gradient(135deg, #0A4A3A 0%, #0F6E56 100%)', borderRadius: '18px', padding: movil ? '22px 18px' : '28px 28px', marginBottom: '18px', color: '#FFFFFF' }}>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: movil ? '24px' : '28px', fontWeight: 'normal', margin: '0 0 4px' }}>¿En qué te ayudo?</h2>
        <p style={{ fontSize: '14px', color: 'rgba(159,225,203,0.9)', margin: '0 0 16px' }}>Todo lo que necesitás para usar la app de nuestro coro.</p>
        <div style={{ position: 'relative' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px' }}>🔍</span>
          <input value={consulta} onChange={e => setConsulta(e.target.value)} placeholder="Buscá: audio, contraseña, notificaciones…" aria-label="Buscar en la ayuda"
            style={{ width: '100%', boxSizing: 'border-box', height: '46px', borderRadius: '12px', border: 'none', padding: '0 40px 0 42px', fontSize: '15px', color: '#1A1A18', background: '#FFFFFF', outline: 'none' }} />
          {consulta && (
            <button onClick={() => setConsulta('')} aria-label="Borrar búsqueda"
              style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', fontSize: '16px', color: '#888780', cursor: 'pointer', padding: '6px' }}>✕</button>
          )}
        </div>
      </div>

      {buscando ? (
        <div>
          <div style={{ fontSize: '13px', color: '#888780', margin: '0 0 12px' }}>
            {resultados.capitulos.length + resultados.problemas.length === 0
              ? <>No encontramos nada con "{consulta}". Probá con otra palabra.</>
              : <>Resultados para "{consulta}"</>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: movil ? 'minmax(0,1fr)' : 'repeat(2, minmax(0,1fr))', gap: '10px', marginBottom: '16px' }}>
            {resultados.capitulos.map(c => <TarjetaCapitulo key={c.id} c={c} onAbrir={() => abrir(c.id)} />)}
          </div>
          {resultados.problemas.map((p, k) => (
            <Problema key={p.pregunta} p={p} abierto={abierto === 'b' + k} onToggle={() => setAbierto(abierto === 'b' + k ? null : 'b' + k)} />
          ))}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '6px', background: '#E8E6DF', borderRadius: '12px', padding: '4px', marginBottom: '16px', width: movil ? 'auto' : 'fit-content' }}>
            {pestanas.map(p => (
              <button key={p.v} onClick={() => { setPestana(p.v); setAbierto(null) }}
                style={{ flex: movil ? 1 : 'none', fontSize: '13px', fontWeight: 600, border: 'none', borderRadius: '9px', padding: '8px 14px', cursor: 'pointer', whiteSpace: 'nowrap',
                  background: pestana === p.v ? '#FFFFFF' : 'transparent', color: pestana === p.v ? '#1A1A18' : '#5F5E5A',
                  boxShadow: pestana === p.v ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>
                {p.t}
              </button>
            ))}
          </div>

          {pestana === 'problemas' ? (
            <div style={{ maxWidth: '720px' }}>
              {PROBLEMAS.map((p, k) => (
                <Problema key={p.pregunta} p={p} abierto={abierto === k} onToggle={() => setAbierto(abierto === k ? null : k)} />
              ))}
            </div>
          ) : (
            <>
              <button onClick={() => window.dispatchEvent(new CustomEvent('corum:recorrido', { detail: pestana }))}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', textAlign: 'left', background: '#FBF3DF', border: '1px solid #E8DBAE', borderRadius: '14px', padding: '13px 16px', cursor: 'pointer', marginBottom: '14px' }}>
                <span style={{ fontSize: '22px' }}>▶️</span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#6B4A00' }}>Recorrido de bienvenida</span>
                  <span style={{ display: 'block', fontSize: '12.5px', color: '#8A6D1D' }}>
                    {pestana === 'direccion' ? 'Lo básico del panel en 4 pasos.' : 'La app en un minuto, en 5 pasos.'}
                  </span>
                </span>
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: movil ? 'minmax(0,1fr)' : 'repeat(2, minmax(0,1fr))', gap: '10px' }}>
                {lista.map(c => <TarjetaCapitulo key={c.id} c={c} onAbrir={() => abrir(c.id)} />)}
              </div>
            </>
          )}
        </>
      )}

      <div style={{ textAlign: 'center', fontSize: '12.5px', color: '#888780', margin: '28px 0 8px', lineHeight: 1.6 }}>
        {esDirector
          ? <>¿Algo que no está acá? Escribinos al soporte de CORUM: <a href="https://wa.me/5491140441877" target="_blank" rel="noreferrer" style={{ color: VERDE, fontWeight: 600 }}>WhatsApp</a> o corum@recursocoral.com.ar</>
          : <>¿Seguís con dudas, {perfil?.nombre?.split(' ')[0] || 'coralista'}? Consultá a la dirección de tu coro.</>}
      </div>
    </div>
  )
}

const navBtn = { background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '10px', padding: '9px 14px', fontSize: '13px', color: '#5F5E5A', cursor: 'pointer' }
