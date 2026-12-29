"""Logo animado em 3D (marca ficticia RIDGEWAY, portfolio). uso: python3 logo3d.py poses <w> <h> <amostras> <pasta> <q1,q2,...>"""
import sys, os, math, random, time
import bpy
from mathutils import Vector
W, H, SPP, OUT = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; QS = [int(q) for q in sys.argv[6].split(',')]; os.makedirs(OUT, exist_ok=True)
AQUI = os.path.dirname(os.path.abspath(__file__)); FPS, TOTAL = 24, 168
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; pi, tau = math.pi, math.tau
S = open(AQUI + '/relogio.py').read()
exec(S[S.index('def clamp(x)'):S.index("OURO = mat(")]); exec(S[S.index('def finish('):S.index('def torno(')]); exec(S[S.index('def area('):S.index('L1 = area(')])
OURO = mat('ouro', (1., .56, .20), .16, aniso=.6); CREME = mat('creme', (.92, .82, .66), .26, metal=.55); VERDE = mat('verde', (.03, .33, .22), .3, metal=.7, coat=.15); LETRA = mat('letra', (.97, .86, .69), .26, metal=.45)
CHAO = mat('chao', (.010, .040, .033), .45, metal=.2); CHAO.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .25
bo = OURO.node_tree.nodes['Principled BSDF']; bo.inputs['Emission Color'].default_value = (1, .42, .08, 1)
pecas = []   # objeto, altura, t, duracao, (dx, dy inicial)
def peca(o, h, t, d=.8, desl=(0, 0)): pecas.append((o, h, t, d, desl, o.location.copy())); return o
sol = curva('sol', [circ(.74, 160, 0, 0)], .16, .03, OURO, None, 0, 4); sol.location = (0, 1.02, 0); peca(sol, .16, .15, 1.9, (0, -.85))
peca(curva('m1', [[(-1.9, 0), (-.6, 1.32), (.7, 0)]], .36, .028, CREME, None, 0, 4), .36, .55, .95)
peca(curva('m2', [[(-.93, -.035), (.55, 1.77), (2.03, -.035)]], .54, .032, VERDE, None, 0, 4), .54, .85, 1.0)
peca(curva('neve', [[(.55, 1.80), (.20, 1.35), (.47, 1.44), (.67, 1.28), (.90, 1.36)]], .64, .02, CREME, None, 0, 3), .64, 1.35, .8)
peca(curva('base', [[(-2.05, -.13), (2.15, -.13), (2.15, -.045), (-2.05, -.045)]], .2, .02, LETRA, None, 0, 3), .2, 1.2, .8)
for i in range(9):
    a = (i + .5) * pi / 9; c, s = math.cos(a), math.sin(a); r0, r1, w = .92, 1.22, .045
    peca(curva('raio', [[(r0 * c - w * s, 1.02 + r0 * s + w * c), (r0 * c + w * s, 1.02 + r0 * s - w * c), (r1 * c + w * s, 1.02 + r1 * s - w * c), (r1 * c - w * s, 1.02 + r1 * s + w * c)]], .14, .018, OURO, None, 0, 3), .14, 1.55 + .05 * abs(i - 4), .6, (-.35 * c, -.35 * s))
fonte = bpy.data.fonts.load(AQUI + '/fontes/Poppins-Bold.ttf')
def texto(tx, y, tam, h, bev, m, esp, t0, passo):
    os_ = []; x = 0
    for ch in tx:
        if ch == ' ': x += tam * .32 + esp; continue
        c = bpy.data.curves.new(ch, 'FONT'); c.body = ch; c.font = fonte; c.size = tam; c.extrude = h / 2 - bev; c.bevel_depth = bev; c.bevel_resolution = 3; c.offset = -bev * .6
        o = bpy.data.objects.new(ch, c); col.objects.link(o); c.materials.append(m); bpy.context.view_layer.update(); b = [v[0] for v in o.bound_box]; o.location = (x - min(b), y, 0); x += max(b) - min(b) + esp; os_.append(o)
    tot = x - esp
    for i, o in enumerate(os_): o.location.x += .05 - tot / 2; peca(o, h, t0 + passo * i, .75)
texto('RIDGEWAY', -1.32, 1.02, .34, .016, LETRA, .115, 2.05, .075); texto('OUTDOOR GEAR', -1.86, .33, .09, .004, OURO, .12, 2.95, .03)
# chao com fendas: um plano so (as pecas nascem de dentro dele)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(CHAO)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.010, .022, .020, 1)
L1 = area('chave', (-5, 5.5, 6.5), (0, 0, 0), 5, 3, 760, (1, .90, .76)); L2 = area('faixa', (7, 0, 4.5), (0, 0, 0), .8, 8, 330, (.60, .95, .88)); L3 = area('varre', (-9, 1, 3.4), (0, 0, 0), .7, 8, 0, (1, .96, .88)); L5 = area('ceu', (0, 6.5, 11), (0, 0, 0), 10, 4.5, 105, (1, .95, .88)); L4 = area('topo', (0, -5.5, 7), (0, 0, 0), 7, 1.4, 260, (1, .97, .92))
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); col.objects.link(cam); sc.camera = cam; cd.dof.use_dof = True; cd.dof.aperture_blades = 7; cd.lens = 50
def estado(t):
    for o, h, tc, d, (dx, dy), p0 in pecas:
        k = clamp((t - tc) / d); q = 1 - (1 - k) ** 3.6; m = 1 - (1 - k) ** 2.6
        o.location = (p0.x + dx * (1 - m), p0.y + dy * (1 - m), mix(-h / 2 - .03, h / 2 - .01, q) + .03 * math.sin(k * pi) * (1 - k))
    bo.inputs['Emission Strength'].default_value = .22 * ss(.2, 1.6, t) + .9 * math.exp(-((t - 1.75) / .35) ** 2)
    v = ss(3.7, 5.3, t); L3.location.x = mix(-8, 8.5, v); L3.rotation_euler = (Vector((L3.location.x * .25, 0, 0)) - L3.location).to_track_quat('-Z', 'Y').to_euler(); L3.data.energy = 900 * math.sin(pi * clamp((t - 3.7) / 1.6)) ** 2
    q = ss(-.6, 3.9, t); az, el, r = math.radians(mix(-128, -90, q) + 2.5 * math.sin((t - 3.9) * .5) * ss(3.5, 5, t)), math.radians(mix(17, 66, q)), mix(5.0, 11.0, q) - .35 * ss(3.9, 7.5, t)
    al = Vector((mix(.1, .05, q), mix(.6, .02, q), mix(.3, .1, q))); p = al + r * Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))
    cam.location = p; cam.rotation_euler = (al - p).to_track_quat('-Z', 'Y').to_euler(); cd.dof.focus_distance = (p - Vector((.1, .3, .4))).length; cd.dof.aperture_fstop = mix(.25, .9, q)
a = S.index('r = sc.render; r.engine'); exec(S[a:S.index("mov = [p[0]")])
mov = [p[0] for p in pecas] + [cam]
for q in QS:
    t0 = time.time()
    for o in mov: o.animation_data_clear()
    for i in (0, 1):
        estado((q - 1 + i) / FPS)
        for o in mov: o.keyframe_insert('location', frame=q + i); o.keyframe_insert('rotation_euler', frame=q + i)
    estado((q - 1) / FPS); sc.frame_set(q); r.filepath = f'{OUT}/{q:05d}.jpg'; bpy.ops.render.render(write_still=True); print('quadro', q, round(time.time() - t0, 1), 's', flush=True)
