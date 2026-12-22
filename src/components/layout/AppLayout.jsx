import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Sidebar, { nombreSeccion } from './Sidebar'
import { useAvisos } from '../../hooks/useAvisos'
import { supabase } from '../../lib/supabase'
import { usePushSubscription } from '../../hooks/usePushSubscription'
import { useAuth } from '../../hooks/useAuth'
import { useRegistrarAcceso } from '../../hooks/useMensajeSorpresa'
import { useRegistrarActividad } from '../../hooks/useActividad'
import { useMensajeSeccion } from '../../hooks/useMensajeSeccion'
import MensajeSorpresa from '../MensajeSorpresa'
import { tocarTin, prepararTin } from '../../lib/tin'
import { useCargarEstadoApp, EstadoAppProvider, rutaPermitidaEnReceso } from '../../hooks/useEstadoApp'
import PantallaMantenimiento from '../estado/PantallaMantenimiento'
import BannerEstadoApp from '../estado/BannerEstadoApp'
import RecorridoBienvenida from '../ayuda/RecorridoBienvenida'
import { capituloDeRuta } from '../../lib/ayuda'

function useEsMovil() {
  const [esMovil, setEsMovil] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const fn = () => setEsMovil(window.innerWidth <= 768)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return esMovil
}

function getZoom() {
  const t = localStorage.getItem('tamanoFuente')
  if (t === 'mediana') return 1.07
  if (t === 'grande')  return 1.14
  return 1
}

export default function AppLayout({ children }) {
  const esMovil = useEsMovil()
  const location = useLocation()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [seccionAdmin, setSeccionAdmin] = useState(
    location.pathname.startsWith('/admin')
  )
  const [zoom, setZoom] = useState(getZoom)
  const [user, setUser] = useState(null)
  const { perfil, cerrarSesion } = useAuth()
  const estadoApp = useCargarEstadoApp()
  const esDireccion = perfil?.rol === 'admin' || perfil?.rol === 'director'
  const { avisos, noLeidos, recargar: recargarAvisos } = useAvisos()
  const [sacudir, setSacudir] = useState(false)

  // Notificación tocada: la URL trae ?notif=<envío>. Se anota que la abrió y se limpia la URL.
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const envio = params.get('notif')
    if (!envio) return
    if (/^[0-9a-f-]{36}$/i.test(envio)) {
      supabase.rpc('marcar_notificacion_abierta', { p_envio: envio }).then(() => {}, () => {})
    }
    params.delete('notif')
    const resto = params.toString()
    navigate(location.pathname + (resto ? '?' + resto : '') + location.hash, { replace: true })
  }, [location.search]) // eslint-disable-line react-hooks/exhaustive-deps

  // Recorrido de bienvenida: se abre solo la primera vez que entra alguien nuevo,
  // y cuando se pide desde Ayuda ("Recorrido de bienvenida").
  const [recorrido, setRecorrido] = useState(null)
  useEffect(() => {
    const abrir = (e) => setRecorrido(e.detail === 'direccion' ? 'direccion' : 'cantante')
    window.addEventListener('corum:recorrido', abrir)
    return () => window.removeEventListener('corum:recorrido', abrir)
  }, [])
  useEffect(() => {
    if (!perfil?.id || estadoApp.cargando || estadoApp.modo !== 'normal') return
    if (perfil.estado && perfil.estado !== 'activo' && !esDireccion) return
    const clave = 'corum_recorrido_v1_' + perfil.id
    try { if (localStorage.getItem(clave)) return } catch { return }
    const creado = perfil.creado_en ? new Date(perfil.creado_en).getTime() : 0
    const nuevo = !perfil.ultimo_acceso || (creado && Date.now() - creado < 30 * 86400000)
    if (nuevo) setRecorrido(esDireccion ? 'direccion' : 'cantante')
    else try { localStorage.setItem(clave, '1') } catch { /* sin almacenamiento */ }
  }, [perfil?.id, estadoApp.cargando, estadoApp.modo]) // eslint-disable-line react-hooks/exhaustive-deps
  function cerrarRecorrido() {
    try { if (perfil?.id) localStorage.setItem('corum_recorrido_v1_' + perfil.id, '1') } catch { /* sin almacenamiento */ }
    setRecorrido(null)
  }
  // Botón "?": abre la ayuda de la pantalla en la que estás
  function abrirAyuda() {
    const id = capituloDeRuta(location.pathname, esDireccion)
    navigate(id ? `/ayuda?capitulo=${id}` : '/ayuda')
  }
  const enAyuda = location.pathname === '/ayuda'

  // Receso: el cantante que entra a una pantalla cerrada vuelve a Inicio
  useEffect(() => {
    if (!perfil || esDireccion || estadoApp.modo !== 'receso') return
    if (!rutaPermitidaEnReceso(location.pathname, estadoApp.estado?.secciones || [])) navigate('/', { replace: true })
  }, [location.pathname, estadoApp.modo, perfil]) // eslint-disable-line react-hooks/exhaustive-deps

  // Aviso nuevo sin leer: suena un "tin" y la campanita se sacude.
  // Una sola vez por aviso (se recuerda el último que ya alertó, en este navegador).
  useEffect(() => { prepararTin() }, [])
  useEffect(() => {
    const sinLeer = (avisos || []).filter(a => !a.leido)
    if (sinLeer.length === 0) return
    const masNuevo = sinLeer.reduce((m, a) => (a.creado_en > m ? a.creado_en : m), '')
    const clave = `corum_aviso_alertado_${import.meta.env.VITE_CORO_SLUG || 'coro'}`
    let ultimo = ''
    try { ultimo = localStorage.getItem(clave) || '' } catch {}
    if (!masNuevo || masNuevo <= ultimo) return
    try { localStorage.setItem(clave, masNuevo) } catch {}
    tocarTin()
    setSacudir(true)
  }, [avisos])
  useEffect(() => {
    if (!sacudir) return
    const t = setTimeout(() => setSacudir(false), 1200)
    return () => clearTimeout(t)
  }, [sacudir])

  // Mantiene al día el contador de avisos sin leer: se vuelve a consultar al cambiar
  // de pantalla y cuando la app vuelve a primer plano (por ejemplo, al tocar una notificación).
  useEffect(() => { recargarAvisos() }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const alVolver = () => { if (document.visibilityState === 'visible') recargarAvisos() }
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('focus', alVolver)
    return () => {
      document.removeEventListener('visibilitychange', alVolver)
      window.removeEventListener('focus', alVolver)
    }
  }, [recargarAvisos])
  const { lado, seccion } = nombreSeccion(location.pathname)

  // Al entrar (login), admins/directores arrancan del lado Admin en vez de Cantante.
  // Se aplica una sola vez por sesión del navegador (no cada vez que vuelven a Inicio).
  useEffect(() => {
    if (!perfil) return
    let yaAplicado = false
    try {
      yaAplicado = !!sessionStorage.getItem('corum_vista_inicial_aplicada')
      if (!yaAplicado) sessionStorage.setItem('corum_vista_inicial_aplicada', '1')
    } catch {}
    if (yaAplicado) return
    const esAdminODirector = perfil.rol === 'admin' || perfil.rol === 'director'
    if (esAdminODirector && location.pathname === '/') {
      setSeccionAdmin(true)
      navigate('/admin', { replace: true })
    }
  }, [perfil])

  useEffect(() => {
    const fn = () => setZoom(getZoom())
    window.addEventListener('tamanoFuenteCambiado', fn)
    return () => window.removeEventListener('tamanoFuenteCambiado', fn)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  usePushSubscription(user)
  useRegistrarAcceso(perfil)
  useRegistrarActividad(perfil)
  // Debe ir después de useRegistrarAcceso: ese congela el cálculo de ausencia antes de que lo use
  const { mensaje: mensajeSeccion, cerrar: cerrarMensajeSeccion } = useMensajeSeccion(perfil)

  function toggleAdmin(valor) {
    setSeccionAdmin(valor)
  }

  const esAdmin = location.pathname.startsWith('/admin')

  // Mantenimiento: el cantante solo ve el cartel
  if (perfil && !esDireccion && estadoApp.modo === 'mantenimiento') {
    return <PantallaMantenimiento estado={estadoApp.estado} onReintentar={estadoApp.recargar} onSalir={cerrarSesion} />
  }
  const seccionAdminEfectiva = seccionAdmin

  return (
    <EstadoAppProvider value={estadoApp}>
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F1EFE8' }}>

      {esMovil && abierto && (
        <div onClick={() => setAbierto(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40 }} />
      )}

      {(!esMovil || abierto) && (
        <div style={{ position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, display: 'flex', flexDirection: 'column', zoom: zoom }}>
          {esMovil && (
            <button onClick={() => setAbierto(false)} aria-label="Cerrar menú"
              style={{ position: 'absolute', top: 'calc(12px + env(safe-area-inset-top, 0px))', right: '-56px', width: '44px', height: '44px', borderRadius: '50%', background: '#FFFFFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.25)', zIndex: 51 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#1A1A18" aria-hidden="true">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          )}
          <Sidebar
            seccionAdmin={seccionAdminEfectiva}
            toggleAdmin={toggleAdmin}
            onNavegar={() => setAbierto(false)}
            ancho={esMovil ? 288 : 232}
            compacto={!esMovil}
          />
        </div>
      )}

      {/* Celular: barra superior fija (menú, coro y sección, avisos) */}
      {esMovil && (
        <header style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 30,
          paddingTop: 'env(safe-area-inset-top, 0px)',
          background: '#0F6E56', borderBottom: '1px solid rgba(0,0,0,0.15)',
        }}>
          <div style={{ height: '56px', display: 'flex', alignItems: 'center', gap: '4px', padding: '0 6px' }}>
            <button onClick={() => setAbierto(true)} aria-label="Abrir menú"
              style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
              </svg>
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'Georgia, serif', fontSize: '16px', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {import.meta.env.VITE_CORO_NOMBRE || 'Coro'}
              </div>
              <div style={{ fontSize: '10.5px', fontWeight: '600', color: '#9FE1CB', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {seccion ? `${lado} · ${seccion}` : lado}
              </div>
            </div>
            {!enAyuda && (
              <button onClick={abrirAyuda} aria-label="Ayuda de esta pantalla"
                style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.85)', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</span>
              </button>
            )}
            {(esDireccion || estadoApp.modo !== 'receso' || (estadoApp.estado?.secciones || []).includes('avisos')) && <button onClick={() => { setSeccionAdmin(false); navigate('/avisos') }}
              aria-label={noLeidos > 0 ? `Avisos, ${noLeidos} sin leer` : 'Avisos'}
              style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              <style>{`@keyframes corumCampana{0%,100%{transform:rotate(0)}15%{transform:rotate(18deg)}30%{transform:rotate(-16deg)}45%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}75%{transform:rotate(4deg)}}`}</style>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"
                style={{ transformOrigin: '50% 10%', animation: sacudir ? 'corumCampana 1s ease-in-out' : 'none' }}>
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
              </svg>
              {noLeidos > 0 && (
                <span style={{ position: 'absolute', top: '6px', right: '5px', minWidth: '16px', height: '16px', borderRadius: '8px', background: '#D85A30', color: '#FFFFFF', fontSize: '10px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', border: '2px solid #0F6E56' }}>
                  {noLeidos > 9 ? '9+' : noLeidos}
                </span>
              )}
            </button>}
          </div>
        </header>
      )}

      {!esMovil && !enAyuda && (
        <button onClick={abrirAyuda} aria-label="Ayuda de esta pantalla" title="Ayuda de esta pantalla"
          style={{ position: 'fixed', right: '22px', bottom: '22px', zIndex: 35, width: '44px', height: '44px', borderRadius: '50%', border: 'none', background: '#0F6E56', color: '#FFFFFF', fontSize: '19px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(0,0,0,0.18)' }}>
          ?
        </button>
      )}
      {recorrido && <RecorridoBienvenida tipo={recorrido} nombre={perfil?.nombre?.split(' ')[0]} onCerrar={cerrarRecorrido} />}

      {/* En receso no salen los mensajes de cada pantalla (dedicación, ausencia...) */}
      <MensajeSorpresa key={mensajeSeccion?.tipo} mensaje={estadoApp.modo === 'receso' ? null : mensajeSeccion} onCerrar={cerrarMensajeSeccion} />

      <main style={{
        marginLeft: esMovil ? 0 : '232px',
        // En mobile, la barra superior fija mide 56px — este padding le deja lugar.
        // Se suma env(safe-area-inset-top) porque, instalada como PWA, la barra de
        // estado del teléfono puede superponerse al contenido si no se reserva.
        padding: esMovil ? 'calc(72px + env(safe-area-inset-top, 0px)) 16px 24px' : '28px 32px',
        flex: 1, minWidth: 0, minHeight: '100vh', width: esMovil ? '100%' : 'auto', zoom: zoom,
      }}>
        {esDireccion && !['/admin', '/admin/estado-app'].includes(location.pathname) && <BannerEstadoApp estado={estadoApp.estado} modo={estadoApp.modo} vistaCantante={!location.pathname.startsWith('/admin')} />}
        {children}
      </main>
    </div>
    </EstadoAppProvider>
  )
}