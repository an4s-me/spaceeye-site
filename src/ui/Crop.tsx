import { Suspense, useEffect, useRef, useState } from 'react'
import { FRAMES } from '../../shared/ids'
import { frameArt } from '../art/photo'
import type { Key } from '../i18n'
import { Ico, Sheet } from './bits'
import { part } from './Safe'

const Cutter = part(() => import('./Cutter').then(m => ({ default: m.Cutter })))
const OUT = 560
type Props = { pic: HTMLImageElement; alpha: boolean; /** the frame it already hangs in, when only the picture is being changed */ frame?: string; t: (k: Key) => string; onDone: (data: string, frame: string) => void; onClose: () => void }
/** Choose a frame, then drag and zoom the picture inside it. What shows in the frame is exactly what hangs on the tree. */
export const Crop = ({ pic: pic0, alpha: alpha0, frame, t, onDone, onClose }: Props) => {
  const [cut, setCut] = useState<HTMLImageElement | null>(null), [cutting, setCutting] = useState(false), pic = cut ?? pic0, alpha = alpha0 || !!cut
  const [fr, setFr] = useState<string>(frame ?? (alpha ? 'none' : 'ball')), [v, setV] = useState({ x: 0, y: pic.naturalHeight > pic.naturalWidth * 1.15 ? 0.12 : 0, z: 1 }), box = useRef<HTMLDivElement>(null), pts = useRef(new Map<number, [number, number]>()), g = useRef<{ x: number; y: number; z: number; d: number; cx: number; cy: number } | null>(null)
  const iw = pic.naturalWidth, ih = pic.naturalHeight, base = fr === 'none' ? 1 / Math.max(iw, ih) : 1 / Math.min(iw, ih), k = base * v.z, w = iw * k, h = ih * k
  // Offsets are fractions of the window; a framed picture may never leave a gap
  const hold = (q: typeof v) => { const s = base * q.z, mx = fr === 'none' ? 0.5 : Math.max(0, (iw * s - 1) / 2), my = fr === 'none' ? 0.5 : Math.max(0, (ih * s - 1) / 2); return { z: q.z, x: Math.min(mx, Math.max(-mx, q.x)), y: Math.min(my, Math.max(-my, q.y)) } }
  const p = hold(v)
  useEffect(() => () => URL.revokeObjectURL(pic0.src), [pic0]); useEffect(() => () => { if (cut) URL.revokeObjectURL(cut.src) }, [cut])
  const mid = () => { const a = [...pts.current.values()], n = a.length || 1; return { cx: a.reduce((s, q) => s + q[0], 0) / n, cy: a.reduce((s, q) => s + q[1], 0) / n, d: a.length > 1 ? Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 0 } }
  const begin = () => { g.current = { ...p, ...mid() } }
  const move = (e: React.PointerEvent) => { if (!pts.current.has(e.pointerId) || !g.current) return; pts.current.set(e.pointerId, [e.clientX, e.clientY]); const m = mid(), S = box.current!.clientWidth, q = g.current; setV(hold({ x: q.x + (m.cx - q.cx) / S, y: q.y + (m.cy - q.cy) / S, z: q.d ? Math.min(4, Math.max(1, (q.z * m.d) / q.d)) : q.z })) }
  const end = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); if (pts.current.size) begin(); else g.current = null }
  const done = () => { const c = document.createElement('canvas'); c.width = c.height = OUT; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; const clear = fr === 'none' || alpha; if (!clear) { x.fillStyle = '#fff'; x.fillRect(0, 0, OUT, OUT) } x.drawImage(pic, (0.5 + p.x - w / 2) * OUT, (0.5 + p.y - h / 2) * OUT, w * OUT, h * OUT); onDone(clear ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.86), fr) }
  const f = frameArt(fr), [bx, by, bw, bh] = f.box
  if (cutting) return <Suspense fallback={null}><Cutter pic={pic0} t={t} onClose={() => setCutting(false)} onDone={im => { setCut(im); setFr('none'); setV({ x: 0, y: 0, z: 1 }); setCutting(false) }} /></Suspense>
  return <Sheet label={t('photoT')} onClose={onClose} cls="crop">
    <h2>{t('photoT')}</h2>
    <div className="cropbox" ref={box} role="img" aria-label={t('photoT')} onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); pts.current.set(e.pointerId, [e.clientX, e.clientY]); begin() }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <img src={pic.src} alt="" draggable={false} style={{ width: `${w * 100}%`, height: `${h * 100}%`, left: `${(0.5 + p.x - w / 2) * 100}%`, top: `${(0.5 + p.y - h / 2) * 100}%` }} />
      <svg viewBox={`${bx} ${by} ${bw} ${bh}`} aria-hidden="true"><path fillRule="evenodd" d={`M${bx - 1} ${by - 1}h${bw + 2}v${bh + 2}h${-bw - 2}Z${f.clip}`} /><path className="rim" d={f.clip} /></svg>
    </div>
    <label className="zoom"><Ico n="minus" /><input type="range" min="1" max="4" step="0.01" value={v.z} aria-label={t('size')} onChange={e => setV(hold({ ...p, z: +e.target.value }))} /><Ico n="plus" /></label>
    <div className="row"><button className="lb cutgo" aria-pressed={!!cut} onClick={() => setCutting(true)}><Ico n="scissors" />{t(cut ? 'cutAgain' : 'cut')}</button>{cut ? <button className="lb" onClick={() => { setCut(null); setFr(frame && frame !== 'none' ? frame : 'ball') }}>{t('cutUndo')}</button> : null}</div>
    <div className="frames" role="group" aria-label={t('frame')}>{FRAMES.map(k => <button key={k} aria-pressed={fr === k} aria-label={t(`fr_${k}` as Key)} onClick={() => setFr(k)}><svg viewBox="-72 -76 144 150" aria-hidden="true"><g dangerouslySetInnerHTML={{ __html: frameArt(k).back }} /><path d={frameArt(k).clip} fill="#BCE6F5" /><g dangerouslySetInnerHTML={{ __html: frameArt(k).front }} /></svg><b>{t(`fr_${k}` as Key)}</b></button>)}</div>
    <div className="row"><button className="felt big" onClick={done}>{t('photoGo')}</button><button className="felt big quiet" onClick={onClose}>{t('cancel2')}</button></div>
    <p className="hint">{t('photoPriv')}</p>
  </Sheet>
}
