import { useEffect, useRef, useState } from 'react'
import type { Scene } from '../../shared/scene'
import { canShareFile, copy, HOME, inApp, renderCard, saveFile, shareFile, toFile, type Card, type ShapeK } from '../export'
import type { Cut } from '../film'
import { linkFor } from '../gift'
import { T, type Lang } from '../i18n'
import { ls } from '../store'
import { Ico, Sheet } from './bits'
import { hush } from './Man3'
import { GiftForm } from './Send'
import { calm } from './Snow'

let line: Promise<void> = Promise.resolve()
type Kind = ShapeK | 'film'
type Props = {
  card: Card; lang: Lang; onClose: () => void; toast: (s: string) => void; onCredit?: (v: boolean) => void; title?: string; /** choices that belong to this card only */ extra?: React.ReactNode
  /** the same card, able to move */ film?: Cut; /** a solo design that can be sent to a friend as a link */ gift?: Scene; /** somebody this one is an answer to */ reply?: string; onSent?: () => void
}
export const ExportSheet = ({ card, lang, onClose, toast, onCredit, title, extra, film, gift, reply, onSent }: Props) => {
  const t = T(lang), [to, setTo] = useState<'story' | 'friend'>(gift && reply !== undefined ? 'friend' : 'story'), [kind, setKind] = useState<Kind>('story'), [movie, setMovie] = useState(false), [file, setFile] = useState<File | null>(null), [url, setUrl] = useState(''), [err, setErr] = useState(false), [safe, setSafe] = useState(false), [n, setN] = useState(0), [far, setFar] = useState(0), [note, setNote] = useState<'' | 'cancelled' | 'noShare' | 'saved' | 'longT' | 'linkIn' | 'filmApp'>(''), run = useRef(0), look = useRef<HTMLCanvasElement>(null), Film = useRef(film)
  Film.current = film
  const app = inApp(), shape: ShapeK = kind === 'square' ? 'square' : 'story'
  // video only where this phone can make one by itself: nothing is uploaded to do it
  useEffect(() => { let on = true; if (film) void import('../film').then(async m => { if ((await m.lens()) && on) setMovie(true) }, () => undefined); return () => { on = false } }, [!film])
  // The file is made ahead of the tap and is dropped the moment the card changes, so Share never sends a stale one
  useEffect(() => {
    const id = ++run.current; let u = ''
    setFile(null); setErr(false); setNote(''); setFar(0)
    // one job at a time; one that nobody waits for any more is never started, and a film that is no longer wanted stops at once
    line = line.then(async () => {
      if (id !== run.current) return
      try {
        let f: File
        if (kind === 'film') {
          hush(true); const m = await import('../film'), b = await m.shootFilm(Film.current!, (c, done) => { const v = look.current; if (v && id === run.current) { v.getContext('2d')!.drawImage(c, 0, 0, v.width, v.height); setFar(done) } return id === run.current }); if (!b) return
          f = new File([b], 'thaljati.mp4', { type: 'video/mp4' })
        } else f = toFile(await renderCard(card, kind), kind)
        if (id !== run.current) return; u = URL.createObjectURL(f); setFile(f); setUrl(u)
      } catch { if (id === run.current) setErr(true) } finally { if (kind === 'film') hush(false) }
    })
    return () => { if (run.current === id) run.current++; if (u) setTimeout(() => URL.revokeObjectURL(u), 500) }
  }, [card, kind, n])
  const can = !!file && canShareFile(file), moving = kind === 'film'
  /** What the Link sticker of a Story should lead to: this very design when there is one, the game otherwise. */
  const sticker = () => { if (gift) { const l = linkFor({ scene: gift, from: gift.text.name || (ls.get('thaljati:name') ?? ''), to: '', you: false }); if (l.length < 900) return l } return HOME }
  const doShare = async () => { if (!file) return; const got = copy(sticker()), r = await shareFile(file); setNote(r === 'cancel' ? 'cancelled' : r === 'fail' ? 'noShare' : (await got) ? 'linkIn' : '') }
  const doSave = () => { if (!file) return; saveFile(file); if (app) return setNote(moving ? 'filmApp' : 'longT') /* such apps often swallow a download without a word */; setNote('saved'); toast(t(moving ? 'savedF' : 'saved')) }
  return (
    <Sheet label={title ?? t('expT')} onClose={onClose} cls="export">
      <div className={'print ' + shape + (calm() ? '' : ' reveal')} data-ready={!!file} data-kind={kind}>
        {file && url ? moving ? <video key={url} src={url} className="result" autoPlay loop muted playsInline aria-label={t('filmT')} /> : <img src={url} alt={title ?? t('expT')} className="result" />
          : err ? <div className="wait" role="status"><p>{t(moving ? 'filmFail' : 'failed')}</p><button className="felt" onClick={() => setN(n + 1)}>{t('retry')}</button></div>
          : moving ? <div className="shoot"><canvas ref={look} width="432" height="768" aria-hidden="true" /><p role="status"><b>{t('filming')}</b><progress max="1" value={far} aria-label={t('filming')} /></p></div>
          : <div className="wait" role="status"><p>{t('making')}</p></div>}
        {safe && shape === 'story' && file ? <div className="guides" aria-hidden="true"><i /><i /></div> : null}
      </div>
      <div className="side">
        <h2>{title ?? t('expT')}</h2>
        {gift ? <div className="seg where" role="group" aria-label={t('whereT')}><button data-to="story" aria-pressed={to === 'story'} onClick={() => setTo('story')}>{t('toStory')}</button><button data-to="friend" aria-pressed={to === 'friend'} onClick={() => setTo('friend')}>{t('toFriend')}</button></div> : null}
        {to === 'friend' && gift ? <GiftForm scene={gift} lang={lang} toast={toast} reply={reply} onSent={onSent} /> : <>
          <div className="seg kinds" role="group" aria-label={t('kindT')}><button data-kind="story" aria-pressed={kind === 'story'} onClick={() => setKind('story')}>{t('kPic')}</button>{movie ? <button data-kind="film" aria-pressed={moving} onClick={() => setKind('film')}><Ico n="play" />{t('kFilm')}</button> : null}<button data-kind="square" aria-pressed={kind === 'square'} onClick={() => setKind('square')}>{t('square')}</button></div>
          {extra}
          {app && !moving ? <p className="long">{t('longT')}</p> : null}
          <div className="cta">{can ? <button className="felt big" onClick={doShare}><Ico n="share" />{t(moving ? 'shareF' : 'share')}</button> : null}<button className={'felt big' + (can ? ' quiet' : '')} disabled={!file} onClick={doSave}><Ico n="save" />{t(moving ? 'saveF' : 'save')}</button></div>
          <p className="note" role="status">{note ? t(note === 'saved' && moving ? 'savedF' : note) : moving && file ? t('filmT') : ''}</p>
          <details open={!can}><summary>{t('howT')}</summary><ol><li>{app && !moving ? t('longT') : t(moving ? 'how1f' : 'how1')}</li><li>{t('how2')}</li><li>{t(moving ? 'how3f' : 'how3')}</li><li>{t('how4')}</li></ol></details>
          <div className="checks">{shape === 'story' ? <label><input type="checkbox" checked={safe} onChange={e => setSafe(e.target.checked)} />{t('safe')}</label> : null}{onCredit ? <label><input type="checkbox" checked={card.credit} onChange={e => onCredit(e.target.checked)} />{t('credit')}</label> : null}</div>
        </>}
        <div className="row"><button className="link" onClick={async () => { toast((await copy(HOME)) ? t('copied') : HOME) }}><Ico n="link" />{t('invite')}</button><button className="link" onClick={onClose}><Ico n="pen" />{t('edit')}</button></div>
      </div>
    </Sheet>
  )
}
