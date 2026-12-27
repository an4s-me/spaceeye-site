import { useRef, useState } from 'react'
import { haptic } from './Snow'

type Props = { label: string; v: number; lo: number; hi: number; on: (v: number) => void; /** with the size it was left at */ end: (v: number) => void }
/** Vertical size slider on the edge of the picture, the way story editors do it. Logarithmic, with a notch at 100%. */
export const Sizer = ({ label, v, lo, hi, on, end }: Props) => {
  const r = useRef<HTMLDivElement>(null), [hot, setHot] = useState(false), L = Math.log(hi / lo), t = Math.min(1, Math.max(0, Math.log(v / lo) / L)), last = useRef(v)
  const at = (y: number) => { const b = r.current!.getBoundingClientRect(), q = Math.min(1, Math.max(0, 1 - (y - b.top - 15) / (b.height - 30))); let n = lo * Math.exp(L * q); if (Math.abs(n - 1) < 0.045) { n = 1; if (last.current !== 1) haptic() } n = Math.round(n * 1000) / 1000; last.current = n; on(n) }
  const key = (e: React.KeyboardEvent) => { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1.06 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? 1 / 1.06 : 0; if (!d) return; e.preventDefault(); const n = Math.min(hi, Math.max(lo, v * d)); last.current = n; on(n); end(n) }
  return (
    <div className={'sizer' + (hot ? ' hot' : '')} ref={r} role="slider" tabIndex={0} aria-orientation="vertical" aria-label={label} aria-valuemin={Math.round(lo * 100)} aria-valuemax={Math.round(hi * 100)} aria-valuenow={Math.round(v * 100)} aria-valuetext={Math.round(v * 100) + '%'} onKeyDown={key}
      onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setHot(true); at(e.clientY) }} onPointerMove={e => { if (hot) at(e.clientY) }} onPointerUp={() => { setHot(false); end(last.current) }} onPointerCancel={() => { setHot(false); end(last.current) }}>
      <svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4Q10 -3 18 4L12 97Q10 101 8 97Z" /></svg>
      <i style={{ bottom: `calc(15px + (100% - 30px) * ${t})` }}><b>{Math.round(v * 100)}%</b></i>
    </div>
  )
}
