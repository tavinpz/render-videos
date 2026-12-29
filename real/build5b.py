"""Chinelo reserva v3 (mae realista, com as 12 tecnicas de render): mais suave, mais humor e mais detalhe. Base: build4.py.
uso: python3 build5.py poses <w> <h> <amostras> <pasta> <q1,q2,...>   |   python3 build5.py anim <w> <h> <amostras> <pasta> <ini> <fim>
As poses resolvidas por busca ficam em pose5.json (apague para resolver de novo; todas as partes da fila leem o mesmo arquivo).
"""
import sys, os, math, json; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT)
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
import build as B
from build import HumanService, TargetService, MH, MPFB

MODE, W, H, SPP, OUTDIR = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
os.makedirs(OUTDIR, exist_ok=True)
FPS = 24; DBG = os.environ.get('DBG', '')
CACHE = ROOT + '/pose5.json'; SOL = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
sc = B.setup_render(W, H, SPP); col = sc.collection; vl = bpy.context.view_layer
sc.render.fps = FPS; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.04; sc.render.use_persistent_data = True; sc.cycles.use_animated_seed = True
sc.render.use_motion_blur = os.environ.get('MB', '0') == '1'; sc.render.motion_blur_shutter = 0.4
exec(open(ROOT + '/pecas.py').read())

# ---------- tempos (s) ----------
from tempos5 import TL, T0, TC, TS, END
sh = lambda t: t if t < 16.2 else t + (TS - 18.75)   # a v2 abre uma pausa antes do chinelo reserva
sm = lambda x: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, x)))
TOM = {f['id']: f['tom'] for f in json.load(open(ROOT + '/falas.json'))}
fr = lambda t: 1 + int(round(t * FPS)); NF = fr(END)

# ---------- mae ----------
bm = B.make_human(); HT = bm.dimensions.z
rig = HumanService.add_builtin_rig(bm, 'default', import_weights=True); PB = rig.pose.bones
HumanService.set_character_skin(None, bm, skin_type='LAYERED')
eyes = HumanService.add_mhclo_asset(f'{MH}/eyes/high-poly/high-poly.mhclo', bm, asset_type='Eyes', subdiv_levels=0, material_type='PROCEDURAL_EYES')
for md in list(bm.modifiers):
    if md.type == 'MASK': bm.modifiers.remove(md)
EXP = MPFB + '/data/targets/expression/units/caucasian/'
EXPR = {'eyebrows-left-down': 1.0, 'eyebrows-right-down': 1.0, 'mouth-open': 0.9, 'mouth-retraction': 0.6, 'mouth-upward-retraction': 0.5, 'nose-left-elevation': 0.6, 'nose-right-elevation': 0.6, 'eye-left-opened-up': 1.0, 'eye-right-opened-up': 1.0, 'mouth-depression': 0.25, 'mouth-compression': 0.0, 'eye-left-closure': 0.0, 'eye-right-closure': 0.0}
for n in ('eyebrows-left-up', 'eyebrows-right-up', 'eyebrows-left-extern-up', 'eyebrows-right-extern-up', 'eyebrows-left-inner-up', 'eyebrows-right-inner-up', 'mouth-corner-puller', 'eye-left-slit', 'eye-right-slit', 'mouth-pursing'): EXPR[n] = 0.0
for n, w in EXPR.items(): TargetService.load_target(bm, EXP + n + '.target.gz', weight=w, name='x-' + n)
vl.update()


def groups(ob):
    gn = {g.index: g.name for g in ob.vertex_groups}; G = {}
    for v in ob.data.vertices:
        for g in v.groups: G.setdefault(gn[g.group], set()).add(v.index)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); return G, [v.co.copy() for v in ev.data.vertices]


GR, REST = groups(bm)
cen = lambda name, G=GR, R=REST: sum((R[i] for i in G[name]), Vector()) / len(G[name])
eyeL, eyeR, shL = cen('helper-l-eye'), cen('helper-r-eye'), cen('joint-l-shoulder'); ez, ey = eyeL.z, eyeL.y; SX = abs(shL.x); shR = Vector((-shL.x, shL.y, shL.z))

# ---------- pecas em repouso (lenco, coque, brincos): seguem o osso da cabeca ----------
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


def bone_parent(ob, bone, r=None):
    r = r or rig; vl.update(); mw = ob.matrix_world.copy(); ob.parent = r; ob.parent_type = 'BONE'; ob.parent_bone = bone; vl.update(); ob.matrix_world = mw; vl.update()


TEAL = dots_mat('vestido', (0.03, 0.32, 0.3), [(1.0, 0.62, 0.12), (0.85, 0.2, 0.2), (1, 0.9, 0.75)], 70, 0.28)
RED = dots_mat('avental', (0.5, 0.03, 0.04), [(1, 0.93, 0.85), (1, 0.93, 0.85)], 55, 0.22)
YEL = dots_mat('lenco', (0.85, 0.5, 0.06), [(0.75, 0.2, 0.1), (1, 0.85, 0.5)], 95, 0.2)
scalp = lambda i: i in GR['body'] and REST[i].z > ez - 0.075 and (REST[i].z > ez + 0.02 or REST[i].y > ey + 0.05)
scarf = spart('lenco', lambda idx: all(scalp(i) for i in idx), YEL, 0.005, 0.004, 1, cut=((0, ey - 0.02, ez + 0.047), (0, 0.447, 0.894)))
PCO, PNO = Vector((0, ey - 0.02, ez + 0.047)), Vector((0, 0.447, 0.894)).normalized(); sdp = lambda i: (REST[i] - PCO).dot(PNO)
hair = spart('cabelo', lambda idx: all(i in GR['body'] and -0.03 < sdp(i) < 0.02 and REST[i].z > ez - 0.035 and (REST[i].z > ez + 0.012 or REST[i].y > ey + 0.045) for i in idx),
             pmat('cabelo', (0.028, 0.02, 0.016), 0.42), 0.0028, 0.0, 1, cut=(PCO - PNO * 0.013, PNO))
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
            bv.append(loc + nor * 0.0009 if loc is not None else Vector((e.x + sg * u, e.y - 0.02, zc + dz)))
    for k in range(N - 1): a = base + 2 * k; bf.append((a, a + 1, a + 3, a + 2))
bme = bpy.data.meshes.new('sobr'); bme.from_pydata(bv, [], bf); brow = bpy.data.objects.new('sobrancelha', bme); col.objects.link(brow); bme.materials.append(pmat('sobr', (0.035, 0.022, 0.015), 0.85))
for p_ in bme.polygons: p_.use_smooth = True
gold = pmat('ouro', (0.9, 0.62, 0.18), 0.22, Metallic=1.0); ears = []
for sg in (1, -1):
    c = [i for i in GR['body'] if ez - 0.08 < REST[i].z < ez - 0.03 and ey + 0.07 < REST[i].y < ey + 0.15]; lobe = REST[max(c, key=lambda i: REST[i].x * sg - REST[i].z * 0.3)]
    bpy.ops.mesh.primitive_torus_add(major_radius=0.017, minor_radius=0.0022, major_segments=40, minor_segments=10); er = vl.objects.active; er.data.materials.append(gold)
    for p_ in er.data.polygons: p_.use_smooth = True
    er.data.transform(Matrix.Translation((0, -0.017, 0))); er.matrix_world = Matrix.Translation((lobe.x + sg * 0.004, lobe.y, lobe.z)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Rotation(math.radians(sg * 25), 4, 'Y'); ears.append(er)
EAR0 = [e_.matrix_world.to_3x3() for e_ in ears]; FOC = bpy.data.objects.new('foco', None); col.objects.link(FOC); FOC.location = (0, ey - 0.03, ez)
for o in [scarf, bun, hair, FOC] + ears: bone_parent(o, 'head')


# ---------- pecas com esqueleto (corpo, dentes, lingua, roupa) ----------
def rpart(name, keep, mat=None, offset=0.0, solid=0.0, sub=0, keepmat=False, src=None):
    src = src or bm; ob = src.copy(); ob.data = src.data.copy(); ob.name = name; col.objects.link(ob)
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


def skin_tone(ob, colr):
    for n in ob.data.materials[0].node_tree.nodes:
        if n.name == 'colorgroup':
            n.inputs['SkinColor'].default_value = (*colr, 1); n.inputs['SkinOverride'].default_value = 1.0; n.inputs['LipsColor'].default_value = (0.42, 0.05, 0.07, 1)
        if n.type == 'GROUP' and 'Roughness' in n.inputs: n.inputs['Roughness'].default_value = 0.48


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
def check_mat(name, c1, c2, scale):
    m = pmat(name, c1, 0.95); nt = m.node_tree; p = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); ck = nt.nodes.new('ShaderNodeTexChecker')
    ck.inputs['Color1'].default_value = (*c1, 1); ck.inputs['Color2'].default_value = (*c2, 1); ck.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['Object'], ck.inputs['Vector']); nt.links.new(ck.outputs['Color'], p.inputs['Base Color']); return m


towel = rpart('pano_de_prato', lambda idx: all(i in GR['helper-tights'] and 0.04 < REST[i].x < 0.135 and REST[i].z > 0.67 * HT for i in idx), check_mat('pano', (0.93, 0.92, 0.87), (0.16, 0.33, 0.66), 55), 0.021, 0.004, 1)
straps = rpart('alcas', lambda idx: all(i in GR['helper-tights'] and front(i) and 0.07 < abs(REST[i].x) < 0.1 and REST[i].z >= 0.79 * HT for i in idx), RED, 0.012, 0.002, 1)
bm.hide_render = True
FACE = [body, teeth, tongue]
skin_tone(body, (0.62, 0.37, 0.25))
for n in eyes.data.materials[0].node_tree.nodes:
    if n.type == 'GROUP': n.inputs['IrisMajorColor'].default_value = (0.2, 0.085, 0.03, 1); n.inputs['IrisMinorColor'].default_value = (0.07, 0.03, 0.012, 1)
# sobrancelha presa na pele (acompanha a expressao); se nao der, segue o osso da cabeca
try:
    brow.parent = rig; sd = brow.modifiers.new('sd', 'SURFACE_DEFORM'); sd.target = body; act(brow); bpy.ops.object.surfacedeform_bind(modifier='sd'); vl.update(); print('sobrancelha presa', sd.is_bound)
    if not sd.is_bound: raise RuntimeError('sem bind')
except Exception as e_:
    print('sobrancelha no osso', e_)
    for md in list(brow.modifiers): brow.modifiers.remove(md)
    brow.parent = None; bone_parent(brow, 'head')
brow.modifiers.new('ss', 'SUBSURF').levels = 1


# ---------- maos ----------
def rotw(bone, axis, deg, P=None):
    pb = (P or PB)[bone]; vl.update(); M = pb.matrix.copy(); h = M.to_translation()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ M; vl.update()


def curl_axis(P, nm, target):
    pb = P[nm]; pb.rotation_mode = 'XYZ'; best = None
    for ax in (0, 2):
        for sgn in (1, -1):
            e = [0, 0, 0]; e[ax] = sgn * 0.4; pb.rotation_euler = e; vl.update(); d = (pb.tail - target()).length
            if best is None or d < best[0]: best = (d, ax, sgn)
    pb.rotation_euler = (0, 0, 0); vl.update(); return best[1], best[2]


def setcurl(P, nm, axs, ang):
    e = [0, 0, 0]; e[axs[0]] = axs[1] * ang; P[nm].rotation_euler = e


def hand_axes(P, s):
    kI, kP = P['finger2-1.' + s].head.copy(), P['finger5-1.' + s].head.copy(); kM = (kI + kP) / 2; wh = P['wrist.' + s].head.copy()
    hd = (kM - wh).normalized(); rd = (kI - kP); rd = (rd - hd * rd.dot(hd)).normalized()
    return wh, kM, kI, hd, rd


def palm_normal(P, s):
    """Direcao para onde a palma olha: testa um dedo dobrado e ve para que lado a ponta vai."""
    wh, kM, kI, hd, rd = hand_axes(P, s); nm = f'finger3-1.{s}'; old = tuple(P[nm].rotation_euler); setcurl(P, nm, AX[(id(P), nm)], 0.9); vl.update()
    nn = P[nm].tail - P[nm].head; P[nm].rotation_euler = old; vl.update(); nn -= hd * nn.dot(hd); nn -= rd * nn.dot(rd); return nn.normalized()


AX = {}
def finger_axes(P, s):
    for f in range(2, 6):
        for j in (1, 2, 3):
            nm = f'finger{f}-{j}.{s}'; AX[(id(P), nm)] = curl_axis(P, nm, lambda: P['wrist.' + s].head); setcurl(P, nm, AX[(id(P), nm)], 0.5); vl.update()
    for f in range(2, 6):
        for j in (1, 2, 3): P[f'finger{f}-{j}.{s}'].rotation_euler = (0, 0, 0)
    vl.update(); wh, kM, kI, hd, rd = hand_axes(P, s); pn = palm_normal(P, s)
    for j in (1, 2, 3):
        nm = f'finger1-{j}.{s}'; AX[(id(P), nm)] = curl_axis(P, nm, lambda: kI + pn * 0.05 - hd * 0.012); setcurl(P, nm, AX[(id(P), nm)], 0.4); vl.update()
    for j in (1, 2, 3): P[f'finger1-{j}.{s}'].rotation_euler = (0, 0, 0)
    vl.update()


def fingers(P, s, f4, th):
    """f4 = dobra das 3 juntas dos dedos 2-5 (ou dict por dedo); th = dobra das 3 juntas do polegar. Devolve {osso: euler}."""
    out = {}
    for f in range(2, 6):
        c = f4[f] if isinstance(f4, dict) else f4
        for j in (1, 2, 3): nm = f'finger{f}-{j}.{s}'; setcurl(P, nm, AX[(id(P), nm)], c[j - 1]); out[nm] = tuple(P[nm].rotation_euler)
    for j in (1, 2, 3): nm = f'finger1-{j}.{s}'; setcurl(P, nm, AX[(id(P), nm)], th[j - 1]); out[nm] = tuple(P[nm].rotation_euler)
    vl.update(); return out


def grip_sandal(P, s, ob):
    """Chinelo preso como raquete: calcanhar na palma, 4 dedos retos na sola, polegar dando a volta na borda e apertando a face de cima."""
    wh, kM, kI, hd, rd = hand_axes(P, s); pn = palm_normal(P, s); OFF, SH = 0.026, 0.03
    yv, zv = hd, pn; xv = yv.cross(zv).normalized(); zv = xv.cross(yv).normalized()
    Mx = Matrix((xv, yv, zv)).transposed().to_4x4(); Mx.translation = wh + hd * 0.03 + pn * OFF - rd * SH; ob.matrix_world = rig.matrix_world @ Mx
    tgt = wh + hd * 0.075 + rd * (0.044 - SH - 0.014) + pn * (OFF + 0.008 + 0.007); best = None; names = [f'finger1-{j}.{s}' for j in (1, 2, 3)]
    for c1 in np.linspace(0, 1.1, 9):
        for c2 in np.linspace(0, 0.9, 6):
            for c3 in np.linspace(0, 0.9, 5):
                for nm, c in zip(names, (c1, c2, c3)): setcurl(P, nm, AX[(id(P), nm)], c)
                vl.update(); d = (P[names[2]].tail - tgt).length
                if best is None or d < best[0]: best = (d, (float(c1), float(c2), float(c3)))
    print('polegar', s, round(best[0], 4), best[1]); bone_parent(ob, 'wrist.' + s); return best[1]


finger_axes(PB, 'R'); finger_axes(PB, 'L')
GRIP_F = (-0.1, -0.06, -0.04)
fingers(PB, 'R', GRIP_F, (0, 0, 0)); ch = chinelo((0.03, 0.16, 0.6), (0.02, 0.07, 0.3)); GT_R = grip_sandal(PB, 'R', ch); FR = fingers(PB, 'R', GRIP_F, GT_R)
fingers(PB, 'L', GRIP_F, (0, 0, 0)); ch2 = chinelo((0.75, 0.06, 0.08), (0.35, 0.02, 0.04)); GT_L = grip_sandal(PB, 'L', ch2); FL_GRIP = fingers(PB, 'L', GRIP_F, GT_L)
FL_OPEN = fingers(PB, 'L', (0.12, 0.14, 0.1), (0.1, 0.1, 0.1))
FL_POINT = fingers(PB, 'L', {2: (0.03, 0.03, 0.02), 3: (1.3, 1.45, 0.9), 4: (1.35, 1.45, 0.9), 5: (1.35, 1.45, 0.9)}, (0.55, 0.45, 0.6))
fingers(PB, 'L', (0, 0, 0), (0, 0, 0))

bh, bt = PB['lowerarm02.L'].head.copy(), PB['lowerarm02.L'].tail.copy(); bax = (bt - bh).normalized(); BANG = []
for k_, (fr_, tilt, colr) in enumerate(((0.6, 9, (0.9, 0.62, 0.18)), (0.68, -7, (0.82, 0.08, 0.1)), (0.75, 5, (0.9, 0.62, 0.18)))):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.0345, minor_radius=0.0028, major_segments=48, minor_segments=10); bo = vl.objects.active
    bo.data.materials.append(gold if colr[1] > 0.5 else pmat('pulseira', colr, 0.3))
    for p_ in bo.data.polygons: p_.use_smooth = True
    bo.matrix_world = Matrix.Translation(bh + (bt - bh) * fr_) @ bax.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(math.radians(tilt), 4, 'X'); bone_parent(bo, 'lowerarm02.L'); BANG.append(bo)

# ---------- filho: so o braco esquerdo, com os olhos na lente ----------
CAM0 = Vector((0.03, -0.79, 1.6)); LOOK0 = Vector((-0.02, 0, 1.36)); LENS = 18.5
mi = TargetService.get_default_macro_info_dict(); mi.update(gender=1.0, age=0.5, muscle=0.62, weight=0.52, proportions=0.5, height=0.55, cupsize=0.5, firmness=0.5); mi['race'] = {'asian': 0.2, 'caucasian': 0.45, 'african': 0.35}
son = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=mi)
rigS = HumanService.add_builtin_rig(son, 'default', import_weights=True); PS = rigS.pose.bones
HumanService.set_character_skin(None, son, skin_type='LAYERED')
for md in list(son.modifiers):
    if md.type == 'MASK': son.modifiers.remove(md)
vl.update(); GS, RS = groups(son); shS = cen('joint-l-shoulder', GS, RS); eyS = (cen('helper-l-eye', GS, RS) + cen('helper-r-eye', GS, RS)) / 2
armS = rpart('filho_braco', lambda idx: all(i in GS['body'] and RS[i].x > shS.x - 0.035 for i in idx), keepmat=True, src=son); skin_tone(armS, (0.56, 0.33, 0.22))
slvS = rpart('filho_manga', lambda idx: all(i in GS['helper-tights'] and shS.x - 0.035 < RS[i].x < shS.x + 0.15 for i in idx), pmat('camiseta', (0.82, 0.82, 0.8), 0.9), 0.005, 0.003, 1, src=son)
son.hide_render = True
for o in bpy.data.objects:
    if o.parent == rigS and o not in (armS, slvS, son): o.hide_render = True
RZ = Matrix.Rotation(math.pi, 4, 'Z'); rigS.matrix_world = Matrix.Translation(CAM0 + Vector((0.0, -0.05, -0.03)) - (RZ @ eyS)) @ RZ; vl.update()
finger_axes(PS, 'L')
wh_, wt_ = PS['lowerarm02.L'].head.copy(), PS['lowerarm02.L'].tail.copy(); wax = (wt_ - wh_).normalized(); wpn = palm_normal(PS, 'L'); wpn = (wpn - wax * wpn.dot(wax)).normalized(); wp = wh_ + (wt_ - wh_) * 0.74
BLK = pmat('pulseira_relogio', (0.02, 0.02, 0.022), 0.5); MSW = rigS.matrix_world.copy(); wq = wax.to_track_quat('Z', 'Y').to_matrix().to_4x4()
bpy.ops.mesh.primitive_torus_add(major_radius=0.0335, minor_radius=0.0045, major_segments=48, minor_segments=10); wst = vl.objects.active; wst.data.materials.append(BLK); wst.data.transform(Matrix.Diagonal((1, 1, 2.6, 1)))
bpy.ops.mesh.primitive_cube_add(size=1); wfc = vl.objects.active; wfc.data.materials.append(pmat('relogio', (0.05, 0.05, 0.055), 0.25, Metallic=0.6)); wfc.data.transform(Matrix.Diagonal((0.036, 0.011, 0.04, 1)))
bv_ = wfc.modifiers.new('b', 'BEVEL'); bv_.width = 0.004; bv_.segments = 3
bpy.ops.mesh.primitive_cube_add(size=1); wsc = vl.objects.active; wsc.data.materials.append(pmat('tela', (0.02, 0.05, 0.04), 0.1, **{'Emission Color': (0.25, 0.9, 0.6, 1), 'Emission Strength': 0.5})); wsc.data.transform(Matrix.Diagonal((0.027, 0.002, 0.029, 1)))
xw = wax.cross(-wpn).normalized(); WR = Matrix((xw, -wpn, wax)).transposed().to_4x4()
wst.matrix_world = MSW @ Matrix.Translation(wp) @ wq; wfc.matrix_world = MSW @ Matrix.Translation(wp - wpn * 0.034) @ WR; wsc.matrix_world = MSW @ Matrix.Translation(wp - wpn * 0.0405) @ WR
for o in (wst, wfc, wsc): bone_parent(o, 'lowerarm02.L', rigS)

# ---------- poses da mae (FK) ----------
EYB = ['eye.L', 'eye.R']
CTRL = ['spine03', 'spine02', 'neck01', 'head', 'clavicle.R', 'upperarm01.R', 'lowerarm01.R', 'lowerarm02.R', 'upperarm01.L', 'lowerarm01.L']
for b in CTRL: PB[b].rotation_mode = 'QUATERNION'


def apply_pose(ops):
    for b in CTRL: PB[b].matrix_basis = Matrix.Identity(4)
    vl.update()
    for b, a, d in ops:
        if a == 'FAX': a = (PB['wrist.R'].head - PB['lowerarm01.R'].head).normalized()
        rotw(b, a, d)


BASE = [('upperarm01.L', 'Y', 16), ('lowerarm01.L', 'X', -22), ('neck01', 'X', -4)]
def arm(uy, uz, ly, lx, tw, cl=14): return [('clavicle.R', 'Y', cl), ('upperarm01.R', 'Y', uy), ('upperarm01.R', 'Z', uz), ('lowerarm01.R', 'Y', ly), ('lowerarm01.R', 'X', lx), ('lowerarm02.R', 'FAX', tw)]
if 'TW' not in SOL:
    bestT = (0, -9)
    for a_ in range(-180, 180, 15):
        apply_pose(arm(92, 28, 90, -24, a_)); p_ = palm_normal(PB, 'R').dot(Vector((0.15, -0.85, -0.5)).normalized())
        if p_ > bestT[1]: bestT = (a_, p_)
    SOL['TW'] = bestT[0]; print('torcao', bestT)
TW = SOL['TW']
def head(x, y=4, z=0): return [('head', 'X', x), ('head', 'Y', y), ('head', 'Z', z)]
def sp(a, b=0): return [('spine03', 'X', a), ('spine02', 'X', b)]
FWD = (LOOK0 - CAM0).normalized(); RGT = FWD.cross(Vector((0, 0, 1))).normalized(); UPV = RGT.cross(FWD)
CG = [float(v) for v in os.environ.get('CATCH', '0.42,-0.088,0.02').split(',')]; CATCH = CAM0 + FWD * CG[0] + RGT * CG[1] + UPV * CG[2]; RYC = -0.13
SPC = sp(10, 3) + head(-12)
# pegada: pulso dela no lado esquerdo do quadro, antebraco em pe (chinelo sobe pela esquerda e nao cobre o rosto)
if 'pega' not in SOL:
    from scipy.optimize import minimize
    AD = [float(v) for v in os.environ.get('ADIR', '0.15,0.9,-0.25').split(',')]; ADIR = (RGT * AD[0] + UPV * AD[1] + FWD * AD[2]).normalized()
    apply_pose(SPC); rig.location = (0, RYC, 0); vl.update(); ELB = CATCH - ADIR * (PB['wrist.R'].head - PB['lowerarm01.R'].head).length
    def pega_cost(x):
        for b in ('clavicle.R', 'upperarm01.R', 'lowerarm01.R', 'lowerarm02.R'): PB[b].matrix_basis = Matrix.Identity(4)
        for b, a, d in arm(x[0], x[1], x[2], x[3], 0, 10)[:5]: rotw(b, a, d)
        M_ = rig.matrix_world; return ((M_ @ PB['wrist.R'].head) - CATCH).length_squared + 0.6 * ((M_ @ PB['lowerarm01.R'].head) - ELB).length_squared
    best = None
    for x0 in ((100, 60, 45, -14), (60, 40, 90, -40), (120, 20, 60, 10)):
        r_ = minimize(pega_cost, np.array(x0, float), method='Nelder-Mead', options={'maxfev': 200, 'xatol': 0.3, 'fatol': 1e-7, 'initial_simplex': np.array(x0, float) + np.vstack([np.zeros(4), np.eye(4) * 25])})
        if best is None or r_.fun < best.fun: best = r_
    SOL['pega'] = [float(v) for v in best.x]; print('pega', round(math.sqrt(best.fun), 4), [round(v, 1) for v in best.x]); SOL['TWC'] = 0; rig.location = (0, 0, 0)   # torcao 0: e a que o braco preso (IK) mantem
PEGA = arm(*SOL['pega'], SOL['TWC'], 10)
P = {
    'parada': sp(2) + head(-9) + [('upperarm01.R', 'Y', -14), ('lowerarm01.R', 'X', -20), ('lowerarm02.R', 'FAX', TW)] + BASE,
    'ergue': sp(7) + head(-7) + arm(92, 28, 58, -20, TW) + BASE,
    'sacodeA': sp(11) + head(-5) + arm(97, 30, 46, -20, TW) + BASE,
    'sacodeB': sp(9) + head(-8) + arm(88, 26, 72, -20, TW) + BASE,
    'arma': sp(-5) + head(-11) + arm(108, 8, 84, -22, TW, 18) + BASE,
    'pega': SPC + PEGA + BASE,
    # presa pelo pulso
    'olha_mao': sp(6, 2) + head(-17, 2, -24) + PEGA + BASE,
    'choque': sp(3) + head(-8, -5, -4) + PEGA + BASE,
    'encara': sp(15, 5) + head(-16, 7, 3) + PEGA + BASE,
    'tras': sp(1) + head(-6, -4, 5) + PEGA + BASE,
    'frente': sp(13, 4) + head(-14, 3, 0) + PEGA + BASE,
    'frenteE': sp(12, 4) + head(-13, 8, 9) + PEGA + BASE,
    'frenteD': sp(12, 4) + head(-13, -5, -9) + PEGA + BASE,
    'cima': sp(4) + head(-19, 3, 0) + PEGA + BASE,
    'seca': sp(5) + head(-9, -9, -3) + PEGA + BASE,
    'calma': sp(8, 2) + head(-12, 8, 4) + PEGA + BASE,
    'fim': sp(12, 4) + head(-30, 4, 0) + PEGA + BASE,
}

# ---------- pegada do filho: resolve a mao dele no antebraco dela ----------
apply_pose(P['pega']); rig.location = (0, RYC, 0); vl.update()
MW, MS = rig.matrix_world.copy(), rigS.matrix_world.copy(); MSi = MS.inverted()
Wr = MW @ PB['wrist.R'].head; El = MW @ PB['lowerarm01.R'].head; AXF = (Wr - El).normalized(); GP = Wr - AXF * 0.075
ebm = body.evaluated_get(bpy.context.evaluated_depsgraph_get()); bw = body.matrix_world
sl = [(bw @ v.co) for v in ebm.data.vertices]; sl = [p_ for p_ in sl if abs((p_ - GP).dot(AXF)) < 0.014 and ((p_ - GP) - AXF * (p_ - GP).dot(AXF)).length < 0.07]
ctr = sum(sl, Vector()) / len(sl); ctr = GP + ((ctr - GP) - AXF * (ctr - GP).dot(AXF)); RF = sum(((p_ - ctr) - AXF * (p_ - ctr).dot(AXF)).length for p_ in sl) / len(sl); GP = ctr
dd_ = sorted(((p_ - ctr) - AXF * (p_ - ctr).dot(AXF)).length for p_ in sl); print('raios', [round(v, 3) for v in dd_[::3]])
print('pulso dela', [round(v, 3) for v in Wr], 'raio', round(RF, 4), len(sl), 'dist lente', round((Wr - CAM0).length, 3), 'HT', round(HT, 3))


def empty(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); col.objects.link(o); o.location = loc; o.empty_display_size = 0.02; return o


def add_ik(robj, bone, target, s):
    P_ = robj.pose.bones; c = P_[bone].constraints.new('IK'); c.target = target; c.chain_count = 4; c.use_stretch = False; c.iterations = 300
    for lb in ('lowerarm02.' + s, 'upperarm02.' + s): P_[lb].lock_ik_x = P_[lb].lock_ik_y = P_[lb].lock_ik_z = True
    return c


ES = empty('alvo_filho'); SEED = [float(v) for v in os.environ.get('SEEDS', '-55,60,-70').split(',')]
rotw('upperarm01.L', 'Y', SEED[0], PS); rotw('upperarm01.L', 'Z', SEED[1], PS); rotw('lowerarm01.L', 'X', SEED[2], PS)
ikS = add_ik(rigS, 'lowerarm02.L', ES, 'L')
for nm in ('lowerarm02.L', 'wrist.L'): PS[nm].rotation_mode = 'XYZ'
SON_F = fingers(PS, 'L', (0.7, 0.95, 0.6), (0.25, 0.2, 0.3))
camdir = (CAM0 - GP); NPREF = (camdir - AXF * camdir.dot(AXF)).normalized(); NPREF = (NPREF + Vector((0, 0, -0.6)) - AXF * Vector((0, 0, -0.6)).dot(AXF)).normalized()


def son_state(x):
    ES.location = GP + Vector(x[0:3]) * 0.05; PS['lowerarm02.L'].rotation_euler = (0, math.remainder(x[3] * 0.6, 2 * math.pi), 0); PS['wrist.L'].rotation_euler = (x[4] * 0.5, 0, x[5] * 0.5); vl.update()
    wh, kM, kI, hd, rd = hand_axes(PS, 'L'); pn = palm_normal(PS, 'L'); r3 = MS.to_3x3()
    pc = MS @ ((wh + kM) / 2 + pn * 0.014 + hd * 0.012); hdw = (r3 @ hd).normalized(); pnw = (r3 @ pn).normalized()
    q = pc - GP; al = q.dot(AXF); pp = q - AXF * al; d = pp.length; nd = pp / max(d, 1e-6)
    return d, al, nd, hdw, pnw


def son_cost(x):
    d, al, nd, hdw, pnw = son_state(x)
    return ((d - RF - 0.004) ** 2 + al ** 2) * 4e3 + (1 + pnw.dot(nd)) * 1.2 + hdw.dot(AXF) ** 2 * 0.8 + (1 - nd.dot(NPREF)) * 0.35 + 0.05 * (max(0, abs(x[4] * 0.5) - 0.7) ** 2 + max(0, abs(x[5] * 0.5) - 0.5) ** 2) * 10


if 'son' not in SOL:
    from scipy.optimize import minimize
    best = None
    for tw0 in np.linspace(-5, 5, 9):
        r_ = minimize(son_cost, np.array([0.5, -1.0, -0.8, tw0, 0, 0]), method='Nelder-Mead', options={'maxfev': 260, 'xatol': 1e-3, 'fatol': 1e-6})
        if best is None or r_.fun < best.fun: best = r_
    best = minimize(son_cost, best.x, method='Nelder-Mead', options={'maxfev': 700, 'xatol': 1e-4, 'fatol': 1e-8})
    SOL['son'] = [float(v) for v in best.x]; print('pegada', round(best.fun, 4), [round(v, 3) for v in best.x])
d_, al_, nd_, hdw_, pnw_ = son_state(SOL['son']); print('pegada: dist', round(d_ - RF, 4), 'ao longo', round(al_, 4), 'palma', round(pnw_.dot(nd_), 3), 'mao x eixo', round(hdw_.dot(AXF), 3))
ES2 = empty('alvo_filho_tremor'); ES2.parent = ES; ikS.target = ES2; vl.update()
ES_C = ES.location.copy(); SON_TW = tuple(PS['lowerarm02.L'].rotation_euler); SON_WR = tuple(PS['wrist.L'].rotation_euler)
# dedos dele fecham ate encostar no braco dela; o polegar da a volta pelo outro lado
BC = (0.7, 0.95, 0.6)
if 'sonf' not in SOL:
    SOL['sonf'] = {}
    for f in range(2, 6):
        bestf = None
        for k in np.linspace(0.15, 1.6, 30):
            for j in (1, 2, 3): nm = f'finger{f}-{j}.L'; setcurl(PS, nm, AX[(id(PS), nm)], BC[j - 1] * k)
            vl.update(); tip = MS @ PS[f'finger{f}-3.L'].tail; q = tip - GP; q -= AXF * q.dot(AXF); e_ = abs(q.length - RF - 0.0075)
            if bestf is None or e_ < bestf[0]: bestf = (e_, float(k))
        SOL['sonf'][str(f)] = bestf[1]
        for j in (1, 2, 3): nm = f'finger{f}-{j}.L'; setcurl(PS, nm, AX[(id(PS), nm)], BC[j - 1] * bestf[1])
    bestf = None; names = [f'finger1-{j}.L' for j in (1, 2, 3)]
    for c1 in np.linspace(0, 1.1, 9):
        for c2 in np.linspace(0, 0.9, 6):
            for c3 in np.linspace(0, 0.9, 5):
                for nm, c in zip(names, (c1, c2, c3)): setcurl(PS, nm, AX[(id(PS), nm)], c)
                vl.update(); tip = MS @ PS[names[2]].tail; q = tip - GP; al2 = q.dot(AXF); q -= AXF * al2; e_ = (q.length - RF - 0.008) ** 2 * 1e4 + 0.5 * (q.normalized().dot(nd_)) + max(0, abs(al2) - 0.05) * 20
                if bestf is None or e_ < bestf[0]: bestf = (e_, (float(c1), float(c2), float(c3)))
    SOL['sont'] = bestf[1]; print('dedos dele', SOL['sonf'], 'polegar', bestf)
for f in range(2, 6):
    for j in (1, 2, 3): nm = f'finger{f}-{j}.L'; setcurl(PS, nm, AX[(id(PS), nm)], BC[j - 1] * SOL['sonf'][str(f)])
for j in (1, 2, 3): nm = f'finger1-{j}.L'; setcurl(PS, nm, AX[(id(PS), nm)], SOL['sont'][j - 1])
vl.update()
ER = empty('alvo_mae_dir', Wr); bone_parent(ER, 'wrist.L', rigS)

# ---------- braco esquerdo da mae por alvo ----------
apply_pose(P['parada']); rig.location = (0, 0, 0); vl.update(); L_LADO = PB['wrist.L'].head.copy()
RYR = RYC - 0.03; RYF = -0.22
wl = lambda x, y, z: Vector((x, y - RYR, z))   # ponto do mundo (visto pela lente) no espaco do esqueleto dela
LP = {
    'lado': L_LADO,
    'alto': wl(0.13, -0.40, 1.50), 'altoA': wl(0.10, -0.42, 1.52), 'altoB': wl(0.16, -0.40, 1.49),
    'aponta': wl(0.09, -0.50, 1.44), 'aponta2': wl(0.07, -0.55, 1.47),
    'baixo': wl(0.15, -0.40, 1.31), 'baixo2': wl(0.14, -0.43, 1.34),
    'quadril': Vector((shL.x + 0.07, shL.y - 0.03, 0.62 * HT)), 'costas': Vector((shL.x - 0.03, shL.y + 0.17, 0.6 * HT)),
    'reserva': wl(0.09, -0.40, 1.44), 'reservaB': wl(0.08, -0.42, 1.47), 'arma2': wl(0.16, -0.26, 1.58),
}
LP['bate2'] = (CAM0 + FWD * 0.24 + RGT * 0.05 + UPV * 0.05) - Vector((0, RYF, 0))
EL = empty('alvo_mae_esq', L_LADO); EL.parent = rig
ikR = add_ik(rig, 'lowerarm02.R', ER, 'R'); ikL = add_ik(rig, 'lowerarm02.L', EL, 'L'); ikR.influence = 0; ikL.influence = 0
PB['wrist.L'].rotation_mode = 'XYZ'; LB = ['upperarm01.L', 'upperarm02.L', 'lowerarm01.L', 'lowerarm02.L']
for b_ in LB: PB[b_].rotation_mode = 'QUATERNION'
# cotovelo esquerdo para baixo (antebraco em pe: a mao gesticula ao lado do rosto, sem cruzar na frente dele)
POLE = empty('polo_esq', (shL.x + 0.03, shL.y - 0.3, shL.z - 0.5)); POLE.parent = rig; ikL.pole_target = POLE
if 'polo' not in SOL:
    apply_pose(P['frente']); rig.location = (0, RYR, 0); EL.location = LP['alto']; ikL.influence = 1; bestP = None
    for a_ in range(-180, 180, 15):
        ikL.pole_angle = math.radians(a_); vl.update(); err = (PB['wrist.L'].head - LP['alto']).length; z_ = PB['lowerarm01.L'].head.z + err * 5
        if bestP is None or z_ < bestP[0]: bestP = (z_, a_, round(err, 4))
    SOL['polo'] = bestP[1]; print('polo', bestP); ikL.influence = 0
ikL.pole_angle = math.radians(SOL['polo'])


# o IK trava a torcao do antebraco: para torcer, congela o braco resolvido em rotacoes diretas e gira o osso por cima
def freezeL():
    ikL.influence = 1; vl.update(); loc = {b_: rig.convert_space(pose_bone=PB[b_], matrix=PB[b_].matrix, from_space='POSE', to_space='LOCAL') for b_ in LB}; ikL.influence = 0
    for b_ in LB: PB[b_].matrix_basis = loc[b_]
    vl.update(); return loc


def twistL(frz, deg): PB['lowerarm02.L'].matrix_basis = frz['lowerarm02.L'] @ Matrix.Rotation(math.radians(deg), 4, 'Y')
def unfreezeL():
    for b_ in LB: PB[b_].matrix_basis = Matrix.Identity(4)
    PB['wrist.L'].rotation_euler = (0, 0, 0)


sole_n = lambda: (ch2.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized(); sole_c = lambda: ch2.matrix_world @ Vector((0, 0.15, 0))
if 'TWR' not in SOL:   # chinelo reserva erguido: face de cima virada para a lente
    apply_pose(P['calma']); rig.location = (0, RYC - 0.04, 0); EL.location = LP['reserva']; fingers(PB, 'L', GRIP_F, GT_L); frz = freezeL(); bestT = None
    for tw in range(-180, 180, 15):
        twistL(frz, tw); vl.update(); sc_ = sole_n().dot(-FWD)
        if bestT is None or sc_ > bestT[0]: bestT = (sc_, tw)
    SOL['TWR'] = bestT[1]; print('torcao reserva', bestT); unfreezeL()
if 'fimL' not in SOL:  # golpe final: punho dobra para a sola ficar de frente para a lente, no meio do quadro
    apply_pose(P['fim']); rig.location = (0, RYF, 0); EL.location = LP['bate2']; fingers(PB, 'L', GRIP_F, GT_L); frz = freezeL(); bestT = None; PC = CAM0 + FWD * 0.15 + UPV * 0.01
    for tw in range(-180, 180, 30):
        for wx in (-70, -35, 0, 35, 70):
            for wz in (-70, -35, 0, 35, 70):
                twistL(frz, tw); PB['wrist.L'].rotation_euler = (math.radians(wx), 0, math.radians(wz)); vl.update(); sc_ = abs(sole_n().dot(FWD)) - 0.15 * (abs(wx) + abs(wz)) / 140
                if bestT is None or sc_ > bestT[0]: bestT = (sc_, tw, wx, wz)
    for it in range(6):
        unfreezeL(); frz = freezeL(); twistL(frz, bestT[1]); PB['wrist.L'].rotation_euler = (math.radians(bestT[2]), 0, math.radians(bestT[3])); vl.update(); err = PC - sole_c()
        if it < 5: EL.location = EL.location + err
    print('golpe final', bestT, 'erro centro', round(err.length, 3)); SOL['fimL'] = dict(tw=bestT[1], wx=bestT[2], wz=bestT[3], el=[float(v) for v in EL.location]); unfreezeL(); fingers(PB, 'L', (0, 0, 0), (0, 0, 0))
LP['bate2'] = Vector(SOL['fimL']['el']); TWL = math.radians(SOL['fimL']['tw']); TWR = math.radians(SOL['TWR']); WFL = (math.radians(SOL['fimL']['wx']), 0, math.radians(SOL['fimL']['wz']))
ikL.influence = 0

# ---------- chaves ----------
KEYS = [(0, 'parada', 0), (T0, 'parada', 0), (T0 + 0.42, 'ergue', -0.03), (T0 + 0.6, 'sacodeA', -0.05), (T0 + 0.78, 'sacodeB', -0.07), (T0 + 0.96, 'sacodeA', -0.09), (T0 + 1.14, 'sacodeB', -0.1), (T0 + 1.32, 'sacodeA', -0.11), (T0 + 1.5, 'ergue', -0.12),
        (T0 + 1.8, 'arma', -0.1), (TC - 0.02, 'pega', RYC), (2.62, 'pega', RYC), (2.95, 'olha_mao', RYC), (3.4, 'olha_mao', RYC), (3.72, 'choque', RYC + 0.01),
        (4.3, 'choque', RYC), (5.2, 'encara', RYC - 0.05), (5.5, 'tras', RYC), (6.0, 'frenteE', RYC - 0.02), (6.5, 'tras', RYC), (6.75, 'cima', RYC), (7.15, 'frenteD', RYC - 0.03), (7.6, 'frenteE', RYC - 0.03),
        (7.85, 'frente', RYC - 0.04), (8.5, 'encara', RYC - 0.06), (8.9, 'olha_mao', RYC - 0.03), (9.5, 'encara', RYC - 0.05), (9.85, 'tras', RYC), (10.4, 'frenteD', RYC - 0.03), (10.9, 'frenteE', RYC - 0.03), (11.4, 'cima', RYC - 0.01), (12.0, 'encara', RYC - 0.06),
        (12.3, 'frente', RYC - 0.04), (12.7, 'frenteD', RYC - 0.05), (13.1, 'frenteE', RYC - 0.05), (13.5, 'frenteD', RYC - 0.06), (13.9, 'encara', RYC - 0.07),
        (14.3, 'encara', RYC - 0.07), (14.9, 'seca', RYC - 0.02), (16.1, 'seca', RYC - 0.02), (16.6, 'calma', RYC - 0.03), (17.4, 'calma', RYC - 0.04), (18.0, 'calma', RYC - 0.05), (18.3, 'tras', RYC - 0.02), (18.75, 'fim', RYF)]
KEYS = [(sh(t), n_, r_) for t, n_, r_ in KEYS]
prevq = {}
for t, name, ry in KEYS:
    apply_pose(P[name])
    for b in CTRL:
        q = PB[b].rotation_quaternion.copy()
        if b in prevq and prevq[b].dot(q) < 0: q.negate(); PB[b].rotation_quaternion = q
        prevq[b] = q; PB[b].keyframe_insert('rotation_quaternion', frame=fr(t))
    rig.location = (0, ry, 0); rig.keyframe_insert('location', frame=fr(t))
# braco direito dela preso na mao dele a partir da pegada
for t, v in ((0, 0), (TC - 0.06, 0), (TC, 1)): ikR.influence = v; ikR.keyframe_insert('influence', frame=fr(t))
# mao dele: sobe de fora do quadro, pega, cede um pouco com o impacto e com os puxoes dela
LOW = MSi @ Vector((-0.27, -0.86, 1.12)) if False else Vector((-0.27, -0.86, 1.12)); jolt = lambda dx, dy, dz: ES_C + Vector((dx, dy, dz))
SK = [(0, LOW), (TC - 0.24, LOW), (TC - 0.02, ES_C), (TC + 0.07, jolt(0.004, -0.035, -0.022)), (TC + 0.3, jolt(0, -0.008, -0.004)), (3.4, ES_C), (5.2, jolt(0.01, -0.012, -0.006)), (5.55, jolt(-0.012, 0.012, 0.012)), (6.0, jolt(0.012, -0.01, -0.01)), (6.5, jolt(-0.008, 0.01, 0.008)),
      (7.15, jolt(0.015, -0.012, 0.004)), (7.6, jolt(-0.012, 0.004, -0.008)), (8.5, jolt(0.006, -0.018, -0.006)), (8.9, jolt(-0.004, 0.014, 0.016)), (9.5, jolt(0.008, -0.014, -0.008)), (9.85, jolt(-0.012, 0.014, 0.01)), (10.4, jolt(0.014, -0.012, -0.004)), (10.9, jolt(-0.014, -0.004, 0.006)),
      (11.4, jolt(0.004, 0.012, 0.014)), (12.0, jolt(0.008, -0.018, -0.008)), (12.7, jolt(0.014, -0.012, 0.004)), (13.1, jolt(-0.012, -0.012, -0.004)), (13.5, jolt(0.012, -0.016, 0.004)), (13.9, jolt(0, -0.02, -0.006)), (14.9, jolt(0, -0.004, 0)), (18.0, jolt(0, -0.008, -0.002)), (18.3, jolt(-0.006, 0.01, 0.008)), (18.75, jolt(0.004, -0.03, -0.012))]
SK = [(sh(t), v) for t, v in SK]
for t, v in SK: ES.location = v; ES.keyframe_insert('location', frame=fr(t))
PS['lowerarm02.L'].rotation_euler = SON_TW; PS['wrist.L'].rotation_euler = SON_WR
for f in range(fr(sh(16.75)), fr(TS) + 1):
    t = (f - 1) / FPS; g_ = sm((t - sh(16.75)) / 0.5) * (1 - sm((t - (TS - 0.25)) / 0.2)) * 0.0032
    ES2.location = (g_ * math.sin(2 * math.pi * 11 * t), g_ * 0.5 * math.sin(2 * math.pi * 13 * t + 1), g_ * math.sin(2 * math.pi * 9.5 * t + 2)); ES2.keyframe_insert('location', frame=f)
ES2.location = (0, 0, 0); ES2.keyframe_insert('location', frame=1)
# olhar: (tempo, para o lado [+ = mao presa], para cima)
GZ = [(0, 0, 0), (2.7, 0, 0), (2.9, 20, 8), (3.4, 20, 8), (3.6, 0, 0), (8.75, 0, 0), (8.9, 18, 6), (9.2, 0, 0), (14.9, 0, 0), (15.25, 22, 4), (15.75, 22, 4), (15.95, 0, 0), (16.3, 0, 0), (16.5, -14, 0), (16.75, 0, 0), (END, 0, 0)]
apply_pose([]); GS_ = float(os.environ.get('GZS', '-1'))
for b in EYB: PB[b].rotation_mode = 'QUATERNION'
for t, yw, pt in GZ:
    for b in EYB:
        PB[b].matrix_basis = Matrix.Identity(4); rotw(b, 'Z', GS_ * yw); rotw(b, 'X', -pt); PB[b].keyframe_insert('rotation_quaternion', frame=fr(t))
# braco esquerdo dela: gestos
LK = [(5.25, 'lado', 'O'), (5.6, 'alto', 'O'), (5.78, 'altoA', 'O'), (5.96, 'altoB', 'O'), (6.14, 'altoA', 'O'), (6.32, 'altoB', 'O'), (6.5, 'alto', 'O'),
      (6.7, 'aponta', 'O'), (6.88, 'baixo2', 'O'), (7.06, 'aponta', 'O'), (7.24, 'baixo2', 'O'), (7.42, 'aponta', 'O'), (7.6, 'baixo2', 'O'),
      (7.9, 'aponta', 'P'), (8.15, 'aponta2', 'P'), (8.4, 'aponta', 'P'), (8.65, 'aponta2', 'P'), (9.0, 'aponta', 'P'), (9.5, 'aponta2', 'P'),
      (9.9, 'baixo', 'O'), (10.4, 'baixo2', 'O'), (10.8, 'baixo', 'O'), (11.1, 'alto', 'O'), (11.3, 'altoA', 'O'), (11.5, 'altoB', 'O'), (11.7, 'altoA', 'O'), (11.9, 'altoB', 'O'), (12.1, 'alto', 'O'),
      (12.35, 'altoA', 'P'), (12.5, 'altoB', 'P'), (12.65, 'altoA', 'P'), (12.8, 'altoB', 'P'), (12.95, 'altoA', 'P'), (13.1, 'altoB', 'P'), (13.25, 'altoA', 'P'), (13.4, 'altoB', 'P'), (13.55, 'altoA', 'P'), (13.85, 'aponta2', 'P'), (14.3, 'aponta2', 'P'),
      (14.95, 'quadril', 'O'), (16.3, 'quadril', 'O'), (16.85, 'costas', 'G'), (17.15, 'costas', 'G'), (17.55, 'reserva', 'G'), (17.75, 'reservaB', 'G'), (17.95, 'reserva', 'G'), (18.15, 'reservaB', 'G'), (18.42, 'arma2', 'G'), (18.75, 'bate2', 'G')]
LK = [(sh(t), p_, f_) for t, p_, f_ in LK]
FSET = {'O': FL_OPEN, 'P': FL_POINT, 'G': FL_GRIP}
for nm in FL_OPEN: PB[nm].rotation_mode = 'XYZ'
for t, v in ((0, 0), (5.25, 0), (5.45, 1)): ikL.influence = v; ikL.keyframe_insert('influence', frame=fr(t))
EL.location = LP['lado']; EL.keyframe_insert('location', frame=1)
for t, pos, fs in LK:
    EL.location = LP[pos]; EL.keyframe_insert('location', frame=fr(t))
    for nm, e in FSET[fs].items(): PB[nm].rotation_euler = e; PB[nm].keyframe_insert('rotation_euler', frame=fr(t))
for nm, e in FL_OPEN.items(): PB[nm].rotation_euler = e; PB[nm].keyframe_insert('rotation_euler', frame=1)
for t, v in ((0, (0, 0, 0)), (sh(18.42), (0, 0, 0)), (TS, WFL)): PB['wrist.L'].rotation_euler = v; PB['wrist.L'].keyframe_insert('rotation_euler', frame=fr(t))
for o in (ch2, ch2.children[0]):
    for t, v in ((0, True), (sh(16.95), True), (sh(17.0), False)): o.hide_render = v; o.keyframe_insert('hide_render', frame=fr(t))

# ---------- rosto: emocao + boca pela voz ----------
import soundfile as sf
ENV = np.zeros(NF + 2); PUR = np.zeros(NF + 2)
for k_, t_ in TL.items():
    if not k_.startswith('m'): continue
    x, sr = sf.read(f'{ROOT}/audio/{k_}.wav'); x = x / (np.abs(x).max() + 1e-6); hop = int(sr * TOM[k_] / FPS)
    for i in range(0, len(x), hop):
        seg = x[i:i + hop]; f = fr(t_) + i // hop
        if f > NF or len(seg) < 64: continue
        e = float(np.sqrt(np.mean(seg ** 2))); sp_ = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); fq = np.fft.rfftfreq(len(seg), 1 / sr); cz = float((sp_ * fq).sum() / (sp_.sum() + 1e-9))
        ENV[f] = e; PUR[f] = min(1, max(0, (1500 - cz) / 700))
ENV = ENV / (ENV.max() + 1e-6)
Z = dict.fromkeys(EXPR, 0.0)
def st(**kw): d = dict(Z); d.update({k.replace('_', '-'): v for k, v in kw.items()}); return d
both = lambda name, v, v2=None: {f'{name[0]}_left_{name[1]}': v, f'{name[0]}_right_{name[1]}': v if v2 is None else v2}
EMO = {
    'fria': st(**both(('eyebrows', 'down'), 0.8), **both(('eye', 'opened_up'), 0.45), mouth_compression=0.7),
    'brava': st(**both(('eyebrows', 'down'), 1.0), **both(('eye', 'opened_up'), 1.0), **both(('nose', 'elevation'), 0.6)),
    'choque': st(**both(('eyebrows', 'up'), 1.0), **both(('eye', 'opened_up'), 1.0), mouth_open=0.6, mouth_pursing=0.25),
    'incredula': st(eyebrows_left_up=0.95, eyebrows_right_down=0.7, eye_left_opened_up=0.9, eye_right_opened_up=0.35, nose_left_elevation=0.3),
    'seca': st(eyebrows_left_down=0.7, eyebrows_right_up=0.75, eyebrows_right_extern_up=0.6, **both(('eye', 'slit'), 0.55), mouth_compression=1.0),
    'calma': st(**both(('eyebrows', 'inner_up'), 0.75), **both(('eyebrows', 'extern_up'), 0.35), **both(('eye', 'slit'), 0.42), mouth_corner_puller=1.0),
}
EK = [(sh(t), n_) for t, n_ in [(0, 'fria'), (T0 + 0.1, 'brava'), (TC, 'brava'), (TC + 0.12, 'choque'), (3.6, 'choque'), (3.85, 'incredula'), (5.3, 'incredula'), (5.5, 'brava'), (13.95, 'brava'), (14.3, 'seca'), (16.15, 'seca'), (16.45, 'calma'), (18.2, 'calma'), (18.4, 'brava'), (18.77, 'brava')]]
BLINK = [0.22, 1.95, 3.05, 4.5, 6.55, 8.0, 9.7, 11.2, 12.1, 14.6, 15.0, 16.85, 17.9]
MOUTH = ('mouth-open', 'mouth-retraction', 'mouth-upward-retraction', 'mouth-depression', 'mouth-compression', 'mouth-pursing', 'mouth-corner-puller')
def setk(name, f, v):
    for ob in (FACE if name in MOUTH else FACE[:1]):
        kb = ob.data.shape_keys.key_blocks['x-' + name]; kb.value = v; kb.keyframe_insert('value', frame=f)
for f in range(1, NF + 1):
    t = (f - 1) / FPS; i = max(k for k in range(len(EK)) if EK[k][0] <= t); j = min(i + 1, len(EK) - 1); a, b_ = EMO[EK[i][1]], EMO[EK[j][1]]
    u = 0 if j == i else min(1, max(0, (t - EK[i][0]) / max(1e-6, EK[j][0] - EK[i][0]))); u = u * u * (3 - 2 * u); v = {k: a[k] * (1 - u) + b_[k] * u for k in Z}
    e = float(ENV[f]); yell = min(1, max(0, (t - (TS - 0.3)) / 0.25))
    if e > 0.04 or yell > 0:
        mo = max(0.12 + 0.8 * e ** 0.6, 0.95 * yell); pu = float(PUR[f]) * 0.5 * (1 - yell)
        v['mouth-open'] = mo * (1 - 0.35 * pu); v['mouth-compression'] = 0.0; v['mouth-pursing'] = pu; v['mouth-retraction'] = 0.55 * min(1, mo * 1.4) * (1 - pu); v['mouth-upward-retraction'] = max(v['mouth-upward-retraction'], 0.5 * min(1, mo * 1.4) * (1 - pu)); v['mouth-depression'] = 0.25 * mo
    if any(abs(t - bt) < 0.05 for bt in BLINK):
        for s_ in ('left', 'right'): v[f'eye-{s_}-closure'] = 1.0; v[f'eye-{s_}-opened-up'] = 0.0
    tq = max(0, math.sin(2 * math.pi * 6.5 * t)) ** 2 if (15.3 < t < 15.6 or 15.95 < t < 16.2 or 16.42 < t < 16.6) else 0   # tique nervoso no olho
    if tq: v['eye-left-closure'] = max(v['eye-left-closure'], 0.6 * tq); v['eyebrows-left-down'] = min(1, v['eyebrows-left-down'] + 0.3 * tq)
    for k, val in v.items(): setk(k, f, val)

# ---------- cozinha, luz e camera ----------
before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=ROOT + '/kitchen.glb'); DY = -0.74
for o in set(bpy.data.objects) - before:
    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o); continue
    if o.parent is None: o.location.y += DY
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.62, 0.95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = float(os.environ.get('MUNDO', '0.02'))
# ---------- as "12 palavras" na cozinha: variacao de cor, relevo, rugosidade, vidro, vapor, lampada e janela acesas ----------
def rico(m):
    nt = m.node_tree; p = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if p is None or m.get('rico'): return
    m['rico'] = 1; tc = nt.nodes.new('ShaderNodeTexCoord'); base = p.inputs['Base Color']; colr = tuple(base.default_value[:3]); lum = sum(colr) / 3; img = base.links[0].from_node if base.links else None
    n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 9; n1.inputs['Detail'].default_value = 6; nt.links.new(tc.outputs['Object'], n1.inputs['Vector'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 140; n2.inputs['Detail'].default_value = 3; nt.links.new(tc.outputs['Object'], n2.inputs['Vector'])
    bp_ = nt.nodes.new('ShaderNodeBump'); bp_.inputs['Distance'].default_value = 0.002; rr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(n1.outputs['Fac'], rr.inputs[0]); nt.links.new(rr.outputs[0], p.inputs['Roughness'])
    if img is not None:      # piso e azulejo com imagem: brilho de ceramica e relevo do rejunte
        rr.inputs[3].default_value = 0.1; rr.inputs[4].default_value = 0.38; bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(img.outputs[0], bw.inputs[0]); bp_.inputs['Strength'].default_value = 0.35; nt.links.new(bw.outputs[0], bp_.inputs['Height'])
    else:
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0; mx.inputs[6].default_value = (*colr, 1)
        cr = nt.nodes.new('ShaderNodeMapRange'); cr.inputs[3].default_value = 0.5 if lum > 0.3 else 0.8; cr.inputs[4].default_value = 0.82 if lum > 0.3 else 1.15; nt.links.new(n1.outputs['Fac'], cr.inputs[0]); nt.links.new(cr.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], base)
        r0 = p.inputs['Roughness'].default_value; liso = lum > 0.75 or lum < 0.06    # geladeira, louca, fogao: mais polidos
        rr.inputs[3].default_value = 0.14 if liso else max(0.25, r0 - 0.3); rr.inputs[4].default_value = 0.4 if liso else min(0.9, r0 + 0.05); bp_.inputs['Strength'].default_value = 0.08 if liso else 0.3; nt.links.new(n2.outputs['Fac'], bp_.inputs['Height'])
    nt.links.new(bp_.outputs['Normal'], p.inputs['Normal'])


def emite(name, colr, forca): m = pmat(name, (0, 0, 0), 0.5, **{'Emission Color': (*colr, 1), 'Emission Strength': forca}); return m
KOB = [o for o in set(bpy.data.objects) - before if o.type == 'MESH']; nlamp = njan = 0
for o in KOB:
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; mn = Vector([min(p_[i] for p_ in bb) for i in range(3)]); mxv = Vector([max(p_[i] for p_ in bb) for i in range(3)]); d_ = mxv - mn
    if mn.z > 2.45 and d_.z < 0.1 and d_.x < 0.6: o.data.materials.clear(); o.data.materials.append(emite('lampada', (1, 0.78, 0.5), 8)); nlamp += 1; continue        # plafon aceso
    if d_.x > 0.6 and d_.z > 0.4 and d_.y < 0.06 and 1.2 < mn.z < 1.4 and mn.y > 2.3: o.data.materials.clear(); o.data.materials.append(emite('janela', (0.1, 0.28, 1), 2.2)); njan += 1; continue   # fim de tarde la fora
    for m in o.data.materials:
        if m and m.use_nodes: rico(m)
if not njan:
    bpy.ops.mesh.primitive_plane_add(size=1); jn = vl.objects.active; jn.data.materials.append(emite('janela', (0.3, 0.5, 1), 2.2)); jn.matrix_world = Matrix.Translation((-0.5, 3.2 + DY, 1.6)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Diagonal((0.92, 0.66, 1, 1))
print('cozinha rica:', len(KOB), 'pecas, lampadas', nlamp, 'janelas', njan)
vd = pmat('vidro', (0.9, 0.97, 1), 0.02, **{'Transmission Weight': 1.0, 'IOR': 1.45})
for x_, h_ in ((-0.14, 0.12), (-0.24, 0.1), (0.52 - 0.9, 0.15)):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.034, depth=h_, vertices=32, location=(x_, 2.84 + DY, 0.9 + h_ / 2)); cp = vl.objects.active; cp.data.materials.append(vd)
    for p_ in cp.data.polygons: p_.use_smooth = True
# vapor subindo da panela (plano transparente com ruido que sobe)
vm = bpy.data.materials.new('vapor'); vm.use_nodes = True; nt = vm.node_tree; nt.nodes.clear(); out_ = nt.nodes.new('ShaderNodeOutputMaterial'); mxs = nt.nodes.new('ShaderNodeMixShader'); tr_ = nt.nodes.new('ShaderNodeBsdfTransparent'); em_ = nt.nodes.new('ShaderNodeEmission')
em_.inputs['Color'].default_value = (1, 0.96, 0.9, 1); em_.inputs['Strength'].default_value = 1.6; tc = nt.nodes.new('ShaderNodeTexCoord'); mp_ = nt.nodes.new('ShaderNodeMapping'); nz_ = nt.nodes.new('ShaderNodeTexNoise'); nz_.inputs['Scale'].default_value = 7; nz_.inputs['Detail'].default_value = 5
nt.links.new(tc.outputs['Object'], mp_.inputs['Vector']); nt.links.new(mp_.outputs['Vector'], nz_.inputs['Vector']); r1 = nt.nodes.new('ShaderNodeMapRange'); r1.inputs[1].default_value = 0.42; r1.inputs[2].default_value = 0.8; nt.links.new(nz_.outputs['Fac'], r1.inputs[0])
sp_ = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['UV'], sp_.inputs[0])
def mth(op, a_, b_=None):
    n_ = nt.nodes.new('ShaderNodeMath'); n_.operation = op
    for i_, v_ in enumerate((a_, b_)):
        if v_ is None: continue
        if isinstance(v_, (int, float)): n_.inputs[i_].default_value = v_
        else: nt.links.new(v_, n_.inputs[i_])
    return n_.outputs[0]
ux = mth('MULTIPLY', mth('MULTIPLY', sp_.outputs[0], mth('SUBTRACT', 1.0, sp_.outputs[0])), 4.0); uy = mth('MULTIPLY', mth('SUBTRACT', 1.0, sp_.outputs[1]), mth('MINIMUM', mth('MULTIPLY', sp_.outputs[1], 5.0), 1.0))
fac = mth('MULTIPLY', mth('MULTIPLY', mth('MULTIPLY', r1.outputs[0], ux), uy), float(os.environ.get('VAPOR', '0.85')))
nt.links.new(fac, mxs.inputs[0]); nt.links.new(tr_.outputs[0], mxs.inputs[1]); nt.links.new(em_.outputs[0], mxs.inputs[2]); nt.links.new(mxs.outputs[0], out_.inputs['Surface'])
for f_ in (1, NF): mp_.inputs['Location'].default_value = (0, 0, -0.32 * (f_ - 1) / FPS); mp_.inputs['Location'].keyframe_insert('default_value', frame=f_)
for ang in (0, 55):
    bpy.ops.mesh.primitive_plane_add(size=1); vp = vl.objects.active; vp.data.materials.append(vm); vp.visible_shadow = False
    vp.matrix_world = Matrix.Translation((-0.76, 1.9 + DY, 1.62)) @ Matrix.Rotation(math.radians(ang), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Diagonal((0.5, 1.15, 1, 1))
for x0, x1, y0, y1 in ((-0.03, 0.43, 2.99, 2.99), (-0.91, -0.91, 1.83, 3.2)):      # fita de luz quente embaixo dos armarios
    bpy.ops.mesh.primitive_cube_add(size=1); ft = vl.objects.active; ft.data.materials.append(emite('fita', (1, 0.6, 0.28), 16))
    ft.matrix_world = Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2 + DY, 1.712)) @ Matrix.Diagonal((max(0.012, x1 - x0), max(0.012, y1 - y0), 0.008, 1))
sc.cycles.use_fast_gi = True; sc.cycles.fast_gi_method = 'REPLACE'; sc.cycles.ao_bounces_render = 2; w.light_settings.distance = 1.0; w.light_settings.ao_factor = 1.0
try: sc.view_settings.look = os.environ.get('LOOK', 'AgX - High Contrast')
except Exception as e_: print('look', e_)
sc.view_settings.exposure = float(os.environ.get('EXPO', '-0.2'))
def area(name, loc, look, size, watts, color):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = watts; d.color = color; o = bpy.data.objects.new(name, d); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
LZ = float(os.environ.get('LUZ', '1'))
area('teto', (0.1, 1.7 + DY, 2.5), (0.1, 1.7 + DY, 0), 0.9, 6 * LZ, (1, 0.74, 0.5)); area('frente', (-0.75, -0.55, 1.95), (0, 0, 1.4), 0.6, float(os.environ.get('CHAVE', '21')) * LZ, (1, 0.87, 0.72))
area('contorno', (-0.7, 1.5, 2.1), (0, 0, 1.45), 0.45, 270 * LZ, (0.55, 0.74, 1)); area('contorno2', (1.0, 1.2, 1.9), (0, 0, 1.4), 0.45, 85 * LZ, (1, 0.66, 0.38)); area('enche', (0.9, -0.9, 1.3), (0, 0, 1.35), 1.2, 1.2 * LZ, (0.75, 0.85, 1))
pl = bpy.data.lights.new('cel', 'POINT'); pl.energy = 0.12; pl.shadow_soft_size = 0.06; po = bpy.data.objects.new('cel', pl); col.objects.link(po); po.location = (0.03, -0.8, 1.66)
FY = 2.61 + DY - 0.004   # frente da geladeira: imas, recado e desenho
for x_, z_, w_, h_, c_ in ((0.7, 1.52, 0.17, 0.22, (0.96, 0.95, 0.9)), (0.7, 1.645, 0.035, 0.035, (0.85, 0.1, 0.1)), (0.93, 1.6, 0.05, 0.05, (0.95, 0.75, 0.1)), (1.02, 1.48, 0.045, 0.06, (0.1, 0.5, 0.2)),
                           (0.95, 1.36, 0.11, 0.08, (0.98, 0.9, 0.45)), (1.12, 1.62, 0.04, 0.04, (0.1, 0.3, 0.75)), (0.66, 1.5, 0.05, 0.035, (0.2, 0.45, 0.85)), (0.74, 1.47, 0.045, 0.06, (0.9, 0.3, 0.2))):
    bpy.ops.mesh.primitive_plane_add(size=1); mg = vl.objects.active; mg.data.materials.append(pmat('ima', c_, 0.6)); mg.matrix_world = Matrix.Translation((x_, FY - (0.002 if w_ < 0.1 else 0), z_)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Diagonal((w_, h_, 1, 1))
cam = B.cam_at(CAM0, LOOK0, LENS); cam.rotation_mode = 'QUATERNION'
cam.data.dof.use_dof = os.environ.get('DOF', '1') == '1'; cam.data.dof.focus_object = FOC; cam.data.dof.aperture_fstop = float(os.environ.get('FSTOP', '2.8'))
nz = lambda t, s: math.sin(t * 1.7 + s) * 0.5 + math.sin(t * 3.1 + s * 2.3) * 0.3 + math.sin(t * 6.3 + s * 4.1) * 0.2
sm = lambda x: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, x)))
for f in range(1, NF + 1):
    t = (f - 1) / FPS; fl = sm((t - (TC - 0.3)) / 0.2) * (1 - sm((t - TC - 0.1) / 0.7)) * 0.6 + sm((t - (TS - 0.2)) / 0.2); sk = 0.65 + 1.9 * fl
    z1 = sm((t - (TC + 0.1)) / 0.14) * (1 - sm((t - 3.35) / 0.5)); z2 = sm((t - 14.5) / 2.0) * (1 - sm((t - sh(17.2)) / 0.16)); cam.data.lens = LENS + 2.6 * z1 + 5.5 * z2; cam.data.keyframe_insert('lens', frame=f)
    pos = CAM0 + Vector((nz(t * 1.5, 11) * 0.011 * sk, -0.07 * fl + nz(t * 1.3, 23) * 0.008 * sk, nz(t * 1.8, 17) * 0.01 * sk + 0.015 * fl))
    look = LOOK0 + Vector((nz(t * 2.1, 31) * 0.012 * sk, 0, nz(t * 2.6, 37) * 0.012 * sk + 0.05 * fl + 0.03 * z1 + 0.045 * z2))
    cam.location = pos; cam.rotation_quaternion = (look - pos).to_track_quat('-Z', 'Y'); cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)
sc.frame_start = 1; sc.frame_end = NF; print('quadros', NF)

if DBG == 'sobr':
    for f_ in (1, 60):
        sc.frame_set(f_); dg = bpy.context.evaluated_depsgraph_get(); eb = brow.evaluated_get(dg); cs = [brow.matrix_world @ v.co for v in eb.data.vertices]; c_ = sum(cs, Vector()) / len(cs)
        print('sobr', f_, len(cs), [round(v, 3) for v in c_], 'cabeca', [round(v, 3) for v in (rig.matrix_world @ PB['head'].tail)], [m.name + ':' + str(m.show_render) for m in brow.modifiers], brow.hide_render, brow.parent)
    sys.exit()
# ---------- vida no corpo: respiracao, balanco e a cabeca marcando a fala ----------
from mathutils import Euler
SB = ['spine03', 'spine02', 'neck01', 'head']; rec = {}; rd_ = math.radians
for f in range(1, NF + 1):
    sc.frame_set(f); rec[f] = {b_: PB[b_].rotation_quaternion.copy() for b_ in SB}
ES_ = np.convolve(ENV, np.ones(4) / 4, mode='same'); pq = {}
for f in range(1, NF + 1):
    t = (f - 1) / FPS; ac = 0.45 + 0.55 * sm((t - 5.3) / 0.4) * (1 - sm((t - 14.0) / 0.4)) - 0.25 * sm((t - 14.3) / 0.4) * (1 - sm((t - sh(16.4)) / 0.4)); e_ = float(ES_[f]); br = math.sin(2 * math.pi * (0.3 + 0.3 * ac) * t)
    add = {'spine02': Euler((rd_(0.8 * br), 0, 0)), 'spine03': Euler((rd_(0.7 * nz(t * 1.3, 5) * ac), rd_(0.8 * nz(t * 1.1, 9) * ac), rd_(0.7 * nz(t * 0.9, 13) * ac))),
           'neck01': Euler((rd_(-1.6 * e_), rd_(1.0 * nz(t * 1.7, 21) * ac), 0)), 'head': Euler((rd_(-3.4 * e_ + 1.2 * nz(t * 2.1, 3) * ac), rd_(1.8 * nz(t * 1.6, 7) * ac), rd_(1.5 * nz(t * 1.9, 17) * ac)))}
    for b_ in SB:
        q = rec[f][b_] @ add[b_].to_quaternion()
        if b_ in pq and pq[b_].dot(q) < 0: q.negate()
        pq[b_] = q; PB[b_].rotation_quaternion = q; PB[b_].keyframe_insert('rotation_quaternion', frame=f)
# ---------- braco esquerdo: do alvo (IK) para rotacoes diretas quadro a quadro + torcao do antebraco ----------
import time; t1 = time.time(); F0 = fr(5.2); sc.frame_set(F0 - 1); prevq = {b_: PB[b_].rotation_quaternion.copy() for b_ in LB}; bk = {}
for f in range(F0, NF + 1):
    sc.frame_set(f); bk[f] = {b_: rig.convert_space(pose_bone=PB[b_], matrix=PB[b_].matrix, from_space='POSE', to_space='LOCAL').to_quaternion() for b_ in LB}
PB['lowerarm02.L'].constraints.remove(ikL)
def tw_at(t):
    if t < sh(18.42): return TWR * sm((t - sh(16.6)) / 0.4)
    return TWR + math.remainder(TWL - TWR, 2 * math.pi) * sm((t - sh(18.42)) / (TS - sh(18.42)))
for f in range(F0, NF + 1):
    for b_ in LB:
        q = bk[f][b_]
        if b_ == 'lowerarm02.L': q = q @ Quaternion((0, 1, 0), tw_at((f - 1) / FPS))
        if prevq[b_].dot(q) < 0: q.negate()
        prevq[b_] = q; PB[b_].rotation_quaternion = q; PB[b_].keyframe_insert('rotation_quaternion', frame=f)
print('braco esquerdo assado em', round(time.time() - t1), 's')
# ---------- brincos balancando (pendulo amortecido puxado pela aceleracao da orelha) ----------
ep = {}; t1 = time.time()
for f in range(1, NF + 1):
    sc.frame_set(f); ep[f] = [(e_.matrix_world.translation.copy(), e_.matrix_world.to_3x3()) for e_ in ears]
for k_, e_ in enumerate(ears):
    e_.rotation_mode = 'QUATERNION'; q0 = e_.rotation_quaternion.copy(); W0i = EAR0[k_].inverted(); ax1 = (W0i @ Vector((1, 0, 0))).normalized(); ax2 = (W0i @ Vector((0, 1, 0))).normalized(); th = ph = dth = dph = 0.0
    for f in range(1, NF + 1):
        p0, p1, p2 = ep[max(1, f - 1)][k_][0], ep[f][k_][0], ep[min(NF, f + 1)][k_][0]; acc = (p0 - 2 * p1 + p2) * FPS * FPS; acc = acc * min(1, 25 / max(acc.length, 1e-6))
        ge = (ep[f][k_][1] @ EAR0[k_].inverted()).inverted() @ (Vector((0, 0, -9.8)) - acc); tt_, tp_ = math.atan2(ge.y, -ge.z), math.atan2(-ge.x, -ge.z)
        for _ in range(6):
            h_ = 1 / FPS / 6; dth += (260 * (tt_ - th) - 5.5 * dth) * h_; th += dth * h_; dph += (260 * (tp_ - ph) - 5.5 * dph) * h_; ph += dph * h_
        th = max(-1.0, min(1.0, th)); ph = max(-0.7, min(0.7, ph))
        e_.rotation_quaternion = q0 @ Quaternion(ax1, th) @ Quaternion(ax2, ph); e_.keyframe_insert('rotation_quaternion', frame=f)
print('brincos em', round(time.time() - t1), 's')
if os.environ.get('SALVA'): json.dump(SOL, open(CACHE, 'w'), indent=1); print('pose5.json salvo')
STEP = int(os.environ.get('STEP', '1') or 1)
frames = [int(v) for v in sys.argv[6].split(',')] if MODE == 'poses' else list(range(int(sys.argv[6]), int(sys.argv[7]) + 1))
import time; t0 = time.time()
for f in frames:
    if f > NF or (MODE == 'anim' and (f - 1) % STEP): continue
    fn = f'{OUTDIR}/{f:05d}.jpg'
    if MODE == 'anim' and os.path.exists(fn): continue
    sc.frame_set(f)
    sc.render.filepath = fn; bpy.ops.render.render(write_still=True); print('quadro', f, round(time.time() - t0), 's', flush=True)
    for dv in [d for d in DBG.split(',') if d and d != 'sobr']:
        vl.update(); hp = (rigS.matrix_world @ PS['wrist.L'].head) if dv.startswith('pega') else (rig.matrix_world @ PB['wrist.' + dv[3]].head)
        off = {'a': Vector((0.05, -0.3, 0.05)), 'b': Vector((-0.28, -0.1, 0.1)), 'c': Vector((0.1, 0.05, 0.32)), 'd': Vector((0.25, -0.18, -0.12)), 'e': Vector((0.02, 0.3, 0.06))}[dv[-1]]
        c2 = bpy.data.objects.get('dbgcam') or B.cam_at((0, 0, 0), (0, 1, 0), 32); c2.name = 'dbgcam'; c2.rotation_mode = 'QUATERNION'; c2.location = hp + off; c2.rotation_quaternion = (hp - c2.location).to_track_quat('-Z', 'Y'); sc.camera = c2
        sc.render.filepath = f'{OUTDIR}/{f:05d}_{dv}.jpg'; bpy.ops.render.render(write_still=True); sc.camera = cam
