import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DEFS } from './art/paint'
import { FIR_DEFS } from './art/firs'
import { sceneLayers } from './art/scene'
import { asset, type Card } from './export'
import { T, type Lang } from './i18n'
import { combine, type Mode } from './presets'
import { ls, useDrafts } from './store'
import { layout } from './text'
import { ExportSheet } from './ui/ExportSheet'
import { Home } from './ui/Home'
import { HeadArt, Ico, ItemArt } from './ui/bits'
import { part } from './ui/Safe'
import { Studio } from './ui/Studio'
import { calm } from './ui/Snow'

// Rooms (and the socket code) load only when someone opens them
const Room = part(() => import('./ui/Room').then(m => ({ default: m.Room })))
const route = () => location.hash.replace(/^#\/?/, '')

export const App = () => {
  const [lang, setLang] = useState<Lang>(() => (ls.get('thaljati:lang') === 'en' ? 'en' : 'ar')), [hash, setHash] = useState(route), [toastS, setToast] = useState(''), [wipe, setWipe] = useState(0), [exp, setExp] = useState(false)
  const { ctl, translate, pair, seen, stale } = useDrafts(lang, () => toast(t('full'))), [offer, setOffer] = useState(false), tt = useRef(0), t = T(lang)
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = lang === 'ar' ? 'ثلجتي | SPACE EYE' : 'Snow Me | SPACE EYE'; ls.set('thaljati:lang', lang) }, [lang])
  useEffect(() => { const f = () => { setHash(route()); setExp(false) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const flipLang = () => { const n = lang === 'ar' ? 'en' : 'ar'; setLang(n); translate(n) }
  const toast = useCallback((s: string) => { setToast(s); clearTimeout(tt.current); tt.current = window.setTimeout(() => setToast(''), 2800) }, [])
  const go = useCallback((h: string) => {
    const f = () => { if (h) location.hash = h; else { history.pushState(null, '', location.pathname + location.search); setHash('') } }
    if (calm() || h.startsWith('room-')) return f()
    setWipe(Date.now()); setTimeout(f, 330)
  }, [])
  useEffect(() => { if (!wipe) return; const k = setTimeout(() => setWipe(0), 900); return () => clearTimeout(k) }, [wipe])
  const solo = hash === 'man' || hash === 'tree' || hash === 'both', page = solo ? hash : hash.startsWith('room') ? 'room' : 'home', mode = page as Mode
  const scene = solo ? ctl(mode).scene : null
  useEffect(() => { setOffer(false); if (hash === 'both') { pair(); if (stale()) setOffer(true); else seen() } }, [hash])
  const bringBoth = () => { ctl('both').patch(() => combine(ctl('man').scene, ctl('tree').scene)); seen(); setOffer(false); toast(t('bothDone')) }
  const card = useMemo<Card | null>(() => (exp && scene ? { bg: scene.bg, art: sceneLayers(scene), text: layout(scene.text, scene.bg)?.lines ?? [], credit: scene.credit } : null), [exp, scene])
  const switcher = <div className="switch" role="group">{(['man', 'tree', 'both'] as const).map(m => { const l = t(m === 'man' ? 'toMan' : m === 'tree' ? 'toTree' : 'toBoth'); return <button key={m} aria-pressed={mode === m} aria-label={l} title={l} onClick={() => mode !== m && go(m)}><ItemArt k={m === 'man' ? 'minisnow' : m === 'tree' ? 'pinelet' : 'duo'} /></button> })}</div>
  return <>
    <svg width="0" height="0" className="defs" aria-hidden="true"><defs dangerouslySetInnerHTML={{ __html: DEFS + FIR_DEFS }} /></svg>
    {page === 'home' ? <Home lang={lang} man={ctl('man').scene} tree={ctl('tree').scene} go={go} setLang={flipLang} />
      : page === 'room' ? <Suspense fallback={<main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><h1>{t(hash.startsWith('room-') ? 'joining' : 'roomT')}</h1><div className="knock" aria-hidden="true"><HeadArt m={ctl('man').scene.man} /><ItemArt k="fanoos" /></div><p className="note" role="status">{t('moment')}</p></div></main>}><Room code={hash.startsWith('room-') ? hash.slice(5) : ''} lang={lang} solo={ctl('man').scene.man} go={go} toast={toast} /></Suspense>
      : <Studio key={mode} mode={mode} ctl={ctl(mode)} lang={lang} toast={toast} bring={mode === 'both' ? bringBoth : undefined} side={mode === 'both' && offer ? <div className="bothask" role="dialog" aria-label={t('bothNew')}><b>{t('bothNew')}</b><p>{t('bothFresh')}</p><div><button className="felt" data-a="bring" onClick={bringBoth}>{t('bothYes')}</button><button className="felt quiet" onClick={() => { seen(); setOffer(false) }}>{t('bothNo')}</button></div></div> : undefined} top={<><button className="rb" aria-label={t('home')} title={t('home')} onClick={() => go('')}><Ico n="home" /></button>{switcher}<button className="rb lg" onClick={flipLang} aria-label={t('lang')}>{lang === 'ar' ? 'EN' : 'ع'}</button><button className="felt go" onClick={() => setExp(true)}>{t('done')}</button></>} />}
    {card ? <ExportSheet card={card} lang={lang} toast={toast} onClose={() => setExp(false)} onCredit={v => ctl(mode).patch(s => ({ ...s, credit: v }))} /> : null}
    <div className={'toast' + (toastS ? ' on' : '')} role="status" aria-live="polite">{toastS}</div>
    {wipe ? <div className="wipe" key={wipe} aria-hidden="true"><svg viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 60V34Q26 12 58 26T122 18T190 28T252 12T318 26T400 20V60Z" fill="#fff" /></svg></div> : null}
  </>
}
