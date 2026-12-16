import { useEffect, useRef, useState } from 'react'

// Decide entre tabla y tarjetas según el ancho REAL del panel (no el de la ventana):
// en una tablet el menú lateral le quita espacio al contenido y una tabla de
// columnas fijas lo desborda (la página se estira y el menú se achica).
// Uso: const [ref, compacto] = usePanelCompacto(); <div ref={ref}> ...
export function usePanelCompacto(anchoMinTabla = 800) {
  const ref = useRef(null)
  const [compacto, setCompacto] = useState(() => window.innerWidth <= 768)
  useEffect(() => {
    const el = ref.current
    const medir = () => setCompacto(window.innerWidth <= 768 || (el ? el.clientWidth < anchoMinTabla : false))
    medir()
    if (el && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(medir)
      ro.observe(el)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [anchoMinTabla])
  return [ref, compacto]
}
