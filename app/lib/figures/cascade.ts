// Navier–Stokes blowup: vortex lines handing their spin to smaller and smaller copies of themselves, down to one point.
// A schematic, not a computed flow. Pointed at, the lines wind tighter.
import type { FigureSpec } from './engine'

export const cascade: FigureSpec = {
  wires: 16,
  along: 420,
  beads: 1,
  shape: /* glsl */`
    vec3 path(float u, float wire) {
      float s = u * 4.6;
      float scale = exp(-0.72 * s);
      float waist = 0.5 + 0.5 * cos(TAU * (s - 0.12 * uTime) + 0.6);
      float r = scale * (0.22 + 0.46 * waist);
      float turn = TAU * wire / 16.0 + (1.5 + 1.1 * uActive) * s - 0.35 * uTime;
      return vec3(r * cos(turn), -0.84 + 1.5 * scale, r * sin(turn));
    }
    float thick(float u, float wire) {
      return 0.003 + 0.0125 * exp(-2.4 * u);
    }
    vec4 bead(float i) {
      return vec4(0.0, -0.84, 0.0, 0.03);
    }`,
  rest: { yaw: 0, pitch: 0.3 },
  sway: 0.1
}
