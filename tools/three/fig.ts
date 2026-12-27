// A contact sheet of snowmen straight from the model code, for looking at while working on the figure. Run with fig.mjs.
import { DEFAULT_MAN, type Man } from '../../shared/scene'
import { still } from '../../src/three/stage3'
declare global { interface Window { sheet: (l: { m: Partial<Man>; a?: number; q?: { x: number; y: number; w: number; h: number } }[], cols: number, cw: number, ch: number, bg: string) => Promise<string>; ms: number } }
window.sheet = async (l, cols, cw, ch, bg) => {
  const c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(l.length / cols) * ch; const x = c.getContext('2d')!; x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); let ms = 0
  for (const [i, j] of l.entries()) {
    const m = { ...DEFAULT_MAN, ...j.m } as Man, t = performance.now(), s = await still(m, j.q ?? null, 2, j.a ?? m.a); ms += performance.now() - t; if (!s) continue
    const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch, k = j.q ? Math.min(cw / s.c.width, ch / s.c.height) : Math.min(cw / 760, ch / 800) * (s.q.w / s.c.width)
    const g = x.createRadialGradient(cx + cw / 2, cy + ch * 0.93, 4, cx + cw / 2, cy + ch * 0.93, cw * 0.34); g.addColorStop(0, 'rgba(53,100,137,.5)'); g.addColorStop(1, 'rgba(53,100,137,0)')
    if (j.q) x.drawImage(s.c, cx + (cw - s.c.width * k) / 2, cy + (ch - s.c.height * k) / 2, s.c.width * k, s.c.height * k)
    else { x.save(); x.translate(0, (cy + ch * 0.93) * 0.8); x.scale(1, 0.2); x.fillStyle = g; x.restore(); const kk = Math.min(cw / 760, ch / 800); x.drawImage(s.c, cx + cw / 2 + s.q.x * kk, cy + ch * 0.95 + s.q.y * kk, s.q.w * kk, s.q.h * kk) }
  }
  window.ms = ms; return c.toDataURL('image/png')
}
