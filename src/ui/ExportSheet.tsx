import { useEffect, useRef, useState } from 'react'
import { canShareFile, copy, inApp, renderCard, saveFile, shareFile, toFile, type Card, type ShapeK } from '../export'
import { T, type Lang } from '../i18n'
import { Ico, Sheet } from './bits'
import { calm } from './Snow'

let line: Promise<void> = Promise.resolve()
type Props = { card: Card; lang: Lang; onClose: () => void; toast: (s: string) => void; onCredit?: (v: boolean) => void; title?: string; /** choices that belong to this card only */ extra?: React.ReactNode }
export const ExportSheet = ({ card, lang, onClose, toast, onCredit, title, extra }: Props) => {
  const t = T(lang), [shape, setShape] = useState<ShapeK>('story'), [file, setFile] = useState<File | null>(null), [url, setUrl] = useState(''), [err, setErr] = useState(false), [safe, setSafe] = useState(false), [n, setN] = useState(0), [note, setNote] = useState<'' | 'cancelled' | 'noShare' | 'saved' | 'longT'>(''), run = useRef(0)
  // The file is painted ahead of the tap and is dropped the moment the card changes, so Share never sends a stale image
  useEffect(() => {
    const id = ++run.current; let u = ''
    setFile(null); setErr(false); setNote('')
    // one painting at a time; one that nobody waits for any more is never started
    line = line.then(async () => {
      if (id !== run.current) return
      try { const f = toFile(await renderCard(card, shape), shape); if (id !== run.current) return; u = URL.createObjectURL(f); setFile(f); setUrl(u) } catch { if (id === run.current) setErr(true) }
    })
    return () => { if (run.current === id) run.current++; if (u) setTimeout(() => URL.revokeObjectURL(u), 500) }
  }, [card, shape, n])
  const app = inApp(), can = !!file && canShareFile(file)
  const doShare = async () => { if (!file) return; const r = await shareFile(file); setNote(r === 'cancel' ? 'cancelled' : r === 'fail' ? 'noShare' : '') }
  const doSave = () => { if (!file) return; saveFile(file); if (app) return setNote('longT') /* such apps often swallow a download without a word */; setNote('saved'); toast(t('saved')) }
  return (
    <Sheet label={title ?? t('expT')} onClose={onClose} cls="export">
      <div className={'print ' + shape + (calm() ? '' : ' reveal')} data-ready={!!file}>
        {url && file ? <img src={url} alt={title ?? t('expT')} className="result" /> : <div className="wait" role="status">{err ? <><p>{t('failed')}</p><button className="felt" onClick={() => setN(n + 1)}>{t('retry')}</button></> : <p>{t('making')}</p>}</div>}
        {safe && shape === 'story' && file ? <div className="guides" aria-hidden="true"><i /><i /></div> : null}
      </div>
      <div className="side">
        <h2>{title ?? t('expT')}</h2>
        <div className="seg" role="group"><button aria-pressed={shape === 'story'} onClick={() => setShape('story')}>{t('story')}</button><button aria-pressed={shape === 'square'} onClick={() => setShape('square')}>{t('square')}</button></div>
        {extra}
        {app ? <p className="long">{t('longT')}</p> : null}
        <div className="cta">{can ? <button className="felt big" onClick={doShare}><Ico n="share" />{t('share')}</button> : null}<button className={'felt big' + (can ? ' quiet' : '')} disabled={!file} onClick={doSave}><Ico n="save" />{t('save')}</button></div>
        <p className="note" role="status">{note ? t(note) : ''}</p>
        <details open={!can}><summary>{t('howT')}</summary><ol><li>{app ? t('longT') : t('how1')}</li><li>{t('how2')}</li><li>{t('how3')}</li></ol></details>
        <div className="checks">{shape === 'story' ? <label><input type="checkbox" checked={safe} onChange={e => setSafe(e.target.checked)} />{t('safe')}</label> : null}{onCredit ? <label><input type="checkbox" checked={card.credit} onChange={e => onCredit(e.target.checked)} />{t('credit')}</label> : null}</div>
        <div className="row"><button className="link" onClick={async () => { toast((await copy(location.origin + location.pathname)) ? t('copied') : location.origin) }}><Ico n="link" />{t('invite')}</button><button className="link" onClick={onClose}><Ico n="pen" />{t('edit')}</button></div>
      </div>
    </Sheet>
  )
}
