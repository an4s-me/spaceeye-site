// عقل ضد عقل — static page + tiny WebSocket presence relay for multiplayer rooms.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PUB = process.env.PUB_DIR || path.join(__dirname, 'public');
const PORT = process.env.PORT || 10000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon' };
const MAX_PEERS = 40;

// index.html is read once and marked so the page knows a relay is available
const INDEX = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace('<head>', '<head><script>window.__WS=1</script>');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  if (url.pathname === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p === '/index.html') { res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-cache' }); return res.end(INDEX); }
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-cache' }); return res.end(INDEX); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'public, max-age=86400' });
    res.end(buf);
  });
});

// rooms: name -> Map(peerId -> { ws, s })
const rooms = new Map();
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2 * 1024 * 1024 });

wss.on('connection', (ws, req) => {
  const room = new URL(req.url, 'http://local').searchParams.get('room') || '';
  if (!/^[\w-]{3,40}$/.test(room)) return ws.close(1008, 'bad room');
  let peers = rooms.get(room);
  if (!peers) { peers = new Map(); rooms.set(room, peers); }
  if (peers.size >= MAX_PEERS) return ws.close(1013, 'room full');

  const id = 'w' + Math.random().toString(36).slice(2, 10);
  peers.set(id, { ws, s: null });
  ws.isAlive = true;
  ws.send(JSON.stringify({ t: 'hello', v: 2, id, peers: [...peers].filter(([k]) => k !== id).map(([k, v]) => ({ id: k, s: v.s })) }));

  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (data) => {
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m.t === 'ping') { try { ws.send('{"t":"pong"}'); } catch {} return; }
    if (m.t !== 'p') return;
    const me = peers.get(id); if (!me) return;
    me.s = m.s;
    const out = JSON.stringify({ t: 'p', id, s: m.s });
    for (const [k, v] of peers) if (k !== id && v.ws.readyState === 1) v.ws.send(out);
  });
  ws.on('close', () => {
    peers.delete(id);
    const out = JSON.stringify({ t: 'bye', id });
    for (const v of peers.values()) if (v.ws.readyState === 1) v.ws.send(out);
    if (!peers.size) rooms.delete(room);
  });
});

// drop dead connections so ghosts leave the room
setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 15000);

server.listen(PORT, () => console.log('عقل ضد عقل on :' + PORT));
