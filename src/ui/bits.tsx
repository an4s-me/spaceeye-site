import { memo, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { defsFor } from '../art/scene'
import { item, defaultDye } from '../art/items'
import { tree, topper } from '../art/tree'
import { DYES, type Dye } from '../../shared/ids'
import { headView, partView, Shot } from './pics3'
import { DEFAULT_MAN, DEFAULT_TREE, type Man } from '../../shared/scene'

const WIDE = '(min-width: 900px) and (min-height: 500px)'
/** A screen with a whole side panel to spare. */
export const useWide = () => useSyncExternalStore(f => { const q = matchMedia(WIDE); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }, () => matchMedia(WIDE).matches)
const P: Record<string, string> = {
  drift: 'M5 18.500c1.500-7 5.500-10.500 13-11M14.500 3.500l4 4-4 4M4 13.500l2.500-3.500M9.500 20l3.500-4.500M15.500 18.500l2-3', brake: 'M12 4.500v11M7 11l5 5 5-5M6 20h12', gas: 'M12 19.500v-11M7 13l5-5 5 5M6 4h12', flag: 'M6 21V4M6 4.500h12.500l-3 4 3 4H6M10 4.500v8M14 4.500v8M6 8.500h11', clock: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4.500l3 1.800M9.500 2.500h5', back2: 'M20 12a8 8 0 1 1-2.500-5.800M20 3.500v4.500h-4.500', robot: 'M6 9h12v9H6zM12 9V5.500M12 5.500a1 1 0 1 0 0-2 1 1 0 0 0 0 2M9.500 13v.8M14.500 13v.8M3.500 12v4M20.500 12v4M10 21l.5-3M14 21l-.5-3',
  r0: 'M4.500 9.500h15v10h-15zM4.500 9.500l1.500-4h12l1.500 4M12 5.500v14M12 5.500q-4.500-4-4.500 0M12 5.500q4.500-4 4.500 0', r1: 'M13.500 3.500L6 13.500h5l-1.500 7L18 10h-5.500zM2.500 7h4M2 11h2.500M2.500 17h3', r2: 'M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17M7.500 10.500q1-3 4-3.500M8.500 15.500l2.300 2.200 5-5.200', r3: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M8.500 9q1.500-2 3.500-2M15.500 14.500v.1M12.500 17v.1M9 14v.1', r4: 'M5 19.500V11a7 7 0 0 1 11.500-5.300M19 10.500v9l-2.400-2-2.300 2-2.300-2-2.300 2-2.300-2M9.500 11v.1M14 11v.1M4 3.500l16.500 17',
  p0: 'M4.500 9.500h15v10h-15zM4.500 9.500l1.500-4h12l1.500 4M12 5.500v14M12 5.500q-4.500-4-4.500 0M12 5.500q4.500-4 4.500 0', p1: 'M5 19.500V11a7 7 0 0 1 11.500-5.300M19 10.500v9l-2.400-2-2.300 2-2.300-2-2.300 2-2.300-2M9.500 11v.1M14 11v.1M4 3.500l16.500 17', p2: 'M3 15.500q4.500-3 9 0t9 0l-2.500 4q-3.500 2-6.500 0t-6.500 0zM12 12V4M8.500 7.500L12 4l3.500 3.500', p3: 'M7.500 4.500L11 9.500 7.500 19.500 4 9.500zM16.500 4.500L20 9.500l-3.500 10L13 9.500zM4 9.500h7M13 9.500h7', p4: 'M13.500 3.500L6 13.500h5l-1.500 7L18 10h-5.500zM2.500 7h4M2 11h2.500M2.500 17h3', p5: 'M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17M7.500 10.500q1-3 4-3.500M8.500 15.500l2.300 2.200 5-5.200', p6: 'M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9M12 6.500l-2.500-2M12 6.500l2.500-2M12 17.500l-2.500 2M12 17.500l2.500 2',
  ask: 'M9 9.200a3.100 3.100 0 1 1 4.600 2.700q-1.600.9-1.600 2.600M12 17.800v.2', slide: 'M12.500 5.500l6.500 6.500-6.500 6.500M5.500 5.500L12 12l-6.500 6.500', dice: 'M5 5h14v14H5zM9 9v.1M15 15v.1M12 12v.1M15 9v.1M9 15v.1', swap: 'M4 9h13l-3.500-3.500M20 15H7l3.500 3.500',
  grab: 'M4 9.500h16M4 14.500h16', play: 'M8 5.500v13l11-6.500z',
  add: 'M9.500 11a3.300 3.300 0 1 0 0-.01M3.500 19.500q.5-5 6-5t6 5M18.500 7.500v7M15 11h7', chat: 'M5 19.500l1.200-3.600A8 8 0 1 1 9 18.300zM9 10.500q1 3.500 5 4.500l1-1.300',
  zoom: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6', chleft: 'M15 6l-6 6 6 6', chright: 'M9 6l6 6-6 6', chup: 'M6 15l6-6 6 6', chdown: 'M6 9l6 6 6-6', crowd: 'M8 6a3 3 0 1 0 .01 0M16.500 7a2.500 2.500 0 1 0 .01 0M2.500 19q.5-6 5.500-6t5.500 6M15 13.500q5.500-1 6.500 5', camera: 'M4 7.500h3.500l1.500-2.500h6l1.500 2.500H20V19H4zM12 9.500a3.500 3.500 0 1 0 .01 0', crown: 'M4 18h16M4 8l4 4 4-6 4 6 4-4-1.500 7h-13z', gear: 'M12 8.500a3.500 3.500 0 1 0 .01 0M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100',
  sound: 'M4 9.500v5h4l5 4v-13l-5 4zM16 9q2 3 0 6M18.500 6.500q4 5.500 0 11', mute: 'M4 9.500v5h4l5 4v-13l-5 4zM16.500 9.500l5 5M21.500 9.500l-5 5', map: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14', snowball: 'M12 4a8 8 0 1 0 .01 0M9 9.500l.01 0M14.500 11l.01 0M10 14.500l.01 0',
  scissors: 'M7 4.500a2.500 2.500 0 1 0 .01 0M7 14.500a2.500 2.500 0 1 0 .01 0M9 8.500L20 17M9 15.500L20 7', eraser: 'M4 15l9-10 7 6-8 9H8zM9 9.500l7 6M8 20h12', brushy: 'M20 4L10 14M10 14q-4-1-5 3-1 3-2 3 6 1 8-2 1-2-1-4z', wand: 'M4 20L14 10M17 3v4M15 5h4M20 10v3M18.500 11.500h3M10 4v2M9 5h2',
  eye: 'M3 12q9-10 18 0q-9 10-18 0zM12 9a3 3 0 1 0 .01 0', eyeoff: 'M3 12q9-10 18 0q-9 10-18 0zM5 19.500l14-15', layers: 'M12 4l9 4.500-9 4.500-9-4.500zM4 12.500l8 4 8-4M4 16.500l8 4 8-4', top: 'M5 4.500h14M12 20V8M6.500 13.500l5.500-5.500 5.500 5.500', bottom: 'M5 19.500h14M12 4v12M6.500 10.500l5.500 5.500 5.500-5.500', back: 'M9 9h11v11H9zM4 15V4h11', whole: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', magnet: 'M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4',
  photo: 'M4 7.500h3.500l1.500-2.500h6l1.500 2.500H20v11.500H4zM12 10a3.200 3.200 0 1 0 .01 0',
  home: 'M4 11.5L12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5', undo: 'M8 6L4 10l4 4M4.5 10H14a5 5 0 0 1 0 10h-3', redo: 'M16 6l4 4-4 4M19.5 10H10a5 5 0 0 0 0 10h3', trash: 'M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13M10.5 10.5v6M13.5 10.5v6', copy: 'M8.5 8.5h11v11h-11zM5 15.5v-11h11', flip: 'M12 4v16M9 8l-5 8h5zM15 8l5 8h-5z', up: 'M12 20V5M6 11l6-6 6 6', down: 'M12 4v15M6 13l6 6 6-6',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', rot: 'M19 12a7 7 0 1 1-2.2-5.1M19.5 4v4.5H15', share: 'M12 15V4M8 7.5L12 4l4 3.5M6 11v8.5h12V11', save: 'M12 4v11M7.5 11l4.5 4.5L16.5 11M5 19.5h14', link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.500l4.500 4.500L19 7.500', pen: 'M5 19l1-4L16 5l3 3L9 18z', out: 'M14 5H6v14h8M11 12h9M17 9l3 3-3 3'
}
export const Ico = ({ n }: { n: string }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>

/** The sections of the decorating bar: a soft fill under one pine line, so they stay clear at thumb size. */
const G: Record<string, ReactNode> = {
  mood: <><path fill="#F6CA70" d="M20.500 3.500l2.500 5.300 5.800.7-4.300 4 1.200 5.800-5.200-2.900-5.200 2.900 1.200-5.800-4.300-4 5.800-.7Z" /><path d="M13.500 18.500L4.500 27.500M8 7.500v4M6 9.500h4M25.500 23v4M23.500 25h4" /></>,
  form: <><circle fill="#DCEDF5" cx="16" cy="21" r="8.300" /><circle fill="#fff" cx="16" cy="9.300" r="5.800" /><path d="M7.700 19L3.500 15.500M24.300 19l4.200-3.500M16 18.200v.1M16 22.700v.1" /></>,
  face: <><circle fill="#fff" cx="16" cy="16" r="12.200" /><path fill="#F07F2E" stroke="#B4541A" strokeWidth="1.400" d="M15.500 14.600q7.500.6 9.500 3.400-4.500 1.400-9.500.400Z" /><path strokeWidth="3.200" d="M11 12.200v.1M18.800 10.800v.1" /><path d="M10.500 19.800q3.800 4.700 9 2.400" /></>,
  wear: <><path fill="#EFA09B" d="M11.200 5.200L5.400 8.300 3 16l4.800 1.900V27h16.400v-9.100L29 16l-2.400-7.700-5.800-3.100q-4.800 5.200-9.600 0Z" /><path d="M11.800 20.500h8.400v6.300M11.800 20.500v6.300" strokeWidth="1.700" /></>,
  deco: <><circle fill="#E4686A" cx="16" cy="19" r="9.800" /><path fill="#F6CA70" d="M13.200 5.800h5.600v3.600h-5.600Z" /><path d="M6.800 17.500l4.200 3 5-3.600 5 3.600 4.200-3M16 5.800V3.200" /></>,
  card: <><rect fill="#FFF2D8" x="7.500" y="2.800" width="17" height="26.400" rx="4" /><path d="M12 8h8M13.800 11.500h4.400" /><path fill="#DCEDF5" d="M7.500 24.500q4.500-3.500 8.500-1.500t8.500-1.700v3.900a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4Z" /><circle fill="#fff" cx="16" cy="19" r="2.900" /></>,
  fir: <><path fill="#A9D3B5" d="M16 3l5.800 8h-2.500l5.200 7h-2.900l5 6.500H5.400l5-6.500H7.500l5.200-7h-2.500Z" /><path d="M16 24.500v4.300M12.500 28.800h7" /></>,
  glow: <><path d="M2.500 6.500q6.500 8 13.500 6.500T29.500 6.500" /><path fill="#F6CA70" d="M7 12.300q3 4.700.3 7.700-3.800-.6-3-7.700Z" /><path fill="#E4686A" d="M14.300 14.500h3.400q2.400 6.300-1.700 8.700-4.100-2.400-1.700-8.700Z" /><path fill="#7CC4E6" d="M25 12.300q-3 4.700-.3 7.700 3.800-.6 3-7.700Z" /></>,
  under: <><rect fill="#E4686A" x="5" y="13.500" width="22" height="14.700" rx="2.500" /><path fill="#F6CA70" d="M13.200 9.500h5.600v18.700h-5.600Z" /><path d="M3.800 9.500h24.400v4.300H3.800Z" fill="#EFA09B" /><path d="M16 9.300q-7.500 0-6.500-4T16 9.300q0-8 6.500-4T16 9.300Z" fill="#F6CA70" /></>
}
G.hang = G.deco
export const GroupIco = ({ n }: { n: string }) => <svg className="gico" viewBox="0 0 32 32" aria-hidden="true">{G[n]}</svg>

/** Art thumbnails are cached data-URI images, so scrolling a drawer never repaints vector art. */
const cache = new Map<string, string>()
const uri = (key: string, make: () => [string, string]) => {
  let u = cache.get(key)
  if (!u) { const [a, vb] = make(); u = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${defsFor(a)}</defs>${a}</svg>`); if (cache.size > 900) cache.clear(); cache.set(key, u) }
  return u
}
const Img = ({ src, cls = '' }: { src: string; cls?: string }) => <img src={src} alt="" draggable={false} className={'art ' + cls} />
export const ItemArt = memo(({ k, c }: { k: string; c?: string }) => <Img src={uri(`i:${k}:${c ?? ''}`, () => [k === 'duo' ? `<g transform="translate(24 -6) scale(.98)">${item('pinelet')}</g><g transform="translate(-24 14) scale(.86)">${item('minisnow')}</g>` : item(k, 1, c ?? defaultDye(k)), k === 'broom' || k === 'balloon' ? '-110 -112 220 224' : k === 'oud' ? '-86 -110 200 200' : '-74 -78 148 152'])} />)
export const PartArt = ({ part, id, m }: { part: string; id: string; m: Man }) => { const v = partView(part, id, m); return <Shot k={v.k} m={v.m} q={v.q} px={90} fill={part !== 'body' && part !== 'arms'} /> }
export const TreeArt = memo(({ part, id, c }: { part: string; id: string; c: string }) => <Img cls={part === 'shape' || part === 'topper' ? '' : 'fill'} src={uri(`t:${part}:${id}:${c}`, () => {
  const bare = { ...DEFAULT_TREE, lights: 'none', garland: 'none', topper: 'none', garC: c, snow: 1, density: 0 }
  if (part === 'topper') return [topper(id), '-88 -100 176 150']
  if (part === 'stand') return [tree({ ...bare, stand: id, shape: 'slim' }), '-200 -316 400 364']
  if (part === 'shape') return [tree({ ...bare, shape: id, snow: 2 }), '-430 -980 860 1010']
  return [tree({ ...bare, [part]: id, shape: 'plump' }), '-190 -520 380 340']
})} />)
export const ManArt = ({ m }: { m: Man }) => <Shot k={'m:' + JSON.stringify({ ...m, x: 0, y: 0, s: 1 })} m={m} q={null} px={124} />
export const HeadArt = ({ m }: { m: Man }) => { const v = headView({ ...DEFAULT_MAN, ...m }); return <Shot k={v.k} m={v.m} q={v.q} px={64} /> }

export const YARN = (c: string) => DYES[c as Dye]
export const Dyes = ({ v, on, label, name, own }: { v: string; on: (c: string) => void; label: string; name: (k: string) => string; /** label of the natural colour, when there is one */ own?: string }) => (
  <div className="dyes" role="group" aria-label={label}>
    {own ? <button className="dye own" aria-pressed={!v} aria-label={own} title={own} onClick={() => on('')}><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#fff" stroke="#9CC4DA" strokeWidth="2" /><path d="M20 9v22M10.500 14.500l19 11M29.500 14.500l-19 11" stroke="#7FB0CB" strokeWidth="2.400" strokeLinecap="round" /></svg></button> : null}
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
  // closed when the finger leaves, not when it lands, or the same tap would press what lies underneath
  const out = useRef(false)
  return <div className="veil" onPointerDown={e => { out.current = e.target === e.currentTarget }} onClick={e => { if (out.current && e.target === e.currentTarget) onClose?.(); out.current = false }}><div ref={r} className={'sheet ' + cls} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div></div>
}

let gl: boolean | undefined
/** Can this browser open the town at all? Asked once, and the test context is given back at once. */
export const canTown = () => { if (gl === undefined) try { const c = document.createElement('canvas').getContext('webgl2'); gl = !!c; c?.getExtension('WEBGL_lose_context')?.loseContext() } catch { gl = false } return gl }
