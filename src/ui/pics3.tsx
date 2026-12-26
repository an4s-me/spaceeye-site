import { memo, useEffect, useState } from 'react'
import { DEFAULT_MAN, type Man } from '../../shared/scene'
import { bodyOf } from '../art/man'
import { useThree } from '../three/load'

/** Small still pictures of the 3D figure: drawn once each, a few per frame, then kept. */
type Box = { x: number; y: number; w: number; h: number }
const kept = new Map<string, string>(), waiting = new Map<string, { m: Man; q: Box | null; z: number; subs: Set<(u: string) => void> }>(); let busy = false
const work = async () => {
  if (busy) return; busy = true; const { three } = await import('../three/load'), M = await three()
  while (waiting.size) {
    const [k, j] = waiting.entries().next().value!; waiting.delete(k); if (!j.subs.size) continue
    const s = await M.still(j.m, j.q, j.z), u = s ? await new Promise<string>(ok => s.c.toBlob(b => ok(b ? URL.createObjectURL(b) : ''), 'image/webp', 0.9)) : ''
    if (u) { if (kept.size > 500) { const [o, v] = kept.entries().next().value!; kept.delete(o); URL.revokeObjectURL(v) } kept.set(k, u); j.subs.forEach(f => f(u)) }
    await new Promise(r => setTimeout(r, 0))
  }
  busy = false
}
const usePic = (k: string, m: Man, q: Box | null, z: number) => {
  const [u, set] = useState<[string, string]>(() => [k, kept.get(k) ?? ''])
  useEffect(() => { const had = kept.get(k); if (had) { set([k, had]); return } const f = (v: string) => set([k, v]), j = waiting.get(k) ?? { m, q, z, subs: new Set() }; j.subs.add(f); waiting.set(k, j); void work(); return () => { j.subs.delete(f) } }, [k])
  return kept.get(k) ?? u[1]
}
/** `flat` is what a device without WebGL shows. */
export const Shot = memo(({ k, m, q, z = 0.34, flat }: { k: string; m: Man; q: Box | null; z?: number; flat: React.ReactNode }) => {
  const mod = useThree(), u = usePic(k, m, q, z * Math.min(2, devicePixelRatio || 1)); if (mod === null) return <>{flat}</>
  return u ? <img src={u} alt="" draggable={false} className="art" /> : <span className="art soon" />
}, (a, b) => a.k === b.k)

const plain = (m: Man, o: Partial<Man>): Man => ({ ...DEFAULT_MAN, hat: 'none', scarf: 'none', buttons: 'none', cheeks: 'none', eyes: 'dot', arms: 'relax', hatC: m.hatC, scarfC: m.scarfC, accent: m.accent, outfitC: m.outfitC, snowC: m.snowC, noseC: m.noseC, eyeC: m.eyeC, ...o })
/** How each wardrobe piece is shown: worn on a plain snowman, framed close. */
export const partView = (part: string, id: string, m: Man): { m: Man; q: Box | null; k: string } => {
  const B = bodyOf(DEFAULT_MAN), hy = B.head[1] * B.k, R = B.head[2] * B.k, ny = B.neck.y * B.k, f = (o: Partial<Man>, x: number, y: number, w: number, h: number, dep = '') => ({ m: plain(m, { [part]: id, ...o }), q: { x, y, w, h }, k: `${part}:${id}:${dep}:${m.snowC}` })
  switch (part) {
    case 'eyes': return f({ nose: 'cherry', mouth: 'flat', noseC: '' }, -R * 0.86, hy - R * 0.72, R * 1.72, R * 1.2, m.eyeC)
    case 'mouth': return f({ nose: 'stub' }, -R * 0.8, hy - R * 0.28, R * 1.6, R * 1.16, m.noseC)
    case 'nose': return f({}, -R * 0.95, hy - R * 0.72, R * 2.3, R * 1.5, m.noseC)
    case 'cheeks': return f({}, -R * 1.1, hy - R * 0.95, R * 2.2, R * 1.95)
    case 'glasses': return f({}, -R * 1.12, hy - R * 0.9, R * 2.24, R * 1.6, m.accent)
    case 'hat': return f({}, -R * 1.42, hy - R * 2.35, R * 2.84, R * 2.95, m.hatC + m.accent)
    case 'ears': return f({}, -R * 1.42, hy - R * 1.5, R * 2.84, R * 2.6, m.accent)
    case 'scarf': return f({}, -R * 1.55, ny - R * 0.8, R * 3.1, R * 2.5, m.scarfC + m.accent)
    case 'outfit': return f({}, -330, -560, 660, 570, m.outfitC + m.accent)
    case 'arms': return f({ hands: m.hands }, -410, -720, 820, 740, m.hands + m.scarfC)
    case 'hands': return f({ arms: 'cheer' }, 170, -560, 260, 250, m.scarfC)
    case 'feet': return f({}, -240, -190, 480, 215, m.accent + m.outfitC)
    case 'extra': case 'buttons': return f({}, -330, -500, 660, 520, m.accent)
    default: return { m: plain(m, { body: id, eyes: 'dot', mouth: 'curve' }), q: null, k: `${part}:${id}:${m.snowC}` }
  }
}
export const headView = (m: Man): { m: Man; q: Box; k: string } => {
  const n: Man = { ...m, a: 0, body: 'round', balls: [], tall: [], hd: 1, w: 1, h: 1, outfit: 'none', feet: 'none', arms: 'relax', hold: 'none', extra: 'none', buttons: 'none', x: 0.5, y: 0.5, s: 1 }, B = bodyOf(n), R = B.head[2] * B.k, hy = B.head[1] * B.k
  return { m: n, q: { x: -R * 1.5, y: hy - R * 1.72, w: R * 3, h: R * 3 }, k: 'h:' + JSON.stringify([n.eyes, n.eyeC, n.mouth, n.nose, n.noseC, n.cheeks, n.hat, n.hatC, n.ears, n.scarf, n.scarfC, n.glasses, n.accent, n.snowC, n.adj]) }
}
