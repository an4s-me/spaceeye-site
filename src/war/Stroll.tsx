import { useMemo, useRef, useState } from 'react'
import { Bot } from '../../shared/bot'
import type { MapId } from '../../shared/maps'
import { DEFAULT_MAN } from '../../shared/scene'
import { War as Match, type Look, type Snap } from '../../shared/war'
import type { Key } from '../i18n'
import type { WarLine } from '../net'
import type { TreeArt } from './world'
import { War } from './War'
const BOT = 'bot'
/** The same rules, the same walls and every toy, on this device alone. The partner is a machine and says so; nothing is scored or sent. */
const usePractice = (look: Look, map: MapId, name: string, mood: { current: 'dummy' | 'robot' }) => useMemo(() => {
  const bot: Look = { id: BOT, name, man: { ...DEFAULT_MAN, hat: 'pot', scarf: 'none', a: 0 }, pins: [], bot: true }, m = new Match('drill', [look, bot], Math.random, map, 'drill'), head = new Bot(m, BOT, mood.current); let to: ((s: Snap) => void) | null = null, timer = 0, last = 0, pows = 0
  const tick = () => { const n = performance.now(); let d = Math.min(0.25, (n - last) / 1000); last = n; head.mood = mood.current; for (; d > 0.0005; d -= 1 / 30) { head.step(); m.step(Math.min(d, 1 / 30)) } to?.(m.snap()) }
  const line: WarLine = { onSnap: f => { to = f; clearInterval(timer); if (f) { last = performance.now(); timer = window.setInterval(tick, 50) } }, steer: (n, x, y, d, a) => m.steer(look.id, n, x, y, d, a), toss: (a, hand, far) => m.throwAt(look.id, a, hand, far), power: () => m.power(look.id, ++pows), quit: () => undefined, here: () => undefined, ping: () => 0 }
  return { info: m.info(), line, m }
}, [map])
const Stroll = ({ look, map, hue, tree, t, onLeave }: { look: Look; map: MapId; hue: (id: string) => string; tree: () => Promise<TreeArt | null>; t: (k: Key) => string; onLeave: () => void }) => {
  const [mood, setMood] = useState<'dummy' | 'robot'>('dummy'), Mood = useRef(mood); Mood.current = mood; const s = usePractice(look, map, t('dummyN'), Mood)
  return <War key={map} info={s.info} you={look.id} line={s.line} hue={id => (id === BOT ? '#8A97B8' : hue(id))} tree={tree} t={t} stroll onLeave={onLeave} extra={<div className="seg" role="group" aria-label={t('trainN')}>{(['dummy', 'robot'] as const).map(q => <button key={q} data-mood={q} aria-pressed={mood === q} onClick={() => setMood(q)}>{t(q === 'dummy' ? 'dummyO' : 'robotO')}</button>)}</div>} />
}
export default Stroll
