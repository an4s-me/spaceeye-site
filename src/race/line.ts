import { Heat, Race, type Input, type Rank, type RaceEvent, type RaceInfo, type RaceSnap } from '../../shared/race'
import { Robots, type Level } from '../../shared/racer'
import type { TrackId } from '../../shared/track'
/** What the race screen needs from the line, whether the referee sits on the server or in this very page. */
export type RaceLine = { onSnap: (f: ((s: RaceSnap, /** how many of my wishes the referee still has in hand */ waiting: number) => void) | null) => void; send: (c: number, l: [number, number, number, number][]) => void; here: () => void; quit: () => void; ping: () => number; /** a referee in this page only works while the page draws */ step?: (ms: number) => void; result?: () => Rank[] | null }
/** The same referee, on this device alone. It stands still while the page is hidden or a sheet is open. */
export const homeRace = (looks: RaceInfo['looks'], track: TrackId, you: string, level: (id: string) => Level, plain: boolean, laps?: number) => {
  const R = new Race({ id: 'home', looks, track, laps }), H = new Heat(R), bots = new Robots(level); R.mind = bots.drive; if (plain) for (let i = 0; i < R.T.boxes.length; i++) R.gone.set(i, 1e8)
  let to: ((s: RaceSnap, w: number) => void) | null = null, n = 0, ev: RaceEvent[] = []
  const line: RaceLine = { onSnap: f => { to = f; if (f) f(R.snap([], you), H.waiting(you)) }, send: (c, l) => H.push(you, c, l), here: () => R.here(you), quit: () => R.quit(you), ping: () => 0, result: () => R.result, step: ms => { if (R.phase === 'done') return; H.run(Math.min(0.25, ms / 1000)); ev.push(...R.events()); if (++n % 2 && R.phase !== ('done' as RaceInfo['phase']) && ms < 40) return; to?.(R.snap(ev, you), H.waiting(you)); ev = [] } }
  return { R, H, line }
}
export type { Input }
