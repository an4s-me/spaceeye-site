// Renders the share image and app icons from the game's own art.
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'fs'
import { chromium } from 'playwright-core'
await build({ stdin: { contents: `export {man} from './src/art/man'; export {tree} from './src/art/tree'; export {DEFS} from './src/art/paint'; export {FIR_DEFS} from './src/art/firs'; export {MOODS,TREE_MOODS} from './src/presets'; export {itemArt} from './src/art/scene'`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/bake/brand.mjs' })
const { man, tree, DEFS, FIR_DEFS, MOODS, TREE_MOODS, itemArt } = await import('/tmp/bake/brand.mjs?' + Date.now())
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const font = f => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/marhey/files/marhey-${f}-700-normal.woff2`).toString('base64')}`
const bg = readFileSync('public/bg/shan.webp').toString('base64'), M = Object.fromEntries(MOODS.map(m => [m.id, m.make().man])), T = TREE_MOODS[0].make()
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } })
await pg.setContent(`<style>@font-face{font-family:M;src:url(${font('arabic')})}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs>${DEFS}${FIR_DEFS}</defs><image href="data:image/webp;base64,${bg}" x="-40" y="-760" width="1280" height="1536"/>
<g transform="translate(250 566) scale(.56)">${man({ ...M.student, arms: 'wave', hold: 'none' })}</g><g transform="translate(600 588) scale(.5)">${man(M.cute)}</g><g transform="translate(960 572) scale(.54)">${man(M.calm)}</g>
<g><rect x="380" y="26" width="440" height="176" rx="20" fill="#183E3B"/><rect x="389" y="35" width="422" height="158" rx="14" fill="none" stroke="#FFF7E8" stroke-width="3.500"/><path d="M372 36Q368 18 396 18Q440 4 490 13Q545 0 600 11Q655 0 712 12Q770 6 806 18Q834 20 828 38Q812 48 790 38Q765 34 742 44Q712 52 682 40Q640 34 600 44Q566 52 534 40Q494 34 458 46Q424 52 404 40Q382 48 372 36Z" fill="#fff"/><text x="600" y="139" font-family="M" font-weight="700" font-size="88" text-anchor="middle" direction="rtl" fill="#FFF7E8">ثلجتي</text></g></svg>`)
await pg.waitForTimeout(500); await pg.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 })
const face = `<defs>${DEFS}</defs><rect width="512" height="512" rx="0" fill="#9ccbe2"/><g transform="translate(256 640) scale(.92)">${man({ ...M.student, body: 'tiny', arms: 'relax', hold: 'none', glasses: 'none', eyes: 'spark', hatC: 'cran', scarf: 'none' })}</g>`
await pg.setViewportSize({ width: 180, height: 180 }); await pg.setContent(`<style>body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 512 512">${face}</svg>`); await pg.screenshot({ path: 'public/icon-180.png' })
writeFileSync('public/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#9ccbe2"/><circle cx="32" cy="39" r="22" fill="#fff"/><circle cx="25" cy="36" r="3" fill="#26323e"/><circle cx="39" cy="36" r="3" fill="#26323e"/><path d="M31 40l18 4-17 3z" fill="#ee7f32"/><path d="M11 28Q12 9 32 8T53 28Q32 18 11 28z" fill="#c93f42"/><circle cx="32" cy="8" r="6" fill="#fff7e8"/></svg>`)
await b.close()
