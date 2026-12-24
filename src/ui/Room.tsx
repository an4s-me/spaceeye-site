import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BGS, REACTIONS } from '../../shared/ids'
import { cleanMan, DEFAULT_MAN, DEFAULT_TEXT, LIMITS, W, H, type Man } from '../../shared/scene'
import { MOODS } from '../presets'
import { CODE_RE, normCode } from '../../shared/protocol'
import { asset, copy, type Card } from '../export'
import { crewLayers, nameAt, pin, see } from '../art/scene'
import { GREET, nm, T, type Key, type Lang } from '../i18n'
import { layout, dirOf, type Placed } from '../text'
import qrcode from 'qrcode-generator'
import { claim, oldSeat, seatBusy, tabSeat, useRoom, wake, type RoomApi } from '../net'
import { ls } from '../store'
import { Studio } from './Studio'
import { ExportSheet } from './ExportSheet'
import { HeadArt, Ico, ItemArt, Sheet } from './bits'
import { BG_INK } from '../art/sky'

type Props = { code: string; lang: Lang; solo: Man; go: (h: string) => void; toast: (s: string) => void }
const link = (c: string) => `${location.origin}${location.pathname}#room-${c}`
const HUES = ['#C93F42', '#2A6B5C', '#D9723B', '#2B4A6F', '#7C3F63', '#8A5A3C']

/** Nobody has to type anything to get in: a friendly stand-in name until they pick their own. */
const NICK = { ar: ['ندفة', 'ثلّوج', 'بردان', 'دفيان', 'گطنة', 'شتوي', 'جليدة', 'رايقة'], en: ['Flurry', 'Frosty', 'Mitten', 'Cocoa', 'Icicle', 'Pinecone', 'Chilly', 'Snowdrop'] }
export const Room = ({ code, lang, solo: mine0, go, toast }: Props) => {
  // Someone who never opened the studio still arrives dressed, so a room is never six copies of one snowman
  const solo = useMemo(() => (JSON.stringify({ ...mine0, x: 0, y: 0, s: 0 }) === JSON.stringify({ ...DEFAULT_MAN, x: 0, y: 0, s: 0 }) ? cleanMan({ ...MOODS[Math.floor(Math.random() * MOODS.length)].make().man, a: 0 }) : mine0), [mine0])
  const t = T(lang)
  const say = useCallback((k: string, x?: string) => { const s = T(lang)(k as Key); toast(x ? `${x} ${s}` : s) }, [lang, toast])
  const r = useRoom(say), [typed, setTyped] = useState(''), tried = useRef(''), C = normCode(typed), invited = normCode(code)
  const me = () => (ls.get('thaljati:name') ?? '').trim() || NICK[lang][Math.floor(Math.random() * NICK[lang].length)]
  useEffect(() => { wake() }, [])
  const [was, setWas] = useState<ReturnType<typeof oldSeat>>(null)
  const fresh = () => { setWas(null); void r.join(invited, me(), solo) }
  /** An invite link goes straight in. A refresh keeps this tab's own seat; a second tab is a new guest; a closed tab is offered its old place. */
  const enter = () => { tried.current = code; void (async () => {
    const mine = tabSeat(code)
    if (mine && await claim(mine.id)) { if (await r.resume(code, mine)) return; if (tabSeat(code)) return } // still ours, only the network failed
    const old = oldSeat(code)
    if (old && old.id !== mine?.id && !(await seatBusy(old.id))) return setWas(old)
    fresh()
  })() }
  const back = async () => { const s = was!; setWas(null); if (!(await claim(s.id)) || !(await r.resume(code, s))) fresh() }
  useEffect(() => { if (code && tried.current !== code && r.status === 'idle') enter() }, [code])
  useEffect(() => { if (r.state && r.status === 'in' && code !== r.state.code) { tried.current = r.state.code; go('room-' + r.state.code) } }, [r.state?.code, r.status])
  if (r.state && (r.status === 'in' || r.status === 'lost')) return <Live r={r} lang={lang} toast={toast} go={go} />
  if (r.status === 'elsewhere') return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button><h1>{t('elseT')}</h1><p>{t('elseB')}</p><button className="felt big" onClick={async () => { const s = oldSeat(code); if (s && await r.resume(code, s)) return }}>{t('takeBack')}</button><button className="felt quiet" onClick={fresh}>{t('asGuest')}</button></div></main>
  if (was) return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button><h1>{t('wasT')}</h1><p>{t('wasB')}</p><button className="felt big" onClick={back}><bdi>{t('backAs')} «{was.name}»</bdi></button><button className="felt quiet" onClick={fresh}>{t('asGuest')}</button></div></main>
  const busy = r.status === 'joining'
  const err = r.status === 'ended' ? (r.err === 'ended' ? 'e_ended' : 'e_room_not_found') : r.err ? (['room_not_found', 'room_full', 'rate', 'net', 'code'].includes(r.err) ? 'e_' + r.err : r.err === 'seat' ? 'e_room_not_found' : 'e_net') : ''
  const again = !!code && !busy && r.status === 'idle' && ['net', 'rate', 'room_full'].includes(r.err)
  return (
    <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" />
      <div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button>
        <h1>{busy ? t(code ? 'joining' : 'opening') : t('roomT')}</h1>
        {busy ? <><div className="knock" aria-hidden="true"><HeadArt tall m={solo} /><ItemArt k="fanoos" /></div><p className="note" role="status">{r.slow ? t('waking') : t('moment')}</p></> : <>
          {err ? <p className="err" role="alert">{t(err as Key)}</p> : <p>{t('roomS')}</p>}
          {again ? <button className="felt big" onClick={enter}>{t('retry')}</button> : <>
            <div className="town" aria-hidden="true"><HeadArt tall m={{ ...solo, hat: 'sidara' }} /><ItemArt k="pinelet" /><HeadArt tall m={{ ...solo, hat: 'party', hatC: 'gold', eyes: 'happy' }} /></div>
            <button className="felt big" onClick={() => void r.create(me(), solo)}>{t('create')}</button>
            <form className="join" onSubmit={e => { e.preventDefault(); if (!CODE_RE.test(C)) return r.setErr('code'); void r.join(C, me(), solo) }}><label className="fld"><span>{t('or')}</span><input dir="ltr" value={typed} placeholder="XXXXXXXX" maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-label={t('code')} onChange={e => setTyped(e.target.value.toUpperCase())} /></label><button className="felt quiet">{t('join')}</button></form></>}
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

const Live = ({ r, lang, toast, go }: { r: RoomApi; lang: Lang; toast: (s: string) => void; go: (h: string) => void }) => {
  const t = T(lang), s = r.state!, me = s.members.find(m => m.id === r.you) ?? s.members[0], host = s.hostId === r.you, others = s.members.filter(m => m.id !== r.you), scene = r.roomCtl!.scene
  const [turn, setTurn] = useState(0), [asked, setAsked] = useState(() => !!ls.get('thaljati:name')), [gather, setGather] = useState(0), [sheet, setSheet] = useState<'' | 'invite' | 'card' | 'leave' | 'end'>(host && s.members.length === 1 ? 'invite' : '')
  const nameOf = (id: string) => (id === r.you ? t('you') : s.members.find(m => m.id === id)?.name ?? ''), hue = (id: string) => HUES[Math.max(0, s.members.findIndex(m => m.id === id)) % 6]
  const greet = s.greet >= 0 ? GREET[s.greet][lang === 'ar' ? 0 : 1] : '', here = { mode: 'tree' as const, man: me.man, tree: { ...s.tree, a: turn } }
  // One picture of the place exactly as it stands, painted when someone asks for it
  const card = useMemo<Card | null>(() => {
    if (sheet !== 'card') return null
    const pals = r.pals.filter(p => s.members.find(m => m.id === p.id)?.inCard)
    const tag = (p: (typeof pals)[number]): Placed => ({ text: p.name, x: nameAt(p.man, r.pals.length)[0], y: nameAt(p.man, r.pals.length)[1], size: pals.length > 4 ? 28 : 34, font: 'Marhey', weight: 700, color: '#183E3B', halo: '#FFFFFF', align: 'center', dir: dirOf(p.name) })
    return { bg: s.bg, credit: true, art: crewLayers({ ...s.tree, a: turn }, scene.items, pals, s.bg), text: [...(layout({ ...DEFAULT_TEXT, greet, y: 0.15, color: BG_INK[s.bg].ink }, s.bg)?.lines ?? []), ...pals.map(tag)] }
  }, [sheet, r.pals, scene.items, s.tree, s.bg, greet, turn])

  const url = link(s.code), canShare = !!navigator.share
  const copyIt = async () => toast((await copy(url)) ? t('copied') : url)
  const send = async () => { try { await navigator.share({ title: t('title'), text: t('inviteMsg'), url }) } catch (e) { if ((e as Error).name !== 'AbortError') void copyIt() } }
  const rename = (n: string) => { r.rename(n); setAsked(true) }
  const top = <>
    <button className="rb" aria-label={t('leave')} title={t('leave')} onClick={() => setSheet('leave')}><Ico n="out" /></button>
    <button className="crowd" onClick={() => setGather(n => n + 1)} aria-label={`${t('all')} ${s.members.length}`}>{s.members.map(m => <span key={m.id} className={m.online ? '' : 'off'} style={{ borderColor: hue(m.id) }}><HeadArt tall m={m.man} /></span>)}</button>
    <button className="rb inv" aria-label={t('inviteF')} title={t('inviteF')} onClick={() => setSheet('invite')}><Ico n="add" /></button>
    <button className="felt go" onClick={() => setSheet('card')}>{t('done')}</button>
  </>
  const side = <>
    <div className="floats" aria-hidden="true">{r.floats.map(f => <span key={f.n} style={{ insetInlineEnd: 14 + (Math.floor(f.n * 1000) % 60) }}><ItemArt k={f.k} /><b style={{ background: hue(f.id) }}>{nameOf(f.id)}</b></span>)}</div>
    {r.status === 'lost' ? <p className="lost" role="alert">{t('offline')}</p> : others.length === 0 ? <button className="lost calm" onClick={() => setSheet('invite')}>{t('alone')}</button>
      : !asked ? <form className="lost calm who" onSubmit={e => { e.preventDefault(); const v = new FormData(e.currentTarget).get('n') as string; if (v.trim()) r.rename(v); setAsked(true) }}><input name="n" dir="auto" aria-label={t('yourName')} placeholder={t('whoAreYou')} maxLength={LIMITS.member} autoComplete="nickname" enterKeyHint="done" /><button aria-label={t('okName')}><Ico n="check" /></button></form> : null}
  </>
  const crewPanel = <div className="gang">
    <b className="count" role="status">{t('online')} {s.members.filter(m => m.online).length} / 6</b>
    <div className="mates">{s.members.map(m => <span key={m.id} className={m.online ? '' : 'off'}><HeadArt tall m={m.man} /><b dir="auto" style={{ color: hue(m.id) }}>{m.name}</b><small>{m.id === r.you ? t('you') : m.online ? (m.id === s.hostId ? t('host') : '') : t('away')}</small></span>)}
      {s.members.length < 6 ? <button className="addmate" onClick={() => setSheet('invite')}><Ico n="add" /><b>{t('inviteF')}</b></button> : null}</div>
    <div className="reacts" role="group" aria-label={t('react')}>{REACTIONS.map(k => <button key={k} data-r={k} aria-label={nm(lang, k)} onClick={() => r.react(k)}><ItemArt k={k} /></button>)}</div>
    <button className={'consent' + (me.inCard ? ' on' : '')} aria-pressed={me.inCard} onClick={() => r.consent(!me.inCard)}><i>{me.inCard ? <Ico n="check" /> : null}</i>{t('incard')}</button>
    <NameBox key={me.name} now={me.name} on={rename} t={t} />
    {host ? <><h3>{t('placeFor')}</h3><div className="bgs">{BGS.map(b => <button key={b} aria-pressed={s.bg === b} aria-label={nm(lang, b)} onClick={() => r.host({ bg: b })}><img src={asset(`bg/${b}-t.webp`)} alt="" /></button>)}</div>
      <h3>{t('cardGreet')}</h3><div className="ready">{GREET.map((g, i) => <button key={i} aria-pressed={s.greet === i} onClick={() => r.host({ greet: s.greet === i ? -1 : i })}>{g[lang === 'ar' ? 0 : 1]}</button>)}</div>
      <button className="link hot" onClick={() => setSheet('end')}>{t('end')}</button></> : null}
    <p className="hint">{t('ttl')}</p>
  </div>
  const cursors = Object.entries(r.cursors).map(([id, c0]) => { const c = c0.a === undefined ? { ...c0, z: 1 } : see({ id, k: '', x: c0.x, y: c0.y, a: c0.a, t: true, s: 1, r: 0, f: false }, here); return c.z < 0 ? null : <div key={id} className="cursor" style={{ transform: `translate(${c.x * W}px,${c.y * H}px)`, color: hue(id) }} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 3l15 8-6.500 1.800L9.500 19z" fill="currentColor" stroke="#fff" strokeWidth="1.600" /></svg><b>{nameOf(id)}</b></div> })
  return <>
    <Studio mode="both" ctl={r.roomCtl!} lang={lang} startTab="crew" top={top} side={side} toast={toast} shared gather={gather} crewPanel={crewPanel} crew={{ pals: r.pals, me: r.you, hue, away: t('away') }}
      tagOf={id => { const i = s.items.find(x => x.id === id); return i && !i.m ? `${t('by')} ${nameOf(i.by) || '…'}` : undefined }} onTurn={setTurn} onPointer={(x, y) => { const q = pin(here, x, y); r.cursor(q.x, q.y, q.t ? q.a : undefined) }}>{cursors}</Studio>
    {sheet === 'invite' ? <Sheet label={t('inviteF')} onClose={() => setSheet('')} cls="invite"><button className="rb x" aria-label={t('close')} onClick={() => setSheet('')}><Ico n="close" /></button>
      <h2>{t('inviteT')}</h2>
      <div className="ways"><a className="felt big" href={`https://wa.me/?text=${encodeURIComponent(t('inviteMsg') + '\n' + url)}`} target="_blank" rel="noopener noreferrer"><Ico n="chat" />{t('viaWa')}</a>
        {canShare ? <button className="felt gold" onClick={send}><Ico n="share" />{t('viaApps')}</button> : null}<button className="felt quiet" onClick={copyIt}><Ico n="link" />{t('copyLink')}</button></div>
      <div className="near"><Qr url={url} label={t('scan')} /><p>{t('scan')}<b className="codeline" dir="ltr">{s.code}</b></p></div>
      <div className="came" role="status">{others.length ? others.map(m => <span key={m.id}><HeadArt tall m={m.man} /><b dir="auto">{m.name}</b></span>) : <p>{t('nobodyYet')}</p>}</div>
      <button className="link" onClick={() => setSheet('')}>{t(others.length ? 'letsGo' : 'startAlone')}</button></Sheet> : null}
    {card ? <ExportSheet card={card} lang={lang} title={t('r_all')} toast={toast} onClose={() => setSheet('')} /> : null}
    {sheet === 'leave' ? <Sheet label={t('leaveQ')} onClose={() => setSheet('')} cls="small"><h2>{t('leaveQ')}</h2><p>{t('leaveB')}</p><div className="row"><button className="felt" onClick={() => { r.leave(); go('') }}>{t('leave')}</button><button className="felt quiet" onClick={() => setSheet('')}>{t('cancel')}</button></div></Sheet> : null}
    {sheet === 'end' ? <Sheet label={t('endQ')} onClose={() => setSheet('')} cls="small"><h2>{t('endQ')}</h2><p>{t('endB')}</p><div className="row"><button className="felt" onClick={() => r.end()}>{t('end')}</button><button className="felt quiet" onClick={() => setSheet('')}>{t('cancel')}</button></div></Sheet> : null}
  </>
}
