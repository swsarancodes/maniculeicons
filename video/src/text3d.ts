/**
 * Typography in the 3D world: text drawn to a canvas with the site's real
 * fonts, mapped onto a plane. Lives in the scene, so it gets depth of field,
 * parallax and grain like everything else. Re-drawable for typing effects.
 */
import * as THREE from 'three'

export type Run = { text: string; color?: string }
export interface TextOpts {
  font: string // CSS font shorthand without size, e.g. '400 "Instrument Serif"'
  px: number // glyph size in canvas pixels
  unit?: number // world units per canvas pixel
  color?: string
  tracking?: number // em
  align?: 'left' | 'center'
  maxChars?: number // reserve width for typing
  caret?: string
}

const SS = 2 // supersample

export function text3d(runs: Run[] | string, o: TextOpts) {
  const unit = o.unit ?? 0.05
  const tracking = (o.tracking ?? 0) * o.px
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const font = `${o.font.replace(/^(\d+)\s/, '$1 ')}`.replace(/^/, '')
  const fontStr = (() => {
    const m = /^(\d+)\s+(.*)$/.exec(font)
    return m ? `${m[1]} ${o.px * SS}px ${m[2]}` : `${o.px * SS}px ${font}`
  })()
  ctx.font = fontStr
  const norm = (r: Run[] | string): Run[] => (typeof r === 'string' ? [{ text: r }] : r)
  const measure = (rs: Run[]) => rs.reduce((w, r) => w + ctx.measureText(r.text).width + tracking * SS * [...r.text].length, 0)
  const full = norm(runs)
  const fullText = full.map((r) => r.text).join('')
  const reserveW = o.maxChars ? ctx.measureText('M'.repeat(o.maxChars)).width : measure(full)
  const padX = o.px * SS * 0.25
  canvas.width = Math.ceil(reserveW + padX * 2 + (o.caret ? o.px * SS * 0.7 : 0))
  canvas.height = Math.ceil(o.px * SS * 1.45)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })
  const w = (canvas.width / SS) * unit
  const h = (canvas.height / SS) * unit
  const geo = new THREE.PlaneGeometry(w, h)
  if (o.align === 'left') geo.translate(w / 2 - (padX / SS) * unit, 0, 0)
  const mesh = new THREE.Mesh(geo, mat)

  /** Draw the first n characters (all by default). */
  const draw = (n = fullText.length, caretOn = false) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.font = fontStr
    ctx.textBaseline = 'middle'
    let x = padX
    const y = canvas.height * 0.53
    let left = n
    for (const r of full) {
      if (left <= 0) break
      ctx.fillStyle = r.color ?? o.color ?? '#F3EFE8'
      for (const ch of r.text) {
        if (left-- <= 0) break
        ctx.fillText(ch, x, y)
        x += ctx.measureText(ch).width + tracking * SS
      }
    }
    if (caretOn && o.caret) {
      ctx.fillStyle = o.caret
      ctx.fillRect(x + 4, y - o.px * SS * 0.5, o.px * SS * 0.5, o.px * SS * 1.0)
    }
    tex.needsUpdate = true
  }
  draw()
  return { mesh, mat, draw, length: fullText.length, width: w, height: h }
}
