// عقل ضد عقل — static page + small WebSocket relay for the game rooms. SPACE EYE.
// One dependency (ws). Nothing is stored: a room lives in memory and disappears with its last member.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PUB = process.env.PUB_DIR || path.join(__dirname, 'public');
const PORT = process.env.PORT || 10000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json; charset=utf-8', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };

// room limits: players, TVs and controllers have their own places, the audience can never take them
const MAX_MAIN = 40, MAX_AUD = 120, MAX_TOTAL = 1500, MAX_ROOMS = 400;
const MAX_IP = +process.env.MAX_IP || 220, MAX_IP_ROOMS = 20;   // one address: a whole hall on one Wi-Fi fits, one attacker cannot fill the server
const MAX_MSG = 384 * 1024;                 // the TV's state (usually 10–40 KB)
const CAP_MAIN = 64 * 1024, CAP_AUD = 4096; // a player (photo, answers, a drawing) and an audience phone
const RATE = 45, BURST = 160;               // messages per second per socket, and the short burst allowed
const BW = { host: [1.5e6, 8e6], main: [3e5, 2e6], aud: [2e4, 1e5] };   // bytes per second and burst
const HIGH = 192 * 1024, CUT = 6e6;         // a slow phone: above HIGH it only gets the newest state of each member, above CUT it is cut and reconnects
const DEPTH = 24;                           // nesting of a message; the game uses about 8

const sha = (s, n = 32) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, n);

/* ---------- page: read once, marked for the relay, fonts served from here, compressed in the background ---------- */
const read = f => { try { return fs.readFileSync(path.join(PUB, f), 'utf8'); } catch { return null; } };
const BUILD = sha(read('index.html') || '', 10);   // printed at start and in /healthz: which page is really live
let page = read('index.html') || '<!DOCTYPE html><meta charset="utf-8"><title>عقل ضد عقل</title><p>الصفحة غير متوفرة';
if (fs.existsSync(path.join(PUB, 'fonts', 'all.css'))) {
  page = page.replace(/<link rel="preconnect" href="https:\/\/fonts\.(?:googleapis|gstatic)\.com"[^>]*>\s*/g, '')
    .replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/, '<link rel="stylesheet" href="/fonts/all.css">');
}
// what a browser tab, a phone's home screen and a shared link show (only when the pictures are there)
if (fs.existsSync(path.join(PUB, 'og.jpg'))) {
  const base = (process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, ''), T = 'عقل ضد عقل', D = 'مسابقة عراقية على الشاشة الكبيرة، وموبايلاتكم هي أجهزة اللعب: جرس، رسم، سرعة، ذاكرة وذكاء. من SPACE EYE.';
  page = page.replace(/<title>[^<]*<\/title>/, `<title>${T} | مسابقة الذكاء من SPACE EYE</title>
<meta name="description" content="${D}">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website"><meta property="og:site_name" content="SPACE EYE"><meta property="og:locale" content="ar_IQ"><meta property="og:title" content="${T}"><meta property="og:description" content="${D}">
<meta property="og:image" content="${base}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="عين SPACE EYE وشخصيتا العقلين المتنافسين"><meta name="twitter:card" content="summary_large_image">${base ? `<link rel="canonical" href="${base}/">` : ''}`);
}
page = page.replace('<head>', '<head><script>window.__WS=1</script>');
const INDEX = { raw: Buffer.from(page), etag: '"' + sha(page, 20) + '"', br: null, gz: null };
zlib.gzip(INDEX.raw, { level: 6 }, (e, b) => { if (!e) INDEX.gz = b; });
zlib.brotliCompress(INDEX.raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: INDEX.raw.length } }, (e, b) => { if (!e) INDEX.br = b; });

const NOT_FOUND = Buffer.from(read('404.html') || '<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>404</title><p>هاي الصفحة مو موجودة. <a href="/">ارجع للعبة</a></p></html>');

const SEC = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'strict-transport-security': 'max-age=15552000',
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' ws: wss:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"
};

const end = (req, res, code, headers, body) => { res.writeHead(code, { ...SEC, ...headers }); res.end(req.method === 'HEAD' ? undefined : body); };
function sendIndex(req, res) {
  const h = { 'content-type': TYPES['.html'], 'cache-control': 'no-cache', etag: INDEX.etag, vary: 'accept-encoding' };
  if (req.headers['if-none-match'] === INDEX.etag) return end(req, res, 304, h);
  const ae = String(req.headers['accept-encoding'] || '');
  if (INDEX.br && /\bbr\b/.test(ae)) return end(req, res, 200, { ...h, 'content-encoding': 'br', 'content-length': INDEX.br.length }, INDEX.br);
  if (INDEX.gz && /\bgzip\b/.test(ae)) return end(req, res, 200, { ...h, 'content-encoding': 'gzip', 'content-length': INDEX.gz.length }, INDEX.gz);
  end(req, res, 200, { ...h, 'content-length': INDEX.raw.length }, INDEX.raw);
}
const notFound = (req, res) => end(req, res, 404, { 'content-type': TYPES['.html'], 'cache-control': 'no-cache', 'content-length': NOT_FOUND.length }, NOT_FOUND);

function onRequest(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return end(req, res, 405, { 'content-type': 'text/plain', allow: 'GET, HEAD' }, 'method not allowed');
  let p;
  try { p = decodeURIComponent(String(req.url || '/').split(/[?#]/)[0]); } catch { return end(req, res, 400, { 'content-type': 'text/plain' }, 'bad request'); }
  if (p === '/healthz') return end(req, res, 200, { 'content-type': 'text/plain', 'cache-control': 'no-store' }, 'ok ' + BUILD);
  if (p === '/' || p === '/index.html') return sendIndex(req, res);
  if (p.includes('\0') || p[0] !== '/') return notFound(req, res);
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB + path.sep) || path.basename(file)[0] === '.') return notFound(req, res);
  if (file === path.join(PUB, 'index.html')) return sendIndex(req, res);
  fs.readFile(file, (err, buf) => {
    if (err) return notFound(req, res);
    const ext = path.extname(file).toLowerCase();
    end(req, res, 200, { 'content-type': TYPES[ext] || 'application/octet-stream', 'content-length': buf.length, 'cache-control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=86400' }, buf);
  });
}
const server = http.createServer((req, res) => { try { onRequest(req, res); } catch (e) { console.error('request', e && e.message); try { res.writeHead(500); res.end(); } catch {} } });
server.on('clientError', (e, sock) => { if (sock.writable) sock.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n', () => sock.destroy()); else sock.destroy(); });
server.on('error', e => { console.error('server', e); process.exit(1); });

/* ---------- rooms ----------
   room = { peers: Map(id → peer), key, main, aud }
   peer = { ws, s: public state, h: private state (answers: only for the room's host screens), both kept as JSON text, aud, host, ok, q: newest unsent states }
   client → server: ping · host {k} · p {s} public state · h {s} private state · to {id,d} host → one phone · bye leaving on purpose
   server → client: hello · pong · host {ok} · p · h · d · bye {x: on purpose} · moved (the game was opened in another tab)
   A device that sends its own secret (u) always gets the same id in the room: after a reload, a dropped network or a restart of this server
   it is the same member again, and nobody has to guess who came back.
   A host screen must show its key before anything else: the first key claims the room, and a socket without it can neither act as the
   host nor receive the players' answers. The claim is remembered for hours after the room empties, so nobody can slip in while the TV is
   reconnecting. Audience phones get the host's state only, and only host screens hear them. */
const rooms = new Map();
const keys = new Map();                     // room → { k, t }
const keep = (name, k) => { keys.delete(name); keys.set(name, { k, t: Date.now() }); if (keys.size > 4000) keys.delete(keys.keys().next().value); };
const ownerOf = name => { const o = keys.get(name); return o && Date.now() - o.t < 8 * 36e5 ? o.k : null; };
const ips = new Map();                      // address → open sockets
// Render's edge (Cloudflare) writes the real address itself; the last fallbacks are for local runs
const ipOf = req => String(req.headers['cf-connecting-ip'] || req.headers['true-client-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || (req.socket && req.socket.remoteAddress) || '').trim().slice(0, 64);
const deep = (v, d) => v !== null && typeof v === 'object' && (d > DEPTH || Object.values(v).some(x => deep(x, d + 1)));
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG, clientTracking: true });

server.on('upgrade', (req, sock, head) => {
  const refuse = (c, t) => { try { sock.end(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\n\r\n`, () => sock.destroy()); } catch {} };
  sock.on('error', () => {});
  let q;
  try { const [p, qs] = String(req.url || '').split('?'); if (p !== '/ws') return refuse(404, 'Not Found'); q = new URLSearchParams(qs || ''); } catch { return refuse(400, 'Bad Request'); }
  // browsers always send Origin: only pages served from this host may open a room
  const o = req.headers.origin;
  if (o) { let h = ''; try { h = new URL(o).host; } catch {} if (!h || ![req.headers.host, req.headers['x-forwarded-host'], process.env.RENDER_EXTERNAL_HOSTNAME].includes(h)) return refuse(403, 'Forbidden'); }
  const room = q.get('room') || '';
  if (!/^[\w-]{3,40}$/.test(room)) return refuse(400, 'Bad Request');
  const ip = ipOf(req);
  if (wss.clients.size >= MAX_TOTAL || (!rooms.has(room) && rooms.size >= MAX_ROOMS)) return refuse(503, 'Busy');
  if ((ips.get(ip) || 0) >= MAX_IP || (!rooms.has(room) && [...rooms.values()].filter(r => r.ip === ip).length >= MAX_IP_ROOMS)) return refuse(429, 'Too Many Requests');
  try {
    wss.handleUpgrade(req, sock, head, ws => {
      ips.set(ip, (ips.get(ip) || 0) + 1);
      ws.on('close', () => { const n = (ips.get(ip) || 1) - 1; if (n > 0) ips.set(ip, n); else ips.delete(ip); });
      try { join(ws, room, q.get('as') === 'aud', /^[\w-]{12,64}$/.test(q.get('u') || '') ? q.get('u') : '', ip); } catch (e) { console.error('join', e && e.message); ws.terminate(); }
    });
  } catch { refuse(400, 'Bad Request'); }
});

/* k: this message replaces an older unsent one with the same key. A phone on a weak network then receives the newest state instead of a growing queue of old ones */
const slow = new Set();
const send = (p, str, k) => {
  const w = p.ws; if (w.readyState !== 1) return;
  if (w.bufferedAmount > CUT) return w.terminate();
  if (k && (p.q || w.bufferedAmount > HIGH)) { if (!p.q) p.q = new Map(); p.q.delete(k); p.q.set(k, str); slow.add(p); return; }
  try { w.send(str); } catch {}
};
setInterval(() => { for (const p of slow) { const w = p.ws; if (w.readyState !== 1) { p.q = null; slow.delete(p); continue; } if (w.bufferedAmount > HIGH / 2) continue; const q = p.q; p.q = null; slow.delete(p); if (q) for (const str of q.values()) try { w.send(str); } catch {} } }, 200).unref();
// who may see whose public state
const sees = (to, from) => to.host || (!from.aud && (!to.aud || from.host));

function join(ws, name, aud, key, ip) {
  ws.on('error', () => {});               // a bad frame or an oversized message ends that socket only
  let R = rooms.get(name);
  if (!R) { R = { peers: new Map(), key: ownerOf(name), main: 0, aud: 0, ip }; rooms.set(name, R); }
  const id = key ? (aud ? 'a' : 'u') + sha(name + '|' + key, 12) : 'w' + crypto.randomBytes(6).toString('hex');
  let me = R.peers.get(id);
  if (me) {                               // the same device is back before its old socket was noticed, or in a second tab: the new one takes the place
    const old = me.ws; me.ws = ws; me.host = me.ok = false; me.q = null; slow.delete(me);
    if (old.readyState === 1) { try { old.send('{"t":"moved"}'); } catch {} }
    try { old.close(4001, 'moved'); } catch {}
    setTimeout(() => { try { old.terminate(); } catch {} }, 3000).unref();
  } else {
    if (aud ? R.aud >= MAX_AUD : R.main >= MAX_MAIN) return ws.close(1013, 'room full');
    me = { ws, s: null, h: null, aud, host: false, ok: false, q: null };
    R.peers.set(id, me); aud ? R.aud++ : R.main++;
  }
  ws.miss = 0; let left = false;
  const others = () => [...R.peers].filter(([k]) => k !== id);
  const cast = str => { for (const [k, v] of R.peers) if (k !== id && sees(v, me)) send(v, str, 'p' + id); };
  // leaving is handled from the first moment, whatever happens below
  ws.on('close', () => {
    if (me.ws !== ws || !R.peers.delete(id)) return; aud ? R.aud-- : R.main--; slow.delete(me);
    cast(`{"t":"bye","id":"${id}"${left ? ',"x":1' : ''}}`);
    if (!R.peers.size && rooms.get(name) === R) { rooms.delete(name); if (R.key) keep(name, R.key); }
  });
  let tok = BURST, by = BW.main[1], last = Date.now(), over = 0;
  send(me, `{"t":"hello","v":5,"id":"${id}","now":${Date.now()},"peers":[${others().filter(([, v]) => sees(me, v)).map(([k, v]) => `{"id":"${k}","s":${v.s || 'null'}}`).join(',')}]}`);

  const becomeHost = () => {              // a (re)loaded host screen gets the private states and the audience once
    if (me.host) return; me.host = true;
    for (const [k, v] of others()) { if (v.aud && v.s) send(me, `{"t":"p","id":"${k}","s":${v.s}}`); if (v.h) send(me, `{"t":"h","id":"${k}","s":${v.h}}`); }
  };

  ws.on('pong', () => { ws.miss = 0; });
  ws.on('message', (data, bin) => {
    ws.miss = 0;
    const now = Date.now(), B = me.ok ? BW.host : aud ? BW.aud : BW.main, n = data.length;
    tok = Math.min(BURST, tok + (now - last) * RATE / 1000); by = Math.min(B[1], by + (now - last) * B[0] / 1000); last = now;
    if (tok < 1 || by < n) { if (++over > 400) ws.terminate(); return; } tok--; by -= n; if (over && tok > BURST / 2) over = 0;
    if (bin || n > (me.ok ? MAX_MSG : aud ? CAP_AUD : CAP_MAIN)) return;
    if (me.ws !== ws) return;             // replaced by a newer socket of the same device
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== 'object' || deep(m, 0)) return;
    if (m.t === 'ping') return send(me, `{"t":"pong","c":${Number.isFinite(m.c) ? m.c : 0},"s":${now}}`);
    if (m.t === 'host') {
      if (aud || typeof m.k !== 'string' || m.k.length < 8 || m.k.length > 80) return;
      const h = sha(m.k); if (!R.key) R.key = h; me.ok = R.key === h; if (me.ok) keep(name, h);
      send(me, `{"t":"host","ok":${me.ok}}`); if (me.ok) becomeHost(); else me.host = false; return;
    }
    if (m.t === 'bye') { left = true; return ws.close(1000, 'bye'); }
    if (m.t === 'to') {                   // the TV hands a returning phone its place in the round
      const p = me.ok && typeof m.id === 'string' ? R.peers.get(m.id) : null;
      if (p && p !== me) send(p, JSON.stringify({ t: 'd', d: m.d })); return;
    }
    if (m.t !== 'h' && m.t !== 'p') return;
    const str = JSON.stringify(m.s === undefined ? null : m.s);
    if (m.t === 'h') {
      if (aud) return; me.h = str === 'null' ? null : str;
      for (const [k, v] of R.peers) if (k !== id && v.host) send(v, `{"t":"h","id":"${id}","s":${str}}`, 'h' + id);
      return;
    }
    if (m.s && typeof m.s === 'object' && m.s.role === 'host' && !me.ok) return send(me, '{"t":"host","ok":false}');   // no key shown, or someone else's room
    me.s = str; cast(`{"t":"p","id":"${id}","s":${str}}`);
  });
}

// drop dead connections so ghosts leave the room
const beat = setInterval(() => { for (const ws of wss.clients) { if (ws.miss >= 2) { ws.terminate(); continue; } ws.miss = (ws.miss || 0) + 1; try { ws.ping(); } catch {} } }, 4000);

// a deploy or a restart: tell everyone at once so the pages reconnect to the new process quickly
process.on('SIGTERM', () => { clearInterval(beat); for (const ws of wss.clients) try { ws.close(1012, 'restart'); } catch {} server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 4000).unref(); });
// last line of defence: one bad request or socket must never take the running games down with it
process.on('uncaughtException', e => console.error('uncaught', e && e.stack || e));
process.on('unhandledRejection', e => console.error('unhandled', e));

server.listen(PORT, () => console.log(`عقل ضد عقل v5 build ${BUILD} on :${PORT}`));
