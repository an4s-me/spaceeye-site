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
  'mint': ('#8FDCC8', .35, 0, 0), 'mint2': ('#5DBCA8', .38, 0, 0), 'pink': ('#FF9FB8', .38, 0, 0), 'pink2': ('#F0708F', .36, 0, 0), 'sky': ('#8CC4F5', .4, 0, 0), 'sky2': ('#5C9FE0', .4, 0, 0), 'milk': ('#FFFDF6', .25, 0, .08), 'rubber': ('#F2B98B', .4, 0, 0), 'cheek': ('#FF9AA5', .7, 0, 0), 'black': ('#162033', .15, 0, 0), 'shine': ('#FFFFFF', .2, 0, .6), 'heart': ('#F0283F', .15, 0, .16), 'heart2': ('#FF6B78', .15, 0, .3),
  # the second box of toys
  'tear': ('#4FBFF5', .06, 0, .34), 'tear2': ('#9FE4FF', .05, 0, .5), 'paper': ('#FFFCF0', .6, 0, .05), 'paper2': ('#EFE6CC', .65, 0, 0), 'ink': ('#2B4B9A', .5, 0, 0), 'mark': ('#E1303F', .45, 0, .05), 'tea': ('#C9500F', .08, 0, .3), 'steam': ('#FFFFFF', .7, 0, .35), 'navy': ('#28508F', .38, 0, 0), 'navy2': ('#1B3868', .42, 0, 0), 'sun': ('#FFC42E', .32, 0, .06), 'sun2': ('#E79A12', .36, 0, 0),
  'grape': ('#B8285E', .06, 0, .3), 'orange2': ('#FF9A2E', .3, 0, .15), 'mintleaf': ('#4FB65C', .45, 0, .05), 'fabric': ('#E03A45', .6, 0, .04), 'fabric2': ('#FFF3DC', .6, 0, .04), 'teal': ('#1F8F8A', .32, 0, 0), 'steel': ('#D5DEE8', .2, .6, 0), 'lip': ('#7A2430', .5, 0, 0)
}
def lin(h): c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]; return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
MATS = {}
def mat(k):
  if k in MATS: return MATS[k]
  h, r, m, g = PAL[k]; M = bpy.data.materials.new(k); M.use_nodes = True; b = M.node_tree.nodes['Principled BSDF']; C = (*lin(h), 1)
  b.inputs['Base Color'].default_value = C; b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
  if g: b.inputs['Emission Color'].default_value = C; b.inputs['Emission Strength'].default_value = g * (1.1 if g > .8 else .6)
  if k in ('red', 'heart', 'mint', 'pink', 'pink2', 'gas', 'pine', 'cream'): b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .12
  if k in ('sun', 'navy', 'mark', 'teal'): b.inputs['Coat Weight'].default_value = .4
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
def sad(M, w=7, big=1):
  """Two brimming eyes, brows that slope, and a mouth that is trying to be brave. Looks along -Y."""
  for s in (-1, 1):
    ball('white', 4.6 * big, M @ T(s * w, 0, 0, s=(1, .45, 1.2)), 10, 7); ball('black', 3 * big, M @ T(s * w, -1.6, -.8, s=(1, .5, 1.15)), 8, 6); ball('shine', 1.1 * big, M @ T(s * w + 1, -3.2, 1), 6, 5)
    box('dark', 7 * big, 1.6, 1.7, M @ T(s * w, -.6, 7.4 * big, 0, s * .42), .6, .7, seg=1); ball('tear2', 2.2 * big, M @ T(s * (w + 1.6), -2, -6.6 * big, s=(1, .6, 1.6)), 7, 6)
  pipe('lip', [(-4 * big, 0, -10 * big), (0, -.8, -7.8 * big), (4 * big, 0, -10 * big)], 1.1 * big, 5, 4, M)
def tears():
  # a bottle full of what the sixth grade wept, with a watering rose for a mouth
  turn('tear', soft([(0, -2), (17, 0), (23, 8), (24, 20), (17, 36), (8, 48), (5, 54)], 3), along(0, 30, 6), 18, cap=False, ang=80); turn('white', [(5.6, 0), (8.4, 1), (8.4, 7), (5.6, 8)], along(0, -22, 6), 14, cap=False); ring('sun', 24.2, 1.8, along(0, 14, 6), 18, 5)
  sad(T(-23.4, 13, 13, 0, 0, -pi / 2) @ T(s=.86), 7); sad(T(23.4, 13, 13, 0, 0, pi / 2) @ T(s=.86), 7)
  turn('navy', soft([(5.4, 0), (5.8, 8), (7, 16), (13, 26)], 2) + [(17, 30), (17, 34), (0, 36)], along(0, -26, 6), 16, cap=False); ring('sun', 17, 1.6, along(0, -57, 6), 16, 5)
  for i in range(9): a = i * 2.399; r = 4.2 * math.sqrt(i); ball('tear2', 1.7, T(r * cos(a), -62.4, 6 + r * sin(a), s=(1, .5, 1)), 6, 5)
  # a pump on top, a handle, and the box of tissues it cannot do without
  turn('steel', [(0, 0), (3, 0), (3, 13), (0, 13)], T(0, 2, 27), 8); box('sun', 9, 21, 6, T(0, -2, 42, .1), 2.4)
  box('navy', 14, 15, 31, T(0, 22, -26, .26), 5, .88); box('navy2', 16, 17, 6, T(0, 26, -41, .26), 2, seg=1); pipe('steel', [(0, 14, -15), (0, 6, -25), (0, -4, -23), (0, -8, -12)], 2, 6, 4)
  box('fabric2', 24, 30, 13, T(0, -6, -20), 2.6); box('teal', 24.8, 30.8, 4.4, T(0, -6, -18), 1.6, seg=1); ball('paper', 8, T(0, -20, -17, .5, 0, 0, (1.1, .9, .7)), 9, 6, lambda x, y, z: (x * (1 + .3 * sin(5 * y)), y, z * (1 + .3 * sin(6 * x)))); drift(T(2, 22, 27), 9, 10, 4.4, 2)
def notes(M, n=3, s=1):
  """Lesson notes, rolled hard and tied with string."""
  P = [(-9.7, 0), (9.7, 0), (0, 16)][:n]
  for i, (x, z) in enumerate(P): turn(['paper', 'paper2', 'paper'][i % 3], [(3, -20), (9.4, -20), (9.4, 20), (3, 20)], M @ T(x * s, 0, z * s, pi / 2, 0, 0, s), 12, ang=60); ring('mark' if i % 2 else 'ink', 9.7, 1.1, M @ T(x * s, (-7 + 5 * i) * s, z * s, pi / 2, 0, 0, s), 12, 4)
def bundle():
  notes(T(0, 0, -4), 3)
  for i, (x, y, z, r) in enumerate([(-15, -6, 14, .5), (14, 8, 16, -.6), (3, -16, 19, .2)]): box('paper', 19, 25, .8, T(x, y, z, .3 * (-1) ** i, r, i), .3, seg=1); [box('ink', 12, 1.2, .5, T(x, y, z, .3 * (-1) ** i, r, i) @ T(0, -6 + 4 * k, .7), .1, seg=1) for k in range(3)]; ball('mark', 3, T(x, y, z, .3 * (-1) ** i, r, i) @ T(5, 8, .8, s=(1, 1, .2)), 8, 5)
def papers():
  # a catapult the size of a satchel; its spoon is a ruler
  for s in (-1, 1): box('wood', 6, 74, 9, T(s * 17, 0, -12), 2, seg=1); box('wood', 6, 7, 44, T(s * 17, -4, 9, -.2), 2, seg=1); box('wood2', 5, 6, 42, T(s * 17, 12, 8, .55), 1.6, seg=1); [(turn('wood2', [(0, -3.5), (11, -3.5), (12, 0), (11, 3.5), (0, 3.5)], at(s * 23, y, -17, SIDE), 12), ring('sun', 11.6, 1.3, at(s * 23, y, -17, SIDE), 14, 4), ball('sun', 3, T(s * 27, y, -17), 7, 5)) for y in (-24, 25)]
  for y in (-32, 32): box('wood2', 34, 6, 7, T(0, y, -12), 1.8, seg=1)
  turn('brass', [(0, -22), (4, -22), (4, 22), (0, 22)], at(0, -7, 29, SIDE), 10); turn('fabric', [(6, -9), (7.4, -8), (7.4, 8), (6, 9)], at(0, -7, 29, SIDE), 12)
  A = T(0, -7, 29, .62); box('sun', 11, 70, 3.4, A @ T(0, 25, 0), 1, seg=1); [box('dark', 5 if i % 2 else 8, 1.1, .8, A @ T(1.5 - (0 if i % 2 else 1.4), -4 + i * 6, 2), .2, seg=1) for i in range(9)]
  turn('navy', soft([(0, 0), (11, 1), (16, 6), (17, 12)], 2) + [(15.4, 12), (10, 4), (0, 3)], A @ T(0, 58, 1), 14, cap=False); notes(A @ T(0, 58, 13), 2, .8)
  pipe('fabric', [(0, 31, -10), (0, 26, 6), (0, 12, 38)], 1.8, 5, 4); box('wood2', 13, 15, 29, T(0, 10, -34, .2), 5, .86); drift(T(0, -32, -7), 13, 6, 4, 2)
def glassful(M=Matrix.Identity(4), s=1, sauce=True):
  """The little waisted glass of every tea house."""
  M = M @ T(s=s); st = len(PARTS)
  if sauce: turn('white', soft([(0, 0), (12, 0), (20, 3), (23, 6)], 2) + [(22, 7.4), (12, 3), (0, 3)], M, 18, cap=False); ring('gold', 22.4, .9, M @ T(0, 0, 6.6), 18, 4)
  turn('tea', soft([(0, 3), (10, 3), (9, 8), (7.4, 15), (8.6, 21), (11.6, 29), (12, 33)], 3) + [(0, 33)], M, 14, ang=80); turn('glass', [(12, 33), (12.8, 34), (13, 41), (12, 41), (11.6, 34)], M, 14, cap=False); ring('gold', 12.7, .8, M @ T(0, 0, 40.4), 14, 4)
  pipe('steel', [(3, 0, 20), (8, 2, 44), (10, 2, 52)], 1.2, 5, 3, M); box('white', 5.6, 5.6, 5.6, M @ T(-4, -3, 35, .3, .3, .4), .8, seg=1)
def cup(): glassful(T(0, 0, -20), 1.05)
def teagun():
  # a samovar that lay down and became a cannon
  turn('brass', soft([(0, -2), (17, 0), (20, 6), (23, 18), (22, 32), (15, 44), (12, 50)], 3), along(0, 30, 0), 20, cap=False, ang=70); turn('gold', [(12, 0), (15, 1), (15, 6), (17, 14), (22, 22), (25, 26), (25, 30), (20, 28), (13, 16), (10, 2)], along(0, -18, 0), 20, cap=False)
  for y, r in ((10, 23.6), (-4, 22.8)): ring('fabric', r, 1.8, along(0, y, 0), 20, 5)
  for s in (-1, 1): pipe('wood', [(s * 20, 20, 4), (s * 32, 14, 9), (s * 32, 0, 9), (s * 21, -7, 4)], 2.8, 7, 5); ball('gold', 3.6, T(s * 21, 20, 4), 8, 6); ball('gold', 3.6, T(s * 21, -7, 4), 8, 6)
  # its teapot keeps warm on top
  turn('white', soft([(0, 0), (9, 0), (15, 6), (15, 13), (9, 20), (0, 22)], 3), T(0, 10, 21), 16, ang=80); ring('fabric', 14.8, 1.1, T(0, 10, 32), 16, 4); ball('fabric', 3.4, T(0, 10, 45), 8, 6); pipe('white', [(0, -3, 28), (0, -11, 33), (0, -15, 41)], [3.4, 2.6, 2], 7, 4); pipe('white', [(0, 23, 37), (0, 33, 36), (0, 30, 26), (0, 23, 26)], 1.9, 6, 4)
  # a tap for a trigger, feet for a grip, and a glass ready in the barrel
  turn('gold', [(0, 0), (4, 0), (4, 9), (0, 9)], T(0, 4, -31), 8); box('gold', 15, 3.4, 3.4, T(0, 4, -33), 1.2, seg=1); box('wood', 14, 15, 30, T(0, 18, -34, .24), 5, .88); box('wood2', 16, 17, 6, T(0, 21.6, -49, .24), 2, seg=1); box('wood', 11, 24, 9, T(0, -16, -21), 4)
  glassful(along(0, -26, 0) @ T(0, 0, -6), .86, False); drift(T(-3, -12, 21), 8, 7, 4, 2)
def alarm():
  # the clock on the morning of the exam: it has not slept either
  AXB = AX; turn('mark', soft([(22, -11), (27.5, -9), (28.4, 0), (27.5, 9), (24, 12)], 3), at(0, 0, 0, AXB), 24, cap=False, ang=70); turn('fabric', [(0, 11), (22, 11), (24, 8)], at(0, 0, 0, Matrix.Rotation(-pi / 2, 4, 'X')), 20); turn('white', [(0, 9), (24, 9), (24.4, 7)], at(0, 0, 0, AXB), 24); ring('gold', 25, 2, at(0, -10.6, 0, AXB), 24, 6)
  for i in range(12): a = i * pi / 6; box('dark', 1.8 if i % 3 else 3, 1, 3 if i % 3 else 5, T(20.4 * sin(a), -10, 20.4 * cos(a), 0, a), .3, seg=1)
  for s in (-1, 1): ball('white', 6.2, T(s * 7.6, -10.6, 4, s=(1, .5, 1.1)), 12, 8); ball('black', 3, T(s * 6.4, -13.6, 3.4, s=(1, .5, 1.1)), 8, 6); ball('shine', 1.1, T(s * 6.4 + 1, -15.2, 5), 6, 5); box('dark', 10, 1.8, 2.4, T(s * 8, -12.2, 12, 0, s * -.42), .8, .7, seg=1); pipe('mark', [(s * 12, -10.6, 1), (s * 13, -11, -3), (s * 11, -11, -3.4)], .5, 4, 3)
  turn('lip', [(0, 0), (6.8, 0), (6.8, 1.6), (0, 1.8)], at(0, -9.4, -9.6, AXB) @ T(s=(1, .66, 1)), 14); box('white', 9, 1.6, 2.2, T(0, -11.4, -7.4), .5, seg=1)
  for s in (-1, 1):
    B = T(s * 17, 0, 27, 0, s * .55); turn('brass', soft([(13.6, 0), (13.4, 4), (9, 10), (0, 12)], 3), B, 16, cap=False, ang=80); ring('gold', 13.4, 1.3, B, 16, 4); ball('gold', 2.8, B @ T(0, 0, 12.4), 7, 5); turn('steel', [(0, -7), (1.8, -7), (1.8, 0), (0, 0)], B, 6); turn('brass', [(0, 0), (4.4, 0), (3, 13), (0, 14)], T(s * 15, 0, -23.6, pi, s * -.5, 0), 9)
  box('steel', 3, 4, 13, T(0, 0, 32), 1, seg=1); turn('mark', [(0, -5), (4.6, -5), (4.6, 5), (0, 5)], at(0, 0, 40, SIDE), 9); drift(T(0, 0, 45.4), 4, 5, 2.4, 1)
def pupilhead(M=Matrix.Identity(4)):
  sad(M @ T(0, -21, 5), 8, 1.15); carrot(M @ along(0, -21, 1) @ T(s=.62), 1)
  # cap with a badge, and the red number nobody wanted
  turn('navy', soft([(21, 0), (22, 6), (18, 14), (9, 18.6), (0, 19)], 3), M @ T(0, 2, 13, -.16), 18, cap=False, ang=80); turn('navy2', [(22, -1), (23, 0), (23, 3), (22, 4)], M @ T(0, 2, 13, -.16), 18, cap=False); box('navy2', 25, 15, 2.4, M @ T(0, -24, 16, .2), 2, .8, seg=1); ball('sun', 3.6, M @ T(0, -21, 23, s=(1, .5, 1)), 8, 6); ball('sun', 2.8, M @ T(0, 0, 33), 7, 5)
def pupil():
  ball('snow', 27, T(0, 0, 0), 18, 12, lambda x, y, z: (x * (1 + .02 * sin(7 * y)), y, z)); pupilhead(T(0, -4.4, 2))
  turn('fabric', [(26.4, -3.4), (28.6, -3), (28.6, 3), (26.4, 3.4)], T(0, 0, -11, 0, .12), 20, cap=False); box('fabric', 9, 3, 17, T(2, -26.4, -20, -.42), 1.6, .66, seg=1); box('paper', 15, 1, 19, T(-13, -23.4, -8, .1, 0, -.5), .3, seg=1); ring('mark', 4.2, 1, T(-13.4, -24.4, -7, .1, 0, -.5) @ AX, 10, 4)
def second():
  # a school bag with a barrel, and the next pupil already looking out of it
  turn('sun', soft([(23, 0), (25, 5), (25, 34), (24, 40)], 2), along(0, 12, 2), 20, cap=False, ang=70); turn('dark', [(0, 0), (24, 0)], along(0, 8, 2), 20, cap=False)
  for y in (2, -9, -20): turn('dark', [(25.1, -2.6), (25.7, -2.4), (25.7, 2.4), (25.1, 2.6)], along(0, y, 2), 20, cap=False)
  ring('navy', 25.4, 3, along(0, -29, 2), 20, 6); box('navy', 52, 26, 54, T(0, 25, 4), 9, .94, seg=3); box('navy2', 42, 8, 26, T(0, 39, -7), 5, .94); box('fabric', 30, 2, 5, T(0, 43.6, -1), 1, seg=1); ball('gold', 2.4, T(0, 44.6, -1), 7, 5); pipe('navy2', [(-9, 27, 30), (-7, 27, 42), (7, 27, 42), (9, 27, 30)], 2.6, 7, 4)
  for i, (x, k, h) in enumerate([(-17, 'sun', 20), (-10, 'mark', 15), (15, 'teal', 17)]): turn(k, [(0, 0), (2.8, 0), (2.8, h), (0, h + 6)], T(x, 25, 28, .1 * (i - 1), .12 * (i - 1)), 6); ball('dark', 1.2, T(x, 25, 28, .1 * (i - 1), .12 * (i - 1)) @ T(0, 0, h + 5.4), 5, 4)
  box('sun', 7, 2.4, 34, T(4, 27, 38, 0, .16), .6, seg=1); box('wood', 13, 15, 30, T(0, 14, -38, .2), 5, .86); box('wood2', 15, 17, 5, T(0, 17, -53, .2), 2, seg=1); drift(T(-6, 26, 31), 15, 10, 5, 3)
  st = len(PARTS); ball('snow', 21, T(0, 0, 0), 14, 10); pupilhead(T(0, 1.6, -2) @ T(s=.86))
  for o in PARTS[st:]: o.data.transform(T(0, -26, 4))
def sharbat():
  # raisin sherbet, ice, a slice of orange: five minutes of summer
  turn('grape', soft([(0, 0), (12, 0), (13, 4), (15, 26), (17.4, 46)], 2) + [(0, 47)], T(0, 0, -30), 18, ang=80); turn('glass', [(17.6, 46), (18.4, 47), (19.4, 58), (18.2, 58), (17, 47)], T(0, 0, -30), 18, cap=False); ring('white', 18.8, 1, T(0, 0, 28), 18, 4); turn('gold', [(13, 0), (14, 1), (14, 4), (13.4, 5)], T(0, 0, -31), 18, cap=False)
  for i, (x, y, a) in enumerate([(-6, -5, .4), (6, 3, -.5), (-3, 7, 1.1)]): box('ice', 9, 9, 9, T(x, y, 18 + i, a, .3, a), 1.6, seg=1)
  O = T(15, -4, 29, pi / 2, 0, -.5); turn('orange', [(0, -2), (12, -2), (12.8, 0), (12, 2), (0, 2)], O, 18); turn('orange2', [(0, -2.6), (10, -2.6), (10, 2.6), (0, 2.6)], O, 18)
  for i in range(6): a = i * pi / 3; [box('cream', 9, 1, .5, O @ T(5 * cos(a), 5 * sin(a), z, 0, 0, a), .1, seg=1) for z in (-2.9, 2.9)]
  pipe('white', [(-5, 2, 6), (-9, 3, 34), (-10, 3, 41), (-19, 3, 49)], 2.2, 7, 4)
  for i in range(4): ring('fabric', 2.5, .8, T(-7 - i * .8, 2.6, 26 + i * 5.2, 0, -.15), 8, 4)
  for s in (-1, 1): ball('mintleaf', 7, T(-1 + s * 5, -9, 28, .3, s * .5, s * .6, (.62, 1, .22)), 8, 6)
  ball('grape', 3.4, T(1, 12, 26), 8, 6); ball('grape', 3, T(6, 11, 25), 8, 6)
def umbrella():
  # a holiday parasol under a night of snow
  n = 8; R = 62
  for i in range(n):
    bm = bmesh.new(); rows = 5; a0, a1 = tau * i / n, tau * (i + 1) / n; g = []
    for j in range(rows + 1):
      t = j / rows; r = R * t; row = []
      for q in range(4): u = q / 3; a = a0 + (a1 - a0) * u; sag = 1 - .07 * sin(pi * u) * t; row.append(bm.verts.new((r * cos(a) * sag, r * sin(a) * sag, 27 * (1 - t ** 2.1) + 2.6 * sin(pi * u) * t)))
      g.append(row)
    for j in range(rows):
      for q in range(3): bm.faces.new((g[j][q], g[j + 1][q], g[j + 1][q + 1], g[j][q + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.01); ex = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces)); [setattr(v, 'co', v.co - Vector((0, 0, 1.6))) for v in ex['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); obj(new(bm), 'fabric' if i % 2 else 'fabric2', 0, 2, 50, T(0, 0, 18))
    a = a0; pipe('gold', [(0, 0, 45), (R * .55 * cos(a), R * .55 * sin(a), 37), (R * cos(a), R * sin(a), 18)], 1.2, 5, 3); ball('gold', 2.4, T(R * cos(a), R * sin(a), 17), 6, 5); ball('fabric', 3.2, T(R * .97 * cos(a + pi / n), R * .97 * sin(a + pi / n), 16), 6, 5)
  turn('gold', [(0, 0), (4, 0), (3, 5), (1.6, 12), (0, 13)], T(0, 0, 44), 8); turn('wood', [(0, 0), (2.6, 0), (2.6, 88), (0, 88)], T(0, 0, -42), 8); pipe('wood2', [(0, 0, -40), (0, 0, -50), (0, -7, -57), (0, -14, -51), (0, -14, -46)], 3.6, 8, 5); ring('gold', 3.6, 1.2, T(0, 0, -38), 10, 4)
  ball('snow', 1, T(0, 0, 0), 20, 8, lambda x, y, z: (x * 41 * (1 + .12 * sin(3 * math.atan2(y, x))), y * 41 * (1 + .12 * sin(3 * math.atan2(y, x))), 45 - 11 * (x * x + y * y) + (z * 7 if z > 0 else z * 3)))
MODELS = {'pistol': pistol, 'bazooka': bazooka, 'nursery': nursery, 'torch': torch, 'tank': tank, 'rocket': lambda: snowball_rocket(), 'baby': lambda: snowbaby(), 'heart': heart,
  'tears': tears, 'papers': papers, 'tea': teagun, 'alarm': alarm, 'second': second, 'sharbat': sharbat, 'umbrella': umbrella, 'bundle': bundle, 'cup': cup, 'pupil': pupil}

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

VIEW = {'pistol': (-52, 16), 'bazooka': (-50, 18), 'nursery': (-40, 14), 'torch': (-52, 16), 'tank': (155, 14), 'rocket': (-48, 14), 'baby': (-24, 10), 'heart': (-14, 6), 'tears': (-50, 16), 'papers': (-46, 20), 'tea': (-50, 16), 'alarm': (-16, 6), 'second': (-42, 14), 'sharbat': (-18, 10), 'umbrella': (-20, 22), 'bundle': (-30, 30), 'cup': (-20, 24), 'pupil': (-20, 6)}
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
