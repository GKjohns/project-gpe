// The wire figures on the landing's new papers: thin tubes bent into shape on the GPU, black on a light page and pale
// on a dark one. A figure (the files beside this one) says where its wires and beads run; everything else is here.
import {
  BufferAttribute, DataTexture, DoubleSide, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, Mesh,
  OrthographicCamera, RGBAFormat, Scene, ShaderMaterial, SphereGeometry, WebGLRenderer
} from 'three'

export interface FigureSpec {
  wires: number
  /** Segments along each wire. */
  along: number
  beads: number
  /**
   * GLSL, in a view two units wide and tall: `vec3 path(float u, float wire)` with u in 0–1, `float thick(float u,
   * float wire)`, and `vec4 bead(float i)` (center, radius). May read uTime (seconds), uActive (0 at rest, 1 when
   * pointed at) and uData.
   */
  shape: string
  /** The angle it rests at, and how far it sways from there, in radians. */
  rest: { yaw: number, pitch: number, roll?: number }
  sway: number
  /** Rows of (x, y, z, w) the shape can look up with texelFetch. */
  data?: () => { values: Float32Array, width: number, height: number }
}

export interface Figure {
  /** Pointed at (or focused): the figure acts out its idea. */
  activate: (on: boolean) => void
  setDark: (dark: boolean) => void
  dispose: () => void
}

const TAU = Math.PI * 2
const AROUND = 8

const HEAD = /* glsl */`
  #define TAU 6.283185307179586
  uniform float uTime;
  uniform float uActive;
  uniform sampler2D uData;
  varying vec3 vFacing;`
const WIRE = /* glsl */`
  attribute float aWire;
  void main() {
    float u = position.x;
    vec3 tangent = normalize(path(u + 0.0006, aWire) - path(u - 0.0006, aWire) + vec3(0.0, 0.0, 1e-7));
    vec3 a = normalize(cross(tangent, abs(tangent.z) < 0.95 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)));
    vec3 normal = a * cos(position.y) + cross(tangent, a) * sin(position.y);
    vFacing = (modelViewMatrix * vec4(normal, 0.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(path(u, aWire) + normal * thick(u, aWire), 1.0);
    // A wire thinned to nothing would still leave specks: put it out of view.
    if (thick(u, aWire) < 0.0012) {
      gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    }
  }`
const BEAD = /* glsl */`
  attribute float aWire;
  void main() {
    vec4 b = bead(aWire);
    vFacing = (modelViewMatrix * vec4(normal, 0.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(b.xyz + position * b.w, 1.0);
  }`
const FRAGMENT = /* glsl */`
  uniform float uDark;
  varying vec3 vFacing;
  void main() {
    vec3 n = normalize(vFacing);
    float lit = max(0.0, n.y * 0.8 + n.z * 0.55);
    float spec = pow(max(0.0, n.y * 0.79 + n.z * 0.56 - n.x * 0.24), 12.0);
    float black = 9.0 + 34.0 * lit + 150.0 * spec + 40.0 * pow(abs(n.x), 6.0);
    float pale = 74.0 + 130.0 * lit + 60.0 * spec;
    gl_FragColor = vec4(vec3(min(mix(black, pale, uDark), 255.0) / 255.0), 1.0);
  }`

const counted = (n: number) => new InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)

/** A grid of (distance along the wire, angle around it), drawn once per wire. */
function wireGeometry(along: number, wires: number) {
  const at = new Float32Array((along + 1) * (AROUND + 1) * 3)
  const faces: number[] = []
  for (let i = 0; i <= along; i++) {
    for (let j = 0; j <= AROUND; j++) {
      const k = i * (AROUND + 1) + j
      at.set([i / along, j / AROUND * TAU, 0], k * 3)
      if (i < along && j < AROUND) {
        faces.push(k, k + AROUND + 1, k + 1, k + 1, k + AROUND + 1, k + AROUND + 2)
      }
    }
  }
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', new BufferAttribute(at, 3))
  g.setAttribute('aWire', counted(wires))
  g.setIndex(faces)
  g.instanceCount = wires
  return g
}

function beadGeometry(beads: number) {
  const ball = new SphereGeometry(1, 20, 14)
  const g = new InstancedBufferGeometry()
  g.setIndex(ball.index)
  g.setAttribute('position', ball.getAttribute('position'))
  g.setAttribute('normal', ball.getAttribute('normal'))
  g.setAttribute('aWire', counted(beads))
  g.instanceCount = beads
  return g
}

/** `still` is for reduced motion: it answers to the pointer but never moves by itself. Throws without WebGL. */
export function createFigure(canvas: HTMLCanvasElement, spec: FigureSpec, opts: { dark: boolean, still: boolean }): Figure {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  camera.position.z = 10

  const table = spec.data?.()
  const texture = table && new DataTexture(table.values, table.width, table.height, RGBAFormat, FloatType)
  if (texture) {
    texture.needsUpdate = true
  }
  const uniforms = {
    uTime: { value: 0 }, uActive: { value: 0 }, uDark: { value: opts.dark ? 1 : 0 }, uData: { value: texture ?? null }
  }
  const parts = [
    { geometry: wireGeometry(spec.along, spec.wires), main: WIRE },
    ...(spec.beads ? [{ geometry: beadGeometry(spec.beads), main: BEAD }] : [])
  ].map(({ geometry, main }) => {
    const material = new ShaderMaterial({ uniforms, vertexShader: HEAD + spec.shape + main, fragmentShader: FRAGMENT, side: DoubleSide })
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    scene.add(mesh)
    return { geometry, material }
  })

  let on = false
  let active = 0
  let clock = 0
  let frame = 0
  let last = 0
  let seen = false

  function render() {
    uniforms.uTime.value = clock
    uniforms.uActive.value = active * active * (3 - 2 * active)
    scene.rotation.set(
      spec.rest.pitch + 0.3 * spec.sway * Math.sin(0.43 * clock),
      spec.rest.yaw + spec.sway * Math.sin(0.31 * clock),
      spec.rest.roll ?? 0
    )
    renderer.render(scene, camera)
  }
  function tick(now: number) {
    frame = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    const goal = Number(on)
    active += Math.sign(goal - active) * Math.min(Math.abs(goal - active), dt / 0.9)
    if (!opts.still) {
      clock += dt
    }
    render()
    if (!opts.still || active !== goal) {
      draw()
    }
  }
  function draw() {
    if (!frame && seen) {
      last = Math.max(last, performance.now() - 17)
      frame = requestAnimationFrame(tick)
    }
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (w && h) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(w, h, false)
      // The short side shows the whole figure.
      const r = Math.min(w, h)
      camera.left = -w / r
      camera.right = w / r
      camera.top = h / r
      camera.bottom = -h / r
      camera.updateProjectionMatrix()
      render()
    }
  })
  resize.observe(canvas)
  // Scrolled away, nothing is drawn.
  const watcher = new IntersectionObserver(([e]) => {
    seen = !!e?.isIntersecting
    draw()
  })
  watcher.observe(canvas)

  return {
    activate(to) {
      on = to
      draw()
    },
    setDark(dark) {
      uniforms.uDark.value = dark ? 1 : 0
      draw()
    },
    dispose() {
      seen = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      watcher.disconnect()
      parts.forEach((p) => {
        p.geometry.dispose()
        p.material.dispose()
      })
      texture?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
