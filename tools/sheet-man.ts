import { man } from '../src/art/man'
import { DEFS, G } from '../src/art/paint'
import { DEFAULT_MAN } from '../shared/scene'
const M = (o: object) => ({ ...DEFAULT_MAN, ...o })
const rows = [
  M({ outfit: 'hoodie', outfitC: 'plum', hat: 'cap', hatC: 'cran', scarf: 'none', glasses: 'y2k', accent: 'gold', hold: 'boba', arms: 'relax', feet: 'sneaker' }), M({ body: 'classic', outfit: 'puffer', outfitC: 'cran', hat: 'beanie', hatC: 'navy', scarf: 'none', feet: 'boots', hold: 'matcha', arms: 'wave' }), M({ body: 'tiny', outfit: 'overalls', outfitC: 'navy', hat: 'bunny', hatC: 'rose', scarf: 'none', feet: 'clogs', accent: 'rose', arms: 'cheer', hands: 'mitten' }), M({ body: 'tall', outfit: 'suit', outfitC: 'navy', hat: 'top', scarf: 'none', glasses: 'mono', arms: 'shrug' }),
  M({ outfit: 'varsity', outfitC: 'pine', hat: 'none', ears: 'phones', scarf: 'none', arms: 'hug', hold: 'skateboard', feet: 'sneaker', accent: 'gold' }), M({ body: 'classic', outfit: 'bisht', outfitC: 'clay', hat: 'charawiya', arms: 'relax', hold: 'istikan', scarf: 'none' }), M({ body: 'round', outfit: 'denim', outfitC: 'navy', hat: 'cowboy', hatC: 'clay', scarf: 'dots', arms: 'wave', extra: 'none' }), M({ body: 'tall', outfit: 'jersey', outfitC: 'pine', hat: 'none', scarf: 'none', hold: 'football', eyes: 'star', arms: 'cheer', feet: 'sneaker' }),
  M({ outfit: 'sweater', outfitC: 'cran', hat: 'frog', scarf: 'none', arms: 'wave', accent: 'pine', w: 0.86, h: 1.12 }), M({ body: 'classic', w: 1.2, h: 0.9, hat: 'cowboy', adj: { hat: [10, -8, 1.35, 14], eyes: [0, 0, 1.4, 0] } as never }), M({ body: 'tiny', outfit: 'hoodie', outfitC: 'rose', hat: 'none', glasses: 'pixel', extra: 'chain', scarf: 'none' }), M({ body: 'round', outfit: 'none', hat: 'cap', extra: 'chain', scarf: 'none', glasses: 'shades', feet: 'clogs' })
]
export default `<defs>${DEFS}</defs>` + rows.map((m, i) => G(man(m), `translate(${210 + (i % 4) * 400} ${590 + Math.floor(i / 4) * 620}) scale(.66)`)).join('')
