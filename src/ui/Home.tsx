import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { H, W, type Scene } from '../../shared/scene'
import { useThree } from '../three/load'
import { Man3 } from './Man3'
import { tree, twinkles } from '../art/tree'
import { base } from '../art/items'
import { itemBody, layers } from '../art/scene'
import { asset } from '../export'
import { daysOf, T, type Lang } from '../i18n'
import { eveNow, untilNew } from '../season'
import { Ico } from './bits'
import { Fire } from './Fire'
import { fit } from './Stage'
import { Snow, puff } from './Snow'

type Props = { lang: Lang; man: Scene; tree: Scene; go: (h: string) => void; setLang: () => void }
/** What is left of the year, counted down where everyone sees it. */
const Till = ({ lang }: { lang: Lang }) => {
  const t = T(lang), [, tick] = useState(0), left = untilNew()
  useEffect(() => { if (!left) return; const id = setInterval(() => tick(n => n + 1), left.days ? 60000 : 1000); return () => clearInterval(id) }, [!left, !!left?.days])
  const [a, b] = t('till').split('{n}')
  return <p className="till">{left ? <>{a}<b dir={left.days ? undefined : 'ltr'}>{left.days ? daysOf(lang, left.days) : left.clock}</b>{b}</> : t('newY')}</p>
}
/** The town is the menu: the snowman, the tree and the street sign are the three doors. */
export const Home = ({ lang, man: sm, tree: st, go, setLang }: Props) => {
  const t = T(lang), [eve] = useState(eveNow), bg = eve ? 'eve' : 'shan', box = useRef<HTMLDivElement>(null), [vp, setVp] = useState<[number, number]>([390, 780])
  useLayoutEffect(() => { const el = box.current!, f = () => setVp([el.clientWidth, el.clientHeight]); f(); const r = new ResizeObserver(f); r.observe(el); return () => r.disconnect() }, [])
  const wide = vp[0] / vp[1] > 0.95, cam = fit(wide ? { x: -190, y: 640, w: 1460, h: 1060 } : { x: 40, y: 430, w: 1000, h: 1420 }, vp[0], vp[1])
  const [vx0, vx1] = [-cam.tx / cam.z, (vp[0] - cam.tx) / cam.z], mid = (vx0 + vx1) / 2, span = Math.min(vx1 - vx0, 1500), low = vp[1] < 640, feet = Math.min(1580, (vp[1] - (wide ? 180 : low ? 236 : 262) - cam.ty) / cam.z)
  // the year is written just under the sign board, wherever that ends on this screen
  const plate = useRef<HTMLDivElement>(null), [under, setUnder] = useState(260); useLayoutEffect(() => { const e = plate.current; if (e) setUnder(e.offsetTop + e.offsetHeight) }, [vp, lang]); const low0 = Math.round(Math.max(0, (under + 14 - cam.ty) / cam.z + 100 - 612))
  const cap = vp[1] < 500 ? Math.max(0.2, (feet * cam.z + cam.ty - 12) / 960 / cam.z) : 9
  // on a low, wide screen both stand clear of the sign board instead of behind it
  const off = Math.max(span * 0.25, vp[1] < 560 ? 158 / cam.z + 190 : 0)
  const A = { x: mid - (wide ? off : span * 0.225), s: wide ? Math.min(0.6, cap * 1.1) : Math.min(0.58, span / 1480) }, B = { x: mid + (wide ? off : span * 0.24), s: wide ? Math.min(0.6, cap) : Math.min(0.6, span / 1420) }
  // a small screen has no sky left between the board and the figures: there the board alone says the year
  const gap = wide ? (vp[1] < 560 ? 0 : 999) : feet * cam.z + cam.ty - Math.max(820 * A.s, 930 * B.s) * cam.z - under, broad = vp[0] / cam.z > 1601
  const art = useMemo(() => ({ t: tree(st.tree), w: twinkles(st.tree) }), [st.tree]), mod = useThree(), L3 = useMemo(() => (mod ? new mod.Living() : null), [mod]), me = { ...sm.man, x: 0, y: 0, s: 1 }
  useEffect(() => () => L3?.free(), [L3])
  // Ornaments in the saved draft hang on the landing tree too, so returning players see their own work
  const orn = useMemo(() => layers(st).treeFront.map(i => `<g transform="translate(${(((i.x - st.tree.x) * W) / st.tree.s).toFixed(1)} ${(((i.y - st.tree.y) * H) / st.tree.s).toFixed(1)}) rotate(${i.r}) scale(${((i.f ? -1 : 1) * i.s * base(i.k)) / st.tree.s} ${(i.s * base(i.k)) / st.tree.s})">${itemBody(i)}</g>`).join(''), [st])
  const px = (x: number) => x * cam.z + cam.tx, py = (y: number) => y * cam.z + cam.ty
  const door = (e: React.MouseEvent, h: string) => { puff(e.clientX || px(mid), e.clientY || py(feet), 26); go(h) }
  return (
    <main className={'home' + (wide ? ' wide' : '') + (eve ? ' eve' : '')} ref={box}>
      <div className="world still" style={{ width: 1080, height: 1920, transform: `translate(${cam.tx}px,${cam.ty}px) scale(${cam.z})` }} aria-hidden="true">
        <img className="bg" src={asset(`bg/${bg}.webp`)} alt="" fetchPriority="high" />{broad ? ['l', 'r'].map(k => <img key={k} className={'bg ' + k} src={asset(`bg/${bg}.webp`)} alt="" />) : null}{eve ? <Fire z={cam.z} low={low0} year={gap > 176 * cam.z} side={broad} /> : null}
      </div>
      <Snow amount="light" ledge={0} />
      <button className="lang" onClick={setLang} lang={lang === 'ar' ? 'en' : 'ar'}>{t('lang')}</button>
      <div className="plate" ref={plate}><h1>{t('title')}</h1><p>{t('sub')}</p>{eve ? <Till lang={lang} /> : null}</div>
      <button className="door man" style={{ left: px(A.x) - 560 * A.s * cam.z / 2, top: py(feet) - 740 * A.s * cam.z, width: 560 * A.s * cam.z, height: 740 * A.s * cam.z + 66 }} onClick={e => door(e, 'man')}>
        <span className="fig" aria-hidden="true"><span className="scaled" style={{ transform: `scale(${A.s * cam.z})` }}>{L3 ? <Man3 m={me} L={L3} mod={mod!} z={A.s * cam.z} bg={bg} fps={40} /> : null}</span></span>
        <span className="board">{t('goMan')}</span>
      </button>
      <button className="door tree" style={{ left: px(B.x) - 560 * B.s * cam.z / 2, top: py(feet) - 940 * B.s * cam.z, width: 560 * B.s * cam.z, height: 940 * B.s * cam.z + 66 }} onClick={e => door(e, 'tree')}>
        <svg className="fig" width="2" height="2" aria-hidden="true"><g transform={`scale(${B.s * cam.z})`} dangerouslySetInnerHTML={{ __html: art.t + orn + art.w }} /></svg>
        <span className="board">{t('goTree')}</span>
      </button>
      <div className="more"><button className="felt big gold" onClick={e => door(e, 'both')}>{t('goBoth')}</button><button className="felt big" onClick={e => door(e, 'room')}>{t('goRoom')}</button><button className="felt big race" data-a="race" onClick={e => door(e, 'race')}><Ico n="flag" />{t('race')}</button></div>
      <small className="by">SPACE EYE</small>
    </main>
  )
}
