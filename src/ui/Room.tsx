import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BGS, REACTIONS } from '../../shared/ids'
import type { MapId } from '../../shared/maps'
import { cleanMan, DEFAULT_MAN, DEFAULT_TEXT, LIMITS, W, H, type Item, type Man } from '../../shared/scene'
import { MOODS } from '../presets'
import { CODE_RE, normCode } from '../../shared/protocol'
import { asset, copy, paintTree, type Card } from '../export'
import { skyYear } from '../art/fire'
import { crewLayers, crewStand, followMan, HOME_POSE, pinsOut, sceneLayers, standAt, nameAt, pin, plateW, see } from '../art/scene'
import { wrapDeg } from '../art/spin'
import { GREET, nm, T, why, type Key, type Lang } from '../i18n'
import type { Cut } from '../film'
import { layout, dirOf, fitLine, type Placed } from '../text'
import qrcode from 'qrcode-generator'
import { claim, oldSeat, seatBusy, tabSeat, useRoom, wake, type RoomApi } from '../net'
import { ls } from '../store'
import { Studio } from './Studio'
import { ExportSheet } from './ExportSheet'
import { HeadArt, Ico, ItemArt, Sheet, useWide } from './bits'
import { Lobby, SIDES, Train } from './Lobby'
import { BOTS, isBot } from '../../shared/racer'
import { BG_INK } from '../art/sky'
import { part } from './Safe'

/** Asked before the address changes under an open room. True means «stay here». */
export type Guard = React.MutableRefObject<((to: string) => boolean) | null>
type Props = { code: string; lang: Lang; solo: Man; /** what the person pinned on him, photos aside */ pins: Item[]; go: (h: string, swap?: boolean) => void; toast: (s: string) => void; guard: Guard }
const link = (c: string) => `${location.origin}${location.pathname}#room-${c}`
const HUES = ['#C93F42', '#2A6B5C', '#D9723B', '#2B4A6F', '#7C3F63', '#8A5A3C']

/** People paste the whole invite where the code goes, and that is fine. */
const codeIn = (v: string) => (/room-([0-9a-z]{8})/i.exec(v)?.[1] ?? v).toUpperCase().slice(0, 12)

/** Rooms this page walked out of on purpose. Back, or an old link in this tab, asks before going in again. */
const left = new Set<string>()

/** Nobody has to type anything to get in: a friendly stand-in name until they pick their own. */
const NICK = { ar: ['ندفة', 'ثلّوج', 'بردان', 'دفيان', 'گطنة', 'شتوي', 'جليدة', 'رايقة'], en: ['Flurry', 'Frosty', 'Mitten', 'Cocoa', 'Icicle', 'Pinecone', 'Chilly', 'Snowdrop'] }
export const Room = ({ code, lang, solo: mine0, pins, go, toast, guard }: Props) => {
  // Someone who never opened the studio still arrives dressed, so a room is never six copies of one snowman
  const solo = useMemo(() => (JSON.stringify({ ...mine0, x: 0, y: 0, s: 0 }) === JSON.stringify({ ...DEFAULT_MAN, x: 0, y: 0, s: 0 }) ? cleanMan({ ...MOODS[Math.floor(Math.random() * MOODS.length)].make().man, a: 0 }) : { ...mine0, a: 0 }), [mine0])
  const t = T(lang)
  const say = useCallback((k: string, x?: string) => { const s = T(lang)(k as Key); toast(x ? `${x} ${s}` : s) }, [lang, toast])
  const r = useRoom(say), [typed, setTyped] = useState(''), tried = useRef(''), C = normCode(typed), invited = normCode(code)
  const me = () => (ls.get('thaljati:name') ?? '').trim() || NICK[lang][Math.floor(Math.random() * NICK[lang].length)]
  useEffect(() => { wake() }, [])
  const [was, setWas] = useState<ReturnType<typeof oldSeat>>(null)
  const wearing = useMemo(() => followMan(pins, mine0, { ...mine0, ...HOME_POSE }), [pins, mine0]), dress = (c: string | null) => { if (c) r.pinUp(wearing) }
  const fresh = () => { setWas(null); void r.join(invited, me(), solo).then(dress) }
  /** An invite link goes straight in. A refresh keeps this tab's own seat; a second tab is a new guest; a closed tab is offered its old place. */
  const enter = () => { tried.current = code; void (async () => {
    const mine = tabSeat(code)
    if (mine && await claim(mine.id)) { if (await r.resume(code, mine)) return; if (tabSeat(code)) return } // still ours, only the network failed
    const old = oldSeat(code)
    if (old && old.id !== mine?.id && !(await seatBusy(old.id))) return setWas(old)
    fresh()
  })() }
  const back = async () => { const s = was!; setWas(null); if (!(await claim(s.id)) || !(await r.resume(code, s))) fresh() }
  const [again0, setAgain] = useState(false)
  // The link of another room is followed also from the closing words of the last one: they are about that room, not this one
  useEffect(() => { if (!code || tried.current === code || !['idle', 'ended', 'elsewhere'].includes(r.status)) return; const ask = left.has(invited); setWas(null); setAgain(ask); if (ask) { tried.current = code; r.clear() } else enter() }, [code, r.status])
  useEffect(() => { if (r.state && r.status === 'in' && code !== r.state.code) { tried.current = r.state.code; go('room-' + r.state.code, true) } }, [r.state?.code, r.status])
  if (r.state && (r.status === 'in' || r.status === 'lost')) return <Live r={r} lang={lang} toast={toast} go={go} guard={guard} />
  if (r.status === 'elsewhere') return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button><h1>{t('elseT')}</h1><p>{t('elseB')}</p><button className="felt big" onClick={async () => { const s = oldSeat(code); if (s && await r.resume(code, s)) return }}>{t('takeBack')}</button><button className="felt quiet" onClick={fresh}>{t('asGuest')}</button></div></main>
  if (again0) return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('', true)}><Ico n="home" /></button><h1>{t('leftT')}</h1><p>{t('leftB')}</p><button className="felt big" data-a="reenter" onClick={() => { left.delete(invited); setAgain(false); enter() }}>{t('leftGo')}</button><button className="felt quiet" onClick={() => go('', true)}>{t('home')}</button></div></main>
  if (was) return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button><h1>{t('wasT')}</h1><p>{t('wasB')}</p><button className="felt big" onClick={back}><bdi>{t('backAs')} «{was.name}»</bdi></button><button className="felt quiet" onClick={fresh}>{t('asGuest')}</button></div></main>
  const busy = r.status === 'joining'
  const err = r.status === 'ended' ? (r.err === 'ended' || r.err === 'out' ? 'e_' + r.err : 'e_room_not_found') : r.err ? (['room_not_found', 'room_full', 'rate', 'net', 'code', 'shut', 'wait_host'].includes(r.err) ? 'e_' + r.err : r.err === 'seat' ? 'e_room_not_found' : 'e_net') : ''
  const again = !!code && !busy && r.status === 'idle' && ['net', 'rate', 'room_full', 'shut', 'wait_host'].includes(r.err)
  return (
    <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" />
      <div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button>
        <h1>{busy ? t(code ? 'joining' : 'opening') : t('roomT')}</h1>
        {busy ? <><div className="knock" aria-hidden="true"><HeadArt m={solo} /><ItemArt k="fanoos" /></div><p className="note" role="status">{r.slow ? t('waking') : t('moment')}</p></> : <>
          {err ? <p className="err" role="alert">{t(err as Key)}</p> : <p>{t('roomS')}</p>}
          {again ? <button className="felt big" onClick={enter}>{t('retry')}</button> : <>
            <div className="town" aria-hidden="true"><HeadArt m={{ ...solo, hat: 'sidara' }} /><ItemArt k="pinelet" /><HeadArt m={{ ...solo, hat: 'party', hatC: 'gold', eyes: 'happy' }} /></div>
            <button className="felt big" onClick={() => void r.create(me(), solo).then(dress)}>{t('create')}</button>
            <form className="join" onSubmit={e => { e.preventDefault(); if (!CODE_RE.test(C)) return r.setErr('code'); void r.join(C, me(), solo).then(dress) }}><label className="fld"><span>{t('or')}</span><input dir="ltr" value={typed} placeholder="XXXXXXXX" maxLength={200} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-label={t('code')} onChange={e => setTyped(codeIn(e.target.value))} /></label><button className="felt quiet">{t('join')}</button></form></>}
        </>}
      </div>
    </main>
  )
}
/** The link as a picture, for a friend sitting next to you. */
const Qr = ({ url, label }: { url: string; label: string }) => {
  const d = useMemo(() => { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`; return { n, p } }, [url])
  return <svg className="qr" viewBox={`-3 -3 ${d.n + 6} ${d.n + 6}`} role="img" aria-label={label} shapeRendering="crispEdges"><path d={d.p} /></svg>
}
const NameBox = ({ now, on, t }: { now: string; on: (n: string) => void; t: (k: Key) => string }) => { const [v, setV] = useState(ls.get('thaljati:name') ? now : ''); return <form className="namebox" onSubmit={e => { e.preventDefault(); on(v); (document.activeElement as HTMLElement | null)?.blur() }}><label className="fld"><span>{t('yourName')}</span><input dir="auto" value={v} placeholder={now} maxLength={LIMITS.member} autoComplete="nickname" enterKeyHint="done" onChange={e => setV(e.target.value)} onBlur={() => v.trim() && v.trim() !== now && on(v)} /></label></form> }

const BOT_HUE = ['#8A97B8', '#5FA8B8', '#B88AA8', '#A8A05F', '#7FA87F']
const War = part(() => import('../war/War').then(m => ({ default: m.War }))), Stroll = part(() => import('../war/Stroll')), Race = part(() => import('../race/Race').then(m => ({ default: m.Race })))
const Live = ({ r, lang, toast, go, guard }: { r: RoomApi } & Pick<Props, 'lang' | 'toast' | 'go' | 'guard'>) => {
  const t = T(lang), s = r.state!, me = s.members.find(m => m.id === r.you) ?? s.members[0], host = s.hostId === r.you, others = s.members.filter(m => m.id !== r.you), scene = r.roomCtl!.scene, lost = r.status === 'lost', wide = useWide()
  const [turn, setTurn] = useState(0), [asked, setAsked] = useState(() => !!ls.get('thaljati:name')), [sheet, setSheet] = useState<'' | 'invite' | 'card' | 'leave' | 'end' | 'members' | 'war' | 'wincard' | 'out' | 'train'>(host && s.members.length === 1 ? 'invite' : '')
  const [asIs, setAsIs] = useState(false), [out, setOut] = useState(''), [faces, setFaces] = useState<Record<string, number>>({}), linkBox = useRef<HTMLInputElement>(null), [watching, setWatching] = useState(false), [stroll, setStroll] = useState<MapId | null>(null), war = r.war, fighter = !!war?.looks.some(l => l.id === r.you), [quitId, setQuitId] = useState(''), inWar = !!war && (war.phase === 'done' ? fighter || watching : (fighter && quitId !== war.id) || watching), race = r.race, racer = !!race?.looks.some(l => l.id === r.you), inRace = !!race && (race.phase === 'done' ? racer || watching : (racer && quitId !== race.id) || watching), live = (!!war && war.phase !== 'done') || (!!race && race.phase !== 'done')
  useEffect(() => { if (sheet === 'war' || me.ready) { import('../war/War').catch(() => 0); import('../war/world').catch(() => 0) } }, [sheet, me.ready])
  const readyN = s.members.filter(m => m.ready && m.online).length
  // the round begins: whoever said «ready» is taken there, from any sheet and from a walk through the town
  useEffect(() => { if (war && war.phase !== 'done' && fighter) { setSheet(''); setStroll(null) } }, [war?.id])
  /** The phone's Back button, or another invite opened in this tab: close what is open first, and ask before leaving the others. */
  useEffect(() => { if (race && race.phase !== 'done' && racer) { setSheet(''); setStroll(null) } }, [race?.id])
  const [to, setTo] = useState(''), [backs, setBacks] = useState(0), At = useRef({ sheet, stroll, inWar: inWar || inRace }); At.current = { sheet, stroll, inWar: inWar || inRace }
  useEffect(() => {
    guard.current = h => {
      if (h === 'room-' + s.code) return false
      history.pushState(history.state, '', '#room-' + s.code); const a = At.current, other = h.startsWith('room-')
      if (a.inWar) setBacks(n => n + 1); else if (a.stroll && !other) setStroll(null); else if (a.sheet && a.sheet !== 'leave' && !other) setSheet(a.sheet === 'out' ? 'members' : ''); else { setTo(h); setStroll(null); setSheet('leave') }
      return true
    }
    return () => { guard.current = null }
  }, [s.code])
  const nameOf = (id: string) => (id === r.you ? t('you') : s.members.find(m => m.id === id)?.name ?? ''), hue = (id: string) => HUES[Math.max(0, s.members.findIndex(m => m.id === id)) % 6]
  const greet = s.greet >= 0 ? GREET[s.greet][lang === 'ar' ? 0 : 1] : '', here = { mode: 'tree' as const, man: me.man, tree: { ...s.tree, a: turn } }
  /** The group photo is of one moment. Friends can go on decorating while it is painted, posed and saved. */
  const now = { pals: r.pals, items: scene.items, tree: s.tree, bg: s.bg }, [snap, setSnap] = useState(now), aged = sheet === 'card' && (snap.pals !== now.pals || snap.tree !== now.tree || snap.bg !== now.bg), allow = s.members.filter(m => m.inCard).map(m => m.id).join()
  const inShot = snap.pals.filter(p => !s.members.some(m => m.id === p.id && !m.inCard))
  /** Whoever said «not on the card» is on no card, the round's included, also after leaving. */
  const refused = useRef(new Set<string>()); s.members.forEach(m => (m.inCard ? refused.current.delete(m.id) : refused.current.add(m.id)))
  const artOf = useRef({ tree: s.tree, items: scene.items }); artOf.current = { tree: s.tree, items: scene.items }
  /** The middle of the town is this room's own tree, as it looks right now. */
  const townTree = useCallback(async () => { const { tree, items } = artOf.current; return paintTree(sceneLayers({ v: 1, bg: 'shan', snow: 'none', credit: false, text: DEFAULT_TEXT, mode: 'tree', man: DEFAULT_MAN, tree: { ...tree, a: 0 }, items: items.filter(i => i.t) }), tree) }, [])
  // The round's own photo: the winner in front with the crown, everyone as he was when the round began
  const winCard = useMemo<Card | null>(() => {
    if (sheet !== 'wincard' || !war?.result) return null
    const rows = war.result.rows.filter(q => war.looks.some(l => l.id === q.id) && !refused.current.has(q.id)), n = rows.length, order = [[], [0], [0, 1], [2, 0, 1], [2, 3, 0, 1], [3, 2, 4, 0, 1], [3, 4, 2, 5, 0, 1]][n], men: Man[] = []; rows.forEach((q, i) => { men[order[i]] = war.looks.find(l => l.id === q.id)!.man })
    const spots = crewStand(men), plates: string[] = [], tags: Placed[] = [], pals = rows.map((q, i) => { const l = war.looks.find(z => z.id === q.id)!, man = standAt({ ...l.man, a: 0 }, spots[order[i]]); return { id: q.id, name: q.name, man, pins: pinsOut(l.pins, man), online: true } })
    pals.forEach((p, i) => { const q = rows[i], [x, y] = nameAt(p.man), first = q.place === 1, f = fitLine(p.name, 36, plateW(n) - 44), pt = `${q.pts} ${t('pts')}`, w = Math.max(f.w, 150) + 44; plates.push(`<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-27" width="${w}" height="94" rx="28" fill="#1B3355" opacity=".18"/><rect x="${-w / 2}" y="-31" width="${w}" height="94" rx="28" fill="${first ? '#FFE9B8' : '#fff'}" stroke="${first ? '#E2A53A' : hue(p.id)}" stroke-width="5"/>${first ? '<path d="M-34-40h68l8-46-26 18-16-30-16 30-26-18z" fill="#F0B94A" stroke="#B97A1C" stroke-width="4" stroke-linejoin="round"/>' : ''}</g>`); tags.push({ text: f.text, x, y: y + 8, size: f.size, font: 'Marhey', weight: 700, color: '#183E3B', halo: first ? '#FFE9B8' : '#FFFFFF', align: 'center', dir: dirOf(f.text) }, { text: pt, x, y: y + 47, size: 28, font: 'Marhey', weight: 700, color: '#8A2530', halo: first ? '#FFE9B8' : '#FFFFFF', align: 'center', dir: dirOf(pt) }) })
    const title = war.result.draw ? t('drawIs') : rows[0]?.place === 1 ? `${t('winIs')}: ${rows[0].name}` : t('war')
    return { bg: 'night', credit: true, cy: 1716, art: [...crewLayers({ ...s.tree, a: 0 }, scene.items, pals, 'night'), plates.join('')], text: layout({ ...DEFAULT_TEXT, greet: title, y: 0.098, color: BG_INK.night.ink }, 'night')?.lines ?? [], tags }
  }, [sheet, war, allow])
  // One picture of the place, with a pose of its own: turning people for the photo never touches their designs
  const shoot = useMemo<{ card: Card; film: Cut } | null>(() => {
    if (sheet !== 'card') return null
    const pals = inShot.map(p => { const man = { ...p.man, a: faces[p.id] ?? (asIs ? p.man.a : 0) }; return { ...p, man } }), plates: string[] = [], tags: Placed[] = []
    for (const p of pals) { const [x, y] = nameAt(p.man), f = fitLine(p.name, 38, plateW(snap.pals.length) - 44), w = f.w + 44; plates.push(`<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-27" width="${w}" height="58" rx="26" fill="#1B3355" opacity=".18"/><rect x="${-w / 2}" y="-31" width="${w}" height="58" rx="26" fill="#fff" stroke="${hue(p.id)}" stroke-width="5"/></g>`); tags.push({ text: f.text, x, y: y + f.size * 0.27, size: f.size, font: 'Marhey', weight: 700, color: '#183E3B', halo: '#FFFFFF', align: 'center', dir: dirOf(f.text) }) }
    const tree = { ...snap.tree, a: turn }, text = layout({ ...DEFAULT_TEXT, greet, y: 0.118, color: BG_INK[snap.bg].ink }, snap.bg)?.lines ?? [], one = { v: 1, bg: snap.bg, snow: 'light', credit: true, text: DEFAULT_TEXT, tree, man: DEFAULT_MAN } as const
    return {
      card: { bg: snap.bg, year: skyYear(pals.map(p => p.man), snap.items), credit: true, cy: 1690, art: [...crewLayers(tree, snap.items, pals, snap.bg), plates.join('')], text, tags },
      // the same picture, alive: the tree, then everyone from the back row to the front, each a beat after the one before
      film: { bg: snap.bg, snow: 'light', credit: true, cy: 1690, plates: plates.join(''), tags, lines: text, front: snap.items.filter(i => !i.t && !i.m && !i.bk && !i.h), scenes: [{ ...one, mode: 'tree', items: snap.items.filter(i => i.t || i.bk) }, ...[...pals].sort((a, b) => a.man.y - b.man.y).map(p => ({ ...one, mode: 'man' as const, man: p.man, items: p.pins }))] }
    }
  }, [sheet, snap, allow, greet, turn, asIs, faces])

  const url = link(s.code), canShare = !!navigator.share
  /** Copy, and when the browser refuses, leave the link selected so it can be copied by hand. */
  const copyIt = async () => { if (await copy(url)) return toast(t('copied')); const i = linkBox.current; if (i) { i.focus(); i.setSelectionRange(0, i.value.length) } toast(t('copySel')) }
  const send = async () => { try { await navigator.share({ title: t('title'), text: t('inviteMsg'), url }) } catch (e) { if ((e as Error).name !== 'AbortError') void copyIt() } }
  const rename = (n: string) => { r.rename(n); setAsked(true) }
  const on = s.members.filter(m => m.online).length
  const top = <>
    <button className="rb" aria-label={t('leave')} title={t('leave')} onClick={() => { setTo(''); setSheet('leave') }}><Ico n="out" /></button>
    <button className={'state' + (lost ? ' lost2' : '')} onClick={() => setSheet('members')} aria-label={`${t('members')}: ${on} / 6`}><i aria-hidden="true" /><b dir="ltr">{s.members.length}/6</b><span>{lost ? t('reconn') : on === s.members.length ? t('onLine') : `${s.members.length - on} ${t('st_off')}`}</span><Ico n="gear" /></button>
    <button className="felt gold inv" aria-label={t('inviteF')} onClick={() => setSheet('invite')}><Ico n="add" /><span>{t('invShort')}</span></button>
  </>
  const strip = <div className="seats" role="group" aria-label={t('members')}>{s.members.map(m => <button key={m.id} data-seat={m.id} className={(m.online ? '' : 'off') + (m.id === r.you ? ' me' : '')} style={{ ['--hue' as string]: hue(m.id) }} onClick={() => setSheet('members')} aria-label={`${m.name}: ${m.id === s.hostId ? t('host') + ', ' : ''}${t(m.online ? 'st_on' : 'st_off')}`}><span className="face"><HeadArt m={m.man} />{m.id === s.hostId ? <u className="crown"><Ico n="crown" /></u> : null}{m.ready ? <u className="rdy"><Ico n="snowball" /></u> : null}<i className="dot" /></span><b dir="auto">{m.name}</b></button>)}
    {Array.from({ length: 6 - s.members.length }, (_, i) => <button key={'e' + i} className="open" aria-label={t('openSeat')} onClick={() => setSheet('invite')}><span className="face"><Ico n="add" /></span><b>{i ? ' ' : t('invShort')}</b></button>)}</div>
  const side = <>
    <div className="floats" aria-hidden="true">{r.floats.map(f => <span key={f.n} style={{ insetInlineEnd: 14 + (Math.floor(f.n * 1000) % 60) }}><ItemArt k={f.k} /><b style={{ background: hue(f.id) }}>{nameOf(f.id)}</b></span>)}</div>
    {lost ? <p className="lost" role="alert">{t('offline')}</p> : null}
  </>
  const crewPanel = <div className="gather">{wide ? strip : null}
    {others.length > 0 && !asked ? <form className="who" onSubmit={e => { e.preventDefault(); const v = new FormData(e.currentTarget).get('n') as string; if (v.trim()) r.rename(v); setAsked(true) }}><input name="n" dir="auto" aria-label={t('yourName')} placeholder={t('whoAreYou')} maxLength={LIMITS.member} autoComplete="nickname" enterKeyHint="done" /><button aria-label={t('okName')}><Ico n="check" /></button></form> : null}
    <div className="acts2"><button className="felt big gold" data-a="photo" onClick={() => { setFaces({}); setSnap(now); setSheet('card') }}><Ico n="camera" />{t('shot')}</button><button className="felt big" data-a="war" onClick={() => (live ? setWatching(true) : setSheet('war'))}><Ico n={s.game === 'race' ? 'flag' : 'snowball'} />{live ? t(race && race.phase !== 'done' ? 'raceWatch' : 'warWatch') : t('play')}{!live ? readyN ? <i className="cnt" dir="ltr">{readyN}</i> : null : null}</button></div>
    <div className="reacts" role="group" aria-label={t('react')}>{REACTIONS.map(k => <button key={k} data-r={k} aria-label={nm(lang, k)} onClick={() => r.react(k)}><ItemArt k={k} /></button>)}</div>
  </div>
  const cursors = Object.entries(r.cursors).map(([id, c0]) => { const c = c0.a === undefined ? { ...c0, z: 1 } : see({ id, k: '', x: c0.x, y: c0.y, a: c0.a, t: true, s: 1, r: 0, f: false }, here); return c.z < 0 ? null : <div key={id} className="cursor" style={{ transform: `translate(${c.x * W}px,${c.y * H}px)`, color: hue(id) }} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 3l15 8-6.500 1.800L9.500 19z" fill="currentColor" stroke="#fff" strokeWidth="1.600" /></svg><b>{nameOf(id)}</b></div> })
  const pose = <div className="pose">{aged ? <button className="link" data-a="again" onClick={() => setSnap(now)}><Ico n="camera" />{t('photoOld')}</button> : null}<div className="seg" role="group" aria-label={t('camLab')}><button data-cam="all" aria-pressed={!asIs} onClick={() => { setAsIs(false); setFaces({}) }}>{t('camAll')}</button><button data-cam="as" aria-pressed={asIs} onClick={() => { setAsIs(true); setFaces({}) }}>{t('camAs')}</button></div>
    <div className="turns" role="group" aria-label={t('camTurn')}>{inShot.map(p => { const a = faces[p.id] ?? (asIs ? p.man.a : 0); return <button key={p.id} data-turn={p.id} aria-label={`${p.name} ${Math.round(a)}°`} style={{ ['--hue' as string]: hue(p.id) }} onClick={() => setFaces({ ...faces, [p.id]: wrapDeg(Math.round(a / 45) * 45 + 45) })}><HeadArt m={p.man} /><i style={{ transform: `rotate(${-a}deg)` }} /></button> })}</div><small>{t('camTurn')}</small></div>
  const start = async () => { const a = await r.startWar(); if (!a.ok) toast(why(lang, a.err)) }
  const raceSet = { game: (game: 'war' | 'race') => void r.host({ game }), track: r.track, ride: r.ride, set: (p: { fill?: boolean; skill?: 0 | 1 | 2 }) => void r.host(p), start: () => void r.startRace().then(a => { if (!a.ok) toast(why(lang, a.err)) }) }
  const lobby = (after?: boolean) => <Lobby race={raceSet} s={s} you={r.you} hue={hue} t={t} after={after} ready={r.ready} vote={r.vote} side={r.side} mode={mode => void r.host({ mode })} start={() => void start()} goTrain={after ? undefined : () => setSheet('train')} />
  const res = war?.phase === 'done' ? war.result : null
  const result = res ? <section className="podium" role="dialog" aria-label={t('war')}><h2>{res.draw ? t('drawIs') : res.side !== undefined ? <>{t('sideWin')}<b style={{ ['--side' as string]: SIDES[res.side] }}>{t(`side${res.side}`)}</b></> : <>{t('winIs')}<b dir="auto">{res.rows[0].name}</b></>}</h2>{res.sum ? <p className="sum" dir="ltr"><b style={{ background: SIDES[0] }}>{res.sum[0]}</b>:<b style={{ background: SIDES[1] }}>{res.sum[1]}</b></p> : null}<ol>{res.rows.map(q => { const l = war!.looks.find(z => z.id === q.id)!; return <li key={q.id} className={q.place === 1 ? 'first' : ''} style={{ ['--hue' as string]: hue(q.id) }}><i dir="ltr">{q.place}</i><span className="face"><HeadArt m={l.man} />{q.place === 1 ? <u className="crown"><Ico n="crown" /></u> : null}</span><b dir="auto">{q.name}</b><small>{q.hits} {t('hitsN')}</small><strong>{q.pts} {t('pts')}</strong>{q.team !== undefined ? <em style={{ background: SIDES[q.team] }} aria-label={t(`side${q.team}`)} /> : null}</li> })}</ol>
    <div className="row"><button className="felt gold" data-a="wincard" onClick={() => setSheet('wincard')}><Ico n="camera" />{t('winCard')}</button><button className="felt quiet" data-a="decorate" onClick={() => { r.ready(false); setWatching(false); r.closeWar() }}>{t('decorate')}</button></div>{lobby(true)}</section> : null
  if (inRace) { const info = { ...race!, looks: race!.looks.map(l => (l.bot ? { ...l, name: BOTS.find(b => b.id === l.id)?.n[lang === 'ar' ? 0 : 1] ?? l.name } : l)) }; return <Suspense fallback={<main className="war race"><p className="big" role="status">{t('rLoad')}</p></main>}><Race key={race!.id} info={info} backs={backs} you={r.you} line={r.raceLine} hue={id => (isBot(id) ? BOT_HUE[Number(id[1])] : hue(id))} t={t} lost={lost} foot={race!.phase === 'done' ? <><div className="row"><button className="felt quiet" data-a="decorate" onClick={() => { r.ready(false); setWatching(false); r.closeRace() }}>{t('decorate')}</button></div>{lobby(true)}</> : undefined} onLeave={() => { if (racer && race!.phase !== 'done') { r.raceLine.quit(); setQuitId(race!.id) } setWatching(false); if (race!.phase === 'done') r.closeRace() }} /></Suspense> }
  if (inWar) return <><Suspense fallback={<main className="war"><p className="big" role="status">{t('cityLoad')}</p></main>}><War key={war!.id} info={war!} backs={backs} you={r.you} line={r.line} hue={hue} tree={townTree} t={t} lost={lost} result={result} onLeave={() => { if (fighter && war!.phase !== 'done') { r.line.quit(); setQuitId(war!.id) } setWatching(false); if (war!.phase === 'done') r.closeWar() }} /></Suspense>{winCard ? <ExportSheet card={winCard} lang={lang} title={t('winCard')} toast={toast} onClose={() => setSheet('')} /> : null}</>
  if (stroll) return <Suspense fallback={null}><Stroll map={stroll} look={{ id: r.you, name: me.name, man: { ...me.man, a: 0 }, pins: r.pals.find(p => p.id === r.you) ? s.items.filter(i => i.m && i.by === r.you && !i.h) : [] }} hue={hue} tree={townTree} t={t} onLeave={() => setStroll(null)} /></Suspense>
  return <>
    <Studio mode="both" ctl={r.roomCtl!} lang={lang} startTab="crew" top={top} strip2={wide ? undefined : strip} side={side} toast={toast} shared crewPanel={crewPanel} crew={{ pals: r.pals, me: r.you, hue, away: t('st_off') }}
      tagOf={id => { const i = s.items.find(x => x.id === id); return i && !i.m ? `${t('by')} ${nameOf(i.by) || '…'}` : undefined }} onTurn={setTurn} onPointer={(x, y) => { const q = pin(here, x, y); r.cursor(q.x, q.y, q.t ? q.a : undefined) }}>{cursors}</Studio>
    {sheet === 'invite' ? <Sheet label={t('inviteF')} onClose={() => setSheet('')} cls="invite"><button className="rb x" aria-label={t('close')} onClick={() => setSheet('')}><Ico n="close" /></button>
      <h2>{t('inviteT')}</h2>{s.shut ? <p className="err" role="status">{t('shutNote')} {host ? <button className="link" onClick={() => void r.host({ shut: false })}>{t('openDoor')}</button> : null}</p> : null}
      <div className="ways"><a className="felt big" href={`https://wa.me/?text=${encodeURIComponent(t('inviteMsg') + '\n' + url)}`} target="_blank" rel="noopener noreferrer"><Ico n="chat" />{t('viaWa')}</a>
        {canShare ? <button className="felt gold" onClick={send}><Ico n="share" />{t('viaApps')}</button> : null}<button className="felt quiet" onClick={copyIt}><Ico n="link" />{t('copyLink')}</button></div>
      <input ref={linkBox} className="linkbox" dir="ltr" readOnly value={url} aria-label={t('linkLab')} onFocus={e => e.currentTarget.setSelectionRange(0, url.length)} />
      <div className="near"><Qr url={url} label={t('scan')} /><p>{t('scan')}<b className="codeline" dir="ltr">{s.code}</b></p></div>
      <div className="came" role="status">{others.length ? others.map(m => <span key={m.id}><HeadArt m={m.man} /><b dir="auto">{m.name}</b></span>) : <p>{t('nobodyYet')}</p>}</div>
      <button className="link" onClick={() => setSheet('')}>{t(others.length ? 'letsGo' : 'startAlone')}</button></Sheet> : null}
    {sheet === 'members' ? <Sheet label={t('members')} onClose={() => setSheet('')} cls="roster"><button className="rb x" aria-label={t('close')} onClick={() => setSheet('')}><Ico n="close" /></button>
      <h2>{t('members')} <small dir="ltr">{s.members.length}/6</small></h2>
      <ul>{s.members.map(m => <li key={m.id} className={m.online ? '' : 'off'} style={{ ['--hue' as string]: hue(m.id) }}><span className="face"><HeadArt m={m.man} /></span><b dir="auto">{m.name}</b>{m.id === r.you ? <em>{t('you')}</em> : null}{m.id === s.hostId ? <u><Ico n="crown" />{t('host')}</u> : null}<small><i className="dot" />{t(m.online ? 'st_on' : 'st_off')}</small>{host && m.id !== r.you ? <button className="rb" data-a="out" aria-label={`${t('kick')}: ${m.name}`} title={t('kick')} onClick={() => { setOut(m.id); setSheet('out') }}><Ico n="out" /></button> : null}</li>)}</ul>
      <NameBox key={me.name} now={me.name} on={rename} t={t} />
      <button className={'consent' + (me.inCard ? ' on' : '')} aria-pressed={me.inCard} onClick={() => r.consent(!me.inCard)}><i>{me.inCard ? <Ico n="check" /> : null}</i>{t('incard')}</button>
      {host ? <button className={'consent' + (s.shut ? ' on' : '')} data-a="shut" aria-pressed={!!s.shut} onClick={() => void r.host({ shut: !s.shut })}><i>{s.shut ? <Ico n="check" /> : null}</i>{t('shut')}</button> : null}
      {host ? <div className="hostset"><h3>{t('placeFor')}</h3><div className="bgs">{BGS.map(b => <button key={b} aria-pressed={s.bg === b} aria-label={nm(lang, b)} onClick={() => r.host({ bg: b })}><img src={asset(`bg/${b}-t.webp`)} alt="" /></button>)}</div>
        <h3>{t('cardGreet')}</h3><div className="ready">{GREET.map((g, i) => <button key={i} aria-pressed={s.greet === i} onClick={() => r.host({ greet: s.greet === i ? -1 : i })}>{g[lang === 'ar' ? 0 : 1]}</button>)}</div>
        <button className="link hot" onClick={() => setSheet('end')}>{t('end')}</button></div> : null}
      <p className="hint">{t('ttl')}</p></Sheet> : null}
    {sheet === 'war' ? <Sheet label={t('play')} onClose={() => setSheet('')} cls="lobbyw"><button className="rb x" aria-label={t('close')} onClick={() => setSheet('')}><Ico n="close" /></button><h2>{t('play')}</h2>{lobby()}</Sheet> : null}
    {sheet === 'train' ? <Sheet label={t('trainT')} onClose={() => setSheet('war')} cls="lobbyw"><button className="rb x" aria-label={t('close')} onClick={() => setSheet('war')}><Ico n="close" /></button><h2>{t('trainT')}</h2><Train t={t} on={m => { setSheet(''); setStroll(m) }} onBack={() => setSheet('war')} /></Sheet> : null}
    {shoot ? <ExportSheet card={shoot.card} film={shoot.film} lang={lang} title={t('r_all')} toast={toast} extra={pose} onClose={() => setSheet('')} /> : null}
    {sheet === 'leave' ? <Sheet label={t('leaveQ')} onClose={() => { setTo(''); setSheet('') }} cls="small"><h2>{t('leaveQ')}</h2><p>{t('leaveB')}</p><div className="row"><button className="felt" onClick={() => { guard.current = null; left.add(s.code); r.leave(); go(to, true) }}>{t('leave')}</button><button className="felt quiet" onClick={() => { setTo(''); setSheet('') }}>{t('stayIn')}</button></div></Sheet> : null}
    {sheet === 'out' ? <Sheet label={t('kick')} onClose={() => setSheet('members')} cls="small"><h2><bdi>{nameOf(out)}</bdi><br />{t('kickQ')}</h2><p>{t('kickB')}</p><div className="row"><button className="felt" data-a="outshut" onClick={() => { void r.host({ shut: true }); void r.kick(out); setSheet('members') }}>{t('kickShut')}</button><button className="felt quiet" data-a="outonly" onClick={() => { void r.kick(out); setSheet('members') }}>{t('kickOnly')}</button><button className="link" onClick={() => setSheet('members')}>{t('cancel')}</button></div></Sheet> : null}
    {sheet === 'end' ? <Sheet label={t('endQ')} onClose={() => setSheet('')} cls="small"><h2>{t('endQ')}</h2><p>{t('endB')}</p><div className="row"><button className="felt" onClick={() => r.end()}>{t('end')}</button><button className="felt quiet" onClick={() => setSheet('')}>{t('cancel')}</button></div></Sheet> : null}
  </>
}
