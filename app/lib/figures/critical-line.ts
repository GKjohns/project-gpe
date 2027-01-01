// The grand Riemann hypothesis, in its first case: the computed curve ζ(1/2 + it) for t from 2 to 51, drawn around the
// axis where the value is 0. It crosses the axis at every zero (the beads). Pointed at, the real part moves off 1/2 to
// 1 and the curve misses the axis.
import type { FigureSpec } from './engine'
import { ZEROS, zeta } from './zeta'

const FROM = 2
const TO = 51
const WIDTH = 1024
const ROWS = 13

export const criticalLine: FigureSpec = {
  wires: 2,
  along: 1400,
  beads: ZEROS.length,
  shape: /* glsl */`
    vec2 value(float u) {
      float x = clamp(u, 0.0, 1.0) * ${WIDTH - 1}.0;
      float y = uActive * ${ROWS - 1}.0;
      ivec2 i = ivec2(min(floor(x), ${WIDTH - 2}.0), min(floor(y), ${ROWS - 2}.0));
      vec2 f = vec2(x, y) - vec2(i);
      vec2 a = mix(texelFetch(uData, i, 0).xy, texelFetch(uData, i + ivec2(1, 0), 0).xy, f.x);
      vec2 b = mix(texelFetch(uData, i + ivec2(0, 1), 0).xy, texelFetch(uData, i + ivec2(1, 1), 0).xy, f.x);
      return mix(a, b, f.y);
    }
    vec3 path(float u, float wire) {
      if (wire > 0.5) {
        return vec3(0.0, -1.02 + 2.04 * u, 0.0);
      }
      vec2 z = value(u) * 0.2;
      return vec3(z.x, -0.9 + 1.8 * u, z.y);
    }
    float thick(float u, float wire) {
      return wire > 0.5 ? 0.005 : 0.0135;
    }
    vec4 bead(float i) {
      float t = texelFetch(uData, ivec2(int(i), ${ROWS}), 0).x;
      return vec4(0.0, -0.9 + 1.8 * (t - ${FROM}.0) / ${TO - FROM}.0, 0.0, 0.03);
    }`,
  rest: { yaw: -0.5, pitch: 0.34, roll: -0.5 },
  sway: 0.35,
  // One row per real part from 1/2 to 1, then the zeros.
  data() {
    const values = new Float32Array(WIDTH * (ROWS + 1) * 4)
    for (let row = 0; row < ROWS; row++) {
      for (let i = 0; i < WIDTH; i++) {
        values.set(zeta(0.5 + 0.5 * row / (ROWS - 1), FROM + i / (WIDTH - 1) * (TO - FROM)), (row * WIDTH + i) * 4)
      }
    }
    ZEROS.forEach((t, i) => values.set([t], (ROWS * WIDTH + i) * 4))
    return { values, width: WIDTH, height: ROWS + 1 }
  }
}
