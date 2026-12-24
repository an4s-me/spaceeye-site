import { tree, slots } from '../src/art/tree'
import { DEFS, G, O } from '../src/art/paint'
import { DEFAULT_TREE } from '../shared/scene'
const T = (o: object) => ({ ...DEFAULT_TREE, ...o })
const l = [T({}), T({ shape: 'plump', snow: 1, garland: 'popcorn', lights: 'party', stand: 'basket', topper: 'bow' }), T({ shape: 'slim', snow: 3, density: 2, garland: 'beads', lights: 'frost', stand: 'skirt', topper: 'flake' }), T({ shape: 'whimsy', snow: 0, density: 0, garland: 'paper', lights: 'lantern', stand: 'copper', topper: 'snowy' })]
export default `<defs>${DEFS}</defs><rect width="1800" height="800" fill="#a9d3e6"/>` + l.map((t, i) => G(tree(t) + (i ? '' : slots(t.shape).map(p => O(p[0], p[1], 8, '#fff', .8)).join('')), `translate(${240 + i * 440} 760) scale(.68)`)).join('')
