import { useEffect, useRef, useState } from 'react'
import { reach, wrapDeg } from '../art/spin'
import { calm, haptic } from './Snow'

export type SpinApi = { drag: (dx: number, phase: 'start' | 'move' | 'end') => void; to: (a: number) => void }
type Props = { a: number; on: (a: number, done: boolean) => void; label: string; left: string; right: string; hint?: string; api?: React.MutableRefObject<SpinApi | null> }
const CLICKS = [0, 90, 180, -90]
let known = false
/** The turntable under the subject: a ridged wheel you push with a thumb. It coasts, then settles on a side if one is close. */
export const Spin = ({ a, on, label, left, right, hint, api }: Props) => {
  const st = useRef({ a, v: 0, t: 0, raf: 0, x: 0, held: false }), On = useRef(on), [hot, setHot] = useState(false), [seen, tellSeen] = useState(known), setSeen = (v: boolean) => { known = v; tellSeen(v) }
  On.current = on; if (!st.current.held && !st.current.raf) st.current.a = a
  const s = st.current, stop = () => { cancelAnimationFrame(s.raf); s.raf = 0 }
  // taken away in mid-turn (another drawer, the other figure): he stays exactly as he looks now, and that is what is kept
  useEffect(() => () => { if (s.raf || s.held) { stop(); s.held = false; On.current(Math.round(s.a * 10) / 10, true) } }, [])
  const set = (n: number, done = false) => { const o = s.a; s.a = wrapDeg(n); if (CLICKS.some(c => Math.abs(wrapDeg(s.a - c)) < 2 && Math.abs(wrapDeg(o - c)) >= 2)) haptic(); On.current(Math.round(s.a * 10) / 10, done) }
  const glide = (to: number) => {
    stop(); const from = s.a, d = wrapDeg(to - from), T = performance.now(), ms = Math.min(620, 260 + Math.abs(d) * 2.4)
    if (calm() || Math.abs(d) < 0.5) return set(to, true)
    const f = (t: number) => { const q = Math.min(1, (t - T) / ms), e = 1 - (1 - q) ** 3; if (q < 1) { set(from + d * e); s.raf = requestAnimationFrame(f) } else { s.raf = 0; set(to, true) } }
    s.raf = requestAnimationFrame(f)
  }
  const settle = () => { const near = CLICKS.find(c => Math.abs(wrapDeg(s.a - c)) < 9); if (near !== undefined) glide(near); else set(s.a, true) }
  const drag: SpinApi['drag'] = (dx, phase) => {
    const t = performance.now()
    if (phase === 'start') { stop(); s.held = true; s.v = 0; s.t = t; setHot(true); setSeen(true); return }
    if (phase === 'move') { const dt = Math.max(1, t - s.t); s.v = s.v * 0.6 + (dx / dt) * 0.4; s.t = t; return set(s.a + dx * 0.62) }
    s.held = false; setHot(false); let v = t - s.t > 90 || calm() ? 0 : Math.max(-1.1, Math.min(1.1, s.v)) * 0.62, last = t
    if (Math.abs(v) < 0.06) return settle()
    const f = (n: number) => { const dt = Math.min(40, n - last); last = n; set(s.a + v * dt); v *= Math.exp(-dt / 260); if (Math.abs(v) > 0.03) s.raf = requestAnimationFrame(f); else { s.raf = 0; settle() } }
    s.raf = requestAnimationFrame(f)
  }
  if (api) api.current = { drag, to: glide }
  const step = (d: number) => { setSeen(true); glide(Math.round((s.a + d) / 45) * 45) }
  const key = (e: React.KeyboardEvent) => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 15 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -15 : 0; if (e.key === 'Home') { e.preventDefault(); return glide(0) } if (!d) return; e.preventDefault(); stop(); set(s.a + d, true) }
  const ticks = Array.from({ length: 24 }, (_, i) => wrapDeg(i * 15 + a)).map((f, i) => ({ f, i })).filter(t => Math.abs(t.f) < 86)
  return (
    <div className={'spin' + (hot ? ' hot' : '') + (hint && !seen && a === 0 ? ' tease' : '')}>
      <button className="sb" aria-label={left} title={left} onClick={() => step(-45)}><svg viewBox="0 0 24 24" className="ico" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500" /></svg></button>
      <div className="wheel" role="slider" tabIndex={0} aria-label={label} aria-valuemin={-180} aria-valuemax={180} aria-valuenow={Math.round(a)} aria-valuetext={`${Math.round(a)}°`} onKeyDown={key}
        onPointerDown={e => { if (e.button > 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); s.x = e.clientX; drag(0, 'start') }} onPointerMove={e => { if (!s.held) return; const d = e.clientX - s.x; s.x = e.clientX; if (d) drag(d, 'move') }} onPointerUp={() => s.held && drag(0, 'end')} onPointerCancel={() => s.held && drag(0, 'end')} onDoubleClick={() => glide(0)}>
        <svg viewBox="-70 -22 140 44" aria-hidden="true">
          <path className="rim" d="M-66 -9Q0 -27 66 -9V7Q0 27 -66 7Z" />
          {ticks.map(({ f, i }) => { const x = 63 * reach(f), c = Math.cos((f * Math.PI) / 180), y = 9 * c, big = i % 6 === 0; return i === 0 ? <path key={i} className="front" d="M0 -7l2.200 4.700 5.100.6-3.800 3.500 1 5.100L0 4.300-4.500 6.900l1-5.100-3.800-3.500 5.100-.6Z" transform={`translate(${x} ${y}) scale(${Math.max(0.15, c)} 1)`} /> : <path key={i} d={`M${x} ${y - (big ? 8 : 5)}v${big ? 15 : 9}`} strokeWidth={(big ? 3.4 : 2) * Math.max(0.35, c)} opacity={0.35 + 0.55 * c} /> })}
        </svg>
      </div>
      <button className="sb" aria-label={right} title={right} onClick={() => step(45)}><svg viewBox="0 0 24 24" className="ico" aria-hidden="true"><path d="M9.500 5.500L16 12l-6.500 6.500" /></svg></button>
      {hint && !seen ? <b className="tip" aria-hidden="true">{hint}</b> : null}
    </div>
  )
}
