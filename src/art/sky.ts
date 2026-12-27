import { rnd } from './paint'
const X0 = -260, WW = 1600
/** Text ink that reads on each backdrop's upper area. */
export const BG_INK: Record<string, { ink: string; halo: string }> = { shan: { ink: 'cream', halo: '#2C5476' }, river: { ink: 'cream', halo: '#3B5D7A' }, palms: { ink: 'cream', halo: '#2F6B74' }, forest: { ink: 'cream', halo: '#2C6176' }, night: { ink: 'cream', halo: '#0F2238' }, room: { ink: 'cran', halo: '#FFF1DC' }, card: { ink: 'cran', halo: '#FFF6E6' }, eve: { ink: 'cream', halo: '#141B45' } }
/** Still snowfall for exports, seeded so the same scene always prints the same flakes. */
export const snowfall = (k: string, back: boolean, bg = '') => {
  if (k === 'none' || bg === 'room') return ''
  const n = (k === 'heavy' ? 95 : 42) * (back ? 1 : 0.4), r = rnd(back ? 77 : 78); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx="${Math.round(X0 + r() * WW)}" cy="${Math.round(r() * 1900)}" r="${(back ? 2.5 + r() * 5 : 7 + r() * 8).toFixed(1)}"/>`
  return `<g fill="#fff" opacity="${back ? 0.85 : 0.7}">${s}</g>`
}
