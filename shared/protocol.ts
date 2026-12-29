import type { Item, Man, Tree } from './scene'
import type { WarInfo } from './war'
import type { MapId } from './maps'
import type { RaceInfo } from './race'
import type { TrackId } from './track'
export type Member = { id: string; name: string; online: boolean; inCard: boolean; man: Man; manRev: number; /** wants to play the next snow war */ ready?: boolean; /** where he would like to play it */ vote?: MapId | 'any' | ''; /** his side when sides play */ team?: 0 | 1; /** where he would like to race, and in what */ track?: TrackId | 'any' | ''; ride?: number; /** his page is from before the last update: the room and the tree work, the games do not */ old?: true }
export type RoomItem = Item & { rev: number; by: string }
export type RoomState = { code: string; bg: string; greet: number; /** nobody new may come in */ shut?: boolean; hostId: string; rev: number; members: Member[]; tree: Tree; items: RoomItem[]; /** the match going on right now, for anyone who walks in */ war?: WarInfo | null; /** the round that has just ended, for a phone that slept through the end */ last?: WarInfo | null; /** which town this server plays in */ town?: number; mode?: 'ffa' | 'team'; /** what the room is about to play */ game?: 'war' | 'race'; /** empty places on the grid go to robots, and how well those drive */ fill?: boolean; skill?: 0 | 1 | 2; race?: RaceInfo | null; lastRace?: RaceInfo | null }
export type Op =
  | { id: string; t: 'add'; item: Item }
  | { id: string; t: 'set'; item: string; rev: number; p: Partial<Item> }
  | { id: string; t: 'del'; item: string }
  | { id: string; t: 'order'; item: string; /** places forward (+) or back (-) */ d: number }
  | { id: string; t: 'tree'; p: Partial<Tree> }
export type Ack = { ok: true; rev?: number; item?: RoomItem } | { ok: false; err: string; item?: RoomItem | null }
/** Who opens and starts the games: the host, unless his page is too old to see them; then the first one here whose page is not. */
export const starterOf = (r: { hostId: string; members: { id: string; online: boolean; old?: boolean }[] }) => { const h = r.members.find(m => m.id === r.hostId); return h && !h.old ? h.id : (r.members.find(m => m.online && !m.old)?.id ?? '') }
export type Entry = { ok: true; you: string; key: string; state: RoomState } | { ok: false; err: string }
export const CODE_RE = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/
export const normCode = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8)
