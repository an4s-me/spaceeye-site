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
const MAX_MSG = 384 * 1024;                 // one message (the TV state is ~10–40 KB, a player with a photo ~6 KB)
const RATE = 45, BURST = 160;               // messages per second per socket, and the short burst allowed

const sha = (s, n = 32) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, n);

/* ---------- page: read once, marked for the relay, fonts served from here, compressed in the background ---------- */
const read = f => { try { return fs.readFileSync(path.join(PUB, f), 'utf8'); } catch { return null; } };
let page = read('index.html') || '<!DOCTYPE html><meta charset="utf-8"><title>عقل ضد عقل</title><p>الصفحة غير متوفرة';
if (fs.existsSync(path.join(PUB, 'fonts', 'all.css'))) {
  page = page.replace(/<link rel="preconnect" href="https:\/\/fonts\.(?:googleapis|gstatic)\.com"[^>]*>\s*/g, '')
    .replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/, '<link rel="stylesheet" href="/fonts/all.css">');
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
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; form-action 'self'"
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
  if (p === '/healthz') return end(req, res, 200, { 'content-type': 'text/plain', 'cache-control': 'no-store' }, 'ok');
  if (p === '/' || p === '/index.html') return sendIndex(req, res);
  if (p.includes('\0') || p[0] !== '/') return notFound(req, res);
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB + path.sep) || path.basename(file)[0] === '.') return notFound(req, res);
  fs.readFile(file, (err, buf) => {
    if (err) return notFound(req, res);
    const ext = path.extname(file).toLowerCase();
    end(req, res, 200, { 'content-type': TYPES[ext] || 'application/octet-stream', 'content-length': buf.length, 'cache-control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=86400' }, buf);
  });
}
const server = http.createServer((req, res) => { try { onRequest(req, res); } catch (e) { console.error('request', e && e.message); try { res.writeHead(500); res.end(); } catch {} } });
server.on('clientError', (e, sock) => { if (sock.writable) sock.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); });

/* ---------- rooms ----------
   room = { peers: Map(id → peer), key, main, aud }
   peer = { ws, s: public state, h: private state (answers: only for the room's host screens), aud, host, ok }
   client → server: ping · host {k} · p {s} public state · h {s} private state
   server → client: hello · pong · host {ok} · p · h · bye
   The first host screen claims the room with its key; after that a socket without the key cannot act as the host, so it can neither
   take over the screens nor receive the players' answers. Audience phones get the host's state only, and only host screens hear them. */
const rooms = new Map();
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG, clientTracking: true });

server.on('upgrade', (req, sock, head) => {
  const refuse = (c, t) => { try { sock.end(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\n\r\n`); } catch {} };
  sock.on('error', () => {});
  let q;
  try { const [p, qs] = String(req.url || '').split('?'); if (p !== '/ws') return refuse(404, 'Not Found'); q = new URLSearchParams(qs || ''); } catch { return refuse(400, 'Bad Request'); }
  // browsers always send Origin: only pages served from this host may open a room
  const o = req.headers.origin;
  if (o) { let h = ''; try { h = new URL(o).host; } catch {} if (!h || ![req.headers.host, req.headers['x-forwarded-host'], process.env.RENDER_EXTERNAL_HOSTNAME].includes(h)) return refuse(403, 'Forbidden'); }
  const room = q.get('room') || '';
  if (!/^[\w-]{3,40}$/.test(room)) return refuse(400, 'Bad Request');
  if (wss.clients.size >= MAX_TOTAL || (!rooms.has(room) && rooms.size >= MAX_ROOMS)) return refuse(503, 'Busy');
  try { wss.handleUpgrade(req, sock, head, ws => join(ws, room, q.get('as') === 'aud')); } catch { refuse(400, 'Bad Request'); }
});

const send = (p, str) => { if (p.ws.readyState === 1) { try { p.ws.send(str); } catch {} } };
// who may see whose public state
const sees = (to, from) => to.host || (!from.aud && (!to.aud || from.host));

function join(ws, name, aud) {
  ws.on('error', () => {});               // a bad frame or an oversized message ends that socket only
  let R = rooms.get(name);
  if (!R) { R = { peers: new Map(), key: null, main: 0, aud: 0 }; rooms.set(name, R); }
  if (aud ? R.aud >= MAX_AUD : R.main >= MAX_MAIN) return ws.close(1013, 'room full');
  const id = 'w' + crypto.randomBytes(6).toString('hex');
  const me = { ws, s: null, h: null, aud, host: false, ok: false };
  R.peers.set(id, me); aud ? R.aud++ : R.main++;
  ws.isAlive = true;
  let tok = BURST, last = Date.now(), over = 0;
  const others = () => [...R.peers].filter(([k]) => k !== id);
  send(me, JSON.stringify({ t: 'hello', v: 4, id, now: Date.now(), peers: others().filter(([, v]) => sees(me, v)).map(([k, v]) => ({ id: k, s: v.s })) }));

  const cast = o => { const out = JSON.stringify(o); for (const [k, v] of R.peers) if (k !== id && sees(v, me)) send(v, out); };
  const becomeHost = () => {              // a (re)loaded host screen gets the private states and the audience once
    if (me.host) return; me.host = true;
    for (const [k, v] of others()) { if (v.aud && v.s) send(me, JSON.stringify({ t: 'p', id: k, s: v.s })); if (v.h) send(me, JSON.stringify({ t: 'h', id: k, s: v.h })); }
  };

  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (data, bin) => {
    const now = Date.now(); tok = Math.min(BURST, tok + (now - last) * RATE / 1000); last = now;
    if (tok < 1) { if (++over > 400) ws.terminate(); return; } tok--; if (over && tok > BURST / 2) over = 0;
    if (bin) return;
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return send(me, JSON.stringify({ t: 'pong', c: m.c, s: Date.now() }));
    if (m.t === 'host') {
      if (aud || typeof m.k !== 'string' || m.k.length < 8 || m.k.length > 80) return;
      const h = sha(m.k); if (!R.key) R.key = h; me.ok = R.key === h;
      send(me, JSON.stringify({ t: 'host', ok: me.ok })); if (me.ok) becomeHost(); return;
    }
    if (m.t === 'h') {
      if (aud) return; me.h = m.s;
      const out = JSON.stringify({ t: 'h', id, s: m.s });
      for (const [k, v] of R.peers) if (k !== id && v.host) send(v, out);
      return;
    }
    if (m.t !== 'p') return;
    const isHost = !!(m.s && typeof m.s === 'object' && m.s.role === 'host');
    if (isHost && (aud || (R.key && !me.ok))) return send(me, JSON.stringify({ t: 'host', ok: false }));   // someone else's room
    me.s = m.s;
    if (isHost) becomeHost(); else if (!me.ok) me.host = false;
    cast({ t: 'p', id, s: m.s });
  });
  ws.on('close', () => {
    if (!R.peers.delete(id)) return; aud ? R.aud-- : R.main--;
    cast({ t: 'bye', id });
    if (!R.peers.size && rooms.get(name) === R) rooms.delete(name);
  });
}

// drop dead connections so ghosts leave the room
const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; try { ws.ping(); } catch {} } }, 15000);

// a deploy or a restart: tell everyone at once so the pages reconnect to the new process quickly
process.on('SIGTERM', () => { clearInterval(beat); for (const ws of wss.clients) try { ws.close(1012, 'restart'); } catch {} server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 4000).unref(); });
// last line of defence: one bad request or socket must never take the running games down with it
process.on('uncaughtException', e => console.error('uncaught', e && e.stack || e));
process.on('unhandledRejection', e => console.error('unhandled', e));

server.listen(PORT, () => console.log('عقل ضد عقل on :' + PORT));
