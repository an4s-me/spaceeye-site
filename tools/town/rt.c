// Light for the snow town, computed once: gcc -O3 -march=native -ffast-math -fopenmp rt.c -o rt -lm ; ./rt in.bin albedo.raw mask.raw out
// Sky with its shade in every corner, a wide moon, and every lamp with real shadows. Ice also mirrors what stands above it.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <float.h>
typedef struct { float x, y, z; } v3; typedef unsigned char u8; typedef unsigned int u32;
static inline v3 V(float x, float y, float z) { v3 r = {x, y, z}; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); } static inline v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); } static inline v3 mul(v3 a, float k) { return V(a.x * k, a.y * k, a.z * k); }
static inline float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static inline v3 cross(v3 a, v3 b) { return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); } static inline v3 norm(v3 a) { return mul(a, 1.f / sqrtf(dot(a, a) + 1e-20f)); }
typedef struct { v3 lo; u32 a; v3 hi; u32 n; } Node; typedef struct { v3 p, e1, e2; u32 id; } Tri;
typedef struct { float x, y, z, r, g, b, i, R; } Light;
static Node *N; static Tri *Q; static u32 nn = 1; static u32 nv, nt, nl; static v3 *P, *No; static u8 *Co; static u32 *I; static Light *L;
static inline float ax(v3 a, int k) { return k == 0 ? a.x : k == 1 ? a.y : a.z; }
static void build(u32 id, u32 a, u32 n) {
  v3 lo = V(1e30, 1e30, 1e30), hi = V(-1e30, -1e30, -1e30), cl = lo, ch = hi;
  for (u32 i = a; i < a + n; i++) { v3 q[3] = {Q[i].p, add(Q[i].p, Q[i].e1), add(Q[i].p, Q[i].e2)}; v3 l = V(1e30, 1e30, 1e30), h = V(-1e30, -1e30, -1e30); for (int k = 0; k < 3; k++) { l = V(fminf(l.x, q[k].x), fminf(l.y, q[k].y), fminf(l.z, q[k].z)); h = V(fmaxf(h.x, q[k].x), fmaxf(h.y, q[k].y), fmaxf(h.z, q[k].z)); } lo = V(fminf(lo.x, l.x), fminf(lo.y, l.y), fminf(lo.z, l.z)); hi = V(fmaxf(hi.x, h.x), fmaxf(hi.y, h.y), fmaxf(hi.z, h.z)); v3 c = mul(add(l, h), .5f); cl = V(fminf(cl.x, c.x), fminf(cl.y, c.y), fminf(cl.z, c.z)); ch = V(fmaxf(ch.x, c.x), fmaxf(ch.y, c.y), fmaxf(ch.z, c.z)); }
  N[id].lo = lo; N[id].hi = hi; v3 d = sub(ch, cl); int k = d.x > d.y ? (d.x > d.z ? 0 : 2) : (d.y > d.z ? 1 : 2); float w = ax(d, k);
  if (n <= 4 || w < 1e-3f) { N[id].a = a; N[id].n = n; return; }
  enum { B = 16 }; float best = 1e30f; int cut = -1; struct { v3 l, h; u32 n; } b[B]; for (int i = 0; i < B; i++) { b[i].l = V(1e30, 1e30, 1e30); b[i].h = V(-1e30, -1e30, -1e30); b[i].n = 0; }
  #define CEN(t) ((ax((t).p, k) * 2 + fminf(0, fminf(ax((t).e1, k), ax((t).e2, k))) + fmaxf(0, fmaxf(ax((t).e1, k), ax((t).e2, k)))) * .5f)
  #define BIN(t) ({ int z = (int)((CEN(t) - ax(cl, k)) / w * B); z < 0 ? 0 : z >= B ? B - 1 : z; })
  for (u32 i = a; i < a + n; i++) { int z = BIN(Q[i]); v3 q[3] = {Q[i].p, add(Q[i].p, Q[i].e1), add(Q[i].p, Q[i].e2)}; b[z].n++; for (int j = 0; j < 3; j++) { b[z].l = V(fminf(b[z].l.x, q[j].x), fminf(b[z].l.y, q[j].y), fminf(b[z].l.z, q[j].z)); b[z].h = V(fmaxf(b[z].h.x, q[j].x), fmaxf(b[z].h.y, q[j].y), fmaxf(b[z].h.z, q[j].z)); } }
  for (int c = 1; c < B; c++) { v3 l[2] = {V(1e30, 1e30, 1e30), V(1e30, 1e30, 1e30)}, h[2] = {V(-1e30, -1e30, -1e30), V(-1e30, -1e30, -1e30)}; u32 m[2] = {0, 0}; for (int z = 0; z < B; z++) { int s = z >= c; if (!b[z].n) continue; m[s] += b[z].n; l[s] = V(fminf(l[s].x, b[z].l.x), fminf(l[s].y, b[z].l.y), fminf(l[s].z, b[z].l.z)); h[s] = V(fmaxf(h[s].x, b[z].h.x), fmaxf(h[s].y, b[z].h.y), fmaxf(h[s].z, b[z].h.z)); } if (!m[0] || !m[1]) continue; float cost = 0; for (int s = 0; s < 2; s++) { v3 e = sub(h[s], l[s]); cost += m[s] * (e.x * e.y + e.y * e.z + e.z * e.x); } if (cost < best) best = cost, cut = c; }
  if (cut < 0) { N[id].a = a; N[id].n = n; return; }
  u32 i = a, j = a + n; while (i < j) { if (BIN(Q[i]) < cut) i++; else { j--; Tri t = Q[i]; Q[i] = Q[j]; Q[j] = t; } }
  u32 c = nn; nn += 2; N[id].a = c; N[id].n = 0; build(c, a, i - a); build(c + 1, i, a + n - i);
}
/* Returns distance, or -1. any: stop at the first thing. back: set when the inside of a surface was hit. */
static float trace(v3 o, v3 d, float tmax, int any, u32 *who, float *bu, float *bv, int *back) {
  v3 inv = V(1.f / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1.f / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1.f / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)); u32 st[64]; int sp = 0; st[sp++] = 0; float best = tmax; int hit = 0;
  while (sp) { Node *n = &N[st[--sp]]; float x0 = (n->lo.x - o.x) * inv.x, x1 = (n->hi.x - o.x) * inv.x, y0 = (n->lo.y - o.y) * inv.y, y1 = (n->hi.y - o.y) * inv.y, z0 = (n->lo.z - o.z) * inv.z, z1 = (n->hi.z - o.z) * inv.z; float a = fmaxf(fmaxf(fminf(x0, x1), fminf(y0, y1)), fmaxf(fminf(z0, z1), 0)), b = fminf(fminf(fmaxf(x0, x1), fmaxf(y0, y1)), fminf(fmaxf(z0, z1), best)); if (a > b) continue;
    if (!n->n) { st[sp++] = n->a; st[sp++] = n->a + 1; continue; }
    for (u32 i = n->a; i < n->a + n->n; i++) { Tri *t = &Q[i]; v3 p = cross(d, t->e2); float det = dot(t->e1, p); if (fabsf(det) < 1e-9f) continue; float f = 1.f / det; v3 s = sub(o, t->p); float u = dot(s, p) * f; if (u < 0 || u > 1) continue; v3 q = cross(s, t->e1); float v = dot(d, q) * f; if (v < 0 || u + v > 1) continue; float T = dot(t->e2, q) * f; if (T > 0.05f && T < best) { best = T; hit = 1; if (back) *back = det < 0; if (who) { *who = t->id; *bu = u; *bv = v; } if (any) return T; } } }
  return hit ? best : -1;
}
static inline float rnd(u32 *s) { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; return (*s >> 8) * (1.f / 16777216.f); }
static v3 MOON; enum { MS = 9 };
static inline v3 around(v3 n, float r1, float r2) { float r = sqrtf(r1), a = 6.2831853f * r2; v3 t = fabsf(n.y) < .9f ? V(0, 1, 0) : V(1, 0, 0), b = norm(cross(t, n)); t = cross(n, b); return norm(add(add(mul(b, r * cosf(a)), mul(t, r * sinf(a))), mul(n, sqrtf(fmaxf(0, 1 - r1))))); }
typedef struct { float sky, moon, w[3]; v3 dir; float bad; } Lit;
static Lit light(v3 p, v3 n, int hs, int ls, u32 *s) {
  Lit o; memset(&o, 0, sizeof o); v3 q = add(p, mul(n, 1.6f)); int bad = 0; float off = rnd(s), of2 = rnd(s);
  for (int i = 0; i < hs; i++) { v3 d = around(n, (i + .5f) / hs, fmodf(i * .6180339f + off, 1)); int back = 0; float t = trace(q, d, 900, 0, 0, 0, 0, &back); if (t > 0 && back && t < 60) { bad++; continue; } if (t > 0) { o.sky += .10f * fminf(1, t / 300); continue; } o.sky += d.y < 0 ? .42f : .62f + .55f * d.y; }
  o.sky /= hs; o.bad = (float)bad / hs; float mv = 0; for (int i = 0; i < MS; i++) { v3 d = norm(add(MOON, mul(around(MOON, (i + .5f) / MS, fmodf(i * .6180339f + of2, 1)), .075f))); float k = dot(n, d); if (k <= 0) continue; if (trace(q, d, 6000, 1, 0, 0, 0, 0) < 0) mv += k; } o.moon = mv / MS;
  for (u32 i = 0; i < nl; i++) { Light *l = &L[i]; v3 d = sub(V(l->x, l->y, l->z), q); float d2 = dot(d, d); if (d2 > l->R * l->R) continue; float D = sqrtf(d2), k = dot(n, d) / (D + .01f); k = (k + .28f) / 1.28f; if (k <= 0) continue; float a = 1 - d2 / (l->R * l->R), f = l->i * a * a / (1 + d2 / 9800.f) * k; if (f < .003f) continue; int v = 0, m = f > .02f ? ls : 1; for (int j = 0; j < m; j++) { v3 e = add(d, V((rnd(s) - .5f) * 18, (rnd(s) - .5f) * 14, (rnd(s) - .5f) * 18)); float E = sqrtf(dot(e, e)); if (trace(q, mul(e, 1 / E), E - 5, 1, 0, 0, 0, 0) < 0) v++; } f *= (float)v / m; o.w[0] += f * l->r; o.w[1] += f * l->g; o.w[2] += f * l->b; o.dir = add(o.dir, mul(d, f / (D + .01f))); }
  return o;
}
static float h3(int x, int y) { u32 h = x * 374761393u + y * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffffff) / 16777215.f; }
static float vn(float x, float y) { int i = floorf(x), j = floorf(y); float f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10); float a = h3(i, j), b = h3(i + 1, j), c = h3(i, j + 1), d = h3(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
static float lin(u8 c) { float x = c / 255.f; return x <= .04045f ? x / 12.92f : powf((x + .055f) / 1.055f, 2.4f); }
static u8 enc(float x) { x = sqrtf(fmaxf(0, x) / 2.f) * 255 + .5f; return x > 255 ? 255 : (u8)x; }
static float *VL; /* sky moon warm per vertex */
static float SKY[3], MOO[3], FAR[3]; /* open sky, moon or low sun, and what still ice sees when nothing stands above it */
int main(int c, char **a) {
  FILE *f = fopen(a[1], "rb"); u32 hd[6]; float gd[17]; if (fread(hd, 4, 6, f) != 6) return 1; nv = hd[0]; nt = hd[1]; nl = hd[2]; int W = hd[3], H = hd[4]; if (fread(gd, 4, 17, f) != 17) return 1; for (int e = 0; e < 3; e++) { SKY[e] = gd[8 + e]; MOO[e] = gd[11 + e]; FAR[e] = gd[14 + e]; } MOON = norm(V(gd[4], gd[5], gd[6])); float tilt = gd[7];
  P = malloc(nv * 12); No = malloc(nv * 12); Co = malloc(nv * 4); I = malloc(nt * 12); u8 *sk = malloc(nt); L = malloc(nl * sizeof(Light)); if (fread(P, 12, nv, f) != nv || fread(No, 12, nv, f) != nv || fread(Co, 4, nv, f) != nv || fread(I, 12, nt, f) != nt || fread(sk, 1, nt, f) != nt || fread(L, sizeof(Light), nl, f) != nl) return 2; fclose(f);
  Q = malloc(nt * sizeof(Tri)); u32 m = 0; for (u32 i = 0; i < nt; i++) { if (sk[i] & 1) continue; v3 p = P[I[i * 3]]; Q[m].p = p; Q[m].e1 = sub(P[I[i * 3 + 1]], p); Q[m].e2 = sub(P[I[i * 3 + 2]], p); Q[m].id = i; m++; } N = malloc(sizeof(Node) * 2 * m + 64); build(0, 0, m); fprintf(stderr, "%u vertices, %u triangles, %u nodes, %u lights\n", nv, m, nn, nl);
  VL = calloc(nv, 12); float *bad = malloc(nv * 4);
  #pragma omp parallel for schedule(dynamic, 512)
  for (u32 i = 0; i < nv; i++) { u32 s = i * 2654435761u + 12345; if (!s) s = 1; for (int k = 0; k < 4; k++) rnd(&s); v3 p = P[i]; if (p.y < 1.5f) p.y = 1.5f; v3 n = norm(No[i]); Lit q = light(p, n, 48, 3, &s); if (q.bad > .35f) { static const float K[4] = {8, 18, 34, 60}; for (int k = 0; k < 4; k++) { Lit z = light(add(p, mul(n, K[k])), n, 24, 2, &s); if (z.bad <= .2f) { q = z; q.sky *= .8f; q.moon *= .8f; break; } } } VL[i * 3] = fmaxf(.10f, q.sky / fmaxf(.15f, 1 - q.bad)); VL[i * 3 + 1] = q.moon; VL[i * 3 + 2] = (q.w[0] + q.w[1] * .6f + q.w[2] * .3f) / 1.38f; bad[i] = q.bad; }
  // corners buried in a neighbour take the light of the points around them
  for (int it = 0; it < 6; it++) { float *su = calloc(nv, 16); for (u32 t = 0; t < nt; t++) for (int e = 0; e < 3; e++) { u32 x = I[t * 3 + e], y = I[t * 3 + (e + 1) % 3]; for (int k = 0; k < 2; k++) { if (bad[x] > .35f && bad[y] <= .35f) { for (int j = 0; j < 3; j++) su[x * 4 + j] += VL[y * 3 + j]; su[x * 4 + 3]++; } u32 z = x; x = y; y = z; } } for (u32 i = 0; i < nv; i++) if (su[i * 4 + 3] > 0) { for (int j = 0; j < 3; j++) VL[i * 3 + j] = su[i * 4 + j] / su[i * 4 + 3] * (j ? 1 : .8f); bad[i] = 0; } free(su); }
  u8 *vo = malloc(nv * 3); for (u32 i = 0; i < nv * 3; i++) vo[i] = enc(VL[i]); char nm[400]; sprintf(nm, "%s.light", a[4]); f = fopen(nm, "wb"); fwrite(vo, 3, nv, f); fclose(f); fprintf(stderr, "walls lit\n");
  // the ground
  u8 *al = malloc((size_t)W * H * 4), *mk = malloc((size_t)W * H * 4); f = fopen(a[2], "rb"); if (fread(al, 4, (size_t)W * H, f) != (size_t)W * H) return 3; fclose(f); f = fopen(a[3], "rb"); if (fread(mk, 4, (size_t)W * H, f) != (size_t)W * H) return 3; fclose(f);
  float x0 = gd[0], z0 = gd[1], sx = gd[2] / W, sz = gd[3] / H; int w = W / 2, h = H / 2; Lit *G = malloc(sizeof(Lit) * w * h);
  #pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { u32 s = (j * w + i) * 2654435761u + 99; if (!s) s = 1; for (int k = 0; k < 4; k++) rnd(&s); G[j * w + i] = light(V(x0 + (i * 2 + 1) * sx, .6f, z0 + (j * 2 + 1) * sz), V(0, 1, 0), 24, 2, &s); }
  fprintf(stderr, "ground lit\n");
  // the ground under a house is never seen, but it must not leak a black edge or show when the house steps aside
  { u8 *bd = malloc(w * h); for (int i = 0; i < w * h; i++) { bd[i] = G[i].bad > .2f || G[i].sky < .055f || !mk[((size_t)(i / w) * 2 * W + (i % w) * 2) * 4 + 3]; G[i].bad = 0; } Lit *G0 = malloc(sizeof(Lit) * w * h); memcpy(G0, G, sizeof(Lit) * w * h);
    #pragma omp parallel for schedule(dynamic, 8)
    for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { if (!bd[j * w + i]) continue; Lit o; memset(&o, 0, sizeof o); float t = 0; for (int k = 0; k < 16; k++) { float a = k * .3926991f, cx = cosf(a), cy = sinf(a); for (int r = 1; r < 260; r += 1 + r / 24) { int u = i + cx * r, v = j + cy * r; if (u < 0 || v < 0 || u >= w || v >= h) break; if (bd[v * w + u]) continue; Lit *q = &G0[v * w + u]; float W1 = 1.f / (r * r); t += W1; o.sky += q->sky * W1; o.moon += q->moon * W1; for (int e = 0; e < 3; e++) o.w[e] += q->w[e] * W1; o.dir = add(o.dir, mul(q->dir, W1)); break; } } if (t > 0) { o.sky *= .75f / t; o.moon /= t; for (int e = 0; e < 3; e++) o.w[e] /= t; o.dir = mul(o.dir, 1 / t); o.bad = 1; G[j * w + i] = o; } else G[j * w + i].bad = 1; } free(bd); free(G0); }
  // take the grain out of the soft parts
  Lit *G2 = malloc(sizeof(Lit) * w * h);
  #pragma omp parallel for
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { Lit o; memset(&o, 0, sizeof o); float t = 0, tm = 0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { int u = i + x, v = j + y; if (u < 0 || v < 0 || u >= w || v >= h) continue; Lit *q = &G[v * w + u]; float k = expf(-(x * x + y * y) * .28f); t += k; o.sky += q->sky * k; o.bad += q->bad * k; for (int e = 0; e < 3; e++) o.w[e] += q->w[e] * k; o.dir = add(o.dir, mul(q->dir, k)); float km = expf(-(x * x + y * y) * .7f); tm += km; o.moon += q->moon * km; } o.sky /= t; o.bad /= t; o.moon /= tm; for (int e = 0; e < 3; e++) o.w[e] /= t; o.dir = mul(o.dir, 1 / t); G2[j * w + i] = o; }
  float *Ht = malloc(sizeof(float) * W * H);
  #pragma omp parallel for
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { float x = x0 + (i + .5f) * sx, z = z0 + (j + .5f) * sz; size_t o = ((size_t)j * W + i) * 4; float soft = mk[o + 2] / 255.f, wx = x + 60 * vn(x * .004f, z * .004f), wz = z * 1.7f; Ht[j * W + i] = (1 - soft) * (34 * vn(wx * .0052f, wz * .0052f) + 13 * vn(wx * .017f + 9, wz * .017f) + 3.6f * vn(wx * .06f, wz * .06f + 4)) + 1.15f * vn(x * .21f, z * .21f) + (mk[o] - 128) * .16f; }
  u8 *oc = malloc((size_t)W * H * 3), *ow = malloc((size_t)W * H * 3); v3 mdir = MOON;
  #pragma omp parallel for schedule(dynamic, 8)
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) {
    size_t o = (size_t)j * W + i; float fx = (i - .5f) * .5f, fy = (j - .5f) * .5f; int u = floorf(fx), v = floorf(fy); fx -= u; fy -= v; Lit q; memset(&q, 0, sizeof q); for (int k = 0; k < 4; k++) { int uu = u + (k & 1), vv = v + (k >> 1); uu = uu < 0 ? 0 : uu >= w ? w - 1 : uu; vv = vv < 0 ? 0 : vv >= h ? h - 1 : vv; float t = ((k & 1) ? fx : 1 - fx) * ((k >> 1) ? fy : 1 - fy); Lit *g = &G2[vv * w + uu]; q.sky += g->sky * t; q.bad += g->bad * t; q.moon += g->moon * t; for (int e = 0; e < 3; e++) q.w[e] += g->w[e] * t; q.dir = add(q.dir, mul(g->dir, t)); }
    int l = i ? i - 1 : 0, r = i < W - 1 ? i + 1 : i, t = j ? j - 1 : 0, b = j < H - 1 ? j + 1 : j; float ice = mk[o * 4 + 1] / 255.f * (1 - q.bad), was = mk[o * 4 + 1] / 255.f * q.bad, gx = (Ht[j * W + r] - Ht[j * W + l]) / ((r - l) * sx), gz = (Ht[b * W + i] - Ht[t * W + i]) / ((b - t) * sz); v3 n = norm(V(-gx * (1 - ice * .93f), 1, -gz * (1 - ice * .93f)));
    float ml = fmaxf(0, dot(n, mdir)) / mdir.y, sv = q.sky * (.8f + .2f * n.y) + .06f * n.z, wl = fmaxf(.25f, 1 + 1.25f * (n.x * q.dir.x + n.z * q.dir.z) / (sqrtf(dot(q.dir, q.dir)) + .02f)); float A[3] = {lin(al[o * 4]), lin(al[o * 4 + 1]), lin(al[o * 4 + 2])}, C[3], X[3]; for (int e = 0; e < 3; e++) A[e] += (.82f - A[e]) * was;
    for (int e = 0; e < 3; e++) { C[e] = A[e] * (SKY[e] * sv * 1.25f + MOO[e] * q.moon * powf(ml, 1.35f)); X[e] = A[e] * q.w[e] * wl; }
    if (ice > .02f) { u32 s = o * 747796405u + 7; if (!s) s = 1; for (int k = 0; k < 4; k++) rnd(&s); float x = x0 + (i + .5f) * sx, z = z0 + (j + .5f) * sz, rc[3] = {0, 0, 0}, rw[3] = {0, 0, 0}; enum { RS = 7 }; float wob = .018f * (vn(x * .03f, z * .05f) - .5f);
      for (int k = 0; k < RS; k++) { v3 m = norm(V(wob + (rnd(&s) - .5f) * .035f, 1, (rnd(&s) - .5f) * .10f)), d0 = V(0, -cosf(tilt), -sinf(tilt)), d = sub(d0, mul(m, 2 * dot(d0, m))); u32 id; float bu, bv; float T = trace(V(x, .5f, z), d, 5000, 0, &id, &bu, &bv, 0); if (T < 0) { for (int e = 0; e < 3; e++) rc[e] += FAR[e]; } else { float q0 = 1 - bu - bv; u32 *ix = &I[id * 3]; float L3[3] = {0, 0, 0}, cc[3] = {0, 0, 0}, em = 0; for (int e = 0; e < 3; e++) { L3[e] = VL[ix[0] * 3 + e] * q0 + VL[ix[1] * 3 + e] * bu + VL[ix[2] * 3 + e] * bv; cc[e] = lin(Co[ix[0] * 4 + e]) * q0 + lin(Co[ix[1] * 4 + e]) * bu + lin(Co[ix[2] * 4 + e]) * bv; } em = sk[id] & 2 ? 1 : 0; for (int e = 0; e < 3; e++) { rc[e] += cc[e] * (SKY[e] * L3[0] + MOO[e] * L3[1]) * (em ? .2f : 1); rw[e] += cc[e] * L3[2] * (float[]){1, .52f, .2f}[e] + em * (float[]){1.5f, .8f, .28f}[e]; } }
        // lamps leave long streaks
        for (u32 g = 0; g < nl; g++) { Light *li = &L[g]; float dx = li->x - x; if (fabsf(dx) > 60 || li->i < .7f) continue; v3 e = sub(V(li->x, li->y, li->z), V(x, .5f, z)); float D = sqrtf(dot(e, e)); if (D > 900) continue; float cs = dot(e, d) / D; if (cs < .985f) continue; float S = powf((cs - .985f) / .015f, 2) * .5f * li->i; rw[0] += S * li->r; rw[1] += S * li->g; rw[2] += S * li->b; } }
      float fr = .62f; for (int e = 0; e < 3; e++) { C[e] = C[e] * (1 - ice * .35f) + ice * fr * rc[e] / RS; X[e] = X[e] * (1 - ice * .5f) + ice * fr * rw[e] / RS; } }
    for (int e = 0; e < 3; e++) { oc[o * 3 + e] = enc(C[e]); ow[o * 3 + e] = enc(X[e]); }
  }
  { // red: height of the drifts (0..20 units, nothing near a wall or on a path), green: roughness, blue: does the moon reach here
    int w3 = W / 3, h3_ = H / 3; float *hm = malloc(sizeof(float) * w3 * h3_), *tmp = malloc(sizeof(float) * w3 * h3_); u8 *su = malloc((size_t)w3 * h3_ * 3);
    #pragma omp parallel for
    for (int j = 0; j < h3_; j++) for (int i = 0; i < w3; i++) { int u = i * 3 + 1, v = j * 3 + 1; float x = x0 + (u + .5f) * sx, z = z0 + (v + .5f) * sz; size_t o = ((size_t)v * W + u) * 4; int gu = u / 2 < w ? u / 2 : w - 1, gv = v / 2 < h ? v / 2 : h - 1; Lit *g = &G2[gv * w + gu]; float soft = mk[o + 2] / 255.f, open = fminf(1, fmaxf(0, (g->sky - .74f) / .19f)) * (1 - fminf(1, g->bad * 3)); open = open * open * (3 - 2 * open); float wx = x + 60 * vn(x * .004f, z * .004f), wz = z * 1.7f, t = 34 * vn(wx * .0052f, wz * .0052f) + 13 * vn(wx * .017f + 9, wz * .017f); hm[j * w3 + i] = (1 - soft) * open * fmaxf(0, t - 9) * .46f;
      float ice = mk[o + 1] / 255.f * (1 - g->bad), r = .96f - .24f * soft - .06f * vn(x * .05f, z * .05f), mx = fmaxf(al[o], fmaxf(al[o + 1], al[o + 2])), mn = fminf(al[o], fminf(al[o + 1], al[o + 2])), brick = fminf(1, (mx - mn) / 70.f) * (1 - ice); r += (.46f - r) * brick; r += (.07f + .16f * vn(x * .021f, z * .06f) * vn(x * .09f, z * .2f) - r) * ice; su[(j * w3 + i) * 3 + 1] = (u8)(fminf(1, fmaxf(0, r)) * 255); su[(j * w3 + i) * 3 + 2] = (u8)(fminf(1, g->moon / MOON.y) * 255); }
    for (int pass = 0; pass < 3; pass++) { for (int j = 0; j < h3_; j++) for (int i = 0; i < w3; i++) { float s = 0; int n = 0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { int u = i + x, v = j + y; if (u < 0 || v < 0 || u >= w3 || v >= h3_) continue; s += hm[v * w3 + u]; n++; } tmp[j * w3 + i] = s / n; } float *t = hm; hm = tmp; tmp = t; }
    for (int i = 0; i < w3 * h3_; i++) su[i * 3] = (u8)(fminf(1, hm[i] / 20.f) * 255 + .5f); sprintf(nm, "%s.surf", a[4]); f = fopen(nm, "wb"); fwrite(su, 3, (size_t)w3 * h3_, f); fclose(f); }
  sprintf(nm, "%s.cool", a[4]); f = fopen(nm, "wb"); fwrite(oc, 3, (size_t)W * H, f); fclose(f); sprintf(nm, "%s.warm", a[4]); f = fopen(nm, "wb"); fwrite(ow, 3, (size_t)W * H, f); fclose(f); return 0;
}
