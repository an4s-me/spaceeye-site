import { man } from '../src/art/man'
import { DEFS, G } from '../src/art/paint'
import { MOODS } from '../src/presets'
import { DEFAULT_MAN } from '../shared/scene'
const A = [0, 35, 70, 110, 145, 180, -135, -90, -45], pick = (globalThis as any).process.env.ROWS?.split(',') ?? ['0', '1', '2', '3', '4', '5', '6']
const extra = [{ ...DEFAULT_MAN, hat: 'santa', glasses: 'round', scarf: 'plaid', extra: 'bag', feet: 'boots' }, { ...DEFAULT_MAN, body: 'classic', hat: 'grad', outfit: 'puffer', scarf: 'none', arms: 'cheer', hands: 'mitten', ears: 'phones', glasses: 'ski' }, { ...DEFAULT_MAN, body: 'tall', hat: 'flaps', outfit: 'bisht', scarf: 'none', arms: 'relax', extra: 'none' }, { ...DEFAULT_MAN, hat: 'charawiya', outfit: 'denim', scarf: 'none', extra: 'medal', nose: 'long' }, { ...DEFAULT_MAN, hat: 'bow', ears: 'muffs', outfit: 'jersey', scarf: 'none', arms: 'shrug', nose: 'bent' }, { ...DEFAULT_MAN, hat: 'cowboy', extra: 'apron', scarf: 'tie' , nose: 'stub'}, { ...DEFAULT_MAN, hat: 'frog', extra: 'lights', scarf: 'none' , mouth: 'grin'}]
const all = [...MOODS.map(m => m.make().man), ...extra], rows = pick.map((i: string) => all[+i])
export default `<defs>${DEFS}</defs><rect width="3600" height="${rows.length * 420}" fill="#a9d3e6"/>` + rows.map((m: any, j: number) => A.map((a, i) => G(man({ ...m, a }), `translate(${200 + i * 400} ${j * 420 + 395}) scale(.5)`)).join('')).join('')
