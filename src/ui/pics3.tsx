import { memo, useEffect, useState } from 'react'
import { DEFAULT_MAN, type Man } from '../../shared/scene'
import { bodyOf } from '../art/body'

/** Small still pictures of the 3D figure: drawn once each, a few per frame, then kept. */
type Box = { x: number; y: number; w: number; h: number }
const kept = new Map<string, string>(), waiting = new Map<string, { m: Man; q: Box | null; z: number; subs: Set<(u: string) => void> }>(); let busy = false
const work = async () => {
  if (busy) return; busy = true
  try {
    const { three } = await import('../three/load'), M = await three()
    while (waiting.size) {
      const [k, j] = waiting.entries().next().value!; waiting.delete(k); if (!j.subs.size) continue
      try {
        const s = await M.still(j.m, j.q, j.z, { small: true }), u = await new Promise<string>(ok => s.c.toBlob(b => ok(b ? URL.createObjectURL(b) : ''), 'image/webp', 0.9))
        if (u) { if (kept.size > 500) { const [o, v] = kept.entries().next().value!; kept.delete(o); URL.revokeObjectURL(v) } kept.set(k, u); j.subs.forEach(f => f(u)) }
      } catch { /* one picture that cannot be drawn must not hold up the rest */ }
      await new Promise(r => setTimeout(r, 0))
    }
  } catch { addEventListener('online', () => void work(), { once: true }) } finally { busy = false }
}
const usePic = (k: string, m: Man, q: Box | null, z: number) => {
  const [u, set] = useState<[string, string]>(() => [k, kept.get(k) ?? ''])
  useEffect(() => { const had = kept.get(k); if (had) { set([k, had]); return } const f = (v: string) => set([k, v]), j = waiting.get(k) ?? { m, q, z, subs: new Set() }; j.subs.add(f); waiting.set(k, j); void work(); return () => { j.subs.delete(f) } }, [k])
  return kept.get(k) ?? u[1]
}
/** `px` is how wide the picture is shown; `fill` lets it run to the edges of its tile. */
export const Shot = memo(({ k, m, q, px, fill }: { k: string; m: Man; q: Box | null; px: number; fill?: boolean }) => {
  const u = usePic(k, m, q, (px * Math.min(2.5, Math.max(1.5, devicePixelRatio || 1))) / (q?.w ?? 860)); return u ? <img src={u} alt="" draggable={false} className={'art' + (fill ? ' fill' : '')} /> : <span className="art soon" />
}, (a, b) => a.k === b.k)

const plain = (m: Man, o: Partial<Man>): Man => ({ ...DEFAULT_MAN, hat: 'none', scarf: 'none', buttons: 'none', cheeks: 'none', eyes: 'dot', arms: 'relax', hatC: m.hatC, scarfC: m.scarfC, accent: m.accent, outfitC: m.outfitC, snowC: m.snowC, noseC: m.noseC, eyeC: m.eyeC, ...o })
/** How each wardrobe piece is shown: worn on a plain snowman, framed close. */
export const partView = (part: string, id: string, m: Man): { m: Man; q: Box | null; k: string } => {
  const B = bodyOf(DEFAULT_MAN), hy = B.head[1] * B.k, R = B.head[2] * B.k, ny = B.neck.y * B.k, f = (o: Partial<Man>, x: number, y: number, w: number, h: number, dep = '') => ({ m: plain(m, { [part]: id, ...o }), q: { x, y, w, h }, k: `${part}:${id}:${dep}:${m.snowC}` })
  // the frames are nearly square, so a tile of any shape can crop them without losing the piece itself
  switch (part) {
    case 'eyes': return f({ nose: 'cherry', mouth: 'flat', noseC: '' }, -R * 0.66, hy - R * 0.7, R * 1.32, R * 1.22, m.eyeC)
    case 'mouth': return f({ nose: 'stub' }, -R * 0.62, hy - R * 0.36, R * 1.24, R * 1.16, m.noseC)
    case 'nose': return f({}, -R * 0.66, hy - R * 0.7, R * 1.72, R * 1.5, m.noseC)
    case 'cheeks': return f({}, -R * 1.04, hy - R * 0.98, R * 2.08, R * 1.92)
    case 'glasses': return f({}, -R * 1.1, hy - R * 1.04, R * 2.2, R * 1.98, m.accent)
    case 'hat': return f({}, -R * 1.5, hy - R * 2.26, R * 3, R * 2.72, m.hatC + m.accent)
    case 'ears': return f({}, -R * 1.42, hy - R * 1.5, R * 2.84, R * 2.4, m.accent)
    case 'scarf': return f({}, -R * 1.42, ny - R * 0.86, R * 2.84, R * 2.4, m.scarfC + m.accent)
    case 'outfit': return f({}, -318, -574, 636, 584, m.outfitC + m.accent)
    case 'arms': return f({ hands: m.hands }, -410, -720, 820, 740, m.hands + m.scarfC)
    case 'hands': return f({ arms: 'cheer' }, 170, -560, 260, 250, m.scarfC)
    case 'feet': return f({ body: 'tall' }, -138, -246, 276, 262, m.accent + m.outfitC)
    case 'extra': case 'buttons': return f({}, -318, -560, 636, 572, m.accent)
    default: return { m: plain(m, { body: id, eyes: 'dot', mouth: 'curve' }), q: null, k: `${part}:${id}:${m.snowC}` }
  }
}
export const headView = (m: Man): { m: Man; q: Box; k: string } => {
  const n: Man = { ...m, a: 0, body: 'round', balls: [], tall: [], hd: 1, w: 1, h: 1, outfit: 'none', feet: 'none', arms: 'relax', hold: 'none', extra: 'none', buttons: 'none', x: 0.5, y: 0.5, s: 1 }, B = bodyOf(n), R = B.head[2] * B.k, hy = B.head[1] * B.k
  return { m: n, q: { x: -R * 1.5, y: hy - R * 1.72, w: R * 3, h: R * 3 }, k: 'h:' + JSON.stringify([n.eyes, n.eyeC, n.mouth, n.nose, n.noseC, n.cheeks, n.hat, n.hatC, n.ears, n.scarf, n.scarfC, n.glasses, n.accent, n.snowC, n.adj]) }
}
