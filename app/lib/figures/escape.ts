// Newtonian explosion: a tight binary spirals outward and meets four other bodies in turn, and all six are thrown apart.
// A schematic, not an integrated orbit. Pointed at, time runs on and everything flies further.
import type { FigureSpec } from './engine'

export const escape: FigureSpec = {
  wires: 6,
  along: 900,
  beads: 6,
  shape: /* glsl */`
    float reach(float s) {
      return 0.05 + 0.8 * pow(s, 1.55);
    }
    vec3 at(float s, float body) {
      float meet = TAU * 1.9 * s;
      if (body < 2.0) {
        vec3 c = reach(s) * vec3(cos(meet), sin(meet), 0.35 * sin(meet * 0.5));
        float turn = TAU * 21.0 * s + body * 0.5 * TAU;
        float apart = 0.028 + 0.035 * s;
        return c + apart * vec3(cos(turn) * cos(meet), cos(turn) * sin(meet), sin(turn));
      }
      float k = body - 2.0;
      float angle = TAU * (0.25 * k + 0.1) + 0.5 * (1.0 - s) * (1.0 - s);
      return reach(s) * 1.06 * vec3(cos(angle), sin(angle), (mod(k, 2.0) - 0.5) * 0.7);
    }
    float now() {
      return 0.84 + 0.02 * sin(0.5 * uTime) + 0.19 * uActive;
    }
    vec3 path(float u, float wire) {
      return at(max(u, 0.0) * now(), wire);
    }
    float thick(float u, float wire) {
      return wire < 2.0 ? 0.0085 : 0.0105;
    }
    vec4 bead(float i) {
      return vec4(at(now(), i), i < 2.0 ? 0.034 : 0.05);
    }`,
  rest: { yaw: 0.25, pitch: -0.62 },
  sway: 0.2
}
