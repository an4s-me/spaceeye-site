import { TRACKS, type TrackId } from '../../shared/track'
import type { Key } from '../i18n'
import { Ico } from '../ui/bits'
import { SHOT } from './stamp'
const at = (f: string) => `${import.meta.env.BASE_URL}race/${f}.webp?${SHOT}`
export const trackPic = (id: TrackId) => at(id), ridePic = (n: number) => at(`ride-${n}`)
type T = (k: Key) => string
/** Real pictures of the circuits, taken in the game itself. */
export const TrackCards = ({ now, on, t, who, any, note }: { now?: TrackId | 'any' | ''; on: (m: TrackId | 'any') => void; t: T; who?: (m: TrackId | 'any') => { id: string; hue: string; name: string }[]; any?: boolean; note?: (m: TrackId) => string | undefined }) => <div className="maps tracks" role="group" aria-label={t('rTrackT')}>{([...TRACKS, ...(any ? ['any' as const] : [])] as (TrackId | 'any')[]).map(m => { const l = who?.(m) ?? [], b = m === 'any' ? undefined : note?.(m); return <button key={m} data-map={m} aria-pressed={now === m} aria-label={`${t(`r_${m}` as Key)}${l.length ? `. ${l.length} ${t('votes')}: ${l.map(q => q.name).join('، ')}` : ''}`} onClick={() => on(m)}>
  {m === 'any' ? <span className="chance" aria-hidden="true">{TRACKS.map(q => <img key={q} src={trackPic(q)} alt="" loading="lazy" />)}<Ico n="dice" /></span> : <img src={trackPic(m)} alt="" loading="lazy" width={480} height={300} />}<b>{t(`r_${m}` as Key)}</b>{m === 'any' ? null : <small>{t(`rt_${m}` as Key)}</small>}{b ? <u dir="ltr"><Ico n="clock" />{b}</u> : null}{l.length ? <span className="voters" aria-hidden="true">{l.map(q => <i key={q.id} style={{ background: q.hue }} />)}</span> : null}</button> })}</div>
export const RideCards = ({ now, on, t }: { now: number; on: (n: number) => void; t: T }) => <div className="rides" role="group" aria-label={t('rRideT')}>{[0, 1, 2, 3].map(n => <button key={n} data-ride={n} aria-pressed={now === n} onClick={() => on(n)}><img src={ridePic(n)} alt="" loading="lazy" width={240} height={200} /><b>{t(`ride_${n}` as Key)}</b></button>)}</div>
