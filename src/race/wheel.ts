import { B, type Input } from '../../shared/race'
import { unlock } from '../war/sound'
import type { Drive } from './prefs'
/** Thumbs, keys and gamepad become one wish: how far to turn, and which of three buttons are down. The left thumb turns, the right one slides; which is which can be swapped. */
export type Rig = { box: () => HTMLElement | null; pad: () => HTMLElement | null; prefs: () => Drive; on: () => boolean; escape: () => boolean; menu: () => void; seen: () => void }
const REACH = 74, L = new Set(['ArrowLeft', 'KeyA']), R = new Set(['ArrowRight', 'KeyD']), G = new Set(['ArrowUp', 'KeyW']), D = new Set(['ArrowDown', 'KeyS']), S = new Set(['Space', 'ShiftLeft', 'ShiftRight']), U = new Set(['KeyE', 'KeyX', 'Enter', 'ControlLeft', 'ControlRight'])
export class Wheel {
  private keys = new Set<string>(); private turn: { id: number; x: number; dx: number } | null = null; private held = new Map<number, 'drift' | 'brake' | 'gas' | 'l' | 'r' | 'back'>(); private s = 0; private u = 0; private h = 0; private was = { use: false, menu: false, help: false }; private pads = false
  constructor(private r: Rig) {}
  drop() { this.keys.clear(); this.turn = null; this.held.clear(); this.s = 0; this.show(0); this.mark() }
  use() { if (!this.r.on()) return; this.u++; this.buzz(14) } help() { if (this.r.on()) this.h++ }
  buzz(ms: number) { if (this.r.prefs().buzz) try { navigator.vibrate?.(ms) } catch { /* not on this phone */ } }
  /** looks over his shoulder */ get back() { return this.keys.has('KeyQ') || this.keys.has('KeyC') || [...this.held.values()].includes('back') }
  private show(x: number) { const p = this.r.pad(); if (!p) return; p.style.setProperty('--x', `${(x * REACH).toFixed(1)}px`); p.classList.toggle('on', !!this.turn) }
  private mark() { const b = this.r.box(); if (!b) return; const h = new Set(this.held.values()); for (const k of ['drift', 'brake', 'gas', 'l', 'r'] as const) b.querySelector(`[data-hold=${k}]`)?.classList.toggle('down', h.has(k)) }
  // ---------- glass ----------
  down(e: React.PointerEvent) {
    unlock(); if (e.pointerType === 'mouse' || !this.r.on()) return; this.r.seen(); const b = this.r.box()!.getBoundingClientRect(), left = e.clientX - b.left < b.width / 2, mine = this.r.prefs().hand === 'right' ? left : !left
    if (mine) { if (this.r.prefs().steer === 'btns' || this.turn) return; this.turn = { id: e.pointerId, x: e.clientX, dx: 0 }; const p = this.r.pad(); if (p) { p.style.left = `${Math.min(b.width - 90, Math.max(90, e.clientX - b.left))}px`; p.style.top = `${Math.min(b.height - 46, Math.max(b.height * 0.4, e.clientY - b.top))}px` } this.show(0) } else { this.held.set(e.pointerId, 'drift'); this.buzz(6); this.mark() }
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* gone already */ }
  }
  move(e: React.PointerEvent) { const t = this.turn; if (!t || t.id !== e.pointerId) return; const k = REACH / this.r.prefs().sens; let dx = e.clientX - t.x; /* the middle follows a thumb that wanders off */ if (Math.abs(dx) > k) { t.x += dx - Math.sign(dx) * k; dx = Math.sign(dx) * k } t.dx = dx / k; this.show(t.dx) }
  up(e: { pointerId: number }) { if (this.turn?.id === e.pointerId) { this.turn = null; this.show(0) } if (this.held.delete(e.pointerId)) this.mark() }
  press(e: React.PointerEvent, k: 'drift' | 'brake' | 'gas' | 'l' | 'r' | 'back') { e.preventDefault(); e.stopPropagation(); unlock(); if (!this.r.on()) return; this.r.seen(); this.held.set(e.pointerId, k); this.buzz(6); this.mark(); try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* gone already */ } }
  // ---------- keys ----------
  listen() {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && (t as HTMLInputElement).type !== 'range' && (t as HTMLInputElement).type !== 'checkbox'
    const kd = (e: KeyboardEvent) => { if (typing(e.target) || e.metaKey || e.altKey) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (this.r.escape()) e.preventDefault(); return } if (!this.r.on()) return; const c = e.code, any = L.has(c) || R.has(c) || G.has(c) || D.has(c) || S.has(c); if (any || U.has(c)) { if (U.has(c) && e.target instanceof HTMLButtonElement) return; e.preventDefault(); unlock(); this.r.seen() } if (e.repeat) return; this.keys.add(c); if (U.has(c)) this.use(); if (c === 'KeyR') this.help() }
    const ku = (e: KeyboardEvent) => { this.keys.delete(e.code) }, off = () => this.drop(), hid = () => document.hidden && this.drop()
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', off); document.addEventListener('visibilitychange', hid)
    return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', off); document.removeEventListener('visibilitychange', hid) }
  }
  private pad() { let l: (Gamepad | null)[] = []; try { l = [...navigator.getGamepads()] } catch { /* not allowed here */ } for (const p of l) if (p?.connected) { const b = (i: number) => !!p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4), x0 = p.axes[0] ?? 0, x = Math.abs(x0) < 0.14 ? 0 : (Math.sign(x0) * (Math.abs(x0) - 0.14)) / 0.86, d = (b(15) ? 1 : 0) - (b(14) ? 1 : 0); const q = { x: d || Math.sign(x) * Math.abs(x) ** 1.35, gas: b(7) || b(0), brake: b(6) || b(1), drift: b(5) || b(2), use: b(4) || b(3), menu: b(9), help: b(8), back: b(10) }; if (q.x || q.gas || q.brake || q.drift || q.use) this.pads = true; return this.pads ? q : null } this.pads = false; return null }
  /** once a frame */
  read(ms: number): Input {
    const p = this.pad(), pr = this.r.prefs(), on = this.r.on(), has = (q: Set<string>) => [...q].some(c => this.keys.has(c)), h = new Set(this.held.values()); if (p) { if (p.menu && !this.was.menu) this.r.menu(); if (on && p.use && !this.was.use) this.use(); if (on && p.help && !this.was.help) this.help(); this.was = p } else this.was = { use: false, menu: false, help: false }
    if (!on) { this.s = 0; return { s: 0, b: 0, u: this.u, h: this.h } }
    // a key is all or nothing, so the runners turn towards it quickly instead of at once
    const want = (has(R) || h.has('r') ? 1 : 0) - (has(L) || h.has('l') ? 1 : 0), k = (ms / 1000) * (want === 0 || want * this.s < 0 ? 11 : 6.5) * pr.sens; this.s += Math.max(-k, Math.min(k, want - this.s)); let s = this.s; if (this.turn) { const d = this.turn.dx; s = Math.sign(d) * Math.min(1, Math.max(0, Math.abs(d) - 0.05) / 0.95) ** 1.12 } else if (p && p.x) s = p.x
    const brake = has(D) || h.has('brake') || !!p?.brake, gas = !brake && (pr.gas || has(G) || h.has('gas') || !!p?.gas), drift = has(S) || h.has('drift') || !!p?.drift
    return { s: Math.round(s * 100) / 100, b: (gas ? B.gas : 0) | (brake ? B.brake : 0) | (drift ? B.drift : 0), u: this.u, h: this.h }
  }
}
