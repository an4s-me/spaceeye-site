/** Put into a test page before anything runs: time can be held and moved on by hand, so a slow machine still films a smooth game. */
(() => {
  const real = performance.now.bind(performance), RAF = window.requestAnimationFrame.bind(window), SI = window.setInterval.bind(window); let held = false, off = 0, V = 0, id = 1; const timers = new Map(), frames = new Map(), now = () => (held ? V : real() - off)
  performance.now = now; const D0 = Date.now() - real(); Date.now = () => Math.round(D0 + now())
  window.setTimeout = (f, d = 0, ...a) => { timers.set(id, { f: () => f(...a), at: now() + (+d || 0), every: 0 }); return id++ }; window.setInterval = (f, d = 0, ...a) => { const e = Math.max(1, +d || 0); timers.set(id, { f: () => f(...a), at: now() + e, every: e }); return id++ }
  window.clearTimeout = window.clearInterval = i => { timers.delete(i) }; window.requestAnimationFrame = f => { frames.set(id, f); return id++ }; window.cancelAnimationFrame = i => { frames.delete(i) }
  const due = t => { for (let n = 0; n < 200; n++) { let k = 0, q = null; for (const [i, x] of timers) if (x.at <= t && (!q || x.at < q.at)) { q = x; k = i } if (!q) return; if (held) V = Math.max(V, q.at); if (q.every) q.at = held ? q.at + q.every : Math.max(q.at + q.every, t); else timers.delete(k); try { q.f() } catch (e) { console.error(String(e)) } } }
  const draw = () => { const l = [...frames.values()]; frames.clear(); const t = now(); for (const f of l) try { f(t) } catch (e) { console.error(String(e)) } }
  SI(() => { if (!held) due(now()) }, 4); const live = () => { if (!held) draw(); RAF(live) }; RAF(live)
  window.__hold = v => { if (v && !held) { V = real() - off; held = true } else if (!v && held) { off = real() - V; held = false } }
  window.__tick = ms => { const end = V + ms; due(end); V = end; draw() }
})()
