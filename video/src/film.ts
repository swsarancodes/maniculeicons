/**
 * The shots. Each shot owns a group and an update(t) that is a pure function
 * of global time, so any frame can be rendered in any order.
 *
 * 120 BPM: beat 0.5 s, bar 2 s.
 *   S1 0.0–2.5   Ignition   the hand draws itself in light
 *   S2 2.5–4.5   Title      ☞ Manicule
 *   S3 4.5–10.5  Finishes   one rocket, seven materials, light-sweep wipes
 *   S4 10.5–15   The set    a tunnel of all 499, then order
 *   S5 15–19     Product    the real UI, in depth
 *   S6 19–23     Code       one line, one icon
 *   S7 23–26.5   Liftoff
 *   S8 26.5–30   Lockup
 */
import * as THREE from 'three'
import gsap from 'gsap'
import { getIcon, icons, type IconStyle } from '../../packages/core/src'
import { allMats, buildIcon, createMats } from './icon3d'
import { text3d } from './text3d'
import type { Stage } from './stage3d'

const pe = (n: string) => gsap.parseEase(n) as (x: number) => number
const E = {
  io: pe('power3.inOut'),
  io2: pe('power2.inOut'),
  o: pe('expo.out'),
  o3: pe('power3.out'),
  i: pe('power3.in'),
  i4: pe('power4.in'),
  s: pe('sine.inOut'),
  bo: pe('back.out(1.4)'),
}
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const mix = (a: number, b: number, u: number) => a + (b - a) * u
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const lerp3 = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u)

let seed = 11
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const SERIF = '400 "Instrument Serif"'
const SANS = '600 Geist'
const MONO = '400 "Geist Mono"'

export interface Shot {
  a: number
  b: number
  root: THREE.Group
  update: (t: number) => void
}

export interface Hit {
  t: number
  a: number
  shake: number
}

/** A rocket (or any icon) built in several finishes that hand over with light-sweep wipes. */
function finishRig(stage: Stage, name: string, styles: IconStyle[]) {
  const icon = getIcon(name)!
  const root = new THREE.Group() // rotates
  const N = v3(0.34, 1, 0).normalize() // sweep direction, world space
  const S = 19 // half extent along N
  const versions = styles.map((st) => {
    const m = createMats()
    const lo = new THREE.Plane(N.clone(), 1e6)
    const hi = new THREE.Plane(N.clone().negate(), 1e6)
    for (const mat of allMats(m)) mat.clippingPlanes = [lo, hi]
    m.light.color.setRGB(2.4, 2.25, 2.1)
    m.lightAccent.color.setRGB(3.4, 1.0, 0.62)
    const ic = buildIcon(icon, st, m, 'hi', 0.38)
    root.add(ic.group)
    return { st, ic, lo, hi }
  })
  const barMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 1.6), toneMapped: false, transparent: true })
  const bar = new THREE.Mesh(new THREE.BoxGeometry(30, 0.06, 0.06), barMat)
  bar.rotation.z = Math.atan2(-N.x, N.y)
  bar.visible = false
  const holder = new THREE.Group()
  holder.add(root)

  /**
   * wipes[i]: when version i starts sweeping in. dur: sweep length.
   * Returns the active wipe's progress, for sound/flash bookkeeping.
   */
  function update(t: number, wipes: number[], dur = 0.34, all = false) {
    holder.updateMatrixWorld(true)
    const c = new THREE.Vector3().setFromMatrixPosition(holder.matrixWorld)
    const s0 = N.dot(c)
    const edge = (i: number) => {
      if (i >= wipes.length) return -1e6 // nothing after the last one
      return s0 + mix(S, -S, E.io2(seg(t, wipes[i], wipes[i] + dur)))
    }
    let active = -1
    versions.forEach((v, i) => {
      const e0 = edge(i)
      const e1 = i + 1 < wipes.length ? edge(i + 1) : s0 - 1e6
      if (all) {
        v.lo.constant = 1e6
        v.hi.constant = 1e6
      } else {
        v.lo.constant = -e0 // keep s > e0
        v.hi.constant = i + 1 < wipes.length ? e1 : 1e6 // keep s < e1
      }
      v.ic.group.visible = all || (t >= wipes[i] && (i + 1 >= wipes.length || t < wipes[i + 1] + dur))
      if (v.st === 'animated') v.ic.setDraw(seg(t, wipes[i] + 0.02, wipes[i] + 1.1))
      const u = seg(t, wipes[i], wipes[i] + dur)
      if (u > 0 && u < 1) active = i
    })
    if (active >= 0 && !all) {
      const u = seg(t, wipes[active], wipes[active] + dur)
      const e = edge(active)
      bar.visible = false
      bar.position.copy(c).addScaledVector(N, e - s0)
      barMat.opacity = Math.sin(Math.PI * u)
    } else bar.visible = false
  }
  return { holder, root, versions, update, bar }
}

export function buildFilm(stage: Stage, hits: Hit[]) {
  const shots: Shot[] = []
  const { camera, scene } = stage
  const cam = (pos: THREE.Vector3, look: THREE.Vector3, roll = 0) => {
    camera.position.copy(pos)
    camera.up.set(Math.sin(roll), Math.cos(roll), 0)
    camera.lookAt(look)
  }
  const dof = (focusDist: number, aperture: number) => {
    const u = stage.bokeh.uniforms as Record<string, { value: number }>
    u.focus.value = focusDist
    u.aperture.value = aperture
  }
  const shot = (a: number, b: number, update: (t: number, root: THREE.Group) => void) => {
    const root = new THREE.Group()
    scene.add(root)
    const s: Shot = { a, b, root, update: (t) => update(t, root) }
    shots.push(s)
    return s
  }
  const hit = (t: number, a: number, shake = 0) => hits.push({ t, a, shake })
  const L = stage.lights

  // ═══ S1 Ignition 0–2.5 ═══════════════════════════════
  {
    const mats = createMats()
    // close to camera the neon must sit just over the bloom threshold, not far beyond it
    mats.light.color.setRGB(3.2, 3.0, 2.8)
    mats.lightAccent.color.setRGB(4.4, 1.3, 0.8)
    const light = buildIcon(getIcon('manicule')!, 'animated', mats, 'hi', 0.22)
    const solid = buildIcon(getIcon('manicule')!, 'solid', mats)
    // the 24 grid in hairlines, plus keylines in vermilion
    const gpts: number[] = []
    for (let i = 0; i <= 24; i++) gpts.push(i - 12, -12, -3, i - 12, 12, -3, -12, i - 12, -3, 12, i - 12, -3)
    const ggeo = new THREE.BufferGeometry()
    ggeo.setAttribute('position', new THREE.Float32BufferAttribute(gpts, 3))
    const gmat = new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 0.48, 0.45), transparent: true, opacity: 0 })
    const grid = new THREE.LineSegments(ggeo, gmat)
    const kmat = new THREE.LineBasicMaterial({ color: new THREE.Color(1.6, 0.5, 0.32), transparent: true, opacity: 0, toneMapped: false })
    const circle = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, i) => v3(Math.cos((i / 128) * Math.PI * 2) * 10, Math.sin((i / 128) * Math.PI * 2) * 10, -2.9))), kmat)
    const square = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([v3(-9, -9, -2.9), v3(9, -9, -2.9), v3(9, 9, -2.9), v3(-9, 9, -2.9)]), kmat)
    shot(0, 2.5, (t, root) => {
      if (!root.children.length) root.add(light.group, solid.group, grid, circle, square)
      const lit = t < 2.25
      light.group.visible = lit
      solid.group.visible = !lit
      light.setDraw(E.io2(seg(t, 0.2, 2.0)))
      gmat.opacity = 0.22 * E.o3(seg(t, 0.05, 0.9)) * (lit ? 1 : 0.6)
      kmat.opacity = 0.9 * E.o3(seg(t, 0.4, 1.2))
      const u = E.io(seg(t, 0, 2.2))
      const pos = lerp3(v3(-9, 4, 13), v3(3, -1, 60), u)
      const look = lerp3(v3(-6, 2, 0), v3(0, 0, 0), u)
      cam(pos, look, mix(0.35, 0, u))
      dof(pos.distanceTo(look), mix(0.006, 0.0008, u))
      stage.bloom.strength = 0.9
      stage.bloom.radius = 0.5
      stage.grade.uniforms.fade.value = 1 - E.o3(seg(t, 0, 0.5))
      if (!lit) {
        const k = E.o(seg(t, 2.25, 2.5))
        solid.group.scale.setScalar(mix(1.08, 1, k))
      }
    })
    hit(2.25, 0.9, 0.8)
  }

  // ═══ S2 Title 2.5–4.5 ════════════════════════════════
  {
    const mats = createMats()
    const hand = buildIcon(getIcon('manicule')!, 'solid', mats)
    const word = text3d('Manicule', { font: SERIF, px: 320, unit: 0.042, align: 'left' })
    const sub = text3d('499 open-source icons', { font: MONO, px: 34, unit: 0.042, align: 'left', color: '#8F8A82', tracking: 0.04 })
    const clipY = new THREE.Plane(v3(0, 1, 0), 0)
    word.mat.clippingPlanes = [clipY]
    shot(2.5, 4.5, (t, root) => {
      if (!root.children.length) root.add(hand.group, word.mesh, sub.mesh)
      const k = E.o(seg(t, 2.5, 3.4))
      hand.group.position.set(mix(-30, -27, k), 0.5, mix(-6, 4, k))
      hand.group.rotation.set(0.05, mix(-1.5, -0.32, k) + (t - 2.5) * 0.08, 0)
      hand.group.scale.setScalar(0.62)
      // the word rises from behind a line
      const base = -6.4
      clipY.constant = -base
      const r = E.o(seg(t, 2.62, 3.4))
      word.mesh.position.set(-14, mix(base - 7, 0, r), 0)
      sub.mesh.position.set(-13.2, -9.5, 0)
      sub.mat.opacity = E.o3(seg(t, 3.3, 3.8))
      // push in, then dive through
      const d = E.i4(seg(t, 4.05, 4.5))
      const z = mix(88, 80, seg(t, 2.5, 4.05)) - d * 72
      cam(v3(mix(2, 0, k), 0.5, z), v3(-2, 0, 0))
      dof(z, 0.0009 + d * 0.004)
      L.warm.intensity = 0
    })
    hit(2.5, 0.35, 0.5)
  }

  // ═══ S3 Seven finishes 4.5–10.5 ══════════════════════
  const FIN: IconStyle[] = ['outline', 'solid', 'duotone', 'bulk', 'gradient', 'glass', 'animated']
  const W3 = FIN.map((_, i) => 4.5 + i * 0.75)
  {
    const rig = finishRig(stage, 'rocket', FIN)
    const row = FIN.map((_, i) => (i - 3) * 27)
    shot(4.5, 10.5, (t, root) => {
      if (!root.children.length) root.add(rig.holder, rig.bar)
      const reveal = E.io(seg(t, 9.75, 10.35))
      const all = t >= 9.75
      // hero turn
      rig.root.rotation.set(0.12 + 0.04 * Math.sin(t * 1.3), -0.75 + (t - 4.5) * 0.32, 0.03 * Math.sin(t * 0.9))
      rig.holder.position.set(mix(7, 0, reveal), 0, 0)
      if (all) {
        rig.root.rotation.y = mix(rig.root.rotation.y, -0.3, reveal)
        rig.versions.forEach((v, i) => {
          v.ic.group.position.x = mix(0, row[i], reveal)
          v.ic.group.position.z = mix(0, -Math.abs(i - 3) * 4, reveal)
        })
      } else rig.versions.forEach((v) => v.ic.group.position.set(0, 0, 0))
      rig.update(t, W3, 0.34, all)
      const z = mix(mix(64, 52, seg(t, 4.5, 9.75)), 250, reveal)
      cam(v3(mix(-2, 0, reveal), mix(2, 6, reveal), z), v3(mix(4, 0, reveal), 0, 0), 0.03 * Math.sin(t * 0.7))
      dof(z, mix(0.0012, 0.0002, reveal))
      L.warm.intensity = 0
    })
    W3.forEach((w, i) => hit(w + 0.05, 0.12 + i * 0.02, 0.15))
    hit(9.75, 0.25, 0.4)
  }

  // ═══ S4 The set 10.5–15 ══════════════════════════════
  {
    const mats = createMats()
    const STY: IconStyle[] = ['solid', 'gradient', 'outline', 'solid', 'duotone', 'bulk', 'gradient', 'solid']
    const COLS = 32
    const CELL = 7.2
    const zEnd = -560
    const gridZ = zEnd - 262
    const items = icons.map((ic, i) => {
      const g = buildIcon(ic, STY[i % STY.length], mats, 'lo').group
      g.scale.setScalar(0.22)
      const th = i * 2.399963
      const r = 15 + rnd() * 13
      const from = v3(Math.cos(th) * r, Math.sin(th) * r, 20 - i * 1.75)
      const to = v3(((i % COLS) - (COLS - 1) / 2) * CELL, (7.5 - Math.floor(i / COLS)) * CELL, gridZ)
      return { g, from, to, ph: rnd() * Math.PI * 2, sp: 0.6 + rnd() * 0.9, d: rnd() }
    })
    shot(10.5, 15.0, (t, root) => {
      if (!root.children.length) for (const it of items) root.add(it.g)
      const fly = E.io(seg(t, 10.5, 13.75))
      const camZ = mix(70, zEnd, fly)
      for (const it of items) {
        const u = E.io(seg(t, 13.3 + it.d * 0.55, 14.25 + it.d * 0.55))
        const p = lerp3(it.from, it.to, u)
        p.z += Math.sin(Math.PI * u) * 40
        it.g.position.copy(p)
        const spin = it.ph + t * it.sp
        it.g.rotation.set((1 - u) * Math.sin(spin) * 0.6, (1 - u) * spin, 0)
      }
      const roll = mix(0, 0.5, fly) * (1 - seg(t, 13.4, 14.4))
      cam(v3(0, 0, camZ), v3(0, 0, camZ - 60), roll)
      dof(mix(40, 262, seg(t, 13.6, 14.4)), mix(0.0025, 0.00025, seg(t, 13.4, 14.4)))
      L.warm.intensity = 0
    })
    hit(10.5, 0.7, 1)
    hit(14.6, 0.25, 0.3)
  }

  // ═══ S5 Product 15–19 ════════════════════════════════
  {
    const loader = new THREE.TextureLoader()
    const panel = (src: string) => {
      const tex = loader.load(`./assets/ui-${src}.png`)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 16
      const side = new THREE.MeshStandardMaterial({ color: '#1c1b1a', roughness: 0.5, metalness: 0.2 })
      const face = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
      const m = new THREE.Mesh(new THREE.BoxGeometry(160, 100, 1.4), [side, side, side, side, face, side])
      return m
    }
    const lib = panel('library')
    const stu = panel('studio')
    shot(15.0, 19.0, (t, root) => {
      if (!root.children.length) root.add(lib, stu)
      // library: slow low-angle glide
      const u = E.s(seg(t, 15.0, 17.1))
      const out = E.io(seg(t, 16.85, 17.45))
      lib.position.set(mix(0, -190, out), 0, mix(0, -60, out))
      lib.rotation.set(0, mix(0.08, 0.6, out), 0)
      // studio: slides in, then the camera leans into its stage
      const inn = E.o(seg(t, 16.9, 17.6))
      stu.position.set(mix(230, 0, inn), 0, mix(-40, 0, inn))
      stu.rotation.set(0, mix(-0.7, -0.06, inn), 0)
      if (t < 17.0) {
        const pos = lerp3(v3(-92, -34, 96), v3(26, 4, 150), u)
        const look = lerp3(v3(-14, 6, 0), v3(6, 0, 0), u)
        cam(pos, look, mix(-0.06, 0, u))
        dof(pos.distanceTo(look), 0.0011)
      } else {
        const p = E.io(seg(t, 17.2, 18.95))
        const pos = lerp3(v3(40, 8, 165), v3(-6, 10, 66), p)
        const look = lerp3(v3(4, 0, 0), v3(-1, 5, 0), p)
        cam(pos, look, mix(0, 0.04, p))
        dof(pos.distanceTo(look), mix(0.0008, 0.0016, p))
      }
      L.warm.intensity = 0
    })
    hit(15.0, 0.6, 0.6)
    hit(17.0, 0.3, 0.4)
  }

  // ═══ S6 Code 19–23 ═══════════════════════════════════
  const CODE_STYLES: IconStyle[] = ['glass', 'gradient', 'outline', 'solid']
  const W6 = [20.65, 21.3, 21.8, 22.3]
  {
    const rig = finishRig(stage, 'rocket', CODE_STYLES)
    const install = text3d(
      [
        { text: '$ ', color: '#8F8A82' },
        { text: 'npm i @maniculeicons/react', color: '#F3EFE8' },
      ],
      { font: MONO, px: 84, unit: 0.04, align: 'left', caret: '#FF6A47' },
    )
    const runs = (v: string) => [
      { text: '<', color: '#8F8A82' },
      { text: 'RocketIcon ', color: '#F3EFE8' },
      { text: 'variant', color: '#B9B3A9' },
      { text: '=', color: '#8F8A82' },
      { text: `"${v}"`, color: '#FF8F73' },
      { text: ' />', color: '#8F8A82' },
    ]
    const codes = CODE_STYLES.map((v) => text3d(runs(v), { font: MONO, px: 92, unit: 0.04, align: 'left', caret: '#FF6A47', maxChars: 32 }))
    shot(19.0, 23.0, (t, root) => {
      if (!root.children.length) root.add(rig.holder, rig.bar, install.mesh, ...codes.map((c) => c.mesh))
      // install line types, then steps aside
      const ti = seg(t, 19.1, 19.6)
      install.draw(Math.round(ti * install.length), t < 19.75)
      const lift = E.io(seg(t, 19.65, 20.05))
      install.mesh.position.set(mix(-26, -34, lift), mix(-2, -24, lift), 0)
      install.mesh.scale.setScalar(mix(1, 0.6, lift))
      install.mat.opacity = mix(1, 0.5, lift)
      // the JSX line
      let vi = 0
      for (let i = 0; i < W6.length; i++) if (t >= W6[i]) vi = i
      codes.forEach((c, i) => {
        c.mesh.visible = i === vi && t >= 19.7
        c.mesh.position.set(-34, -15, 0)
      })
      const typed = seg(t, 19.7, 20.55)
      const c0 = codes[vi]
      c0.draw(vi === 0 ? Math.round(typed * c0.length) : c0.length, Math.floor(t * 4) % 2 === 0 || t < 20.6)
      // the rocket arrives out of the code, then changes finish with the variant
      const tremble = seg(t, 22.55, 23.0)
      rig.holder.position.set(Math.sin(t * 90) * 0.12 * tremble, 9 + Math.sin(t * 77) * 0.12 * tremble, 0)
      rig.root.rotation.set(0.1, -0.5 + (t - 20.6) * 0.45, 0)
      rig.holder.scale.setScalar(0.74)
      rig.update(t, W6, 0.3)
      const k = E.s(seg(t, 19.0, 23.0))
      const pos = v3(mix(34, -10, k), mix(-8, 4, k), mix(122, 104, k))
      cam(pos, v3(2, 0, 0), mix(-0.04, 0.02, k))
      dof(pos.length(), 0.0007)
      L.warm.intensity = 0
    })
    hit(19.0, 0.4, 0.4)
    W6.forEach((w) => hit(w + 0.04, 0.18, 0.2))
  }

  // ═══ S7 Liftoff 23–26.5 ══════════════════════════════
  {
    const mats = createMats()
    const rocket = buildIcon(getIcon('rocket')!, 'gradient', mats)
    const flame = new THREE.Group()
    const core = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 1, 8, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8, 7), toneMapped: false }))
    const halo = new THREE.Mesh(new THREE.CapsuleGeometry(1.8, 1, 8, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.6, 0.9), toneMapped: false, transparent: true, opacity: 0.55 }))
    flame.add(core, halo)
    const fmats = createMats()
    const STY: IconStyle[] = ['solid', 'gradient', 'outline', 'bulk']
    const field = Array.from({ length: 150 }, (_, i) => {
      const ic = icons[(i * 37) % icons.length]
      const g = buildIcon(ic, STY[i % 4], fmats, 'lo').group
      g.scale.setScalar(0.24)
      const th = rnd() * Math.PI * 2
      const r = 20 + rnd() * 40
      g.position.set(Math.cos(th) * r, -40 + rnd() * 1100, Math.sin(th) * r - 10)
      return { g, ph: rnd() * 6, sp: 0.5 + rnd() }
    })
    shot(23.0, 26.5, (t, root) => {
      if (!root.children.length) {
        root.add(rocket.group, flame)
        for (const f of field) root.add(f.g)
      }
      const go = E.i(seg(t, 23.55, 26.3))
      const y = go * 980
      const shake = seg(t, 23.0, 23.6) * (1 - go)
      rocket.group.position.set(Math.sin(t * 83) * 0.25 * shake, y + Math.sin(t * 71) * 0.2 * shake, 0)
      rocket.group.rotation.set(0.1, -0.35 + (t - 23) * 0.5, Math.sin(t * 3) * 0.03)
      const ign = E.o(seg(t, 23.15, 23.6))
      const len = ign * (5 + go * 30) * (0.9 + 0.1 * Math.sin(t * 61))
      flame.position.set(rocket.group.position.x, y - 9.5 - len / 2, 0)
      flame.scale.set(1, Math.max(0.01, len / 2), 1)
      flame.visible = ign > 0.01
      for (const f of field) f.g.rotation.set(Math.sin(f.ph + t) * 0.5, f.ph + t * f.sp, 0)
      L.warm.position.set(0, y - 12, 6)
      L.warm.intensity = ign * 900
      const camY = mix(-2, y * 0.93 - 6, seg(t, 23.4, 26.5))
      cam(v3(Math.sin(t * 0.8) * 6, camY - 4, mix(64, 80, go)), v3(0, mix(0, y + 4, 0.96), 0), Math.sin(t * 1.7) * 0.05 * go)
      dof(mix(64, 80, go), 0.0009)
      stage.grade.uniforms.flash.value = Math.pow(seg(t, 25.95, 26.45), 2) * 1.25
    })
    hit(23.0, 0.5, 0.8)
    hit(23.6, 0.4, 1.0)
  }

  // ═══ S8 Lockup 26.5–30 ═══════════════════════════════
  {
    const mats = createMats()
    const mark = buildIcon(getIcon('manicule')!, 'glass', mats)
    const title = text3d('Manicule Icons', { font: SANS, px: 150, unit: 0.04, tracking: -0.03 })
    const tag = text3d('Icons drawn once, rendered seven ways', { font: SERIF, px: 82, unit: 0.04, color: '#B9B3A9' })
    const facts = text3d('499 icons  ·  7 styles  ·  MIT  ·  React, Web Components, SVG', { font: MONO, px: 30, unit: 0.04, color: '#8F8A82', tracking: 0.02 })
    const url = text3d([{ text: '● ', color: '#FF6A47' }, { text: 'manicule.online', color: '#F3EFE8' }], { font: MONO, px: 46, unit: 0.04 })
    const clipT = new THREE.Plane(v3(0, 1, 0), 0)
    title.mat.clippingPlanes = [clipT]
    shot(26.5, 30.01, (t, root) => {
      if (!root.children.length) root.add(mark.group, title.mesh, tag.mesh, facts.mesh, url.mesh)
      const k = E.o(seg(t, 26.5, 27.6))
      mark.group.position.set(0, mix(5, 11.5, k), 0)
      mark.group.rotation.set(0.08, mix(-1.2, -0.25, k) + (t - 26.5) * 0.1, 0)
      mark.group.scale.setScalar(mix(0.62, 0.8, k))
      const base = -6.2
      clipT.constant = -(base - 3.1)
      title.mesh.position.set(0, mix(base - 6.5, base, E.o(seg(t, 26.65, 27.4))), 0)
      tag.mesh.position.set(0, -13.6, 0)
      tag.mat.opacity = E.o3(seg(t, 27.2, 27.9))
      tag.mesh.position.y += (1 - E.o3(seg(t, 27.2, 27.9))) * -1.2
      facts.mesh.position.set(0, -19, 0)
      facts.mat.opacity = E.o3(seg(t, 27.7, 28.2))
      url.mesh.position.set(0, -24, 0)
      url.mat.opacity = E.o3(seg(t, 28.15, 28.6))
      // a softbox sweeps across the glass
      L.box2.position.set(mix(-40, 40, E.s(seg(t, 26.6, 29.4))), 6, 18)
      L.box2.lookAt(0, 6, 0)
      const z = mix(112, 104, seg(t, 26.5, 30))
      cam(v3(0, -4, z), v3(0, -4.5, 0))
      dof(z, 0.0004)
      L.warm.intensity = 0
      stage.grade.uniforms.flash.value = 1.6 * Math.pow(1 - seg(t, 26.5, 27.1), 2)
      stage.grade.uniforms.fade.value = E.i(seg(t, 29.45, 30))
    })
  }

  return shots
}
