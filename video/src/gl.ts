/**
 * WebGL2 layers. Everything is a pure function of the uniforms, so seeking
 * to any frame renders the same pixels.
 *
 *  bg    — graphite base, slow fog, a warm glow that follows the action, and
 *          the 24px grid that pulses on hits.
 *  fx    — vignette, hit flash and an anamorphic streak, alpha-blended over
 *          the DOM.
 *  grain — film grain, blended with `overlay`.
 */

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0., 1.); }`

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= .5; } return v; }
`

const BG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform float t, glow, grid, flash, warmth;
uniform vec2 res, gpos, scroll;
${NOISE}
void main(){
  vec2 px = uv * res;
  vec3 base = vec3(0.059, 0.059, 0.055);
  // fog: two drifting fbm layers
  vec2 q = px / res.y;
  float f = fbm(q * 2.2 + vec2(t * 0.035, -t * 0.02)) * fbm(q * 1.3 - vec2(t * 0.02, t * 0.03));
  vec3 col = base + vec3(0.035, 0.032, 0.03) * f;
  // warm key light following the action
  vec2 d = (px - gpos * res) / res.y;
  float g = exp(-dot(d, d) * 3.2);
  vec3 acc = vec3(1.0, 0.416, 0.278);
  col += mix(vec3(0.085, 0.083, 0.08), acc * 0.16, warmth * 0.55) * g * glow;
  // 24px design grid, pulsing
  vec2 gp = mod(px + scroll, 48.0);
  float gl = step(gp.x, 1.0) + step(gp.y, 1.0);
  float fall = exp(-dot(d, d) * 1.4);
  col += vec3(0.95, 0.93, 0.9) * min(gl, 1.0) * grid * 0.045 * (0.35 + fall);
  col += vec3(1.0, 0.8, 0.72) * flash * 0.05 * g;
  o = vec4(col, 1.0);
}`

const FX = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform float flash, streak, vig, fade;
uniform vec2 res;
void main(){
  vec2 c = uv - 0.5; c.x *= res.x / res.y;
  float v = smoothstep(0.45, 1.25, length(c)) * vig;
  vec3 acc = vec3(1.0, 0.45, 0.32);
  float s = exp(-pow((uv.y - 0.5) * 70.0, 2.0)) * (1.0 - smoothstep(0.0, 0.62, abs(uv.x - 0.5)));
  float sa = s * streak;
  float fa = flash * 0.55;
  vec3 col = mix(vec3(0.0), mix(vec3(1.0, 0.95, 0.9), acc, 0.35), clamp((fa + sa) / max(fa + sa + v, 1e-4), 0., 1.));
  float a = clamp(v + fa + sa, 0.0, 1.0);
  a = mix(a, 1.0, fade);
  col = mix(col, vec3(0.0), fade);
  o = vec4(col * a, a);
}`

const GRAIN = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform float t, amt;
uniform vec2 res;
${NOISE}
void main(){
  vec2 px = floor(uv * res);
  float n = hash(px + fract(t * 24.0) * 913.7) - 0.5;
  o = vec4(vec3(0.5 + n * amt), 1.0);
}`

type Uniforms = Record<string, number | [number, number]>

class Layer {
  gl: WebGL2RenderingContext
  prog: WebGLProgram
  loc = new Map<string, WebGLUniformLocation | null>()
  constructor(canvas: HTMLCanvasElement, frag: string, alpha = false) {
    const gl = canvas.getContext('webgl2', { alpha, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false })
    if (!gl) throw new Error('WebGL2 unavailable')
    this.gl = gl
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
    this.prog = p
    gl.useProgram(p)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(p, 'p')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  draw(u: Uniforms) {
    const { gl } = this
    gl.useProgram(this.prog)
    for (const [k, v] of Object.entries(u)) {
      if (!this.loc.has(k)) this.loc.set(k, gl.getUniformLocation(this.prog, k))
      const l = this.loc.get(k)!
      if (Array.isArray(v)) gl.uniform2f(l, v[0], v[1])
      else gl.uniform1f(l, v)
    }
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

export interface FxState {
  glow: number
  gx: number
  gy: number
  warmth: number
  grid: number
  sx: number
  sy: number
  vig: number
  fade: number
  grain: number
}

export function createGL() {
  const res: [number, number] = [1920, 1080]
  const bg = new Layer(document.getElementById('bg') as HTMLCanvasElement, BG)
  const fx = new Layer(document.getElementById('fx') as HTMLCanvasElement, FX, true)
  const grain = new Layer(document.getElementById('grain') as HTMLCanvasElement, GRAIN)
  return (t: number, s: FxState, flash: number, streak: number) => {
    bg.draw({ t, res, glow: s.glow, gpos: [s.gx, 1 - s.gy], warmth: s.warmth, grid: s.grid, scroll: [s.sx, s.sy], flash })
    fx.draw({ res, flash, streak, vig: s.vig, fade: s.fade })
    grain.draw({ t, res, amt: s.grain })
    // make sure the frame is done before the screenshot
    bg.gl.finish()
    fx.gl.finish()
    grain.gl.finish()
  }
}
