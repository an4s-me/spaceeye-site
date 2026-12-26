import { ITEMS } from '../../shared/ids'
import type { Item, Scene } from '../../shared/scene'
import type { Seen } from '../art/scene'
import { see } from '../art/scene'
import type { Key } from '../i18n'
import { Ico, ItemArt } from './bits'

export type Group = 'behind' | 'tree' | 'man' | 'free'
export const groupOf = (i: Item, s: Pick<Scene, 'mode'>): Group => (i.t && s.mode !== 'man' ? 'tree' : i.m && s.mode !== 'tree' ? 'man' : i.bk ? 'behind' : 'free')
/** Copies of one thing are told apart by a number that never changes when they are reordered. */
export const numberOf = (i: Item, all: Item[]) => { const same = all.filter(q => q.k === i.k); return same.length < 2 ? 0 : [...same].sort((a, b) => (a.id < b.id ? -1 : 1)).findIndex(q => q.id === i.id) + 1 }
/** Places to move in the full list so the item passes exactly one neighbour (or all of them) of its own group. */
export const hop = (id: string, d: 1 | -1, far: boolean, s: Scene) => { const i = s.items.findIndex(q => q.id === id), g = groupOf(s.items[i], s), near = s.items.map((q, n) => [q, n] as const).filter(([q, n]) => (d > 0 ? n > i : n < i) && groupOf(q, s) === g); if (!near.length) return 0; return (far ? near[d > 0 ? near.length - 1 : 0] : near[d > 0 ? 0 : near.length - 1])[1] - i }

type Piece = { k: string; on: boolean; art: React.ReactNode }
type Props = { scene: Scene; sel: string | null; piece: string | null; pieces: Piece[]; t: (k: Key) => string; name: (k: string) => string; pick: (i: Seen) => void; pickPiece: (k: string) => void; set: (id: string, p: Partial<Item>) => void; order: (id: string, d: number) => void; togglePiece: (k: string) => void; depth: (k: string, d: number) => void; close: () => void; text: string; onText: () => void }
/** Everything in the picture from front to back, so what is hidden behind something can still be taken in hand. */
export const Layers = ({ scene, sel, piece, pieces, t, name, pick, pickPiece, set, order, togglePiece, depth, close, text, onText }: Props) => {
  const rows = [...scene.items].reverse(), G: Group[] = ['free', 'man', 'tree', 'behind']
  const eye = (on: boolean, act: () => void) => <button className="rb" aria-label={t(on ? 'hide' : 'show')} title={t(on ? 'hide' : 'show')} aria-pressed={!on} onClick={act}><Ico n={on ? 'eye' : 'eyeoff'} /></button>
  return <div className="layers" role="region" aria-label={t('layers')}>
    <header><b>{t('layers')}</b><small>{t('layersHint')}</small><button className="rb" aria-label={t('close')} onClick={close}><Ico n="close" /></button></header>
    <ul>
      {text ? <li><button className="who" onClick={onText}><span className="aa">أب</span><b dir="auto">{text}</b></button></li> : null}
      {G.map(g => { const list = rows.filter(i => groupOf(i, scene) === g); return [
        g === 'man' && pieces.length ? <li key="hp" className="sect">{t('worn')}</li> : null,
        ...(g === 'man' ? pieces.map(p => <li key={'p' + p.k} data-layer={p.k} className={(piece === p.k ? 'on' : '') + (p.on ? '' : ' off')}><button className="who" onClick={() => pickPiece(p.k)}><span>{p.art}</span><b>{t(`p_${p.k}` as Key)}</b></button>{piece === p.k ? <span className="more4"><button className="lb" onClick={() => depth(p.k, 5)}><Ico n="up" />{t('raise')}</button><button className="lb" onClick={() => depth(p.k, -5)}><Ico n="down" />{t('sink')}</button></span> : null}{eye(p.on, () => togglePiece(p.k))}</li>) : []),
        list.length ? <li key={'h' + g} className="sect">{t(`g_${g}` as Key)}</li> : null,
        ...list.map(i => { const v = see(i, scene), n = numberOf(i, scene.items), on = sel === i.id, move = (d: 1 | -1, far: boolean) => { const s = hop(i.id, d, far, scene); if (s) order(i.id, s) }, up = hop(i.id, 1, false, scene) !== 0, dn = hop(i.id, -1, false, scene) !== 0
          return <li key={i.id} data-layer={i.id} className={(on ? 'on' : '') + (i.h ? ' off' : '')}>
            <button className="who" aria-pressed={on} onClick={() => pick(v)}><span>{(ITEMS as readonly string[]).includes(i.k) ? <ItemArt k={i.k} c={i.c} /> : <Ico n="photo" />}</span><b>{name(i.k)}{n ? ` ${n}` : ''}</b>{v.z < 0 ? <small>{t('roundBack')}</small> : null}</button>
            {on ? <span className="more4"><button className="lb" disabled={!up} onClick={() => move(1, true)}><Ico n="top" />{t('toFront')}</button><button className="lb" disabled={!dn} onClick={() => move(-1, true)}><Ico n="bottom" />{t('toBack')}</button>
              {g === 'free' || g === 'behind' ? <button className="lb" aria-pressed={!!i.bk} onClick={() => set(i.id, { bk: !i.bk })}><Ico n="back" />{t(i.bk ? 'aheadAll' : 'behindAll')}</button> : null}</span> : null}
            <button className="rb" aria-label={t('front')} title={t('front')} disabled={!up} onClick={() => move(1, false)}><Ico n="up" /></button><button className="rb" aria-label={t('back')} title={t('back')} disabled={!dn} onClick={() => move(-1, false)}><Ico n="down" /></button>{eye(!i.h, () => set(i.id, { h: !i.h }))}
          </li> })] })}
    </ul>
  </div>
}
