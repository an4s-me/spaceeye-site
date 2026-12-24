import { tree } from '../src/art/tree'
import { FIR_DEFS } from '../src/art/firs'
import { DEFS, G } from '../src/art/paint'
import { DEFAULT_TREE } from '../shared/scene'
const A = [0, 25, 90, 180], R: [string, number, number, object][] = [['classic', 0, 1, {}], ['classic', 2, 1, { lights: 'warm', garland: 'beads', topper: 'star' }], ['plump', 1, 1, {}], ['slim', 3, 2, {}], ['whimsy', 2, 1, { garland: 'ribbon', lights: 'party', topper: 'star' }]]
const base = { ...DEFAULT_TREE, lights: 'none', garland: 'none', topper: 'none' }
const t0 = performance.now(); for (let i = 0; i < 60; i++) tree({ ...base, shape: 'slim', snow: 3, density: 2, a: i }); const h = tree({ ...base, shape: 'slim', snow: 3, density: 2, a: 10 })
console.log('ms', ((performance.now() - t0) / 60).toFixed(2), 'KB', h.length / 1024 | 0, 'uses', h.split('<use').length)
export default `<defs>${DEFS}${FIR_DEFS}</defs><rect width="3800" height="1400" fill="#b9d9e8"/>` + R.map(([shape, snow, density, x], j) => A.map((a, i) => G(tree({ ...base, ...x, shape, snow, density, a } as never), `translate(${(j * 4 + i) % 10 * 380 + 190} ${Math.floor((j * 4 + i) / 10) * 700 + 660}) scale(.62)`)).join('')).join('')
