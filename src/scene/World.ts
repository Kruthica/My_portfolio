import * as THREE from 'three'
import { skillBus } from './bus'
import { SECTIONS } from '../data'

const SPACING = 28
const SKILLS_STOP = SECTIONS.findIndex((s) => s.id === 'skills')
const CONTACT_STOP = SECTIONS.findIndex((s) => s.id === 'contact')
const LIGHT = new THREE.Vector3(-0.62, 0.55, 0.56).normalize() // upper-left key light, shared by every body
const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const C = (h: string) => new THREE.Color(h)

const NOISE = /* glsl */ `
  float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float n3(vec3 p){
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
`

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const glowTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.2, 'rgba(255,255,255,0.4)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })

// four-point sparkle with a soft halo
const sparkleTex = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.12, 'rgba(255,255,255,0.5)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.06)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    c.translate(64, 64)
    for (let k = 0; k < 2; k++) {
      c.rotate((Math.PI / 2) * k)
      const l = c.createLinearGradient(-64, 0, 64, 0)
      l.addColorStop(0, 'rgba(255,255,255,0)')
      l.addColorStop(0.5, 'rgba(255,255,255,0.95)')
      l.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = l
      c.beginPath()
      c.moveTo(-64, 0)
      c.quadraticCurveTo(0, -2.2, 64, 0)
      c.quadraticCurveTo(0, 2.2, -64, 0)
      c.fill()
    }
  })

const streakTex = () =>
  canvasTex(256, 16, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.85, 'rgba(220,210,255,0.6)')
    g.addColorStop(1, 'rgba(255,255,255,1)')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(0, 8)
    c.lineTo(256, 2)
    c.lineTo(256, 14)
    c.closePath()
    c.fill()
  })

/* ---------- constellation layout (normalised box) ---------- */
const SKILL_LAYOUT: [number, number, number][] = [
  [-0.82, 0.25, 0.6], // React
  [-0.12, 0.18, 0.2], // Vite
  [0.2, 0.62, -0.6], // Tailwind CSS
  [0.52, 0.22, 1.0], // Axios
  [-0.62, -0.42, -0.4], // Node.js
  [-0.18, -0.72, 1.2], // Express
  [0.26, -0.28, -1.0], // MongoDB
  [0.78, -0.58, 0.4], // Git
  [-0.9, -0.82, 0.1], // HTML
  [0.38, -0.92, 0.3], // CSS
]
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [1, 6], [6, 3], [6, 7],
  [4, 8], [8, 5], [5, 9], [9, 6], [9, 7],
]

type Nebula = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; op: number; sky: boolean }
type Body = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; spin: number }

export type WorldOptions = { reduced: boolean }

export default class World {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private timer = new THREE.Timer()
  private raf = 0
  private running = false
  private mobile = window.innerWidth < 768
  private reduced: boolean

  private stop = 0
  private stopS = 0
  private vel = 0
  private velS = 0
  private ptr = new THREE.Vector2()
  private ptrS = new THREE.Vector2()
  private introStart = performance.now()
  private burst!: THREE.Sprite
  private burstRing!: THREE.Sprite
  private focus: { x: number; y: number } | null = null
  private focusGlow!: THREE.Sprite
  private focusPos = new THREE.Vector2()
  private focusAmt = 0

  /* ---------- arrival burst + hover glow ---------- */

  private buildBurst(glow: THREE.Texture) {
    const ring = canvasTex(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 96, 128, 128, 128)
      g.addColorStop(0, 'rgba(255,255,255,0)')
      g.addColorStop(0.55, 'rgba(255,220,235,0.9)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = g
      c.fillRect(0, 0, 256, 256)
    })
    const mk = (map: THREE.Texture, color: number) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }))
      s.renderOrder = 10
      this.camera.add(s)
      return s
    }
    this.burst = mk(glow, 0xffe4ee)
    this.burstRing = mk(ring, 0xffd0e0)
    this.burst.position.set(0, 1.4, -14)
    this.burstRing.position.set(0, 1.4, -14)
    this.focusGlow = mk(glow, 0xc9b8ff)
    this.focusGlow.position.z = -12
  }
  private time = 0

  private sky = new THREE.Group() // far layer that travels with the camera for slow parallax
  private starMat!: THREE.ShaderMaterial
  private nebulae: Nebula[] = []
  private bodies: Body[] = []
  private heroPlanet = new THREE.Group()
  private heroMats: THREE.ShaderMaterial[] = []
  private ripple!: THREE.ShaderMaterial
  private skillStars: THREE.Sprite[] = []
  private skillBase: THREE.Vector3[] = []
  private skillLines!: THREE.LineSegments
  private skillLineMat!: THREE.ShaderMaterial
  private beacon!: THREE.Sprite
  private debris?: THREE.InstancedMesh
  private flecks?: THREE.Points
  private debrisData: { p: THREE.Vector3; ph: number; sp: number; r: THREE.Vector3 }[] = []
  private streaks: { m: THREE.Mesh; t: number; dir: THREE.Vector2; from: THREE.Vector2; on: boolean }[] = []
  private nextStreak = 3
  private dummy = new THREE.Object3D()
  private v = new THREE.Vector3()

  constructor(canvas: HTMLCanvasElement, opts: WorldOptions) {
    this.reduced = opts.reduced
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.mobile, alpha: true, powerPreference: 'high-performance' })
    // nebula is fill-rate heavy: render at half resolution on phones
    this.renderer.setPixelRatio(this.mobile ? Math.min(window.devicePixelRatio, 2) * 0.5 : Math.min(window.devicePixelRatio, 1.75))
    this.renderer.setSize(window.innerWidth, window.innerHeight, false)
    this.renderer.setClearColor(0x05040f, 1)
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 600)
    this.scene.add(this.camera, this.sky)

    const glow = glowTex()
    const sparkle = sparkleTex()
    this.buildNebulae()
    this.buildStars(sparkle)
    this.buildConstellation(sparkle)
    this.buildBurst(glow)
    this.beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkle, color: 0xfff1f6, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
    this.beacon.position.set(9, 5.5, -CONTACT_STOP * SPACING - 46)
    this.beacon.scale.setScalar(5)
    this.scene.add(this.beacon)
    if (!this.reduced) {
      this.buildDebris(glow)
      this.buildStreaks()
    }

    window.addEventListener('resize', this.onResize)
    document.addEventListener('visibilitychange', this.onVis)
    if (!document.hidden) this.start()
  }

  /* ---------- nebula ---------- */

  private nebula(o: { pos: [number, number, number]; size: [number, number]; rot?: number; a: string; b: string; core: string; seed: number; ribbon?: boolean; op: number; sky?: boolean }) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uA: { value: C(o.a) },
        uB: { value: C(o.b) },
        uCore: { value: C(o.core) },
        uSeed: { value: o.seed },
        uAsp: { value: o.size[0] / o.size[1] },
        uRibbon: { value: o.ribbon ? 1 : 0 },
        uTime: { value: 0 },
        uOp: { value: o.op },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        ${NOISE}
        uniform vec3 uA, uB, uCore; uniform float uSeed, uAsp, uRibbon, uTime, uOp; varying vec2 vUv;
        void main(){
          vec2 p = (vUv - 0.5) * vec2(uAsp, 1.0);
          vec3 q = vec3(p * 2.1 + uSeed, uTime * 0.012 + uSeed);
          float warp = fbm(q * 1.6 + 3.1);
          float w = fbm(q + vec3(warp * 1.5, warp * 0.8, 0.0));
          vec2 e = smoothstep(0.5, 0.28, abs(vUv - 0.5));
          float mask;
          if (uRibbon > 0.5) {
            float d = p.y + p.x * 0.42 + (warp - 0.5) * 0.55;
            mask = exp(-d * d * 9.0);
          } else {
            mask = smoothstep(0.62, 0.05, length(p / vec2(uAsp, 1.0) * vec2(1.0, 1.15)));
          }
          float d = w * mask * e.x * e.y;
          float dens = smoothstep(0.16, 0.62, d);
          float gaps = smoothstep(0.32, 0.6, fbm(q * 2.6 + 9.0)); // dark lanes between clouds
          vec3 col = mix(uA, uB, smoothstep(0.35, 0.72, w)) * dens * (0.35 + 0.65 * gaps);
          col += uCore * pow(smoothstep(0.42, 0.78, d), 2.2) * 0.9;
          gl_FragColor = vec4(col * uOp, 1.0);
        }`,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.size[0], o.size[1]), mat)
    mesh.position.set(...o.pos)
    mesh.rotation.z = o.rot ?? 0
    ;(o.sky ? this.sky : this.scene).add(mesh)
    this.nebulae.push({ mesh, mat, op: o.op, sky: !!o.sky })
  }

  private buildNebulae() {
    const m = this.mobile
    // deep backdrop, always present
    this.nebula({ pos: [10, 6, -300], size: [640, 360], a: '#0b0a2e', b: '#5b3fd1', core: '#9b6bff', seed: 1.3, op: 0.55, sky: true })
    // long diagonal ribbon across the top of the hero
    this.nebula({ pos: [4, 15, -70], size: [190, 80], rot: -0.08, a: '#5b3fd1', b: '#9b6bff', core: '#ffd9e8', seed: 4.7, ribbon: true, op: 0.85 })
    // about: close soft cloud on the right
    this.nebula({ pos: [14, 0.5, -SPACING - 16], size: [40, 30], a: '#9b6bff', b: '#b9a7ff', core: '#ffc4d6', seed: 8.2, op: 0.75 })
    if (!m) {
      // violet haze around the ringed planet
      this.nebula({ pos: [-34, 4, -4 * SPACING - 50], size: [90, 60], a: '#5b3fd1', b: '#9b6bff', core: '#ff8fb1', seed: 2.9, op: 0.45 })
      // glow above the beyond horizon
      this.nebula({ pos: [0, 10, -5 * SPACING - 60], size: [150, 60], a: '#5b3fd1', b: '#b9a7ff', core: '#ffe4ee', seed: 6.1, op: 0.55 })
    }
    // contact: wide calm nebula
    this.nebula({ pos: [-6, 4, -CONTACT_STOP * SPACING - 80], size: [240, 120], rot: 0.12, a: '#0b0a2e', b: '#9b6bff', core: '#ffc4d6', seed: 11.4, op: 0.6 })
  }

  /* ---------- stars ---------- */

  private buildStars(sparkle: THREE.Texture) {
    const n = this.mobile ? 900 : 1400
    const pos = new Float32Array(n * 3)
    const phase = new Float32Array(n)
    const size = new Float32Array(n)
    const tint = new Float32Array(n * 3)
    const tints = [[1, 1, 1], [0.86, 0.8, 1], [1, 0.84, 0.92]]
    for (let i = 0; i < n; i++) {
      if (i < n * 0.06) {
        // clusters inside the hero ribbon
        const t = rand(-1, 1)
        pos.set([t * 60 + rand(-6, 6), 15 - t * 25 + rand(-5, 5), -70 + rand(-6, 4)], i * 3)
      } else {
        const a = Math.random() * Math.PI * 2
        const r = 8 + Math.pow(Math.random(), 0.6) * 110
        pos.set([Math.cos(a) * r, Math.sin(a) * r * 0.65, rand(20, -SPACING * 6 - 160)], i * 3)
      }
      phase[i] = Math.random()
      size[i] = rand(0.5, 1.3)
      tint.set(tints[i % 6 === 0 ? 1 : i % 9 === 0 ? 2 : 0], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aTint', new THREE.BufferAttribute(tint, 3))
    this.starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPx: { value: this.renderer.getPixelRatio() } },
      vertexShader: `
        attribute float aPhase; attribute float aSize; attribute vec3 aTint;
        uniform float uTime; uniform float uPx; varying float vTw; varying vec3 vTint;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPx * (160.0 / -mv.z) + 0.8;
          vTw = 0.55 + 0.25 * (0.5 + 0.5 * sin(uTime * (0.5 + aPhase * 1.4) + aPhase * 40.0));
          vTint = aTint;
        }`,
      fragmentShader: `
        varying float vTw; varying vec3 vTint;
        void main(){
          vec2 p = gl_PointCoord - 0.5;
          float a = exp(-dot(p, p) * 70.0) * vTw * 0.6;
          gl_FragColor = vec4(vTint, a);
        }`,
    })
    const pts = new THREE.Points(g, this.starMat)
    pts.frustumCulled = false
    this.scene.add(pts)

    // ~30 brighter sparkle stars
    for (let i = 0; i < 10; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkle, color: i % 4 ? 0xeee8ff : 0xffd6e4, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 }))
      const z = rand(-20, -SPACING * 6 - 120)
      s.position.set(rand(-1, 1) * (20 + Math.abs(z) * 0.4), rand(-0.6, 1) * (12 + Math.abs(z) * 0.25), z)
      s.scale.setScalar(rand(1.2, 2.6) * (1 + Math.abs(z) * 0.006))
      s.userData.ph = Math.random() * 10
      this.scene.add(s)
      this.twinklers.push(s)
    }
  }
  private twinklers: THREE.Sprite[] = []

  /* ---------- planets ---------- */

  private planetMat(o: { a: string; b: string; band: number; crater: number; atm: string; seed: number; dim?: number; transparent?: boolean }) {
    return new THREE.ShaderMaterial({
      transparent: !!o.transparent,
      uniforms: {
        uA: { value: C(o.a) },
        uB: { value: C(o.b) },
        uAtm: { value: C(o.atm) },
        uBand: { value: o.band },
        uCrater: { value: o.crater },
        uSeed: { value: o.seed },
        uDim: { value: o.dim ?? 1 },
        uOp: { value: 1 },
        uL: { value: LIGHT },
      },
      vertexShader: `
        varying vec3 vObj; varying vec3 vN; varying vec3 vV;
        void main(){
          vObj = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        ${NOISE}
        uniform vec3 uA, uB, uAtm, uL; uniform float uBand, uCrater, uSeed, uDim, uOp;
        varying vec3 vObj; varying vec3 vN; varying vec3 vV;
        void main(){
          vec3 o = normalize(vObj);
          vec3 p = o * 2.2 + uSeed;
          float lat = o.y;
          float band = 0.5 + 0.5 * sin(lat * 14.0 + fbm(p * 1.4) * 3.2);
          float tone = mix(fbm(p * 1.8), band, uBand);
          vec3 col = mix(uA, uB, smoothstep(0.2, 0.85, tone));
          float c = n3(o * 7.0 + uSeed * 3.0);
          float c2 = n3(o * 15.0 + uSeed);
          float pit = smoothstep(0.66, 0.78, c) + smoothstep(0.7, 0.8, c2) * 0.6;
          float rim = smoothstep(0.6, 0.66, c) * (1.0 - smoothstep(0.66, 0.72, c));
          col *= 1.0 - pit * 0.32 * uCrater;
          col += rim * 0.1 * uCrater;
          vec3 N = normalize(vN);
          float ndl = dot(N, uL);
          float wrap = smoothstep(-0.2, 1.0, ndl);
          vec3 lit = col * (0.025 + wrap * 1.05);
          float fr = pow(1.0 - max(dot(N, normalize(vV)), 0.0), 3.0);
          lit += uAtm * fr * (0.08 + smoothstep(-0.3, 0.8, ndl) * 1.1);
          gl_FragColor = vec4(lit * uDim, uOp);
        }`,
    })
  }

  private atmosphere(color: string, strength: number) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uC: { value: C(color) }, uL: { value: LIGHT }, uS: { value: strength }, uOp: { value: 1 } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uC, uL; uniform float uS, uOp; varying vec3 vN; varying vec3 vV;
        void main(){
          float i = pow(max(0.0, 0.72 + dot(normalize(vN), normalize(vV))), 3.0);
          float lit = smoothstep(-0.5, 0.7, dot(-normalize(vN), uL));
          gl_FragColor = vec4(uC * i * (0.25 + lit) * uS * uOp, 1.0);
        }`,
    })
  }

  private rings(R: number, planet: THREE.Object3D, transparent: boolean) {
    const inner = R * 1.35
    const outer = R * 2.45
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uC: { value: new THREE.Vector3() }, uR: { value: R }, uL: { value: LIGHT }, uOp: { value: 1 } },
      vertexShader: `
        uniform float uIn; varying float vR; varying vec3 vW;
        void main(){
          vR = (length(position.xy) - ${inner.toFixed(3)}) / ${(outer - inner).toFixed(3)};
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uC, uL; uniform float uR, uOp; varying float vR; varying vec3 vW;
        void main(){
          float r = vR;
          float b = 0.5 + 0.5 * sin(r * 70.0 + sin(r * 11.0) * 5.0);
          float fine = 0.6 + 0.4 * sin(r * 230.0);
          float gaps = smoothstep(0.012, 0.03, abs(r - 0.38)) * smoothstep(0.006, 0.018, abs(r - 0.66)) * smoothstep(0.004, 0.012, abs(r - 0.86));
          float a = (0.18 + 0.6 * b) * fine * gaps * smoothstep(0.0, 0.05, r) * smoothstep(1.0, 0.88, r);
          vec3 col = mix(vec3(0.95, 0.82, 0.58), vec3(0.74, 0.66, 1.0), smoothstep(0.2, 0.9, r));
          // shadow cast by the planet onto the rings
          vec3 d = vW - uC;
          float t = dot(d, uL);
          float shadow = t < 0.0 ? smoothstep(uR * 0.92, uR * 1.08, length(d - t * uL)) : 1.0;
          gl_FragColor = vec4(col * (0.2 + 0.8 * shadow), a * 0.7 * uOp);
        }`,
    })
    const mesh = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 160, 1), mat)
    mesh.rotation.x = -Math.PI / 2
    planet.add(mesh)
    mesh.onBeforeRender = () => planet.getWorldPosition(mat.uniforms.uC.value)
    void transparent
    return mat
  }

  private planet(parent: THREE.Object3D, o: { R: number; pos: [number, number, number]; spin: number; mat: Parameters<World['planetMat']>[0]; atm?: [string, number]; seg?: number }) {
    const mat = this.planetMat(o.mat)
    const seg = o.seg ?? (this.mobile ? 40 : 64)
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(o.R, seg, seg), mat)
    mesh.position.set(...o.pos)
    mesh.rotation.z = 0.2
    parent.add(mesh)
    this.bodies.push({ mesh, mat, spin: o.spin })
    let atm: THREE.ShaderMaterial | undefined
    if (o.atm) {
      atm = this.atmosphere(o.atm[0], o.atm[1])
      const shell = new THREE.Mesh(new THREE.SphereGeometry(o.R * 1.06, seg, seg), atm)
      mesh.add(shell)
    }
    return { mesh, mat, atm }
  }

  private buildPlanets() {
    const ringed = { a: '#8f7ad8', b: '#f1d9a6', band: 0.85, crater: 0, atm: '#d9c8ff', seed: 2.1 }

    // hero: tiny distant ringed planet low on the right horizon, with a tiny moon
    const hp = this.planet(this.heroPlanet, { R: 3.6, pos: [0, 0, 0], spin: 0.03, mat: { ...ringed, transparent: true }, atm: ['#c9b8ff', 0.8], seg: 40 })
    const hr = this.rings(3.6, hp.mesh, true)
    hp.mesh.rotation.z = 0.35
    const hm = this.planet(this.heroPlanet, { R: 0.8, pos: [7.2, 3.4, 2], spin: 0.05, mat: { a: '#6d6a8c', b: '#c8c3df', band: 0.1, crater: 1, atm: '#b9a7ff', seed: 5.5, transparent: true }, seg: 24 })
    this.heroMats.push(hp.mat, hr, hm.mat, hp.atm!)
    this.heroPlanet.position.set(52, -30, -130)
    this.sky.add(this.heroPlanet)

    // far right: dusty mustard moon
    this.planet(this.sky, { R: 2.2, pos: [92, 12, -230], spin: 0.04, mat: { a: '#8a6a2a', b: '#e2b85c', band: 0.3, crater: 0.8, atm: '#ffd38a', seed: 7.7, dim: 0.75 }, atm: ['#ffcf8a', 0.5], seg: 32 })

    // work: two small dim moons, one each side of the cards
    const wz = -3 * SPACING - 16
    this.planet(this.scene, { R: 1.4, pos: [-12.5, 3.2, wz], spin: 0.06, mat: { a: '#5d8fb8', b: '#cfe8ff', band: 0.15, crater: 0.9, atm: '#8fc9ff', seed: 3.3, dim: 0.5 }, atm: ['#8fc9ff', 0.6] })
    this.planet(this.scene, { R: 1.8, pos: [13, -3.4, wz - 4], spin: 0.04, mat: { a: '#7a4a5e', b: '#e2a9b8', band: 0.4, crater: 0.5, atm: '#ffc4d6', seed: 9.1, dim: 0.5 }, atm: ['#ffb3c9', 0.55] })

    // process: the big ringed planet sweeping by on the left
    const big = this.planet(this.scene, { R: 6.2, pos: [-17, 1.2, -4 * SPACING - 18], spin: 0.025, mat: ringed, atm: ['#d9c8ff', 1], seg: 96 })
    big.mesh.rotation.z = 0.35
    this.rings(6.2, big.mesh, false)

    // beyond: a huge planet limb as a horizon
    this.planet(this.scene, { R: 64, pos: [0, -77.5, -5 * SPACING - 46], spin: 0.004, mat: { a: '#16123d', b: '#4a3a8f', band: 0.6, crater: 0.2, atm: '#c3b2ff', seed: 12.4 }, atm: ['#c9b8ff', 1.5], seg: 128 })

    // contact: large dark teal-grey moon in the lower-right foreground
    this.planet(this.scene, { R: 3.4, pos: [9.5, -6.2, -CONTACT_STOP * SPACING - 13], spin: 0.03, mat: { a: '#1d3236', b: '#5f7c80', band: 0.1, crater: 1, atm: '#8fb8bd', seed: 4.4, dim: 0.85 }, atm: ['#9bd0d4', 0.5] })
  }

  /* ---------- hero light rings ---------- */

  private buildRipple() {
    this.ripple = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOp: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime, uOp; varying vec2 vUv;
        void main(){
          float r = length(vUv - 0.5) * 2.0;
          float a = 0.0;
          for (int k = 0; k < 5; k++){
            float rk = 0.12 + 0.88 * fract(uTime * 0.045 + float(k) / 5.0);
            a += exp(-pow((r - rk) * 140.0, 2.0)) * (1.0 - rk) * smoothstep(0.12, 0.22, rk);
          }
          float bloom = exp(-r * r * 60.0);
          vec3 col = mix(vec3(1.0, 0.78, 0.88), vec3(1.0), bloom);
          gl_FragColor = vec4(col * (a * 0.9 + bloom * 0.7) * uOp, 1.0);
        }`,
    })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.ripple)
    m.scale.setScalar(20)
    m.rotation.x = -Math.PI / 2 + 0.06
    m.position.set(0, -4.9, -15)
    this.scene.add(m)
  }

  /* ---------- skills constellation ---------- */

  private buildConstellation(sparkle: THREE.Texture) {
    SKILL_LAYOUT.forEach(() => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkle, color: 0xf3eeff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }))
      this.scene.add(s)
      this.skillStars.push(s)
      this.skillBase.push(new THREE.Vector3())
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EDGES.length * 6), 3))
    g.setAttribute('aHot', new THREE.BufferAttribute(new Float32Array(EDGES.length * 2), 1))
    this.skillLineMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uOp: { value: 0 } },
      vertexShader: `attribute float aHot; varying float vHot; void main(){ vHot = aHot; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uOp; varying float vHot; void main(){ vec3 c = mix(vec3(0.72, 0.65, 1.0), vec3(1.0, 0.56, 0.69), vHot); gl_FragColor = vec4(c, (0.28 + vHot * 0.6) * uOp); }`,
    })
    this.skillLines = new THREE.LineSegments(g, this.skillLineMat)
    this.skillLines.frustumCulled = false
    this.scene.add(this.skillLines)
    skillBus.pts = SKILL_LAYOUT.map(() => ({ x: 0, y: 0, o: 0 }))
  }

  private updateConstellation(t: number) {
    const D = 15
    const halfH = D * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    const halfW = halfH * this.camera.aspect
    const bw = Math.min(halfW * 0.74, halfH * 1.5)
    const bh = halfH * (this.camera.aspect < 1 ? 0.42 : 0.36)
    const cz = -SKILLS_STOP * SPACING - D
    const so = this.reduced ? 0 : smooth(1 - Math.abs(this.stopS - SKILLS_STOP) * 1.5)
    const hover = skillBus.hover
    SKILL_LAYOUT.forEach(([x, y, z], i) => {
      const b = this.skillBase[i]
      b.set(x * bw, -halfH * 0.14 + y * bh + Math.sin(t * 0.7 + i * 1.7) * 0.12, cz + z * 1.4 + Math.cos(t * 0.5 + i) * 0.1)
      const s = this.skillStars[i]
      s.position.copy(b)
      const hot = hover === i
      const target = (hot ? 2.3 : 1.15 + (z + 1.4) * 0.12) * (this.mobile ? 0.8 : 1)
      s.scale.setScalar(damp(s.scale.x, target, 8, 1 / 60))
      ;(s.material as THREE.SpriteMaterial).opacity = so * (hot ? 1 : 0.75 + 0.25 * Math.sin(t * 1.4 + i * 2.3))
      ;(s.material as THREE.SpriteMaterial).color.set(hot ? 0xffb8cc : 0xf3eeff)
      this.v.copy(b).project(this.camera)
      const p = skillBus.pts[i]
      p.x = ((this.v.x + 1) / 2) * window.innerWidth
      p.y = ((1 - this.v.y) / 2) * window.innerHeight
      p.o = this.v.z < 1 ? so : 0
    })
    const pos = this.skillLines.geometry.attributes.position as THREE.BufferAttribute
    const hotA = this.skillLines.geometry.attributes.aHot as THREE.BufferAttribute
    EDGES.forEach(([a, b], k) => {
      const A = this.skillBase[a]
      const B = this.skillBase[b]
      pos.setXYZ(k * 2, A.x, A.y, A.z)
      pos.setXYZ(k * 2 + 1, B.x, B.y, B.z)
      const h = hover === a || hover === b ? 1 : 0
      hotA.setX(k * 2, h)
      hotA.setX(k * 2 + 1, h)
    })
    pos.needsUpdate = true
    hotA.needsUpdate = true
    this.skillLineMat.uniforms.uOp.value = so
    this.skillLines.visible = so > 0.001
  }

  /* ---------- debris & shooting stars ---------- */

  private buildDebris(glow: THREE.Texture) {
    // glowing flecks; size attenuation makes the near ones large and soft
    const fn = this.mobile ? 60 : 100
    const fp = new Float32Array(fn * 3)
    const fc = new Float32Array(fn * 3)
    for (let i = 0; i < fn; i++) {
      fp.set([rand(-10, 10), rand(-6, 6), rand(-24, -2)], i * 3)
      const c = i % 5 === 0 ? C('#ff9a6b') : i % 2 ? C('#b9a7ff') : C('#ffd6e4')
      fc.set([c.r, c.g, c.b], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(fp, 3))
    g.setAttribute('color', new THREE.BufferAttribute(fc, 3))
    this.flecks = new THREE.Points(g, new THREE.PointsMaterial({ map: glow, size: 0.22, vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }))
    this.flecks.frustumCulled = false
    this.camera.add(this.flecks)
  }

  private buildStreaks() {
    const tex = streakTex()
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
      m.position.z = -60
      this.camera.add(m)
      this.streaks.push({ m, t: 0, dir: new THREE.Vector2(), from: new THREE.Vector2(), on: false })
    }
  }

  /* ---------- public API ---------- */

  setStop(s: number) {
    this.stop = s
  }
  setVelocity(v: number) {
    this.vel = v
  }
  /** Brighten the nebula around a hovered element (NDC), or clear with null. */
  setFocus(p: { x: number; y: number } | null) {
    this.focus = p
  }
  setPointer(x: number, y: number) {
    this.ptr.set(x, y)
  }
  dispose() {
    this.running = false
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.onResize)
    document.removeEventListener('visibilitychange', this.onVis)
    skillBus.pts.forEach((p) => (p.o = 0))
    this.timer.dispose()
    this.renderer.dispose()
  }

  /* ---------- loop ---------- */

  private onResize = () => {
    this.mobile = window.innerWidth < 768
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(window.innerWidth, window.innerHeight, false)
  }
  private onVis = () => (document.hidden ? this.pause() : this.start())
  private start() {
    if (this.running) return
    this.running = true
    this.timer.reset()
    this.timer.update()
    this.raf = requestAnimationFrame(this.tick)
  }
  private pause() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  private tick = () => {
    if (!this.running) return
    this.raf = requestAnimationFrame(this.tick)
    this.timer.update()
    const dt = Math.min(this.timer.getDelta(), 0.05)
    this.time += this.reduced ? 0 : dt
    const t = this.time
    const intro = (performance.now() - this.introStart) / 1000

    this.stopS = damp(this.stopS, this.stop, 2.6, dt)
    this.velS = damp(this.velS, this.vel, 6, dt)
    this.ptrS.x = damp(this.ptrS.x, this.reduced ? 0 : this.ptr.x, 2.5, dt)
    this.ptrS.y = damp(this.ptrS.y, this.reduced ? 0 : this.ptr.y, 2.5, dt)

    // camera on rails, with a gentle intro push-in
    const cam = this.camera
    const push = this.reduced ? 0 : (1 - smooth(intro / 3)) * 6
    const camZ = this.reduced ? 0 : -this.stopS * SPACING + push
    cam.position.set(this.ptrS.x * 0.6, this.ptrS.y * 0.35, camZ)
    cam.rotation.set(this.ptrS.y * 0.02, -this.ptrS.x * 0.03, 0)
    this.sky.position.z = camZ * 0.92

    // arrival burst: a bloom of light, then an expanding ring
    const bt = this.reduced ? 9 : intro
    const flash = Math.exp(-Math.pow((bt - 0.75) / 0.45, 2))
    ;(this.burst.material as THREE.SpriteMaterial).opacity = flash * 0.9
    this.burst.scale.setScalar(3 + smooth(bt / 2) * 22)
    const rp = smooth((bt - 0.6) / 1.8)
    ;(this.burstRing.material as THREE.SpriteMaterial).opacity = rp > 0 && rp < 1 ? (1 - rp) * 0.55 : 0
    this.burstRing.scale.setScalar(2 + rp * 46)

    // hover glow: follows the hovered card or skill star
    let f = this.focus
    if (skillBus.hover >= 0 && skillBus.pts[skillBus.hover]) {
      const p = skillBus.pts[skillBus.hover]
      f = { x: (p.x / window.innerWidth) * 2 - 1, y: 1 - (p.y / window.innerHeight) * 2 }
    }
    if (f) {
      this.focusPos.x = damp(this.focusPos.x, f.x, 5, dt)
      this.focusPos.y = damp(this.focusPos.y, f.y, 5, dt)
    }
    this.focusAmt = damp(this.focusAmt, f ? 1 : 0, 3, dt)
    const fh = 12 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    this.focusGlow.position.set(this.focusPos.x * fh * cam.aspect, this.focusPos.y * fh, -12)
    this.focusGlow.scale.setScalar(this.mobile ? 8 : 13)
    ;(this.focusGlow.material as THREE.SpriteMaterial).opacity = this.focusAmt * 0.28
    const boost = 1 + flash * 0.9 + this.focusAmt * 0.25

    // nebula cross-dissolves by distance to the camera
    this.nebulae.forEach((n) => {
      n.mat.uniforms.uTime.value = t
      const dz = camZ - (n.sky ? this.sky.position.z + n.mesh.position.z : n.mesh.position.z)
      n.mat.uniforms.uOp.value = n.op * boost * smooth((dz - 2) / 14) * smooth((360 - dz) / 160)
      n.mesh.visible = n.mat.uniforms.uOp.value > 0.002
    })

    // bodies
    this.bodies.forEach((b) => (b.mesh.rotation.y = t * b.spin + 1))
    const hf = 1 - smooth((this.stopS - 0.9) / 1.2)
    this.heroPlanet.visible = hf > 0.01
    this.heroMats.forEach((m) => (m.uniforms.uOp.value = hf))


    this.twinklers.forEach((s, k) => ((s.material as THREE.SpriteMaterial).opacity = 0.35 + 0.15 * Math.sin(t * (0.6 + (k % 5) * 0.2) + s.userData.ph)))
    ;(this.beacon.material as THREE.SpriteMaterial).opacity = 0.75 + 0.25 * Math.sin(t * 1.1)

    this.updateConstellation(t)

    // debris
    const flow = 0.4 + Math.min(Math.abs(this.velS) * 9, 7)
    if (this.debris) {
      this.debrisData.forEach((d, k) => {
        const p = d.p
        p.z += dt * flow * d.sp
        p.x += dt * Math.sin(t * 0.3 + d.ph) * 0.25
        p.y += dt * (Math.cos(t * 0.36 + d.ph * 1.3) * 0.2 - 0.05)
        if (p.z > -1.2) p.set(rand(-9, 9), rand(-6, 6), rand(-24, -18))
        this.dummy.position.copy(p)
        this.dummy.rotation.set(t * d.r.x + d.ph, t * d.r.y, t * d.r.z + d.ph)
        this.dummy.updateMatrix()
        this.debris!.setMatrixAt(k, this.dummy.matrix)
      })
      this.debris.instanceMatrix.needsUpdate = true
    }
    if (this.flecks) {
      const a = this.flecks.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < a.count; i++) {
        let z = a.getZ(i) + dt * flow * (0.6 + (i % 3) * 0.25)
        if (z > -1) {
          z = rand(-26, -20)
          a.setXY(i, rand(-10, 10), rand(-6, 6))
        }
        a.setZ(i, z)
      }
      a.needsUpdate = true
    }

    // shooting stars
    if (this.streaks.length) {
      this.nextStreak -= dt
      if (this.nextStreak <= 0) {
        this.nextStreak = rand(4, 6)
        const s = this.streaks.find((x) => !x.on)
        if (s) {
          s.on = true
          s.t = 0
          const an = rand(-0.5, -0.15) + (Math.random() < 0.5 ? Math.PI : 0)
          s.dir.set(Math.cos(an), Math.sin(an))
          s.from.set(rand(-25, 25), rand(8, 22))
          s.m.rotation.z = an
          s.m.scale.set(9, 0.12, 1)
        }
      }
      this.streaks.forEach((s) => {
        if (!s.on) return
        s.t += dt / 1.1
        const e = 1 - Math.pow(1 - s.t, 2)
        s.m.position.set(s.from.x + s.dir.x * e * 22, s.from.y + s.dir.y * e * 22, -60)
        ;(s.m.material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.min(1, s.t) * Math.PI) * 0.7
        if (s.t >= 1) s.on = false
      })
    }

    this.starMat.uniforms.uTime.value = t
    this.renderer.render(this.scene, cam)
  }
}
