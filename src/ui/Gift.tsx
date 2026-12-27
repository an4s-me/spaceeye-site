import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { C, G, P } from '../art/paint'
import { item } from '../art/items'
import { skyYear } from '../art/fire'
import { sceneLayers } from '../art/scene'
import type { Cut } from '../film'
import { unpack } from '../../shared/pack'
import type { Scene } from '../../shared/scene'
import { asset } from '../export'
import { setReply } from '../gift'
import { nm, T, type Lang } from '../i18n'
import { layout } from '../text'
import { ExportSheet } from './ExportSheet'
import { Ico } from './bits'
import { calm, haptic, puff } from './Snow'
import { Stage, type StageApi } from './Stage'

/** A snowball big enough to hide somebody in, tied with a ribbon. */
const BALL = G(`<ellipse cx="0" cy="236" rx="236" ry="34" fill="#23456B" opacity=".26"/>` + C(0, 0, 240, 234, '#F5FAFD', { sh: 40, hi: 16, dark: '#86B4D2', seed: 3 }) + `<clipPath id="gb"><ellipse rx="240" ry="234"/></clipPath><g clip-path="url(#gb)">` +
  P('M-40 -250Q-74 0 -40 250H40Q74 0 40 -250Z', '#C93F42', { sh: 12, hi: 6 }) + P('M-256 -14Q0 62 256 -14V56Q0 132 -256 56Z', '#C93F42', { sh: 13, hi: 6 }) + '</g>' + G(item('bowtie', 2.7), 'translate(0 -232)'), '')
const BITS = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.2, d = 190 + (i % 4) * 46; return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9 - 40, r: 34 + (i % 5) * 11 } })

type Props = { code: string; lang: Lang; go: (h: string, swap?: boolean) => void; toast: (s: string) => void; setLang: () => void }
/** What a friend sees when he follows the link: a wrapped snowball, one tap, and then himself as a snowman, or his friend as one. */
export const Gift = ({ code, lang, go, toast, setLang }: Props) => {
  const t = T(lang), g = useMemo(() => unpack(code), [code]), [open, setOpen] = useState<'' | 'burst' | 'done'>(''), [save, setSave] = useState(false), [turn, setTurn] = useState(0), api = useRef<StageApi | null>(null), from = g?.from.trim() ?? '', done = open === 'done'
  useEffect(() => { setOpen(''); setTurn(0) }, [code])
  const burst = useCallback(() => { if (open) return; haptic(24); setOpen('burst'); puff(innerWidth / 2, innerHeight * 0.52, 60); setTimeout(() => { setOpen('done'); api.current?.hop?.() }, calm() ? 60 : 420) }, [open])
  const scene = useMemo<Scene | null>(() => { if (!g) return null; const s = g.scene, a = (v: number) => ((v + 540) % 360) - 180; return turn ? { ...s, man: { ...s.man, a: a(s.man.a + turn) }, tree: { ...s.tree, a: a(s.tree.a + turn) } } : s }, [g, turn])
  const answer = (h: string) => { setReply(from); go(h) }
  const words = useMemo(() => (g ? layout(g.scene.text, g.scene.bg)?.lines ?? [] : []), [g]), card = useMemo(() => (g && save ? { bg: g.scene.bg, year: skyYear(g.scene.mode === 'tree' ? [] : [g.scene.man], g.scene.items), art: sceneLayers(g.scene), text: words, credit: true } : null), [g, save, words]), film = useMemo<Cut | undefined>(() => (g ? { bg: g.scene.bg, snow: g.scene.snow, scenes: [g.scene], lines: words, credit: true } : undefined), [g, words])
  if (!g || !scene) return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card"><h1>{t('gBad')}</h1><p>{t('gBadB')}</p><button className="felt big" onClick={() => go('man', true)}>{t('gMake')}</button><button className="link" onClick={() => go('', true)}>{t('home')}</button></div></main>
  const who = from ? `${t('gBy')} ${from}` : ''
  return (
    <main className={'gift' + (done ? ' open' : open ? ' burst' : '')} data-open={done}>
      <img className="back" src={asset(`bg/${g.scene.bg}.webp`)} alt="" />
      <button className="lang" onClick={setLang} lang={lang === 'ar' ? 'en' : 'ar'}>{t('lang')}</button>
      <header aria-live="polite"><h1>{t(done ? (g.you ? 'gSeen' : 'gHere') : g.you ? 'gYou' : 'gGot')}</h1>{who ? <p dir="auto">{who}</p> : null}</header>
      <div className="giftbox">
        <Stage scene={scene} focus="bg" sel={null} setSel={() => undefined} onItem={() => undefined} onKeyItem={() => undefined} nameOf={k => nm(lang, k)} subjectLabel={from || t('sideMan')} treeLabel={t('sideTree')} waiting={[t('figLate'), t('figFail')]} api={api} onSpin={done ? (dx, phase) => { if (phase === 'move') setTurn(v => v + dx * 0.55) } : undefined} />
        {done ? null : <button className="wrapped" onClick={burst} aria-label={t('gOpen')}><svg viewBox="-300 -330 600 620" aria-hidden="true"><g className="ball" dangerouslySetInnerHTML={{ __html: BALL }} />{open ? <g className="bits">{BITS.map((b, i) => <circle key={i} r={b.r} fill={i % 3 ? '#fff' : '#E3F0F7'} style={{ ['--x' as string]: `${b.x}px`, ['--y' as string]: `${b.y}px` }} />)}</g> : null}</svg>{g.to.trim() ? <b className="totag" dir="auto">{t('gFor')} {g.to}</b> : null}</button>}
      </div>
      <footer>{done ? <><button className="felt big gold" data-a="answer" onClick={() => answer('man')}>{from ? `${t('gBack')} ${from}` : t('gMake')}</button><button className="felt big quiet" data-a="keep" onClick={() => setSave(true)}><Ico n="save" />{t('gKeep')}</button></> : <button className="felt big gold" data-a="open" onClick={burst}>{t('gOpen')}</button>}</footer>
      {card ? <ExportSheet card={card} film={film} lang={lang} toast={toast} onClose={() => setSave(false)} title={t('gKeep')} /> : null}
    </main>
  )
}
