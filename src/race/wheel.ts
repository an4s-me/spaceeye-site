import { B, type Input } from '../../shared/race'
import { unlock } from '../war/sound'
import { follow, keyed, Slide, thumb } from './feel'
import type { Drive } from './prefs'
/** Thumbs, keys and gamepad become one wish: how far to turn, and which of three buttons are down. The left thumb turns, the right one slides, brakes and uses the gift; which is which can be swapped.
 *  What is held is always known, also before the light and while a sheet is open: only whether it counts changes. */
export type Rig = { box: () => HTMLElement | null; pad: () => HTMLElement | null; prefs: () => Drive; on: () => boolean; /** the light is about to turn green: what is pressed now is meant for then */ soon: () => boolean; escape: () => boolean; menu: () => void; seen: () => void }
/** so many pixels of thumb are the full lock */
const REACH = 58, L = new Set(['ArrowLeft', 'KeyA']), R = new Set(['ArrowRight', 'KeyD']), G = new Set(['ArrowUp', 'KeyW']), D = new Set(['ArrowDown', 'KeyS']), S = new Set(['Space', 'ShiftLeft', 'ShiftRight']), U = new Set(['KeyE', 'KeyX', 'Enter', 'ControlLeft', 'ControlRight'])
export class Wheel {
  private keys = new Set<string>(); private turn: { id: number; x: number; dx: number } | null = null; private held = new Map<number, 'drift' | 'brake' | 'gas' | 'l' | 'r' | 'back'>(); private s = 0; private u = 0; private h = 0; private was = { use: false, menu: false, help: false }; private pads = false; private slide = new Slide()
  constructor(private r: Rig) {}
  drop() { this.keys.clear(); this.turn = null; this.held.clear(); this.s = 0; this.slide.drop(); this.show(0); this.mark() }
  use() { if (!this.r.on()) return; this.u++; this.buzz(14) } help() { if (this.r.on()) this.h++ }
  buzz(ms: number) { if (this.r.prefs().buzz) try { navigator.vibrate?.(ms) } catch { /* not on this phone */ } }
  /** looks over his shoulder */ get back() { return this.keys.has('KeyQ') || this.keys.has('KeyC') || [...this.held.values()].includes('back') }
  private show(x: number) { const p = this.r.pad(); if (!p) return; p.style.setProperty('--x', `${(x * REACH).toFixed(1)}px`); p.classList.toggle('on', !!this.turn) }
  private mark() { const b = this.r.box(); if (!b) return; const h = new Set(this.held.values()); for (const k of ['drift', 'brake', 'gas', 'l', 'r'] as const) b.querySelector(`[data-hold=${k}]`)?.classList.toggle('down', h.has(k)) }
  // ---------- glass ----------
  down(e: React.PointerEvent) {
    unlock(); if (e.pointerType === 'mouse') return; if (this.r.on()) this.r.seen(); const b = this.r.box()!.getBoundingClientRect(), left = e.clientX - b.left < b.width / 2, mine = this.r.prefs().hand === 'right' ? left : !left
    if (mine) { if (this.r.prefs().steer === 'btns' || this.turn) return; this.turn = { id: e.pointerId, x: e.clientX, dx: 0 }; const p = this.r.pad(); if (p) { p.style.left = `${Math.min(b.width - 90, Math.max(90, e.clientX - b.left))}px`; p.style.top = `${Math.min(b.height - 46, Math.max(b.height * 0.4, e.clientY - b.top))}px` } this.show(0) } else { /* beside the button counts as the button; the rest of that half is a place to rest a thumb */ const q = this.r.box()!.querySelector('[data-hold=drift]')?.getBoundingClientRect(); if (!q || e.clientX < q.left - 34 || e.clientX > q.right + 40 || e.clientY < q.top - 26 || e.clientY > q.bottom + 60) return; this.held.set(e.pointerId, 'drift'); this.buzz(6); this.mark() }
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* gone already */ }
  }
  move(e: React.PointerEvent) { const t = this.turn; if (!t || t.id !== e.pointerId) return; const k = REACH / this.r.prefs().sens; let dx = e.clientX - t.x; /* the middle follows a thumb that wanders off */ if (Math.abs(dx) > k) { t.x += dx - Math.sign(dx) * k; dx = Math.sign(dx) * k } t.dx = dx / k; this.show(t.dx) }
  up(e: { pointerId: number }) { if (this.turn?.id === e.pointerId) { this.turn = null; this.show(0) } if (this.held.delete(e.pointerId)) this.mark() }
  press(e: React.PointerEvent, k: 'drift' | 'brake' | 'gas' | 'l' | 'r' | 'back') { e.preventDefault(); e.stopPropagation(); unlock(); if (this.r.on()) this.r.seen(); this.held.set(e.pointerId, k); this.buzz(6); this.mark(); try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* gone already */ } }
  // ---------- keys ----------
  listen() {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && (t as HTMLInputElement).type !== 'range' && (t as HTMLInputElement).type !== 'checkbox'
    const kd = (e: KeyboardEvent) => { if (typing(e.target) || e.metaKey || e.altKey) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (this.r.escape()) e.preventDefault(); return } const live = this.r.on(), c = e.code, any = L.has(c) || R.has(c) || G.has(c) || D.has(c) || S.has(c); if (!live && !this.r.soon()) return; if (any || U.has(c)) { if (U.has(c) && e.target instanceof HTMLButtonElement) return; e.preventDefault(); unlock(); if (live) this.r.seen() } /* a key held since before the light, or since before a sheet was opened, says so by repeating */ this.keys.add(c); if (e.repeat || !live) return; if (U.has(c)) this.use(); if (c === 'KeyR') this.help() }
    const ku = (e: KeyboardEvent) => { this.keys.delete(e.code) }, off = () => this.drop(), hid = () => document.hidden && this.drop(), end = (e: PointerEvent) => this.up(e), box = this.r.box(), still = (e: TouchEvent) => { /* no swiping back, zooming or looking glass under the thumbs; buttons of the menu stay buttons */ if (e.cancelable && e.target instanceof Element && e.target.closest('.glass, .hold, .item')) e.preventDefault() }, pinch = (e: Event) => e.preventDefault()
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', off); document.addEventListener('visibilitychange', hid); addEventListener('pagehide', off); /* a finger that ends anywhere has ended */ addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true); screen.orientation?.addEventListener?.('change', off); for (const k of ['touchstart', 'touchmove'] as const) box?.addEventListener(k, still, { passive: false }); box?.addEventListener('gesturestart', pinch)
    return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', off); document.removeEventListener('visibilitychange', hid); removeEventListener('pagehide', off); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); screen.orientation?.removeEventListener?.('change', off); for (const k of ['touchstart', 'touchmove'] as const) box?.removeEventListener(k, still); box?.removeEventListener('gesturestart', pinch) }
  }
  private pad() { let l: (Gamepad | null)[] = []; try { l = [...navigator.getGamepads()] } catch { /* not allowed here */ } for (const p of l) if (p?.connected) { const b = (i: number) => !!p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4), x0 = p.axes[0] ?? 0, x = Math.abs(x0) < 0.14 ? 0 : (Math.sign(x0) * (Math.abs(x0) - 0.14)) / 0.86, d = (b(15) ? 1 : 0) - (b(14) ? 1 : 0); const q = { x: d || Math.sign(x) * Math.abs(x) ** 1.35, gas: b(7) || b(0), brake: b(6) || b(1), drift: b(5) || b(2), use: b(4) || b(3), menu: b(9), help: b(8), back: b(10) }; if (q.x || q.gas || q.brake || q.drift || q.use) this.pads = true; return this.pads ? q : null } this.pads = false; return null }
  /** once a frame */
  read(ms: number): Input {
    const p = this.pad(), pr = this.r.prefs(), on = this.r.on(), has = (q: Set<string>) => [...q].some(c => this.keys.has(c)), h = new Set(this.held.values()); if (p) { if (p.menu && !this.was.menu) this.r.menu(); if (on && p.use && !this.was.use) this.use(); if (on && p.help && !this.was.help) this.help(); this.was = p } else this.was = { use: false, menu: false, help: false }
    if (!on) { this.s = 0; if (has(S) || h.has('drift') || p?.drift) this.slide.rest(); else this.slide.drop(); return { s: 0, b: 0, u: this.u, h: this.h } }
    const want = (has(R) || h.has('r') ? 1 : 0) - (has(L) || h.has('l') ? 1 : 0); if (this.turn) this.s = follow(this.s, thumb(this.turn.dx), ms); else if (p && p.x) this.s = follow(this.s, p.x, ms); else this.s = keyed(this.s, want, ms, pr.sens); const s = this.s
    const brake = has(D) || h.has('brake') || !!p?.brake, gas = !brake && (pr.gas || has(G) || h.has('gas') || !!p?.gas), drift = this.slide.read(has(S) || h.has('drift') || !!p?.drift, s, ms)
    return { s: Math.round(s * 100) / 100, b: (gas ? B.gas : 0) | (brake ? B.brake : 0) | (drift ? B.drift : 0), u: this.u, h: this.h }
  }
}
