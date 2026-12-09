import { renderSvg, type IconDef, type IconStyle } from '@maniculeicons/icons'
import type { Prefs } from './prefs'

export const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())

export function svgString(icon: IconDef, p: Prefs, accent: string, style: IconStyle = p.style) {
  return renderSvg(
    icon,
    {
      style,
      size: p.size,
      strokeWidth: p.strokeWidth,
      color: p.color ?? 'currentColor',
      secondaryColor: p.secondary ?? accent,
      idPrefix: 'mi',
    },
    true,
  )
}

export function jsxString(icon: IconDef, p: Prefs, style: IconStyle = p.style) {
  const props: string[] = []
  if (style !== 'outline') props.push(`variant="${style}"`)
  if (p.size !== 24) props.push(`size={${p.size}}`)
  if (p.strokeWidth !== 2) props.push(`strokeWidth={${p.strokeWidth}}`)
  if (p.color) props.push(`color="${p.color}"`)
  if (p.secondary && (style === 'gradient' || style === 'glass')) props.push(`secondaryColor="${p.secondary}"`)
  const name = `${pascal(icon.name)}Icon`
  return `import { ${name} } from '@maniculeicons/react'\n\n<${name}${props.length ? ' ' + props.join(' ') : ''} />`
}

/** Snippet for the framework-free `<manicule-icon>` element. */
export function htmlString(icon: IconDef, p: Prefs, style: IconStyle = p.style) {
  const attrs = [`name="${icon.name}"`]
  if (style !== 'outline') attrs.push(`variant="${style}"`)
  if (p.size !== 24) attrs.push(`size="${p.size}"`)
  if (p.strokeWidth !== 2) attrs.push(`stroke-width="${p.strokeWidth}"`)
  if (p.color) attrs.push(`color="${p.color}"`)
  if (p.secondary && (style === 'gradient' || style === 'glass')) attrs.push(`secondary-color="${p.secondary}"`)
  return `<script type="module">\n  import '@maniculeicons/icons/element'\n</script>\n\n<manicule-icon ${attrs.join(' ')}></manicule-icon>`
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadSvg(icon: IconDef, p: Prefs, accent: string) {
  save(new Blob([svgString(icon, p, accent)], { type: 'image/svg+xml' }), `${icon.name}-${p.style}.svg`)
}

/** PNG at 4× the chosen size, in a concrete color (currentColor has no meaning in a PNG). */
export async function downloadPng(icon: IconDef, p: Prefs, ink: string, accent: string) {
  const scale = 4
  const px = p.size * scale
  const svg = renderSvg(icon, {
    style: p.style === 'animated' ? 'outline' : p.style,
    size: px,
    strokeWidth: p.strokeWidth,
    color: p.color ?? ink,
    secondaryColor: p.secondary ?? accent,
    idPrefix: 'png',
  })
  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = px
  canvas.getContext('2d')!.drawImage(img, 0, 0, px, px)
  canvas.toBlob((b) => b && save(b, `${icon.name}-${p.style}@${scale}x.png`), 'image/png')
}
