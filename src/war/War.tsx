import { useEffect, useMemo, useRef, useState } from 'react'
import { landOf } from '../../shared/maps'
import { ARM, BOX, HEART, POWER, RULES, type Snap, type WarInfo } from '../../shared/war'
import type { WarLine } from '../net'
import { ls } from '../store'
import type { Key } from '../i18n'
import { canTown, HeadArt, Ico } from '../ui/bits'
import type { Hud, Tag, TreeArt, World as WorldT } from './world'
import { GLOW, icon } from './arms'
import { TINT } from './frost'
import { Hands } from './hands'
import { drawMini } from './mini'
import { Help, Options } from './Options'
import { loadPrefs, savePrefs, SIZE, ZOOM, type Prefs } from './prefs'
import { savedQuality, saveQuality, tierFor, type Quality } from './quality'
import { hush, muted, play, setMuted, setTuned, setVolume, still, tune, tuned, unlock, volume } from './sound'

export type Props = { info: WarInfo; you: string; line: WarLine; hue: (id: string) => string; tree: () => Promise<TreeArt | null>; t: (k: Key) => string; /** alone in the town: no clock, no score */ stroll?: boolean; /** controls of the practice yard */ extra?: React.ReactNode; /** counts presses of the phone's Back button */ backs?: number; lost?: boolean; result?: React.ReactNode; onLeave: () => void }
/** The two sides, when there are sides: tea and cream. */
export const SIDE = ['#F2913A', '#7CCBFF'] as const
/** The safe answer is the one under the finger. A steady function, or every redraw would pull the focus back. */
const ask = (e: HTMLDivElement | null) => { e?.querySelector<HTMLElement>('.quiet')?.focus({ preventScroll: true }) }
/** Which toys this person has already been told about. */
const known = () => new Set((ls.get('thaljati:toys') ?? '').split(',').map(Number)), learn = (k: number) => { const s = known(); s.add(k); ls.set('thaljati:toys', [...s].filter(Boolean).join(',')) }
type Pop = { n: number; x: number; y: number; d: number; mine: boolean; good?: boolean }

/** The match on this screen: the town, the thumbs, and what must be read at a glance. */
export const War = ({ info, you, line, hue, tree, t, stroll, extra, backs = 0, lost, result, onLeave }: Props) => {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), W = useRef<WorldT | null>(null), hands = useRef<Hands | null>(null), [state, setState] = useState<'load' | 'on' | 'no'>('load'), [tries, setTries] = useState(0), [hud, setHud] = useState<Hud | null>(null), [quiet, setQuiet] = useState(muted), [map, setMap] = useState(() => ls.get('thaljati:map') !== '0'), [place, setPlace] = useState(''), [pops, setPops] = useState<Pop[]>([]), [watch, setWatch] = useState(''), [askOut, setAskOut] = useState(false), [taught, setTaught] = useState(false), [sheet, setSheet] = useState<'' | 'opts' | 'help'>('')
  const tags = useRef(new Map<string, HTMLDivElement>()), bars = useRef(new Map<string, HTMLElement>()), mini = useRef<HTMLCanvasElement>(null), stick = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), dash = useRef<HTMLButtonElement>(null), pow = useRef<HTMLButtonElement>(null), meter = useRef<HTMLOutputElement>(null), H = useRef<Hud | null>(null), losses = useRef(0), filming = useRef(true), [film, setFilm] = useState(true)
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs), Pf = useRef(prefs), [quality, setQ] = useState<Quality>(savedQuality), [loud, setLoud] = useState(volume), [tuneOn, setTuneOn] = useState(tuned), [bare, setBare] = useState(false), [got, setGot] = useState<{ k: number; tip: boolean; w?: number } | null>(null)
  const land = landOf(info.map ?? 'city'), sideOf = (id: string) => info.looks.find(l => l.id === id)?.team, tint = (id: string) => { const s = sideOf(id); return s === undefined ? hue(id) : SIDE[s] }
  const fighter = info.looks.some(l => l.id === you), mine = hud?.rows.find(r => r.id === you), playing = fighter && !mine?.out && info.phase !== 'done', calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []), nameOf = (id: string) => info.looks.find(l => l.id === id)?.name ?? ''
  const Playing = useRef(playing); Playing.current = playing && !askOut && !sheet
  const apply = (p: Prefs) => { const w = W.current; if (w) w.feel = { shake: p.shake && !calm ? 1 : 0, zoom: ZOOM[p.zoom] } }, change = (q: Partial<Prefs>) => { const p = { ...Pf.current, ...q }; Pf.current = p; setPrefs(p); savePrefs(p); apply(p) }
  /** Escape closes what is open; during a round it asks before leaving. */
  const Esc = useRef<() => boolean>(() => false); Esc.current = () => { if (sheet) { setSheet(''); return true } if (askOut) { setAskOut(false); return true } if (playing && !stroll && !result) { setAskOut(true); return true } return false }

  useEffect(() => {
    let on = true, gotT = 0, raf = 0, world: WorldT | null = null, last = performance.now(), hudAt = 0, slow = 0, n = 0, before = 0, capped = false; const early: Snap[] = [], took: number[] = []
    line.onSnap(s => { if (world) world.snap(s); else { early.push(s); if (early.length > 30) early.shift() } })
    const H_ = new Hands(line, { box: () => box.current, stick: () => stick.current, toss: () => btn.current, slide: () => dash.current, pow: () => pow.current, world: () => W.current, prefs: () => Pf.current, on: () => Playing.current, phase: () => H.current?.phase, swapped: setBare, escape: () => Esc.current(), menu: () => setSheet(s => (s ? '' : 'opts')) }); hands.current = H_; const deaf = H_.listen()
    const size = () => { const b = box.current; if (b && world) world.size(b.clientWidth, b.clientHeight) }
    void (async () => {
      try {
        const tier = tierFor(quality), [[{ World }, kit], art] = await Promise.all([import('./world').then(async m => [m, await m.loadKit(tier === 0, info.map ?? 'city')] as const), tree()]); if (!on) return
        world = new World(cv.current!, info, you, tint, kit, art, line.ping, play, calm, tier); W.current = world; apply(Pf.current); tune(true); size(); early.forEach(s => world!.snap(s)); early.length = 0
        const say = (q: Omit<Pop, 'n'>) => { const p = { ...q, n: Date.now() + Math.random() }; setPops(l => [...l.slice(-5), p]); setTimeout(() => on && setPops(l => l.filter(z => z.n !== p.n)), 850) }
        world.onHit = e => { if (!e.d || (e.by !== you && e.to !== you)) return; const p = tagAt.get(e.to); if (p) say({ x: p.x, y: p.y - 30, d: e.d, mine: e.to === you }); if (e.to === you && Pf.current.buzz) try { navigator.vibrate?.(e.d > 15 ? 60 : 25) } catch { /* quiet phone */ } }
        world.onEvent = e => { if (e.e === 'nowhere' && e.id === you) { setGot({ k: BOX, tip: false, w: -1 }); clearTimeout(gotT); gotT = window.setTimeout(() => on && setGot(null), 1700); return } if (e.e !== 'pick' || e.id !== you) return; if (e.k === BOX) { const key = 100 + (e.w ?? 0), tip = !known().has(key); if (tip) learn(key); setGot({ k: BOX, tip, w: e.w }); clearTimeout(gotT); gotT = window.setTimeout(() => on && setGot(null), tip ? 4200 : 1700); return } if (e.k === HEART) { const p = tagAt.get(you); if (p) say({ x: p.x, y: p.y - 30, d: RULES.heart, mine: false, good: true }); return } setBare(false); const tip = !known().has(e.k); if (tip) learn(e.k); setGot({ k: e.k, tip }); clearTimeout(gotT); gotT = window.setTimeout(() => on && setGot(null), tip ? 4200 : 1700) }
        setState('on'); line.here(); (window as unknown as { __war?: object }).__war = { world, hud: () => H.current, hands: H_, frames: took }
      } catch (e) { if (on) { console.warn('town', e); setState('no'); setFilm(false) } }
    })()
    const tagAt = new Map<string, Tag>(), ro = new ResizeObserver(size); if (box.current) ro.observe(box.current)
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); if (!world) return; const ms = now - last; last = now; H_.tick(now); const r = world.frame(ms); H_.drawn(); took.push(ms); if (took.length > 240) took.shift(); const dark = world.tale < 0.86; if (dark !== filming.current) { filming.current = dark; setFilm(dark) }
      for (const q of r.tags) { tagAt.set(q.id, q); const el = tags.current.get(q.id); if (!el) continue; el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; const k = q.edge === null ? 'here' : q.id === you ? 'gone' : 'far'; if (el.dataset.k !== k) el.dataset.k = k; if (q.edge !== null) el.style.setProperty('--a', `${q.edge}deg`) }
      if (r.hud) {
        const h = r.hud, was = H.current, tick = !!was && Math.ceil(was.left) !== Math.ceil(h.left); H.current = h; if (tick && !stroll && ((was!.phase === 'count' && h.phase === 'count' && h.left <= 3) || (h.phase === 'play' && h.left <= 5))) play('beep'); tune(true, h.phase === 'play' && h.left < 22 && !stroll ? 1 : 0)
        btn.current?.style.setProperty('--cd', String(h.cd)); dash.current?.style.setProperty('--cd', String(h.dash)); pow.current?.style.setProperty('--pl', String(h.pw ? h.pl : 0)); pow.current?.style.setProperty('--cd', String(h.pw ? 0 : h.pcd)); for (const q of h.rows) bars.current.get(q.id)?.style.setProperty('--hp', String(q.hp / RULES.energy))
        if (now - hudAt > 120 || was?.phase !== h.phase) { hudAt = now; setHud(h); if (mini.current) drawMini(mini.current, land, world.spots(), you, hue, id => { const s = sideOf(id); return s === undefined ? undefined : SIDE[s] }); const p = world.at(world.watch || you); if (p) setPlace(land.place(p.x, p.y)); if (meter.current && took.length > 20) { const l = [...took].sort((a, b) => a - b), d = [...H_.delays].sort((a, b) => a - b); meter.current.textContent = `${Math.round(1000 / (l.reduce((a, b) => a + b, 0) / l.length))} fps · ${l[Math.floor(l.length * 0.95)].toFixed(0)} ms p95 · tap ${d.length ? d[d.length >> 1].toFixed(0) : '–'} ms · net ${Math.round(line.ping())} ms` } }
      }
      // a phone that cannot keep up gets fewer pixels, never fewer rules; if fewer pixels change nothing (a browser held at 30, a phone saving power) it gets them back
      slow += (Math.min(ms, 200) - slow) * 0.05; if (++n > 90 && slow > 30 && !capped && quality === 'auto') { if (before && slow > before * 0.9) { world.sharp(); capped = true } else { before = slow; if (!world.ease()) capped = true } n = 0 }
    }
    raf = requestAnimationFrame(loop); const hide = () => still(document.hidden)
    // the phone took the picture away (memory, a call, another app): draw the whole town again on a fresh canvas and carry on in the same round
    const c = cv.current, gone = () => { if (on && document.visibilityState === 'visible') { losses.current++; setState(losses.current > 3 ? 'no' : 'load'); if (losses.current <= 3) setTimeout(() => on && setTries(n => n + 1), 350) } else if (on) document.addEventListener('visibilitychange', gone, { once: true }) }; c?.addEventListener('webglcontextlost', gone)
    document.addEventListener('visibilitychange', hide)
    return () => { on = false; c?.removeEventListener('webglcontextlost', gone); document.removeEventListener('visibilitychange', gone); cancelAnimationFrame(raf); ro.disconnect(); line.onSnap(null); hush(); deaf(); hands.current = null; world?.free(); W.current = null; clearTimeout(gotT); document.removeEventListener('visibilitychange', hide) }
  }, [info.id, tries])
  useEffect(() => { if (!backs) return; if (sheet) setSheet(''); else if (playing && !stroll) setAskOut(q => !q); else onLeave() }, [backs])
  useEffect(() => { const w = W.current; if (!w) return; const up = info.looks.filter(l => !hud?.rows.find(r => r.id === l.id)?.out); w.watch = playing ? '' : watch && up.some(l => l.id === watch) ? watch : up[0]?.id ?? '' }, [playing, watch, hud, state])
  useEffect(() => { if (!playing || askOut || sheet) hands.current?.drop() }, [playing, askOut, sheet])
  useEffect(() => { W.current?.setCrown(info.result?.winner ?? null) }, [info.result, state])
  useEffect(() => { if (info.phase !== 'done' || !info.result) return; const s = info.result.side; play(info.result.winner === you || (s !== undefined && s === sideOf(you)) ? 'win' : 'end') }, [info.phase])

  const h = () => hands.current, touch = (e: React.PointerEvent) => { setTaught(true); h()?.down(e) }
  const next = (d: number) => { const up = info.looks.filter(l => !hud?.rows.find(r => r.id === l.id)?.out), i = up.findIndex(l => l.id === (hud?.follow ?? watch)); if (up.length) setWatch(up[(i + d + up.length) % up.length].id) }
  const s = hud ? Math.ceil(hud.left) : RULES.round, rtl = document.documentElement.dir === 'rtl', k = mine?.arm ?? 0, sides = info.looks.some(l => l.team !== undefined), rows = hud?.rows ?? info.looks.map(l => ({ id: l.id, pts: 0, hp: 100, out: false, away: false })), sum = (q: 0 | 1) => rows.filter(r => sideOf(r.id) === q).reduce((a, r) => a + r.pts, 0), title = t(`m_${land.id}` as Key)
  const face = (r: { id: string; pts: number; hp: number; out: boolean; away: boolean }) => { const l = info.looks.find(q => q.id === r.id)!; return <li key={r.id} className={(r.id === you ? 'me' : '') + (r.out ? ' out' : '') + (r.away ? ' away' : '')} style={{ ['--hue' as string]: tint(r.id), ['--hp' as string]: r.hp / RULES.energy }} aria-label={`${l.name}: ${r.pts}`}><span><HeadArt m={l.man} /></span><b dir="ltr">{r.pts}</b></li> }
  return <main className={'war' + (playing ? ' live' : '') + (stroll ? ' walk' : '') + (film ? ' film' : '') + (prefs.hand === 'left' ? ' lefty' : '') + (land.id === 'school' ? ' bright' : '')} ref={box} data-phase={hud?.phase ?? 'load'} data-map={land.id} style={{ ['--btn' as string]: SIZE[prefs.size] }} onContextMenu={e => e.preventDefault()}>
    <canvas ref={cv} key={tries} aria-label={title} role="img" />
    <div className="glass" onPointerDown={touch} onPointerMove={e => h()?.move(e)} onPointerUp={e => h()?.up(e)} onPointerCancel={e => h()?.up(e)} onLostPointerCapture={e => h()?.up(e)} />
    <div className="tags" aria-hidden="true">{state === 'on' ? info.looks.map(l => { const r = hud?.rows.find(q => q.id === l.id); return <div key={l.id} className={(l.id === you ? 'me' : '') + (r?.out ? ' out' : '') + (r?.mend ? ' mend' : '')} ref={e => { if (e) tags.current.set(l.id, e); else tags.current.delete(l.id) }} style={{ ['--hue' as string]: tint(l.id) }}><i className="ptr" /><b dir="auto">{l.name}</b>{r?.out || (stroll && !l.bot) ? null : <u ref={e => { if (e) bars.current.set(l.id, e); else bars.current.delete(l.id) }} />}</div> }) : null}{pops.map(p => <em key={p.n} className={p.good ? 'good' : p.mine ? 'ow' : ''} style={{ left: p.x, top: p.y }} dir="ltr">{p.good ? `♥ ${p.d}` : p.mine ? `−${p.d}` : `+${p.d}`}</em>)}</div>
    <header><button className="rb" data-a="out" aria-label={t(stroll ? 'close' : 'warOut')} title={t(stroll ? 'close' : 'warOut')} onClick={() => (stroll || !playing ? onLeave() : setAskOut(true))}><Ico n="out" /></button><button className="rb" data-a="help" aria-label={t('help')} title={t('help')} aria-expanded={sheet === 'help'} onClick={() => setSheet(sheet === 'help' ? '' : 'help')}><Ico n="ask" /></button>
      <div className="clock">{stroll ? <b>{title}</b> : <b className={hud?.phase === 'play' && s <= 10 ? 'hot' : ''} dir="ltr">{hud?.phase === 'count' ? RULES.round : s}</b>}{place ? <small>{t(`pl_${place}` as Key)}</small> : null}</div>
      <button className="rb" data-a="map" aria-label={t('miniMap')} title={t('miniMap')} aria-pressed={map} onClick={() => { ls.set('thaljati:map', map ? '0' : '1'); setMap(!map) }}><Ico n="map" /></button><button className="rb" data-a="opts" aria-label={t('opts')} title={t('opts')} aria-expanded={sheet === 'opts'} onClick={() => { unlock(); setSheet(sheet === 'opts' ? '' : 'opts') }}><Ico n="gear" /></button></header>
    {stroll ? null : sides ? <div className="score pair" aria-label={t('points')}>{([0, 1] as const).map(q => <div key={q} style={{ ['--hue' as string]: SIDE[q] }} data-side={q}><strong dir="ltr">{sum(q)}</strong><ol>{rows.filter(r => sideOf(r.id) === q).map(face)}</ol></div>)}</div> : <ol className="score" aria-label={t('points')}>{rows.map(face)}</ol>}
    {map ? <canvas ref={mini} className="minimap" width={282} height={196} aria-hidden="true" /> : null}
    {prefs.meter ? <output className="meter" ref={meter} dir="ltr" /> : null}
    <div className={'stick' + (prefs.stick === 'fixed' ? ' fixed' : '')} ref={stick} aria-hidden="true"><i /></div>
    {playing && state === 'on' ? <div className="hand">
      <button ref={btn} className="toss" aria-label={k ? `${t(`arm_${k}` as Key)}: ${mine!.am}` : t('toss')} data-arm={k || undefined} data-ice={!k && mine && mine.ice > 0 ? '' : undefined} style={k ? { ['--left' as string]: mine!.am / ARM[k].n, ['--arm' as string]: GLOW[k] } : undefined} onPointerDown={e => { setTaught(true); h()?.press(e) }} onPointerMove={e => h()?.pull(e)} onPointerUp={e => h()?.let_(e)} onPointerCancel={e => h()?.let_(e)} onLostPointerCapture={e => h()?.let_(e)} onClick={e => { if (!e.detail) h()?.toss(null) }}>{k ? <img src={icon(k)} alt="" draggable={false} /> : <span />}</button>
      <button ref={dash} className={'slide' + (mine?.numb ? ' numb' : '')} aria-label={t('slide')} title={t('slide')} onPointerDown={e => { e.preventDefault(); e.stopPropagation(); unlock(); h()?.slide() }} onClick={e => { if (!e.detail) h()?.slide() }}><Ico n="slide" /></button>
      <button ref={pow} className={'pow' + (hud?.pw ? ' on' : hud?.has && !hud.pcd ? ' full' : hud?.has ? ' wait' : '')} data-pow={hud?.pw || hud?.has || 0} style={{ ['--arm' as string]: TINT[hud?.pw || hud?.has || 0] || '#dcebf8' }} aria-label={hud?.pw || hud?.has ? t(`pow_${hud.pw || hud.has}` as Key) : t('powNone')} title={t(hud?.pw || hud?.has ? (`pow_${hud.pw || hud.has}` as Key) : 'powNone')} aria-disabled={!hud?.has || !!hud.pw || hud.pcd > 0} onPointerDown={e => { e.preventDefault(); e.stopPropagation(); unlock(); h()?.power() }} onClick={e => { if (!e.detail) h()?.power() }}><Ico n={`p${hud?.pw || hud?.has || 0}`} />{hud?.pw ? <em dir="ltr">{Math.ceil(hud.pl * POWER.last[hud.pw as 1])}</em> : hud?.pcd ? <em dir="ltr">{Math.ceil(hud.pcd * POWER.rest)}</em> : null}</button>
      {k || bare ? <button className="swap" aria-label={t('swap')} title={t('swap')} aria-pressed={bare} onPointerDown={e => { e.preventDefault(); e.stopPropagation(); unlock(); h()?.swap() }} onClick={e => { if (!e.detail) h()?.swap() }}>{bare ? <Ico n="rot" /> : <i />}</button> : null}
      {k ? <b dir="ltr" style={{ background: GLOW[k], color: '#10203e' }}>{ARM[k].n > 20 ? `${Math.ceil((mine!.am / ARM[k].n) * 100)}%` : `×${mine!.am}`}</b> : mine?.ice ? <b dir="ltr">{t('iceN')} ×{mine.ice}</b> : null}</div> : null}
    {playing && (mine?.wet || mine?.boost) && !mine.numb ? <p className="state2" role="status">{mine.wet ? <span className="wet">{t('wetT')}</span> : null}{mine.boost ? <span className="boost">{t('boostT')}</span> : null}</p> : null}
    {playing && mine?.numb ? <p className="numbt" role="status">{t(mine.iced ? 'icedT' : 'numbT')}</p> : null}
    {got && playing && !mine?.numb ? got.k === BOX ? <p className={'got pw' + (got.tip ? ' tip' : '')} role="status" key={`p${got.w}`} style={{ ['--arm' as string]: TINT[Math.max(0, got.w ?? 0)] || '#FF7A59' }}><Ico n={`p${Math.max(0, got.w ?? 0)}`} /><b>{t(got.w === -1 ? 'powNowhere' : (`pow_${got.w}` as Key))}</b>{got.tip ? <span>{t(`ptip_${got.w}` as Key)}</span> : null}</p> : <p className={'got' + (got.tip ? ' tip' : '')} role="status" key={got.k} style={{ ['--arm' as string]: GLOW[got.k] }}><img src={icon(got.k)} alt="" /><b>{t(`arm_${got.k}` as Key)}</b>{got.tip ? <span>{t(`tip_${got.k}` as Key)}</span> : null}</p> : null}
    {state === 'on' && (hud === null || hud.phase === 'count' || stroll) && !calm ? <div className="opening" aria-hidden="true"><b>{title}</b><small>{t(`mt_${land.id}` as Key)}</small></div> : null}
    {state === 'load' ? <p className="big" role="status">{t('cityLoad')}</p> : null}{state === 'no' ? <div className="big no" role="alert"><p>{t(canTown() ? 'cityFail' : 'no3d')}</p><div className="row">{canTown() ? <button className="felt" data-a="retry" onClick={() => { setState('load'); setFilm(true); filming.current = true; setTries(tries + 1) }}>{t('retry')}</button> : null}<button className="felt quiet" onClick={onLeave}>{t('back1')}</button></div></div> : null}
    {state === 'on' && hud?.phase === 'count' && !stroll ? hud.left > RULES.countdown - 0.05 ? <p className="big wait" role="status">{t('waitAll')}</p> : s > 3 ? null : <p className="count" key={s} aria-live="assertive" dir="ltr">{s}</p> : null}
    {state === 'on' && !taught && playing && (hud?.phase === 'count' || stroll) ? <p className="teach"><span className="touch">{t('howTouch')}</span><span className="keys">{t('howKeys')}</span></p> : null}
    {state === 'on' && !playing && info.phase !== 'done' ? <div className="follow"><button className="rb" aria-label={t('prevP')} onClick={() => next(-1)}><Ico n={rtl ? 'chright' : 'chleft'} /></button><p>{mine?.out ? <small>{t('youOut')}</small> : <small>{t('watching')}</small>}<b dir="auto">{nameOf(hud?.follow ?? '')}</b></p><button className="rb" aria-label={t('nextP')} onClick={() => next(1)}><Ico n={rtl ? 'chleft' : 'chright'} /></button></div> : null}
    {lost ? <p className="lost" role="alert">{t('offline')}</p> : null}{extra && state === 'on' ? <div className="drillbar">{extra}</div> : null}
    {sheet === 'help' ? <Help t={t} onClose={() => setSheet('')} /> : null}
    {sheet === 'opts' ? <Options p={prefs} set={change} quality={quality} setQuality={q => { if (q === quality) return; saveQuality(q); setQ(q); if (tierFor(q) !== W.current?.tier) { setState('load'); setTries(tries + 1) } }} loud={quiet ? 0 : loud} setLoud={v => { unlock(); if (quiet !== !v) { setMuted(!v); setQuiet(!v) } if (v) { setVolume(v); setLoud(v) } }} tune={tuneOn} setTune={v => { setTuned(v); setTuneOn(v) }} t={t} onClose={() => setSheet('')} /> : null}
    {askOut ? <div className="ask" role="dialog" aria-modal="true" aria-label={t('warOutQ')} ref={ask}><b>{t('warOutQ')}</b><p>{t('warOutB')}</p><div className="row"><button className="felt" onClick={() => { setAskOut(false); onLeave() }}>{t('warOut')}</button><button className="felt quiet" onClick={() => setAskOut(false)}>{t('stay')}</button></div></div> : null}
    {result}
  </main>
}
