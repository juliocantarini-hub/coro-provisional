import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { getCoroActual } from '../../lib/coro'
import { useAuth } from '../../hooks/useAuth'
import { useEstadoApp, SECCIONES_RECESO, TEXTOS_POR_DEFECTO, hoyLocal, fechaLarga } from '../../hooks/useEstadoApp'
import { useDesafioCoro } from '../../hooks/useDesafioReceso'
import TarjetaReceso from '../../components/estado/TarjetaReceso'

const VERDE = '#0F6E56'
const MODOS = [
  { valor: 'normal',        emoji: '🎶', titulo: 'Normal',        texto: 'Todo como siempre.' },
  { valor: 'receso',        emoji: '☀️', titulo: 'Receso',        texto: 'Los cantantes ven solo lo que elijas, con una tarjeta de vacaciones en Inicio.' },
  { valor: 'mantenimiento', emoji: '🛠️', titulo: 'Mantenimiento', texto: 'Los cantantes ven solo un cartel con tu mensaje. Vos seguís usando todo.' },
]

const etiqueta = { display: 'block', fontSize: '12px', fontWeight: 600, color: '#5F5E5A', marginBottom: '6px' }
const campo = { width: '100%', boxSizing: 'border-box', border: '1px solid #D3D1C7', borderRadius: '8px', padding: '9px 12px', fontSize: '14px', fontFamily: 'inherit', background: '#FFFFFF', color: '#1A1A18' }
const tarjeta = { background: '#FFFFFF', border: '1px solid #E8E6DF', borderRadius: '14px', padding: '18px', marginBottom: '16px' }

async function ensayosAutomaticosAOcultar(regreso) {
  const coro = await getCoroActual()
  let q = supabase.from('eventos').select('id, fecha_inicio')
    .eq('automatico', true).eq('publicado', true).gte('fecha_inicio', new Date().toISOString())
  if (coro) q = q.eq('coro_id', coro.id)
  if (regreso) q = q.lt('fecha_inicio', regreso)
  const { data, error } = await q
  return error ? [] : (data || [])
}

export default function EstadoAppAdmin() {
  const navigate = useNavigate()
  const { perfil } = useAuth()
  const { estado, modo: modoActual, cargando: cargandoEstado, recargar } = useEstadoApp()
  const [form, setForm] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [confirmar, setConfirmar] = useState(null)   // { ensayos: [...] } antes de pasar a receso
  const [aviso, setAviso] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (form || cargandoEstado) return
    setForm({
      modo: modoActual,
      titulo_receso: estado?.titulo_receso || TEXTOS_POR_DEFECTO.titulo_receso,
      mensaje_receso: estado?.mensaje_receso || TEXTOS_POR_DEFECTO.mensaje_receso,
      mensaje_mantenimiento: estado?.mensaje_mantenimiento || TEXTOS_POR_DEFECTO.mensaje_mantenimiento,
      regreso: modoActual === 'receso' ? (estado?.regreso || '') : '',
      secciones: estado?.secciones?.length ? estado.secciones : ['entrenamiento'],
      desafio: estado ? !!estado.desafio_dias : true,
      desafio_dias: estado?.desafio_dias || 20,
    })
  }, [estado, modoActual, form, cargandoEstado])

  const recesoActivo = modoActual === 'receso'
  const { filas: desafio, cargando: cargandoDesafio } = useDesafioCoro(estado?.desde, recesoActivo && !!estado?.desafio_dias)

  if (!form) return <div style={{ height: '120px', background: '#F1EFE8', borderRadius: '14px' }} />

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const alternarSeccion = (clave) => set('secciones', form.secciones.includes(clave) ? form.secciones.filter(x => x !== clave) : [...form.secciones, clave])

  async function pedirGuardar() {
    setError(''); setAviso('')
    if (form.modo === 'receso' && form.regreso && form.regreso <= hoyLocal()) {
      setError('La fecha de regreso tiene que ser posterior a hoy (o dejala vacía).'); return
    }
    if (form.modo === 'receso' && !recesoActivo) {
      const ensayos = await ensayosAutomaticosAOcultar(form.regreso)
      if (ensayos.length) { setConfirmar({ ensayos }); return }
    }
    await guardar([])
  }

  async function guardar(ensayosOcultar) {
    setGuardando(true); setError('')
    const coro = await getCoroActual()
    const entraEnReceso = form.modo === 'receso' && !recesoActivo
    const fila = {
      ...(coro ? { coro_id: coro.id } : { id: 1 }),
      modo: form.modo,
      titulo_receso: form.titulo_receso.trim() || null,
      mensaje_receso: form.mensaje_receso.trim() || null,
      mensaje_mantenimiento: form.mensaje_mantenimiento.trim() || null,
      regreso: form.modo === 'receso' ? (form.regreso || null) : null,
      secciones: form.secciones,
      desafio_dias: form.desafio ? Math.max(1, Math.min(90, Number(form.desafio_dias) || 20)) : null,
      desde: entraEnReceso ? hoyLocal() : (estado?.desde || hoyLocal()),
      actualizado_en: new Date().toISOString(),
      actualizado_por: perfil?.id || null,
    }
    const { error: e } = await supabase.from('estado_app').upsert(fila, { onConflict: coro ? 'coro_id' : 'id' })
    if (e) {
      setGuardando(false)
      setError(/estado_app/.test(e.message) ? 'Falta preparar la base (archivo supabase/estado_app.sql).' : 'No se pudo guardar: ' + e.message)
      return
    }
    if (ensayosOcultar.length) {
      await supabase.from('eventos').update({ publicado: false }).in('id', ensayosOcultar.map(x => x.id))
    }
    setConfirmar(null)
    await recargar()
    setGuardando(false)
    setAviso(form.modo === 'normal' ? '✓ La app volvió a la normalidad.'
      : form.modo === 'receso' ? '✓ La app está en receso.' + (ensayosOcultar.length ? (ensayosOcultar.length === 1 ? ' Se ocultó 1 ensayo automático.' : ` Se ocultaron ${ensayosOcultar.length} ensayos automáticos.`) : '')
      : '✓ La app está en mantenimiento.')
  }

  const cambio = form.modo !== modoActual
  const vistaPrevia = { ...estado, ...form, desafio_dias: form.desafio ? Number(form.desafio_dias) || 20 : null, regreso: form.regreso || null }

  return (
    <div style={{ maxWidth: '760px' }}>
      <button onClick={() => navigate('/admin')}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: VERDE, fontSize: '13px', padding: 0, marginBottom: '10px' }}>
        ← Dashboard
      </button>
      <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 'normal', color: '#1A1A18', margin: '0 0 4px' }}>Estado de la app</h2>
      <p style={{ fontSize: '13px', color: '#888780', margin: '0 0 18px', lineHeight: 1.5 }}>
        Ahora: <b style={{ color: '#1A1A18' }}>{MODOS.find(m => m.valor === modoActual)?.titulo}</b>
        {recesoActivo && estado?.regreso ? <> · vuelve sola a Normal el {fechaLarga(estado.regreso).toLowerCase()}</> : null}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '16px' }}>
        {MODOS.map(m => {
          const sel = form.modo === m.valor
          return (
            <button key={m.valor} onClick={() => set('modo', m.valor)}
              style={{ textAlign: 'left', cursor: 'pointer', borderRadius: '14px', padding: '14px 16px',
                background: sel ? '#E1F5EE' : '#FFFFFF', border: `2px solid ${sel ? VERDE : '#E8E6DF'}` }}>
              <div style={{ fontSize: '22px' }}>{m.emoji}</div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A18', margin: '4px 0 3px' }}>
                {m.titulo}{m.valor === modoActual && <span style={{ fontSize: '11px', fontWeight: 600, color: VERDE }}> · actual</span>}
              </div>
              <div style={{ fontSize: '12px', color: '#5F5E5A', lineHeight: 1.45 }}>{m.texto}</div>
            </button>
          )
        })}
      </div>

      {form.modo === 'receso' && (
        <>
          <div style={tarjeta}>
            <label style={etiqueta}>Título de la tarjeta</label>
            <input value={form.titulo_receso} onChange={e => set('titulo_receso', e.target.value)} style={{ ...campo, marginBottom: '14px' }} maxLength={60} />
            <label style={etiqueta}>Mensaje para los cantantes</label>
            <textarea value={form.mensaje_receso} onChange={e => set('mensaje_receso', e.target.value)} rows={4} style={{ ...campo, resize: 'vertical', marginBottom: '14px' }} maxLength={600} />
            <label style={etiqueta}>Fecha de regreso (opcional)</label>
            <input type="date" value={form.regreso} min={hoyLocal()} onChange={e => set('regreso', e.target.value)} style={{ ...campo, maxWidth: '220px' }} />
            <div style={{ fontSize: '12px', color: '#888780', marginTop: '6px', lineHeight: 1.45 }}>
              Ese día la app vuelve sola a Normal y se ve la cuenta regresiva hasta entonces. Si la dejás vacía, el receso sigue hasta que lo apagues.
            </div>
          </div>

          <div style={tarjeta}>
            <label style={etiqueta}>¿Qué pueden ver los cantantes?</label>
            <div style={{ fontSize: '12px', color: '#888780', marginBottom: '10px' }}>Inicio y Mi perfil están siempre.</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {SECCIONES_RECESO.map(s => {
                const sel = form.secciones.includes(s.clave)
                return (
                  <button key={s.clave} onClick={() => alternarSeccion(s.clave)}
                    style={{ fontSize: '13px', borderRadius: '20px', padding: '7px 13px', cursor: 'pointer',
                      background: sel ? VERDE : '#FFFFFF', color: sel ? '#FFFFFF' : '#5F5E5A', border: `1px solid ${sel ? VERDE : '#D3D1C7'}`, fontWeight: sel ? 600 : 400 }}>
                    {sel ? '✓ ' : ''}{s.emoji} {s.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div style={tarjeta}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 600, color: '#1A1A18' }}>
              <input type="checkbox" checked={form.desafio} onChange={e => set('desafio', e.target.checked)} style={{ accentColor: VERDE, width: '16px', height: '16px' }} />
              🎯 Desafío del receso
            </label>
            {form.desafio && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', fontSize: '13px', color: '#5F5E5A', flexWrap: 'wrap' }}>
                Entrenar
                <input type="number" min={1} max={90} value={form.desafio_dias} onChange={e => set('desafio_dias', e.target.value)} style={{ ...campo, width: '80px' }} />
                días durante el receso.
              </div>
            )}
            <div style={{ fontSize: '12px', color: '#888780', marginTop: '8px', lineHeight: 1.45 }}>
              Cuenta cada día que el cantante completa al menos un ejercicio de Entrenamiento. Ves el avance de cada uno acá abajo.
            </div>
          </div>
        </>
      )}

      {form.modo === 'mantenimiento' && (
        <div style={tarjeta}>
          <label style={etiqueta}>Mensaje que ven los cantantes</label>
          <textarea value={form.mensaje_mantenimiento} onChange={e => set('mensaje_mantenimiento', e.target.value)} rows={3} style={{ ...campo, resize: 'vertical' }} maxLength={400} />
          <div style={{ fontSize: '12px', color: '#888780', marginTop: '6px' }}>Acordate de volver a Normal cuando termines.</div>
        </div>
      )}

      {form.modo === 'receso' && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ ...etiqueta, marginBottom: '8px' }}>Vista previa (Inicio del cantante)</div>
          <div style={{ background: '#F1EFE8', borderRadius: '16px', padding: '14px', border: '1px dashed #D3D1C7' }}>
            <TarjetaReceso estado={vistaPrevia} nombre={null} diasEntrenados={Math.round((Number(form.desafio_dias) || 20) * 0.4)} vistaPrevia />
          </div>
        </div>
      )}

      {error && <div style={{ background: '#FCEBEB', color: '#A32D2D', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>{error}</div>}
      {aviso && <div style={{ background: '#E1F5EE', color: '#04342C', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>{aviso}</div>}

      {confirmar ? (
        <div style={{ ...tarjeta, borderColor: '#E8DBAE', background: '#FFFBF0' }}>
          <div style={{ fontSize: '14px', color: '#1A1A18', lineHeight: 1.5, marginBottom: '12px' }}>
            Hay <b>{confirmar.ensayos.length} {confirmar.ensayos.length === 1 ? 'ensayo automático' : 'ensayos automáticos'}</b> ya creados en el calendario
            {form.regreso ? ' antes de la vuelta' : ''}. Se van a <b>ocultar</b> para que no lleguen recordatorios. Mientras dure el receso no se crean ensayos nuevos.
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button disabled={guardando} onClick={() => guardar(confirmar.ensayos)}
              style={{ height: '40px', padding: '0 18px', borderRadius: '10px', border: 'none', background: VERDE, color: '#FFFFFF', fontWeight: 600, cursor: 'pointer' }}>
              {guardando ? 'Guardando…' : 'Pasar a receso'}
            </button>
            <button onClick={() => setConfirmar(null)}
              style={{ height: '40px', padding: '0 18px', borderRadius: '10px', border: '1px solid #D3D1C7', background: '#FFFFFF', color: '#5F5E5A', cursor: 'pointer' }}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button disabled={guardando} onClick={pedirGuardar}
          style={{ height: '44px', padding: '0 22px', borderRadius: '10px', border: 'none', background: VERDE, color: '#FFFFFF', fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginBottom: '24px' }}>
          {guardando ? 'Guardando…' : cambio ? (form.modo === 'normal' ? 'Volver a Normal' : `Pasar a ${MODOS.find(m => m.valor === form.modo).titulo.toLowerCase()}`) : 'Guardar cambios'}
        </button>
      )}

      {recesoActivo && estado?.desafio_dias > 0 && (
        <div style={{ ...tarjeta, marginTop: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A18' }}>🎯 Desafío del receso</div>
            <div style={{ fontSize: '12px', color: '#888780' }}>
              Meta: {estado.desafio_dias} días · desde el {fechaLarga(estado.desde).toLowerCase()}
              {!cargandoDesafio && <> · {desafio.filter(f => f.dias >= estado.desafio_dias).length} lo cumplieron</>}
            </div>
          </div>
          {cargandoDesafio ? <div style={{ height: '60px', background: '#F1EFE8', borderRadius: '10px' }} />
            : desafio.length === 0 ? <div style={{ fontSize: '13px', color: '#888780' }}>No hay cantantes activos.</div>
            : desafio.map(f => {
              const pct = Math.min(100, Math.round((f.dias / estado.desafio_dias) * 100))
              const ok = f.dias >= estado.desafio_dias
              return (
                <div key={f.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 90px 48px', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #F1EFE8' }}>
                  <span style={{ fontSize: '13px', color: '#1A1A18', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ok ? '🏆 ' : ''}{f.nombre}{f.voz && <span style={{ fontSize: '11px', color: '#888780', textTransform: 'capitalize' }}> · {f.voz}</span>}
                  </span>
                  <div style={{ height: '6px', background: '#F1EFE8', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: ok ? '#1D9E75' : '#E0A526' }} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: ok ? VERDE : '#5F5E5A', textAlign: 'right' }}>{f.dias}/{estado.desafio_dias}</span>
                </div>
              )
            })}
        </div>
      )}
    </div>
  )
}
