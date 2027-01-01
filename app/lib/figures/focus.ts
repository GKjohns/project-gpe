// Failure of cosmic censorship: rings of gravitational waves close in on a point of unbounded curvature, and no horizon
// covers it, so light lines run from the point all the way out. A schematic. Pointed at, the waves grow.
import type { FigureSpec } from './engine'

export const focus: FigureSpec = {
  wires: 34,
  along: 200,
  beads: 1,
  shape: /* glsl */`
    vec3 sheet(float r, float angle) {
      float wave = (0.035 + 0.06 * uActive) * smoothstep(0.1, 0.7, r) * sin(15.0 * r + 1.4 * uTime) * cos(2.0 * angle);
      float drop = 1.3 * exp(-3.6 * r) * (1.0 - 0.5 * r);
      return vec3(r * cos(angle), 0.42 - drop + wave, r * sin(angle));
    }
    float ring(float wire) {
      return fract((wire - 12.0) / 22.0 + 0.018 * uTime);
    }
    vec3 path(float u, float wire) {
      if (wire < 12.0) {
        return sheet(0.96 * u * u, TAU * wire / 12.0);
      }
      return sheet(0.96 * exp(-3.4 * ring(wire)), TAU * u);
    }
    float thick(float u, float wire) {
      if (wire < 12.0) {
        return 0.0025 + 0.0055 * u;
      }
      // A ring grows in at the rim and thins away toward the point.
      float p = ring(wire);
      return 0.0115 * smoothstep(0.0, 0.06, p) * (1.0 - 0.8 * p) * smoothstep(1.0, 0.94, p);
    }
    vec4 bead(float i) {
      return vec4(0.0, 0.42 - 1.3, 0.0, 0.032);
    }`,
  rest: { yaw: 0.2, pitch: 0.46 },
  sway: 0.16
}
