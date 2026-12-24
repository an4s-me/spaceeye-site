import { item, ITEM_KEYS } from '../src/art/items'
import { DEFS, G } from '../src/art/paint'
export default `<defs>${DEFS}</defs>` + ITEM_KEYS.slice(34).map((k, i) => G(item(k) + `<text y="92" text-anchor="middle" font-size="15">${k}</text>`, `translate(${90 + (i % 11) * 158} ${100 + Math.floor(i / 11) * 190})`)).join('')
