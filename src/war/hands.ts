import { ARM, RULES } from '../../shared/war'
import type { WarLine } from '../net'
import type { Prefs } from './prefs'
import type { World } from './world'
import { play, unlock } from './sound'

/**
 * Thumbs, keys, mouse and gamepad become one wish: which way to walk, where to point, when to throw, when to slide.
 * Walking and throwing never share a finger: each touch belongs to the side it landed on until it lifts, whatever it slides over.
 */
type Aim = { a: number; far: number } | null
type Fire = { id: number; x: number; y: number; aim: Aim; t: number; /** a key or a mouse button: fires for as long as it is down */ key?: boolean; /** held back until the finger lifts: precious shots, and every shot of somebody who aims by hand */ wait?: boolean; /** drawn aside at least once */ drawn?: boolean; /** already thrown once in this press */ done?: boolean }
export type Rig = { box: () => HTMLElement | null; stick: () => HTMLElement | null; toss: () => HTMLElement | null; slide: () => HTMLElement | null; pow: () => HTMLElement | null; world: () => World | null; prefs: () => Prefs; /** may he move and throw now? */ on: () => boolean; phase: () => string | undefined; swapped: (bare: boolean) => void; escape: () => boolean; menu: () => void }

const DEAD = 6, RIM = 62, KEYS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
const deg = (y: number, x: number) => ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
/** The camera looks down at an angle, so a circle on the ground is an oval on the glass. */
const FLAT = 0.75

export class Hands {
  private keys = new Set<string>(); private joy: { id: number; x: number; y: number; dx: number; dy: number; at: number; v: number } | null = null; private fire: Fire | null = null; private mouse: { x: number; y: number; at: number } | null = null
  private late: { aim: Aim; until: number } | null = null; private lateDash = 0; private seq = 1; private last = { x: 0, y: 0, t: 0, zero: 0, dash: 0 }; private padWas = { fire: false, dash: false, swap: false, pow: false, menu: false }; /** moments of the touches and keys not yet seen on the screen */ private marks: number[] = []; /** from a touch to the first picture that knows of it, in ms */ delays: number[] = []
  constructor(private line: WarLine, private r: Rig) {}
  /** Everything lets go: the page was left, a sheet opened, he is out. */
  drop() { this.keys.clear(); this.joy = null; this.fire = null; this.mouse = null; this.late = null; this.lateDash = 0; this.r.world()?.aim(null); const s = this.r.stick(); s?.classList.remove('on'); s?.style.setProperty('--x', '0px'); s?.style.setProperty('--y', '0px'); const b = this.r.toss(); b?.classList.remove('down'); b?.style.setProperty('--ax', '0px'); b?.style.setProperty('--ay', '0px') }
  private mark(e: { timeStamp: number }) { if (this.marks.length < 8) this.marks.push(e.timeStamp || performance.now()) }
  /** Called right after a picture is drawn. */
  drawn() { if (!this.marks.length) return; const n = performance.now(); for (const m of this.marks) { const d = n - m; if (d >= 0 && d < 1000) this.delays.push(d) } this.marks.length = 0; if (this.delays.length > 120) this.delays.splice(0, this.delays.length - 120) }
  private buzz(ms: number | number[]) { if (this.r.prefs().buzz) try { navigator.vibrate?.(ms) } catch { /* not on this phone */ } }
  private pop(e: HTMLElement | null, k = 0.86) { e?.animate([{ scale: String(k) }, { scale: '1.05', offset: 0.6 }, { scale: '1' }], { duration: 190, easing: 'ease-out' }) }

  // ---------- acts ----------
  /** Throws, or keeps an early press for a moment until the hand is ready. */
  toss(aim: Aim, keep = true): boolean {
    const w = this.r.world(); if (!w || !this.r.on() || this.r.phase() !== 'play') return false
    if (w.stuck) { this.wriggle(); return false }
    if (!w.ready) { if (keep) this.late = { aim, until: performance.now() + 200 }; return false }
    this.late = null; const k = w.arm, far = ARM[k].reach, q = aim ? { a: aim.a, d: aim.far || far } : this.r.prefs().aim === 'auto' ? w.target() : w.ahead(), hand = w.bare
    w.threw(q.a); this.line.toss(q.a, hand ? 1 : 0, q.d); if (!ARM[k].auto) { this.pop(this.r.toss()); this.buzz(k > 1 ? 18 : 8) } return true
  }
  slide() {
    const w = this.r.world(); if (!w || !this.r.on() || this.r.phase() !== 'play') return; if (w.stuck) { this.wriggle(); return }
    const a = w.dash(); if (a === null) { this.lateDash = performance.now() + 180; return } this.lateDash = 0; this.pop(this.r.slide(), 0.8); this.buzz(12); this.send(performance.now(), this.last.x, this.last.y, a)
  }
  /** Opens what the box gave him. */
  power() { const w = this.r.world(); if (!w || !this.r.on() || this.r.phase() !== 'play') return; if (w.stuck) { this.wriggle(); return } this.pop(this.r.pow(), 0.8); this.buzz(14); this.line.power() }
  /** On his tea break: every push shakes a bit of it off. */
  private wriggle() { const w = this.r.world()!; w.dashes++; this.pop(this.r.slide(), 0.7); this.buzz(6); play('bump', 0.4); this.send(performance.now(), this.last.x, this.last.y, 0) }
  swap() { const w = this.r.world(); if (!w || !this.r.on() || !w.swap()) return; this.r.swapped(w.bare); this.fire = null; w.aim(null); play('pick', 0.6) }
  private send(now: number, x: number, y: number, a = 0) { const w = this.r.world()!; const n = ++this.seq; w.sent(n); this.line.steer(n, x, y, w.dashes, a); this.last = { x, y, t: now, zero: x || y ? 0 : this.last.zero + 1, dash: w.dashes } }

  // ---------- one look every frame, before the picture ----------
  tick(now: number) {
    const w = this.r.world(); if (!w) return; let x = 0, y = 0; const pad = this.pad()
    if (this.r.on()) {
      if (this.joy) { const q = this.reach(this.joy, now); x = q.x; y = q.y } for (const c of this.keys) { const d = KEYS[c]; if (d) { x += d[0]; y += d[1] } } if (pad) { x += pad.x; y += pad.y } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l }
      const f = this.fire, auto = ARM[w.arm].auto; let aim: Aim = null
      if (pad?.aim) aim = this.help(pad.aim)
      // the mouse aims all the time; a finger aims only while it is drawn aside
      else if (!pad?.on) aim = f && !f.key ? this.help(f.aim) : this.pointed()
      w.aim(aim ? aim.a : null, aim ? aim.far : 0)
      if (pad) { if (pad.fire && (auto || !w.arm && this.r.prefs().hold || !this.padWas.fire)) this.toss(aim, !this.padWas.fire); if (pad.dash && !this.padWas.dash) this.slide(); if (pad.swap && !this.padWas.swap) this.swap(); if (pad.pow && !this.padWas.pow) this.power(); if (pad.menu && !this.padWas.menu) this.r.menu(); this.padWas = pad } else this.padWas = { fire: false, dash: false, swap: false, pow: false, menu: false }
      if (f && !f.wait && now - f.t > 150 && (auto || (this.r.prefs().hold && !ARM[w.arm].lob && !ARM[w.arm].self && w.arm < 2))) { if (f.key) this.toss(this.pointed(), false); else if (!f.aim || auto) this.toss(this.help(f.aim), false) }
      if (this.late) { if (now > this.late.until) this.late = null; else if (w.ready) this.toss(this.late.aim, false) } if (this.lateDash) { if (now > this.lateDash) this.lateDash = 0; else this.slide() }
    }
    w.steer(x, y); const s = this.last, moved = Math.abs(s.x - x) + Math.abs(s.y - y) > 0.05, still = !x && !y
    if (this.r.on() && ((moved && now - s.t > 33) || (!still && now - s.t > 120) || (still && s.zero < 3 && now - s.t > 60))) this.send(now, x, y)
  }
  /** Thumb to wish: nothing inside the dead zone, then a soft curve; full speed well before the rim. A quick flick counts as full at once. */
  private reach(j: NonNullable<Hands['joy']>, now: number) { const l = Math.hypot(j.dx, j.dy); if (l <= DEAD) return { x: 0, y: 0 }; const full = 42 / this.r.prefs().sens, q = Math.min(1, (l - DEAD) / Math.max(8, full - DEAD)), flick = Math.min(1, Math.max(0, j.v - 0.35) / 0.5) * Math.max(0, 1 - (now - j.at) / 260), k = Math.min(1, Math.max(q ** 0.82, flick)); return { x: (j.dx / l) * Math.max(0.14, k), y: (j.dy / l) * Math.max(0.14, k) } }
  /** In the helping mode an aim that almost touches somebody finds him. */
  private help(aim: Aim): Aim { if (!aim) return null; const w = this.r.world()!; if (this.r.prefs().aim !== 'auto') return aim; const q = w.assist(aim.a); return q ? { a: q.a, far: ARM[w.arm].lob ? (Math.abs(q.d - aim.far) < 170 ? q.d : aim.far) : aim.far } : aim }
  /** Where the mouse points, for as long as it is in use. */
  private pointed(): Aim { const m = this.mouse, w = this.r.world(), p = w?.at(); if (!m || !p || (performance.now() - m.at > 2600 && !this.fire)) return null; const g = w!.ground(m.x, m.y), d = Math.hypot(g.x - p.x, g.y - p.y); return d < 24 ? null : { a: deg(g.y - p.y, g.x - p.x), far: d } }
  private pad() {
    for (const q of navigator.getGamepads?.() ?? []) {
      if (!q?.connected || q.axes.length < 4) continue; const st = (a: number, b: number) => { const m = Math.hypot(a, b); return m < 0.16 ? [0, 0, 0] : [a / m, b / m, Math.min(1, (m - 0.16) / 0.74) ** 1.15] }, [x, y, k] = st(q.axes[0], q.axes[1]), rx = q.axes[2], ry = q.axes[3], m = Math.min(1, Math.hypot(rx, ry)), B = (i: number) => !!q.buttons[i]?.pressed || (q.buttons[i]?.value ?? 0) > 0.4
      const w = this.r.world(), reach = w ? ARM[w.arm].reach : RULES.reach, aim: Aim = m > 0.32 ? { a: deg(ry, rx), far: reach * ((m - 0.32) / 0.68) } : null, fire = B(7) || B(0) || B(5); if (fire) unlock()
      return { x: x * k, y: y * k, aim, fire, dash: B(1) || B(6) || B(4), swap: B(2), pow: B(3), menu: B(9), on: !!aim || fire }
    } return null
  }

  // ---------- the glass ----------
  private seen(e: React.PointerEvent) { const b = this.r.box()!.getBoundingClientRect(); this.mouse = { x: e.clientX - b.left, y: e.clientY - b.top, at: performance.now() } }
  down = (e: React.PointerEvent) => {
    unlock(); if (!this.r.on()) return; this.mark(e.nativeEvent)
    if (e.pointerType === 'mouse') { if (e.button === 2) { this.slide(); return } if (e.button || this.fire) return; this.seen(e); this.fire = { id: -2, x: 0, y: 0, aim: null, t: performance.now(), key: true }; this.toss(this.pointed()); return }
    e.preventDefault(); const b = this.r.box()!.getBoundingClientRect(), p = this.r.prefs(), x = e.clientX - b.left, y = e.clientY - b.top, walkSide = p.hand === 'right' ? x < b.width * 0.56 : x > b.width * 0.44
    // the other half of the glass throws too: a swipe is an aimed throw, a tap finds the nearest
    if (!walkSide || (this.joy && this.joy.id !== e.pointerId)) { if (walkSide || this.fire) return; e.currentTarget.setPointerCapture(e.pointerId); this.press(e, true); return }
    e.currentTarget.setPointerCapture(e.pointerId); const s = this.r.stick()!; let cx = x, cy = y
    if (p.stick === 'fixed') { const q = s.getBoundingClientRect(); cx = q.left + q.width / 2 - b.left; cy = q.top + q.height / 2 - b.top; if (Math.hypot(x - cx, y - cy) > 130) return } else { cx = Math.min(b.width - 66, Math.max(66, x)); cy = Math.min(b.height - 66, Math.max(66, y)); s.style.left = `${cx}px`; s.style.top = `${cy}px`; cx = x; cy = y }
    this.joy = { id: e.pointerId, x: cx + b.left, y: cy + b.top, dx: x - cx, dy: y - cy, at: performance.now(), v: 0 }; s.classList.add('on'); this.knob()
  }
  private knob() { const j = this.joy, s = this.r.stick(); if (!j || !s) return; const l = Math.hypot(j.dx, j.dy), k = Math.min(1, 44 / Math.max(1, l)); s.style.setProperty('--x', `${j.dx * k}px`); s.style.setProperty('--y', `${j.dy * k}px`) }
  move = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') { if (this.r.on()) this.seen(e); return } const j = this.joy; if (!j || j.id !== e.pointerId) { this.pull(e); return } this.mark(e.nativeEvent)
    let dx = e.clientX - j.x, dy = e.clientY - j.y; const l = Math.hypot(dx, dy), now = performance.now(), v = Math.hypot(dx - j.dx, dy - j.dy) / Math.max(4, now - j.at); if (v > 0.35) { j.v = Math.max(v, j.v * 0.6); j.at = now }
    // a thumb that runs past the rim takes the stick along, so turning back answers at once
    if (l > RIM) { if (this.r.prefs().stick === 'float') { j.x += dx * (1 - RIM / l); j.y += dy * (1 - RIM / l) } dx *= RIM / l; dy *= RIM / l } j.dx = dx; j.dy = dy; this.knob()
  }
  up = (e: React.PointerEvent) => { if (this.joy?.id === e.pointerId) { this.joy = null; const s = this.r.stick(); s?.classList.remove('on'); s?.style.setProperty('--x', '0px'); s?.style.setProperty('--y', '0px') } else this.let_(e) }

  // ---------- the throwing thumb ----------
  press = (e: React.PointerEvent, loose = false) => {
    unlock(); e.preventDefault(); e.stopPropagation(); if (this.fire || !this.r.on()) return; this.mark(e.nativeEvent); e.currentTarget.setPointerCapture(e.pointerId); const w = this.r.world(); if (!w) return; const k = w.arm, wait = loose || (k > 1 && !ARM[k].auto && !ARM[k].self) || (this.r.prefs().aim === 'hand' && !ARM[k].auto && !ARM[k].self)
    this.fire = { id: e.pointerId, x: e.clientX, y: e.clientY, aim: null, t: performance.now(), wait }; this.r.toss()?.classList.add('down'); if (!wait) this.fire.done = this.toss(null)
  }
  pull = (e: React.PointerEvent) => {
    const f = this.fire, w = this.r.world(); if (!f || f.id !== e.pointerId || !w) return; this.mark(e.nativeEvent); const dx = e.clientX - f.x, dy = e.clientY - f.y, l = Math.hypot(dx, dy), arm = ARM[w.arm]
    if (l > (f.aim ? 11 : 18)) { f.drawn = true; f.aim = { a: deg(dy / FLAT, dx), far: arm.lob ? arm.min! + (arm.reach - arm.min!) * Math.min(1, Math.max(0, (l - 18) / (88 / this.r.prefs().sens))) : arm.reach } } else f.aim = null
    const q = Math.min(1, 30 / (l || 1)), b = this.r.toss(); b?.style.setProperty('--ax', `${dx * q}px`); b?.style.setProperty('--ay', `${dy * q}px`)
  }
  let_ = (e: React.PointerEvent) => {
    const f = this.fire; if (!f || f.id !== e.pointerId) return; const w = this.r.world(), b = this.r.toss(); this.fire = null; b?.classList.remove('down'); b?.style.setProperty('--ax', '0px'); b?.style.setProperty('--ay', '0px'); if (!w) return; const aim = this.help(f.aim); w.aim(null)
    // taken away by the system (a call, a gesture): nothing is thrown. Drawn back to the middle: he changed his mind.
    if (e.type !== 'pointerup') return; this.mark(e.nativeEvent); if (aim) { if (!ARM[w.arm].auto || f.wait) this.toss(aim) } else if (f.wait && !f.drawn) this.toss(null)
  }

  // ---------- keys ----------
  listen() {
    // a button reached with Tab keeps its own Space and Enter; one that was only clicked does not steal the throw
    const own = () => !!document.activeElement?.matches('button:focus-visible, [role=dialog] button, .podium button, .opts-war *')
    const kd = (e: KeyboardEvent) => {
      if ((e.target instanceof HTMLInputElement && e.target.type !== 'range') || e.ctrlKey || e.metaKey || e.altKey) return; unlock(); if (e.code === 'Escape') { if (this.r.escape()) e.preventDefault(); return } if (own() && !/^(Key|Shift)/.test(e.code)) return; this.mark(e)
      if (KEYS[e.code]) { this.keys.add(e.code); e.preventDefault() }
      if (!e.repeat) { if (e.code === 'KeyQ') this.swap(); if (e.code === 'KeyF' || e.code === 'KeyR') this.power(); if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') this.slide(); if (e.code === 'KeyP') this.r.menu() }
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && !this.fire) { this.fire = { id: -1, x: 0, y: 0, aim: null, t: performance.now(), key: true }; this.toss(this.pointed()) } }
    }
    const ku = (e: KeyboardEvent) => { this.keys.delete(e.code); if (e.code === 'Space' && this.fire?.id === -1) { this.fire = null; e.preventDefault() } }, up = (e: PointerEvent) => { if (e.pointerType === 'mouse' && this.fire?.id === -2) this.fire = null }, off = () => this.drop(), hide = () => { if (document.hidden) this.drop() }, wheel = (e: WheelEvent) => { if (!this.r.on() || (e.target as Element).closest?.('.opts-war, .podium, [role=dialog]')) return; e.preventDefault(); if (Math.abs(e.deltaY) > 20 && e.timeStamp - this.rolled > 260) { this.rolled = e.timeStamp; this.swap() } }
    // no pinch, no double-tap zoom, no page sliding under the thumbs; sheets keep their own scrolling
    const calm = (e: Event) => { if (!(e.target as Element).closest?.('.opts-war, .podium, [role=dialog]')) e.preventDefault() }, box = this.r.box()
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', off); addEventListener('pointerup', up); document.addEventListener('visibilitychange', hide); box?.addEventListener('wheel', wheel, { passive: false }); box?.addEventListener('touchmove', calm, { passive: false }); box?.addEventListener('gesturestart', calm); box?.addEventListener('dblclick', calm)
    return () => { this.drop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', off); removeEventListener('pointerup', up); document.removeEventListener('visibilitychange', hide); box?.removeEventListener('wheel', wheel); box?.removeEventListener('touchmove', calm); box?.removeEventListener('gesturestart', calm); box?.removeEventListener('dblclick', calm) }
  }
  private rolled = 0
}
