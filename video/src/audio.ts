/**
 * Score and sound design, synthesized offline with Web Audio.
 *
 * The bed follows the film's structure on a 120 BPM grid; every visual event
 * in the timeline also pushes a cue, which becomes a sound here. Noise is
 * seeded, so the mix is identical on every render. Returns a 16-bit WAV as
 * base64.
 */

export interface Cue {
  k:
    | 'tick' | 'click' | 'key' | 'enter' | 'zip' | 'shimmer' | 'impact' | 'drop' | 'punch'
    | 'whoosh' | 'swish' | 'riser' | 'launch' | 'style' | 'grains' | 'chime' | 'servo'
  t: number
  /** duration */
  d?: number
  /** gain */
  g?: number
  /** pitch: ratio for clicks, semitones for tonal hits */
  p?: number
}

const SR = 48000
const BEAT = 0.5
const A1 = 55

export async function renderAudio(cues: Cue[], duration: number): Promise<string> {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * duration), SR)

  let seed = 1234
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  // ── buses ──
  const master = ctx.createGain()
  master.gain.value = 0.8
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -16
  comp.knee.value = 8
  comp.ratio.value = 4
  comp.attack.value = 0.004
  comp.release.value = 0.18
  master.connect(comp).connect(ctx.destination)

  const verb = ctx.createConvolver()
  {
    const len = SR * 2.6
    const ir = ctx.createBuffer(2, len, SR)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3.2)
    }
    verb.buffer = ir
  }
  const verbIn = ctx.createGain()
  verbIn.gain.value = 0.5
  const verbHp = ctx.createBiquadFilter()
  verbHp.type = 'highpass'
  verbHp.frequency.value = 220
  verbIn.connect(verbHp).connect(verb).connect(master)

  const noise = ctx.createBuffer(2, SR * 3, SR)
  for (let c = 0; c < 2; c++) {
    const d = noise.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1
  }

  // ── primitives ──
  type Dest = AudioNode
  const out = (node: AudioNode, g = 1, send = 0, pan = 0) => {
    const gn = ctx.createGain()
    gn.gain.value = g
    const p = ctx.createStereoPanner()
    p.pan.value = pan
    node.connect(gn).connect(p).connect(master)
    if (send) {
      const s = ctx.createGain()
      s.gain.value = send
      gn.connect(s).connect(verbIn)
    }
    return p
  }
  const env = (t: number, a: number, peak: number, dec: number, dest: Dest) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec)
    g.connect(dest)
    return g
  }
  const osc = (type: OscillatorType, f: number, t: number, dur: number, dest: Dest) => {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    o.connect(dest)
    o.start(t)
    o.stop(t + dur + 0.05)
    return o
  }
  const nsrc = (t: number, dur: number, dest: Dest) => {
    const s = ctx.createBufferSource()
    s.buffer = noise
    s.connect(dest)
    s.start(t, rnd() * 1.5)
    s.stop(t + dur + 0.05)
    return s
  }
  const filt = (type: BiquadFilterType, f: number, q = 0.7) => {
    const b = ctx.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    b.Q.value = q
    return b
  }
  const shaper = (amt: number) => {
    const w = ctx.createWaveShaper()
    const n = 1024
    const c = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1
      c[i] = Math.tanh(x * amt) / Math.tanh(amt)
    }
    w.curve = c
    return w
  }

  // ── instruments ──
  const kick = (t: number, g = 1) => {
    const o = osc('sine', 170, t, 0.6, env(t, 0.002, g, 0.42, out(shaper(2.2), 0.9)))
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11)
    nsrc(t, 0.01, env(t, 0.0005, g * 0.25, 0.012, (() => { const f = filt('highpass', 2500); f.connect(out(ctx.createGain(), 1)); return f })()))
  }
  const sub = (t: number, g = 1, dur = 1.6) => {
    const o = osc('sine', 52, t, dur, env(t, 0.005, g, dur, out(shaper(1.6), 0.8)))
    o.frequency.exponentialRampToValueAtTime(36, t + dur)
  }
  const noiseSweep = (t: number, dur: number, g: number, type: BiquadFilterType, f0: number, f1: number, q = 1, send = 0.25, pan0 = 0, pan1 = 0) => {
    const f = filt(type, f0, q)
    f.frequency.setValueAtTime(f0, t)
    f.frequency.exponentialRampToValueAtTime(f1, t + dur)
    const p = ctx.createStereoPanner()
    p.pan.setValueAtTime(pan0, t)
    p.pan.linearRampToValueAtTime(pan1, t + dur)
    const gn = ctx.createGain()
    f.connect(gn).connect(p).connect(master)
    const s = ctx.createGain()
    s.gain.value = send
    gn.connect(s).connect(verbIn)
    nsrc(t, dur, f)
    return gn.gain
  }
  const impact = (t: number, g = 1) => {
    kick(t, g)
    sub(t, g * 0.7, 1.2)
    const gg = noiseSweep(t, 0.7, 0, 'lowpass', 7000, 180, 0.8, 0.45)
    gg.setValueAtTime(g * 0.55, t)
    gg.exponentialRampToValueAtTime(0.0001, t + 0.7)
    const o = osc('triangle', 220, t, 0.5, env(t, 0.002, g * 0.18, 0.45, out(ctx.createGain(), 1, 0.4)))
    o.frequency.exponentialRampToValueAtTime(70, t + 0.4)
  }
  const drop = (t: number, g = 1) => {
    impact(t, g)
    sub(t, g * 0.9, 2.4)
    // reversed-feel crash: bright noise, long tail into the verb
    const gg = noiseSweep(t, 2.0, 0, 'highpass', 4000, 1800, 0.6, 0.8, -0.3, 0.3)
    gg.setValueAtTime(g * 0.22, t)
    gg.exponentialRampToValueAtTime(0.0001, t + 2.0)
  }
  const punch = (t: number, g = 1) => {
    kick(t, g * 0.8)
    const gg = noiseSweep(t, 0.18, 0, 'bandpass', 1800, 900, 1.2, 0.3)
    gg.setValueAtTime(g * 0.6, t)
    gg.exponentialRampToValueAtTime(0.0001, t + 0.18)
  }
  const whoosh = (t: number, d = 0.6, g = 0.7) => {
    const gg = noiseSweep(t, d, 0, 'bandpass', 260, 5200, 1.4, 0.3, -0.7, 0.7)
    gg.setValueAtTime(0.0001, t)
    gg.exponentialRampToValueAtTime(g, t + d * 0.72)
    gg.exponentialRampToValueAtTime(0.0001, t + d)
  }
  const swish = (t: number, g = 0.5) => {
    const gg = noiseSweep(t, 0.22, 0, 'bandpass', 5000, 1400, 2, 0.2, 0.5, -0.5)
    gg.setValueAtTime(0.0001, t)
    gg.exponentialRampToValueAtTime(g, t + 0.05)
    gg.exponentialRampToValueAtTime(0.0001, t + 0.22)
  }
  const riser = (t: number, d: number, g: number) => {
    const gg = noiseSweep(t, d, 0, 'highpass', 300, 9000, 0.9, 0.5)
    gg.setValueAtTime(0.0001, t)
    gg.exponentialRampToValueAtTime(g * 0.5, t + d * 0.97)
    gg.linearRampToValueAtTime(0, t + d)
    for (const [f0, k] of [[110, 1], [165, 0.6], [220, 0.5]] as const) {
      const lp = filt('lowpass', 600, 4)
      lp.frequency.setValueAtTime(400, t)
      lp.frequency.exponentialRampToValueAtTime(6000, t + d)
      const gn = ctx.createGain()
      gn.gain.setValueAtTime(0.0001, t)
      gn.gain.exponentialRampToValueAtTime(g * 0.09 * k, t + d * 0.97)
      gn.gain.linearRampToValueAtTime(0, t + d)
      lp.connect(gn).connect(out(ctx.createGain(), 1, 0.4))
      const o = osc('sawtooth', f0, t, d, lp)
      o.frequency.exponentialRampToValueAtTime(f0 * 4, t + d)
      o.detune.value = (rnd() - 0.5) * 18
    }
  }
  const tick = (t: number, p = 1, g = 0.3) => {
    osc('sine', 2400 * p, t, 0.05, env(t, 0.001, g, 0.035, out(ctx.createGain(), 1, 0.15, (rnd() - 0.5) * 0.6)))
    nsrc(t, 0.006, env(t, 0.0005, g * 0.4, 0.004, (() => { const f = filt('highpass', 7000); f.connect(out(ctx.createGain(), 1)); return f })()))
  }
  const click = (t: number, p = 1, g = 0.6) => {
    const bp = filt('bandpass', 3200 * p, 3)
    bp.connect(out(ctx.createGain(), 1, 0.12))
    nsrc(t, 0.01, env(t, 0.0005, g, 0.008, bp))
    osc('sine', 1300 * p, t, 0.03, env(t, 0.001, g * 0.35, 0.02, out(ctx.createGain(), 1)))
  }
  const key = (t: number, p = 1, g = 0.35) => {
    const bp = filt('bandpass', 2600 * p, 2.5)
    bp.connect(out(ctx.createGain(), 1, 0.06, (rnd() - 0.5) * 0.5))
    nsrc(t, 0.02, env(t, 0.0008, g, 0.016, bp))
    osc('sine', 190 * p, t, 0.04, env(t, 0.001, g * 0.3, 0.03, out(ctx.createGain(), 1)))
  }
  const bell = (t: number, f: number, g: number, dec = 0.9, send = 0.35) => {
    const car = ctx.createOscillator()
    car.frequency.value = f
    const mod = ctx.createOscillator()
    mod.frequency.value = f * 2.005
    const mg = ctx.createGain()
    mg.gain.setValueAtTime(f * 1.6, t)
    mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dec * 0.6)
    mod.connect(mg).connect(car.frequency)
    car.connect(env(t, 0.002, g, dec, out(ctx.createGain(), 1, send, (rnd() - 0.5) * 0.4)))
    car.start(t)
    mod.start(t)
    car.stop(t + dec + 0.1)
    mod.stop(t + dec + 0.1)
  }
  const style = (t: number, semis = 0, g = 0.8) => {
    kick(t, 0.45 * g)
    const f = 440 * Math.pow(2, semis / 12)
    bell(t, f, 0.16 * g, 0.7)
    bell(t + 0.004, f * 2, 0.05 * g, 0.4)
    swish(t, 0.18 * g)
  }
  const zip = (t: number, d: number, g: number) => {
    const gg = noiseSweep(t, d, 0, 'bandpass', 700, 5200, 7, 0.25, -0.4, 0.4)
    gg.setValueAtTime(0.0001, t)
    gg.exponentialRampToValueAtTime(g * 0.6, t + d * 0.25)
    gg.exponentialRampToValueAtTime(0.0001, t + d)
  }
  const shimmer = (t: number, d: number, g: number) => {
    for (const f of [1760, 2637, 3520, 4186]) {
      const gn = ctx.createGain()
      gn.gain.setValueAtTime(0.0001, t)
      gn.gain.exponentialRampToValueAtTime(g * 0.05, t + d * 0.4)
      gn.gain.exponentialRampToValueAtTime(0.0001, t + d)
      gn.connect(out(ctx.createGain(), 0.6, 0.9, (rnd() - 0.5) * 0.8))
      const o = osc('sine', f, t, d, gn)
      o.detune.value = (rnd() - 0.5) * 14
    }
  }
  const grains = (t: number, d: number, g: number) => {
    for (let i = 0; i < 90; i++) {
      const u = Math.pow(rnd(), 0.8)
      const tt = t + u * d
      const f = 500 + rnd() * 1800
      const o = osc('sine', f * 1.8, tt, 0.06, env(tt, 0.001, g * (0.08 + rnd() * 0.12), 0.05, out(ctx.createGain(), 1, 0.2, (rnd() - 0.5) * 1.4)))
      o.frequency.exponentialRampToValueAtTime(f, tt + 0.04)
    }
  }
  const chime = (t: number, g = 0.4) => {
    bell(t, 1318.5, g * 0.22, 1.1, 0.6)
    bell(t + 0.07, 1760, g * 0.2, 1.3, 0.6)
  }
  const servo = (t: number, d: number, g: number) => {
    const o = osc('sawtooth', 90, t, d, (() => {
      const lp = filt('lowpass', 900, 3)
      lp.connect(env(t, 0.03, g * 0.12, d, out(ctx.createGain(), 1, 0.2)))
      return lp
    })())
    o.frequency.linearRampToValueAtTime(160, t + d)
  }

  // ── bed ──
  const drone = (t0: number, t1: number, g: number) => {
    for (const [f, det] of [[A1, -6], [A1, 7], [A1 * 1.5, 3]] as const) {
      const lp = filt('lowpass', 260, 1)
      const gn = ctx.createGain()
      gn.gain.setValueAtTime(0.0001, t0)
      gn.gain.exponentialRampToValueAtTime(g, t0 + 1.0)
      gn.gain.setValueAtTime(g, t1 - 0.4)
      gn.gain.exponentialRampToValueAtTime(0.0001, t1)
      lp.connect(gn).connect(out(ctx.createGain(), 1, 0.25))
      osc('sawtooth', f, t0, t1 - t0, lp).detune.value = det
    }
  }
  const hat = (t: number, g = 0.12, open = false) => {
    const hp = filt('highpass', 8000, 0.8)
    hp.connect(out(ctx.createGain(), 1, 0.05, (rnd() - 0.5) * 0.5))
    nsrc(t, open ? 0.2 : 0.05, env(t, 0.0008, g, open ? 0.16 : 0.035, hp))
  }
  const clap = (t: number, g = 0.4) => {
    const bp = filt('bandpass', 1500, 1.4)
    bp.connect(out(ctx.createGain(), 1, 0.35))
    for (const dt of [0, 0.011, 0.022]) nsrc(t + dt, 0.12, env(t + dt, 0.0008, g, dt === 0.022 ? 0.14 : 0.01, bp))
  }
  const bass = (t: number, f: number, g = 0.2, dur = 0.22) => {
    const lp = filt('lowpass', 900, 4)
    lp.frequency.setValueAtTime(1400, t)
    lp.frequency.exponentialRampToValueAtTime(160, t + dur)
    lp.connect(env(t, 0.003, g, dur, out(shaper(1.8), 1)))
    osc('sawtooth', f, t, dur, lp)
    osc('square', f / 2, t, dur, lp).detune.value = 4
  }
  const pad = (t0: number, t1: number, freqs: number[], g: number) => {
    for (const f of freqs) {
      for (const det of [-8, 8]) {
        const lp = filt('lowpass', 1400, 0.7)
        const gn = ctx.createGain()
        gn.gain.setValueAtTime(0.0001, t0)
        gn.gain.exponentialRampToValueAtTime(g, t0 + 0.6)
        gn.gain.setValueAtTime(g, t1 - 1.2)
        gn.gain.exponentialRampToValueAtTime(0.0001, t1)
        lp.connect(gn).connect(out(ctx.createGain(), 1, 0.7, det / 20))
        osc('sawtooth', f, t0, t1 - t0, lp).detune.value = det
      }
    }
  }

  // Intro drone under the grid, then the groove.
  drone(0, 5.2, 0.05)
  const ROOTS = [A1, A1 * Math.pow(2, 8 / 12), A1 * Math.pow(2, 3 / 12), A1 * Math.pow(2, 10 / 12)] // A F C G
  const root = (t: number) => ROOTS[Math.floor((t - 5) / 2) % 4]
  for (let t = 5; t < 26.45; t += BEAT / 2) {
    const beat = Math.round((t - 5) / BEAT * 2) // 8th index
    const onBeat = beat % 2 === 0
    const inS6 = t >= 18 && t < 23
    const build = t >= 25 && t < 26.5
    if (t >= 26.38) continue // pre-drop gap
    // kick
    if (onBeat && (!inS6 || beat % 4 === 0)) kick(t, t < 10 ? 0.55 : 0.75)
    // hats
    if (!onBeat) hat(t, t < 10 ? 0.07 : 0.11)
    if (t >= 15 && t < 18) hat(t + BEAT / 4, 0.06)
    if (t >= 23) hat(t + BEAT / 4, 0.05)
    // clap on 2 and 4 from the drop
    if (t >= 10 && onBeat && beat % 4 === 2 && !build) clap(t, inS6 ? 0.28 : 0.35)
    // bass 8ths, octave bounce in the drop
    if (t >= 5) {
      const f = root(t) * (t >= 10 && !onBeat ? 2 : 1)
      bass(t, f, inS6 ? 0.12 : 0.17)
    }
  }
  // snare roll into the final drop
  for (let t = 25.5, step = 0.125; t < 26.38; t += step, step = Math.max(0.03125, step * 0.86)) clap(t, 0.12 + (t - 25.5) * 0.25)
  // pads
  pad(18, 23.2, [220, 261.6, 329.6], 0.018)
  pad(26.5, 30, [110, 220, 246.9, 329.6, 523.3], 0.02)
  sub(26.5, 0.5, 3.0)

  // ── cues ──
  for (const c of cues) {
    const g = c.g ?? 1
    switch (c.k) {
      case 'tick': tick(c.t, c.p ?? 1, 0.3 * g); break
      case 'click': click(c.t, c.p ?? 1, 0.6 * g); break
      case 'key': key(c.t, c.p ?? 1, 0.35 * g); break
      case 'enter': key(c.t, 0.7, 0.6 * g); kick(c.t, 0.25 * g); break
      case 'zip': zip(c.t, c.d ?? 0.8, g); break
      case 'shimmer': shimmer(c.t, c.d ?? 1, g); break
      case 'impact': impact(c.t, g); break
      case 'drop': drop(c.t, g); break
      case 'punch': punch(c.t, g); break
      case 'whoosh': whoosh(c.t, c.d ?? 0.6, 0.7 * g); break
      case 'swish': swish(c.t, 0.5 * g); break
      case 'riser': riser(c.t, c.d ?? 1, g); break
      case 'launch': whoosh(c.t, c.d ?? 0.5, g); riser(c.t, (c.d ?? 0.5) * 0.9, g * 0.5); break
      case 'style': style(c.t, c.p ?? 0, g); break
      case 'grains': grains(c.t, c.d ?? 1, g); break
      case 'chime': chime(c.t, g); break
      case 'servo': servo(c.t, c.d ?? 0.5, g); break
    }
  }

  const buf = await ctx.startRendering()
  return toWavBase64(buf)
}

function toWavBase64(buf: AudioBuffer) {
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
