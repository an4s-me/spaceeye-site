// Keeps locked print files for a few days. It never sees a picture, a name or a key: files arrive already encrypted by the customer's browser,
// and the key travels only inside the link (after the #), which browsers do not send to servers.
import http from 'node:http'; import crypto from 'node:crypto';
const env = process.env, MAX = +(env.MAX_MB || 20) * 1048576, DAYS = +(env.DAYS || 14), TOTAL = +(env.TOTAL_MB || 600) * 1048576, SITES = (env.SITES || 'https://lawhat-ahlami.onrender.com').split(','), PORT = env.PORT || 4180;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex'), id = (n) => crypto.randomBytes(n).toString('base64url');
async function postgres() {
  const { default: pg } = await import('pg'), db = new pg.Pool({ connectionString: env.DATABASE_URL, max: 4, ssl: /localhost|127\.0\.0\.1/.test(env.DATABASE_URL) ? false : { rejectUnauthorized: true } }); db.on('error', (e) => console.error('db', e.message));
  await db.query('create table if not exists locked_files (id text primary key, body bytea not null, size int not null, del text not null, until timestamptz not null)');
  return { put: (f) => db.query('insert into locked_files values ($1,$2,$3,$4,$5)', [f.id, f.body, f.body.length, f.del, f.until]), get: async (i) => (await db.query('select body, until from locked_files where id=$1 and until>now()', [i])).rows[0], drop: async (i, d) => (await db.query('delete from locked_files where id=$1 and del=$2', [i, d])).rowCount, used: async () => +(await db.query('select coalesce(sum(size),0) s from locked_files where until>now()')).rows[0].s, purge: async () => { if ((await db.query('delete from locked_files where until<=now()')).rowCount) await db.query('vacuum locked_files'); } }; // vacuum: the free plan counts dead rows too
}
function memory() { const m = new Map(); return { put: async (f) => m.set(f.id, f), get: async (i) => { const f = m.get(i); return f && f.until > new Date() ? f : undefined; }, drop: async (i, d) => (m.get(i)?.del === d ? +m.delete(i) : 0), used: async () => [...m.values()].reduce((a, f) => a + f.body.length, 0), purge: async () => { for (const [k, f] of m) if (f.until <= new Date()) m.delete(k); } }; }
if (!env.DATABASE_URL && env.STORE !== 'memory') { console.error('DATABASE_URL is missing'); process.exit(1); }
const store = env.DATABASE_URL ? await postgres() : memory(); await store.purge(); setInterval(() => store.purge().catch((e) => console.error('purge', e.message)), 36e5).unref();
const seen = new Map(); setInterval(() => seen.clear(), 36e5).unref();
/** uploads per address per hour; the address is kept hashed, in memory only */
const often = (q) => { const k = sha(String(q.headers['x-forwarded-for'] || q.socket.remoteAddress).split(',')[0]), n = (seen.get(k) || 0) + 1; seen.set(k, n); return n > +(env.PER_HOUR || 20); };
export const server = http.createServer(async (q, r) => {
  const site = SITES.includes(q.headers.origin) ? q.headers.origin : '', say = (s, o, h = {}) => { const b = Buffer.isBuffer(o) ? o : Buffer.from(JSON.stringify(o)); r.writeHead(s, { 'content-type': Buffer.isBuffer(o) ? 'application/octet-stream' : 'application/json', 'content-length': b.length, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex', vary: 'origin', ...(site ? { 'access-control-allow-origin': site, 'access-control-expose-headers': 'x-until' } : {}), ...h }); r.end(b); };
  try {
    const path = new URL(q.url, 'http://x').pathname, m = /^\/f\/([\w-]{22})$/.exec(path);
    if (path === '/healthz') return say(200, { ok: true });
    if (q.method === 'OPTIONS') return say(204, Buffer.alloc(0), { 'access-control-allow-methods': 'GET,POST,DELETE', 'access-control-allow-headers': 'content-type,x-del', 'access-control-max-age': '86400' });
    if (q.method === 'POST' && path === '/f') {
      if (!site) return say(403, { error: 'origin' }); if (+q.headers['content-length'] > MAX) return say(413, { error: 'big' }); if (often(q)) return say(429, { error: 'often' });
      const parts = []; let n = 0; for await (const c of q) { n += c.length; if (n > MAX) return say(413, { error: 'big' }, { connection: 'close' }); parts.push(c); } if (n < 64) return say(400, { error: 'empty' }); if ((await store.used()) + n > TOTAL) return say(507, { error: 'full' });
      const f = { id: id(16), body: Buffer.concat(parts), until: new Date(Date.now() + DAYS * 864e5) }, del = id(16); f.del = sha(del); await store.put(f); return say(201, { id: f.id, del, until: f.until });
    }
    if (m && q.method === 'GET') { const f = await store.get(m[1]); return f ? say(200, Buffer.from(f.body), { 'x-until': new Date(f.until).toISOString() }) : say(404, { error: 'gone' }); }
    if (m && q.method === 'DELETE') return say((await store.drop(m[1], sha(String(q.headers['x-del'] || '')))) ? 200 : 404, {});
    say(404, { error: 'path' });
  } catch (e) { console.error(q.method, e.message); if (!r.headersSent) say(500, { error: 'server' }); else r.destroy(); }
}).listen(PORT, () => console.log('files on', PORT));
