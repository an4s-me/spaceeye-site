import { useEffect, useMemo, useRef, useState } from 'react'
import { BRIDGE, CITY, FORDS, FORD_W, placeOf, STREAM, WALLS } from '../../shared/city'
import { RULES, War as Match, type Snap, type WarInfo } from '../../shared/war'
import type { WarLine } from '../net'
import { ls } from '../store'
import type { Key } from '../i18n'
import { canTown, HeadArt, Ico } from '../ui/bits'
import type { Hud, Tag, TreeArt, World as WorldT } from './world'
import { hush, muted, play, setMuted, still, tune, unlock } from './sound'

type Props = { info: WarInfo; you: string; line: WarLine; hue: (id: string) => string; tree: () => Promise<TreeArt | null>; t: (k: Key) => string; stroll?: boolean; /** counts presses of the phone's Back button */ backs?: number; lost?: boolean; result?: React.ReactNode; onLeave: () => void }
const CODES: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
const tierOf = (): 0 | 1 | 2 => { const q = /[?&]tier=([012])/.exec(location.search); if (q) return +q[1] as 0 | 1 | 2; const n = navigator as Navigator & { deviceMemory?: number }, c = n.hardwareConcurrency ?? 4, m = n.deviceMemory ?? 4; return c <= 2 || m <= 2 ? 0 : matchMedia('(pointer: coarse)').matches ? 1 : 2 }

/** The safe answer is the one under the finger. A steady function, or every redraw would pull the focus back. */
const ask = (e: HTMLDivElement | null) => { e?.querySelector<HTMLElement>('.quiet')?.focus({ preventScroll: true }) }

/** The match on this screen: the town, the thumbs, and what must be read at a glance. */
export const War = ({ info, you, line, hue, tree, t, stroll, backs = 0, lost, result, onLeave }: Props) => {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), W = useRef<WorldT | null>(null), [state, setState] = useState<'load' | 'on' | 'no'>('load'), [tries, setTries] = useState(0), [hud, setHud] = useState<Hud | null>(null), [quiet, setQuiet] = useState(muted), [map, setMap] = useState(() => ls.get('thaljati:map') !== '0'), [place, setPlace] = useState(''), [pops, setPops] = useState<{ n: number; x: number; y: number; d: number; mine: boolean }[]>([]), [watch, setWatch] = useState(''), [askOut, setAskOut] = useState(false), [taught, setTaught] = useState(false)
  const tags = useRef(new Map<string, HTMLDivElement>()), bars = useRef(new Map<string, HTMLElement>()), mini = useRef<HTMLCanvasElement>(null), stick = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), H = useRef<Hud | null>(null), filming = useRef(true), [film, setFilm] = useState(true)
  const keys = useRef(new Set<string>()), joy = useRef<{ id: number; x: number; y: number; dx: number; dy: number } | null>(null), fire = useRef<{ id: number; x: number; y: number; a: number | null; t: number; key?: boolean } | null>(null), seq = useRef(1), sent = useRef({ x: 0, y: 0, t: 0, zero: 0 })
  const fighter = info.looks.some(l => l.id === you), mine = hud?.rows.find(r => r.id === you), playing = fighter && !mine?.out && info.phase !== 'done', calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []), nameOf = (id: string) => info.looks.find(l => l.id === id)?.name ?? ''
  const Playing = useRef(playing); Playing.current = playing
  /** Escape closes what is open; during a round it asks before leaving. */
  const Esc = useRef<() => boolean>(() => false); Esc.current = () => { if (askOut) { setAskOut(false); return true } if (playing && !stroll && !result) { setAskOut(true); return true } return false }
  const letGo = () => { keys.current.clear(); joy.current = null; fire.current = null; W.current?.aim(null); stick.current?.classList.remove('on') }
  const throwNow = (a: number | null) => { const w = W.current; if (!w || !Playing.current || !w.ready || H.current?.phase !== 'play') return false; const q = a ?? w.target(); w.threw(q); line.toss(q); btn.current?.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1)' }], { duration: 160 }); return true }

  useEffect(() => {
    let on = true, raf = 0, world: WorldT | null = null, last = performance.now(), hudAt = 0, slow = 0, n = 0, before = 0, capped = false; const early: Snap[] = []
    line.onSnap(s => { if (world) world.snap(s); else { early.push(s); if (early.length > 30) early.shift() } })
    const size = () => { const b = box.current; if (b && world) world.size(b.clientWidth, b.clientHeight) }
    void (async () => {
      try {
        const tier = tierOf(), [[{ World }, kit], art] = await Promise.all([import('./world').then(async m => [m, await m.loadKit(tier === 0)] as const), tree()]); if (!on) return
        world = new World(cv.current!, info, you, hue, kit, art, line.ping, play, calm, tier); W.current = world; tune(true); size(); early.forEach(s => world!.snap(s)); early.length = 0
        world.onHit = e => { if (!e.d || (e.by !== you && e.to !== you)) return; const p = tagAt.get(e.to); if (!p) return; const q = { n: Date.now() + Math.random(), x: p.x, y: p.y - 30, d: e.d, mine: e.to === you }; setPops(l => [...l.slice(-5), q]); setTimeout(() => on && setPops(l => l.filter(z => z.n !== q.n)), 800) }
        setState('on'); line.here(); (window as unknown as { __war?: object }).__war = { world, hud: () => H.current }
      } catch { if (on) { setState('no'); setFilm(false) } }
    })()
    const tagAt = new Map<string, Tag>(), ro = new ResizeObserver(size); if (box.current) ro.observe(box.current)
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); if (!world) return; const ms = now - last; last = now
      // thumbs and keys become one wish, sent when it changes and kept alive while held
      let x = 0, y = 0; if (Playing.current) { if (joy.current) { const l = Math.hypot(joy.current.dx, joy.current.dy), k = Math.min(1, (l - 7) / 39) /* from a standstill at the edge of the dead zone, not a jump */; if (l > 7) { x = (joy.current.dx / l) * k; y = (joy.current.dy / l) * k } } for (const c of keys.current) { const d = CODES[c]; if (d) { x += d[0]; y += d[1] } } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } }
      world.steer(x, y); const s = sent.current, moved = Math.abs(s.x - x) + Math.abs(s.y - y) > 0.06, still = !x && !y; if (Playing.current && ((moved && now - s.t > 40) || (!still && now - s.t > 150) || (still && s.zero < 3 && now - s.t > 60))) { line.steer(++seq.current, x, y); sent.current = { x, y, t: now, zero: still ? s.zero + 1 : 0 } }
      const f = fire.current; if (f && (f.key || f.a === null) && now - f.t > 170) throwNow(null)
      const r = world.frame(ms), dark = world.tale < 0.86; if (dark !== filming.current) { filming.current = dark; setFilm(dark) } for (const q of r.tags) { tagAt.set(q.id, q); const el = tags.current.get(q.id); if (!el) continue; el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; const k = q.edge === null ? 'here' : q.id === you ? 'gone' : 'far'; if (el.dataset.k !== k) el.dataset.k = k; if (q.edge !== null) el.style.setProperty('--a', `${q.edge}deg`) }
      if (r.hud) { const was = H.current; H.current = r.hud; if (was?.phase === 'count' && Math.ceil(was.left) !== Math.ceil(r.hud.left) && r.hud.left <= 3 && r.hud.phase === 'count') play('beep'); tune(true, r.hud.phase === 'play' && r.hud.left < 22 && !stroll ? 1 : 0); if (r.hud.phase === 'play' && was && Math.ceil(was.left) !== Math.ceil(r.hud.left) && r.hud.left <= 5 && !stroll) play('beep'); btn.current?.style.setProperty('--cd', String(r.hud.cd)); for (const q of r.hud.rows) bars.current.get(q.id)?.style.setProperty('--hp', String(q.hp / RULES.energy)); if (now - hudAt > 120 || was?.phase !== r.hud.phase) { hudAt = now; setHud(r.hud); drawMini(); const p = world.at(world.watch || you); if (p) setPlace(placeOf(p.x, p.y)) } }
      // a phone that cannot keep up gets fewer pixels, never fewer rules; if fewer pixels change nothing (a browser held at 30, a phone saving power) it gets them back
      slow += (Math.min(ms, 200) - slow) * 0.05; if (++n > 90 && slow > 30 && !capped) { if (before && slow > before * 0.9) { world.sharp(true); capped = true } else { before = slow; world.sharp(false) } n = 0 }
    }
    raf = requestAnimationFrame(loop)
    const drawMini = () => {
      const c = mini.current, g = c?.getContext('2d'); if (!c || !g || !world) return; const k = c.width / CITY.w; g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#9DBCE2'; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, c.width, c.height, 14); else g.rect(0, 0, c.width, c.height) /* Safari before 16 */; g.fill(); g.save(); g.clip(); g.fillStyle = '#5E97CC'; g.fillRect(0, (STREAM.y - STREAM.h / 2) * k, c.width, STREAM.h * k); g.fillStyle = '#C9DDF4'; for (const f of FORDS) g.fillRect((f - FORD_W / 2) * k, (STREAM.y - STREAM.h / 2) * k, FORD_W * k, STREAM.h * k); g.fillStyle = '#8A5A3C'; g.fillRect((BRIDGE.x - BRIDGE.w / 2) * k, (STREAM.y - 100) * k, BRIDGE.w * k, 200 * k)
      for (const o of WALLS) { if (o.k === 'stream' || o.k === 'lamp') continue; g.fillStyle = { house: '#B9774C', stall: '#C93F42', palm: '#2F6A54', tree: '#1D6B4C', gift: '#E2A53A', fountain: '#6FA9D8', fort: '#F4F9FF', mound: '#F4F9FF', rail: '#fff' }[o.k as 'house'] ?? '#fff'; if (o.t === 'r') g.fillRect((o.x - o.w / 2) * k, (o.y - o.h / 2) * k, o.w * k, o.h * k); else { g.beginPath(); g.arc(o.x * k, o.y * k, Math.max(2.5, o.r * k), 0, 7); g.fill() } }
      const s = world.spots(); for (const [, x, y] of s.k) { g.fillStyle = '#16A3E8'; g.save(); g.translate(x * k, y * k); g.rotate(0.785); g.fillRect(-4, -4, 8, 8); g.restore() } for (const f of s.f) { g.fillStyle = hue(f.id); g.strokeStyle = '#fff'; g.lineWidth = f.id === you ? 4 : 2; g.beginPath(); g.arc(f.x * k, f.y * k, f.id === you ? 8 : 6, 0, 7); g.fill(); g.stroke() } g.restore()
    }
    // a button reached with Tab keeps its own Space and Enter; one that was only clicked does not steal the throw
    const own = () => !!document.activeElement?.matches('button:focus-visible, [role=dialog] button, .podium button')
    const kd = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return; unlock()
      if (e.code === 'Escape') { if (Esc.current()) e.preventDefault(); return }
      if (CODES[e.code]) { keys.current.add(e.code); e.preventDefault() }
      if (e.code === 'Space' && !own()) { e.preventDefault(); if (!e.repeat && !fire.current) { throwNow(null); fire.current = { id: -1, x: 0, y: 0, a: null, t: performance.now(), key: true } } }
    }
    const ku = (e: KeyboardEvent) => { keys.current.delete(e.code); if (e.code === 'Space' && fire.current?.key) { fire.current = null; e.preventDefault() } }, hide = () => { still(document.hidden); if (document.hidden) letGo() }
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', letGo); document.addEventListener('visibilitychange', hide)
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); line.onSnap(null); hush(); world?.free(); W.current = null; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', letGo); document.removeEventListener('visibilitychange', hide) }
  }, [info.id, tries])
  useEffect(() => { if (!backs) return; if (playing && !stroll) setAskOut(q => !q); else onLeave() }, [backs])
  useEffect(() => { const w = W.current; if (!w) return; const up = info.looks.filter(l => !hud?.rows.find(r => r.id === l.id)?.out); w.watch = playing ? '' : watch && up.some(l => l.id === watch) ? watch : up[0]?.id ?? '' }, [playing, watch, hud, state])
  useEffect(() => { if (!playing || askOut) letGo() }, [playing, askOut])
  useEffect(() => { W.current?.setCrown(info.result?.winner ?? null) }, [info.result, state])
  useEffect(() => { if (info.phase === 'done' && info.result) play(info.result.winner === you ? 'win' : 'end') }, [info.phase])

  // left half of the glass moves, wherever the thumb lands
  const jd = (e: React.PointerEvent) => { unlock(); setTaught(true); if (!playing) return; if (e.pointerType === 'mouse') { const p = W.current?.at(); if (!p) return; const b = box.current!.getBoundingClientRect(), g = W.current!.ground(e.clientX - b.left, e.clientY - b.top); throwNow((Math.atan2(g.y - p.y, g.x - p.x) * 180) / Math.PI); return } if (joy.current) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); const b = box.current!.getBoundingClientRect(); joy.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const s = stick.current!; s.style.left = `${Math.max(66, e.clientX - b.left)}px`; s.style.top = `${Math.min(b.height - 66, e.clientY - b.top)}px`; s.classList.add('on'); s.style.setProperty('--x', '0px'); s.style.setProperty('--y', '0px') }
  const jm = (e: React.PointerEvent) => { const j = joy.current; if (!j || j.id !== e.pointerId) return; let dx = e.clientX - j.x, dy = e.clientY - j.y; const l = Math.hypot(dx, dy); if (l > 62) { j.x += dx * (1 - 62 / l); j.y += dy * (1 - 62 / l); dx *= 62 / l; dy *= 62 / l } j.dx = dx; j.dy = dy; const k = Math.min(1, 46 / Math.max(1, l)); stick.current!.style.setProperty('--x', `${dx * k}px`); stick.current!.style.setProperty('--y', `${dy * k}px`) }
  const ju = (e: React.PointerEvent) => { if (joy.current?.id === e.pointerId) { joy.current = null; const s = stick.current; s?.classList.remove('on'); s?.style.setProperty('--x', '0px'); s?.style.setProperty('--y', '0px') } }
  // right thumb: tap or hold throws at whoever is near; drag to aim yourself, let go to throw
  const fd = (e: React.PointerEvent) => { unlock(); setTaught(true); e.preventDefault(); e.stopPropagation(); if (fire.current) return; e.currentTarget.setPointerCapture(e.pointerId); fire.current = { id: e.pointerId, x: e.clientX, y: e.clientY, a: null, t: performance.now() }; throwNow(null) }
  const fm = (e: React.PointerEvent) => { const f = fire.current; if (!f || f.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.a = Math.hypot(dx, dy) > 20 ? ((Math.atan2(dy / 0.75, dx) * 180) / Math.PI + 360) % 360 : null; W.current?.aim(f.a) }
  const fu = (e: React.PointerEvent) => { const f = fire.current; if (!f || f.id !== e.pointerId) return; fire.current = null; W.current?.aim(null); if (f.a !== null && e.type === 'pointerup') throwNow(f.a) }
  const next = (d: number) => { const up = info.looks.filter(l => !hud?.rows.find(r => r.id === l.id)?.out), i = up.findIndex(l => l.id === (hud?.follow ?? watch)); if (up.length) setWatch(up[(i + d + up.length) % up.length].id) }
  const s = hud ? Math.ceil(hud.left) : RULES.round, rtl = document.documentElement.dir === 'rtl'
  return <main className={'war' + (playing ? ' live' : '') + (stroll ? ' walk' : '') + (film ? ' film' : '')} ref={box} data-phase={hud?.phase ?? 'load'} onContextMenu={e => e.preventDefault()}>
    <canvas ref={cv} key={tries} aria-label={t('city')} role="img" />
    <div className="glass" onPointerDown={jd} onPointerMove={jm} onPointerUp={ju} onPointerCancel={ju} onLostPointerCapture={ju} />
    <div className="tags" aria-hidden="true">{state === 'on' ? info.looks.map(l => { const r = hud?.rows.find(q => q.id === l.id); return <div key={l.id} className={(l.id === you ? 'me' : '') + (r?.out ? ' out' : '')} ref={e => { if (e) tags.current.set(l.id, e); else tags.current.delete(l.id) }} style={{ ['--hue' as string]: hue(l.id) }}><i className="ptr" /><b dir="auto">{l.name}</b>{r?.out || stroll ? null : <u ref={e => { if (e) bars.current.set(l.id, e); else bars.current.delete(l.id) }} />}</div> }) : null}{pops.map(p => <em key={p.n} className={p.mine ? 'ow' : ''} style={{ left: p.x, top: p.y }} dir="ltr">{p.mine ? `−${p.d}` : `+${p.d}`}</em>)}</div>
    <header><button className="rb" aria-label={t(stroll ? 'close' : 'warOut')} title={t(stroll ? 'close' : 'warOut')} onClick={() => (stroll || !playing ? onLeave() : setAskOut(true))}><Ico n="out" /></button>
      <div className="clock">{stroll ? <b>{t('city')}</b> : <b className={hud?.phase === 'play' && s <= 10 ? 'hot' : ''} dir="ltr">{hud?.phase === 'count' ? RULES.round : s}</b>}{place ? <small>{t(`pl_${place}` as Key)}</small> : null}</div>
      <button className="rb" aria-label={t('sound')} aria-pressed={!quiet} onClick={() => { unlock(); setMuted(!quiet); setQuiet(!quiet) }}><Ico n={quiet ? 'mute' : 'sound'} /></button><button className="rb" aria-label={t('miniMap')} aria-pressed={map} onClick={() => { ls.set('thaljati:map', map ? '0' : '1'); setMap(!map) }}><Ico n="map" /></button></header>
    {stroll ? null : <ol className="score" aria-label={t('points')}>{(hud?.rows ?? info.looks.map(l => ({ id: l.id, pts: 0, hp: 100, out: false, away: false }))).map(r => { const l = info.looks.find(q => q.id === r.id)!; return <li key={r.id} className={(r.id === you ? 'me' : '') + (r.out ? ' out' : '') + (r.away ? ' away' : '')} style={{ ['--hue' as string]: hue(r.id), ['--hp' as string]: r.hp / RULES.energy }} aria-label={`${l.name}: ${r.pts}`}><span><HeadArt m={l.man} /></span><b dir="ltr">{r.pts}</b></li> })}</ol>}
    {map ? <canvas ref={mini} className="minimap" width={204} height={156} aria-hidden="true" /> : null}
    <div className="stick" ref={stick} aria-hidden="true"><i /></div>
    {playing && state === 'on' ? <div className="hand"><button ref={btn} className="toss" aria-label={t('toss')} data-ice={mine && mine.ice > 0 ? '' : undefined} onPointerDown={fd} onPointerMove={fm} onPointerUp={fu} onPointerCancel={fu} onLostPointerCapture={fu}><span /></button>{mine && mine.ice ? <b dir="ltr">{t('iceN')} ×{mine.ice}</b> : null}</div> : null}
    {state === 'on' && (hud === null || hud.phase === 'count' || stroll) && !calm ? <div className="opening" aria-hidden="true"><b>{t('city')}</b><small>{t('cityNight')}</small></div> : null}
    {state === 'load' ? <p className="big" role="status">{t('cityLoad')}</p> : null}{state === 'no' ? <div className="big no" role="alert"><p>{t(canTown() ? 'cityFail' : 'no3d')}</p><div className="row">{canTown() ? <button className="felt" data-a="retry" onClick={() => { setState('load'); setFilm(true); filming.current = true; setTries(tries + 1) }}>{t('retry')}</button> : null}<button className="felt quiet" onClick={onLeave}>{t('back1')}</button></div></div> : null}
    {state === 'on' && hud?.phase === 'count' && !stroll ? hud.left > RULES.countdown - 0.05 ? <p className="big wait" role="status">{t('waitAll')}</p> : s > 3 ? null : <p className="count" key={s} aria-live="assertive" dir="ltr">{s}</p> : null}
    {state === 'on' && !taught && playing && (hud?.phase === 'count' || stroll) ? <p className="teach"><span className="touch">{t('howTouch')}</span><span className="keys">{t('howKeys')}</span></p> : null}
    {state === 'on' && !playing && info.phase !== 'done' ? <div className="follow"><button className="rb" aria-label={t('prevP')} onClick={() => next(-1)}><Ico n={rtl ? 'chright' : 'chleft'} /></button><p>{mine?.out ? <small>{t('youOut')}</small> : <small>{t('watching')}</small>}<b dir="auto">{nameOf(hud?.follow ?? '')}</b></p><button className="rb" aria-label={t('nextP')} onClick={() => next(1)}><Ico n={rtl ? 'chleft' : 'chright'} /></button></div> : null}
    {lost ? <p className="lost" role="alert">{t('offline')}</p> : null}
    {askOut ? <div className="ask" role="dialog" aria-modal="true" aria-label={t('warOutQ')} ref={ask}><b>{t('warOutQ')}</b><p>{t('warOutB')}</p><div className="row"><button className="felt" onClick={() => { setAskOut(false); onLeave() }}>{t('warOut')}</button><button className="felt quiet" onClick={() => setAskOut(false)}>{t('stay')}</button></div></div> : null}
    {result}
  </main>
}

/** The same town, the same walking and the same walls, alone and without a clock. */
export const useStroll = (on: boolean, look: WarInfo['looks'][number] | null) => useMemo(() => {
  if (!on || !look) return null; const m = new Match('stroll', [look], Math.random, true); let to: ((s: Snap) => void) | null = null, timer = 0, last = 0
  const line: WarLine = { onSnap: f => { to = f; clearInterval(timer); if (f) { last = performance.now(); timer = window.setInterval(() => { const n = performance.now(); let d = Math.min(0.25, (n - last) / 1000); last = n; for (; d > 0.0005; d -= 1 / 30) m.step(Math.min(d, 1 / 30)); to?.(m.snap()) }, 50) } }, steer: (n, x, y) => m.steer(look.id, n, x, y), toss: a => m.throwAt(look.id, a), quit: () => undefined, here: () => undefined, ping: () => 25 }
  return { info: m.info(), line }
}, [on])
