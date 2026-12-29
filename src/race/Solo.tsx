import { useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_MAN, type Item, type Man } from '../../shared/scene'
import type { Level } from '../../shared/racer'
import { TRACKS } from '../../shared/track'
import { asset } from '../export'
import { T, type Key, type Lang } from '../i18n'
import { canTown, Ico } from '../ui/bits'
import { ls } from '../store'
import { unlock } from '../war/sound'
import { RideCards, TrackCards } from './Cards'
import { homeRace } from './line'
import { clock, Race } from './Race'
import { bests, ghostOf, keepBest, keepGhost, keepPick, picked, type Pick } from './store'
const HUES = ['#e4506a', '#3b8fd6', '#37a66b', '#e79a2f', '#9a6bd0', '#24a7a7']
/** The machines wear names of things in the kitchen, so nobody takes them for people. */
const BOTS: { n: [string, string]; m: Partial<Man> }[] = [{ n: ['قوري', 'Teapot'], m: { hat: 'pot', scarf: 'stripe' } }, { n: ['مكناسة', 'Broom'], m: { hat: 'beanie', scarf: 'plaid' } }, { n: ['صوبة', 'Heater'], m: { hat: 'top', scarf: 'dots' } }, { n: ['ملعقة', 'Spoon'], m: { hat: 'party', scarf: 'nordic' } }, { n: ['صينية', 'Tray'], m: { hat: 'santa', scarf: 'knit' } }]
const SKILL: Record<Level, Level[]> = { 0: [0, 0, 0, 0, 1], 1: [0, 1, 1, 1, 2], 2: [1, 2, 2, 2, 2] }
const Drive = ({ p, man, pins, lang, t, backs, onNext, onMenu, again }: { p: Pick; man: Man; pins: Item[]; lang: Lang; t: (k: Key) => string; backs: number; onNext: () => void; onMenu: () => void; again: () => void }) => {
  const me = 'me', [rec, setRec] = useState(false), [ghost] = useState(() => (p.kind === 'time' ? ghostOf(p.track) : null)), best = useRef(ghost?.lap ?? 0)
  const g = useMemo(() => { const looks = [{ id: me, name: ls.get('thaljati:name') || t('you'), man: { ...man, a: 0 }, pins, ride: p.ride }, ...(p.kind === 'time' ? [] : BOTS.map((b, i) => ({ id: `b${i}`, name: b.n[lang === 'ar' ? 0 : 1], man: { ...DEFAULT_MAN, ...b.m, a: 0 } as Man, pins: [], ride: (p.ride + 1 + i) % 4, bot: true })))]; return homeRace(looks, p.track, me, id => SKILL[p.level][Number(id[1])] ?? 1, p.kind === 'time') }, [])
  const info = useMemo(() => g.R.state(), [g]), hue = (id: string) => (id === me ? HUES[0] : HUES[1 + Number(id[1])] ?? '#888')
  return <Race info={info} you={me} line={g.line} hue={hue} t={t} backs={backs} trial={p.kind === 'time'} ghost={ghost} onLap={(s, path) => { const r = keepBest(p.track, 'lap', s); if (p.kind === 'time' && (!best.current || s < best.current)) { best.current = s; keepGhost(p.track, { lap: s, p: path }) } if (r) setRec(true) }} onDone={total => { if (keepBest(p.track, 'total', total)) setRec(true) }} onLeave={onMenu}
    foot={<>{rec ? <p className="newrec">{t('rNew')}</p> : null}<div className="row"><button className="felt gold" data-a="again" onClick={again}><Ico n="rot" />{t('rAgain')}</button><button className="felt" data-a="next" onClick={onNext}><Ico n="flag" />{t('rNext')}</button></div><button className="link" data-a="menu" onClick={onMenu}>{t('rChange')}</button></>} />
}
/** Racing alone: it starts at once, whether or not the rooms are awake. */
const Solo = ({ man, pins, lang, go, guard, setLang }: { man: Man; pins: Item[]; lang: Lang; go: (h: string) => void; guard: React.MutableRefObject<((to: string) => boolean) | null>; setLang: () => void }) => {
  const t = T(lang), [p, setP] = useState(picked), [run, setRun] = useState(0), [backs, setBacks] = useState(0), can = canTown(), b = bests(), set = (q: Partial<Pick>) => { const n = { ...p, ...q }; setP(n); keepPick(n) }
  const Run = useRef(run); Run.current = run
  useEffect(() => { guard.current = to => { if (!Run.current || to.startsWith('room-')) return false; history.pushState({ here: 1 }, '', '#race'); setBacks(n => n + 1); return true }; return () => { guard.current = null } }, [])
  useEffect(() => { if (can) { import('./world').catch(() => 0) } }, [])
  const start = () => { unlock(); setRun(n => n + 1) }, stop = () => { setRun(0); setBacks(0) }
  if (run) return <Drive key={run} p={p} man={man} pins={pins} lang={lang} t={t} backs={backs} onMenu={stop} again={() => { setBacks(0); setRun(n => n + 1) }} onNext={() => { set({ track: TRACKS[(TRACKS.indexOf(p.track) + 1) % TRACKS.length] }); setBacks(0); setRun(n => n + 1) }} />
  return <main className="lobby racem"><img className="back" src={asset('bg/night.webp')} alt="" />
    <div className="card"><header><button className="rb" aria-label={t('home')} title={t('home')} onClick={() => go('')}><Ico n="home" /></button><h1>{t('race')}</h1><button className="rb lg" onClick={setLang} aria-label={t('lang')}>{lang === 'ar' ? 'EN' : 'ع'}</button></header>
      <div className="cols"><section><h2>{t('rTrackT')}</h2><TrackCards now={p.track} on={m => m !== 'any' && set({ track: m })} t={t} note={m => (b[m]?.lap ? clock(b[m]!.lap) : undefined)} /></section>
        <section><h2>{t('rRideT')}</h2><RideCards now={p.ride} on={ride => set({ ride })} t={t} /><p className="hint">{t('rRideB')}</p>
          <div className="seg" role="group" aria-label={t('gameT')} style={{ ['--n' as string]: 2 }}>{(['bots', 'time'] as const).map(k => <button key={k} data-kind={k} aria-pressed={p.kind === k} onClick={() => set({ kind: k })}>{t(k === 'bots' ? 'rSolo' : 'rTrial')}</button>)}</div>
          {p.kind === 'bots' ? <div className="lv"><span>{t('rLevel')}</span><div className="seg" role="group" aria-label={t('rLevel')} style={{ ['--n' as string]: 3 }}>{([0, 1, 2] as const).map(k => <button key={k} data-level={k} aria-pressed={p.level === k} onClick={() => set({ level: k })}>{t(`lv_${k}` as Key)}</button>)}</div></div> : <p className="hint">{t('rTrialB')}</p>}</section></div>
      <div className="launch">{can ? <button className="felt big gold" data-a="go" onClick={start}><Ico n="flag" />{t('rStart')}</button> : <p className="hint" role="alert">{t('no3d')}</p>}<button className="link" data-a="friends" onClick={() => go('room')}>{t('rWith')}</button></div></div>
  </main>
}
export default Solo
