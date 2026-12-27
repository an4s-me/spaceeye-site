import { H, W, type Item, type Scene, type Tree } from '../shared/scene'
import { bodyOf } from './art/body'
import { BEST, fire, LOOP, skyYear } from './art/fire'
import { base, shade } from './art/items'
import { itemBody, layers, see, treeTransform } from './art/scene'
import { frameArt } from './art/photo'
import { rnd } from './art/paint'
import { edge, tip, tree, twinkleSpots } from './art/tree'
import { photo } from './photos'
import { bits, load, settle, sign, asset } from './export'
import { drawText, loadFonts, type Placed } from './text'
import { mp4, type Look, type Shot } from './mp4'
import { three } from './three/load'
import type { Actor, Pose } from './three/stage3'

/**
 * The card, alive: six seconds that end where they began, so a Story can loop it without a jump. Nothing is recorded from the screen.
 * Every picture is worked out for its own moment and painted at full size, so a slow phone takes longer but the film is just as smooth.
 */
export type Cut = { bg: string; snow: string; /** what stands on the snow, back to front: one scene for a solo card, one for each friend in a room */ scenes: Scene[]; /** loose things that stand before everyone */ front?: Item[]; lines: Placed[]; /** the name cards and the names on them */ plates?: string; tags?: Placed[]; credit: boolean; cy?: number }
export const FPS = 30, FRAMES = LOOP * FPS
const TAU = Math.PI * 2, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), bell = (a: number, b: number, t: number) => (t > a && t < b ? Math.sin((Math.PI * (t - a)) / (b - a)) : 0), soft = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u) }

// ---------- what he does ----------
const SPIN = [1.55, 3.55] as const
/** His part, second by second: he hops, turns once all the way round to show what is on his back, lands, and waves. */
const act = (t0: number, late: number, high: boolean, faceful: boolean): { a: number; p: Pose; land: number } => {
  const t = (((t0 - late) % LOOP) + LOOP) % LOOP, u = clamp((t - SPIN[0]) / (SPIN[1] - SPIN[0])), e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, v = u > 0 && u < 1 ? (u < 0.5 ? 4 * u * u : 4 * (1 - u) ** 2) : 0
  const hop = bell(0.3, 0.74, t) * 44 + bell(1.6, 2.0, t) * 26 + bell(3.5, 3.98, t) * 40, br = Math.sin((TAU * t * 2) / LOOP)
  const squash = br * 0.006 - 0.055 * bell(0.12, 0.34, t) + 0.045 * bell(0.32, 0.62, t) - 0.06 * bell(0.72, 0.98, t) - 0.04 * bell(1.42, 1.62, t) + 0.05 * bell(3.5, 3.8, t) - 0.07 * bell(3.96, 4.24, t)
  const hello = soft(0.35, 0.6, t) * (1 - soft(1.25, 1.5, t)) + soft(4.05, 4.35, t) * (1 - soft(5.45, 5.8, t)), wag = Math.sin(TAU * 2.4 * (t - 0.4)), lag = -15 * v + 7 * bell(3.45, 3.85, t), look = Math.sin((TAU * t) / LOOP + 0.6) * 7
  const shut = (at: number) => clamp(1 - Math.abs(t - at) / 0.085)
  return {
    a: 360 * e, land: bell(0.74, 1.1, t) + bell(3.98, 4.5, t),
    p: { hop, squash, lean: 0, sway: lag * 0.1 + Math.sin((TAU * t * 2) / LOOP + 1) * 0.7, yaw: (look + lag) * (faceful ? 0.35 : 1), pitch: br * 0.7 - 3 * bell(3.4, 4.4, t), roll: (Math.sin((TAU * t) / LOOP) * 1.4 + hello * wag * 1.2) * (faceful ? 0.4 : 1), blink: Math.max(shut(1.02), shut(2.6), shut(4.55), shut(5.62)), armL: br * 1.6 - lag * 0.3 + 10 * bell(0.3, 0.8, t) + 9 * bell(3.5, 4.1, t), armR: br * 1.6 + lag * 0.3 + hello * ((high ? 5 : 34) + wag * (high ? 12 : 15)) + 8 * bell(3.5, 4.1, t), reach: 0, tail: Math.sin((TAU * t * 3) / LOOP) * 2.4 - lag * 0.9 }
  }
}

// ---------- cut-outs ----------
type Cel = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number }
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c }
/** Leaves out the empty edges, so a sky full of baubles stays quick to paint. */
const trim = (c: HTMLCanvasElement, x: number, y: number, k: number): Cel => {
  const { width: w, height: h } = c, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data; let l = w, r = 0, t = h, b = 0
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (d[(j * w + i) * 4 + 3] > 3) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; if (j > b) b = j }
  if (r < l) return { c: sheet(1, 1), x: 0, y: 0, w: 1, h: 1 }
  l = Math.max(0, l - 2); t = Math.max(0, t - 2); r = Math.min(w, r + 4); b = Math.min(h, b + 4); const o = sheet(r - l, b - t); o.getContext('2d')!.drawImage(c, -l, -t); return { c: o, x: x + l / k, y: y + t / k, w: (r - l) / k, h: (b - t) / k }
}
const HALF = 140
const cels = async (items: Item[]) => {
  const made = new Map<string, Promise<Cel>>(), out = new Map<string, Cel>()
  await Promise.all(items.map(async i => {
    const k = Math.min(3, Math.max(0.35, i.s * base(i.k))), q = Math.ceil(k * 5) / 5, key = [i.k, i.c, i.fr, i.img, q].join()
    let j = made.get(key)
    if (!j) {
      j = (async () => {
        const c = sheet(HALF * 2 * q, HALF * 2 * q), x = c.getContext('2d', { willReadFrequently: true })!; x.setTransform(q, 0, 0, q, HALF * q, HALF * q); const put = async (a: string) => { if (a) x.drawImage(await bits(a, -HALF, -HALF, HALF * 2, HALF * 2, q), -HALF, -HALF, HALF * 2, HALF * 2) }
        if (i.k !== 'photo') await put(itemBody(i))
        else { const f = frameArt(i.fr ?? 'ball', i.c), src = photo(i.img); await put(shade(i.k) + f.back); if (src) { const im = await load(src), [bx, by, bw, bh] = f.box, s = Math.min(im.naturalWidth / bw, im.naturalHeight / bh); x.save(); x.clip(new Path2D(f.clip)); x.drawImage(im, (im.naturalWidth - bw * s) / 2, (im.naturalHeight - bh * s) / 2, bw * s, bh * s, bx, by, bw, bh); x.restore() } await put(f.front) }
        return trim(c, -HALF, -HALF, q)
      })(); made.set(key, j)
    }
    out.set(i.id, await j)
  }))
  return out
}

// ---------- weather ----------
const flake = (() => { let c: HTMLCanvasElement | null = null; return () => { if (!c) { c = sheet(64, 64); const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.62, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) } return c } })()
/** Three sheets of snow, each as tall as it falls in one round, so the last flake lands where the first one started. */
const SNOW = [{ tall: 520, n: 12, r: [2.6, 5], o: 0.8, seed: 77, near: false }, { tall: 760, n: 13, r: [4.4, 8], o: 0.85, seed: 79, near: false }, { tall: 1180, n: 6, r: [8, 14.5], o: 0.72, seed: 78, near: true }]
const snowfall = (c: CanvasRenderingContext2D, t: number, near: boolean, heavy: boolean) => {
  for (const L of SNOW) {
    if (L.near !== near) continue; const r = rnd(L.seed), n = heavy ? Math.round(L.n * 2.2) : L.n; c.globalAlpha = L.o
    for (let i = 0; i < n; i++) { const x0 = -60 + r() * (W + 120), y0 = r() * L.tall, s = L.r[0] + r() * (L.r[1] - L.r[0]), ph = r() * TAU, w = 8 + r() * 26, k = r() > 0.5 ? 1 : 2, y = (y0 + (L.tall * t) / LOOP) % L.tall; for (let q = y - 20; q < H + 20; q += L.tall) { const x = x0 + Math.sin((TAU * k * t) / LOOP + ph + q * 0.004) * w; c.drawImage(flake(), x - s, q - s, s * 2, s * 2) } }
  }
  c.globalAlpha = 1
}
const glint = (() => { const m = new Map<string, HTMLCanvasElement>(); return (col: string) => { let c = m.get(col); if (!c) { c = sheet(96, 96); const x = c.getContext('2d')!, g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.18, col + 'D9'); g.addColorStop(0.5, col + '40'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); m.set(col, c) } return c } })()
const spot = (c: CanvasRenderingContext2D, col: string, x: number, y: number, r: number, a: number) => { if (a > 0.015) { c.globalAlpha = Math.min(1, a); c.drawImage(glint(col), x - r, y - r, r * 2, r * 2) } }

// ---------- the light that climbs the tree ----------
const CLIMB = [0.7, 3.3] as const, TURNS = 3.4
/** Where the ribbon of light is at `v` (0 the skirt, 1 the tip), and whether that is on our side of the tree. */
const helix = (T: Tree, v: number) => { const a = v * TURNS * TAU + 0.6, e = edge(T.shape, clamp(1.02 - v * 1.0), T.a), z = Math.cos(a), r = e.hw * 1.04 + 16; return { x: e.cx + Math.sin(a) * r, y: e.y + 18 + z * (14 + r * 0.13), z } }
const DUST = (() => { const r = rnd(5); return Array.from({ length: 190 }, (_, i) => ({ v: i / 190, dx: (r() - 0.5) * 34, dy: (r() - 0.5) * 26, s: 5 + r() * 11, life: 0.7 + r() * 1.1, p: r() * TAU, c: ['#FFD77E', '#FFF1C4', '#FFC2D6'][Math.floor(r() * 2.6)] })) })()
const ribbon = (c: CanvasRenderingContext2D, T: Tree, t: number, front: boolean) => {
  const span = CLIMB[1] - CLIMB[0], head = (t - CLIMB[0]) / span; if (head < 0 || t > CLIMB[1] + 1.9) return
  c.save(); c.translate(T.x * W, T.y * H); c.scale(T.s, T.s); c.globalCompositeOperation = 'lighter'
  for (const d of DUST) { const age = t - CLIMB[0] - d.v * span; if (age < 0 || age > d.life) continue; const q = helix(T, d.v); if (q.z >= 0 !== front) continue; const u = age / d.life, far = 0.55 + 0.45 * (q.z * 0.5 + 0.5); spot(c, d.c, q.x + d.dx * (0.3 + u), q.y + d.dy * (0.3 + u) + 70 * u * u, d.s * (1.15 - u * 0.5) * far * 1.6, (1 - u) ** 1.2 * far * (0.7 + 0.3 * Math.sin(age * 22 + d.p))) }
  if (head <= 1) for (let i = 0; i < 16; i++) { const v = head - i * 0.0065; if (v < 0) break; const q = helix(T, v); if (q.z >= 0 === front) spot(c, i ? '#FFD77E' : '#FFF1C4', q.x, q.y, (34 - i * 1.7) * (0.8 + 0.2 * q.z), 0.95 * (1 - i / 16)) }
  c.restore()
}
/** `day`: against a pale sky the same light would burn the star away. */
const crown = (c: CanvasRenderingContext2D, T: Tree, t: number, day: boolean) => {
  const k = (day ? 0.42 : 1) * bell(CLIMB[1] - 0.12, CLIMB[1] + 1.5, t) ** 0.8, calm = 0.24 + 0.1 * Math.sin((TAU * 2 * t) / LOOP), [x, y] = tip(T.shape, T.a); c.save(); c.translate(T.x * W + x * T.s, T.y * H + (y - 20) * T.s); c.scale(T.s, T.s); c.globalCompositeOperation = 'lighter'
  spot(c, '#FFD77E', 0, 0, 120 + 190 * k, calm + 0.55 * k); if (k > 0.02) { c.rotate(t * 0.35); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); const g = c.createLinearGradient(0, 0, 0, -(120 + (i % 2) * 90) * (0.5 + k * 0.6)); g.addColorStop(0, `rgba(255,240,196,${(0.5 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,215,126,0)'); c.fillStyle = g; c.globalAlpha = 1; c.beginPath(); c.moveTo(-9, 0); c.lineTo(0, -(120 + (i % 2) * 90) * (0.5 + k * 0.6)); c.lineTo(9, 0); c.fill() } } c.restore()
}

// ---------- the set ----------
const PETS = new Set(['penguin', 'cat', 'bear', 'babysnow'])
export type Film = { /** Paints the moment `t` (seconds) over the whole canvas. */ paint: (c: CanvasRenderingContext2D, t: number) => void; free: () => void }
/** Everything that will be needed, made ready before the first frame. */
export const stage = async (cut: Cut): Promise<Film> => {
  const year = skyYear(cut.scenes.filter(s => s.mode !== 'tree').map(s => s.man), cut.scenes.flatMap(s => s.items))
  const [bg, mod] = await Promise.all([load(asset(`bg/${cut.bg}.webp`)), three(), loadFonts([...new Set(['Marhey', ...cut.lines.map(l => l.font)])])])
  const back = sheet(1600, H); back.getContext('2d')!.drawImage(bg, 0, 0, 1600, H)
  const words = sheet(W, H), wc = words.getContext('2d')!; if (cut.plates) wc.drawImage(await bits(cut.plates, 0, 0, W, H, 1), 0, 0, W, H); cut.lines.forEach(l => drawText(wc, l)); cut.tags?.forEach(l => drawText(wc, l)); if (cut.credit) sign(wc, cut.bg, cut.cy, cut.lines)
  const sets = await Promise.all(cut.scenes.map(async (s, n) => {
    const hasTree = s.mode !== 'man', hasMan = s.mode !== 'tree', items = s.items.filter(i => !i.h), L = layers(s), cel = await cels(items)
    let fir: HTMLCanvasElement | null = null; if (hasTree) { const art = `<g transform="${treeTransform(s.tree)}">${tree(s.tree)}</g>`; fir = sheet(W, H); fir.getContext('2d')!.drawImage(await settle(await bits(art, 0, 0, W, H, 1)), 0, 0, W, H) }
    const man: Actor | null = hasMan ? await mod.actor(s.man, s.man.s, cut.bg) : null, B = bodyOf(s.man), rx = B.balls[0][2] * B.k * 1.16
    return { s, n, L, cel, fir, man, rx, pins: items.filter(i => i.m && !i.t), lamps: hasTree ? twinkleSpots(s.tree) : [], /** pins on the face do not follow every nod, so the nods stay small */ faceful: items.some(i => i.m && (i.y - s.man.y) * H < B.neck.y * B.k * s.man.s) }
  }))
  const front = (cut.front ?? []).filter(i => !i.h), near = await cels(front)
  const put = (c: CanvasRenderingContext2D, q: Cel | undefined, i: Item, turn = 0, up = 0) => { if (!q) return; const k = i.s * base(i.k); c.save(); c.translate(i.x * W, i.y * H - up); c.rotate((i.r * Math.PI) / 180); c.scale(i.f ? -k : k, k); if (turn) { c.translate(0, -54); c.rotate((turn * Math.PI) / 180); c.translate(0, 54) } c.drawImage(q.c, q.x, q.y, q.w, q.h); c.restore() }
  const paint = (c: CanvasRenderingContext2D, t: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'
    // the smallest breath of the camera; the words stay where they are
    const z = 1 + 0.012 * (1 - Math.cos((TAU * t) / LOOP)); c.save(); c.translate(540, 1500); c.scale(z, z); c.translate(-540, -1500)
    c.drawImage(back, -260, 0); if (cut.bg === 'eve') fire(c, t, year)
    const snowy = cut.snow !== 'none' && cut.bg !== 'room'; if (snowy) snowfall(c, t, false, cut.snow === 'heavy')
    for (const q of sets) {
      const { s, L, cel, man } = q, late = q.n * 0.17, sw = (i: Item) => (i.k === 'balloon' ? 3.2 : 1.7) * Math.sin((TAU * 2 * t) / LOOP + i.x * 19 + i.y * 23), idle = (i: Item) => (PETS.has(i.k) ? 13 * bell(0.5, 0.86, t) + 11 * bell(4.0, 4.36, t) + 11 * bell(4.42, 4.76, t) : 0)
      for (const i of L.behind) put(c, cel.get(i.id), i, i.k === 'balloon' ? sw(i) : 0, idle(i))
      if (q.fir) {
        for (const i of L.treeBack) put(c, cel.get(i.id), i)
        ribbon(c, s.tree, t, false); c.drawImage(q.fir, 0, 0)
        c.save(); c.translate(s.tree.x * W, s.tree.y * H); c.scale(s.tree.s, s.tree.s); c.globalCompositeOperation = 'lighter'; for (const l of q.lamps) spot(c, l.cold ? '#CFEFFF' : '#FFD98A', l.x, l.y, 54, 0.62 * Math.max(0, Math.sin((TAU * (2 + (l.i % 2)) * t) / LOOP + l.i * 1.9)) ** 1.5); c.restore()
        for (const i of L.treeFront) put(c, cel.get(i.id), i, sw(i)); ribbon(c, s.tree, t, true); if (s.tree.topper !== 'none') crown(c, s.tree, t, !['eve', 'night', 'room'].includes(cut.bg))
      }
      if (man) {
        const { a, p, land } = act(t, late, s.man.arms === 'wave' || s.man.arms === 'cheer', q.faceful), m = { ...s.man, a: s.man.a + a }, k = s.man.s, X = m.x * W, Y = m.y * H, sq = 1 + p.squash
        // what is pinned on him hops, squashes and leans with him
        const seen = q.pins.map(i => { const v = see(i, { mode: s.mode, tree: s.tree, man: m }); return { ...v, x: (X + ((v.x * W - X) / Math.sqrt(sq))) / W, y: (Y + (v.y * H - Y) * sq - p.hop * k) / H } }), pins = (front: boolean) => { c.save(); c.translate(X, Y); c.rotate((-p.sway * Math.PI) / 180); c.translate(-X, -Y); for (const i of seen) if (i.z >= 0 === front && i.z > -0.42) put(c, cel.get(i.id), i); c.restore() }
        const g = 1 - p.hop / 190; c.save(); c.translate(X, Y); c.scale(k * g, k * g); c.translate(0, 3); c.scale(1, 0.16); const sh = c.createRadialGradient(0, 0, 0, 0, 0, q.rx); sh.addColorStop(0, `rgba(53,100,137,${0.5 * g})`); sh.addColorStop(0.6, `rgba(53,100,137,${0.26 * g})`); sh.addColorStop(1, 'rgba(53,100,137,0)'); c.fillStyle = sh; c.beginPath(); c.arc(0, 0, q.rx, 0, TAU); c.fill(); c.restore()
        pins(false); man.draw(m.a, p); c.drawImage(man.c, X + man.q.x * k, Y + man.q.y * k, man.q.w * k, man.q.h * k); pins(true)
        if (land > 0.02) puffs(c, X, Y, q.rx * k, (((t - late) % LOOP) + LOOP) % LOOP)
      }
      for (const i of L.free) put(c, cel.get(i.id), i, i.k === 'balloon' ? sw(i) : 0, idle(i))
    }
    for (const i of front) put(c, near.get(i.id), i)
    if (snowy) snowfall(c, t, true, cut.snow === 'heavy'); c.restore(); c.drawImage(words, 0, 0)
  }
  return { paint, free: () => sets.forEach(q => q.man?.free()) }
}
/** Snow kicked up where he lands. */
const KICK = (() => { const r = rnd(9); return Array.from({ length: 22 }, (_, i) => ({ d: i % 2 ? 1 : -1, v: 0.5 + r() * 0.75, u: 60 + r() * 130, s: 7 + r() * 13, w: 0.75 + r() * 0.25 })) })()
const puffs = (c: CanvasRenderingContext2D, x: number, y: number, r: number, t: number) => { for (const at of [0.74, 3.98]) { const age = t - at; if (age < 0 || age > 0.62) continue; const u = age / 0.62; for (const k of KICK) { const s = k.s * (1 - u * 0.5); c.globalAlpha = (1 - u) ** 1.4 * 0.95; c.drawImage(flake(), x + k.d * r * (0.62 + k.v * u * 0.72) - s, y - 4 - (k.u * u - 190 * u * u) - s, s * 2, s * 2) } } c.globalAlpha = 1 }

// ---------- the camera ----------
const PROFILES = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.42001f']
const SIZES: [number, number, number][] = [[1080, 1920, 7_000_000], [720, 1280, 4_200_000]]
let found: Promise<VideoEncoderConfig | null> | null = null
/** The finest film this device can make by itself, or null. Asked once. */
export const lens = () => (found ??= (async () => {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return null
  for (const [width, height, bitrate] of SIZES) for (const codec of PROFILES) { const c: VideoEncoderConfig = { codec, width, height, bitrate, framerate: FPS, latencyMode: 'quality', avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c } catch { /* the next one, then */ } }
  return null
})())
/** Shoots the whole film. `onFrame` sees every picture as it is taken, with how far along we are; return false from it to stop. */
export const shootFilm = async (cut: Cut, onFrame: (c: HTMLCanvasElement, done: number) => boolean): Promise<Blob | null> => {
  const cfg = await lens(); if (!cfg) throw new Error('no encoder')
  const film = await stage(cut), c = sheet(cfg.width, cfg.height), x = c.getContext('2d', { alpha: false })!, big = cfg.width === W ? null : sheet(W, H), bx = big?.getContext('2d', { alpha: false }) ?? x, shots: Shot[] = []
  let avcC: Uint8Array | null = null, look: Look | null = null, bad: unknown = null
  const enc = new VideoEncoder({ output: (k, m) => { const d = new Uint8Array(k.byteLength); k.copyTo(d); shots.push({ data: d, key: k.type === 'key', at: k.timestamp }); const e = m?.decoderConfig; if (e?.description) { avcC = e.description instanceof ArrayBuffer ? new Uint8Array(e.description) : new Uint8Array((e.description as ArrayBufferView).buffer, (e.description as ArrayBufferView).byteOffset, (e.description as ArrayBufferView).byteLength).slice(); look = (e.colorSpace as Look) ?? null } }, error: e => { bad = e } })
  try {
    enc.configure(cfg)
    for (let i = 0; i < FRAMES; i++) {
      film.paint(bx, i / FPS); if (big) { x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, c.width, c.height) }
      const f = new VideoFrame(c, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: i % FPS === 0 }); f.close(); if (bad) throw bad
      if (!onFrame(c, (i + 1) / FRAMES)) return null
      // let the page breathe, and never let more than a few pictures wait for the encoder
      await new Promise(r => setTimeout(r, 0)); while (enc.encodeQueueSize > 4 && !bad) await new Promise(r => setTimeout(r, 4))
    }
    await enc.flush(); if (bad || !avcC || shots.length !== FRAMES) throw bad ?? new Error('film')
    return mp4(shots, { w: cfg.width, h: cfg.height, fps: FPS, avcC, look })
  } finally { film.free(); if (enc.state !== 'closed') enc.close() }
}
export { BEST }
