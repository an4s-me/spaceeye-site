import { cleanScene, DEFAULT_TEXT, DEFAULT_TREE, LIMITS, type Item, type Man, type Mode, type Scene, type Tree } from '../shared/scene'
import { rnd } from './art/paint'
import { angleOf, follow, followMan, ring } from './art/scene'
import { wrapDeg } from './art/spin'
import { BG_INK } from './art/sky'
import type { Key } from './i18n'
import { eveNow } from './season'

export type { Mode }
let seq = 0
export const newId = () => Date.now().toString(36).slice(-6) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6)
const it = (k: string, x: number, y: number, s = 1, r = 0, c?: string): Item => ({ id: newId(), k, x, y, s, r, f: false, ...(c ? { c } : {}) })
const mk = (mode: Mode, o: { bg?: string; man?: Partial<Man>; tree?: Partial<Tree>; items?: Item[]; snow?: string }): Scene => {
  const s = cleanScene({ ...o, items: o.items ?? [] }, mode)
  return { ...s, text: { ...DEFAULT_TEXT, color: BG_INK[s.bg].ink } }
}

export const MOODS: { id: string; label: Key; make: () => Scene }[] = [
  { id: 'newyear', label: 'm_newyear', make: () => mk('man', { bg: 'eve', snow: 'light', man: { body: 'round', eyes: 'star', mouth: 'grin', hat: 'h2027', hatC: 'cran', scarf: 'none', scarfC: 'cran', outfit: 'suit', outfitC: 'navy', arms: 'relax', hands: 'mitten', hold: 'sparkler', buttons: 'none', accent: 'gold', glasses: 'none', cheeks: 'rosy' }, items: [it('popper', 0.13, 0.765, 1.15, -8, 'cran')] }) },
  { id: 'calm', label: 'm_calm', make: () => mk('man', { bg: 'river', man: { body: 'round', eyes: 'happy', mouth: 'curve', hat: 'sidara', scarf: 'knit', scarfC: 'gold', arms: 'relax', hold: 'istikan', buttons: 'wood', accent: 'gold' }, items: [it('cat', 0.845, 0.752, 0.95)] }) },
  { id: 'maker', label: 'm_maker', make: () => mk('man', { bg: 'card', man: { body: 'classic', eyes: 'wink', mouth: 'tongue', hat: 'beret', hatC: 'cran', scarf: 'none', scarfC: 'navy', outfit: 'overalls', outfitC: 'navy', arms: 'relax', hold: 'palette', buttons: 'color', accent: 'gold', nose: 'bent', s: 0.95, y: 0.77 } }) },
  { id: 'student', label: 'm_student', make: () => mk('man', { bg: 'shan', man: { body: 'round', eyes: 'spark', mouth: 'smirk', glasses: 'round', accent: 'navy', hat: 'beanie', hatC: 'pine', scarf: 'none', scarfC: 'cran', outfit: 'varsity', outfitC: 'pine', arms: 'hug', hands: 'mitten', hold: 'book', feet: 'sneaker', buttons: 'none' }, items: [it('coffee', 0.14, 0.752, 1.15, 0, 'pine')] }) },
  { id: 'cute', label: 'm_cute', make: () => mk('man', { bg: 'forest', man: { body: 'tiny', eyes: 'spark', mouth: 'cat', nose: 'baby', hat: 'bunny', hatC: 'rose', scarf: 'dots', scarfC: 'rose', arms: 'wave', hands: 'mitten', hold: 'heart', buttons: 'heart', accent: 'cran', feet: 'clogs', outfitC: 'rose', x: 0.47 }, items: [it('penguin', 0.87, 0.765, 1, 0, 'rose')] }) },
  { id: 'mystery', label: 'm_mystery', make: () => mk('man', { bg: 'night', man: { body: 'classic', eyes: 'cool', mouth: 'smirk', glasses: 'shades', hat: 'top', hatC: 'navy', scarf: 'none', scarfC: 'plum', outfit: 'suit', outfitC: 'navy', arms: 'relax', hold: 'fanoos', buttons: 'coal', accent: 'cran', cheeks: 'none' } }) },
  { id: 'trend', label: 'm_trend', make: () => mk('man', { bg: 'shan', man: { body: 'round', eyes: 'spark', mouth: 'smirk', hat: 'cap', hatC: 'cran', outfit: 'hoodie', outfitC: 'plum', scarf: 'none', glasses: 'y2k', accent: 'gold', arms: 'relax', hold: 'boba', feet: 'sneaker', extra: 'chain' }, items: [it('skateboard', 0.85, 0.79, 0.85)] }) },
  { id: 'fun', label: 'm_fun', make: () => mk('man', { bg: 'shan', man: { body: 'round', eyes: 'star', mouth: 'grin', hat: 'party', hatC: 'frost', scarf: 'none', scarfC: 'cran', outfit: 'sweater', outfitC: 'cran', arms: 'cheer', hands: 'mitten', extra: 'none', buttons: 'none', accent: 'gold' }, items: [it('balloon', 0.13, 0.5, 1.1, -6, 'cran'), it('balloon', 0.89, 0.46, 1.1, 7, 'gold'), it('football', 0.86, 0.772, 1.05)] }) }
]

/** Fill the tree's snap points with a kit of ornaments: spread kinds out, vary scale a little, keep symmetry loose. */
export const trim = (tree: Tree, kit: [string, string?][], seed: number, fill = 0.8): Item[] => {
  const r = rnd(seed), out: Item[] = []
  // Deal from a shuffled bag so every kind shows up before any repeats, and neighbours never match
  let bag: number[] = [], last = -1
  const deal = () => {
    if (!bag.length) { bag = kit.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[bag[i], bag[j]] = [bag[j], bag[i]] } if (bag[bag.length - 1] === last) bag.reverse() }
    return kit[(last = bag.pop()!)]
  }
  ring(tree).forEach(({ a, x, y }) => {
    if (r() > fill) return
    const [k, c] = deal()
    out.push({ ...it(k, x, y, (0.66 + r() * 0.14) * (tree.s / 0.98), Math.round((r() - 0.5) * 14) || 0, c), t: true, a })
  })
  return out
}
/** Dress the whole tree from one personality shelf, keeping the person's own pictures and whatever stands under the tree. */
export const dressAs = (s: Scene, shelf: readonly string[], seed: number): Scene => ({ ...s, items: [...trim(s.tree, shelf.map(k => [k]), seed, 0.86).filter(n => !s.items.some(i => i.k === 'photo' && i.t && Math.hypot(i.x - n.x, (i.y - n.y) * 1.78) < 0.05 && Math.abs(wrapDeg(angleOf(i, s) - n.a!)) < 90)), ...s.items.filter(i => !i.t || i.k === 'photo')].slice(-LIMITS.items) })
export const KITS: Record<string, { kit: [string, string?][]; tree: Partial<Tree>; bg: string; under: Item[] | (() => Item[]) }> = {
  newyear: { kit: [['clock', 'gold'], ['disco'], ['firework'], ['ballzig', 'navy'], ['star', 'gold'], ['ball', 'gold'], ['ball', 'cran']], tree: { shape: 'classic', snow: 2, density: 2, lights: 'warm', garland: 'ribbon', garC: 'gold', topper: 'star', stand: 'skirt' }, bg: 'eve', under: () => [it('b27', 0.815, 0.79, 0.86, 0, 'gold'), it('giftstack', 0.19, 0.8, 1)] },
  baghdad: { kit: [['fanoos', 'cran'], ['dates'], ['pome'], ['klecha'], ['ball', 'gold'], ['dove'], ['fanoos', 'pine']], tree: { shape: 'classic', snow: 2, lights: 'warm', garland: 'beads', garC: 'cran', topper: 'star', stand: 'copper' }, bg: 'shan', under: () => [it('samovar', 0.2, 0.795, 1), it('gift', 0.79, 0.8, 1, 0, 'cran')] },
  classic: { kit: [['ball', 'cran'], ['ballstripe', 'gold'], ['bell'], ['cane'], ['ball', 'gold'], ['bowtie', 'cran'], ['holly']], tree: { shape: 'classic', snow: 1, lights: 'warm', garland: 'ribbon', garC: 'cran', topper: 'star', stand: 'skirt' }, bg: 'room', under: () => [it('giftstack', 0.21, 0.8, 1), it('bear', 0.8, 0.805, 0.95)] },
  frost: { kit: [['flake', 'frost'], ['drop', 'frost'], ['ballsnow', 'navy'], ['ball', 'cream'], ['finial', 'frost'], ['dove'], ['skate', 'frost']], tree: { shape: 'slim', snow: 3, density: 2, lights: 'frost', garland: 'beads', garC: 'frost', topper: 'flake', stand: 'bucket' }, bg: 'forest', under: () => [it('sled', 0.19, 0.78, 1, 0, 'frost'), it('penguin', 0.8, 0.785, 0.95, 0, 'frost')] },
  sweet: { kit: [['ginger'], ['cane'], ['orange'], ['gingerstar'], ['cinnamon'], ['klecha'], ['heart', 'rose']], tree: { shape: 'plump', snow: 1, lights: 'warm', garland: 'popcorn', garC: 'cran', topper: 'bow', stand: 'basket' }, bg: 'room', under: () => [it('gingerhouse', 0.17, 0.79, 1), it('giftround', 0.84, 0.805, 0.95, 0, 'rose')] },
  toys: { kit: [['horse', 'cran'], ['drum', 'navy'], ['plane', 'frost'], ['balldots', 'pine'], ['minisnow', 'cran'], ['ballzig', 'plum'], ['jingles', 'cran']], tree: { shape: 'whimsy', snow: 1, lights: 'party', garland: 'paper', garC: 'cran', topper: 'snowy', stand: 'crate' }, bg: 'card', under: () => [it('train', 0.2, 0.772, 0.95), it('bear', 0.8, 0.772, 0.85, 0, 'gold')] },
  calm: { kit: [['ball', 'cream'], ['cone'], ['star', 'gold'], ['candle', 'cream'], ['ball', 'gold']], tree: { shape: 'classic', snow: 3, density: 2, lights: 'warm', garland: 'none', topper: 'star', stand: 'basket' }, bg: 'night', under: () => [it('lamp', 0.13, 0.705, 0.95, 0, 'pine')] }
}
const kitScene = (k: string, seed: number, over: Partial<Tree> = {}, bg?: string): Scene => {
  const K = KITS[k], tree = { ...K.tree, ...over }
  return mk('tree', { bg: bg ?? K.bg, tree, items: [...trim({ ...DEFAULT_TREE, ...tree }, K.kit, seed, k === 'calm' ? 0.55 : 0.82), ...(typeof K.under === 'function' ? K.under() : K.under)] })
}
export const TREE_MOODS: { id: string; label: Key; make: () => Scene }[] = (['newyear', 'baghdad', 'classic', 'frost', 'sweet', 'toys', 'calm'] as const).map((k, i) => ({ id: k, label: `k_${k}` as Key, make: () => kitScene(k, i + 2) }))
/** Your snowman beside your tree: both keep everything they are wearing. */
export const combine = (m: Scene, t: Scene, bg = m.bg): Scene => {
  const tree: Tree = { ...t.tree, x: 0.69, y: 0.8, s: 0.78 }, big = m.man.body === 'tall' ? 0.72 : m.man.body === 'classic' ? 0.76 : 0.72
  const hung = follow(t.items.filter(i => i.t), t.tree, tree), under = t.items.filter(i => !i.t && i.x > t.tree.x).slice(0, 1).map(i => ({ ...i, ...(i.k === 'b27' ? { x: 0.852, y: 0.838, s: i.s * 0.6 } /* wider than any other thing under the tree */ : { x: 0.9, y: 0.825, s: i.s * 0.72 }) }))
  const man = { ...m.man, x: 0.275, y: 0.8, s: big }, pins = followMan(m.items.filter(i => i.m), m.man, man)
  const s = cleanScene({ v: 1, mode: 'both', bg, snow: m.snow, credit: m.credit, man, tree, items: [...hung, ...under, ...pins].map(i => ({ ...i, id: newId() })), text: { ...DEFAULT_TEXT, greet: m.text.greet, name: m.text.name, cap: m.text.cap, font: m.text.font, y: 0.15 } }, 'both')
  return { ...s, text: { ...s.text, color: BG_INK[bg].ink } }
}
const PAIRS: [string, string, string][] = [['newyear', 'newyear', 'eve'], ['calm', 'baghdad', 'shan'], ['trend', 'toys', 'shan'], ['cute', 'sweet', 'forest'], ['student', 'classic', 'room'], ['mystery', 'calm', 'night'], ['maker', 'frost', 'river'], ['fun', 'toys', 'palms']]
export const BOTH_MOODS = PAIRS.map(([m, k, bg]) => { const M = MOODS.find(x => x.id === m)!; return { id: m, label: M.label, make: () => combine(M.make(), kitScene(k, 5), bg) } })
export const moodsFor = (m: Mode) => (m === 'man' ? MOODS : m === 'tree' ? TREE_MOODS : BOTH_MOODS)

// ---------- «فاجئني»: seeded picks from hand-matched wardrobes ----------
const TRIOS: [string, string, string][] = [['cran', 'cran', 'gold'], ['pine', 'gold', 'cran'], ['navy', 'cran', 'gold'], ['plum', 'rose', 'gold'], ['frost', 'navy', 'gold'], ['gold', 'pine', 'cran'], ['rose', 'cream', 'cran'], ['clay', 'pine', 'cream'], ['moss', 'clay', 'gold']]
const LOOKS: { hats: string[]; eyes: string[]; mouths: string[]; scarves: string[]; holds: string[]; glasses: string[]; bgs: string[]; fits?: string[] }[] = [
  { hats: ['sidara', 'charawiya'], eyes: ['dot', 'cool', 'happy'], mouths: ['smirk', 'coal', 'curve'], scarves: ['shemagh', 'knit'], holds: ['istikan', 'oud', 'fanoos', 'klecha'], glasses: ['none', 'none', 'round'], bgs: ['shan', 'river', 'palms'] },
  { hats: ['beanie', 'flaps', 'santa'], eyes: ['spark', 'happy', 'wink'], mouths: ['curve', 'grin', 'coal'], scarves: ['stripe', 'nordic', 'plaid'], holds: ['none', 'broom', 'coffee', 'gift', 'cane'], glasses: ['none', 'none', 'ski'], bgs: ['forest', 'shan', 'card'] },
  { hats: ['beret', 'bucket', 'chef'], eyes: ['wink', 'side', 'spark'], mouths: ['tongue', 'cat', 'smirk'], scarves: ['dots', 'tie', 'star'], holds: ['palette', 'camera', 'flowers', 'mic', 'coffee'], glasses: ['none', 'round', 'heart'], bgs: ['card', 'palms', 'shan'] },
  { hats: ['top', 'crown', 'pot'], eyes: ['cool', 'side', 'dot'], mouths: ['flat', 'smirk', 'coal'], scarves: ['plaid', 'tie', 'star'], holds: ['fanoos', 'none', 'star', 'phone'], glasses: ['mono', 'shades', 'none'], bgs: ['night', 'river'] },
  { hats: ['party', 'bow', 'grad'], eyes: ['star', 'heart', 'spark'], mouths: ['grin', 'cat', 'oh'], scarves: ['nordic', 'dots', 'stripe'], holds: ['balloon', 'gamepad', 'football', 'bear'], glasses: ['none', 'starry', 'none'], bgs: ['shan', 'forest', 'card'], fits: ['sweater', 'overalls', 'none'] },
  { hats: ['h2027', 'party', 'top', 'beanie'], eyes: ['star', 'spark', 'happy'], mouths: ['grin', 'curve', 'oh'], scarves: ['star', 'plaid', 'tie'], holds: ['sparkler', 'popper', 'clock', 'sparkler'], glasses: ['none', 'none', 'starry'], bgs: ['eve'], fits: ['none', 'sweater', 'suit'] },
  { hats: ['cap', 'bunny', 'frog', 'beanie'], eyes: ['spark', 'cool', 'wink'], mouths: ['smirk', 'cat', 'grin'], scarves: ['none'], holds: ['boba', 'matcha', 'skateboard', 'phone'], glasses: ['y2k', 'none', 'pixel', 'none'], bgs: ['shan', 'palms', 'card'], fits: ['hoodie', 'puffer', 'varsity', 'denim', 'jersey'] }
]
export const surprise = (mode: Mode, seed: number): Scene => {
  const r = rnd(seed), p = <A,>(a: readonly A[]) => a[Math.floor(r() * a.length)]
  if (mode === 'both') { const m = surprise('man', seed * 3 + 1); return combine(m, surprise('tree', seed * 5 + 2)) }
  if (mode === 'tree') {
    const k = p(Object.keys(KITS)), shape = p(['classic', 'plump', 'slim', 'whimsy'])
    return kitScene(k, 1 + Math.floor(r() * 90), { shape, garland: p(['ribbon', 'beads', 'popcorn', 'candy', 'paper']), lights: p(['warm', 'party', 'frost', 'lantern']), garC: p(['cran', 'gold', 'plum', 'navy']) })
  }
  const L = p(LOOKS), [hatC, scarfC, accent] = p(TRIOS), hold = p(L.holds), glasses = p(L.glasses)
  const look = mk('man', { bg: p(L.bgs), man: { body: p(['round', 'classic', 'tiny', 'tall']), hat: p(L.hats), hatC, scarf: p(L.scarves), scarfC, accent, eyes: p(L.eyes), mouth: p(L.mouths), nose: p(['carrot', 'carrot', 'long', 'bent', 'stub', 'baby']), glasses, hold, arms: hold === 'none' ? p(['wave', 'cheer', 'shrug']) : hold === 'football' || hold === 'gamepad' || hold === 'bear' || hold === 'skateboard' ? 'hug' : p(['relax', 'wave']), hands: p(['twig', 'mitten']), buttons: p(['coal', 'color', 'wood', 'star']), cheeks: p(['rosy', 'rosy', 'freckle']), extra: 'none', outfit: p(L.fits ?? ['none', 'none', 'hoodie', 'sweater']), outfitC: scarfC === hatC ? accent : scarfC, feet: p(['none', 'sneaker', 'boots', 'clogs']) } })
  // A hoodie and a scarf fight for the same neck: keep one
  return look.man.outfit === 'none' ? look : { ...look, man: { ...look.man, scarf: 'none' } }
}

// ---------- three-tap starter ----------
const QUIZZES: Record<'man' | 'tree', { q: Key; kind: 'bg' | 'item' | 'eyes' | 'lights'; o: string[] }[]> = {
  man: [{ q: 'q1', kind: 'bg', o: ['shan', 'river', 'forest', 'night'] }, { q: 'q2', kind: 'item', o: ['istikan', 'book', 'football', 'camera', 'oud', 'flowers'] }, { q: 'q3', kind: 'eyes', o: ['happy', 'sleepy', 'cool', 'heart'] }],
  tree: [{ q: 'q1', kind: 'bg', o: ['room', 'shan', 'forest', 'palms'] }, { q: 'q2t', kind: 'item', o: ['fanoos', 'ball', 'flake', 'ginger', 'horse', 'cone'] }, { q: 'q3t', kind: 'lights', o: ['warm', 'party', 'frost', 'lantern'] }]
}
export const quizFor = (m: Mode) => QUIZZES[m === 'tree' ? 'tree' : 'man']
export const fromQuiz = (mode: Mode, a: string[]): Scene => {
  if (mode === 'both') return combine(fromQuiz('man', a), kitScene(({ istikan: 'baghdad', oud: 'baghdad', football: 'toys', camera: 'frost', flowers: 'sweet' } as Record<string, string>)[a[1]] ?? 'classic', 6))
  if (mode === 'tree') {
    const k = ({ fanoos: 'baghdad', ball: 'classic', flake: 'frost', ginger: 'sweet', horse: 'toys', cone: 'calm' } as Record<string, string>)[a[1]] ?? 'classic'
    return kitScene(k, 7, { lights: a[2] }, a[0])
  }
  const cloth = ({ istikan: ['sidara', 'shemagh', 'cran', 'cran', 'gold'], book: ['beanie', 'plaid', 'pine', 'cran', 'gold'], football: ['bucket', 'stripe', 'navy', 'gold', 'cran'], camera: ['beret', 'tie', 'clay', 'navy', 'gold'], oud: ['charawiya', 'knit', 'cran', 'pine', 'gold'], flowers: ['bow', 'dots', 'rose', 'plum', 'gold'] } as Record<string, string[]>)[a[1]]
  const face = ({ happy: ['curve', 'round', 'mitten'], sleepy: ['cat', 'tiny', 'mitten'], cool: ['smirk', 'classic', 'twig'], heart: ['grin', 'round', 'twig'] } as Record<string, string[]>)[a[2]]
  return mk('man', { bg: a[0], man: { hat: cloth[0], scarf: cloth[1], hatC: cloth[2], scarfC: cloth[3], accent: cloth[4], hold: a[1], eyes: a[2], mouth: face[0], body: face[1], hands: face[2], arms: a[1] === 'football' || a[1] === 'book' ? 'hug' : 'wave', glasses: a[1] === 'book' ? 'round' : 'none' } })
}
/** First scene a new guest sees: already worth posting, with one line of text to change or clear. Around New Year it stands under the fireworks. */
export const starter = (mode: Mode, greet = '', eve = eveNow()): Scene => {
  const bg = eve ? 'eve' : 'shan', m = mk('man', { bg, man: { hat: 'beanie', hold: eve ? 'sparkler' : 'none', ...(eve ? { arms: 'relax' } : {}) } }), t = () => (eve ? kitScene('newyear', 4) : kitScene('classic', 4))
  const s = mode === 'man' ? m : mode === 'tree' ? t() : combine(m, t(), bg)
  return { ...s, text: { ...s.text, greet } }
}
