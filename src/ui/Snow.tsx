import { useEffect, useRef } from 'react'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Tiny tick on phones that support it; silent everywhere else. */
export const haptic = (ms = 8) => { if (!calm()) try { navigator.vibrate?.(ms) } catch { /* unsupported */ } }
type Puff = { x: number; y: number }
const bus = new EventTarget()
/** Puff of snow at page coordinates. */
export const puff = (x: number, y: number, n = 12) => { haptic(); bus.dispatchEvent(new CustomEvent('puff', { detail: { x, y, n } })) }

/**
 * Falling snow that settles on the edge below it (the drawer), like snow piling on a window ledge.
 * `ledge` is how many CSS px of the canvas hang over the drawer.
 */
export const Snow = ({ amount, ledge = 0, side = false }: { amount: 'none' | 'light' | 'heavy'; ledge?: number; side?: boolean }) => {
  const ref = useRef<HTMLCanvasElement>(null), amt = useRef(amount)
  amt.current = amount
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext('2d')!, still = calm()
    let w = 0, h = 0, raf = 0, prev = 0, slow = 0, cap = 1
    const COL = 7; let pile: number[] = []
    const fl: { x: number; y: number; r: number; v: number; p: number }[] = [], bits: { x: number; y: number; vx: number; vy: number; r: number; l: number }[] = []
    const size = () => {
      const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1)
      if (!b.width) return
      w = b.width; h = b.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0)
      const n = Math.ceil(w / COL) + 2
      pile = Array.from({ length: n }, (_, i) => pile[i] ?? 7 + Math.sin(i * 0.31) * 2.6 + Math.sin(i * 0.093 + 1) * 4)
    }
    const flake = (y = -8) => ({ x: Math.random() * w, y, r: 1.3 + Math.random() ** 2 * 3.6, v: 22 + Math.random() * 34, p: Math.random() * 7 })
    const draw = () => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = '#fff'; c.globalAlpha = 0.88; c.beginPath()
      for (const f of fl) { c.moveTo(f.x + f.r, f.y); c.arc(f.x, f.y, f.r, 0, 7) }
      for (const b of bits) { c.moveTo(b.x + b.r, b.y); c.arc(b.x, b.y, b.r * Math.min(1, b.l * 2.4), 0, 7) }
      c.fill(); c.globalAlpha = 1
      if (ledge) {
        const base = h - ledge, path = (o: number) => { c.beginPath(); c.moveTo(-10, h + 4); c.lineTo(-10, base - pile[0] + o); for (let i = 0; i < pile.length - 1; i++) { const x = i * COL, y = base - pile[i] + o, y2 = base - pile[i + 1] + o; c.quadraticCurveTo(x, y, x + COL / 2, (y + y2) / 2) } c.lineTo(w + 10, h + 4); c.closePath() }
        c.fillStyle = 'rgba(39,84,118,.16)'; path(-3); c.fill(); c.fillStyle = '#fff'; path(0); c.fill(); c.fillStyle = '#F1F8FB'; path(6); c.fill()
      }
    }
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) { prev = t; return }
      const dt = Math.min(0.05, (t - prev) / 1000 || 0.016); prev = t
      // Weak phones get fewer flakes, never less art
      slow = slow * 0.95 + (dt > 0.03 ? 1 : 0) * 0.05; if (slow > 0.6 && cap > 0.35) cap -= 0.01
      const want = Math.round((amt.current === 'none' ? 0 : amt.current === 'heavy' ? 95 : 42) * Math.min(1.5, w / 430) * cap)
      if (fl.length < want && Math.random() < 0.5) fl.push(flake())
      const base = h - ledge
      for (let i = fl.length - 1; i >= 0; i--) {
        const f = fl[i]; f.y += f.v * dt; f.x += Math.sin(t / 900 + f.p) * 13 * dt
        const k = Math.max(0, Math.min(pile.length - 1, Math.round(f.x / COL)))
        if (ledge ? f.y > base - pile[k] : f.y > h + 8) {
          if (ledge && pile[k] < 19) for (let q = -2; q <= 2; q++) if (pile[k + q] !== undefined) pile[k + q] += (0.34 - Math.abs(q) * 0.1) * f.r * 0.5
          if (fl.length > want) fl.splice(i, 1); else fl[i] = flake()
        }
      }
      for (let i = 1; i < pile.length - 1; i++) { pile[i] += (pile[i - 1] + pile[i + 1] - 2 * pile[i]) * 0.012; if (pile[i] > 15) pile[i] -= 0.02 }
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt * 1.5; if (b.l <= 0) bits.splice(i, 1) }
      draw()
    }
    const onPuff = (e: Event) => {
      if (still) return
      const { x, y, n } = (e as CustomEvent<Puff & { n: number }>).detail, b = cv.getBoundingClientRect(), px = x - b.left, py = y - b.top
      for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + Math.random() * 0.8), v = 60 + Math.random() * 150; bits.push({ x: px + (Math.random() - 0.5) * 24, y: Math.min(py, h - ledge), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.6 + Math.random() * 3.6, l: 0.5 + Math.random() * 0.5 }) }
      if (ledge) { const k = Math.round(px / COL); for (let q = -5; q <= 5; q++) if (pile[k + q] !== undefined) pile[k + q] = Math.max(2, pile[k + q] - (6 - Math.abs(q)) * 0.9) }
    }
    size()
    const ro = new ResizeObserver(() => { size(); if (still) draw() }); ro.observe(cv)
    if (still) draw(); else { for (let i = 0; i < 26 && amt.current !== 'none'; i++) fl.push(flake(Math.random() * h)); raf = requestAnimationFrame(tick) }
    bus.addEventListener('puff', onPuff)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); bus.removeEventListener('puff', onPuff) }
  }, [ledge, side])
  return <canvas ref={ref} className="snow" aria-hidden="true" style={{ height: ledge ? `calc(100% + ${ledge}px)` : '100%' }} />
}
