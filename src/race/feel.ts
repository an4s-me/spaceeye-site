import { B, drive, KART, type Input, type Kart } from '../../shared/race'
import type { Track } from '../../shared/track'
/** What lies between a thumb and the runners. No screen and no clock in here, so the lab can drive with it (tests/lab/kart-lab.ts). */
export const FEEL = { /** share of the way that does nothing */ dead: 0.07, /** over 1: finer round the middle */ curve: 1.5, /** ms */ soft: 14, /** a key's quick part, its end, and its slow part */ tap: 9, mid: 0.6, on: 6, off: 16 }
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
/** -1 to 1 of thumb to -1 to 1 of steering: a small dead middle, fine control round it, all of it at the end. */
export const thumb = (d: number) => Math.sign(d) * Math.max(0, (Math.min(1, Math.abs(d)) - FEEL.dead) / (1 - FEEL.dead)) ** FEEL.curve
/** The runners follow the hand within a few hundredths of a second: soft enough that a trembling thumb is not seen, quick enough that nobody waits. */
export const follow = (s: number, to: number, ms: number) => { const q = to + (s - to) * Math.exp(-ms / FEEL.soft); return Math.abs(q - to) < 0.012 ? to : q }
/** A key is all or nothing. A tap is a small correction; held, it goes on to the full lock; the other way, or let go, it is quick. */
export const keyed = (s: number, want: number, ms: number, sens = 1) => { let t = (ms / 1000) * sens; if (want === 0 || want * s < 0) { const z = Math.abs(s) / FEEL.off; if (t < z) return s - Math.sign(s) * t * FEEL.off; t -= z; s = 0; if (!want) return 0 } let a = Math.abs(s); if (a < FEEL.mid) { const z = (FEEL.mid - a) / FEEL.tap; if (t < z) return want * (a + t * FEEL.tap); a = FEEL.mid; t -= z } return want * Math.min(1, a + t * FEEL.on) }

/** A slide is something one asks for: press, and turn. A thumb that only rests on the button asks for nothing, and turning the other way ends it. */
export class Slide {
  private since = 0; private dir = 0; private out = 0; private was = false
  read(down: boolean, s: number, ms: number) {
    if (!down) { this.was = false; this.dir = 0; this.out = 0; return false }
    if (!this.was) { this.was = true; this.since = 0; this.dir = 0 } else this.since += ms
    if (!this.dir) { if (this.since < 700 && Math.abs(s) > 0.22) { this.dir = Math.sign(s); this.out = 0 } return !!this.dir }
    this.out = s * this.dir < -0.3 ? this.out + ms : 0; if (this.out > 160) { this.dir = 0; this.since = 1e9; return false } return true
  }
  drop() { this.was = false; this.dir = 0; this.out = 0 }
  /** held since before it counted: that is a resting thumb */ rest() { this.was = true; this.since = 1e9; this.dir = 0; this.out = 0 }
}
/** The helper: tries out the next moment with what the hand is doing. If that ends in the wall or over the edge it adds as little steering as is enough, and lets go of the pedal if even that is not. It never drives by itself. */
export class Aid {
  private add = 0; private lift = 0; /** how much it is doing just now, for the tests */ now = 0
  private bad(T: Track, k: Kart, i: Input, t: number, n: number) { const c = { ...k }; for (let j = 0; j < n; j++) { drive(T, c, i, t); const r = T.ribs[c.k], lim = r.w[c.i] + r.edge - KART.r * 0.55; if (c.z < r.h[c.i] - 60) return 1.4 - j / n; /* an open edge is worse than a wall, and is kept away from earlier */ const o = r.open[c.i]; if (o && (o === 2 || o * c.l > 0) && Math.abs(c.l) > r.w[c.i] + r.edge * 0.1) return 1.4 - j / n; if (c.air <= 0 && Math.abs(c.l) > lim - 6) return 1 - j / n } return 0 }
  read(T: Track, k: Kart | undefined, i: Input, t: number, ms: number): Input {
    let add = 0, lift = 0
    if (k && !k.done && k.spin <= 0 && k.back <= 0 && k.air <= 0 && !(i.b & B.brake) && Math.hypot(k.vx, k.vy) > 420 && Math.cos(k.a) * T.ribs[k.k].tx[k.i] + Math.sin(k.a) * T.ribs[k.k].ty[k.i] > 0.2 /* whoever is turned across or back is turning round, and is left to it */) {
      const N = 34, was = this.bad(T, k, i, t, N)
      if (was) { const side = k.l > 0 ? -1 : 1; let best = was, at = 0; for (const a of [0.2, 0.35, 0.5]) for (const d of [side, -side]) { const s = clamp(i.s + a * d, -1, 1), b = this.bad(T, k, { ...i, s }, t, N); if (b < best - 0.02) { best = b; at = s - i.s } if (!b) break } add = at; if (best > 0.25) lift = 1 }
    }
    const q = (ms / 1000) * (add ? 7 : 4); this.add += clamp(add - this.add, -q, q); this.lift = lift ? 140 : Math.max(0, this.lift - ms); this.now = Math.abs(this.add) + (this.lift ? 1 : 0)
    return { ...i, s: Math.round(clamp(i.s + this.add, -1, 1) * 100) / 100, b: this.lift && k && k.boost <= 0 && Math.hypot(k.vx, k.vy) > 700 ? i.b & ~B.gas : i.b }
  }
  drop() { this.add = this.lift = this.now = 0 }
}
