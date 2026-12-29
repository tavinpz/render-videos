"""Teste em movimento da mae realista (MPFB/MakeHuman + Cycles). Tudo com esqueleto, para animar.
uso: python3 build3.py poses <w> <h> <amostras> <pasta> <q1,q2,...>   |   python3 build3.py anim <w> <h> <amostras> <pasta> <ini> <fim>
"""
import sys, os, math; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT)
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
import build as B
from build import HumanService, TargetService, MH, MPFB

MODE, W, H, SPP, OUTDIR = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
os.makedirs(OUTDIR, exist_ok=True)
FPS = 24
sc = B.setup_render(W, H, SPP); col = sc.collection; vl = bpy.context.view_layer
sc.render.fps = FPS; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.04; sc.render.use_persistent_data = True
exec(open(ROOT + '/pecas.py').read())

# ---------- humano ----------
bm = B.make_human(); HT = bm.dimensions.z
rig = HumanService.add_builtin_rig(bm, 'default', import_weights=True); PB = rig.pose.bones
HumanService.set_character_skin(None, bm, skin_type='LAYERED')
eyes = HumanService.add_mhclo_asset(f'{MH}/eyes/high-poly/high-poly.mhclo', bm, asset_type='Eyes', subdiv_levels=0, material_type='PROCEDURAL_EYES')
for md in list(bm.modifiers):
    if md.type == 'MASK': bm.modifiers.remove(md)
EXP = MPFB + '/data/targets/expression/units/caucasian/'
EXPR = {'eyebrows-left-down': 1.0, 'eyebrows-right-down': 1.0, 'mouth-open': 0.9, 'mouth-retraction': 0.6, 'mouth-upward-retraction': 0.5, 'nose-left-elevation': 0.6, 'nose-right-elevation': 0.6, 'eye-left-opened-up': 1.0, 'eye-right-opened-up': 1.0, 'mouth-depression': 0.25, 'mouth-compression': 0.0, 'eye-left-closure': 0.0, 'eye-right-closure': 0.0}
for n, w in EXPR.items(): TargetService.load_target(bm, EXP + n + '.target.gz', weight=w, name='x-' + n)
vl.update()
gname = {g.index: g.name for g in bm.vertex_groups}; GR = {}
for v in bm.data.vertices:
    for g in v.groups: GR.setdefault(gname[g.group], set()).add(v.index)
ev = bm.evaluated_get(bpy.context.evaluated_depsgraph_get()); REST = [v.co.copy() for v in ev.data.vertices]
cen = lambda name: sum((REST[i] for i in GR[name]), Vector()) / len(GR[name])
eyeL, eyeR, shL = cen('helper-l-eye'), cen('helper-r-eye'), cen('joint-l-shoulder'); ez, ey = eyeL.z, eyeL.y; SX = abs(shL.x); shR = Vector((-shL.x, shL.y, shL.z))

# ---------- pecas em repouso (lenco, coque, sobrancelha, brincos): seguem o osso da cabeca ----------
act(bm); bpy.ops.object.duplicate(); restob = vl.objects.active; act(restob); bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
for md in list(restob.modifiers): restob.modifiers.remove(md)
restob.parent = None; restob.hide_render = True


def spart(name, keep, mat, offset=0.0, solid=0.0, sub=0, cut=None):
    ob = restob.copy(); ob.data = restob.data.copy(); ob.hide_render = False; ob.name = name; col.objects.link(ob)
    b = bmesh.new(); b.from_mesh(ob.data); b.faces.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[f for f in b.faces if not keep([v.index for v in f.verts])], context='FACES')
    if cut: bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=cut[0], plane_no=cut[1], clear_inner=True)
    b.normal_update()
    for v in b.verts: v.co += v.normal * offset
    b.to_mesh(ob.data); b.free(); ob.data.materials.clear(); ob.data.materials.append(mat)
    if solid: m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = solid; m.offset = 1
    if sub: m = ob.modifiers.new('ss', 'SUBSURF'); m.levels = sub; m.render_levels = sub
    for p in ob.data.polygons: p.use_smooth = True
    return ob


def bone_parent(ob, bone):
    vl.update(); mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = bone; vl.update(); ob.matrix_world = mw; vl.update()


TEAL = dots_mat('vestido', (0.03, 0.32, 0.3), [(1.0, 0.62, 0.12), (0.85, 0.2, 0.2), (1, 0.9, 0.75)], 70, 0.28)
RED = dots_mat('avental', (0.5, 0.03, 0.04), [(1, 0.93, 0.85), (1, 0.93, 0.85)], 55, 0.22)
YEL = dots_mat('lenco', (0.85, 0.5, 0.06), [(0.75, 0.2, 0.1), (1, 0.85, 0.5)], 95, 0.2)
scalp = lambda i: i in GR['body'] and REST[i].z > ez - 0.075 and (REST[i].z > ez + 0.02 or REST[i].y > ey + 0.05)
scarf = spart('lenco', lambda idx: all(scalp(i) for i in idx), YEL, 0.005, 0.004, 1, cut=((0, ey - 0.02, ez + 0.047), (0, 0.447, 0.894)))
top = max(REST[i].z for i in GR['body'])
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.058, location=(0, ey + 0.2, top - 0.005), segments=32, ring_count=16); bun = vl.objects.active; bun.data.materials.append(YEL); bun.scale = (1, 1, 0.85)
for p_ in bun.data.polygons: p_.use_smooth = True
bvh = BVHTree.FromPolygons([v.co.copy() for v in restob.data.vertices], [tuple(p.vertices) for p in restob.data.polygons if all(i in GR['body'] for i in p.vertices)])
bv, bf = [], []
for e in (eyeL, eyeR):
    sg = 1 if e.x > 0 else -1; base = len(bv); N = 28
    for k in range(N):
        t = k / (N - 1); u = -0.017 + t * 0.05; zc = e.z + 0.0175 + 0.0075 * math.sin(t * math.pi * 0.75) - 0.005 * max(0, t - 0.7) / 0.3; wd = 0.0042 * (1 - 0.75 * t) * min(1, t * 8 + 0.35)
        for dz in (wd, -wd):
            loc, nor, _i, _d = bvh.ray_cast(Vector((e.x + sg * u, ey - 0.25, zc + dz)), Vector((0, 1, 0)))
            bv.append(loc + nor * 0.0007 if loc is not None else Vector((e.x + sg * u, e.y - 0.02, zc + dz)))
    for k in range(N - 1): a = base + 2 * k; bf.append((a, a + 1, a + 3, a + 2))
bme = bpy.data.meshes.new('sobr'); bme.from_pydata(bv, [], bf); brow = bpy.data.objects.new('sobrancelha', bme); col.objects.link(brow); bme.materials.append(pmat('sobr', (0.035, 0.022, 0.015), 0.85))
for p_ in bme.polygons: p_.use_smooth = True
brow.modifiers.new('ss', 'SUBSURF').levels = 1
gold = pmat('ouro', (0.9, 0.62, 0.18), 0.22, Metallic=1.0); ears = []
for sg in (1, -1):
    c = [i for i in GR['body'] if ez - 0.08 < REST[i].z < ez - 0.03 and ey + 0.07 < REST[i].y < ey + 0.15]; lobe = REST[max(c, key=lambda i: REST[i].x * sg - REST[i].z * 0.3)]
    bpy.ops.mesh.primitive_torus_add(major_radius=0.017, minor_radius=0.0022, major_segments=40, minor_segments=10); er = vl.objects.active; er.data.materials.append(gold)
    for p_ in er.data.polygons: p_.use_smooth = True
    er.matrix_world = Matrix.Translation((lobe.x + sg * 0.004, lobe.y, lobe.z - 0.017)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Rotation(math.radians(sg * 25), 4, 'Y'); ears.append(er)
for o in [scarf, bun, brow] + ears: bone_parent(o, 'head')


# ---------- pecas com esqueleto (corpo, dentes, lingua, roupa) ----------
def rpart(name, keep, mat=None, offset=0.0, solid=0.0, sub=0, keepmat=False):
    ob = bm.copy(); ob.data = bm.data.copy(); ob.name = name; col.objects.link(ob)
    for md in list(ob.modifiers):
        if md.type != 'ARMATURE': ob.modifiers.remove(md)
    b = bmesh.new(); b.from_mesh(ob.data); b.faces.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[f for f in b.faces if not keep([v.index for v in f.verts])], context='FACES')
    bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS')
    b.to_mesh(ob.data); b.free()
    if not keepmat: ob.data.materials.clear(); ob.data.materials.append(mat)
    if offset: m = ob.modifiers.new('d', 'DISPLACE'); m.direction = 'NORMAL'; m.strength = offset; m.mid_level = 0.0
    if solid: m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = solid; m.offset = 1
    if sub: m = ob.modifiers.new('ss', 'SUBSURF'); m.levels = sub; m.render_levels = sub
    for p in ob.data.polygons: p.use_smooth = True
    return ob


inall = lambda g: (lambda idx: all(i in GR[g] for i in idx))
torso = lambda i: REST[i].z < 0.775 * HT and abs(REST[i].x) < SX + 0.02
sleeve = lambda i: abs(REST[i].x) < SX or min((REST[i] - shL).length, (REST[i] - shR).length) < 0.15
front = lambda i: REST[i].y < 0.0
body = rpart('corpo', lambda idx: all(i in GR['body'] for i in idx) and not all(torso(i) for i in idx), keepmat=True)
teeth = rpart('dentes', lambda idx: all(i in GR['helper-upper-teeth'] or i in GR['helper-lower-teeth'] for i in idx), pmat('dente', (0.86, 0.83, 0.74), 0.25))
tongue = rpart('lingua', inall('helper-tongue'), pmat('lingua', (0.62, 0.22, 0.24), 0.4))
blouse = rpart('blusa', lambda idx: all(i in GR['helper-tights'] and REST[i].z > 0.5 * HT and sleeve(i) for i in idx), TEAL, 0.003, 0.003, 1)
skirt = rpart('saia', inall('helper-skirt'), TEAL, 0.004, 0.003, 1)
bib = rpart('peitilho', lambda idx: all(i in GR['helper-tights'] and front(i) and abs(REST[i].x) < 0.125 and 0.56 * HT < REST[i].z < 0.8 * HT for i in idx), RED, 0.013, 0.002, 1)
apr = rpart('avental', lambda idx: all(i in GR['helper-skirt'] and front(i) and abs(REST[i].x) < 0.2 for i in idx), RED, 0.011, 0.002, 1)
bm.hide_render = True
FACE = [body, teeth, tongue]
for n in body.data.materials[0].node_tree.nodes:
    if n.name == 'colorgroup':
        n.inputs['SkinColor'].default_value = (0.62, 0.37, 0.25, 1); n.inputs['SkinOverride'].default_value = 1.0; n.inputs['LipsColor'].default_value = (0.42, 0.05, 0.07, 1)
    if n.type == 'GROUP' and 'Roughness' in n.inputs: n.inputs['Roughness'].default_value = 0.48
for n in eyes.data.materials[0].node_tree.nodes:
    if n.type == 'GROUP': n.inputs['IrisMajorColor'].default_value = (0.2, 0.085, 0.03, 1); n.inputs['IrisMinorColor'].default_value = (0.07, 0.03, 0.012, 1)


# ---------- mao direita: chinelo preso entre a palma/dedos e o polegar ----------
def rotw(bone, axis, deg):
    pb = PB[bone]; vl.update(); M = pb.matrix.copy(); h = M.to_translation()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ M; vl.update()


def curl(nm, ang, target):
    pb = PB[nm]; pb.rotation_mode = 'XYZ'; best = None
    for ax in (0, 2):
        for sgn in (1, -1):
            e = [0, 0, 0]; e[ax] = sgn * ang; pb.rotation_euler = e; vl.update(); d = (pb.tail - target()).length
            if best is None or d < best[0]: best = (d, e)
    pb.rotation_euler = best[1]; vl.update()


def hand_axes():
    kI, kP = PB['finger2-1.R'].head.copy(), PB['finger5-1.R'].head.copy(); kM = (kI + kP) / 2; wh = PB['wrist.R'].head.copy()
    hd = (kM - wh).normalized(); rd = (kI - kP); rd = (rd - hd * rd.dot(hd)).normalized()
    tip = PB['finger3-3.R'].tail; nn = tip - kM; nn -= hd * nn.dot(hd); nn -= rd * nn.dot(rd)
    return wh, kM, kI, hd, rd, nn.normalized()


for f in range(2, 6):
    for s_, a_ in ((1, 0.42), (2, 0.42), (3, 0.28)): curl(f'finger{f}-{s_}.R', a_, lambda: PB['wrist.R'].head)
wh, kM, kI, hd, rd, pm_ = hand_axes()
for s_, a_ in ((1, 0.5), (2, 0.4), (3, 0.35)): curl(f'finger1-{s_}.R', a_, lambda: kI + pm_ * 0.04 - hd * 0.012)
wh, kM, kI, hd, rd, pm_ = hand_axes()
ch = chinelo((0.03, 0.16, 0.6), (0.02, 0.07, 0.3))
yv, zv = hd, pm_; xv = yv.cross(zv).normalized(); zv = xv.cross(yv).normalized()
Mx = Matrix((xv, yv, zv)).transposed().to_4x4(); Mx.translation = wh + hd * 0.02 + pm_ * 0.022; ch.matrix_world = Mx; bone_parent(ch, 'wrist.R')

# ---------- poses ----------
CTRL = ['spine03', 'spine02', 'neck01', 'head', 'clavicle.R', 'upperarm01.R', 'lowerarm01.R', 'lowerarm02.R', 'upperarm01.L', 'lowerarm01.L']
for b in CTRL: PB[b].rotation_mode = 'QUATERNION'


def apply_pose(ops):
    for b in CTRL: PB[b].matrix_basis = Matrix.Identity(4)
    vl.update()
    for b, a, d in ops:
        if a == 'FAX': a = (PB['wrist.R'].head - PB['lowerarm01.R'].head).normalized()
        rotw(b, a, d)


BASE = [('upperarm01.L', 'Y', 16), ('lowerarm01.L', 'X', -22), ('neck01', 'X', -4), ('head', 'Y', 4)]
def arm(uy, uz, ly, lx, tw, cl=14): return [('clavicle.R', 'Y', cl), ('upperarm01.R', 'Y', uy), ('upperarm01.R', 'Z', uz), ('lowerarm01.R', 'Y', ly), ('lowerarm01.R', 'X', lx), ('lowerarm02.R', 'FAX', tw)]
# torcao do antebraco: palma virada para a camera e para baixo (a face que bate)
bestT = (0, -9)
for a_ in range(-180, 180, 15):
    apply_pose(arm(92, 28, 90, -24, a_)); p_ = hand_axes()[5].dot(Vector((0.15, -0.85, -0.5)).normalized())
    if p_ > bestT[1]: bestT = (a_, p_)
TW = bestT[0]; print('torcao', bestT)
P = {
    'parada': [('spine03', 'X', 2), ('head', 'X', -9), ('upperarm01.R', 'Y', -14), ('lowerarm01.R', 'X', -20), ('lowerarm02.R', 'FAX', TW)] + BASE,
    'ergue': [('spine03', 'X', 7), ('head', 'X', -7)] + arm(92, 28, 58, -20, TW) + BASE,
    'sacodeA': [('spine03', 'X', 11), ('head', 'X', -5)] + arm(97, 30, 46, -20, TW) + BASE,
    'sacodeB': [('spine03', 'X', 9), ('head', 'X', -8)] + arm(88, 26, 72, -20, TW) + BASE,
    'arma': [('spine03', 'X', -5), ('head', 'X', -11)] + arm(108, 8, 84, -22, TW, 18) + BASE,
}
# golpe: procura a pose do braco que leva a mao para 30 cm na frente da lente
SP = [('spine03', 'X', 13), ('spine02', 'X', 5), ('head', 'X', -15)]
rig.location = (0, -0.14, 0); vl.update(); tgt = Vector((0.01, -0.57, 1.58)); bestS = None
for uy in range(25, 131, 15):
    for uz in range(30, 136, 15):
        apply_pose(SP + arm(uy, uz, 16, -8, TW, 6) + BASE); d = ((rig.matrix_world @ PB['wrist.R'].tail) - tgt).length
        if bestS is None or d < bestS[0]: bestS = (d, uy, uz)
print('golpe', bestS); rig.location = (0, 0, 0)
P['bate'] = SP + arm(bestS[1], bestS[2], 16, -8, TW, 6) + BASE
T0 = 0.4
KEYS = [(0, 'parada', 0), (T0, 'parada', 0), (T0 + 0.42, 'ergue', -0.03), (T0 + 0.6, 'sacodeA', -0.05), (T0 + 0.78, 'sacodeB', -0.07), (T0 + 0.96, 'sacodeA', -0.09), (T0 + 1.14, 'sacodeB', -0.1), (T0 + 1.32, 'sacodeA', -0.11), (T0 + 1.5, 'ergue', -0.12),
        (T0 + 1.8, 'arma', -0.1), (T0 + 2.08, 'bate', -0.14)]
END = T0 + 2.1; NF = int(round(END * FPS)) + 1
fr = lambda t: 1 + int(round(t * FPS))
prevq = {}
for t, name, ry in KEYS:
    apply_pose(P[name])
    for b in CTRL:
        q = PB[b].rotation_quaternion.copy()
        if b in prevq and prevq[b].dot(q) < 0: q.negate(); PB[b].rotation_quaternion = q
        prevq[b] = q; PB[b].keyframe_insert('rotation_quaternion', frame=fr(t))
    rig.location = (0, ry, 0); rig.keyframe_insert('location', frame=fr(t))

# boca pela voz ("Vem ca, moleque!") e expressao
import soundfile as sf
x, sr = sf.read(ROOT + '/audio/m1.wav'); x = x / (np.abs(x).max() + 1e-6); TV = T0 + 0.45; tom = 1.06
hop = int(sr * tom / FPS); env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)]); env = env / (env.max() + 1e-6)
def setk(name, f, v):
    for ob in FACE:
        kb = ob.data.shape_keys.key_blocks['x-' + name]; kb.value = v; kb.keyframe_insert('value', frame=f)
for f in range(1, NF + 1):
    t = (f - 1) / FPS; k = int(round((t - TV) * FPS)); e = float(env[k]) if 0 <= k < len(env) else 0.0
    yell = min(1, max(0, (t - (T0 + 1.75)) / 0.25))
    mo = max(0.1 + 0.85 * e ** 0.6 if e > 0.04 else 0.06, 0.95 * yell) if t > T0 * 0.6 else 0.0
    setk('mouth-open', f, mo); setk('mouth-compression', f, 0.7 if mo < 0.05 else 0.0); setk('mouth-retraction', f, 0.6 * min(1, mo * 1.4)); setk('mouth-upward-retraction', f, 0.5 * min(1, mo * 1.4))
    blink = 1.0 if abs(t - 0.22) < 0.05 else 0.0
    for sd_ in ('left', 'right'): setk(f'eye-{sd_}-closure', f, blink); setk(f'eye-{sd_}-opened-up', f, 0.0 if blink else (0.5 if t < T0 else 1.0))

# ---------- cozinha, luz e camera ----------
before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=ROOT + '/kitchen.glb'); DY = -0.74
for o in set(bpy.data.objects) - before:
    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o); continue
    if o.parent is None: o.location.y += DY
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.9, 0.82, 0.7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.12
def area(name, loc, look, size, watts, color):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = watts; d.color = color; o = bpy.data.objects.new(name, d); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
area('teto', (0.1, 1.7 + DY, 2.5), (0.1, 1.7 + DY, 0), 0.5, 55, (1, 0.86, 0.68)); area('frente', (-1.0, -1.0, 2.25), (0, 0, 1.3), 0.9, 60, (1, 0.93, 0.84)); area('janela', (-0.5, 3.0 + DY, 1.6), (0, 0, 1.3), 0.8, 45, (0.84, 0.92, 1))
pl = bpy.data.lights.new('cel', 'POINT'); pl.energy = 2.5; pl.shadow_soft_size = 0.06; po = bpy.data.objects.new('cel', pl); col.objects.link(po); po.location = (0.03, -0.8, 1.66)
cam = B.cam_at((0.03, -0.79, 1.6), (-0.02, 0, 1.41), 19.97); cam.rotation_mode = 'QUATERNION'
nz = lambda t, s: math.sin(t * 1.7 + s) * 0.5 + math.sin(t * 3.1 + s * 2.3) * 0.3 + math.sin(t * 6.3 + s * 4.1) * 0.2
for f in range(1, NF + 1):
    t = (f - 1) / FPS; fl = min(1, max(0, (t - (T0 + 1.95)) / 0.22)); fl = fl * fl * (3 - 2 * fl); sk = 1.3 + 2.2 * fl
    pos = Vector((0.03 + nz(t * 2.3, 11) * 0.012 * sk, -0.79 - 0.09 * fl + nz(t * 1.9, 23) * 0.008 * sk, 1.6 + nz(t * 2.9, 17) * 0.011 * sk + 0.02 * fl))
    look = Vector((-0.02 + nz(t * 2.1, 31) * 0.012 * sk, 0, 1.41 + nz(t * 2.6, 37) * 0.012 * sk + 0.07 * fl))
    cam.location = pos; cam.rotation_quaternion = (look - pos).to_track_quat('-Z', 'Y'); cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)
sc.frame_start = 1; sc.frame_end = NF; print('quadros', NF)

frames = [int(v) for v in sys.argv[6].split(',')] if MODE == 'poses' else list(range(int(sys.argv[6]), int(sys.argv[7]) + 1))
import time; t0 = time.time()
for f in frames:
    fn = f'{OUTDIR}/{f:05d}.jpg'
    if MODE == 'anim' and os.path.exists(fn): continue
    sc.frame_set(f); sc.render.filepath = fn; bpy.ops.render.render(write_still=True); print('quadro', f, round(time.time() - t0), 's', flush=True)
