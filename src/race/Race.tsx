import { useEffect, useMemo, useRef, useState } from 'react'
import { KART, type RaceInfo, type RaceSnap } from '../../shared/race'
import { trackOf } from '../../shared/track'
import type { Key } from '../i18n'
import { ls } from '../store'
import { canTown, HeadArt, Ico } from '../ui/bits'
import { savedQuality, saveQuality, tierFor, type Quality } from '../war/quality'
import { muted, play, setMuted, setVolume, still, unlock, volume } from '../war/sound'
import { Aid } from './feel'
import type { RaceLine } from './line'
import { FAR, loadDrive, saveDrive, SIZE, type Drive } from './prefs'
import { RaceHelp, RaceOptions } from './Sheets'
import { bell, make, quiet, ride } from './sound'
import { Wheel } from './wheel'
import type { RaceHud, RaceWorld as WorldT } from './world'

export type Ghost = { lap: number; /** ten times a second: x, y, z, a×100 */ p: number[] }
export type Props = { info: RaceInfo; you: string; line: RaceLine; hue: (id: string) => string; t: (k: Key) => string; backs?: number; lost?: boolean; /** against the clock: my best lap drives along */ trial?: boolean; ghost?: Ghost | null; onLap?: (t: number, path: number[]) => void; onDone?: (total: number, best: number) => void; /** under the table of results */ foot?: React.ReactNode; onLeave: () => void }
export const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`
const ask = (e: HTMLDivElement | null) => { e?.querySelector<HTMLElement>('.quiet')?.focus({ preventScroll: true }) }
const RING = 2 * Math.PI * 46, STEP = 0.1, tipKey = 'thaljati:raced'
/** The road seen from above, drawn once; the dots are laid over it. */
const plan = (id: RaceInfo['track'], W: number, H: number) => { const T = trackOf(id), M = T.ribs[0]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const r of T.ribs) for (let i = 0; i < r.n; i++) { x0 = Math.min(x0, r.x[i]); x1 = Math.max(x1, r.x[i]); y0 = Math.min(y0, r.y[i]); y1 = Math.max(y1, r.y[i]) } const k = Math.min((W - 30) / (x1 - x0), (H - 30) / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2 - x0 * k, oy = (H - (y1 - y0) * k) / 2 - y0 * k, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.lineCap = g.lineJoin = 'round'; for (const [w, s] of [[13, 'rgba(16,32,70,.75)'], [7.5, '#fff']] as const) for (const r of [...T.ribs].reverse()) { g.lineWidth = r === M ? w : w * 0.62; g.strokeStyle = r === M || s !== '#fff' ? s : '#CFE2F6'; g.beginPath(); for (let i = 0; i < r.n; i += 3) g.lineTo(r.x[i] * k + ox, r.y[i] * k + oy); if (r === M) g.closePath(); g.stroke() } const q = T.point(0, T.start, 0); g.strokeStyle = '#C93F42'; g.lineWidth = 5; g.beginPath(); g.moveTo(q.x * k + ox - q.ty * 9, q.y * k + oy + q.tx * 9); g.lineTo(q.x * k + ox + q.ty * 9, q.y * k + oy - q.tx * 9); g.stroke(); return { c, at: (x: number, y: number) => [x * k + ox, y * k + oy] as const } }

/** One race on this screen: the track, the thumbs, and what a driver must read at a glance. */
export const Race = ({ info, you, line, hue, t, backs = 0, lost, trial, ghost, onLap, onDone, foot, onLeave }: Props) => {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), pad = useRef<HTMLDivElement>(null), mini = useRef<HTMLCanvasElement>(null), W = useRef<WorldT | null>(null), wheel = useRef<Wheel | null>(null), tags = useRef(new Map<string, HTMLDivElement>()), ring = useRef<SVGSVGElement>(null), left = useRef<HTMLElement>(null), meter = useRef<HTMLOutputElement>(null), speed = useRef<HTMLElement>(null), timeB = useRef<HTMLElement>(null)
  const [state, setState] = useState<'load' | 'on' | 'no'>('load'), [tries, setTries] = useState(0), [hud, setHud] = useState<RaceHud | null>(null), [n3, setN3] = useState(-1), [sheet, setSheet] = useState<'' | 'opts' | 'help'>(''), [askOut, setAskOut] = useState(false), [taught, setTaught] = useState(() => ls.get(tipKey) === '1'), [news, setNews] = useState<{ n: number; a: string; b?: string; good?: boolean } | null>(null), [over, setOver] = useState(false), [watch, setWatch] = useState('')
  const [prefs, setPrefs] = useState<Drive>(loadDrive), Pf = useRef(prefs), [quality, setQ] = useState<Quality>(savedQuality), [silent, setSilent] = useState(muted), [loud, setLoud] = useState(volume), H = useRef<RaceHud | null>(null), G = useRef(ghost); G.current = ghost
  const racer = info.looks.some(l => l.id === you), calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []), rtl = document.documentElement.dir === 'rtl', [pointer, setPointer] = useState<'touch' | 'keys'>(() => (matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys')), home = !!line.step
  const mine = hud?.rows.find(r => r.id === you), driving = racer && !!hud && hud.phase !== 'done' && !mine?.done && !mine?.out, stop = !!sheet || askOut, Live = useRef({ drive: false, soon: false, halt: false }); Live.current = { drive: driving && hud!.phase === 'run' && !stop, soon: racer && !stop && (!hud || hud.phase === 'count'), halt: home && stop }
  const Cb = useRef({ onLap, onDone }); Cb.current = { onLap, onDone }
  const apply = (p: Drive) => { const w = W.current; if (w) w.feel = { shake: p.shake && !calm ? 1 : 0, far: FAR[p.far] } }, change = (q: Partial<Drive>) => { const p = { ...Pf.current, ...q }; Pf.current = p; setPrefs(p); saveDrive(p); apply(p) }
  const Esc = useRef<() => boolean>(() => false); Esc.current = () => { if (sheet) { setSheet(''); return true } if (askOut) { setAskOut(false); return true } if (driving) { setAskOut(true); return true } return false }

  useEffect(() => {
    let on = true, raf = 0, world: WorldT | null = null, last = performance.now(), hudAt = 0, slow = 0, n = 0, before = 0, capped = false, newsT = 0, count = 9, overT = 0, art: ReturnType<typeof plan> | null = null, recAt = 0, rec: number[] = [], lapWas = 0; let early: [RaceSnap, number][] = []; const took: number[] = []
    const tell = (a: string, b?: string, good?: boolean, ms = 2000) => { setNews({ n: Date.now(), a, b, good }); clearTimeout(newsT); newsT = window.setTimeout(() => on && setNews(null), ms) }
    line.onSnap((s, w) => { if (world) world.snap(s, w); else { early.push([s, w]); if (early.length > 3) early.shift() } })
    const wh = new Wheel({ box: () => box.current, pad: () => pad.current, prefs: () => Pf.current, on: () => Live.current.drive, soon: () => Live.current.soon, escape: () => Esc.current(), menu: () => setSheet(s => (s ? '' : 'opts')), seen: () => { setTaught(true); ls.set(tipKey, '1') } }); wheel.current = wh; const deaf = wh.listen(), aid = new Aid()
    const size = () => { const b = box.current; if (b && world) world.size(b.clientWidth, b.clientHeight) }
    void (async () => {
      try {
        await Promise.race([document.fonts?.load('700 40px Marhey', 'سباق'), new Promise(r => setTimeout(r, 900))]).catch(() => 0)
        const { RaceWorld } = await import('./world'); if (!on) return; const tier = tierFor(quality); world = new RaceWorld(cv.current!, info, you, hue, line.send, make, calm, tier); W.current = world; apply(Pf.current); size(); early.forEach(q => world!.snap(...q)); early = []
        world.onEvent = e => {
          if (e.e === 'lap' && e.id === you) { const k = world!.me()!, best = !k.best || e.t <= k.best + 0.001; if (rec.length > 40) Cb.current.onLap?.(e.t, rec); rec = []; if (e.n < info.laps) tell(e.n === info.laps - 1 ? t('rLast') : `${t('rLap')} ${e.n + 1}/${info.laps}`, clock(e.t), best); wh.buzz(20) }
          if (e.e === 'done' && e.id === you) { tell(trial ? t('rDone') : t(`rp${e.place}` as Key), clock(e.t), true, 3200); wh.buzz(60); Cb.current.onDone?.(e.t, world!.me()?.best ?? 0); overT = window.setTimeout(() => on && setOver(true), 2600) }
          if (e.e === 'spin' && e.id === you) wh.buzz(70); if (e.e === 'block' && e.id === you) tell(t('rBlock'), undefined, true, 1200); if (e.e === 'left') tell(`${info.looks.find(l => l.id === e.id)?.name ?? ''} ${t('rLeft')}`)
        }
        setState('on'); line.here(); (window as unknown as { __race?: object }).__race = { world, hud: () => H.current, wheel: wh, aid, frames: took, line }
      } catch (e) { if (on) { console.warn('race', e); setState('no') } }
    })()
    const ro = new ResizeObserver(size); if (box.current) ro.observe(box.current)
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); if (!world) return; const ms = Math.max(0, now - last); last = now; if (Live.current.halt || document.hidden) { quiet(); return }
      { const raw = wh.read(ms), k = world.me(); if (Live.current.drive && Pf.current.aid && k) world.input = aid.read(world.T, k, raw, world.sim.t, ms); else { aid.drop(); world.input = raw } } world.back = wh.back; line.step?.(ms)
      if (G.current?.p.length) { const k = world.me(), P = G.current.p, u = k && k.lap > 0 && !k.done ? (world.sim.t - k.lapAt) / STEP : -1, i = Math.floor(u), f = u - i, N = P.length / 4; if (i >= 0 && i < N - 1) { const q = (j: number) => P[i * 4 + j] + (P[i * 4 + 4 + j] - P[i * 4 + j]) * f; let d = P[i * 4 + 7] - P[i * 4 + 3]; if (d > 314) d -= 628; if (d < -314) d += 628; world.setGhost({ x: q(0), y: q(1), z: q(2), a: (P[i * 4 + 3] + d * f) / 100 }) } else world.setGhost(null) }
      const r = world.frame(ms); took.push(ms); if (took.length > 240) took.shift(); const k = world.me()
      if (k && Cb.current.onLap && !k.done && k.lap > 0) { if (k.lap !== lapWas) { lapWas = k.lap; recAt = k.lapAt; rec = [] } while (world.sim.t >= recAt && rec.length < 9600) { rec.push(Math.round(k.x), Math.round(k.y), Math.round(k.z), Math.round(k.a * 100)); recAt += STEP } }
      for (const q of r.tags) { const el = tags.current.get(q.id); if (!el) continue; if (q.k) { el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) scale(${q.k.toFixed(2)})`; el.style.opacity = '1' } else el.style.opacity = '0' }
      const h = r.hud; if (!h) return; const was = H.current; H.current = h; const f = world.sim.get(k ? you : world.watch); if (f && h.phase === 'run') { const rb = world.T.ribs[f.k]; ride(h.speed / KART.top, f.dir ? 1 : 0, f.air > 0, Math.abs(f.l) > rb.w[f.i] ? 'deep' : rb.ground[f.i], h.boost > 0 || h.act === 1) } else quiet()
      if (h.phase === 'count') { const c = Math.ceil(KART.count - world.sim.t - 0.4); if (c !== count) { count = c; setN3(c); if (c >= 1 && c <= 3) bell(c) } } else if (was?.phase === 'count' && h.phase === 'run') { count = 0; setN3(0); bell(0); setTimeout(() => on && setN3(-1), 900) }
      ring.current?.style.setProperty('--c', String(Math.min(1, h.drift / KART.charge[2]))); if (left.current) left.current.style.setProperty('--l', String(h.act ? h.left / ({ 1: 1.7, 2: 5, 4: 5 }[h.act as 1] ?? 5) : 0)); if (speed.current) speed.current.style.setProperty('--v', String(Math.min(1.1, h.speed / (KART.top * KART.boost)))); if (timeB.current) timeB.current.textContent = clock(Math.max(0, h.done || h.t))
      if (now - hudAt > 110 || was?.phase !== h.phase || was.level !== h.level || was.item !== h.item) { hudAt = now; setHud(h); const c = mini.current; if (c) { art ??= plan(info.track, c.width, c.height); const g = c.getContext('2d')!; g.clearRect(0, 0, c.width, c.height); g.drawImage(art.c, 0, 0); for (const s of world.spots().sort((a, b) => +(a.id === you) - +(b.id === you))) { const [x, y] = art.at(s.x, s.y), m = s.id === you; g.beginPath(); g.arc(x, y, m ? 9.5 : 7, 0, 7); g.fillStyle = hue(s.id); g.fill(); g.lineWidth = m ? 4 : 2; g.strokeStyle = m ? '#142b52' : '#fff'; g.stroke(); if (m) { g.beginPath(); g.arc(x, y, 12.5, 0, 7); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke() } } } if (meter.current && took.length > 20) { const l = [...took].sort((a, b) => a - b), q = world.stats(); meter.current.textContent = `${Math.round(1000 / (l.reduce((a, b) => a + b, 0) / l.length))} fps · ${l[Math.floor(l.length * 0.95)].toFixed(0)} ms p95 · ${q.calls} draws · net ${Math.round(line.ping())} ms` } }
      // a phone that cannot keep up gets fewer pixels, never a slower race
      slow += (Math.min(ms, 200) - slow) * 0.05; if (++n > 90 && slow > 28 && !capped && quality === 'auto') { if (before && slow > before * 0.92) { world.sharp(); capped = true } else { before = slow; if (!world.ease()) capped = true } n = 0 }
    }
    raf = requestAnimationFrame(loop); const hide = () => { still(document.hidden); last = performance.now() }, c = cv.current; let again = 0
    const gone = () => { if (!on) return; if (document.visibilityState === 'visible') { setState('load'); again = window.setTimeout(() => on && setTries(q => (q > 2 ? (setState('no'), q) : q + 1)), 350) } else document.addEventListener('visibilitychange', gone, { once: true }) }; c?.addEventListener('webglcontextlost', gone); document.addEventListener('visibilitychange', hide)
    return () => { on = false; clearTimeout(newsT); clearTimeout(overT); clearTimeout(again); c?.removeEventListener('webglcontextlost', gone); document.removeEventListener('visibilitychange', gone); document.removeEventListener('visibilitychange', hide); cancelAnimationFrame(raf); ro.disconnect(); line.onSnap(null); quiet(); deaf(); wheel.current = null; world?.free(); W.current = null }
  }, [info.id, line, tries])
  useEffect(() => { if (!backs) return; if (sheet) setSheet(''); else if (driving) setAskOut(q => !q); else onLeave() }, [backs])
  useEffect(() => { if (!driving || stop) wheel.current?.drop() }, [driving, stop])
  useEffect(() => { if (hud?.phase === 'done') { const k = setTimeout(() => setOver(true), mine?.done ? 1200 : 0); return () => clearTimeout(k) } }, [hud?.phase])
  useEffect(() => { const w = W.current; if (w && !racer) { const up = info.looks.filter(l => !hud?.rows.find(r => r.id === l.id)?.out); w.watch = up.some(l => l.id === watch) ? watch : up[0]?.id ?? info.looks[0].id } }, [watch, hud, state])
  useEffect(() => { const f = (e: PointerEvent) => setPointer(e.pointerType === 'mouse' ? 'keys' : 'touch'), k = () => setPointer('keys'); addEventListener('pointerdown', f, true); addEventListener('keydown', k, true); return () => { removeEventListener('pointerdown', f, true); removeEventListener('keydown', k, true) } }, [])

  const w = () => wheel.current, item = hud?.act || hud?.item || 0, using = !!hud?.act, hold = (k: 'drift' | 'brake' | 'gas' | 'l' | 'r', ico: string, label: string, cls = '') => <button className={'hold ' + cls} data-hold={k} aria-label={label} title={label} onPointerDown={e => w()?.press(e, k)} onPointerUp={e => w()?.up(e)} onPointerCancel={e => w()?.up(e)} onLostPointerCapture={e => w()?.up(e)} onContextMenu={e => e.preventDefault()}><Ico n={ico} /></button>
  const rows = [...(hud?.rows ?? [])].sort((a, b) => a.place - b.place), of = (id: string) => info.looks.find(l => l.id === id)!, next = (d: number) => { const l = info.looks, i = l.findIndex(q => q.id === (watch || l[0].id)); setWatch(l[(i + d + l.length) % l.length].id) }, res = info.result ?? line.result?.() ?? null, bestLap = Math.min(...rows.map(() => 1e9), ...(res ?? []).filter(q => q.best).map(q => q.best))
  return <main className={'war race' + (driving ? ' live' : '') + (prefs.hand === 'left' ? ' lefty' : '') + ' by-' + pointer + (over ? ' over' : '')} ref={box} data-phase={hud?.phase ?? 'load'} data-track={info.track} style={{ ['--btn' as string]: SIZE[prefs.size] }} onContextMenu={e => e.preventDefault()}>
    <canvas ref={cv} key={`c${tries}`} aria-label={t(`r_${info.track}` as Key)} role="img" />
    <div className="glass" onPointerDown={e => w()?.down(e)} onPointerMove={e => w()?.move(e)} onPointerUp={e => w()?.up(e)} onPointerCancel={e => w()?.up(e)} onLostPointerCapture={e => w()?.up(e)} />
    <div className="tags names" aria-hidden="true">{state === 'on' && !over ? info.looks.filter(l => l.id !== you).map(l => <div key={l.id} ref={e => { if (e) tags.current.set(l.id, e); else tags.current.delete(l.id) }} style={{ ['--hue' as string]: hue(l.id) }}><b dir="auto">{l.bot ? <Ico n="robot" /> : null}{l.name}</b></div>) : null}</div>
    <header><button className="rb" data-a="out" aria-label={t('rOut')} title={t('rOut')} onClick={() => (driving ? setAskOut(true) : onLeave())}><Ico n="out" /></button><button className="rb" data-a="opts" aria-label={t('opts')} title={t('opts')} aria-expanded={sheet === 'opts'} onClick={() => { unlock(); setSheet(sheet === 'opts' ? '' : 'opts') }}><Ico n="gear" /></button><button className="rb" data-a="help" aria-label={t('help')} title={t('help')} aria-expanded={sheet === 'help'} onClick={() => setSheet(sheet === 'help' ? '' : 'help')}><Ico n="ask" /></button>
      {hud && !over ? <div className="lapbox"><b><small>{t('rLap')}</small><span dir="ltr">{Math.min(hud.lap, hud.laps)}/{hud.laps}</span></b><span dir="ltr" ref={timeB} className="tm">0:00.00</span>{hud.best ? <span className="best" dir="ltr"><Ico n="clock" />{clock(hud.best)}</span> : null}</div> : null}</header>
    {state === 'on' && !over ? <canvas ref={mini} className="roadmap" width={260} height={210} aria-hidden="true" /> : null}
    {hud && !trial && !over && racer ? <div className="rank" aria-label={`${t('rPlace')} ${hud.place}/${info.looks.length}`}><strong key={hud.place} dir="ltr">{hud.place}</strong><span dir="ltr">/{info.looks.length}</span></div> : null}
    {!over && !trial && rows.length > 1 && hud?.phase === 'run' ? <ol className="order" aria-hidden="true">{rows.filter(r => !r.out).map(r => <li key={r.id} className={r.id === you ? 'me' : ''} style={{ ['--hue' as string]: hue(r.id) }}><i dir="ltr">{r.place}</i><HeadArt m={of(r.id).man} /></li>)}</ol> : null}
    {prefs.meter ? <output className="meter" ref={meter} dir="ltr" /> : null}
    {driving && state === 'on' ? <>
      <div className={'steer' + (prefs.steer === 'btns' ? ' off' : '')} ref={pad} aria-hidden="true"><i /></div>
      {prefs.steer === 'btns' ? <div className="arrows">{hold('l', 'chleft', t('rLeftB'))}{hold('r', 'chright', t('rRightB'))}</div> : null}
      <div className={'pedals' + (prefs.gas ? '' : ' four')}>
        {hold('brake', 'brake', t('rBrake'), 'brakeb')}
        {trial ? null : <button className={'item' + (using ? ' on' : hud!.item && !hud!.roll ? ' full' : '')} data-item={item} data-roll={hud!.roll || undefined} aria-label={item ? t(`ri_${item}` as Key) : t('rNoItem')} title={item ? t(`ri_${item}` as Key) : t('rNoItem')} aria-disabled={!hud!.item || hud!.roll} onPointerDown={e => { e.preventDefault(); e.stopPropagation(); unlock(); w()?.use() }} onClick={e => { if (!e.detail) w()?.use() }}><i ref={left} /><Ico n={hud!.roll ? 'p0' : `r${item}`} />{using ? <em dir="ltr">{Math.ceil(hud!.left)}</em> : null}</button>}
        <span className="dr" data-lv={hud!.level}><svg viewBox="0 0 100 100" ref={ring} aria-hidden="true"><circle cx="50" cy="50" r="46" /><circle className="v" cx="50" cy="50" r="46" style={{ strokeDasharray: RING }} /></svg>{hold('drift', 'drift', t('rDrift'))}</span>
        {prefs.gas ? null : hold('gas', 'gas', t('rGas'), 'gasb')}
      </div>
      <i className="speedo" ref={speed} aria-hidden="true" />
    </> : null}
    {driving && hud!.level > 0 ? <p className="charge" data-lv={hud!.level} role="status">{t(`rl${hud!.level}` as Key)}</p> : null}
    {driving && hud!.wrong ? <p className="wrong" role="alert"><Ico n="rot" />{t('rWrong')}</p> : null}
    {news && !stop ? <p className={'lapnews' + (news.good ? ' good' : '')} role="status" key={`w${news.n}`}><b>{news.a}</b>{news.b ? <span dir="ltr">{news.b}</span> : null}</p> : null}
    {state === 'load' ? <p className="big" role="status">{t('rLoad')}</p> : null}{state === 'no' ? <div className="big no" role="alert"><p>{t(canTown() ? 'cityFail' : 'no3d')}</p><div className="row">{canTown() ? <button className="felt" data-a="retry" onClick={() => { setState('load'); setTries(q => q + 1) }}>{t('retry')}</button> : null}<button className="felt quiet" onClick={onLeave}>{t('back1')}</button></div></div> : null}
    {state === 'on' && hud?.phase === 'count' && n3 > 3 && !trial ? <p className="rtitle"><b>{t(`r_${info.track}` as Key)}</b><small>{t(`rt_${info.track}` as Key)}</small></p> : null}
    {state === 'on' && n3 >= 0 && n3 <= 3 && !over ? <p className={'count' + (n3 ? '' : ' go')} key={`n${n3}`} aria-live="assertive" dir={n3 ? 'ltr' : undefined}>{n3 || t('rGo')}</p> : null}
    {state === 'on' && !taught && (hud?.t ?? 0) < 7 && racer && hud && hud.phase !== 'done' ? <p className="teach"><span className="touch">{t('rHowT')}</span><span className="keys">{t('rHowK')}</span></p> : null}
    {state === 'on' && !racer && !over ? <div className="follow"><button className="rb" aria-label={t('prevP')} onClick={() => next(-1)}><Ico n={rtl ? 'chright' : 'chleft'} /></button><p><small>{t('watching')}</small><b dir="auto">{of(watch || info.looks[0].id)?.name}</b></p><button className="rb" aria-label={t('nextP')} onClick={() => next(1)}><Ico n={rtl ? 'chleft' : 'chright'} /></button></div> : null}
    {lost ? <p className="lost" role="alert">{t('offline')}</p> : null}
    {over ? <section className="podium results" role="dialog" aria-label={t('rRes')}><h2>{trial ? t('rDone') : hud?.phase === 'done' || mine?.done ? mine?.done ? t(`rp${mine.place}` as Key) : t('rRes') : t('rRes')}</h2>
      {trial && hud ? <dl className="tt"><div><dt>{t('rTotal')}</dt><dd dir="ltr">{clock(hud.done)}</dd></div><div><dt>{t('rBest')}</dt><dd dir="ltr">{clock(hud.best)}</dd></div></dl> : <ol>{rows.map(r => { const l = of(r.id), q = res?.find(z => z.id === r.id); return <li key={r.id} className={(r.place === 1 ? 'first' : '') + (r.id === you ? ' me' : '') + (r.out ? ' out' : '')} style={{ ['--hue' as string]: hue(r.id) }}><i dir="ltr">{r.out ? '–' : r.place}</i><span className="face"><HeadArt m={l.man} />{r.place === 1 && !r.out ? <u className="crown"><Ico n="crown" /></u> : null}</span><b dir="auto">{l.name}{l.bot ? <em>{t('rBot')}</em> : null}</b><small>{q?.best ? <span className={q.best === bestLap ? 'fast' : ''} dir="ltr"><Ico n="clock" />{clock(q.best)}</span> : null}</small><strong dir="ltr">{r.done ? clock(r.done) : r.out ? '' : hud?.phase === 'done' ? '–' : '···'}</strong></li> })}</ol>}
      {foot}</section> : null}
    {sheet === 'help' ? <RaceHelp t={t} trial={trial} onClose={() => setSheet('')} /> : null}
    {sheet === 'opts' ? <RaceOptions p={prefs} set={change} quality={quality} setQuality={q => { if (q === quality) return; saveQuality(q); setQ(q); if (tierFor(q) !== W.current?.tier) { setState('load'); setTries(z => z + 1) } }} loud={silent ? 0 : loud} setLoud={v => { unlock(); if (silent !== !v) { setMuted(!v); setSilent(!v) } if (v) { setVolume(v); setLoud(v) } }} t={t} onClose={() => setSheet('')} /> : null}
    {askOut ? <div className="ask" role="dialog" aria-modal="true" aria-label={t('rOutQ')} ref={ask}><b>{t('rOutQ')}</b><p>{t(home ? 'rOutH' : 'rOutB')}</p><div className="row"><button className="felt" onClick={() => { setAskOut(false); play('tick'); onLeave() }}>{t('rOut')}</button><button className="felt quiet" onClick={() => setAskOut(false)}>{t('stay')}</button></div></div> : null}
  </main>
}
