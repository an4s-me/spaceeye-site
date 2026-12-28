"""The snow war's toys, modelled in Blender (bpy 5): /tmp/bvenv/bin/python tools/arms/models.py <out dir> [game|icon] [names...]
game: light meshes with colour and soft shadow worked into the points -> public/town/arms.bin
icon: the same shapes, finer, rendered with Cycles -> one transparent picture each
Blender's X is right, -Y is where the toy points, Z is up. One unit here is one unit of the town."""
import bpy, bmesh, sys, math, struct, random
from math import pi, sin, cos, tau
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
OUT = sys.argv[1]; MODE = sys.argv[2] if len(sys.argv) > 2 else 'game'; ONLY = sys.argv[3:]
HI = MODE == 'icon'; random.seed(4)
def N(lo, hi=None): return (hi or lo * 3) if HI else lo

# colour, rough, metal, glow
PAL = {
  'red': ('#D2303C', .28, 0, 0), 'deepred': ('#9E1F2E', .4, 0, 0), 'cream': ('#FFF1DC', .35, 0, 0), 'white': ('#F7FAFF', .35, 0, 0), 'pine': ('#17655F', .3, 0, 0), 'pine2': ('#2C8C86', .35, 0, 0),
  'brass': ('#E9A93F', .22, .85, 0), 'gold': ('#FFC94D', .2, .8, 0), 'wood': ('#9A5F38', .55, 0, 0), 'wood2': ('#7A4529', .6, 0, 0), 'iron': ('#33465C', .35, .5, 0), 'dark': ('#1B2636', .5, .2, 0),
  'glass': ('#86DDFF', .08, 0, .28), 'ice': ('#C4F0FF', .12, 0, .3), 'snow': ('#F6F9FF', .8, 0, .04), 'orange': ('#FF7A21', .35, 0, .1), 'carrot': ('#FF8A2B', .5, 0, .05), 'carrot2': ('#E56A14', .55, 0, 0), 'leaf': ('#3FA45C', .5, 0, 0),
  'gas': ('#F0642B', .3, .1, 0), 'gas2': ('#C2461B', .35, .1, 0), 'flame': ('#FF9A1F', .4, 0, .9), 'paint': ('#FFC23A', .35, 0, .1), 'hot': ('#FFD95C', .4, 0, 1), 'lens': ('#5FD0FF', .05, 0, .6),
  'mint': ('#8FDCC8', .35, 0, 0), 'mint2': ('#5DBCA8', .38, 0, 0), 'pink': ('#FF9FB8', .38, 0, 0), 'pink2': ('#F0708F', .36, 0, 0), 'sky': ('#8CC4F5', .4, 0, 0), 'sky2': ('#5C9FE0', .4, 0, 0), 'milk': ('#FFFDF6', .25, 0, .08), 'rubber': ('#F2B98B', .4, 0, 0), 'cheek': ('#FF9AA5', .7, 0, 0), 'black': ('#162033', .15, 0, 0), 'shine': ('#FFFFFF', .2, 0, .6), 'heart': ('#F0283F', .15, 0, .16), 'heart2': ('#FF6B78', .15, 0, .3)}
def lin(h): c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]; return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
MATS = {}
def mat(k):
  if k in MATS: return MATS[k]
  h, r, m, g = PAL[k]; M = bpy.data.materials.new(k); M.use_nodes = True; b = M.node_tree.nodes['Principled BSDF']; C = (*lin(h), 1)
  b.inputs['Base Color'].default_value = C; b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
  if g: b.inputs['Emission Color'].default_value = C; b.inputs['Emission Strength'].default_value = g * (1.1 if g > .8 else .6)
  if k in ('red', 'heart', 'mint', 'pink', 'pink2', 'gas', 'pine', 'cream'): b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .12
  if k in ('snow', 'milk'): b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (4, 5, 8)
  MATS[k] = M; return M

PARTS = []
def obj(me, k, bev=0, seg=2, ang=40, M=None, sub=0):
  o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o)
  if isinstance(k, str): me.materials.clear(); me.materials.append(mat(k))
  if M is not None: me.transform(M)
  if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = N(seg, seg + 3); b.limit_method = 'ANGLE'; b.angle_limit = math.radians(30); b.harden_normals = False
  if sub and HI: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
  for p in me.polygons: p.use_smooth = True
  o['ang'] = ang; PARTS.append(o); return o
def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1): S = s if isinstance(s, (tuple, list)) else (s, s, s); return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*S, 1))
def new(bm): me = bpy.data.meshes.new('m'); bm.normal_update(); bm.to_mesh(me); bm.free(); return me
def box(k, w, d, h, M=None, bev=3, taper=1, seg=2):
  bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
  for v in bm.verts: t = taper if v.co.z < 0 else 1; v.co = Vector((v.co.x * w * t, v.co.y * d * t, v.co.z * h))
  return obj(new(bm), k, bev, seg, 35, M)
def ball(k, r, M=None, u=12, v=8, f=None):
  bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=N(u, 48), v_segments=N(v, 32), radius=1)
  for q in bm.verts:
    if f: q.co = Vector(f(q.co.x, q.co.y, q.co.z))
    q.co *= r
  return obj(new(bm), k, 0, 2, 80, M)
def turn(k, prof, M=None, n=16, cap=True, ang=38, twist=0, stripes=None):
  """A shape turned on a lathe about Z. prof: (radius, height) from bottom to top. Runs along -Y when given M=ALONG."""
  n = N(n, 64); bm = bmesh.new(); rings = []
  for j, (r, z) in enumerate(prof): rings.append([bm.verts.new((r * cos(tau * i / n + twist * z), r * sin(tau * i / n + twist * z), z)) for i in range(n)])
  for a, b in zip(rings, rings[1:]):
    for i in range(n):
      q = bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
      if stripes: q.material_index = stripes(i / n)
  if cap:
    if prof[0][0] > .01: bm.faces.new(list(reversed(rings[0]))).material_index = 0
    if prof[-1][0] > .01: bm.faces.new(rings[-1]).material_index = 0
  bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.01); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = new(bm)
  if not isinstance(k, str):
    for q in k: me.materials.append(mat(q))
  return obj(me, k, 0, 2, ang, M)
def soft(prof, n=4):
  """Smooth curve through the corner points of a profile."""
  n = N(n, 10); P = [Vector(p) for p in prof]; out = []
  for i in range(len(P) - 1):
    a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
    for t in range(n): t /= n; q = .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); out.append((max(0, q.x), q.y))
  return out + [tuple(P[-1])]
def pipe(k, pts, r, sides=6, step=5, M=None, closed=False):
  c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = N(max(0, sides // 2 - 2), 8); c.resolution_u = N(step, 14); c.use_fill_caps = True; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = closed
  for q, p in zip(s.bezier_points, pts): q.co = p; q.handle_left_type = q.handle_right_type = 'AUTO'; q.radius = r if not isinstance(r, (list, tuple)) else r[list(pts).index(p)]
  o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return obj(me, k, 0, 2, 60, M)
def ring(k, R, r, M=None, a=16, b=6):
  bm = bmesh.new(); a = N(a, 64); b = N(b, 20); V = [[bm.verts.new(((R + r * cos(tau * j / b)) * cos(tau * i / a), (R + r * cos(tau * j / b)) * sin(tau * i / a), r * sin(tau * j / b))) for j in range(b)] for i in range(a)]
  for i in range(a):
    for j in range(b): bm.faces.new((V[i][j], V[(i + 1) % a][j], V[(i + 1) % a][(j + 1) % b], V[i][(j + 1) % b]))
  return obj(new(bm), k, 0, 2, 80, M)
def drift(M, w, d, h, seed=0, n=10):
  """A little snow lying on top."""
  def f(x, y, z):
    a = math.atan2(y, x); e = 1 + .1 * sin(3 * a + seed) + .06 * sin(5 * a + 2 * seed); return (x * w * e, y * d * e, (z if z > 0 else z * .25) * h * (1 + .12 * sin(4 * x + seed)))
  return ball('snow', 1, M, n, 6, f)
AX = Matrix.Rotation(pi / 2, 4, 'X')   # lathe axis Z -> -Y (forward)
def along(x=0, y=0, z=0): return Matrix.Translation((x, y, z)) @ AX
SIDE = Matrix.Rotation(pi / 2, 4, 'Y') # lathe axis Z -> +X
def at(x, y, z, R=None): return Matrix.Translation((x, y, z)) @ (R or Matrix.Identity(4))
def heartface(k, s, M, d=3):
  pts = [(16 * sin(t) ** 3 / 17, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 17) for t in [tau * i / N(18, 60) for i in range(N(18, 60))]]; bm = bmesh.new(); a = [bm.verts.new((x * s, -d / 2, z * s)) for x, z in pts]; b = [bm.verts.new((x * s, d / 2, z * s)) for x, z in pts]; bm.faces.new(a); bm.faces.new(list(reversed(b)))
  for i in range(len(a)): j = (i + 1) % len(a); bm.faces.new((a[j], a[i], b[i], b[j]))
  bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(new(bm), k, .8, 1, 40, M)

# ---------------------------------------------------------------- the toys
def carrot(M, s=1):
  turn('carrot', [(r * s, z * s) for r, z in [(0, -2), (6.5, -1), (7.6, 3), (6.6, 7), (6.9, 8.4), (5.4, 14), (5.6, 15.4), (3.6, 21), (1.6, 27), (0, 29)]], M, 12, ang=50)
def pistol():
  turn('red', soft([(11, -2), (12.6, 4), (12, 16), (10, 30), (9.4, 38)], 2), along(0, -4, 4), 16)
  for y in (14, 24, 33): ring('cream', 11.6 - (y - 14) * .075, 1.5, along(0, -4 - y, 4), 16, 5)
  turn('orange', [(9.6, 0), (13.6, 2), (14.6, 7), (13.4, 14), (10.2, 15), (8.4, 12), (7.6, 2)], along(0, -42, 4), 16, cap=False); ball('dark', 7.8, T(0, -45, 4, s=(1, .5, 1)), 10, 6)
  box('red', 22, 40, 23, T(0, 12, 4), 6, seg=2); box('cream', 23.6, 25, 8, T(0, 13, 5), 2.4, seg=1); box('deepred', 14, 12, 14, T(0, 32, 5), 4); turn('brass', [(0, 0), (5, 0), (6, 3), (4, 6), (3.4, 10), (5, 12), (0, 14)], at(0, 36, 5, Matrix.Rotation(-pi / 2, 4, 'X')), 10)
  # the glass drum of snow on top
  turn('glass', soft([(0, -1), (9.5, 0), (13.5, 5), (13.5, 17), (9.5, 22), (0, 23)], 2), along(0, 24, 26), 14, ang=70); ball('snow', 9.6, T(0, 13, 23.5, s=(1, 1.12, .84)), 10, 6)
  for y in (25.5, -.6): turn('brass', [(0, -1.4), (8.2, -1.4), (8.8, 0), (8.2, 1.8), (0, 1.8)], along(0, y, 26), 12)
  pipe('brass', [(0, -1, 26), (0, -8, 25), (0, -12, 17)], 2.6, 6, 4); drift(T(0, 12, 37, 0, 0, 0), 9, 10, 4.6, 2)
  # handle, trigger, guard
  box('wood', 15, 17, 34, T(0, 24, -21, .34), 5.5, .88, seg=2); box('wood2', 17, 19, 6, T(0, 29.6, -37, .34), 2.4, seg=1)
  for z in (-14, -21, -28): box('wood2', 16, 14, 2, T(0, 24 - (z + 21) * .34, z, .34), .8, seg=1)
  pipe('brass', [(0, 14, -8), (0, 9, -19), (0, 0, -20), (0, -6, -13), (0, -6, -6)], 2, 6, 4); pipe('gold', [(0, 5, -6), (0, 2, -11), (0, 5, -16)], [2.2, 2, 1.4], 6, 4)
  for s in (-1, 1): turn('gold', [(0, 0), (5.4, 0), (4.6, 1.8), (0, 2)], at(s * 11, 13, 5, Matrix.Rotation(s * pi / 2, 4, 'Y')), 8); turn('brass', [(0, 0), (2.4, 0), (1.8, 1.4), (0, 1.6)], at(s * 11, 27, 8, Matrix.Rotation(s * pi / 2, 4, 'Y')), 6)
  box('gold', 3, 4, 7, T(0, -40, 19), 1.2, .7, seg=1)
def snowball_rocket(y=0, z=0, fins=True):
  ball('snow', 17, T(0, y, z), 14, 10, lambda a, b, c: (a * (1 + .03 * sin(9 * b + 4 * c)), b, c * (1 + .03 * sin(8 * a)))); carrot(along(0, y - 14.5, z), 1.12)
  for s in (-1, 1): ball('black', 2.5, T(s * 6.4, y - 14.6, z + 6.4), 8, 6); box('black', 7, 2, 2, T(s * 6.6, y - 14, z + 11.2, 0, s * -.42), .8, seg=1) # an angry little face
  if fins:
    turn('red', soft([(12.5, 0), (10, 10), (8, 22), (9, 27)], 2), at(0, y + 12, z, Matrix.Rotation(-pi / 2, 4, 'X')), 12); ring('gold', 9, 1.8, along(0, y + 38, z), 12, 5); ball('flame', 7, T(0, y + 40, z, s=(1, .8, 1)), 8, 6)
    for i in range(4): a = i * pi / 2 + pi / 4; M = Matrix.Translation((0, y, z)) @ Matrix.Rotation(a, 4, 'Y'); box('pine', 3, 17, 15, M @ T(0, 30, 14, -.35), 1.4, 1, seg=1)
def bazooka():
  R = 19; rows = N(16, 40); prof = [(R, -66 + 128 * i / rows) for i in range(rows + 1)]
  turn(['white', 'red'], prof, along(), 24, cap=False, ang=80, twist=.058, stripes=lambda t: int((t * 4) % 1 >= .5))
  turn('pine', soft([(19.6, 0), (22, 4), (22.5, 12), (27, 22), (30, 30)], 2) + [(31.5, 32), (31, 35), (28, 35), (24, 26), (18, 14), (17, 2)], along(0, -56, 0), 20, cap=False); ring('gold', 23, 2.6, along(0, -61, 0), 20, 6); ring('gold', 30, 2.4, along(0, -90, 0), 20, 6)
  turn('pine', [(19.6, 0), (22, 3), (22, 10), (20, 14), (29, 34), (30, 37), (27.5, 37), (18, 15), (16, 4)], at(0, 56, 0, Matrix.Rotation(-pi / 2, 4, 'X')), 20, cap=False); ring('gold', 22.3, 2.4, along(0, 62, 0), 20, 6); turn('dark', [(0, 0), (17.6, 0), (17.6, 2), (0, 2)], along(0, 60, 0), 14)
  for y in (-24, 26): turn('brass', [(20, -5), (22, -4), (22, 4), (20, 5)], along(0, y, 0), 20, cap=False)
  # sight
  turn('iron', [(0, -17), (6.4, -17), (7.4, -14), (6.2, -11), (6.2, 9), (8.6, 14), (8.6, 19), (0, 19)], along(-15, -4, 27), 12); turn('lens', [(0, 0), (7, 0), (5, 2.4), (0, 3)], along(-15, -22, 27), 12); ring('gold', 8.4, 1.4, along(-15, -22, 27), 12, 5)
  for y in (-8, 8): box('brass', 5, 5, 12, T(-12, y, 19, 0, -.6), 1.4, seg=1)
  # hands and shoulder
  box('wood', 13, 15, 32, T(0, -14, -33, -.16), 5, .86); box('wood', 13, 16, 34, T(0, 20, -33, .24), 5, .86); box('wood2', 15, 18, 5, T(0, 24, -49, .24), 2, seg=1); box('wood2', 15, 17, 5, T(0, -16.6, -48, -.16), 2, seg=1); pipe('brass', [(0, 14, -19), (0, 5, -29), (0, -3, -29), (0, -8, -20)], 2, 6, 4); pipe('gold', [(0, 9, -18), (0, 6, -24), (0, 9, -29)], 2, 6, 4)
  box('wood2', 26, 32, 10, T(0, 44, -21), 4); box('cream', 28, 24, 6, T(0, 44, -26), 2.8)
  # ribbon and bells, because it is a present after all
  ring('gold', 20.6, 2.2, along(0, 41, 0), 18, 5)
  for s in (-1, 1): pipe('gold', [(0, 41, 21), (s * 8, 41, 31), (s * 15, 41, 27), (s * 9, 41, 21), (0, 41, 21)], 2.6, 6, 4); ball('brass', 5.6, T(s * 6, 41, 17 - 38, s=1), 8, 6) if 0 else None
  for i, (x, y, z) in enumerate([(19, -44, -16), (24, -40, -10)]): ball('gold', 6, T(x, y, z), 10, 8); ring('brass', 6.1, 1, T(x, y, z), 10, 4); box('dark', 1.4, 6, 3, T(x, y, z - 4.6), .4, seg=1)
  drift(T(2, 6, 18.4), 8, 15, 4.4, 1); drift(T(0, 58, 20), 9, 9, 5, 4); drift(T(4, -76, 27), 11, 8, 5, 3); snowball_rocket(-78, 0, False)
def snowbaby(M=Matrix.Identity(4), whole=True):
  """A newborn of snow: bonnet, dummy, nappy, and very pleased with himself."""
  st = len(PARTS)
  ball('snow', 17, T(0, 0, 15, s=(1, .95, .9)), 14, 10)
  if whole: turn('milk', soft([(9, 0), (16.6, 5), (17.8, 12), (17, 17), (16, 18)], 2), T(0, 0, 1.5), 16, cap=False); pipe('gold', [(-5, -17, 13), (0, -18.2, 11.6), (5, -17, 13)], 1.3, 5, 4); ball('gold', 2.2, T(5.4, -17, 13.2), 6, 5)
  for s in (-1, 1) if whole else (): ball('snow', 5.6, T(s * 17, -5, 19, s=(1.1, .9, .85)), 8, 6); ball('snow', 7, T(s * 9.5, -12, 4.6, s=(.95, 1.25, .85)), 8, 6); ball('pink', 2.6, T(s * 9.5, -20.6, 5, s=(1, .4, 1)), 6, 5)
  H = T(0, -2, 39); r = 17.5; BON = T(0, .4, 3.4, -.72)
  ball('snow', r, H @ T(s=(1.06, 1, .95)), 16, 11)
  # bonnet with a frill
  turn('sky', soft([(18.4, 0), (19.8, 5), (18.4, 13), (11, 19.4), (0, 21)], 3), H @ BON, 18, cap=False, ang=80)
  for i in range(N(16, 26)): a = tau * i / N(16, 26); p = Vector((19.4 * cos(a), 19.4 * sin(a), 0)); ball('white', 4.2, H @ BON @ T(*p), 6, 5)
  ball('sky2', 5, H @ BON @ T(0, 0, 21), 8, 6)
  for s in (-1, 1): pipe('sky2', [(0, -14, -17), (s * 7, -17, -14), (s * 10, -15, -18), (0, -14, -17)], 1.9, 5, 3, H)
  for s in (-1, 1):
    ball('black', 3.9, H @ T(s * 7.2, -15.2, 2.4, 0, 0, s * .3, (1, .55, 1.25)), 8, 7); ball('shine', 1.5, H @ T(s * 7.2 + 1.3, -17.4, 4.4), 6, 5); box('dark', 4.6, 1.4, 1.2, H @ T(s * 7.6, -15.6, 9, 0, s * .28, s * .3), .5, .6, seg=1); ball('cheek', 3.6, H @ T(s * 11.4, -13, -3.4, 0, 0, s * .6, (1, .35, .72)), 8, 6)
  turn('pink', [(0, 0), (6.6, 0), (7, 1.4), (5.6, 2.8), (0, 3)], H @ at(0, -16, -4.6, AX), 12); ball('pink2', 3, H @ T(0, -20, -4.6, s=(1, .8, 1)), 8, 6); ring('milk', 4.6, 1.2, H @ at(0, -21.5, -8.2, Matrix.Rotation(.35, 4, 'X') @ AX), 12, 5)
  for o in PARTS[st:]: o.data.transform(M)
def nursery():
  # a pram that became a cannon
  turn('mint', soft([(24, 0), (28, 6), (29, 26), (28, 44)], 2) + [(28, 46)], along(0, 12, 0), 20, cap=False); turn('cream', soft([(29, 0), (32, 5), (33, 12), (38, 22), (40, 27)], 2) + [(41, 30), (38, 32), (33, 27), (28, 14), (26, 0)], along(0, -32, 0), 22, cap=False)
  for i in range(N(18, 30)): a = tau * i / N(18, 30); ball('white', 5.4, T(39.6 * cos(a), -62, 39.6 * sin(a)), 6, 5)
  ring('pink2', 30.4, 2.4, along(0, -34, 0), 20, 6); ring('pink2', 29.4, 2.2, along(0, -6, 0), 20, 6)
  # the folding hood over the back
  for i, k in enumerate(['mint2', 'mint', 'mint2', 'mint']): a = .15 + i * .42; turn(k, [(30.6 - i * .5, -10), (32.4 - i * .5, 0), (30.6 - i * .5, 10)], at(0, 14, 0, Matrix.Rotation(a, 4, 'X') @ T(0, 0, 0, pi / 2)), 18, cap=False)
  ball('mint2', 29, T(0, 16, 0, s=(1, .85, 1)), 12, 8)
  # pram wheels
  for s in (-1, 1):
    M = at(s * 34, 8, -24, SIDE); ring('iron', 17, 3, M, 14, 5); turn('gold', [(0, -4), (4, -4), (5, 0), (4, 4), (0, 4)], M, 10)
    for i in range(6): a = i * pi / 3; box('gold', 1.8, 1.8, 16, M @ Matrix.Rotation(a, 4, 'Z') @ T(9, 0, 0, 0, pi / 2), .5, seg=1)
    heartface('pink2', 9.5, at(s * 28.6, -20, 1, Matrix.Rotation(pi / 2, 4, 'Z')), 3)
  turn('iron', [(0, -33), (2.6, -33), (2.6, 33), (0, 33)], at(0, 8, -24, SIDE), 8)
  # handle, grip
  pipe('wood', [(-17, 34, -2), (-17, 54, 8), (0, 60, 12), (17, 54, 8), (17, 34, -2)], 4, 8, 5); box('wood', 13, 15, 30, T(0, 16, -40, .2), 5, .86); box('wood2', 15, 17, 5, T(0, 19, -55, .2), 2, seg=1); pipe('brass', [(0, 8, -29), (0, 0, -40), (0, -8, -38), (0, -12, -30)], 2, 6, 4)
  # the bottle that feeds it
  B = at(0, 4, 26); turn('milk', soft([(0, 0), (11, 0), (12, 4), (12, 22), (9, 27)], 2), B, 14, ang=60); turn('pink', [(10, 25), (11.4, 26), (11.4, 32), (9, 34), (0, 34)], B, 14); turn('rubber', soft([(8, 33), (6.4, 37), (3.6, 41), (4.2, 45), (0, 48)], 2), B, 10, ang=70)
  for z in (7, 12, 17): box('sky2', 7 if z != 12 else 11, 1.4, 1.6, B @ T(0, -12, z), .4, seg=1)
  # the dummy on its ribbon
  pipe('pink2', [(27, -26, 10), (36, -28, -6), (34, -30, -22)], 1.6, 5, 4); ring('milk', 6, 1.6, T(34, -30, -30, 0, pi / 2 - .3), 12, 5); turn('sky', [(0, 0), (7, 0), (7.6, 1.6), (6, 3.2), (0, 3.4)], at(36, -30, -24, SIDE), 10)
  drift(T(-14, -52, 33), 10, 8, 4.4, 5); snowbaby(at(0, -56, -4) @ T(0, 0, 0, .16, s=1.12) @ T(0, 0, -34), HI)
def torch():
  turn('gas', soft([(12, 0), (14, 4), (14, 26), (12.6, 30)], 2), along(0, 10, 0), 16); turn('iron', soft([(10, 0), (9.4, 8), (9, 26)], 2), along(0, -18, 0), 14, cap=False); turn('brass', [(8.8, 0), (13, 2), (17, 13), (18, 18), (15.6, 18), (11, 8), (7, 3)], along(0, -42, 0), 18, cap=False)
  for y in (-22, -28, -34, -40): ring('brass', 10.8, 1.5, along(0, y, 0), 14, 5)
  ball('hot', 7.4, T(0, -50, 0, s=(1, 1.1, 1)), 10, 7); turn('flame', soft([(9, 0), (11, 6), (8, 14), (3, 22), (0, 27)], 3), along(0, -47, 0), 12, ang=80)
  ring('gold', 14.4, 1.8, along(0, 4, 0), 16, 5); ring('gold', 14.4, 1.8, along(0, -12, 0), 16, 5)
  # gauge and cock
  turn('cream', [(0, 0), (8, 0), (8, 3), (0, 3)], T(0, 0, 15, -.35), 14); ring('brass', 8, 1.6, T(0, -1, 18, -.35), 14, 5); box('red', 1.8, 8, 1.4, T(1, -3, 18.6, -.35, 0, .7), .4, seg=1)
  box('wood', 13, 15, 31, T(0, 14, -26, .28), 5, .86); box('wood2', 15, 17, 5, T(0, 18.4, -41, .28), 2, seg=1); pipe('brass', [(0, 7, -13), (0, 0, -23), (0, -8, -21), (0, -12, -12)], 2, 6, 4); box('wood', 11, 24, 10, T(0, -27, -14), 4)
  pipe('dark', [(0, 21, 0), (0, 32, -2), (8, 44, -12), (18, 58, -10)], 4.2, 7, 5)
  for s in (-1, 1): # little flames painted on, raised
    for i, (y, h) in enumerate([(2, 9), (-4, 12), (-9, 8)]): turn('paint', soft([(3, 0), (3.6, 3), (2, h * .7), (0, h)], 2), at(s * 13.4, y + 2, -4, Matrix.Rotation(s * .12, 4, 'Y')) @ T(s=(.35, 1, 1)), 7, ang=80)
def tank():
  """The gas bottle every Iraqi kitchen knows, worn like a rucksack."""
  turn('gas', soft([(15, 0), (21, 4), (23, 12), (23, 38), (20, 48), (11, 54), (6, 55)], 3), T(0, 0, -28), 18, ang=60); turn('gas2', [(17, 0), (18.6, 1), (18.6, 8), (16.6, 8)], T(0, 0, -35), 16, cap=False); turn('gas2', [(12, 0), (13.4, 1), (13.4, 13), (11.4, 13), (11.4, 1)], T(0, 0, 21), 14, cap=False)
  turn('brass', [(0, 0), (5, 0), (5, 6), (3, 8), (3, 13), (6.4, 14), (6.4, 17), (0, 17)], T(0, 0, 24), 8); turn('cream', [(23.2, 0), (23.8, 1), (23.8, 9), (23.2, 10)], T(0, 0, -10), 18, cap=False)
  for i, h in enumerate([10, 15, 11]): turn('paint', soft([(4.6, 0), (5.4, h * .3), (3, h * .72), (0, h)], 2), T((i - 1) * 7.4, 22, -13 + (0 if i != 1 else -1)) @ T(s=(1, .4, 1)), 8, ang=80)
  drift(T(4, 4, 24), 13, 11, 4.6, 2)
  for s in (-1, 1): box('wood2', 6, 5, 50, T(s * 13, -22, -6), 2, seg=1); box('gold', 8, 6.4, 6, T(s * 13, -23, 4), 1.6, seg=1)
def heart():
  def f(x, y, z): w = .5 + .5 * max(-1, min(1, z)); X = x * (.5 + .62 * w ** .75); return (X * 1.08, y * .56 * (.62 + .5 * w ** .8), z * .92 + .46 * abs(x) ** .85 * w - .12)
  ball('heart', 34, T(), 26, 18, f); ball('heart2', 4.4, T(-17, -16.6, 18, 0, .75, 0, (.6, .35, 1.3)), 8, 6); ball('heart2', 2.2, T(-22, -13, 9, s=(.8, .4, 1)), 6, 5)
  drift(T(-15, 0, 30, 0, -.25), 13.5, 13, 7, 1, 12); drift(T(16, 0, 30.5, 0, .22), 13, 12.5, 6.4, 3, 12)
MODELS = {'pistol': pistol, 'bazooka': bazooka, 'nursery': nursery, 'torch': torch, 'tank': tank, 'rocket': lambda: snowball_rocket(), 'baby': lambda: snowbaby(), 'heart': heart}

def reset():
  PARTS.clear(); [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects)]
def baked():
  """Every part with its modifiers applied, as plain triangles with corner normals."""
  dg = bpy.context.evaluated_depsgraph_get(); tris = []
  for o in PARTS:
    if o is None: continue
    ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev); me.set_sharp_from_angle(angle=math.radians(o['ang'])) if hasattr(me, 'set_sharp_from_angle') else None
    me.calc_loop_triangles(); names = [m.name.split('.')[0] for m in me.materials]; cn = [Vector(c.vector) for c in me.corner_normals]; P = [v.co.copy() for v in me.vertices]
    # rounded edges catch the light a little, hollows lose it: a brush stroke along every bevel
    bend = [0.] * len(P); cnt = [0] * len(P)
    for e in me.edges:
      a, b = e.vertices; d = P[b] - P[a]; L = d.length or 1; na, nb = me.vertices[a].normal, me.vertices[b].normal; bend[a] -= na.dot(d) / L; bend[b] += nb.dot(d) / L; cnt[a] += 1; cnt[b] += 1
    for t in me.loop_triangles: k = names[me.polygons[t.polygon_index].material_index]; tris.append((k, [(P[me.loops[l].vertex_index], cn[l], bend[me.loops[l].vertex_index] / max(1, cnt[me.loops[l].vertex_index])) for l in t.loops]))
  return tris
def pack():
  out = []; report = []
  for name, make in MODELS.items():
    if ONLY and name not in ONLY: continue
    reset(); make(); tris = baked(); pts = [p for _, c in tris for p, _, _ in c]; tree = BVHTree.FromPolygons([tuple(p) for p in pts], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(tris))]); size = max(max(abs(v) for v in p) for p in pts)
    dirs = []; n = 56
    for i in range(n): z = 1 - (i + .5) / n; r = math.sqrt(1 - z * z); dirs.append(Vector((r * cos(i * 2.39996), r * sin(i * 2.39996), z)))
    memo = {}
    def occ(p, nn):
      key = (*[round(v, 1) for v in p], *[round(v, 1) for v in nn])
      if key in memo: return memo[key]
      q = nn.to_track_quat('Z', 'Y'); hit = 0; o = p + nn * .35; far = size * .55
      for d in dirs:
        h = tree.ray_cast(o, q @ d, far)
        if h[0] is not None: hit += (1 - h[3] / far) * d.z
      memo[key] = v = min(1, hit / (n * .5)); return v
    V = {}; P = []; I = []
    for k, c in tris:
      col = PAL[k]; base = [int(col[0][i:i+2], 16) for i in (1, 3, 5)]
      for p, nn, b in c:
        a = occ(p, nn) if col[3] < .8 else 0; e = max(-.3, min(.35, b)) * (.55 if k not in ('snow', 'white', 'milk') else .1); up = nn.z * .05
        # shadows lean blue, as all shade does on this night
        rgb = [max(0, min(255, round(v * (1 + e + up) * (1 - a * s)))) for v, s in zip(base, (.62, .56, .40))]
        key = (*[round(v * 40) for v in p], *[round(v * 30) for v in nn], *[v // 5 for v in rgb], k if col[3] > .3 else 0)
        i = V.get(key)
        if i is None: i = V[key] = len(P); P.append((p, nn, rgb, round(col[3] * 255)))
        I.append(i)
    s = size / 32760; g = [name.encode(), len(P), len(I), s]; buf = bytearray()
    # Blender (x, y, z) -> town (x, z, -y): forward becomes +z
    for p, *_ in P: buf += struct.pack('<3h', round(p.x / s), round(p.z / s), round(-p.y / s))
    if len(buf) % 4: buf += b'\0' * (4 - len(buf) % 4)
    for _, nn, *_ in P: buf += struct.pack('<4b', *[max(-127, min(127, round(v * 127))) for v in (nn.x, nn.z, -nn.y)], 0)
    for *_, rgb, gl in P: buf += struct.pack('<4B', *rgb, gl)
    for i in I: buf += struct.pack('<H', i)
    if len(buf) % 4: buf += b'\0' * (4 - len(buf) % 4)
    out.append((g, bytes(buf))); report.append(f'{name}: {len(I) // 3} triangles, {len(P)} points, {len(buf) / 1024:.0f} KB')
  b = struct.pack('<I', len(out))
  for (nm, a, c, s), d in out: b += struct.pack('<12sIIf', nm.ljust(12, b'\0'), a, c, s)
  for _, d in out: b += d
  open(OUT + '/arms.bin', 'wb').write(b); print('\n'.join(report)); print(f'total {len(b) / 1024:.0f} KB')

VIEW = {'pistol': (-52, 16), 'bazooka': (-50, 18), 'nursery': (-40, 14), 'torch': (-52, 16), 'tank': (155, 14), 'rocket': (-48, 14), 'baby': (-24, 10), 'heart': (-14, 6)}
def render():
  S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = int(__import__('os').environ.get('SAMPLES', 48)); S.cycles.use_denoising = True; S.render.film_transparent = True; px = int(__import__('os').environ.get('PX', 360)); S.render.resolution_x = S.render.resolution_y = px; S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = -.5
  w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .56, .85, 1); bg.inputs[1].default_value = .75
  for name, make in MODELS.items():
    if ONLY and name not in ONLY: continue
    reset(); make()
    for o in PARTS:
      if o is None: continue
      m = o.modifiers.new('e', 'EDGE_SPLIT') if False else None; o.data.set_sharp_from_angle(angle=math.radians(o['ang']))
    bpy.context.view_layer.update(); P = [o.matrix_world @ Vector(c) for o in PARTS if o for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); mid = (lo + hi) / 2
    az, el = [math.radians(v) for v in VIEW[name]]; d = Vector((sin(az) * cos(el), -cos(az) * cos(el), sin(el))); cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); cam.data.type = 'ORTHO'; cam.location = mid + d * 600; cam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); cam.data.clip_end = 3000; S.camera = cam; bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted(); dg = bpy.context.evaluated_depsgraph_get(); Q = [inv @ (o.matrix_world @ v.co) for o in PARTS if o for v in o.evaluated_get(dg).data.vertices]; x0, x1, y0, y1 = min(q.x for q in Q), max(q.x for q in Q), min(q.y for q in Q), max(q.y for q in Q); cam.location = cam.matrix_world @ Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0)); cam.data.ortho_scale = max(x1 - x0, y1 - y0) * 1.05
    R = cam.matrix_world.to_3x3()
    for v, e, sz, c in [((-.5, .75, .75), 5.2, 260, (1, .93, .82)), ((.95, .2, .25), 2.4, 300, (.6, .76, 1)), ((.35, .55, -.9), 6.5, 180, (.75, .87, 1)), ((-.2, -.7, .8), .9, 400, (1, .8, .7))]:
      l = bpy.data.lights.new('l', 'AREA'); l.energy = e * 900000 * .6; l.size = sz; l.color = c; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); V = R @ Vector(v).normalized(); o.location = mid + V * 520; o.rotation_euler = V.to_track_quat('Z', 'Y').to_euler()
    S.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print(name, 'rendered')
bpy.ops.wm.read_factory_settings(use_empty=True)
render() if HI else pack()
