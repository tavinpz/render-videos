"""Mecanismo de relogio que se monta sozinho (portfolio 3D da Tavin Digital). 100% codigo, Blender/Cycles.
uso: python3 relogio.py poses <w> <h> <amostras> <pasta> <q1,q2,...>"""
import sys, os, math, random
import bpy
from mathutils import Vector
W, H, SPP, OUT = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
QS = [int(q) for q in sys.argv[6].split(',')]
os.makedirs(OUT, exist_ok=True)
FPS, TOTAL = 24, 312
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
pi, tau = math.pi, math.tau
def clamp(x): return max(0., min(1., x))
def ss(a, b, x): x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10)
def out(a, b, x): x = clamp((x - a) / (b - a)); return 1 - (1 - x) ** 4
def mix(a, b, k): return a + (b - a) * k

# ---------- materiais ----------
def mat(name, cor, rough=.2, metal=1., aniso=0., bump=None, coat=0., radial=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if aniso:
        b.inputs['Anisotropic'].default_value = aniso
        t = nt.nodes.new('ShaderNodeTangent'); t.direction_type = 'RADIAL'; t.axis = 'Z'; L(t.outputs[0], b.inputs['Tangent'])
    tc = nt.nodes.new('ShaderNodeTexCoord'); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .01
    if bump == 'perlage':
        v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Randomness'].default_value = 0; v.inputs['Scale'].default_value = 3.6; v.voronoi_dimensions = '2D'
        s = nt.nodes.new('ShaderNodeMath'); s.operation = 'MULTIPLY'; s.inputs[1].default_value = 95
        c = nt.nodes.new('ShaderNodeMath'); c.operation = 'SINE'
        L(tc.outputs['Object'], v.inputs['Vector']); L(v.outputs['Distance'], s.inputs[0]); L(s.outputs[0], c.inputs[0]); L(c.outputs[0], bp.inputs['Height'])
        bp.inputs['Strength'].default_value = .16; L(bp.outputs[0], b.inputs['Normal'])
    elif bump == 'geneva':
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, .6)
        w = nt.nodes.new('ShaderNodeTexWave'); w.wave_profile = 'SAW'; w.inputs['Scale'].default_value = 1.6
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60
        L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], w.inputs['Vector']); L(w.outputs['Fac'], bp.inputs['Height'])
        bp.inputs['Strength'].default_value = 1.; bp.inputs['Distance'].default_value = .09; L(bp.outputs[0], b.inputs['Normal'])
    else:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 45; n.inputs['Detail'].default_value = 5
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rough * .9; r.inputs['To Max'].default_value = rough * 1.12
        L(tc.outputs['Object'], n.inputs['Vector']); L(n.outputs['Fac'], r.inputs['Value']); L(r.outputs[0], b.inputs['Roughness'])
    return m
OURO = mat('ouro', (.95, .62, .27), .2, aniso=.75)
OURO2 = mat('ouro polido', (1., .70, .36), .1)
ROSE = mat('rose', (.93, .50, .33), .2, aniso=.7)
ACO = mat('aco', (.74, .76, .79), .14)
ACOE = mat('aco escovado', (.70, .72, .76), .24, aniso=.8)
PLACA = mat('placa', (.60, .61, .64), .27, bump='perlage')
PONTE = mat('ponte', (.72, .73, .76), .2, bump='geneva')
AZUL = mat('aco azul', (.03, .075, .42), .16)
RUBI = mat('rubi', (.75, .008, .05), .06, metal=0., coat=1.)
RUBI.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .35
PRETO = mat('mesa', (.006, .007, .010), .42, metal=0.); PRETO.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .16

# ---------- pecas ----------
def finish(o, m, parent=None, loc=(0, 0, 0)):
    o.data.materials.append(m); o.location = loc
    if parent: o.parent = parent
    return o
def curva(name, laços, h, bev, m, parent=None, z=0., res=2):
    """chapa recortada: laços[0] e o contorno, os outros sao furos"""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(h / 2 - bev, .001); c.bevel_depth = bev; c.bevel_resolution = res; c.offset = -bev
    for pts in laços:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, pts): p.co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new(name, c); col.objects.link(o); return finish(o, m, parent, (0, 0, z))
def circ(r, n=96, cx=0, cy=0): return [(cx + r * math.cos(tau * i / n), cy + r * math.sin(tau * i / n)) for i in range(n)]
def torno(name, perfil, m, parent=None, loc=(0, 0, 0), n=96, smooth=True):
    """solido de revolucao: perfil = [(r,z)...]"""
    vs, fs = [], []; k = len(perfil)
    for i in range(n):
        a = tau * i / n
        for r, z in perfil: vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n):
        for j in range(k - 1):
            a, b = i * k + j, ((i + 1) % n) * k + j; fs.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.validate(); me.update()
    o = bpy.data.objects.new(name, me); col.objects.link(o); finish(o, m, parent, loc)
    for p in me.polygons: p.use_smooth = smooth
    if smooth:
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_auto_smooth(angle=math.radians(32)); o.select_set(False)
    return o
def disco(name, r, h, bev, m, parent=None, loc=(0, 0, 0), furo=0., n=96):
    p = [(furo, 0), (r - bev, 0), (r, bev), (r, h - bev), (r - bev, h), (furo, h)]
    if furo: p.append((furo, 0))
    return torno(name, p, m, parent, loc, n)
def vazio(name):
    o = bpy.data.objects.new(name, None); col.objects.link(o); return o
MOD = .04
def dentes(N, rp, alt=1.):
    ra, rf = rp + MOD * .95 * alt, rp - MOD * 1.15 * alt; L = []
    for i in range(N):
        a = tau * i / N; p = tau / N
        for f, r in ((-.27, rf), (-.235, rp - MOD * .2), (-.16, rp + MOD * .55), (-.07, ra), (.07, ra), (.16, rp + MOD * .55), (.235, rp - MOD * .2), (.27, rf)): L.append((r * math.cos(a + f * p), r * math.sin(a + f * p)))
    return L
def janelas(ri, ro, n, larg):
    """vaos entre os raios da roda, com cantos arredondados"""
    J = []
    for i in range(n):
        a0, a1 = tau * i / n, tau * (i + 1) / n; P = []
        do, di = larg / 2 / ro, larg / 2 / ri; cr = .06
        for k in range(17): a = mix(a0 + do + cr / ro, a1 - do - cr / ro, k / 16); P.append((ro * math.cos(a), ro * math.sin(a)))
        P.append(((ro - cr) * math.cos(a1 - do), (ro - cr) * math.sin(a1 - do)))
        for k in range(9): a = mix(a1 - di, a0 + di, k / 8); P.append((ri * math.cos(a), ri * math.sin(a)))
        P.append(((ro - cr) * math.cos(a0 + do), (ro - cr) * math.sin(a0 + do))); J.append(P)
    return J
def eixo(par, z0, z1, r=.05): torno('eixo', [(0, z0), (r * .5, z0), (r * .5, z0 + .05), (r, z0 + .07), (r, z1 - .07), (r * .5, z1 - .05), (r * .5, z1), (0, z1)], ACO, par, n=32)
def roda(name, N, z, m, raios=5, pin=None, zp=0., topo=1.05, aro=.13):
    e = vazio(name); r = MOD * N / 2
    curva(name + 'w', [dentes(N, r)] + janelas(.24, r - aro, raios, .085), .075, .009, m, e, z)
    disco(name + 'cubo', .15, .13, .02, OURO2, e, (0, 0, z - .065), n=48)
    if pin: curva(name + 'p', [dentes(pin, MOD * pin / 2)], .15, .008, ACO, e, zp)
    eixo(e, .12, topo); return e

# posicoes do trem de engrenagens (distancia = raio da roda + raio do pinhao seguinte)
def pol(p, d, a): return (p[0] + d * math.cos(math.radians(a)), p[1] + d * math.sin(math.radians(a)))
R = lambda N: MOD * N / 2
P1 = (-1.5, .9); P2 = pol(P1, R(60) + R(12), -14); P3 = pol(P2, R(54) + R(10), 35); P4 = pol(P3, R(48) + R(10), -60); P5 = pol(P4, R(44) + R(8), -110); P6 = pol(P5, 1.36, -158)
Z1, Z2, Z3, Z4, Z5, Z6 = .34, .60, .86, .40, .63, 1.02
pecas = []   # (objeto, xy, z final, t de chegada, altura inicial, voltas)

# placa base
placa = vazio('placa')
furos = [circ(.10, 32, *p) for p in (P1, P2, P3, P4, P5, P6)]
curva('platina', [circ(3.0, 200)] + furos + [circ(.34, 48, 1.9, -1.75), circ(.22, 40, -2.2, -.95)], .2, .025, PLACA, placa, 0, 3)
disco('aro', 3.12, .16, .03, ACOE, placa, (0, 0, -.13), furo=2.93, n=200)
for i in range(60):
    a = tau * i / 60
def joia(x, y, z, par, r=.155):
    torno('chaton', [(r * .66, 0), (r, 0), (r, .035), (r * .9, .05), (r * .72, .05), (r * .66, .035), (r * .66, 0)], OURO2, par, (x, y, z), 48)
    torno('rubi', [(.032, 0), (r * .66, 0), (r * .66, .032), (r * .5, .042), (r * .28, .024), (.032, .012), (.032, 0)], RUBI, par, (x, y, z), 48)
for p in (P1, P2, P3, P4, P5): joia(*p, .085, placa)
def parafuso(name, r=.13):
    e = vazio(name)
    a = math.asin(.022 / r); n = 40; A = [(r * math.cos(t), r * math.sin(t)) for t in [mix(a, pi - a, k / n) for k in range(n + 1)]]
    B = [(-x, -y) for x, y in A]
    curva(name + 'a', [A], .07, .012, AZUL, e, .05); curva(name + 'b', [B], .07, .012, AZUL, e, .05)
    disco(name + 'f', r * .97, .045, .008, AZUL, e, n=48); disco(name + 'h', r * .5, .28, .01, ACO, e, (0, 0, -.28), n=24)
    return e

# rodas
barrel = vazio('tambor'); curva('tamborw', [dentes(60, R(60))], .1, .01, OURO, barrel, Z1 - .02)
disco('tamborc', 1.02, .24, .03, OURO, barrel, (0, 0, Z1 - .02), n=160); disco('tamborc2', .3, .06, .015, ACO, barrel, (0, 0, Z1 + .22), n=64)
for i in range(3): disco('tf', .055, .02, .006, AZUL, barrel, (.62 * math.cos(tau * i / 3), .62 * math.sin(tau * i / 3), Z1 + .22), n=32)
torno('tg', [(.80, 0), (.83, .012), (.86, 0)], OURO2, barrel, (0, 0, Z1 + .219), 160)
eixo(barrel, .1, 1.0, .09)
w2 = roda('centro', 54, Z2, OURO, 5, 12, Z1)
w3 = roda('terceira', 48, Z3, ROSE, 5, 10, Z2, 1.12)
w4 = roda('quarta', 44, Z4, OURO, 4, 10, Z3, 1.12)
# roda de escape: 15 dentes em gancho
w5 = vazio('escape'); L = []
for i in range(15):
    a = tau * i / 15
    for f, r in ((0, .455), (.30, .47), (.62, .53), (.86, .655), (.97, .66), (.93, .60), (.90, .52), (.94, .46)): L.append((r * math.cos(a + f * tau / 15), r * math.sin(a + f * tau / 15)))
curva('escw', [L] + janelas(.15, .385, 4, .06), .055, .005, ACOE, w5, Z5); curva('escp', [dentes(8, R(8))], .15, .006, ACO, w5, Z4); disco('escc', .1, .1, .015, OURO2, w5, (0, 0, Z5 - .05), n=40); eixo(w5, .12, 1.0, .04)
# balanco + espiral
bal = vazio('balanco'); RB = .86
curva('balaro', [circ(RB, 160), circ(RB - .11, 160)], .12, .018, OURO2, bal, Z6)
curva('balraio', [[(-RB + .06, -.045), (-.16, -.06), (-.14, -.14), (.14, -.14), (.16, -.06), (RB - .06, -.045), (RB - .06, .045), (.16, .06), (.14, .14), (-.14, .14), (-.16, .06), (-RB + .06, .045)]], .06, .01, OURO2, bal, Z6)
for i in range(12):
    a = tau * (i + .5) / 12; o = disco('pesob', .042, .07, .01, ACO, bal, ((RB + .015) * math.cos(a), (RB + .015) * math.sin(a), Z6), n=24); o.rotation_euler = (pi / 2, 0, a + pi / 2)
eixo(bal, .12, 1.42, .045); disco('rolo', .13, .05, .01, RUBI, bal, (0, 0, Z6 - .2), n=40)
c = bpy.data.curves.new('espiral', 'CURVE'); c.dimensions = '3D'; c.extrude = .021; c.bevel_depth = .0035; s = c.splines.new('POLY'); NV = 900; s.points.add(NV)
for i in range(NV + 1):
    f = i / NV; a = f * tau * 11; r = .1 + .46 * f; s.points[i].co = (r * math.cos(a), r * math.sin(a), 0, 1)
espiral = bpy.data.objects.new('espiral', c); col.objects.link(espiral); finish(espiral, AZUL, bal, (0, 0, Z6 + .13))
# ancora
anc = vazio('ancora')
curva('ancw', [[(-.62, -.03), (-.5, -.045), (-.1, -.05), (-.02, -.34), (.09, -.36), (.12, -.30), (.08, -.1), (.1, 0), (.08, .1), (.12, .30), (.09, .36), (-.02, .34), (-.1, .05), (-.5, .045), (-.62, .03), (-.56, 0)]], .06, .009, ACO, anc, Z5)
for y in (-.33, .33): o = disco('pal', .032, .09, .008, RUBI, anc, (.085, y, Z5 - .045), n=6)
eixo(anc, .12, .95, .04)
dx, dy = P6[0] - P5[0], P6[1] - P5[1]; PA = (P5[0] + dx * .56, P5[1] + dy * .56); ANGA = math.atan2(-dy, -dx) + pi + pi

# pontes: bracos com ponta redonda
def braco(pts, raios):
    """contorno suave em volta de uma linha de circulos (casca convexa por trechos)"""
    import json
    arq = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'relogio_pontes.json'); D = json.load(open(arq)) if os.path.exists(arq) else {}
    ch = json.dumps([pts, raios])
    if ch in D: return D[ch]
    from shapely.geometry import Point
    from shapely.ops import unary_union
    S = []
    for (p, r), (q, s) in zip(list(zip(pts, raios))[:-1], list(zip(pts, raios))[1:]): S.append(unary_union([Point(p).buffer(r, 48), Point(q).buffer(s, 48)]).convex_hull)
    u = unary_union(S).buffer(.12, 24).buffer(-.24, 24).buffer(.12, 24); D[ch] = [[round(x, 6), round(y, 6)] for x, y in list(u.exterior.coords)[:-1]]; json.dump(D, open(arq, 'w')); return D[ch]
ZP = 1.12
def ponte(name, pts, raios, joias, parafs, z=ZP, m=PONTE, h=.13):
    e = vazio(name); curva(name + 'c', [braco(pts, raios)] + [circ(.105, 32, *j) for j in joias], h, .028, m, e, z, 3)
    for j in joias: joia(*j, z + h / 2 - .022, e, .175)
    for i, q in enumerate(parafs): disco(name + 'pe', .15, z - .1, .01, ACOE, e, (*q, .1), n=48)
    return e
A1, A2, A3, A4 = (-2.45, 1.45), (-.95, 2.62), (.25, 2.72), (2.62, .95)
b1 = ponte('ponte1', [A1, P1, (-1.15, 1.75), A2], [.24, .27, .2, .24], [P1], [A1, A2])
b2 = ponte('ponte2', [A3, P3, P4, A4], [.24, .27, .26, .24], [P3, P4], [A3, A4], ZP + .06)
A5 = (2.35, -1.5); b3 = ponte('ponte3', [A5, P5], [.25, .22], [P5], [A5], .97)
A6 = (-2.0, -2.05); b4 = ponte('galo', [A6, (-1.05, -1.75), P6], [.3, .22, .27], [P6], [A6], 1.40, h=.14)
rosc = []
for i, (q, z, t) in enumerate(((A1, ZP, 6.55), (A2, ZP, 6.75), (A3, ZP + .06, 6.95), (A4, ZP + .06, 7.15), (A5, .97, 7.3), (A6, 1.40, 7.5))): rosc.append((parafuso('pf%d' % i), q, z + .067, t))

pecas = [(barrel, P1, 0, 2.1, 5.2, 1.0), (w4, P4, 0, 2.7, 5.6, -1.4), (w2, P2, 0, 3.3, 6.0, 1.2), (w5, P5, 0, 3.8, 6.2, -1.6), (w3, P3, 0, 4.35, 6.6, 1.3), (anc, PA, 0, 4.7, 6.6, 0), (bal, P6, 0, 5.4, 7.0, .8),
         (b3, (0, 0), 0, 5.75, 6.5, 0), (b1, (0, 0), 0, 5.95, 7.2, 0), (b2, (0, 0), 0, 6.2, 7.6, 0), (b4, (0, 0), 0, 6.6, 7.4, 0)]

# ---------- mesa, luz ----------
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -.14)); bpy.context.object.data.materials.append(PRETO)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.012, .016, .028, 1); bg.inputs[1].default_value = 1
def area(name, loc, alvo, sx, sy, e, cor):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = cor
    o = bpy.data.objects.new(name, l); col.objects.link(o); o.location = loc; o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
L1 = area('chave', (-5.5, 6.5, 8.5), (0, 0, .4), 6, 3.2, 1150, (1, .93, .84))
L2 = area('faixa', (8, 2.5, 4.2), (0, 0, .5), .9, 9, 620, (.62, .78, 1))
L3 = area('contra', (0, 10.5, 3.2), (0, 0, .6), 11, 1.1, 720, (1, .80, .58))
L4 = area('topo', (1.5, -3, 10), (0, 0, 0), 3.2, 3.2, 260, (.86, .92, 1))
# poeira dourada no ar
random.seed(4); po = mat('po', (1, .8, .5), .3); po.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .75, .45, 1); po.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.6
poeira = []
bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=.011); base = bpy.context.object; base.data.materials.append(po); base.location = (0, 0, -9)
for i in range(110):
    o = bpy.data.objects.new('po', base.data); col.objects.link(o); s = random.uniform(.4, 1.1); o.scale = (s, s, s)
    poeira.append((o, Vector((random.uniform(-5, 5), random.uniform(-5, 6), random.uniform(.6, 6))), random.uniform(0, tau), random.uniform(.05, .2)))

# ---------- camera ----------
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); col.objects.link(cam); sc.camera = cam; cd.sensor_width = 36; cd.dof.use_dof = True; cd.dof.aperture_blades = 7; cd.clip_start = .05
CORTES = (2.6, 7.75, 10.2)
TESTE = os.environ.get('TESTE')
def orb(alvo, raio, az, el): az, el = math.radians(az), math.radians(el); return Vector(alvo) + raio * Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))
def camera(t):
    """posicao, alvo, lente, foco, abertura"""
    if TESTE:
        x, y, z, d, el, az = map(float, TESTE.split(',')); al = Vector((x, y, z)); p = orb(al, d, az, el); return p, al, 60, d, 40
    if t < CORTES[0]:
        k = t / CORTES[0]; al = Vector((mix(-.6, -1.35, k), mix(-.1, .55, k), .25)); p = orb(al, mix(4.3, 5.0, k), mix(-128, -108, k), mix(15, 24, k)); return p, al, 62, (p - al).length, 1.6
    if t < CORTES[1]:
        k = (t - CORTES[0]) / (CORTES[1] - CORTES[0]); q = ss(0, 1, k); al = Vector((0, .1, mix(1.25, .55, q))); p = orb(al, mix(12.6, 10.2, q), mix(-122, -52, k), mix(17, 36, q)); return p, al, 46, (p - Vector((0, -.4, .6))).length, 3.6
    if t < CORTES[2]:
        k = (t - CORTES[1]) / (CORTES[2] - CORTES[1]); al = Vector((mix(.12, .32, k), mix(-1.15, -1.0, k), .98)); p = orb(al, mix(4.5, 3.9, k), mix(-62, -88, k), mix(33, 40, k)); return p, al, 68, (p - Vector((.15, -1.5, 1.05))).length, 2.6
    k = (t - CORTES[2]) / (TOTAL / FPS - CORTES[2]); q = ss(-.25, 1.1, k); al = Vector((0, mix(-.2, .12, q), .4)); p = orb(al, mix(9.8, 16.0, q), mix(-112, -84, k), mix(46, 63, q)); return p, al, 50, (p - Vector((0, 0, .9))).length, 4.5

# ---------- movimento ----------
VIVO = 7.55   # quando o mecanismo ganha vida
def tique(t):
    """avanco em degraus (6 por segundo), como um escape de verdade"""
    x = max(0, t - VIVO) * 6; n = math.floor(x); f = x - n; return n + out(0, .38, f)
def estado(t):
    for o, (x, y), z, tc, h0, v in pecas:
        d = 1.5; k = clamp((t - (tc - d)) / d); q = 1 - (1 - k) ** 3.2
        flut = .06 * math.sin(t * 1.7 + tc * 3) * (1 - k); z1 = z + (h0 + 3.6 - (tc - 2) * .5) * (1 - q) + flut
        if t > tc: a = t - tc; z1 += .035 * math.exp(-a * 16) * abs(math.sin(a * 38))
        o.location = (x, y, z1); tomb = (1 - q)
        o.rotation_euler = (.22 * tomb * math.sin(tc * 5), .22 * tomb * math.cos(tc * 7), 0)
        o['giro'] = v * tau * (1 - q)
    n = tique(t)
    # angulos do trem: cada roda gira pela razao dos dentes, com fase para os dentes encaixarem
    esc = n * tau / 30
    a5 = esc; a4 = -a5 * 8 / 44; a3 = -a4 * 10 / 48; a2 = -a3 * 10 / 54; a1 = -a2 * 12 / 60
    for o, a in ((barrel, a1), (w2, a2 + FASE[0]), (w3, a3 + FASE[1]), (w4, a4 + FASE[2]), (w5, a5 + FASE[3])): o.rotation_euler.z = a + o['giro']
    osc = math.sin((t - VIVO) * 3 * tau) * ss(VIVO, VIVO + .9, t) * 2.3; bal.rotation_euler.z = 1.0 + bal['giro'] + osc
    e = 1 + .035 * osc / 2.3; espiral.scale = (e, e, 1)
    lado = math.tanh(5 * math.sin((t - VIVO) * 3 * tau + .4)) if t > VIVO else 1; anc.rotation_euler.z = ANGA + .11 * lado
    for o, (x, y), z, tc in rosc:
        k = clamp((t - (tc - .95)) / .95); q = 1 - (1 - k) ** 2.2; o.location = (x, y, z + 4.2 * (1 - q) ** 1.5); o.rotation_euler = (0, 0, tc + 9 * tau * (1 - q) * .55)
    for o, p, f, v in poeira: o.location = p + Vector((.35 * math.sin(t * v * 3 + f), .35 * math.cos(t * v * 2.3 + f), .25 * math.sin(t * v * 2 + 2 * f)))
    k = ss(0, 1.7, t); L1.data.energy = mix(30, 1150, ss(.2, 1.7, t)); L4.data.energy = mix(0, 260, ss(.5, 2.0, t)); L2.data.energy = mix(60, 620, k)
    L3.location.x = mix(-9, 0, ss(0, 2.4, t)) + .5 * math.sin(t * .5)
    p, al, le, fo, ab = camera(t); cam.location = p; cam.rotation_euler = (al - p).to_track_quat('-Z', 'Y').to_euler(); cd.lens = le; cd.dof.focus_distance = fo; cd.dof.aperture_fstop = ab * .1
def fase(Na, Pa, Pb, angb_dir):  # pinhao do proximo eixo: um vao na direcao do dente
    return 0
def calc_fases():
    """dente da roda A aponta para B; o pinhao de B precisa de um vao apontando para A"""
    F = []; g = 0.
    for (A, NA), (B, NB) in zip(((P1, 60), (P2, 54), (P3, 48), (P4, 44)), ((P2, 12), (P3, 10), (P4, 10), (P5, 8))):
        th = math.atan2(B[1] - A[1], B[0] - A[0]); fr = ((th - g) * NA / tau) % 1   # posicao do dente de A na linha dos centros
        # em B, na direcao th+pi, a fracao precisa ser .5 - fr (gira ao contrario)
        g2 = (th + pi) - ((.5 - fr) % 1) * tau / NB; F.append(g2); g = g2
    return F
FASE = calc_fases()

# ---------- render ----------
r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02
sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 5; sc.cycles.diffuse_bounces = 2; sc.cycles.transmission_bounces = 4; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False; sc.cycles.sample_clamp_indirect = 6
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; r.fps = FPS; r.use_persistent_data = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
r.use_motion_blur = True; r.motion_blur_shutter = .5; r.motion_blur_position = 'START'
mov = [p[0] for p in pecas] + [x[0] for x in rosc] + [cam, espiral, L3] + [p[0] for p in poeira]
if __name__ == '__main__':
    import time
    corte_q = {round(c * FPS) + 1 for c in CORTES}
    for q in QS:
        t0 = time.time()
        for o in mov: o.animation_data_clear()
        for i, dt in ((0, 0), (1, 1)):
            if i == 1 and q + 1 in corte_q: break
            estado((q - 1 + dt) / FPS)
            for o in mov:
                o.keyframe_insert('location', frame=q + i); o.keyframe_insert('rotation_euler', frame=q + i)
                if o is espiral: o.keyframe_insert('scale', frame=q + i)
        estado((q - 1) / FPS); sc.frame_set(q)
        r.filepath = f'{OUT}/{q:05d}.jpg'; bpy.ops.render.render(write_still=True); print('quadro', q, round(time.time() - t0, 1), 's', flush=True)
