// ─────────────────────────────────────────────────────────────────────────────
// Versión imprimible de las respuestas de un cuestionario (solo director).
// Mismo mecanismo que el reporte de temporada: arma una página limpia en una
// ventana nueva y abre el diálogo de impresión, donde se puede "Guardar como PDF".
// que: 'pregunta' (resumen por pregunta), 'persona' (respuestas de cada uno) o 'todo'.
// ─────────────────────────────────────────────────────────────────────────────
import { tieneRespuesta, palabrasEscala, CARAS_ESCALA, tipoLabel } from '../hooks/useCuestionarios'

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const CUERDAS = ['soprano', 'mezzo', 'contralto', 'tenor', 'baritono', 'bajo']
const nombreCuerda = (v) => ({ soprano: 'Sopranos', mezzo: 'Mezzos', contralto: 'Contraltos', tenor: 'Tenores', baritono: 'Barítonos', bajo: 'Bajos' }[v] || 'Otros')
const coma = (n) => n.toFixed(1).replace('.', ',')
const fechaLarga = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

function barras(filas, total) {
  return `<div class="barras">${filas.map(({ label, cantidad, nombres }) => {
    const pct = total ? Math.round((cantidad / total) * 100) : 0
    return `<div class="barra"><span class="b-label">${esc(label)}</span><span class="b-pista"><span class="b-relleno" style="width:${pct}%"></span></span><span class="b-valor">${pct}% (${cantidad})</span></div>${
      nombres?.length ? `<div class="nombres">${esc(nombres.join(', '))}</div>` : ''}`
  }).join('')}</div>`
}

function resumenPregunta(p, i, respuestas, conNombres) {
  const con = respuestas.filter(r => tieneRespuesta(r.respuestas?.[p.id]))
  const val = (r) => r.respuestas[p.id]
  let cuerpo = ''

  if (!con.length) {
    cuerpo = '<p class="sin">Sin respuestas</p>'
  } else if (p.tipo === 'texto') {
    cuerpo = con.map(r => `<div class="cita"><p>${esc(val(r))}</p><span>— ${esc(r.nombre)}${r.voz ? ` · ${esc(r.voz)}` : ''}</span></div>`).join('')
  } else if (p.tipo === 'escala') {
    const palabras = palabrasEscala(p)
    const nums = con.map(r => Number(val(r))).filter(n => n >= 1 && n <= 5)
    const prom = nums.reduce((a, b) => a + b, 0) / (nums.length || 1)
    const porCuerda = CUERDAS.map(cu => {
      const n = con.filter(r => (r.voz || '').toLowerCase() === cu).map(r => Number(val(r)))
      return n.length ? `<span class="chip">${nombreCuerda(cu)}: <b>${coma(n.reduce((a, b) => a + b, 0) / n.length)}</b></span>` : ''
    }).filter(Boolean)
    cuerpo = `<div class="promedio"><b>${coma(prom)}</b> <span>promedio sobre 5</span></div>
      ${barras([5, 4, 3, 2, 1].map(v => {
        const quienes = con.filter(r => Number(val(r)) === v)
        return { label: `${CARAS_ESCALA[v - 1]} ${v} · ${palabras[v - 1]}`, cantidad: quienes.length, nombres: conNombres ? quienes.map(r => r.nombre) : null }
      }), con.length)}
      ${porCuerda.length > 1 ? `<div class="chips">${porCuerda.join('')}</div>` : ''}`
  } else {
    const conteo = {}
    for (const r of con) for (const v of (Array.isArray(val(r)) ? val(r) : [val(r)])) (conteo[v] = conteo[v] || []).push(r.nombre)
    const base = p.tipo === 'sino' ? ['Sí', 'No'] : (p.opciones || [])
    const orden = [...base.filter(o => conteo[o]), ...Object.keys(conteo).filter(o => !base.includes(o))]
      .sort((a, b) => conteo[b].length - conteo[a].length)
    const nadie = base.filter(o => !conteo[o])
    cuerpo = barras(orden.map(o => ({ label: o, cantidad: conteo[o].length, nombres: conNombres ? conteo[o] : null })), con.length)
      + (nadie.length ? `<p class="nota">Nadie eligió: ${esc(nadie.join(', '))}</p>` : '')
  }

  return `<section class="pregunta">
    <h3><span class="n">${i + 1}.</span> ${esc(p.texto)}</h3>
    <div class="meta">${esc(tipoLabel(p.tipo))} · ${con.length} ${con.length === 1 ? 'respuesta' : 'respuestas'}</div>
    ${cuerpo}
  </section>`
}

function valorPersona(p, valor) {
  if (!tieneRespuesta(valor)) return '<span class="sin">Sin responder</span>'
  if (p.tipo === 'escala') return `${CARAS_ESCALA[Number(valor) - 1] || ''} ${esc(valor)} de 5 · ${esc(palabrasEscala(p)[Number(valor) - 1] || '')}`
  if (Array.isArray(valor)) return esc(valor.join(', '))
  return esc(valor).replace(/\n/g, '<br>')
}

function bloquePersona(r, preguntas) {
  return `<section class="persona">
    <h3>${esc(r.nombre)}${r.voz ? ` <span class="voz">${esc(r.voz)}</span>` : ''}
      <span class="fecha">${r.enviado_en ? `enviado el ${esc(fechaLarga(r.enviado_en))}` : 'sin terminar'}</span></h3>
    <table class="resp">${preguntas.map((p, i) => `<tr><td class="q">${i + 1}. ${esc(p.texto)}</td><td>${valorPersona(p, r.respuestas?.[p.id])}</td></tr>`).join('')}</table>
  </section>`
}

export function imprimirCuestionario(datos, { que = 'todo', conNombres = true, nombreCoro = '' } = {}) {
  const { cuestionario, preguntas, respuestas, faltan } = datos
  const enviadas = respuestas.filter(r => r.enviado_en)
  const total = enviadas.length + faltan.length
  const hoy = new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

  const partes = []
  if (que !== 'persona') {
    partes.push(`<h2>Resumen por pregunta</h2>${preguntas.map((p, i) => resumenPregunta(p, i, enviadas, conNombres)).join('')}`)
  }
  if (que !== 'pregunta') {
    partes.push(`<h2 class="${que === 'todo' ? 'salto' : ''}">Respuestas por persona</h2>${
      enviadas.length ? enviadas.map(r => bloquePersona(r, preguntas)).join('') : '<p class="sin">Todavía nadie envió sus respuestas.</p>'}`)
  }

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${esc(cuestionario.titulo)}${nombreCoro ? ` · ${esc(nombreCoro)}` : ''}</title>
<style>
  @page { size: A4; margin: 16mm 15mm 18mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11.5px; color: #1A1A18; padding: 28px; max-width: 820px; margin: 0 auto; }
  @media print { body { padding: 0; max-width: none; } }
  header { border-bottom: 1px solid #E8E6DF; padding-bottom: 12px; margin-bottom: 14px; }
  .eyebrow { font-size: 9.5px; font-weight: 700; color: #5B3B8C; letter-spacing: 0.8px; text-transform: uppercase; }
  h1 { font-family: Georgia, serif; font-weight: normal; font-size: 24px; margin: 4px 0 3px; }
  .sub { color: #888780; font-size: 11.5px; }
  .avance { display: flex; align-items: center; gap: 12px; background: #F3EFF8; border-radius: 8px; padding: 10px 14px; margin-bottom: 18px; }
  .avance b { font-family: Georgia, serif; font-weight: normal; font-size: 22px; color: #3D1C6E; }
  .avance .faltan { color: #5F5E5A; font-size: 10.5px; margin-left: auto; text-align: right; max-width: 60%; }
  h2 { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; border-bottom: 1px solid #E8E6DF; padding-bottom: 5px; margin: 4px 0 10px; }
  h2.salto { break-before: page; page-break-before: always; }
  section { break-inside: avoid; page-break-inside: avoid; margin-bottom: 14px; }
  h3 { font-size: 12.5px; font-weight: 700; margin-bottom: 2px; }
  h3 .n { color: #B4B2A9; font-weight: 500; }
  .meta { color: #888780; font-size: 9.5px; margin-bottom: 7px; }
  .sin { color: #888780; font-style: italic; }
  .nota { color: #888780; font-size: 9.5px; margin-top: 4px; }
  .promedio { margin-bottom: 6px; }
  .promedio b { font-family: Georgia, serif; font-weight: normal; font-size: 22px; color: #0F6E56; }
  .promedio span { color: #888780; font-size: 10px; }
  .barras { display: grid; gap: 4px; }
  .barra { display: grid; grid-template-columns: 170px 1fr 70px; align-items: center; gap: 10px; }
  .b-label { color: #2C2C2A; }
  .b-pista { height: 7px; background: #F1EFE8; border-radius: 4px; overflow: hidden; }
  .b-relleno { display: block; height: 100%; background: #1D9E75; border-radius: 4px; }
  .b-valor { text-align: right; color: #5F5E5A; }
  .nombres { color: #888780; font-size: 9.5px; margin: -1px 0 3px; padding-left: 2px; }
  .chips { margin-top: 6px; }
  .chip { display: inline-block; background: #F1EFE8; color: #5F5E5A; border-radius: 10px; padding: 2px 8px; margin: 0 4px 4px 0; font-size: 10px; }
  .cita { border-left: 3px solid #DCD0EE; padding: 2px 0 2px 10px; margin-bottom: 7px; }
  .cita p { white-space: pre-wrap; line-height: 1.45; }
  .cita span { color: #888780; font-size: 9.5px; }
  .persona h3 { display: flex; align-items: baseline; gap: 8px; border-bottom: 1px solid #F1EFE8; padding-bottom: 4px; margin-bottom: 4px; }
  .persona .voz { font-size: 9.5px; font-weight: 600; color: #5F5E5A; background: #F1EFE8; border-radius: 8px; padding: 1px 7px; text-transform: capitalize; }
  .persona .fecha { margin-left: auto; font-weight: 400; color: #888780; font-size: 9.5px; }
  table.resp { width: 100%; border-collapse: collapse; }
  table.resp td { padding: 4px 0; vertical-align: top; border-bottom: 1px solid #F8F7F3; }
  table.resp td.q { color: #5F5E5A; width: 46%; padding-right: 12px; }
  footer { margin-top: 20px; padding-top: 8px; border-top: 1px solid #E8E6DF; color: #888780; font-size: 9.5px; }
</style>
</head>
<body>
  <header>
    <div class="eyebrow">Cuestionario</div>
    <h1>${esc(cuestionario.titulo)}</h1>
    <div class="sub">${esc(nombreCoro)}${nombreCoro ? ' · ' : ''}${preguntas.length} preguntas · ${cuestionario.estado === 'cerrado' ? 'cerrado' : 'abierto'}</div>
  </header>
  <div class="avance">
    <span><b>${enviadas.length}</b> de ${total} respondieron</span>
    ${faltan.length ? `<span class="faltan">Faltan: ${esc(faltan.map(f => f.nombre).join(', '))}</span>` : ''}
  </div>
  ${partes.join('\n')}
  <footer>CORUM${nombreCoro ? ` · ${esc(nombreCoro)}` : ''} · generado el ${esc(hoy)}</footer>
</body>
</html>`

  const ventana = window.open('', '_blank')
  if (!ventana) return false
  ventana.document.write(html)
  ventana.document.close()
  ventana.focus()
  setTimeout(() => ventana.print(), 500)
  return true
}
