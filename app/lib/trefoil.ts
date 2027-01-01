// The landing's sculpture: a trefoil knot made of fine wires. Press and hold spreads the wires apart, dragging turns it.
// After the "Proofmap Studies" page, drawn on the GPU.
import {
  BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OrthographicCamera,
  PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer
} from 'three'

const TAU = Math.PI * 2
const WIRES = 23
/** Half the height of the view, and the angle the knot rests at. */
const EXTENT = 3.95
const REST = { yaw: 0.16, pitch: -0.25 }

// One tube, drawn once per wire. Each wire winds twice around the knot's center line.
const VERTEX = /* glsl */`
  attribute float aWire;
  uniform float uSpread;
  varying vec3 vFacing;
  vec3 path(float u) {
    vec3 c = vec3(sin(u) + 2.0 * sin(2.0 * u), cos(u) - 2.0 * cos(2.0 * u), -sin(3.0 * u));
    vec3 t = normalize(vec3(cos(u) + 4.0 * cos(2.0 * u), -sin(u) + 4.0 * sin(2.0 * u), -3.0 * cos(3.0 * u)));
    vec3 a = normalize(cross(t, vec3(0.0, 0.0, 1.0)));
    float v = ${TAU} * aWire / ${WIRES}.0 + u * 2.0;
    return c + (a * cos(v) + cross(t, a) * sin(v)) * (0.42 + 0.29 * uSpread);
  }
  void main() {
    float u = position.x;
    vec3 tangent = normalize(path(u + 0.006) - path(u - 0.006));
    vec3 a = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
    vec3 normal = a * cos(position.y) + cross(tangent, a) * sin(position.y);
    vFacing = (modelViewMatrix * vec4(normal, 0.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(path(u) + normal * 0.053, 1.0);
  }`
// Black wire on a light page, pale wire on a dark one.
const FRAGMENT = /* glsl */`
  uniform float uDark;
  varying vec3 vFacing;
  void main() {
    vec3 n = normalize(vFacing);
    float lit = max(0.0, n.y * 0.8 + n.z * 0.55);
    float spec = pow(max(0.0, n.y * 0.79 + n.z * 0.56 - n.x * 0.24), 12.0);
    float black = 9.0 + 34.0 * lit + 175.0 * spec + 52.0 * pow(abs(n.x), 6.0);
    float pale = 62.0 + 130.0 * lit + 70.0 * spec;
    gl_FragColor = vec4(vec3(min(mix(black, pale, uDark), 255.0) / 255.0), 1.0);
  }`
const SHADOW_VERTEX = /* glsl */`
  varying vec2 vAt;
  void main() {
    vAt = position.xy * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`
const SHADOW_FRAGMENT = /* glsl */`
  uniform float uStrength;
  varying vec2 vAt;
  void main() {
    float d = max(0.0, 1.0 - length(vAt));
    gl_FragColor = vec4(0.0, 0.0, 0.0, uStrength * d * (0.4 + 0.6 * d));
  }`

/** A grid of (distance along the wire, angle around it), which the vertex shader bends into shape. */
function wireGeometry(along: number, around: number) {
  const at = new Float32Array((along + 1) * (around + 1) * 3)
  const faces: number[] = []
  for (let i = 0; i <= along; i++) {
    for (let j = 0; j <= around; j++) {
      const k = i * (around + 1) + j
      at.set([i / along * TAU, j / around * TAU, 0], k * 3)
      if (i < along && j < around) {
        faces.push(k, k + around + 1, k + 1, k + 1, k + around + 1, k + around + 2)
      }
    }
  }
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', new BufferAttribute(at, 3))
  g.setAttribute('aWire', new InstancedBufferAttribute(Float32Array.from({ length: WIRES }, (_, i) => i), 1))
  g.setIndex(faces)
  g.instanceCount = WIRES
  return g
}

/** Points along the center line, to find where the shadow falls. */
const CENTER = Array.from({ length: 48 }, (_, i) => {
  const u = i / 48 * TAU
  return [Math.sin(u) + 2 * Math.sin(2 * u), Math.cos(u) - 2 * Math.cos(2 * u), -Math.sin(3 * u)] as const
})

export interface Trefoil {
  /** In radians. */
  turn: (yaw: number, pitch: number) => void
  hold: (down: boolean) => void
  setDark: (dark: boolean) => void
  dispose: () => void
}

/** `still` is for reduced motion: it answers to touch but never moves by itself. Throws without WebGL. */
export function createTrefoil(canvas: HTMLCanvasElement, opts: { dark: boolean, still: boolean }): Trefoil {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-EXTENT, EXTENT, EXTENT, -EXTENT, 0.1, 40)
  camera.position.set(0, -0.04 * EXTENT, 20)

  const uniforms = { uSpread: { value: 0 }, uDark: { value: 0 } }
  const geometry = wireGeometry(360, 10)
  const material = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide })
  const knot = new Mesh(geometry, material)
  knot.frustumCulled = false
  const plane = new PlaneGeometry(1, 1)
  const shade = new ShaderMaterial({
    uniforms: { uStrength: { value: 0 } },
    vertexShader: SHADOW_VERTEX,
    fragmentShader: SHADOW_FRAGMENT,
    transparent: true,
    depthWrite: false
  })
  const shadow = new Mesh(plane, shade)
  shadow.scale.set(EXTENT * 1.45, EXTENT * 0.13, 1)
  shadow.position.z = -12
  scene.add(shadow, knot)

  let yaw = 0
  let pitch = 0
  let spin = 0
  let tip = 0
  let down = false
  let spread = 0
  let spreadSpeed = 0
  let clock = 0
  let frame = 0
  let last = 0
  let seen = true

  function render() {
    knot.rotation.set(REST.pitch + pitch + 0.09 * Math.sin(0.7 * clock), REST.yaw + yaw + 0.23 * Math.sin(0.55 * clock), 0)
    knot.updateMatrix()
    uniforms.uSpread.value = Math.min(Math.max(spread, 0), 1)
    const m = knot.matrix.elements
    const lowest = Math.min(...CENTER.map(([x, y, z]) => m[1]! * x + m[5]! * y + m[9]! * z)) - 0.47 - 0.29 * uniforms.uSpread.value
    shadow.position.y = Math.max(lowest - EXTENT * 0.05, -EXTENT * 0.96)
    renderer.render(scene, camera)
  }
  function step(dt: number) {
    spreadSpeed += ((Number(down) - spread) * 145 - spreadSpeed * 20) * dt
    spread += spreadSpeed * dt
    if (!down) {
      yaw += spin * dt
      pitch += tip * dt
    }
    spin *= Math.exp(-2.6 * dt)
    tip *= Math.exp(-2.6 * dt)
  }
  function tick(now: number) {
    frame = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    // Small steps, so a slow frame can't upset the spring.
    for (let i = 0; i < 4; i++) {
      step(dt / 4)
    }
    if (!opts.still) {
      clock += dt * (down ? 0.35 : 1)
    }
    render()
    const resting = Math.abs(Number(down) - spread) + Math.abs(spreadSpeed) + Math.abs(spin) + Math.abs(tip) < 0.004
    if (!(opts.still && resting)) {
      draw()
    }
  }
  function draw() {
    if (!frame && seen) {
      last = Math.max(last, performance.now() - 17)
      frame = requestAnimationFrame(tick)
    }
  }

  let from: { x: number, y: number, at: number } | undefined
  function press(e: PointerEvent) {
    if (e.button !== 0) {
      return
    }
    canvas.setPointerCapture(e.pointerId)
    from = { x: e.clientX, y: e.clientY, at: performance.now() }
    spin = tip = 0
    down = true
    draw()
  }
  function move(e: PointerEvent) {
    if (!from) {
      return
    }
    const now = performance.now()
    const dt = Math.max((now - from.at) / 1000, 0.004)
    const dx = (e.clientX - from.x) * 0.009
    const dy = (e.clientY - from.y) * 0.009
    yaw += dx
    pitch += dy
    spin = spin * 0.5 + Math.min(Math.max(dx / dt, -8), 8) * 0.5
    tip = tip * 0.5 + Math.min(Math.max(dy / dt, -8), 8) * 0.5
    from = { x: e.clientX, y: e.clientY, at: now }
    draw()
  }
  function release() {
    // Only a flick keeps turning.
    if (from && (opts.still || performance.now() - from.at > 60)) {
      spin = tip = 0
    }
    from = undefined
    down = false
    draw()
  }
  /** The browser took the touch to scroll the page: let go, and don't spin. */
  function cancel() {
    release()
    spin = tip = 0
  }
  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', cancel)

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (w && h) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(w, h, false)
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

  function setDark(dark: boolean) {
    uniforms.uDark.value = dark ? 1 : 0
    shade.uniforms.uStrength!.value = dark ? 0.5 : 0.2
    draw()
  }
  setDark(opts.dark)

  return {
    turn(y, p) {
      yaw += y
      pitch += p
      draw()
    },
    hold(on) {
      down = on
      draw()
    },
    setDark,
    dispose() {
      seen = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      watcher.disconnect()
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointercancel', cancel)
      for (const x of [geometry, material, plane, shade, renderer]) {
        x.dispose()
      }
      renderer.forceContextLoss()
    }
  }
}
