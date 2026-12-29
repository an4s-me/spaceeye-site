// Models the war's toys in Blender: node tools/arms/bake.mjs [icons]   (python: PY=/tmp/bvenv/bin/python with bpy 5; Pillow in python3)
// Writes public/town/arms.bin, and with «icons» also one rendered picture for each toy on the throwing button.
import { execFileSync } from 'child_process'; import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'fs'; import { createHash } from 'crypto'
const PY = process.env.PY ?? '/tmp/bvenv/bin/python', T = '/tmp/arms'; mkdirSync(T, { recursive: true })
execFileSync(PY, ['tools/arms/models.py', T, 'game'], { stdio: ['ignore', 'inherit', 'ignore'] }); copyFileSync(T + '/arms.bin', 'public/town/arms.bin')
const four = ['pistol', 'bazooka', 'nursery', 'torch', 'tears', 'papers', 'tea', 'alarm', 'second', 'sharbat', 'umbrella']
if (process.argv[2] === 'icons') { execFileSync(PY, ['tools/arms/models.py', T, 'icon', ...four], { env: { PX: '512', SAMPLES: '96', ...process.env }, stdio: ['ignore', 'inherit', 'ignore'] }); execFileSync('python3', ['-c', `from PIL import Image\nfor k in ${JSON.stringify(four)}:\n  Image.open('${T}/%s.png'%k).convert('RGBA').resize((208,208),Image.LANCZOS).save('public/town/a-%s.webp'%k,quality=88,method=6)`]) }
const h = createHash('sha1'); for (const f of ['arms.bin', ...four.map(k => `a-${k}.webp`)]) { h.update(readFileSync('public/town/' + f)); console.log(f, (statSync('public/town/' + f).size / 1024).toFixed(0) + ' KB') }
writeFileSync('src/war/arms-stamp.ts', `/** Written by tools/arms/bake.mjs, so a phone never keeps old toys. */\nexport const ARMS_STAMP = '${h.digest('hex').slice(0, 8)}'\n`)
