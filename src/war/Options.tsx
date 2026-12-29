import type { ReactNode } from 'react'
import type { Key } from '../i18n'
import { HEART, TOYS } from '../../shared/war'
import { Ico } from '../ui/bits'
import { GLOW, icon } from './arms'
import { TINT } from './frost'
import type { Prefs } from './prefs'
import type { Quality } from './quality'

type T = (k: Key) => string
/** One question, two or three answers, all of them visible. */
export const Pick = <V extends string>({ label, now, of, on, note }: { label: string; now: V; of: readonly (readonly [V, string])[]; on: (v: V) => void; note?: string }) => <div className="opt" role="group" aria-label={label}><span>{label}</span><div className="seg" style={{ ['--n' as string]: of.length }}>{of.map(([v, s]) => <button key={v} data-v={v} aria-pressed={now === v} onClick={() => on(v)}>{s}</button>)}</div>{note ? <small>{note}</small> : null}</div>
export const Tick = ({ label, now, on, id }: { label: string; now: boolean; on: (v: boolean) => void; id: string }) => <label><input type="checkbox" data-o={id} checked={now} onChange={e => on(e.target.checked)} /><span>{label}</span></label>
export const Slide = ({ label, now, min, max, on, id }: { label: string; now: number; min: number; max: number; on: (v: number) => void; id: string }) => <label className="range"><span>{label}</span><input type="range" data-o={id} min={min} max={max} step={0.05} value={now} onChange={e => on(+e.target.value)} /></label>
export const Panel = ({ title, onClose, t, children, cls = '' }: { title: string; onClose: () => void; t: T; children: ReactNode; cls?: string }) => <section className={'opts-war ' + cls} role="dialog" aria-label={title}><header className="top"><b>{title}</b><button className="rb x" aria-label={t('close')} onClick={onClose} ref={e => e?.focus({ preventScroll: true })}><Ico n="close" /></button></header>{children}</section>

export const Options = ({ p, set, quality, setQuality, loud, setLoud, tune, setTune, t, onClose }: { p: Prefs; set: (q: Partial<Prefs>) => void; quality: Quality; setQuality: (q: Quality) => void; loud: number; setLoud: (v: number) => void; tune: boolean; setTune: (v: boolean) => void; t: T; onClose: () => void }) => <Panel title={t('opts')} onClose={onClose} t={t}>
  <h3>{t('grpPlay')}</h3>
  <Pick label={t('optAim')} now={p.aim} of={[['auto', t('aimAuto')], ['hand', t('aimHand')]]} on={aim => set({ aim })} note={t(p.aim === 'auto' ? 'aimAutoB' : 'aimHandB')} />
  <div className="touchy"><Pick label={t('optStick')} now={p.stick} of={[['float', t('stFloat')], ['fixed', t('stFixed')]]} on={stick => set({ stick })} />
    <Pick label={t('optHand')} now={p.hand} of={[['right', t('haR')], ['left', t('haL')]]} on={hand => set({ hand })} /><Pick label={t('optSize')} now={p.size} of={[['s', t('szS')], ['m', t('szM')], ['l', t('szL')]]} on={size => set({ size })} />
    <Slide id="sens" label={t('optSens')} now={p.sens} min={0.6} max={1.6} on={sens => set({ sens })} /></div>
  <Tick id="hold" label={t('optHold')} now={p.hold} on={hold => set({ hold })} />{'vibrate' in navigator ? <div className="touchy"><Tick id="buzz" label={t('optBuzz')} now={p.buzz} on={buzz => set({ buzz })} /></div> : null}
  <h3>{t('grpLook')}</h3>
  <Slide id="loud" label={t('optLoud')} now={loud} min={0} max={1} on={setLoud} /><Tick id="tune" label={t('optTune')} now={tune} on={setTune} />
  <Pick label={t('optZoom')} now={p.zoom} of={[['near', t('zN')], ['mid', t('zM')], ['far', t('zF')]]} on={zoom => set({ zoom })} />
  <Pick label={t('optGfx')} now={quality} of={[['auto', t('gAuto')], ['low', t('gLow')], ['medium', t('gMed')], ['high', t('gHigh')]]} on={setQuality} />
  <Tick id="shake" label={t('optShake')} now={p.shake} on={shake => set({ shake })} /><Tick id="meter" label={t('optMeter')} now={p.meter} on={meter => set({ meter })} />
</Panel>

export const Help = ({ t, onClose }: { t: T; onClose: () => void }) => <Panel title={t('help')} onClose={onClose} t={t} cls="helpw">
  <dl>{(['Walk', 'Throw', 'Slide', 'Pow', 'Swap'] as const).map(k => <div key={k}><dt>{t(`h${k}` as Key)}</dt><dd><span className="touch">{t(`h${k}T` as Key)}</span><span className="keys">{t(`h${k}K` as Key)}</span></dd></div>)}</dl>
  <p><img src={icon(HEART)} alt="" onError={e => e.currentTarget.remove()} />{t('hHeal')}</p><h3>{t('hPows')}</h3>
  <ul className="pows">{([1, 2, 3, 4, 5, 6] as const).map(k => <li key={k} style={{ ['--arm' as string]: TINT[k] }}><i><Ico n={`p${k}`} /></i><div><b>{t(`pow_${k}` as Key)}</b><span>{t(`ptip_${k}` as Key)}</span></div></li>)}</ul><h3>{t('hToys')}</h3>
  <ul>{Array.from({ length: TOYS }, (_, i) => i + 1).map(k => <li key={k} style={{ ['--arm' as string]: GLOW[k] }}><img src={icon(k)} alt="" loading="lazy" /><div><b>{t(`arm_${k}` as Key)}</b><span>{t(`tip_${k}` as Key)}</span><small>{t('conT')}: {t(`con_${k}` as Key)}</small></div></li>)}</ul><p className="keys">{t('hPad')}</p>
</Panel>
