/**
 * Wraps frames that the phone's own H.264 encoder has already squeezed into an ordinary .mp4, the way galleries and Instagram expect it:
 * one picture track, no sound, the index in front. Written here because it is a page of boxes, and a library for it weighs more than the whole studio.
 */
export type Shot = { data: Uint8Array; key: boolean; /** when it is shown, in microseconds */ at: number }
export type Look = { primaries?: string | null; transfer?: string | null; matrix?: string | null; fullRange?: boolean | null }
type Part = Uint8Array | Part[]

const TEXT = new TextEncoder(), TICK = 512
const u = (n: number, v: number) => { const a = new Uint8Array(n); for (let i = n - 1; i >= 0; i--) { a[i] = v % 256; v = Math.floor(v / 256) } return a }
const u16 = (...v: number[]) => v.map(x => u(2, x)), u32 = (...v: number[]) => v.map(x => u(4, x))
const size = (p: Part): number => (p instanceof Uint8Array ? p.length : p.reduce((a, q) => a + size(q), 0))
const box = (name: string, ...p: Part[]): Part => [u(4, 8 + size(p)), TEXT.encode(name), ...p]
/** A box that starts with a version and flags. */
const full = (name: string, v: number, flags: number, ...p: Part[]) => box(name, u(1, v), u(3, flags), ...p)
const flat = (p: Part, out: Uint8Array[] = []) => { if (p instanceof Uint8Array) out.push(p); else p.forEach(q => flat(q, out)); return out }
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)

const PRIM: Record<string, number> = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }, TRC: Record<string, number> = { bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18 }, MTX: Record<string, number> = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 }

export const mp4 = (shots: Shot[], o: { w: number; h: number; fps: number; /** the decoder's own settings, as the encoder hands them over */ avcC: Uint8Array; look?: Look | null }): Blob => {
  const n = shots.length, scale = o.fps * TICK, ms = Math.round((n * 1000) / o.fps), step = 1e6 / o.fps
  // frames come in the order they must be decoded; when that is not the order they are shown, each one says how much later it appears
  const late = shots.map((s, i) => Math.round(s.at / step) - i), shift = Math.max(0, ...late.map(v => -v)), mixed = late.some(v => v !== 0)
  const runs: [number, number][] = []; for (const v of late) { const q = v + shift, l = runs.at(-1); if (l && l[1] === q) l[0]++; else runs.push([1, q]) }
  const c = o.look, colr = c?.primaries && c.transfer && c.matrix && PRIM[c.primaries] && TRC[c.transfer] && MTX[c.matrix] !== undefined ? box('colr', TEXT.encode('nclx'), ...u16(PRIM[c.primaries], TRC[c.transfer], MTX[c.matrix]), u(1, c.fullRange ? 128 : 0)) : []
  const entry = box('avc1', u(6, 0), ...u16(1, 0, 0), ...u32(0, 0, 0), ...u16(o.w, o.h), ...u32(0x480000, 0x480000, 0), ...u16(1), new Uint8Array(32), ...u16(0x18, 0xffff), box('avcC', o.avcC), colr, box('pasp', ...u32(1, 1)))
  const keys = shots.flatMap((s, i) => (s.key ? [i + 1] : []))
  const moov = (at: number) => box('moov',
    full('mvhd', 0, 0, ...u32(0, 0, 1000, ms, 0x10000), ...u16(0x100, 0), ...u32(0, 0), ...MATRIX, new Uint8Array(24), ...u32(2)),
    box('trak',
      full('tkhd', 0, 3, ...u32(0, 0, 1, 0, ms, 0, 0), ...u16(0, 0, 0, 0), ...MATRIX, ...u32(o.w * 65536, o.h * 65536)),
      mixed ? box('edts', full('elst', 0, 0, ...u32(1, ms, shift * TICK, 0x10000))) : [],
      box('mdia',
        full('mdhd', 0, 0, ...u32(0, 0, scale, n * TICK), ...u16(0x55c4, 0)),
        full('hdlr', 0, 0, ...u32(0), TEXT.encode('vide'), ...u32(0, 0, 0), TEXT.encode('VideoHandler\0')),
        box('minf', full('vmhd', 0, 1, ...u16(0, 0, 0, 0)), box('dinf', full('dref', 0, 0, ...u32(1), full('url ', 0, 1))),
          box('stbl', full('stsd', 0, 0, ...u32(1), entry), full('stts', 0, 0, ...u32(1, n, TICK)),
            mixed ? full('ctts', 0, 0, ...u32(runs.length), ...runs.flatMap(([k, v]) => u32(k, v * TICK))) : [],
            full('stss', 0, 0, ...u32(keys.length, ...keys)), full('stsc', 0, 0, ...u32(1, 1, n, 1)), full('stsz', 0, 0, ...u32(0, n, ...shots.map(s => s.data.length))), full('stco', 0, 0, ...u32(1, at)))))))
  const ftyp = box('ftyp', TEXT.encode('isom'), ...u32(512), TEXT.encode('isomiso2avc1mp41')), body = shots.reduce((a, s) => a + s.data.length, 0), at = size(ftyp) + size(moov(0)) + 8
  return new Blob([...flat(ftyp), ...flat(moov(at)), u(4, body + 8), TEXT.encode('mdat'), ...shots.map(s => s.data)] as BlobPart[], { type: 'video/mp4' })
}
