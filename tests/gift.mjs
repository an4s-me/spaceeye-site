// Gift links, the Story film and the nights around New Year. node tests/gift.mjs <url> [film|gift]
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { execFileSync } from 'child_process'
import { build } from 'esbuild'
const url = process.argv[2] ?? 'http://localhost:8787/', OUT = process.env.OUT ?? '/tmp/gift'; mkdirSync(OUT, { recursive: true })
await build({ stdin: { contents: "export { pack, unpack } from './shared/pack'", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: OUT + '/pack.mjs' })
const { unpack } = await import(OUT + '/pack.mjs')
let pass = 0; const bad = [], errs = [], ok = (n, v, x = '') => { v ? pass++ : (bad.push(n), console.log(' ✗', n, x)) }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const ctx = (o = {}) => b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ar-IQ', permissions: ['clipboard-read', 'clipboard-write'], ...o })
const page = async (c, at) => { const p = await c.newPage(); if (at) await p.clock.install({ time: new Date(at) }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.setDefaultTimeout(30000); return p }
const W = (p, ms) => p.waitForTimeout(ms), until = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, 120)) } return false }
const here = l => url + l.slice(l.indexOf('#'))

if (process.argv[3] !== 'film') {
  // ---------- one friend makes it and sends it ----------
  const A = await page(await ctx()); await A.goto(url + '#man'); await A.waitForSelector('.studio'); await A.click('.mood[data-k=cute]'); await W(A, 500); await A.click('.bar .go'); await A.waitForSelector('.print[data-ready=true] .result')
  await A.click('[data-to=friend]'); await A.fill('.pairup .fld:nth-child(1) input', 'زينب'); await A.fill('.pairup .fld:nth-child(2) input', '<b>علي</b> 😀'); await A.click('[data-a=copy]'); await W(A, 300)
  const link = await A.evaluate(() => navigator.clipboard.readText()), g = unpack(link.split('#g-')[1] ?? ''); ok('the link carries the design', g?.scene.man.hat === 'bunny' && g.from === 'زينب' && g.to === '<b>علي</b> 😀' && !g.you, link.slice(0, 80)); ok('and is short enough to send anywhere', link.length < 700, String(link.length)); ok('nothing of it goes to a server', link.indexOf('#') < link.length - 100 && !link.slice(0, link.indexOf('#')).includes('?'))
  const wa = await A.getAttribute('[data-a=wa]', 'href'); ok('WhatsApp gets words and the same link', decodeURIComponent(wa.split('text=')[1]).endsWith(link)); await A.screenshot({ path: OUT + '/send.png' })
  await A.click('[data-you="1"]'); await A.click('[data-a=copy]'); await W(A, 200); ok('«this is you» travels with it', unpack((await A.evaluate(() => navigator.clipboard.readText())).split('#g-')[1])?.you === true)
  await A.click('[data-to=story]'); ok('and the picture is still there', !!(await A.$('.print[data-ready=true] .result')))

  // ---------- the other opens it on a phone that has never seen the site ----------
  const B = await page(await ctx()); await B.goto(here(link)); await B.waitForSelector('.gift'); ok('a wrapped snowball first', !!(await B.$('.wrapped')) && (await B.getAttribute('.gift', 'data-open')) === 'false'); const head = await B.textContent('.gift header'); ok('says who it is from', head.includes('زينب')); ok('names are text, never markup', (await B.textContent('.totag')).includes('<b>علي</b> 😀') && !(await B.$('.totag b'))); await W(B, 1200); await B.screenshot({ path: OUT + '/wrapped.png' })
  const peek = await B.evaluate(() => getComputedStyle(document.querySelector('.gift .subject')).opacity); ok('and gives nothing away', Number(peek) < 0.05, peek)
  await B.click('.wrapped'); ok('one tap opens it', await until(async () => (await B.getAttribute('.gift', 'data-open')) === 'true')); await B.waitForSelector('.gift canvas[data-done="1"]'); await W(B, 1300); await B.screenshot({ path: OUT + '/open.png' }); ok('out he comes', Number(await B.evaluate(() => getComputedStyle(document.querySelector('.gift .subject')).opacity)) > 0.95)
  ok('his own draft is untouched', !(await B.evaluate(() => Object.values({ ...localStorage }).join().includes('bunny'))))
  await B.click('[data-a=keep]'); await B.waitForSelector('.print[data-ready=true] .result'); const [d] = await Promise.all([B.waitForEvent('download'), B.click('.cta .felt:has-text("نزّل")')]); await d.saveAs(OUT + '/kept.png'); const png = readFileSync(OUT + '/kept.png'); ok('he can keep it as a Story', png.readUInt32BE(16) === 1080 && png.readUInt32BE(20) === 1920); await B.keyboard.press('Escape'); await W(B, 300)
  await B.click('[data-a=answer]'); await B.waitForSelector('.studio'); ok('answering opens a fresh studio of his own', (await B.evaluate(() => location.hash)) === '#man'); await W(B, 700); await B.click('.bar .go'); await B.waitForSelector('.send'); ok('already addressed to her', (await B.inputValue('.pairup .fld:nth-child(2) input')) === 'زينب' && (await B.getAttribute('[data-you="1"]', 'aria-pressed')) === 'true'); await B.fill('.pairup .fld:nth-child(1) input', 'علي'); await B.click('[data-a=copy]'); await W(B, 300); const back = unpack((await B.evaluate(() => navigator.clipboard.readText())).split('#g-')[1]); ok('and goes back to her', back?.to === 'زينب' && back.from === 'علي' && back.you)
  await B.keyboard.press('Escape'); await W(B, 300); await B.click('.bar .go'); await B.waitForSelector('.export'); ok('an answer is answered once', (await B.getAttribute('[data-to=story]', 'aria-pressed')) === 'true')
  await B.context().close(); await A.context().close()

  // ---------- links that are not what they were ----------
  const C = await page(await ctx({ viewport: { width: 320, height: 568 }, locale: 'en-GB' })); for (const [n, l] of [['cut short', link.slice(0, -9)], ['one letter changed', link.slice(0, 90) + (link[90] === 'A' ? 'B' : 'A') + link.slice(91)], ['rubbish', url + '#g-%F0%9F%98%80<script>'], ['empty', url + '#g-']]) { await C.goto('about:blank'); await C.goto(l.startsWith(url) ? l : here(l)); ok('a link ' + n + ' is met kindly', await until(async () => !!(await C.$('.lobby .card h1')), 8000)) }
  await C.screenshot({ path: OUT + '/bad.png' }); await C.click('.lobby .felt'); ok('and leads to making one', await until(async () => !!(await C.$('.studio')))); await C.goBack().catch(() => 0); await C.context().close()

  // ---------- the nights around New Year ----------
  const S = await page(await ctx(), '2026-12-27T20:00:00'); await S.goto(url); await S.waitForSelector('.home'); ok('days are counted', (await S.textContent('.till')).includes('5 أيام'), await S.textContent('.till')); ok('under the clock tower', (await S.getAttribute('.home .bg', 'src')).includes('eve')); await S.context().close()
  const N = await page(await ctx(), '2026-12-31T23:59:50'); await N.goto(url); await N.waitForSelector('.till'); const t0 = await N.textContent('.till'); ok('then the clock itself', /00:00:\d\d/.test(t0), t0); await N.clock.runFor(12000); ok('and at midnight a greeting', (await N.textContent('.till')).includes('كل عام'), await N.textContent('.till')); await N.context().close()
  const L = await page(await ctx(), '2027-01-09T12:00:00'); await L.goto(url); await L.waitForSelector('.home'); ok('afterwards the street is back', !(await L.$('.till')) && (await L.getAttribute('.home .bg', 'src')).includes('shan')); await L.click('.door.man'); await L.waitForSelector('.studio'); ok('and so is the first snowman', (await L.getAttribute('.stage .bg', 'src')).includes('shan')); await L.context().close()
}

// ---------- the film ----------
if (process.argv[3] !== 'gift') {
  const F = await page(await ctx()); await F.goto(url + '#both'); await F.waitForSelector('.studio'); await F.click('.mood[data-k=newyear]'); await W(F, 600); await F.click('.bar .go'); await F.waitForSelector('.print[data-ready=true] .result')
  if (!(await until(async () => !!(await F.$('[data-kind=film]')), 6000))) console.log('film: BLOCKED, this browser has no H.264 encoder')
  else {
    const t0 = Date.now(); await F.click('[data-kind=film]'); await F.waitForSelector('.shoot progress'); ok('shows itself being made', await until(async () => Number(await F.$eval('.shoot progress', e => e.value).catch(() => 0)) > 0.03, 60000)); await F.waitForSelector('video.result', { timeout: 400000 }); console.log('  filmed in', Math.round((Date.now() - t0) / 1000) + 's (software graphics, 2 cores)')
    ok('plays on the page', await until(() => F.$eval('video.result', v => v.readyState >= 2 && Math.abs(v.duration - 6) < 0.05 && v.videoWidth >= 720 && v.videoHeight === (v.videoWidth * 16) / 9))); await F.screenshot({ path: OUT + '/film.png' })
    const [d] = await Promise.all([F.waitForEvent('download'), F.click('.cta .felt:has-text("نزّل")')]); ok('saved as an mp4', d.suggestedFilename() === 'thaljati.mp4'); await d.saveAs(OUT + '/film.mp4'); try { const q = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', OUT + '/film.mp4']).toString()), v = q.streams[0]; console.log('  ', v.codec_name, v.profile, v.width + '×' + v.height, v.nb_read_frames + ' frames', v.avg_frame_rate, v.pix_fmt, v.color_range, v.color_space, (q.format.size / 1e6).toFixed(2) + 'MB'); ok('every frame decodes', v.nb_read_frames === '180' && v.codec_name === 'h264' && (v.pix_fmt === 'yuv420p' || (v.pix_fmt === 'yuvj420p' && v.color_range === 'pc'))) } catch (e) { ok('ffprobe reads it', false, String(e).slice(0, 200)) }
    await F.click('[data-kind=story]'); await F.waitForSelector('img.result'); await F.click('[data-kind=film]'); await F.waitForSelector('.shoot progress'); await W(F, 900); await F.keyboard.press('Escape'); await W(F, 500); ok('closing stops the filming', !(await F.$('.veil')) && await until(() => F.evaluate(() => !!document.querySelector('.studio canvas[data-done="1"]'))))
  }
  await F.context().close()
}
ok('no page errors', !errs.length, [...new Set(errs)].slice(0, 4).join(' | ')); console.log(`gift: ${pass} passed, ${bad.length} failed`); writeFileSync(OUT + '/log.txt', bad.join('\n')); await b.close(); process.exit(bad.length ? 1 : 0)
