import { useEffect, useState } from 'react'
import { RECORRIDO_CANTANTE, RECORRIDO_DIRECCION } from '../../lib/ayuda'

const VERDE = '#0F6E56'

// Recorrido de bienvenida: unas tarjetas que se pasan con "Siguiente".
// Se muestra solo una vez a quien entra por primera vez; después se puede ver desde Ayuda.
export default function RecorridoBienvenida({ tipo = 'cantante', nombre, onCerrar }) {
  const pasos = tipo === 'direccion' ? RECORRIDO_DIRECCION : RECORRIDO_CANTANTE
  const [i, setI] = useState(0)
  const coro = import.meta.env.VITE_CORO_NOMBRE || 'tu coro'
  const armar = (t) => t.replaceAll('{nombre}', nombre || 'coralista').replaceAll('{coro}', coro)
  const paso = pasos[i]
  const ultimo = i === pasos.length - 1

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') onCerrar()
      if (e.key === 'ArrowRight') setI(n => Math.min(n + 1, pasos.length - 1))
      if (e.key === 'ArrowLeft') setI(n => Math.max(n - 1, 0))
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onCerrar, pasos.length])

  return (
    <div role="dialog" aria-modal="true" aria-label="Recorrido de bienvenida"
      style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(10,40,32,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <style>{`@keyframes recorridoEntra { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }`}</style>
      <div style={{ background: '#FFFFFF', borderRadius: '22px', width: '100%', maxWidth: '400px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ background: 'linear-gradient(135deg, #0A4A3A 0%, #0F6E56 60%, #1D9E75 100%)', padding: '34px 24px 26px', textAlign: 'center', position: 'relative' }}>
          <button onClick={onCerrar}
            style={{ position: 'absolute', top: '12px', right: '14px', background: 'rgba(255,255,255,0.15)', border: 'none', color: '#FFFFFF', fontSize: '12px', borderRadius: '14px', padding: '5px 11px', cursor: 'pointer' }}>
            Saltar
          </button>
          <div key={i} style={{ fontSize: '58px', lineHeight: 1, animation: 'recorridoEntra 0.35s ease-out' }} aria-hidden="true">{paso.emoji}</div>
        </div>
        <div key={'t' + i} style={{ padding: '22px 24px 8px', textAlign: 'center', animation: 'recorridoEntra 0.35s ease-out' }}>
          <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 8px' }}>{armar(paso.titulo)}</h3>
          <p style={{ fontSize: '14.5px', lineHeight: 1.6, color: '#5F5E5A', margin: 0, minHeight: '70px' }}>{armar(paso.texto)}</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', padding: '10px 0 4px' }}>
          {pasos.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Paso ${k + 1}`}
              style={{ width: k === i ? '20px' : '8px', height: '8px', borderRadius: '4px', border: 'none', padding: 0, cursor: 'pointer', background: k === i ? VERDE : '#D3D1C7', transition: 'width 0.2s' }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px', padding: '16px 20px 20px' }}>
          {i > 0 && (
            <button onClick={() => setI(i - 1)}
              style={{ flex: 1, height: '44px', borderRadius: '12px', border: '1px solid #D3D1C7', background: '#FFFFFF', color: '#5F5E5A', fontSize: '14px', cursor: 'pointer' }}>
              Anterior
            </button>
          )}
          <button onClick={() => (ultimo ? onCerrar() : setI(i + 1))}
            style={{ flex: 2, height: '44px', borderRadius: '12px', border: 'none', background: VERDE, color: '#FFFFFF', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
            {ultimo ? '¡Empezar!' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  )
}
