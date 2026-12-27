/**
 * Catalogue ids shared by the client renderer and the server validator. Links people have already sent hold places in these lists,
 * so a list only ever grows at its end; ITEMS grows by one more list after EVE. tests/pack.test.ts keeps watch.
 */
export const BODIES = ['classic', 'round', 'tiny', 'tall'] as const
export const EYES = ['dot', 'spark', 'happy', 'sleepy', 'wink', 'star', 'heart', 'side', 'cool', 'button'] as const
export const MOUTHS = ['coal', 'curve', 'grin', 'smirk', 'oh', 'cat', 'tongue', 'flat'] as const
export const NOSES = ['carrot', 'stub', 'long', 'bent', 'baby', 'cherry'] as const
export const CHEEKS = ['none', 'rosy', 'freckle'] as const
export const HATS = ['none', 'top', 'beanie', 'santa', 'beret', 'flaps', 'grad', 'bucket', 'sidara', 'charawiya', 'crown', 'chef', 'party', 'bow', 'pot', 'cap', 'bunny', 'frog', 'cowboy', 'h2027'] as const
export const EARS = ['none', 'phones', 'muffs', 'buds'] as const
export const SCARVES = ['none', 'knit', 'stripe', 'plaid', 'dots', 'shemagh', 'nordic', 'star', 'tie'] as const
export const GLASSES = ['none', 'round', 'square', 'heart', 'starry', 'shades', 'ski', 'mono', 'y2k', 'pixel', 'g2027'] as const
export const ARMS = ['relax', 'wave', 'cheer', 'hug', 'shrug'] as const
export const HANDS = ['twig', 'mitten'] as const
export const BUTTONS = ['none', 'coal', 'color', 'heart', 'star', 'wood', 'bell'] as const
export const EXTRAS = ['none', 'bag', 'medal', 'lights', 'apron', 'chain'] as const
export const OUTFITS = ['none', 'hoodie', 'puffer', 'varsity', 'denim', 'sweater', 'jersey', 'overalls', 'suit', 'bisht'] as const
export const FEET = ['none', 'sneaker', 'boots', 'clogs', 'skates'] as const
/** Worn pieces that can be dragged, resized and turned on the snowman. */
export const ADJ = ['eyes', 'eyeL', 'eyeR', 'mouth', 'nose', 'cheeks', 'glasses', 'hat', 'ears', 'scarf', 'armL', 'armR', 'hold', 'buttons', 'extra', 'feet'] as const
export type Adj = (typeof ADJ)[number]

export const TREES = ['classic', 'plump', 'slim', 'whimsy'] as const
export const TOPPERS = ['none', 'star', 'bow', 'flake', 'crown', 'robin', 'snowy'] as const
export const LIGHTS = ['none', 'warm', 'party', 'frost', 'lantern'] as const
export const GARLANDS = ['none', 'ribbon', 'beads', 'popcorn', 'candy', 'paper'] as const
export const STANDS = ['bucket', 'basket', 'skirt', 'copper', 'crate'] as const

export const BGS = ['shan', 'river', 'palms', 'forest', 'night', 'room', 'card', 'eve'] as const
export const SNOWS = ['none', 'light', 'heavy'] as const

export const ORNAMENTS = [
  'ball', 'ballstripe', 'balldots', 'ballsnow', 'ballzig', 'drop', 'finial', 'bell', 'jingles', 'star', 'flake', 'cane',
  'ginger', 'gingerstar', 'stocking', 'mitt', 'bowtie', 'cone', 'holly', 'heart', 'dove', 'fanoos', 'orange', 'cinnamon',
  'candle', 'drum', 'skate', 'dates', 'pome', 'klecha', 'minisnow', 'bulb', 'horse', 'plane',
  'disco', 'cherries', 'mushroom', 'croissant', 'polaroid', 'cassette', 'butterfly', 'bead',
  'note', 'vinyl', 'guitar', 'bball', 'dumbbell', 'trophy', 'glove', 'pixheart', 'joystick', 'dice', 'sword', 'pencil', 'atom', 'flask', 'gradcap', 'earth', 'idea', 'brush', 'clapper', 'popbox', 'mask',
  'rosebud', 'letter', 'ring', 'lock', 'perfume', 'lipstick', 'case', 'compass', 'hotair', 'car', 'sunflower', 'cactus', 'moon', 'cloud', 'paw', 'turtle', 'pizza', 'donut', 'cupcake', 'berry', 'melon', 'icecream', 'burger',
  'samoon', 'palmy', 'window', 'potion', 'crystal', 'ghost', 'hourglass', 'shades', 'handbag', 'rocket', 'planet', 'robot', 'ufo'
] as const
export const PROPS = [
  'gift', 'giftround', 'giftstack', 'bear', 'train', 'sled', 'penguin', 'cat', 'snowballs', 'fire', 'lamp', 'mailbox',
  'globe', 'samovar', 'gingerhouse', 'babysnow', 'pinelet', 'sign'
] as const
export const HOLDS = [
  'book', 'coffee', 'istikan', 'camera', 'football', 'laptop', 'palette', 'oud', 'phone', 'balloon', 'broom', 'flowers', 'mic', 'gamepad', 'boba', 'matcha', 'skateboard', 'sparkler', 'popper'
] as const
/** For the last night of the year. */
export const EVE = ['b20', 'b27', 'clock', 'firework'] as const
export const ITEMS = [...ORNAMENTS, ...PROPS, ...HOLDS, ...EVE] as const
/** Ornament shelves by personality. The first word a person recognises themselves in is the filter. */
export const SETS: Record<string, readonly string[]> = {
  newyear: ['clock', 'firework', 'disco', 'ballzig', 'star', 'ball', 'balloon', 'popper', 'sparkler', 'b20', 'b27'],
  classic: ['ball', 'ballstripe', 'balldots', 'ballsnow', 'ballzig', 'drop', 'finial', 'bell', 'jingles', 'star', 'flake', 'cane', 'stocking', 'mitt', 'bowtie', 'cone', 'holly', 'candle', 'bulb', 'minisnow', 'dove'],
  baghdad: ['fanoos', 'dates', 'pome', 'klecha', 'bead', 'samoon', 'palmy', 'window', 'oud', 'istikan', 'dove'],
  trend: ['disco', 'cherries', 'mushroom', 'croissant', 'polaroid', 'cassette', 'butterfly', 'boba', 'matcha', 'shades', 'handbag', 'skateboard'],
  gamer: ['gamepad', 'pixheart', 'joystick', 'dice', 'sword', 'robot', 'ufo', 'phone', 'laptop'],
  sport: ['football', 'bball', 'dumbbell', 'trophy', 'glove', 'skate', 'skateboard'],
  artist: ['palette', 'brush', 'clapper', 'mask', 'camera', 'popbox', 'polaroid'],
  music: ['note', 'vinyl', 'guitar', 'oud', 'mic', 'drum', 'cassette', 'bell'],
  brain: ['book', 'pencil', 'atom', 'flask', 'gradcap', 'earth', 'idea', 'laptop', 'coffee'],
  love: ['heart', 'rosebud', 'letter', 'ring', 'lock', 'perfume', 'lipstick', 'flowers', 'butterfly', 'cherries'],
  travel: ['plane', 'case', 'compass', 'hotair', 'car', 'camera', 'earth', 'train'],
  foodie: ['pizza', 'donut', 'cupcake', 'berry', 'melon', 'icecream', 'burger', 'ginger', 'gingerstar', 'orange', 'cinnamon', 'croissant', 'klecha'],
  calm: ['sunflower', 'cactus', 'moon', 'cloud', 'paw', 'turtle', 'cat', 'candle', 'cone', 'coffee'],
  mystery: ['moon', 'potion', 'crystal', 'ghost', 'hourglass', 'mask', 'ballzig', 'fanoos'],
  space: ['rocket', 'planet', 'ufo', 'star', 'moon', 'robot', 'earth', 'atom'],
  kid: ['horse', 'drum', 'plane', 'bear', 'train', 'minisnow', 'balloon', 'penguin']
}
export const FRAMES = ['ball', 'heart', 'star', 'instant', 'flake', 'none'] as const
/** Things a snowman may hold (subset of ITEMS). */
export const HOLDABLE = ['none', ...HOLDS, 'gift', 'cane', 'fanoos', 'star', 'klecha', 'heart', 'bear', 'polaroid', 'rosebud', 'icecream', 'pizza', 'trophy', 'guitar', 'handbag', 'clock'] as const

export const FONTS = ['marhey', 'rakkas', 'ruqaa', 'lalezar', 'lemonada'] as const
export const ALIGNS = ['left', 'center', 'right'] as const

/** The dyed-wool palette used for clothes, ornaments and text. */
export const DYES = {
  cran: '#C93F42', gold: '#F0B94A', pine: '#2A6B5C', frost: '#7FC1DB', cream: '#FBEBCF', plum: '#7C3F63', rose: '#EE9C96', navy: '#2B4A6F', clay: '#D9723B', moss: '#8DA653'
} as const
export type Dye = keyof typeof DYES
export const DYE_IDS = Object.keys(DYES) as Dye[]

export const REACTIONS = ['heart', 'star', 'flake', 'jingles'] as const
export const GREETINGS_COUNT = 10
