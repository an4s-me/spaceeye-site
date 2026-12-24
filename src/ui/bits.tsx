import { memo, useEffect, useRef, type ReactNode } from 'react'
import { defsFor } from '../art/scene'
import { item, defaultDye } from '../art/items'
import { partThumb, man } from '../art/man'
import { tree, topper } from '../art/tree'
import { DYES, type Dye } from '../../shared/ids'
import { DEFAULT_MAN, DEFAULT_TREE, type Man } from '../../shared/scene'

const P: Record<string, string> = {
  add: 'M9.500 11a3.300 3.300 0 1 0 0-.01M3.500 19.500q.5-5 6-5t6 5M18.500 7.500v7M15 11h7', chat: 'M5 19.500l1.200-3.600A8 8 0 1 1 9 18.300zM9 10.500q1 3.500 5 4.500l1-1.300',
  photo: 'M4 7.500h3.500l1.500-2.500h6l1.500 2.500H20v11.500H4zM12 10a3.200 3.200 0 1 0 .01 0',
  home: 'M4 11.5L12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5', undo: 'M8 6L4 10l4 4M4.5 10H14a5 5 0 0 1 0 10h-3', redo: 'M16 6l4 4-4 4M19.5 10H10a5 5 0 0 0 0 10h3', trash: 'M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13M10.5 10.5v6M13.5 10.5v6', copy: 'M8.5 8.5h11v11h-11zM5 15.5v-11h11', flip: 'M12 4v16M9 8l-5 8h5zM15 8l5 8h-5z', up: 'M12 20V5M6 11l6-6 6 6', down: 'M12 4v15M6 13l6 6 6-6',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', rot: 'M19 12a7 7 0 1 1-2.2-5.1M19.5 4v4.5H15', share: 'M12 15V4M8 7.5L12 4l4 3.5M6 11v8.5h12V11', save: 'M12 4v11M7.5 11l4.5 4.5L16.5 11M5 19.5h14', link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.500l4.500 4.500L19 7.500', pen: 'M5 19l1-4L16 5l3 3L9 18z', out: 'M14 5H6v14h8M11 12h9M17 9l3 3-3 3'
}
export const Ico = ({ n }: { n: string }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>

/** Art thumbnails are cached data-URI images, so scrolling a drawer never repaints vector art. */
const cache = new Map<string, string>()
const uri = (key: string, make: () => [string, string]) => {
  let u = cache.get(key)
  if (!u) { const [a, vb] = make(); u = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${defsFor(a)}</defs>${a}</svg>`); if (cache.size > 900) cache.clear(); cache.set(key, u) }
  return u
}
const Img = ({ src, cls = '' }: { src: string; cls?: string }) => <img src={src} alt="" draggable={false} className={'art ' + cls} />
export const ItemArt = memo(({ k, c }: { k: string; c?: string }) => <Img src={uri(`i:${k}:${c ?? ''}`, () => [k === 'duo' ? `<g transform="translate(24 -6) scale(.98)">${item('pinelet')}</g><g transform="translate(-24 14) scale(.86)">${item('minisnow')}</g>` : item(k, 1, c ?? defaultDye(k)), k === 'broom' || k === 'balloon' ? '-110 -112 220 224' : k === 'oud' ? '-86 -110 200 200' : '-74 -78 148 152'])} />)
export const PartArt = memo(({ part, id, m }: { part: string; id: string; m: Man }) => <Img src={uri(`p:${part}:${id}:${m.hatC}:${m.scarfC}:${m.accent}:${part === 'outfit' ? m.outfitC : part === 'arms' ? m.hands : ''}:${part === 'feet' ? m.outfitC : ''}`, () => partThumb(part, id, m))} />)
export const TreeArt = memo(({ part, id, c }: { part: string; id: string; c: string }) => <Img src={uri(`t:${part}:${id}:${c}`, () => {
  const bare = { ...DEFAULT_TREE, lights: 'none', garland: 'none', topper: 'none', garC: c, snow: 1, density: 0 }
  if (part === 'topper') return [topper(id), '-88 -100 176 150']
  if (part === 'stand') return [tree({ ...bare, stand: id, shape: 'slim' }), '-220 -230 440 280']
  if (part === 'shape') return [tree({ ...bare, shape: id, snow: 2 }), '-430 -980 860 1010']
  return [tree({ ...bare, [part]: id, shape: 'plump' }), '-230 -520 460 360']
})} />)
export const ManArt = memo(({ m, vb = '-400 -800 800 830' }: { m: Man; vb?: string }) => <Img src={uri('m:' + JSON.stringify(m) + vb, () => [man({ ...m }), vb])} />)
export const HeadArt = memo(({ m, tall }: { m: Man; tall?: boolean }) => <ManArt m={{ ...DEFAULT_MAN, ...m, a: 0, adj: {}, w: 1, h: 1, outfit: 'none', feet: 'none', body: 'tiny', arms: 'relax', hold: 'none', extra: 'none' }} vb={tall ? "-350 -860 700 700" : "-290 -740 580 580"} />)

export const YARN = (c: string) => DYES[c as Dye]
export const Dyes = ({ v, on, label, name }: { v: string; on: (c: string) => void; label: string; name: (k: string) => string }) => (
  <div className="dyes" role="group" aria-label={label}>
    {(Object.keys(DYES) as Dye[]).map(d => (
      <button key={d} className="dye" aria-pressed={v === d} aria-label={name(d)} title={name(d)} onClick={() => on(d)}>
        <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill={DYES[d]} /><path d="M7 14Q20 6 33 14M5 21Q20 11 35 21M7 28Q20 18 33 28M13 6Q5 20 14 34M27 6Q35 20 26 34" fill="none" stroke="#1B3355" strokeOpacity=".2" strokeWidth="1.7" /><path d="M10 11Q14 7 19 6" stroke="#fff" strokeOpacity=".75" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
      </button>
    ))}
  </div>
)

/** Modal sheet with focus trap, Escape and focus return. */
export const Sheet = ({ children, onClose, label, cls = '' }: { children: ReactNode; onClose?: () => void; label: string; cls?: string }) => {
  const r = useRef<HTMLDivElement>(null), close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const f = () => [...(r.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input,a[href],textarea') ?? [])].filter(e => e.offsetParent !== null)
    r.current?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current?.() }
      if (e.key === 'Tab') { const a = f(); if (!a.length) return; const i = a.indexOf(document.activeElement as HTMLElement); if (e.shiftKey ? i <= 0 : i === a.length - 1) { e.preventDefault(); a[e.shiftKey ? a.length - 1 : 0].focus() } }
    }
    document.addEventListener('keydown', k, true)
    return () => { document.removeEventListener('keydown', k, true); prev?.focus?.() }
  }, [])
  return <div className="veil" onPointerDown={e => { if (e.target === e.currentTarget) onClose?.() }}><div ref={r} className={'sheet ' + cls} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div></div>
}
