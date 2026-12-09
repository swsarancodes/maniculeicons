/**
 * Manicule Icons — 30 second launch film, in three.js.
 *
 * The renderer calls window.__seek(t) per frame and screenshots the canvas.
 * Every shot is a pure function of t, so frames render in any order.
 * Musical grid: 120 BPM, beat 0.5 s, bar 2 s.
 */
import * as THREE from 'three'
import { createStage } from './stage3d'
import { buildFilm, type Hit } from './film'
import { renderScore } from './score'

const DURATION = 30

await document.fonts.ready
await Promise.all(['400 100px "Instrument Serif"', '400 20px Geist', '600 20px Geist', '400 20px "Geist Mono"'].map((f) => document.fonts.load(f)))

const stage = createStage(document.getElementById('gl') as HTMLCanvasElement)
const hits: Hit[] = []
const shots = buildFilm(stage, hits)
const L = stage.lights
const box2Home = L.box2.position.clone()
const BLOOM = stage.bloom.strength
const BLOOM_T = stage.bloom.threshold
const BLOOM_R = stage.bloom.radius

// Deterministic hand-held noise for camera shake.
const noise = (x: number, s: number) => Math.sin(x * 1.7 + s) * 0.6 + Math.sin(x * 3.1 + s * 2.3) * 0.3 + Math.sin(x * 7.3 + s * 4.1) * 0.1

function seek(t: number) {
  const g = stage.grade.uniforms
  g.flash.value = 0
  g.fade.value = 0
  L.warm.intensity = 0
  L.box2.position.copy(box2Home)
  L.box2.lookAt(0, 0, 0)
  stage.bloom.strength = BLOOM
  stage.bloom.threshold = BLOOM_T
  stage.bloom.radius = BLOOM_R
  for (const s of shots) {
    const on = t >= s.a && t < s.b
    s.root.visible = on
    if (on) s.update(t)
  }
  // impacts: a short flash, a bloom kick, and a decaying shake
  let sh = 0
  for (const h of hits) {
    const d = t - h.t
    if (d < 0 || d > 1) continue
    g.flash.value += h.a * 0.35 * Math.exp(-d * 22)
    stage.bloom.strength += h.a * 0.25 * Math.exp(-d * 9)
    sh += h.shake * Math.exp(-d * 7)
  }
  if (sh > 0.001) {
    const cam = stage.camera
    cam.updateMatrixWorld()
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0)
    const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1)
    cam.position.addScaledVector(right, noise(t * 40, 1) * sh * 0.5).addScaledVector(up, noise(t * 40, 7) * sh * 0.5)
    cam.rotateZ(noise(t * 30, 3) * sh * 0.006)
  }
  stage.render(t)
}

declare global {
  interface Window {
    __seek: (t: number) => void
    __ready: boolean
    __duration: number
    __audio: () => Promise<string>
  }
}
window.__seek = seek
window.__duration = DURATION
window.__audio = () => renderScore(DURATION)

// Warm every shot once so textures and shaders are compiled before frame 0.
for (const s of shots) seek((s.a + s.b) / 2)
await new Promise((r) => setTimeout(r, 400))
for (const s of shots) seek((s.a + s.b) / 2)
seek(0)
window.__ready = true
