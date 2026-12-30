import type { Key } from '../i18n'
import { Ico } from '../ui/bits'
import { Panel, Pick, Slide, Tick } from '../war/Options'
import type { Quality } from '../war/quality'
import type { Drive } from './prefs'
type T = (k: Key) => string
export const RaceOptions = ({ p, set, quality, setQuality, loud, setLoud, t, onClose }: { p: Drive; set: (q: Partial<Drive>) => void; quality: Quality; setQuality: (q: Quality) => void; loud: number; setLoud: (v: number) => void; t: T; onClose: () => void }) => <Panel title={t('opts')} onClose={onClose} t={t}>
  <h3>{t('grpDrive')}</h3><Pick label={t('optAid')} now={p.aid ? 'on' : 'off'} of={[['on', t('aidOn')], ['off', t('aidOff')]]} on={v => set({ aid: v === 'on' })} note={t(p.aid ? 'aidOnB' : 'aidOffB')} /><Tick id="gas" label={t('optGas')} now={p.gas} on={gas => set({ gas })} />
  <div className="touchy"><Pick label={t('optSteer')} now={p.steer} of={[['pad', t('stePad')], ['btns', t('steBtn')]]} on={steer => set({ steer })} /><Pick label={t('optHandR')} now={p.hand} of={[['right', t('haR')], ['left', t('haL')]]} on={hand => set({ hand })} /><Pick label={t('optSize')} now={p.size} of={[['s', t('szS')], ['m', t('szM')], ['l', t('szL')]]} on={size => set({ size })} /></div>
  <Slide id="sens" label={t('optSensR')} now={p.sens} min={0.6} max={1.6} on={sens => set({ sens })} />{'vibrate' in navigator ? <div className="touchy"><Tick id="buzz" label={t('optBuzz')} now={p.buzz} on={buzz => set({ buzz })} /></div> : null}
  <h3>{t('grpLook')}</h3><Slide id="loud" label={t('optLoud')} now={loud} min={0} max={1} on={setLoud} />
  <Pick label={t('optZoom')} now={p.far} of={[['near', t('zN')], ['mid', t('zM')], ['far', t('zF')]]} on={far => set({ far })} /><Pick label={t('optGfx')} now={quality} of={[['auto', t('gAuto')], ['low', t('gLow')], ['medium', t('gMed')], ['high', t('gHigh')]]} on={setQuality} />
  <Tick id="shake" label={t('optShakeR')} now={p.shake} on={shake => set({ shake })} /><Tick id="meter" label={t('optMeter')} now={p.meter} on={meter => set({ meter })} />
</Panel>
export const ITEM_TINT = ['', '#FFB02E', '#6FD0FF', '#DCEBF8', '#B79BFF'] as const
export const RaceHelp = ({ t, trial, onClose }: { t: T; trial?: boolean; onClose: () => void }) => <Panel title={t('help')} onClose={onClose} t={t} cls="helpw">
  <dl>{(['Steer', 'Drift', 'Brake', ...(trial ? [] : ['Item']), 'Back'] as const).map(k => <div key={k}><dt>{t(`rh${k}` as Key)}</dt><dd><span className="touch">{t(`rh${k}T` as Key)}</span><span className="keys">{t(`rh${k}K` as Key)}</span></dd></div>)}</dl>
  <h3>{t('rhColors')}</h3><p className="lvls">{([1, 2, 3] as const).map(n => <span key={n} data-lv={n}>{t(`rl${n}` as Key)}</span>)}</p><p>{t('rhColorsB')}</p>
  {trial ? null : <><h3>{t('rhItems')}</h3><ul className="pows">{([1, 2, 3, 4] as const).map(k => <li key={k} style={{ ['--arm' as string]: ITEM_TINT[k] }}><i><Ico n={`r${k}`} /></i><div><b>{t(`ri_${k}` as Key)}</b><span>{t(`rit_${k}` as Key)}</span></div></li>)}</ul></>}<p className="keys">{t('rhPad')}</p>
</Panel>
