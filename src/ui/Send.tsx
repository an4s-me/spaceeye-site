import { useMemo, useState } from 'react'
import { LIMITS, type Scene } from '../../shared/scene'
import { copy } from '../export'
import { linkFor } from '../gift'
import { T, type Lang } from '../i18n'
import { ls } from '../store'
import { Ico } from './bits'
import { haptic } from './Snow'

type Props = { scene: Scene; lang: Lang; toast: (s: string) => void; reply?: string; onSent?: () => void }
/** The design as a present: a link that opens as a wrapped snowball on a friend's phone. */
export const GiftForm = ({ scene, lang, toast, reply, onSent }: Props) => {
  const t = T(lang), [you, setYou] = useState(reply !== undefined), [from, setFrom] = useState(() => ls.get('thaljati:name') || (reply === undefined ? scene.text.name : '')), [to, setTo] = useState(reply ?? ''), [shown, setShown] = useState('')
  const link = useMemo(() => linkFor({ scene, from, to, you }), [scene, from, to, you]), msg = `${t(you ? 'msgYou' : 'msgMe')}\n${link}`, more = typeof navigator.share === 'function'
  const sent = () => { if (from.trim()) ls.set('thaljati:name', from.trim()); haptic(); onSent?.() }
  const apps = async () => { try { await navigator.share({ text: t(you ? 'msgYou' : 'msgMe'), url: link }); sent() } catch { /* changed their mind */ } }
  const take = async () => { if (await copy(link)) { toast(t('copied')); sent() } else setShown(link) }
  return (
    <div className="send">
      <p className="lead">{t('giftB')}</p>
      <div className="seg" role="group" aria-label={t('whoIs')}><span>{t('whoIs')}</span><button data-you="0" aria-pressed={!you} onClick={() => setYou(false)}>{t('isMe')}</button><button data-you="1" aria-pressed={you} onClick={() => setYou(true)}>{t('isYou')}</button></div>
      <div className="pairup"><label className="fld"><span>{t('gFrom')}</span><input value={from} maxLength={LIMITS.name} dir="auto" autoComplete="given-name" enterKeyHint="done" onChange={e => setFrom(e.target.value)} /></label><label className="fld"><span>{t('gTo')}</span><input value={to} maxLength={LIMITS.name} dir="auto" autoComplete="off" enterKeyHint="done" onChange={e => setTo(e.target.value)} /></label></div>
      <div className="ways"><a className="felt big" data-a="wa" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" onClick={sent}><Ico n="chat" />{t('viaWa')}</a>{more ? <button className="felt quiet" data-a="apps" onClick={apps}><Ico n="share" />{t('viaApps')}</button> : null}<button className="felt quiet" data-a="copy" onClick={take}><Ico n="copy" />{t('copyLink')}</button></div>
      {shown ? <label className="fld"><span>{t('copySel')}</span><input readOnly dir="ltr" value={shown} onFocus={e => e.target.select()} autoFocus /></label> : null}
      {scene.items.some(i => i.k === 'photo' && !i.h) ? <p className="note">{t('noPics')}</p> : null}
    </div>
  )
}
