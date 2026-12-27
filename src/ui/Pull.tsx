import { useRef } from 'react'
import { Ico } from './bits'

/** The drawer is folded away, at its usual height, or pulled up into a full page of choices. */
export type Tall = 'fold' | 'mid' | 'full'
const STEPS: Tall[] = ['fold', 'mid', 'full']
type Props = { el: React.RefObject<HTMLElement | null>; v: Tall; set: (v: Tall) => void; open: string; fold: string }
/** The little ice handle on the edge of the snow. Tap it, or pull it up and down with a thumb. */
export const Pull = ({ el, v, set, open, fold }: Props) => {
  const g = useRef<{ y: number; h: number; hs: number[]; moved: boolean } | null>(null), just = useRef(false)
  /** The three heights the drawer would have, measured from the drawer itself. */
  const heights = () => { const d = el.current!, m = d.closest('.studio')!, was = m.getAttribute('data-tall')!; d.style.transition = 'none'; const l = STEPS.map(s => { m.setAttribute('data-tall', s); return d.offsetHeight }); m.setAttribute('data-tall', was); void d.offsetHeight; d.style.transition = ''; return l }
  const end = (e: React.PointerEvent) => {
    const s = g.current, d = el.current; g.current = null; if (!s || !d) return; if (!s.moved) return
    just.current = true; setTimeout(() => { just.current = false }, 80); const h = s.h + s.y - e.clientY, best = s.hs.reduce((b, q, i) => (Math.abs(q - h) < Math.abs(s.hs[b] - h) ? i : b), 0)
    d.classList.remove('held'); d.style.height = ''; set(STEPS[best])
  }
  return <button className="pull" data-a="pull" aria-expanded={v !== 'fold'} aria-label={v === 'fold' ? open : fold} title={v === 'fold' ? open : fold}
    onClick={() => { if (!just.current) set(v === 'fold' ? 'mid' : 'fold') }} onKeyDown={e => { const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); set(STEPS[Math.min(2, Math.max(0, STEPS.indexOf(v) + d))]) } }}
    onPointerDown={e => { if (e.button > 0 || !el.current) return; e.currentTarget.setPointerCapture(e.pointerId); g.current = { y: e.clientY, h: el.current.offsetHeight, hs: heights(), moved: false } }}
    onPointerMove={e => { const s = g.current, d = el.current; if (!s || !d) return; const dy = s.y - e.clientY; if (!s.moved && Math.abs(dy) < 7) return; s.moved = true; d.classList.add('held'); d.style.height = Math.min(s.hs[2], Math.max(s.hs[0], s.h + dy)) + 'px' }}
    onPointerUp={end} onPointerCancel={end}><Ico n={v === 'fold' ? 'chup' : 'grab'} /></button>
}
