import { useEffect, useMemo, useRef, useState } from 'react'
import { cutOut, flood, type Px, type Way } from '../cut'
import type { Key } from '../i18n'
import { Ico, Sheet } from './bits'

type Tool = 'erase' | 'back' | 'magic'
type Props = { pic: HTMLImageElement; t: (k: Key) => string; onDone: (im: HTMLImageElement) => void; onClose: () => void }
const BIG = 960
/** Lifts the subject off its background, then lets the person fix it with a finger. */
export const Cutter = ({ pic, t, onDone, onClose }: Props) => {
  const view = useRef<HTMLCanvasElement>(null), wrap = useRef<HTMLDivElement>(null), pts = useRef(new Map<number, [number, number]>()), last = useRef<[number, number] | null>(null), tap = useRef<{ p: [number, number]; x: number; y: number } | null>(null), pinch = useRef<{ d: number; cx: number; cy: number; z: number; x: number; y: number } | null>(null)
  const S = useMemo(() => {
    const k = Math.min(1, BIG / Math.max(pic.naturalWidth, pic.naturalHeight)), w = Math.max(1, Math.round(pic.naturalWidth * k)), h = Math.max(1, Math.round(pic.naturalHeight * k))
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true })!; x.imageSmoothingQuality = 'high'; x.drawImage(pic, 0, 0, w, h)
    const src = x.getImageData(0, 0, w, h), px: Px = { w, h, d: src.data }, own = new Uint8ClampedArray(w * h); for (let i = 0; i < own.length; i++) own[i] = src.data[i * 4 + 3]
    return { c, w, h, px, own, a: own.slice(), out: new ImageData(new Uint8ClampedArray(src.data), w, h), undo: [] as Uint8ClampedArray[] }
  }, [pic])
  const [busy, setBusy] = useState(true), [way, setWay] = useState<Way | null>(null), [note, setNote] = useState<Key | null>(null), [tool, setTool] = useState<Tool>('erase'), [size, setSize] = useState(0.09), [v, setV] = useState({ z: 1, x: 0, y: 0 }), [, bump] = useState(0), dead = useRef(false)
  const paint = () => { const o = S.out.data; for (let i = 0; i < S.a.length; i++) o[i * 4 + 3] = S.a[i]; view.current?.getContext('2d')!.putImageData(S.out, 0, 0) }
  const keep = () => { S.undo.push(S.a.slice()); if (S.undo.length > 14) S.undo.shift() }
  const run = async (w?: Way) => {
    setBusy(true); setNote(null); await new Promise(r => setTimeout(r, 60))
    try { const r = await cutOut(S.c, S.px, w); if (dead.current) return; if (r) { keep(); for (let i = 0; i < S.a.length; i++) S.a[i] = Math.min(r.a[i], S.own[i]); setWay(r.way); paint() } else setNote('cutNone') } catch { if (!dead.current) setNote('cutFail') }
    if (!dead.current) setBusy(false)
  }
  useEffect(() => { dead.current = false; paint(); void run(); return () => { dead.current = true } }, [S])
  const at = (cx: number, cy: number): [number, number] => { const b = view.current!.getBoundingClientRect(); return [((cx - b.left) / b.width) * S.w, ((cy - b.top) / b.height) * S.h] }
  const dab = (x0: number, y0: number, x1: number, y1: number) => {
    const R = (size * Math.max(S.w, S.h)) / 2 / v.z, x2 = x1 - x0, y2 = y1 - y0, L = x2 * x2 + y2 * y2 || 1, lo = Math.max(0, Math.floor(Math.min(y0, y1) - R)), hi = Math.min(S.h - 1, Math.ceil(Math.max(y0, y1) + R)), l = Math.max(0, Math.floor(Math.min(x0, x1) - R)), r = Math.min(S.w - 1, Math.ceil(Math.max(x0, x1) + R))
    for (let y = lo; y <= hi; y++) for (let x = l; x <= r; x++) { const q = Math.min(1, Math.max(0, ((x - x0) * x2 + (y - y0) * y2) / L)), d = Math.hypot(x - x0 - x2 * q, y - y0 - y2 * q), s = Math.min(1, Math.max(0, (R - d) / Math.max(1.5, R * 0.18))); if (!s) continue; const i = y * S.w + x; S.a[i] = tool === 'erase' ? Math.min(S.a[i], S.own[i] * (1 - s)) : Math.max(S.a[i], S.own[i] * s) }
    paint()
  }
  const mid = () => { const [a, b] = [...pts.current.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 } }
  const back = () => { const a = S.undo.pop(); if (a) { S.a.set(a); paint(); bump(n => n + 1) } }
  const down = (e: React.PointerEvent) => {
    if (busy) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); pts.current.set(e.pointerId, [e.clientX, e.clientY])
    if (pts.current.size === 2) { if (last.current) back(); last.current = null; tap.current = null; pinch.current = { ...mid(), ...v }; return }
    if (pts.current.size > 2) return
    const p = at(e.clientX, e.clientY)
    if (tool === 'magic') { tap.current = { p, x: e.clientX, y: e.clientY }; return } // decided when the finger leaves: it may be the start of a pinch
    keep()
    last.current = p; dab(...p, ...p); bump(n => n + 1)
  }
  const wipe = ([a, b]: [number, number]) => { const x = Math.floor(a), y = Math.floor(b); if (x < 0 || y < 0 || x >= S.w || y >= S.h) return; keep(); const i = (y * S.w + x) * 4, d = S.px.d, m = flood(S.px, [y * S.w + x], [d[i], d[i + 1], d[i + 2]], 0.85); for (let q = 0; q < m.length; q++) if (m[q]) S.a[q] = 0; paint(); bump(n => n + 1) }
  const move = (e: React.PointerEvent) => {
    if (tap.current && Math.hypot(e.clientX - tap.current.x, e.clientY - tap.current.y) > 12) tap.current = null
    if (!pts.current.has(e.pointerId)) return; pts.current.set(e.pointerId, [e.clientX, e.clientY])
    if (pts.current.size === 2 && pinch.current) { const m = mid(), q = pinch.current, z = Math.min(5, Math.max(1, (q.z * m.d) / Math.max(20, q.d))), W = wrap.current!.clientWidth, H = wrap.current!.clientHeight; const lim = (n: number, s: number) => Math.min((s * (z - 1)) / 2, Math.max((-s * (z - 1)) / 2, n)); setV({ z, x: lim(q.x + m.cx - q.cx, W), y: lim(q.y + m.cy - q.cy, H) }); return }
    if (last.current) { const p = at(e.clientX, e.clientY); dab(...last.current, ...p); last.current = p }
  }
  const end = (e: React.PointerEvent) => { if (tap.current && e.type === 'pointerup') wipe(tap.current.p); tap.current = null; pts.current.delete(e.pointerId); if (!pts.current.size) { last.current = null; pinch.current = null } }
  const done = () => {
    let l = S.w, r = 0, u = S.h, b = 0; for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) if (S.a[y * S.w + x] > 24) { if (x < l) l = x; if (x > r) r = x; if (y < u) u = y; if (y > b) b = y }
    if (r <= l || b <= u) return setNote('cutEmpty')
    paint(); const c = document.createElement('canvas'), w = r - l + 1, h = b - u + 1; c.width = w; c.height = h; c.getContext('2d')!.drawImage(view.current!, -l, -u)
    c.toBlob(q => { if (!q) return setNote('cutFail'); const im = new Image(); im.onload = () => onDone(im); im.src = URL.createObjectURL(q) }, 'image/png')
  }
  const tools: [Tool, Key, string][] = [['erase', 'cutErase', 'eraser'], ['back', 'cutBack', 'brushy'], ['magic', 'cutMagic', 'wand']]
  return <Sheet label={t('cut')} onClose={onClose} cls="crop cutter">
    <h2>{t('cut')}</h2>
    <div className={'cutbox' + (busy ? ' busy' : '')} ref={wrap} style={{ aspectRatio: `${S.w} / ${S.h}` }} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <canvas ref={view} width={S.w} height={S.h} style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.z})` }} role="img" aria-label={t('cut')} />
      {busy ? <span className="wait" role="status">{t('cutBusy')}</span> : null}
    </div>
    <p className="hint" role="status">{note ? t(note) : t(tool === 'magic' ? 'cutTipMagic' : 'cutTip')}</p>
    <div className="seg" role="group" aria-label={t('cutAuto')}>{(['person', 'plain'] as Way[]).map(w => <button key={w} data-way={w} aria-pressed={way === w} disabled={busy} onClick={() => void run(w)}>{t(w === 'person' ? 'cutPerson' : 'cutPlain')}</button>)}</div>
    <div className="cuttools" role="group">{tools.map(([k, l, i]) => <button key={k} className="lb" data-tool={k} aria-pressed={tool === k} onClick={() => setTool(k)}><Ico n={i} />{t(l)}</button>)}<button className="rb" aria-label={t('undo')} disabled={!S.undo.length || busy} onClick={back}><Ico n="undo" /></button></div>
    {tool === 'magic' ? null : <label className="zoom"><i style={{ width: 7, height: 7 }} /><input type="range" min="0.02" max="0.3" step="0.005" value={size} aria-label={t('cutSize')} onChange={e => setSize(+e.target.value)} /><i style={{ width: 20, height: 20 }} /></label>}
    <div className="row"><button className="felt big" disabled={busy} onClick={done}>{t('cutDone')}</button><button className="felt big quiet" onClick={onClose}>{t('cancel2')}</button></div>
  </Sheet>
}
