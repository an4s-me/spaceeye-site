import type { Look } from '../../shared/war'
import type { Key } from '../i18n'
import type { TreeArt } from './world'
import { useStroll, War } from './War'
/** A quiet walk to learn the streets before a round. Nobody else is there, and nothing is scored. */
const Stroll = ({ look, hue, tree, t, onLeave }: { look: Look; hue: (id: string) => string; tree: () => Promise<TreeArt | null>; t: (k: Key) => string; onLeave: () => void }) => { const s = useStroll(true, look); return s ? <War info={s.info} you={look.id} line={s.line} hue={hue} tree={tree} t={t} stroll onLeave={onLeave} /> : null }
export default Stroll
