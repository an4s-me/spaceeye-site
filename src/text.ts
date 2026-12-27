import { H, W, type Txt } from '../shared/scene'
import { DYES, type Dye } from '../shared/ids'
import { BG_INK } from './art/sky'

export const FONT: Record<string, { css: string; w: number; k: number; lh: number }> = {
  marhey: { css: 'Marhey', w: 700, k: 1, lh: 1.42 }, rakkas: { css: 'Rakkas', w: 400, k: 1.2, lh: 1.24 }, ruqaa: { css: 'Aref Ruqaa', w: 700, k: 1.12, lh: 1.4 }, lalezar: { css: 'Lalezar', w: 400, k: 1.16, lh: 1.26 }, lemonada: { css: 'Lemonada', w: 600, k: 0.86, lh: 1.56 }
}
export type Placed = { text: string; x: number; y: number; size: number; font: string; weight: number; color: string; halo: string; align: 'left' | 'center' | 'right'; dir: 'rtl' | 'ltr' }
export type Block = { lines: Placed[]; x: number; y: number; w: number; h: number }

let cx: CanvasRenderingContext2D | null = null
const measure = (text: string, font: string) => { cx ??= document.createElement('canvas').getContext('2d')!; cx.font = font; return cx.measureText(text).width }
/** First strong character decides the direction of a line, as the Unicode bidi algorithm does. */
export const dirOf = (s: string): 'rtl' | 'ltr' => { const m = /[\u0590-\u08ff\ufb1d-\ufefc]|[A-Za-z\u00c0-\u024f]/.exec(s); return m && !/[A-Za-z\u00c0-\u024f]/.test(m[0]) ? 'rtl' : 'ltr' }
const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return 0.3 * r + 0.59 * g + 0.11 * b }
const wrap = (text: string, font: string, max: number) => {
  const out: string[] = []; let cur = ''
  for (const w of text.split(' ')) { const n = cur ? cur + ' ' + w : w; if (cur && measure(n, font) > max) { out.push(cur); cur = w } else cur = n }
  if (cur) out.push(cur)
  return out
}
/** One layout used by both the live preview and the PNG, so lines can never break differently. */
export const layout = (t: Txt, bg: string): Block | null => {
  const F = FONT[t.font] ?? FONT.marhey, max = W - 168
  const rows: { s: string; size: number; maxLines: number }[] = [
    { s: t.greet.trim(), size: 108, maxLines: 2 }, { s: t.name.trim(), size: 70, maxLines: 1 }, { s: t.cap.trim(), size: 47, maxLines: 3 }
  ].filter(r => r.s)
  if (!rows.length) return null
  const color = DYES[t.color as Dye] ?? DYES.cream, ink = BG_INK[bg] ?? BG_INK.shan
  const halo = lum(color) > 0.55 ? (lum(ink.halo) < 0.5 ? ink.halo : '#7A4630') : '#FFF6E6'
  // Three full fields must still leave the face visible, so the whole block shrinks together past this height
  const build = (z: number) => {
    const pre: { text: string; size: number; lh: number; w: number }[] = []
    for (const r of rows) {
      let size = r.size * F.k * t.size * z, lines: string[] = [], font = ''
      for (let i = 0; i < 40; i++) { font = `${F.w} ${size}px "${F.css}"`; lines = wrap(r.s, font, max); if (lines.length <= r.maxLines && lines.every(l => measure(l, font) <= max)) break; size *= 0.94 }
      lines.forEach(text => pre.push({ text, size, lh: size * F.lh, w: measure(text, font) }))
    }
    return pre
  }
  let pre = build(1)
  for (let z = 0.94; z > 0.5 && pre.reduce((a, p) => a + p.lh, 0) > 430; z -= 0.06) pre = build(z)
  const w = Math.max(...pre.map(p => p.w)), h = pre.reduce((a, p) => a + p.lh, 0)
  const mx = Math.min(W - 60 - w / 2, Math.max(60 + w / 2, t.x * W)), y0 = Math.min(H - 60 - h, Math.max(50, t.y * H))
  let y = y0
  const lines = pre.map(p => {
    const align = t.align as Placed['align'], x = align === 'center' ? mx : align === 'left' ? mx - w / 2 : mx + w / 2
    const o: Placed = { text: p.text, x, y: y + p.lh * 0.7, size: p.size, font: F.css, weight: F.w, color, halo, align, dir: dirOf(p.text) }
    y += p.lh
    return o
  })
  return { lines, x: mx - w / 2, y: y0, w, h }
}
/** Shrinks a line a little, then shortens it, so a name of any length and script stays on its card. */
export const fitLine = (s: string, size: number, max: number, least = 0.78): { text: string; size: number; w: number } => {
  const f = (z: number) => `700 ${z}px "Marhey"`; let z = size, w = measure(s, f(z)); while (w > max && z > size * least) { z -= 1; w = measure(s, f(z)) }
  if (w <= max) return { text: s, size: z, w }
  const g = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? [...new Intl.Segmenter().segment(s)].map(q => q.segment) : [...s]; let n = g.length; while (n > 1 && measure(g.slice(0, n).join('').trim() + '…', f(z)) > max) n--
  const text = g.slice(0, n).join('').trim() + '…'; return { text, size: z, w: measure(text, f(z)) }
}
/** The part of the travel that can be seen: words pushed past the edge stop there, so dragging them back answers at once. */
export const within = (t: Txt, bg: string, x: number, y: number): [number, number] => { const b = layout(t, bg); if (!b) return [x, y]; const w = b.w / 2; return [Math.min(W - 60 - w, Math.max(60 + w, x * W)) / W, Math.min(H - 60 - b.h, Math.max(50, y * H)) / H] }
export const loadFonts = (names: string[]) => Promise.all(names.flatMap(n => { const F = Object.values(FONT).find(f => f.css === n)!; return ['ثلجتي', 'Snow 27'].map(s => document.fonts.load(`${F.w} 40px "${n}"`, s)) }))
export const drawText = (c: CanvasRenderingContext2D, p: Placed) => {
  c.save(); c.font = `${p.weight} ${p.size}px "${p.font}"`; c.direction = p.dir; c.textAlign = p.align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'
  c.strokeStyle = p.halo; c.lineWidth = p.size * 0.15; c.globalAlpha = 0.9; c.strokeText(p.text, p.x, p.y + p.size * 0.035); c.globalAlpha = 1
  c.fillStyle = p.color; c.fillText(p.text, p.x, p.y); c.restore()
}
