import type { CSSProperties } from 'react'
import { MAPS, type MapId } from '../../shared/maps'
import { starterOf, type RoomState } from '../../shared/protocol'
import type { TrackId } from '../../shared/track'
import { RideCards, TrackCards } from '../race/Cards'
import { TOWN } from '../../shared/war'
import type { Key } from '../i18n'
import { STAMPS } from '../war/stamp'
import { canTown, HeadArt, Ico } from './bits'

type Vote = MapId | 'any'
/** Real pictures of the four places, taken in the game itself. */
export const mapPic = (m: MapId) => `${import.meta.env.BASE_URL}town/${m}/card.webp?${STAMPS[m]}`
export const SIDES = ['#F2913A', '#7CCBFF'] as const
const Chance = () => <span className="chance" aria-hidden="true">{MAPS.map(m => <img key={m} src={mapPic(m)} alt="" loading="lazy" />)}<Ico n="dice" /></span>
export const MapCards = ({ now, on, t, who, any }: { now?: Vote | ''; on: (m: Vote) => void; t: (k: Key) => string; who?: (m: Vote) => { id: string; hue: string; name: string }[]; any?: boolean }) => <div className="maps" role="group" aria-label={t('mapT')}>{([...MAPS, ...(any ? ['any' as const] : [])] as Vote[]).map(m => { const l = who?.(m) ?? []; return <button key={m} data-map={m} aria-pressed={now === m} aria-label={`${t(`m_${m}` as Key)}${l.length ? `. ${l.length} ${t('votes')}: ${l.map(q => q.name).join('، ')}` : ''}`} onClick={() => on(m)}>
  {m === 'any' ? <Chance /> : <img src={mapPic(m)} alt="" loading="lazy" width={480} height={300} />}<b>{t(`m_${m}` as Key)}</b><small>{t(`ms_${m}` as Key)}</small>{l.length ? <span className="voters" aria-hidden="true">{l.map(q => <i key={q.id} style={{ background: q.hue }} />)}</span> : null}</button> })}</div>

/** Who plays, where, and on which side. Everybody sees the same votes at the same time. */
export const Lobby = ({ s, you, hue, t, after, ready, vote, side, mode, start, goTrain, race }: { race: { game: (g: 'war' | 'race') => void; track: (v: TrackId | 'any' | '') => void; ride: (n: number) => void; set: (p: { fill?: boolean; skill?: 0 | 1 | 2 }) => void; start: () => void }; s: RoomState; you: string; hue: (id: string) => string; t: (k: Key) => string; after?: boolean; ready: (v: boolean) => void; vote: (v: Vote | '') => void; side: (v: 0 | 1) => void; mode: (m: 'ffa' | 'team') => void; start: () => void; goTrain?: () => void }) => {
  const me = s.members.find(m => m.id === you) ?? s.members[0], host = starterOf(s) === you, n = s.members.filter(m => m.ready && m.online && !m.old).length, racing = s.game === 'race', least = racing && s.fill ? 1 : 2, team = s.mode === 'team' && !racing, old = s.town !== TOWN, can = canTown() && !old
  const seat = (m: RoomState['members'][number]) => <li key={m.id} className={(m.ready ? 'yes' : '') + (m.online ? '' : ' off')} style={{ ['--hue' as string]: hue(m.id) }}><span className="face"><HeadArt m={m.man} /></span><b dir="auto">{m.name}</b><small>{t(!m.online ? 'st_off' : m.old ? 'st_old' : m.ready ? 'st_ready' : 'warNot')}</small></li>
  return <div className={'warlobby' + (after ? ' after' : '')}>
    {can ? <div className="modes games"><span>{t('gameT')}</span><div className="seg" role="group" aria-label={t('gameT')} style={{ ['--n' as string]: 2 } as CSSProperties}>{(['war', 'race'] as const).map(g => <button key={g} data-game={g} aria-pressed={(s.game ?? 'war') === g} disabled={!host} onClick={() => race.game(g)}><Ico n={g === 'war' ? 'snowball' : 'flag'} />{t(g)}</button>)}</div>{host ? null : <small>{t('modeW')}</small>}</div> : null}
    {can && racing ? <><h3>{t('rTrackT')}</h3><TrackCards any now={me.track} on={m => race.track(me.track === m ? '' : m)} t={t} who={m => s.members.filter(q => q.track === m && q.online).map(q => ({ id: q.id, hue: hue(q.id), name: q.name }))} />{after ? null : <><h3>{t('rRideT')}</h3><RideCards now={me.ride ?? 0} on={race.ride} t={t} /></>}
      <div className="modes robots"><label><input type="checkbox" data-o="fill" checked={!!s.fill} disabled={!host} onChange={e => race.set({ fill: e.target.checked })} /><span>{t('rFill')}</span></label>{s.fill ? <div className="seg" role="group" aria-label={t('rLevel')} style={{ ['--n' as string]: 3 } as CSSProperties}>{([0, 1, 2] as const).map(k => <button key={k} data-level={k} aria-pressed={(s.skill ?? 0) === k} disabled={!host} onClick={() => race.set({ skill: k })}>{t(`lv_${k}` as Key)}</button>)}</div> : null}</div></> : null}
    {can && !racing ? <><h3>{t('mapT')}</h3><MapCards any now={me.vote} on={m => vote(me.vote === m ? '' : m)} t={t} who={m => s.members.filter(q => q.vote === m && q.online).map(q => ({ id: q.id, hue: hue(q.id), name: q.name }))} />{after ? null : <p className="hint">{t('mapB')}</p>}</> : null}
    {can && !racing ? <div className="modes"><span>{t('modeT')}</span><div className="seg" role="group" aria-label={t('modeT')} style={{ ['--n' as string]: 2 } as CSSProperties}>{(['ffa', 'team'] as const).map(m => <button key={m} data-mode={m} aria-pressed={(s.mode ?? 'ffa') === m} disabled={!host} onClick={() => mode(m)}>{t(m === 'ffa' ? 'modeF' : 'modeT2')}</button>)}</div>{host ? null : <small>{t('modeW')}</small>}</div> : null}
    {team && can ? <div className="teams">{([0, 1] as const).map(q => <section key={q} data-side={q} style={{ ['--side' as string]: SIDES[q] }}><h4>{t(`side${q}`)}</h4><ul className="crew3">{s.members.filter(m => (m.team ?? 0) === q).map(seat)}</ul></section>)}<button className="felt quiet" data-a="side" onClick={() => side(me.team === 1 ? 0 : 1)}><Ico n="swap" />{t('sideQ')}</button><p className="hint">{t('sideB')}</p></div> : <ul className="crew3">{s.members.map(seat)}</ul>}
    <div className="launch">{old ? <p className="hint" data-a="warold" role="status">{t('warOld')}</p> : can ? <button className={'felt big' + (me.ready ? ' quiet' : ' gold')} data-a="ready" aria-pressed={!!me.ready} onClick={() => ready(!me.ready)}><Ico n={me.ready ? 'check' : racing ? 'flag' : 'snowball'} />{t(me.ready ? 'warUnready' : after ? 'again' : 'warReady')}</button> : <p className="hint" data-a="no3d">{t('no3d')}</p>}
    {host ? <button className="felt big" data-a="start" disabled={n < least} onClick={racing ? race.start : start}>{t(racing ? 'rStart' : 'warGo')}{n ? <i className="cnt" dir="ltr">{n}</i> : null}</button> : null}<p className="hint">{t(n < least ? (racing && s.fill ? 'rNeed1' : 'warNeed') : host ? (racing ? 'raceB' : 'warB') : 'warHost')}</p></div>
    {goTrain && can && !racing ? <button className="link" data-a="train" onClick={goTrain}>{t('trainT')}</button> : null}
  </div>
}
export const Train = ({ t, on, onBack }: { t: (k: Key) => string; on: (m: MapId) => void; onBack?: () => void }) => <div className="warlobby"><p className="hint">{t('trainB')}</p><MapCards t={t} on={m => m !== 'any' && on(m)} />{onBack ? <button className="link" data-a="untrain" onClick={onBack}>{t('back1')}</button> : null}</div>
