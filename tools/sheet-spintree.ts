import { sceneArt } from '../src/art/scene'
import { DEFS, G } from '../src/art/paint'
import { TREE_MOODS } from '../src/presets'
const A = [0, 30, 70, 120, 180, -60], pick = (globalThis as any).process.env.ROWS.split(',')
export default `<defs>${DEFS}</defs><rect width="3600" height="1800" fill="#a9d3e6"/>` + pick.map((r: string, j: number) => A.map((a, i) => { const s = TREE_MOODS[+r].make(); return G(sceneArt({ ...s, snow: 'none', tree: { ...s.tree, a } }), `translate(${i * 600} ${j * 600 - 230}) scale(.5)`) }).join('')).join('')
