import { sceneArt } from '../src/art/scene'
import { BG, BG_DEFS } from '../src/art/bg'
import { DEFS, G } from '../src/art/paint'
import { cleanScene } from '../shared/scene'
import { BGS } from '../shared/ids'
export default `<defs>${DEFS}${BG_DEFS}</defs>` + BGS.map((b, i) => `<svg x="${(i % 4) * 500}" y="${Math.floor(i / 4) * 640}" width="490" height="630" viewBox="-260 0 1600 1920" preserveAspectRatio="xMidYMid slice">${BG[b]() + sceneArt(cleanScene({ bg: b, man: i % 2 ? { body: 'classic', hat: 'sidara', scarf: 'shemagh', hold: 'istikan', arms: 'relax' } : {} }, i % 3 === 2 || b === 'room' ? 'tree' : 'man'))}</svg>`).join('')
