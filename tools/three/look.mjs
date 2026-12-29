// Same place, same moment, same camera: node tools/three/look.mjs <outdir> <quality>   (six fixed views for before/after)
import { execFileSync } from 'child_process'
const [, , out, q = '1'] = process.argv, run = (f, w, h, n, env, ...t) => execFileSync('node', ['tools/three/film.mjs', `${out}/${f}.png`, w, h, n, q, ...t], { stdio: 'inherit', env: { ...process.env, COLS: 1, ...env } })
run('open', 390, 780, 6, {}, 2.4); run('play', 390, 780, 6, {}, 9); run('desk', 1000, 560, 6, {}, 10.5); run('ice', 390, 780, 2, { STROLL: '1', SCRIPT: '{"p0":[2750,1700]}' }, 9); run('market', 1000, 560, 2, { STROLL: '1', SCRIPT: '{"p0":[2750,2230]}' }, 11); run('end', 390, 780, 6, { END: '5.6' }, 12)
