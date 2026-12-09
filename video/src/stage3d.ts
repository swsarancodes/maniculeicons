/**
 * The 3D stage: renderer, studio light, environment reflections and the
 * post chain (4× MSAA → bloom → ACES → film grade with grain, vignette and
 * a touch of chromatic aberration). Rendering is on demand, per frame.
 */
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'

export const W = 1920
export const H = 1080

const GRADE = {
  uniforms: {
    tDiffuse: { value: null },
    t: { value: 0 },
    grain: { value: 0.045 },
    vig: { value: 0.55 },
    ca: { value: 0.0005 },
    flash: { value: 0 },
    fade: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float t, grain, vig, ca, flash, fade; varying vec2 vUv;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * r2 * ca * 40.0;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col *= 1.0 - vig * smoothstep(0.08, 0.62, r2 * 1.6);
      col += flash * vec3(1.0, 0.93, 0.88);
      float n = hash(floor(vUv * vec2(${W}.0, ${H}.0)) + fract(t * 24.0) * 711.0) - 0.5;
      col += n * grain * (0.6 + 0.4 * (1.0 - dot(col, vec3(0.33))));
      col = mix(col, vec3(0.0), fade);
      gl_FragColor = vec4(col, 1.0);
    }`,
}

const SKY = {
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform vec3 top, bottom, glow; uniform vec3 glowDir; uniform float glowAmt;
    varying vec3 vDir;
    void main(){
      float h = smoothstep(-0.6, 0.8, vDir.y);
      vec3 col = mix(bottom, top, h);
      float g = pow(max(dot(normalize(vDir), normalize(glowDir)), 0.0), 6.0);
      col += glow * g * glowAmt;
      gl_FragColor = vec4(col, 1.0);
    }`,
}

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(1)
  renderer.setSize(W, H, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.85
  renderer.localClippingEnabled = true
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.35

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 48, 24),
    new THREE.ShaderMaterial({
      ...SKY,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color('#121211') },
        bottom: { value: new THREE.Color('#050505') },
        glow: { value: new THREE.Color('#1c1b1a') },
        glowDir: { value: new THREE.Vector3(0.2, 0.3, -1) },
        glowAmt: { value: 1 },
      },
    }),
  )
  scene.add(sky)

  const key = new THREE.DirectionalLight('#fff6ef', 0.9)
  key.position.set(18, 16, 6)
  const rim = new THREE.DirectionalLight('#ffe3d8', 2.4)
  rim.position.set(-16, 10, -14)
  const fill = new THREE.DirectionalLight('#dfe6ff', 0.5)
  fill.position.set(-12, -4, 10)
  const warm = new THREE.PointLight('#ff6a47', 0, 80, 1.6)
  warm.position.set(6, -6, 10)
  scene.add(key, rim, fill, warm)

  // Softboxes: big area lights give flat faces the gradients of a product shot.
  RectAreaLightUniformsLib.init()
  const box1 = new THREE.RectAreaLight('#fff4ec', 9, 22, 14)
  box1.position.set(-16, 14, 20)
  box1.lookAt(0, 0, 0)
  const box2 = new THREE.RectAreaLight('#ffe0d4', 5, 10, 60)
  box2.position.set(30, 0, -8)
  box2.lookAt(0, 0, 0)
  scene.add(box1, box2)

  const camera = new THREE.PerspectiveCamera(28, W / H, 0.1, 3000)
  camera.position.set(0, 0, 80)

  const target = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType })
  const composer = new EffectComposer(renderer, target)
  composer.setPixelRatio(1)
  composer.setSize(W, H)
  composer.addPass(new RenderPass(scene, camera))
  const bokeh = new BokehPass(scene, camera, { focus: 60, aperture: 0, maxblur: 0.012 })
  composer.addPass(bokeh)
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.3, 2.4)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const grade = new ShaderPass(GRADE)
  composer.addPass(grade)

  const render = (t: number) => {
    grade.uniforms.t.value = t
    composer.render()
    renderer.getContext().finish()
  }
  return { renderer, scene, camera, composer, bloom, bokeh, grade, sky, lights: { key, rim, fill, warm, box1, box2 }, render }
}
export type Stage = ReturnType<typeof createStage>
