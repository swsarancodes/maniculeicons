/**
 * Score and sound design for the v2 film, synthesized offline with Web Audio.
 *
 * D minor, 120 BPM (beat 0.5 s, 16th 0.125 s). Every sound is placed on the
 * film's own event times (see film.ts), so picture and sound lock exactly.
 * Noise is seeded, so the mix is identical on every render.
 *
 * Signal flow:
 *   music ─ duck (sidechain from kicks and hits) ─┐
 *   sfx ──────────────────────────────────────────┼─ glue comp ─ limiter ─ out
 *   hall / room reverbs (damped IRs) ─────────────┘
 */

const SR = 48000
const S16 = 0.125
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

// chord tones as MIDI (D minor: i – VI – III – VII)
const Dm = [50, 53, 57] // D3 F3 A3
const Bb = [46, 50, 53]
const F = [53, 57, 60]
const C = [48, 52, 55]
const PROG = [Dm, Bb, F, C]

export async function renderScore(duration: number): Promise<string> {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * duration), SR)

  let seed = 20261209
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const rr = (a: number, b: number) => a + (b - a) * rnd()

  // ── master chain ──────────────────────────────────────
  const glue = ctx.createDynamicsCompressor()
  glue.threshold.value = -20
  glue.knee.value = 10
  glue.ratio.value = 2.5
  glue.attack.value = 0.012
  glue.release.value = 0.25
  const lim = ctx.createDynamicsCompressor()
  lim.threshold.value = -4
  lim.knee.value = 0
  lim.ratio.value = 20
  lim.attack.value = 0.001
  lim.release.value = 0.08
  const lowShelf = ctx.createBiquadFilter()
  lowShelf.type = 'lowshelf'
  lowShelf.frequency.value = 90
  lowShelf.gain.value = 0
  const air = ctx.createBiquadFilter()
  air.type = 'highshelf'
  air.frequency.value = 9000
  air.gain.value = 2
  const master = ctx.createGain()
  master.gain.value = 0.7
  master.connect(lowShelf).connect(air).connect(glue).connect(lim).connect(ctx.destination)

  const duck = ctx.createGain()
  const music = ctx.createGain()
  music.gain.value = 0.85
  music.connect(duck).connect(master)
  const sfx = ctx.createGain()
  sfx.connect(master)

  // ── reverbs with high frequencies dying first ──
  const makeVerb = (T: number, pre: number, damp: number) => {
    const len = Math.ceil(SR * T)
    const ir = ctx.createBuffer(2, len, SR)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      let y = 0
      const p0 = Math.floor(pre * SR)
      for (let i = p0; i < len; i++) {
        const u = (i - p0) / (len - p0)
        const a = 0.95 * Math.pow(1 - u, damp) + 0.02
        y += a * (rnd() * 2 - 1 - y)
        d[i] = y * Math.exp((-6.9 * u * T) / T) * (1 - u)
      }
    }
    const v = ctx.createConvolver()
    v.buffer = ir
    const inp = ctx.createGain()
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 180
    inp.connect(hp).connect(v).connect(master)
    return inp
  }
  const hall = makeVerb(3.8, 0.03, 1.6)
  const room = makeVerb(0.7, 0.008, 0.8)

  // ── noise sources ──
  const white = ctx.createBuffer(2, SR * 4, SR)
  const brown = ctx.createBuffer(2, SR * 4, SR)
  for (let c = 0; c < 2; c++) {
    const w = white.getChannelData(c)
    const b = brown.getChannelData(c)
    let last = 0
    for (let i = 0; i < w.length; i++) {
      w[i] = rnd() * 2 - 1
      last = (last + 0.02 * w[i]) / 1.02
      b[i] = last * 3.5
    }
  }

  // ── primitives ────────────────────────────────────────
  type P = [number, number][] // [time, value] breakpoints (absolute times)
  const ramp = (param: AudioParam, pts: P, exp = false) => {
    param.setValueAtTime(pts[0][1], pts[0][0])
    for (let i = 1; i < pts.length; i++) {
      const [t, v] = pts[i]
      if (exp) param.exponentialRampToValueAtTime(Math.max(v, 1e-4), t)
      else param.linearRampToValueAtTime(v, t)
    }
  }
  /** Route a node to a bus through gain/pan, with reverb sends. */
  const send = (node: AudioNode, o: { bus?: AudioNode; g?: number; pan?: number; hall?: number; room?: number } = {}) => {
    const g = ctx.createGain()
    g.gain.value = o.g ?? 1
    const p = ctx.createStereoPanner()
    p.pan.value = o.pan ?? 0
    node.connect(g).connect(p)
    p.connect(o.bus ?? sfx)
    if (o.hall) {
      const s = ctx.createGain()
      s.gain.value = o.hall
      p.connect(s).connect(hall)
    }
    if (o.room) {
      const s = ctx.createGain()
      s.gain.value = o.room
      p.connect(s).connect(room)
    }
    return { g, p }
  }
  const osc = (type: OscillatorType, f: number, t0: number, t1: number, detune = 0) => {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.value = f
    o.detune.value = detune
    o.start(t0)
    o.stop(t1 + 0.05)
    return o
  }
  const noise = (t0: number, t1: number, buf = white, rate = 1) => {
    const s = ctx.createBufferSource()
    s.buffer = buf
    s.loop = true
    s.playbackRate.value = rate
    s.start(t0, rnd() * 3)
    s.stop(t1 + 0.05)
    return s
  }
  const filt = (type: BiquadFilterType, f: number, q = 0.7) => {
    const b = ctx.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    b.Q.value = q
    return b
  }
  const vca = (pts: P, exp = false) => {
    const g = ctx.createGain()
    g.gain.value = 0
    ramp(g.gain, pts, exp)
    return g
  }
  const shaper = (k: number) => {
    const ws = ctx.createWaveShaper()
    const n = 2048
    const curve = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1
      curve[i] = Math.tanh(k * x) / Math.tanh(k)
    }
    ws.curve = curve
    ws.oversample = '4x'
    return ws
  }
  /** Percussive envelope: attack a, exponential decay d. */
  const perc = (t: number, peak: number, a: number, d: number) =>
    vca([
      [t, 0.0001],
      [t + a, peak],
      [t + a + d, 0.0001],
    ], true)

  const ducks: [number, number, number][] = []
  const duckAt = (t: number, depth = 0.55, rel = 0.22) => ducks.push([t, depth, rel])

  // ── drums ──
  const kick = (t: number, g = 1) => {
    const o = osc('sine', 150, t, t + 0.6)
    ramp(o.frequency, [
      [t, 160],
      [t + 0.03, 75],
      [t + 0.25, 44],
    ], true)
    const sat = shaper(2.2)
    o.connect(perc(t, g, 0.002, 0.42)).connect(sat)
    send(sat, { g: 0.95 })
    const cl = filt('highpass', 2500)
    const n2 = noise(t, t + 0.02)
    n2.connect(cl).connect(perc(t, g * 0.3, 0.0005, 0.014)).connect(sfx)
    duckAt(t, 0.45, 0.2)
  }
  const clap = (t: number, g = 1) => {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.011
      const n = noise(tt, tt + 0.3)
      const bp = filt('bandpass', 1500, 1.2)
      const e = perc(tt, g * 0.5, 0.001, 0.012)
      n.connect(bp).connect(e)
      send(e, { g: 0.5, room: 0.4 })
    }
    // body
    const n = noise(t, t + 0.35)
    const bp = filt('bandpass', 1800, 0.9)
    const e = perc(t, g * 0.8, 0.002, 0.22)
    n.connect(bp).connect(e)
    send(e, { g: 0.5, room: 0.5, hall: 0.15 })
    const b = osc('triangle', 210, t, t + 0.15)
    const be = perc(t, g * 0.25, 0.001, 0.08)
    b.connect(be)
    send(be, { g: 0.5 })
  }
  const hat = (t: number, g = 1, open = false, pan = 0) => {
    const n = noise(t, t + (open ? 0.35 : 0.08))
    const hp = filt('highpass', open ? 7000 : 8500)
    const e = perc(t, g, 0.0008, open ? 0.22 : 0.035)
    n.connect(hp).connect(e)
    send(e, { g: 0.22, pan, room: 0.15 })
  }
  const tom = (t: number, f: number, g = 1) => {
    const o = osc('sine', f, t, t + 0.6)
    ramp(o.frequency, [
      [t, f * 1.6],
      [t + 0.2, f],
    ], true)
    const e = perc(t, g, 0.002, 0.35)
    o.connect(e)
    send(e, { g: 0.55, hall: 0.25 })
  }

  // ── tonal ──
  /** Detuned saw stack through a resonant low-pass with an envelope. */
  const synth = (t: number, d: number, notes: number[], o: { g?: number; cut?: [number, number, number]; a?: number; r?: number; voices?: number; det?: number; bus?: AudioNode; hall?: number; pan?: number; type?: OscillatorType; q?: number } = {}) => {
    const a = o.a ?? 0.01
    const r = o.r ?? 0.2
    const lp = filt('lowpass', 800, o.q ?? 0.9)
    const [c0, c1, c2] = o.cut ?? [400, 2400, 900]
    ramp(lp.frequency, [
      [t, c0],
      [t + a + 0.0001, c1],
      [t + d + r, c2],
    ], true)
    const env = vca([
      [t, 0],
      [t + a, o.g ?? 0.2],
      [t + d, (o.g ?? 0.2) * 0.85],
      [t + d + r, 0],
    ])
    const V = o.voices ?? 3
    for (const m of notes) {
      for (let v = 0; v < V; v++) {
        const det = V === 1 ? 0 : ((v / (V - 1)) * 2 - 1) * (o.det ?? 9)
        const s = osc(o.type ?? 'sawtooth', mtof(m), t, t + d + r, det + rr(-2, 2))
        const g = ctx.createGain()
        g.gain.value = 1 / (V * Math.sqrt(notes.length))
        s.connect(g).connect(lp)
      }
    }
    lp.connect(env)
    send(env, { bus: o.bus ?? music, hall: o.hall ?? 0, pan: o.pan ?? 0 })
  }
  /** Glassy FM bell: the motif voice. */
  const bell = (t: number, m: number, g = 0.2, pan = 0, d = 1.8) => {
    const f = mtof(m)
    const car = osc('sine', f, t, t + d)
    const mod = osc('sine', f * 3.5, t, t + d)
    const idx = vca([
      [t, f * 2.2],
      [t + d * 0.6, f * 0.05],
    ])
    mod.connect(idx).connect(car.frequency)
    const e = perc(t, g, 0.003, d)
    car.connect(e)
    const sh = osc('sine', f * 2, t, t + d * 0.5)
    const se = perc(t, g * 0.25, 0.002, d * 0.4)
    sh.connect(se)
    send(e, { bus: music, pan, hall: 0.55 })
    send(se, { bus: music, pan: -pan, hall: 0.4 })
  }
  /** Sub swell or sub hit. */
  const sub = (t: number, m: number, d: number, g = 0.6, glideFrom?: number) => {
    const o = osc('sine', mtof(m), t, t + d)
    if (glideFrom) ramp(o.frequency, [
      [t, mtof(glideFrom)],
      [t + 0.15, mtof(m)],
    ], true)
    const e = vca([
      [t, 0],
      [t + 0.01, g],
      [t + d * 0.6, g * 0.7],
      [t + d, 0],
    ])
    o.connect(shaper(1.5)).connect(e)
    send(e, { bus: music })
  }

  // ── trailer sound design ──
  const braam = (t: number, root: number, d = 2.4, g = 0.55) => {
    const lp = filt('lowpass', 200, 2.2)
    ramp(lp.frequency, [
      [t, 180],
      [t + 0.06, 2600],
      [t + 0.6, 900],
      [t + d, 220],
    ], true)
    const sat = shaper(3.5)
    const env = vca([
      [t, 0],
      [t + 0.02, g],
      [t + d * 0.5, g * 0.6],
      [t + d, 0],
    ])
    for (const [m, n] of [
      [root - 12, 4],
      [root, 4],
      [root + 7, 3],
      [root + 12, 2],
    ] as const) {
      for (let v = 0; v < n; v++) {
        const s = osc(v % 2 ? 'sawtooth' : 'square', mtof(m), t, t + d, ((v / Math.max(1, n - 1)) * 2 - 1) * 14)
        const gg = ctx.createGain()
        gg.gain.value = 0.11
        s.connect(gg).connect(sat)
      }
    }
    sat.connect(lp).connect(env)
    send(env, { hall: 0.5 })
    sub(t, root - 12, d * 0.9, g * 0.45)
    duckAt(t, 0.2, 0.9)
  }
  const impact = (t: number, g = 1, tail = 1) => {
    // boom
    const o = osc('sine', 90, t, t + 1.8)
    ramp(o.frequency, [
      [t, 120],
      [t + 0.08, 55],
      [t + 1.4, 30],
    ], true)
    const oe = perc(t, g * 0.95, 0.002, 1.3 * tail)
    o.connect(shaper(2.5)).connect(oe)
    send(oe, {})
    // body: low-passed noise burst
    const n = noise(t, t + 1.2, brown)
    const lp = filt('lowpass', 1400)
    ramp(lp.frequency, [
      [t, 3000],
      [t + 0.6, 150],
    ], true)
    const ne = perc(t, g * 0.8, 0.001, 0.7 * tail)
    n.connect(lp).connect(ne)
    send(ne, { hall: 0.35 })
    // crack
    const c = noise(t, t + 0.08)
    const hp = filt('highpass', 3000)
    const ce = perc(t, g * 0.45, 0.0005, 0.05)
    c.connect(hp).connect(ce)
    send(ce, { hall: 0.6 })
    // metal ring
    for (const [ratio, gg] of [
      [1, 0.05],
      [2.76, 0.03],
      [5.4, 0.018],
    ]) {
      const m = osc('sine', 180 * ratio, t, t + 1.4)
      const me = perc(t, g * gg, 0.001, 1.2 * tail)
      m.connect(me)
      send(me, { hall: 0.5 })
    }
    duckAt(t, 0.15, 0.7)
  }
  /** Noise that swells into a cut at tEnd (a reverse cymbal / suck). */
  const swell = (tEnd: number, d: number, g = 0.4, f0 = 400, f1 = 9000) => {
    const t = tEnd - d
    const n = noise(t, tEnd)
    const bp = filt('bandpass', f0, 0.8)
    ramp(bp.frequency, [
      [t, f0],
      [tEnd, f1],
    ], true)
    const e = vca([
      [t, 0.0005],
      [tEnd - 0.01, g],
      [tEnd, 0.0001],
    ], true)
    n.connect(bp).connect(e)
    send(e, { g: 1, hall: 0.2 })
  }
  /** Shepard-style riser: octave-stacked saws gliding up, plus rising hiss. */
  const riser = (t: number, d: number, g = 0.25, base = 50) => {
    for (let k = 0; k < 4; k++) {
      const f0 = mtof(base + k * 12)
      const s = osc('sawtooth', f0, t, t + d)
      ramp(s.frequency, [
        [t, f0],
        [t + d, f0 * 2],
      ], true)
      const s2 = osc('sawtooth', f0, t, t + d, 12)
      ramp(s2.frequency, [
        [t, f0],
        [t + d, f0 * 2],
      ], true)
      const w = Math.sin(((k + 0.5) / 4) * Math.PI)
      const e = vca([
        [t, 0],
        [t + d * 0.85, g * w * 0.22],
        [t + d, 0],
      ])
      const lp = filt('lowpass', 900)
      ramp(lp.frequency, [
        [t, 600],
        [t + d, 6000],
      ], true)
      s.connect(lp)
      s2.connect(lp)
      lp.connect(e)
      send(e, { bus: music, hall: 0.3 })
    }
    const n = noise(t, t + d)
    const hp = filt('highpass', 800)
    ramp(hp.frequency, [
      [t, 600],
      [t + d, 9000],
    ], true)
    const ne = vca([
      [t, 0.0005],
      [t + d - 0.02, g * 0.5],
      [t + d, 0.0001],
    ], true)
    n.connect(hp).connect(ne)
    send(ne, { hall: 0.25 })
  }
  /** Doppler whoosh: band-passed noise sweeping and panning past. */
  const whoosh = (t: number, d = 0.5, g = 0.4, dir = 1, f = 1) => {
    const n = noise(t, t + d)
    const bp = filt('bandpass', 400, 1.1)
    ramp(bp.frequency, [
      [t, 300 * f],
      [t + d * 0.55, 2600 * f],
      [t + d, 500 * f],
    ], true)
    const e = vca([
      [t, 0],
      [t + d * 0.55, g],
      [t + d, 0],
    ])
    const p = ctx.createStereoPanner()
    ramp(p.pan, [
      [t, -0.8 * dir],
      [t + d, 0.8 * dir],
    ])
    n.connect(bp).connect(e).connect(p)
    send(p, { hall: 0.12 })
    const tone = osc('sine', 420 * f, t, t + d)
    ramp(tone.frequency, [
      [t, 520 * f],
      [t + d, 180 * f],
    ], true)
    const te = vca([
      [t, 0],
      [t + d * 0.5, g * 0.06],
      [t + d, 0],
    ])
    tone.connect(te)
    send(te, {})
  }
  /** The material change: a fast zip, a metallic shing, a pitched pluck. */
  const zip = (t: number, g = 0.4, pan = 0) => {
    const n = noise(t, t + 0.2)
    const bp = filt('bandpass', 2000, 2.5)
    ramp(bp.frequency, [
      [t, 1200],
      [t + 0.16, 9000],
    ], true)
    const e = vca([
      [t, 0],
      [t + 0.1, g * 0.6],
      [t + 0.17, 0],
    ])
    n.connect(bp).connect(e)
    send(e, { pan, hall: 0.15 })
    for (const [ratio, gg] of [
      [1, 0.06],
      [2.32, 0.04],
      [4.25, 0.03],
      [6.8, 0.015],
    ]) {
      const m = osc('sine', 1180 * ratio, t + 0.14, t + 0.8)
      const me = perc(t + 0.14, g * gg, 0.001, 0.5)
      m.connect(me)
      send(me, { pan: -pan * 0.5, hall: 0.4 })
    }
  }
  const tick = (t: number, f = 3200, g = 0.12, pan = 0, d = 0.018) => {
    const o = osc('sine', f, t, t + d * 2)
    const e = perc(t, g, 0.0005, d)
    o.connect(e)
    send(e, { pan, room: 0.25 })
  }
  const key = (t: number, g = 0.25) => {
    const n = noise(t, t + 0.04)
    const bp = filt('bandpass', rr(2600, 4200), 1.4)
    const e = perc(t, g, 0.0005, 0.018)
    n.connect(bp).connect(e)
    send(e, { pan: rr(-0.25, 0.25), room: 0.3 })
    const o = osc('sine', rr(260, 340), t, t + 0.05)
    const oe = perc(t, g * 0.5, 0.0008, 0.03)
    o.connect(oe)
    send(oe, {})
  }
  const neon = (t0: number, t1: number, g = 0.08) => {
    // mains buzz + flicker
    const o = osc('sawtooth', 100, t0, t1)
    const o2 = osc('square', 50, t0, t1)
    const bp = filt('bandpass', 1200, 0.7)
    const e = vca([
      [t0, 0],
      [t0 + 0.15, g],
      [t1 - 0.05, g * 1.3],
      [t1, 0],
    ])
    const flick = ctx.createGain()
    flick.gain.value = 1
    for (let t = t0; t < t1; t += rr(0.04, 0.16)) flick.gain.setValueAtTime(rnd() < 0.18 ? 0.25 : 1, t)
    o.connect(bp)
    const g2 = ctx.createGain()
    g2.gain.value = 0.4
    o2.connect(g2).connect(bp)
    bp.connect(e).connect(flick)
    send(flick, { hall: 0.2 })
  }
  const roar = (t0: number, t1: number, g = 0.7) => {
    const n = noise(t0, t1, brown)
    const lp = filt('lowpass', 300, 0.8)
    ramp(lp.frequency, [
      [t0, 250],
      [t0 + 0.6, 900],
      [t1, 2600],
    ], true)
    const sat = shaper(4)
    const e = vca([
      [t0, 0],
      [t0 + 0.4, g * 0.6],
      [t1 - 0.3, g],
      [t1, 0],
    ])
    n.connect(lp).connect(sat).connect(e)
    send(e, { hall: 0.1 })
    const crackle = noise(t0, t1)
    const hp = filt('bandpass', 3500, 0.6)
    const am = ctx.createGain()
    am.gain.value = 0
    for (let t = t0 + 0.3; t < t1; t += rr(0.01, 0.05)) {
      am.gain.setValueAtTime(rr(0, 1) ** 3 * g * 0.35, t)
    }
    crackle.connect(hp).connect(am)
    send(am, { pan: 0 })
  }
  const stutter = (t0: number, t1: number, m: number, g = 0.18) => {
    let i = 0
    for (let t = t0; t < t1 - 0.01; t += S16 / 2, i++) {
      const s = osc('square', mtof(m + (i % 2 ? 12 : 0)), t, t + 0.05)
      const e = perc(t, g, 0.001, 0.035)
      const hp = filt('highpass', 400)
      s.connect(hp).connect(e)
      send(e, { pan: i % 2 ? 0.4 : -0.4 })
    }
  }

  // ═══ ARRANGEMENT ════════════════════════════════════════
  const step = (t0: number, t1: number, fn: (t: number, i: number) => void) => {
    let i = 0
    for (let t = t0; t < t1 - 1e-6; t += S16, i++) fn(t, i)
  }
  const chordAt = (t: number, origin: number) => PROG[Math.floor(Math.max(0, t - origin) / 2) % 4]

  // S1 Ignition 0–2.5 : darkness, a buzzing neon line drawing itself
  sub(0, 38, 2.3, 0.07)
  synth(0.0, 2.1, [38, 45], { g: 0.08, a: 1.6, r: 0.2, cut: [120, 500, 300], hall: 0.6 })
  neon(0.2, 2.25, 0.05)
  for (let i = 0; i < 9; i++) tick(0.3 + i * 0.21, 2400 + i * 180, 0.04, Math.sin(i) * 0.5)
  swell(2.25, 1.6, 0.35, 300, 7000)
  riser(0.6, 1.65, 0.15, 50)
  braam(2.25, 50, 2.6, 0.5)
  impact(2.25, 0.9)

  // S2 Title 2.5–4.5
  whoosh(2.42, 0.42, 0.35, 1)
  synth(2.5, 1.9, Bb.map((m) => m + 12), { g: 0.06, a: 0.6, cut: [500, 1600, 800], hall: 0.6 })
  const motif = [74, 81, 77, 76]
  motif.forEach((m, i) => bell(2.64 + i * 0.25, m, 0.11, i % 2 ? 0.3 : -0.3))
  tick(3.35, 5200, 0.05)
  swell(4.5, 0.48, 0.5, 600, 11000)
  riser(3.7, 0.8, 0.18, 55)
  whoosh(4.05, 0.45, 0.45, -1, 1.3)

  // S3 Finishes 4.5–10.5 : the drop
  impact(4.5, 1)
  sub(4.5, 38, 1.0, 0.35, 50)
  const W3 = [4.5, 5.25, 6.0, 6.75, 7.5, 8.25, 9.0]
  const S3P = [74, 77, 81, 84, 86, 89, 93]
  step(4.5, 9.75, (t, i) => {
    const s = i % 16
    if ([0, 6, 8, 11].includes(s)) kick(t, s === 0 ? 1 : 0.8)
    if (s === 4 || s === 12) clap(t, 0.7)
    hat(t, s % 4 === 2 ? 0.55 : 0.25, s === 14, s % 2 ? 0.25 : -0.25)
    // bass ostinato
    const ch = chordAt(t, 4.5)
    const root = ch[0] - 12
    const m = s % 4 === 2 ? root + 12 : s % 8 === 7 ? root + 7 : root
    synth(t, 0.09, [m], { g: 0.16, a: 0.003, r: 0.05, cut: [180, 1300, 260], voices: 2, det: 6, q: 3 })
    // pulsing chord stab every 3 sixteenths — against the 6-step wipes
    if (s % 3 === 0) synth(t, 0.08, ch.map((n) => n + 12), { g: 0.05, a: 0.004, r: 0.12, cut: [600, 3200, 900], hall: 0.25, pan: (s % 2 ? 1 : -1) * 0.35 })
  })
  synth(4.5, 5.25, [50, 57, 62], { g: 0.045, a: 1.5, r: 0.6, cut: [500, 1500, 900], hall: 0.7 })
  W3.forEach((w, i) => {
    zip(w + 0.02, 0.45, i % 2 ? 0.3 : -0.3)
    bell(w + 0.05, S3P[i], 0.12, i % 2 ? -0.35 : 0.35, 1.2)
  })
  // 9.75 the row reveal
  stutter(9.5, 9.75, 62, 0.07)
  whoosh(9.6, 0.6, 0.45, 1, 0.8)
  impact(9.75, 0.55, 0.6)
  swell(10.5, 0.7, 0.5, 300, 10000)
  synth(9.75, 0.7, [38, 45, 50], { g: 0.08, a: 0.01, r: 0.2, cut: [300, 1800, 400], hall: 0.6 })

  // S4 The set 10.5–15 : the tunnel of all 499
  braam(10.5, 46, 2.8, 0.55)
  impact(10.5, 1)
  synth(10.5, 3.0, [46, 53, 58, 62], { g: 0.07, a: 0.8, r: 0.8, cut: [400, 2200, 1200], hall: 0.8 })
  riser(10.7, 2.6, 0.3, 46)
  for (let i = 0; i < 14; i++) {
    const t = 10.6 + i * 0.2 + rr(-0.03, 0.03)
    whoosh(t, rr(0.2, 0.35), 0.12 + i * 0.012, i % 2 ? 1 : -1, rr(0.9, 1.6))
  }
  // toms accelerate into the assembly
  for (let i = 0, t = 12.2; t < 13.3; i++) {
    tom(t, 90 + (i % 3) * 22, 0.4 + i * 0.03)
    t += Math.max(0.06, 0.25 - i * 0.025)
  }
  swell(13.3, 0.5, 0.4, 500, 9000)
  impact(13.3, 0.6, 0.5)
  // 499 icons snapping into place: a rain of tiny ticks
  for (let i = 0; i < 160; i++) {
    const t = 13.3 + Math.pow(rnd(), 0.7) * 1.4
    tick(t, rr(2400, 6400), rr(0.04, 0.09), rr(-0.8, 0.8), 0.014)
  }
  impact(14.6, 0.45, 0.6)
  synth(13.3, 1.7, [50, 57, 62, 69], { g: 0.07, a: 0.25, r: 0.4, cut: [700, 2600, 1400], hall: 0.8, det: 11 })
  riser(13.4, 1.2, 0.16, 62)
  ;[62, 69, 74].forEach((m, i) => bell(14.6 + i * 0.06, m, 0.1, (i - 1) * 0.4, 2.2))

  // S5 Product 15–19 : the groove returns, filtered
  impact(15.0, 0.7, 0.6)
  step(15.0, 18.75, (t, i) => {
    const s = i % 16
    if (s === 0 || s === 6 || s === 10) kick(t, 0.75)
    if (s === 4 || s === 12) clap(t, 0.5)
    if (s % 2 === 0) hat(t, s % 4 === 2 ? 0.35 : 0.15, false, s % 4 ? 0.3 : -0.3)
    const ch = chordAt(t, 15)
    if (s % 2 === 0) synth(t, 0.1, [ch[0] - 12], { g: 0.13, a: 0.004, r: 0.08, cut: [150, 700, 200], voices: 2 })
  })
  for (let b = 0; b < 2; b++) {
    const ch = PROG[b % 4]
    synth(15 + b * 2, 2, ch.map((n) => n + 12), { g: 0.05, a: 0.5, r: 0.4, cut: [600, 1400, 800], hall: 0.6 })
  }
  ;[15.9, 16.4, 16.65, 18.1, 18.4].forEach((t) => tick(t, 2100, 0.1, 0.2, 0.02))
  whoosh(16.75, 0.5, 0.5, -1)
  impact(17.0, 0.5, 0.5)
  ;[74, 77, 81].forEach((m, i) => bell(17.05 + i * 0.5, m, 0.07, i % 2 ? 0.3 : -0.3, 1.4))
  stutter(18.75, 19.0, 69, 0.08)
  swell(19.0, 0.6, 0.35, 400, 9000)

  // S6 Code 19–23 : keystrokes as rhythm
  impact(19.0, 0.6, 0.5)
  sub(19.0, 38, 3.5, 0.15)
  step(19.0, 22.5, (t, i) => {
    tick(t, i % 4 === 0 ? 1600 : 1100, i % 4 === 0 ? 0.06 : 0.03, 0, 0.01)
    if (i % 8 === 0) kick(t, 0.55)
    if (i % 2 === 0) {
      const ch = chordAt(t, 19)
      synth(t, 0.1, [ch[0] - 12], { g: 0.12, a: 0.004, r: 0.06, cut: [160, 900, 220], voices: 2 })
    }
  })
  synth(19.0, 3.4, [50, 57, 60, 64], { g: 0.04, a: 1.2, r: 0.4, cut: [400, 1600, 900], hall: 0.7 })
  for (let i = 0; i < 28; i++) key(19.1 + (i / 28) * 0.5, 0.2)
  key(19.63, 0.32)
  tick(19.64, 880, 0.08, 0, 0.06)
  for (let i = 0; i < 30; i++) key(19.7 + (i / 30) * 0.85, 0.2)
  const W6 = [20.65, 21.3, 21.8, 22.3]
  W6.forEach((w, i) => {
    zip(w + 0.01, 0.42, i % 2 ? 0.25 : -0.25)
    bell(w + 0.04, [81, 84, 86, 89][i], 0.11, i % 2 ? -0.3 : 0.3, 1.1)
    if (i > 0) kick(w, 0.7)
  })
  // tremble before ignition
  {
    const e = vca([
      [22.4, 0],
      [22.98, 0.7],
      [23.0, 0],
    ])
    const n = noise(22.4, 23.0, brown)
    n.connect(filt('lowpass', 220)).connect(e)
    send(e, {})
  }
  riser(22.2, 0.8, 0.3, 50)
  swell(23.0, 0.5, 0.5, 300, 10000)

  // S7 Liftoff 23–26.5
  impact(23.0, 1)
  braam(23.0, 50, 1.6, 0.4)
  roar(23.15, 26.4, 0.55)
  impact(23.6, 0.8, 0.7)
  step(23.6, 25.95, (t, i) => {
    const s = i % 8
    if (s === 0 || s === 4) kick(t, 0.9)
    if (s === 4) clap(t, 0.65)
    hat(t, s % 2 ? 0.35 : 0.2, false, s % 2 ? 0.3 : -0.3)
    const ch = chordAt(t, 23.6)
    synth(t, 0.08, [i % 2 ? ch[0] : ch[0] - 12], { g: 0.13, a: 0.003, r: 0.05, cut: [200, 1800, 300], voices: 2, q: 4 })
  })
  synth(23.6, 2.3, [50, 57, 62, 65], { g: 0.06, a: 0.3, r: 0.3, cut: [800, 3500, 2500], hall: 0.6 })
  for (let i = 0; i < 8; i++) whoosh(23.8 + i * 0.28, 0.3, 0.18, i % 2 ? 1 : -1, 1.2 + i * 0.05)
  riser(24.4, 2.05, 0.35, 50)
  swell(26.5, 0.6, 0.6, 500, 12000)

  // S8 Lockup 26.5–30
  braam(26.5, 38 + 12, 3.4, 0.6)
  impact(26.5, 1, 1.4)
  synth(26.5, 3.0, [38, 50, 57, 62, 64, 69], { g: 0.1, a: 0.05, r: 0.5, cut: [500, 2600, 600], hall: 0.9, det: 12 })
  ;[74, 81, 77, 76, 74].forEach((m, i) => bell(26.75 + i * 0.25, m, 0.13, (i - 2) * 0.2, 2.4))
  tick(27.2, 4200, 0.05)
  tick(27.7, 4600, 0.04)
  tick(28.15, 3800, 0.06)
  bell(28.15, 86, 0.08, 0.2, 2.5)
  sub(26.5, 38, 3.4, 0.22)

  // ── sidechain: duck the music bus under kicks and hits ──
  const D = ducks.sort((a, b) => a[0] - b[0])
  duck.gain.setValueAtTime(1, 0)
  let lastEnd = 0
  for (const [t, depth, rel] of D) {
    if (t < lastEnd - rel * 0.5) continue
    duck.gain.setValueAtTime(1, Math.max(lastEnd, t - 0.004))
    duck.gain.linearRampToValueAtTime(depth, t + 0.004)
    duck.gain.linearRampToValueAtTime(1, t + rel)
    lastEnd = t + rel
  }

  const buf = await ctx.startRendering()
  return toWavBase64(buf)
}

export function toWavBase64(buf: AudioBuffer) {
  const ch = [buf.getChannelData(0), buf.getChannelData(1)]
  let peak = 0
  for (const d of ch) for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]))
  const norm = peak > 0 ? 0.89 / peak : 1
  const n = buf.length
  const bytes = new ArrayBuffer(44 + n * 4)
  const v = new DataView(bytes)
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true)
  v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 4, true)
  v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true)
  let o = 44
  for (let i = 0; i < n; i++) {
    for (const d of ch) {
      const s = Math.max(-1, Math.min(1, d[i] * norm))
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      o += 2
    }
  }
  const u8 = new Uint8Array(bytes)
  let bin = ''
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000))
  return btoa(bin)
}
