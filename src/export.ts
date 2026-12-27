import { H, SQUARE, W } from '../shared/scene'
import { defsFor, wrapSvg, type Layer } from './art/scene'
import { BEST, fire } from './art/fire'
import { bodyOf } from './art/body'
import { three } from './three/load'
import { drawText, loadFonts, type Placed } from './text'

export type Card = { bg: string; /** whether the fireworks write the year; not when somebody is wearing it */ year?: boolean; art: string | Layer[]; /** the person's own words, moved as one when the picture is cut to a square */ text: Placed[]; /** names that belong to people and stay with them */ tags?: Placed[]; credit: boolean; /** where the signature goes, when not in the usual place */ cy?: number }
export type ShapeK = 'story' | 'square'
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`
export const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = () => no(new Error('image')); i.src = src })
const site = (import.meta.env.VITE_SITE_URL as string | undefined) || (typeof location === 'undefined' ? '' : location.origin)
/** The address people read off a Story. */
export const HOST = site.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
export const HOME = site.replace(/\/$/, '') + '/'
const eye = (c: CanvasRenderingContext2D, dark: boolean, y: number) => {
  c.save(); c.translate(W / 2, y); c.globalAlpha = 0.85; c.strokeStyle = c.fillStyle = dark ? '#2F6470' : '#FFF7E8'; c.lineWidth = 2.4
  c.font = '700 25px Marhey'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.textAlign = 'left'
  const w = c.measureText('SPACE EYE').width, x = -(w + 40) / 2
  c.beginPath(); c.ellipse(x + 12, 0, 13, 7, -0.5, 0, 7); c.stroke(); c.beginPath(); c.arc(x + 12, 0, 4, 0, 7); c.fill(); if (!dark) { c.save(); c.globalAlpha = 0.9; c.strokeStyle = '#7A1F28'; c.lineWidth = 8; c.lineJoin = 'round'; c.strokeText('SPACE EYE', x + 36, 1); c.restore() } c.fillText('SPACE EYE', x + 36, 1); c.restore()
}
/** Where to make one's own, on a paper tag in the snow, with the maker's name under it. */
const tag = (c: CanvasRenderingContext2D, y: number) => {
  const ar = typeof document === 'undefined' || document.documentElement.lang !== 'en', say = ar ? 'سوّي ثلجتك' : 'Make yours'; c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'
  c.font = '700 28px Marhey'; const a = c.measureText(say).width; c.font = '700 30px Marhey'; const b = c.measureText(HOST).width, gap = 20, w = a + b + gap + 60, h = 58, x = W / 2 - w / 2
  c.shadowColor = 'rgba(28,52,78,.34)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = '#FFF8EA'; c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 2); c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 2.6; c.strokeStyle = '#E9CF9F'; c.stroke()
  const put = (s: string, at: number, f: number, col: string, dir: 'rtl' | 'ltr') => { c.font = `700 ${f}px Marhey`; c.direction = dir; c.textAlign = 'left'; c.fillStyle = col; c.fillText(s, at, y + 2) }
  if (ar) { put(HOST, x + 30, 30, '#23476B', 'ltr'); put(say, x + 30 + b + gap, 28, '#C93F42', 'rtl') } else { put(say, x + 30, 28, '#C93F42', 'ltr'); put(HOST, x + 30 + a + gap, 30, '#23476B', 'ltr') } c.restore()
}
/** Signs the card. Never on top of the person's own words: `lines` say where those are, `end` where the picture is cut. */
export const sign = (c: CanvasRenderingContext2D, bg: string, cy = 1684, lines: Placed[] = [], by = 0, end = H) => {
  let y = Math.min(cy, end - 62); const first = lines[0], last = lines.at(-1)
  if (first && last) { const u = first.y - first.size * 0.86 + by, d = last.y + last.size * 0.4 + by; if (y + 60 > u && y - 60 < d) y = d + 74 < end - 60 ? d + 74 : u - 66 }
  tag(c, y - 24); eye(c, bg !== 'room' && bg !== 'eve', y + 32)
}
/** Safari can paint an SVG before the pictures inside it are ready, so it gets one throwaway pass first. */
const SAFARI = typeof navigator !== 'undefined' && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent)
export const settle = async (im: HTMLImageElement) => { if (!SAFARI) return im; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d')!; for (let i = 0; i < 3; i++) { x.drawImage(im, 0, 0, 32, 32); await new Promise(r => setTimeout(r, 60)) } return im }
/** A piece of the art as a picture: the part of the drawing board from (x, y), w by h, at `k` pixels to a unit. */
export const bits = async (art: string, x: number, y: number, w: number, h: number, k: number) => {
  const u = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="${x} ${y} ${w} ${h}"><defs>${defsFor(art)}</defs>${art}</svg>`], { type: 'image/svg+xml' }))
  try { return await load(u) } finally { URL.revokeObjectURL(u) }
}
/** Paints the card from scene data only; nothing from the editor DOM can leak into it. */
export const renderCard = async (card: Card, shape: ShapeK): Promise<Blob> => {
  const urls: string[] = [], svg = (a: string) => { const u = URL.createObjectURL(new Blob([wrapSvg(a, shape, W)], { type: 'image/svg+xml' })); urls.push(u); return load(u).then(im => (a.includes('#fir_') ? settle(im) : im)) }
  try {
    const layers = typeof card.art === 'string' ? [card.art] : card.art
    const [bg] = await Promise.all([load(asset(`bg/${card.bg}.webp`)), loadFonts([...new Set(['Marhey', ...card.text.map(t => t.font)])])])
    const cv = document.createElement('canvas'); cv.width = W; cv.height = shape === 'story' ? H : W
    const c = cv.getContext('2d')!, v = shape === 'story' ? { x: 0, y: 0, w: W, h: H } : SQUARE, k = W / v.w
    c.imageSmoothingQuality = 'high'
    c.drawImage(bg, -v.x * k - 260 * k, -v.y * k, 1600 * k, H * k)
    if (card.bg === 'eve') { c.save(); c.setTransform(k, 0, 0, k, -v.x * k, -v.y * k); fire(c, BEST, card.year !== false); c.restore() }
    // One layer at a time keeps memory low on phones
    for (const l of layers) {
      if (typeof l === 'string') { if (l) c.drawImage(await svg(l), 0, 0, cv.width, cv.height); continue }
      if ('man' in l) {
        const s = l.man.s, shot = await (await three()).still(l.man, null, Math.max(0.2, s * k), { bg: card.bg })
        const B = bodyOf(l.man), rx = B.balls[0][2] * B.k * 1.16
        c.save(); c.setTransform(k, 0, 0, k, -v.x * k, -v.y * k); c.translate(l.man.x * W, l.man.y * H); c.scale(s, s)
        c.save(); c.translate(0, 3); c.scale(1, 0.16); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(53,100,137,.5)'); g.addColorStop(0.6, 'rgba(53,100,137,.26)'); g.addColorStop(1, 'rgba(53,100,137,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore()
        c.drawImage(shot.c, shot.q.x, shot.q.y, shot.q.w, shot.q.h); c.restore(); continue
      }
      const im = await load(l.src), [x, y, w, h] = l.box, q = Math.min(im.naturalWidth / w, im.naturalHeight / h)
      c.save(); c.setTransform(k, 0, 0, k, -v.x * k, -v.y * k); c.translate(l.x, l.y); c.rotate((l.r * Math.PI) / 180); c.scale(l.sx, l.sy); c.clip(new Path2D(l.clip))
      c.drawImage(im, (im.naturalWidth - w * q) / 2, (im.naturalHeight - h * q) / 2, w * q, h * q, x, y, w, h); c.restore()
    }
    c.setTransform(k, 0, 0, k, -v.x * k, -v.y * k)
    // A square shows the middle of the story. Words near its edges come in with it, and the signature never sits on them or gets cut.
    const top = v.y + 40, end = v.y + v.h, first = card.text[0], last = card.text.at(-1), u = first ? first.y - first.size * 0.86 : 0, d = last ? last.y + last.size * 0.4 : 0, by = !first || shape === 'story' ? 0 : u < top ? top - u : d > end - 40 ? end - 40 - d : 0
    card.text.forEach(t => drawText(c, { ...t, y: t.y + by })); card.tags?.forEach(t => drawText(c, t))
    if (card.credit) sign(c, card.bg, card.cy, card.text, by, end)
    c.setTransform(1, 0, 0, 1, 0, 0)
    return await new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('blob'))), 'image/png'))
  } finally { urls.forEach(u => URL.revokeObjectURL(u)) }
}
export const toFile = (b: Blob, shape: ShapeK) => new File([b], `thaljati-${shape}.png`, { type: 'image/png' })
export const canShareFile = (f: File) => { try { return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [f] }) } catch { return false } }
/** Must be called directly from a tap with an already painted file. */
export const shareFile = async (f: File): Promise<'ok' | 'cancel' | 'fail'> => {
  try { await navigator.share({ files: [f] }); return 'ok' } catch (e) { return (e as Error).name === 'AbortError' ? 'cancel' : 'fail' }
}
export const saveFile = (f: File) => { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000) }
/** Instagram, Facebook, TikTok and similar in-app browsers block file downloads, so long-press is the honest route there. */
export const inApp = () => /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|Line\//i.test(navigator.userAgent)
export const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); return true } catch { const t = document.createElement('textarea'); t.value = s; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok } }
/** The room's own tree with everything hung on it, cut out for the middle of the town. */
export const paintTree = async (art: Layer[], t: { x: number; y: number; s: number }, px = 620): Promise<{ c: HTMLCanvasElement; w: number; h: number; foot: number } | null> => {
  const bw = 700 * t.s, up = 1040 * t.s, dn = 40 * t.s, x0 = t.x * W - bw / 2, y0 = t.y * H - up, k = px / bw, c = document.createElement('canvas'); c.width = px; c.height = Math.round((up + dn) * k); const g = c.getContext('2d')!
  try { for (const l of art) { if (typeof l !== 'string' || !l) continue; const u = URL.createObjectURL(new Blob([wrapSvg(l, 'story', W)], { type: 'image/svg+xml' })); try { const im = await load(u); if (l.includes('#fir_')) await settle(im); g.drawImage(im, -x0 * k, -y0 * k, W * k, H * k) } finally { URL.revokeObjectURL(u) } } return { c, w: bw, h: up + dn, foot: dn / (up + dn) } } catch { return null }
}
