import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BGS, REACTIONS } from '../../shared/ids'
import { DEFAULT_TEXT, LIMITS, W, H, type Man, type Scene } from '../../shared/scene'
import { CODE_RE, normCode, type RoomMode } from '../../shared/protocol'
import { asset, copy, type Card } from '../export'
import { groupArt, groupSpots, sceneArt } from '../art/scene'
import { GREET, nm, T, type Key, type Lang } from '../i18n'
import { layout, dirOf, type Placed } from '../text'
import { savedSeat, useRoom, wake, type RoomApi } from '../net'
import { ls, type Ctl } from '../store'
import { MAN_TABS, Studio, TREE_TABS } from './Studio'
import { ExportSheet } from './ExportSheet'
import { HeadArt, Ico, ItemArt, ManArt, Sheet } from './bits'
import { BG_INK } from '../art/sky'

type Props = { code: string; lang: Lang; solo: Man; go: (h: string) => void; toast: (s: string) => void }
const link = (c: string) => `${location.origin}${location.pathname}#room-${c}`
const HUES = ['#C93F42', '#2A6B5C', '#D9723B', '#2B4A6F', '#7C3F63', '#8A5A3C']

export const Room = ({ code, lang, solo, go, toast }: Props) => {
  const t = T(lang)
  const say = useCallback((k: string, x?: string) => { const s = T(lang)(k as Key); toast(x ? (lang === 'ar' ? `${x} ${s}` : `${x} ${s}`) : s) }, [lang, toast])
  const r = useRoom(say), [name, setName] = useState(ls.get('thaljati:name') ?? ''), [typed, setTyped] = useState(code), [mode, setMode] = useState<RoomMode>('men'), tried = useRef('')
  useEffect(() => { wake() }, [])
  useEffect(() => { if (code && savedSeat(code) && tried.current !== code && r.status === 'idle') { tried.current = code; void r.resume(code) } }, [code])
  useEffect(() => { if (r.state && r.status === 'in' && code !== r.state.code) go('room-' + r.state.code) }, [r.state?.code, r.status])
  if (r.state && (r.status === 'in' || r.status === 'lost')) return <Live r={r} lang={lang} toast={toast} go={go} />
  const start = async (f: () => Promise<unknown>) => { if (!name.trim()) return r.setErr('name'); ls.set('thaljati:name', name.trim()); await f() }
  const inviteOnly = !!code, busy = r.status === 'joining', C = normCode(typed)
  const err = r.status === 'ended' ? (r.err === 'ended' ? 'e_ended' : 'e_room_not_found') : r.err ? (['room_not_found', 'room_full', 'rate', 'net', 'name', 'code'].includes(r.err) ? 'e_' + r.err : r.err === 'seat' ? 'e_room_not_found' : 'e_net') : ''
  return (
    <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" />
      <div className="card"><button className="rb x" aria-label={t('home')} onClick={() => go('')}><Ico n="home" /></button>
        <h1>{t('roomT')}</h1><p>{t('roomS')}</p>
        <label className="fld"><span>{t('yourName')}</span><input dir="auto" value={name} maxLength={LIMITS.member} autoComplete="nickname" onChange={e => { setName(e.target.value); if (r.err === 'name') r.setErr('') }} aria-invalid={r.err === 'name'} /></label>
        {err ? <p className="err" role="alert">{t(err as Key)}</p> : null}
        {inviteOnly && r.status !== 'ended' && r.err !== 'room_not_found' ? <><p className="codeline" dir="ltr">{normCode(code)}</p><button className="felt big" disabled={busy} onClick={() => start(() => r.join(normCode(code), name.trim(), solo))}>{busy ? t('joining') : t('join')}</button></> : <>
          <div className="modes" role="radiogroup" aria-label={t('swapMode')}>
            <button role="radio" aria-checked={mode === 'men'} onClick={() => setMode('men')}><span className="pair"><HeadArt tall m={{ ...solo, hat: 'sidara' }} /><HeadArt tall m={{ ...solo, hat: 'party', hatC: 'gold', eyes: 'happy' }} /></span><b>{t('r_men')}</b><small>{t('r_menS')}</small></button>
            <button role="radio" aria-checked={mode === 'tree'} onClick={() => setMode('tree')}><span className="pair"><ItemArt k="pinelet" /><ItemArt k="fanoos" /></span><b>{t('r_tree')}</b><small>{t('r_treeS')}</small></button>
          </div>
          <button className="felt big" disabled={busy} onClick={() => start(() => r.create(name.trim(), mode, solo))}>{busy ? t('joining') : t('create')}</button>
          <form className="join" onSubmit={e => { e.preventDefault(); if (!CODE_RE.test(C)) return r.setErr('code'); void start(() => r.join(C, name.trim(), solo)) }}><label className="fld"><span>{t('or')}</span><input dir="ltr" value={typed} placeholder="XXXXXXXX" maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-label={t('code')} onChange={e => setTyped(e.target.value.toUpperCase())} /></label><button className="felt quiet" disabled={busy}>{t('join')}</button></form></>}
        <p className="note" role="status">{r.slow ? t('waking') : ''}</p>
      </div>
    </main>
  )
}

const Live = ({ r, lang, toast, go }: { r: RoomApi; lang: Lang; toast: (s: string) => void; go: (h: string) => void }) => {
  const t = T(lang), s = r.state!, me = s.members.find(m => m.id === r.you) ?? s.members[0], host = s.hostId === r.you, [sheet, setSheet] = useState<'' | 'people' | 'card' | 'mine' | 'leave' | 'end' | 'react'>(''), others = s.members.filter(m => m.id !== r.you), past = useRef<{ p: Man[]; n: Man[]; t: number; k: string }>({ p: [], n: [], t: 0, k: '' }), [, tick] = useState(0)
  const nameOf = (id: string) => (id === r.you ? t('you') : s.members.find(m => m.id === id)?.name ?? ''), hue = (id: string) => HUES[Math.max(0, s.members.findIndex(m => m.id === id)) % 6]
  const was = useRef(s.revealed)
  useEffect(() => { if (s.revealed && !was.current) setSheet('card'); was.current = s.revealed }, [s.revealed])
  // Switching games retires the old card for everyone
  useEffect(() => setSheet(x => (x === 'card' || x === 'mine' ? '' : x)), [s.mode])
  const manScene: Scene = useMemo(() => ({ v: 1, mode: 'man', bg: s.bg, snow: 'light', credit: true, man: me.man, tree: s.tree, items: [], text: DEFAULT_TEXT }), [me.man, s.bg])
  const wear = (m: Man, k = '') => { const h = past.current, T0 = Date.now(); if (!(k && k === h.k && T0 - h.t < 900)) h.p = [...h.p.slice(-40), me.man]; h.n = []; h.k = k; h.t = T0; r.sendMan(m); tick(x => x + 1) }
  const manCtl: Ctl = { scene: manScene, patch: (f, k) => { const n = f(manScene); if (n.man !== manScene.man) wear(n.man, k) }, add: () => '', move: () => undefined, remove: () => undefined, order: () => undefined,
    undo: () => { const h = past.current, m = h.p.pop(); if (m) { h.n.push(me.man); h.k = ''; r.sendMan(m); tick(x => x + 1) } }, redo: () => { const h = past.current, m = h.n.pop(); if (m) { h.p.push(me.man); r.sendMan(m); tick(x => x + 1) } }, canUndo: past.current.p.length > 0, canRedo: past.current.n.length > 0 }

  const inCard = s.members.filter(m => m.inCard), greet = s.greet >= 0 ? GREET[s.greet][lang === 'ar' ? 0 : 1] : ''
  const key = JSON.stringify([s.mode, s.bg, greet, s.mode === 'men' ? inCard.map(m => [m.id, m.name, m.man]) : [s.tree, s.items, inCard.map(m => m.name)]])
  // Repaint only when the card itself changes, not on every presence event
  const card = useMemo<Card>(() => {
    const ink = BG_INK[s.bg].ink, names = inCard.map(m => m.name)
    if (s.mode === 'tree') return { bg: s.bg, credit: true, art: sceneArt({ ...manScene, mode: 'tree', items: s.items, tree: s.tree }), text: layout({ ...DEFAULT_TEXT, greet, cap: names.join(lang === 'ar' ? '، ' : ', '), color: ink }, s.bg)?.lines ?? [] }
    const spots = groupSpots(inCard.length), tag = (n: string, i: number): Placed => ({ text: n, x: spots[i][0], y: spots[i][1] + 62, size: 40, font: 'Marhey', weight: 700, color: '#183E3B', halo: '#FFFFFF', align: 'center', dir: dirOf(n) })
    return { bg: s.bg, credit: true, art: groupArt(inCard.map(m => ({ name: m.name, man: m.man }))), text: [...(layout({ ...DEFAULT_TEXT, greet, color: ink }, s.bg)?.lines ?? []), ...names.map(tag)] }
  }, [key, sheet === 'card'])
  const mine = useMemo<Card>(() => ({ bg: s.bg, credit: true, art: sceneArt(manScene), text: layout({ ...DEFAULT_TEXT, name: me.name, color: BG_INK[s.bg].ink }, s.bg)?.lines ?? [] }), [manScene, me.name, sheet === 'mine'])

  const invite = async () => { const d = { title: t('title'), text: t('inviteMsg'), url: link(s.code) }; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share(d); return } catch (e) { if ((e as Error).name === 'AbortError') return } } toast((await copy(link(s.code))) ? t('copied') : link(s.code)) }
  const reveal = async () => { if (s.revealed) return setSheet('card'); const a = await r.host({ revealed: true }); if (!a.ok) toast(t(a.err === 'nobody' ? 'needOne' : 'e_net')) }
  const top = <>
    <button className="rb" aria-label={t('leave')} title={t('leave')} onClick={() => setSheet('leave')}><Ico n="out" /></button>
    <button className="crowd" onClick={() => setSheet('people')} aria-label={`${t('all')} ${s.members.length}`}>{s.members.map(m => <span key={m.id} className={m.online ? '' : 'off'} style={{ borderColor: hue(m.id) }}><HeadArt m={m.man} /></span>)}</button>
    <button className="rb inv" aria-label={t('inviteF')} title={t('inviteF')} onClick={invite}><Ico n="link" /></button>
    {host || s.revealed ? <button className="felt go" onClick={reveal}>{s.revealed ? t('openCard') : t('reveal')}</button> : null}
  </>
  const side = <>
    <button className={'consent' + (me.inCard ? ' on' : '')} aria-pressed={me.inCard} onClick={() => r.consent(!me.inCard)}><i>{me.inCard ? <Ico n="check" /> : null}</i>{me.inCard ? t('incardOn') : t('incard')}</button>
    <div className="reacts">{REACTIONS.map(k => <button key={k} aria-label={nm(lang, k)} onClick={() => r.react(k)}><ItemArt k={k} /></button>)}</div>
    <div className="floats" aria-hidden="true">{r.floats.map(f => <span key={f.n} style={{ insetInlineEnd: 14 + (Math.floor(f.n * 1000) % 60) }}><ItemArt k={f.k} /><b style={{ background: hue(f.id) }}>{nameOf(f.id)}</b></span>)}</div>
    {r.status === 'lost' ? <p className="lost" role="alert">{t('offline')}</p> : others.length === 0 ? <button className="lost calm" onClick={invite}>{t('alone')}</button> : null}
  </>
  const cursors = s.mode === 'tree' ? Object.entries(r.cursors).map(([id, c]) => <div key={id} className="cursor" style={{ transform: `translate(${c.x * W}px,${c.y * H}px)`, color: hue(id) }} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 3l15 8-6.500 1.800L9.500 19z" fill="currentColor" stroke="#fff" strokeWidth="1.600" /></svg><b>{nameOf(id)}</b></div>) : null
  return <>
    {s.mode === 'men'
      ? <Studio key="men" mode="man" ctl={manCtl} lang={lang} tabs={MAN_TABS.filter(k => !['mood', 'props', 'bg', 'text'].includes(k))} startTab="hat" top={top} side={side} toast={toast} shared />
      : <Studio key="tree" mode="tree" ctl={r.treeCtl!} lang={lang} tabs={TREE_TABS.filter(k => !['mood', 'bg', 'text'].includes(k))} startTab="orn" top={top} side={side} toast={toast} shared tagOf={id => { const i = s.items.find(x => x.id === id); return i ? `${t('by')} ${nameOf(i.by) || '…'}` : undefined }} onPointer={r.cursor}>{cursors}</Studio>}
    {sheet === 'people' ? <Sheet label={t('all')} onClose={() => setSheet('')} cls="people"><button className="rb x" aria-label={t('close')} onClick={() => setSheet('')}><Ico n="close" /></button>
      <p className="codeline" dir="ltr">{s.code}</p><button className="felt" onClick={invite}><Ico n="link" />{t('inviteF')}</button>
      <ul>{s.members.map(m => <li key={m.id} className={m.online ? '' : 'off'}>{s.mode === 'men' ? <ManArt m={{ ...m.man, x: 0.5, y: 0.5, s: 1 }} /> : <HeadArt m={m.man} />}<b dir="auto" style={{ color: hue(m.id) }}>{m.name}</b><small>{[m.id === r.you ? t('you') : '', m.id === s.hostId ? t('host') : '', m.online ? '' : t('away'), m.inCard ? t('incardOn').replace('انت ', '') : ''].filter(Boolean).join('، ')}</small></li>)}</ul>
      {host ? <div className="hostbox"><div className="seg" role="group" aria-label={t('swapMode')}><button aria-pressed={s.mode === 'men'} onClick={() => r.host({ mode: 'men' })}>{t('r_men')}</button><button aria-pressed={s.mode === 'tree'} onClick={() => r.host({ mode: 'tree' })}>{t('r_tree')}</button></div>
        <h3>{t('placeFor')}</h3><div className="bgs">{BGS.map(b => <button key={b} aria-pressed={s.bg === b} aria-label={nm(lang, b)} onClick={() => r.host({ bg: b })}><img src={asset(`bg/${b}-t.webp`)} alt="" /></button>)}</div>
        <h3>{t('cardGreet')}</h3><div className="ready">{GREET.map((g, i) => <button key={i} aria-pressed={s.greet === i} onClick={() => r.host({ greet: s.greet === i ? -1 : i })}>{g[lang === 'ar' ? 0 : 1]}</button>)}</div>
        <button className="link hot" onClick={() => setSheet('end')}>{t('end')}</button></div> : <p className="hint">{t('waitHost')}</p>}
      <div className="row">{s.mode === 'men' ? <button className="link" onClick={() => setSheet('mine')}><Ico n="save" />{t('mySolo')}</button> : null}</div><p className="hint">{t('ttl')}</p></Sheet> : null}
    {sheet === 'card' ? <ExportSheet key="g" card={card} lang={lang} title={t(s.mode === 'men' ? 'r_men' : 'r_tree')} toast={toast} onClose={() => setSheet('')} /> : null}
    {sheet === 'mine' ? <ExportSheet key="m" card={mine} lang={lang} title={t('mine')} toast={toast} onClose={() => setSheet('')} /> : null}
    {sheet === 'leave' ? <Sheet label={t('leaveQ')} onClose={() => setSheet('')} cls="small"><h2>{t('leaveQ')}</h2><p>{t('leaveB')}</p><div className="row"><button className="felt" onClick={() => { r.leave(); go('') }}>{t('leave')}</button><button className="felt quiet" onClick={() => setSheet('')}>{t('cancel')}</button></div></Sheet> : null}
    {sheet === 'end' ? <Sheet label={t('endQ')} onClose={() => setSheet('')} cls="small"><h2>{t('endQ')}</h2><p>{t('endB')}</p><div className="row"><button className="felt" onClick={() => r.end()}>{t('end')}</button><button className="felt quiet" onClick={() => setSheet('')}>{t('cancel')}</button></div></Sheet> : null}
  </>
}
