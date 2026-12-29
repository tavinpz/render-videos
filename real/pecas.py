# Pecas comuns (materiais e chinelo). Executado com exec() dentro do script de cena.
def act(ob):
    for o in bpy.data.objects: o.select_set(False)
    ob.select_set(True); vl.objects.active = ob


def pmat(name, color, rough=0.6, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        if k in p.inputs: p.inputs[k].default_value = v
    return m


def dots_mat(name, base, dot_cols, scale, thr, rough=0.9):
    """Tecido com bolinhas ou florzinhas (voronoi) e trama em relevo."""
    m = pmat(name, base, rough); nt = m.node_tree; p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = thr; ramp.color_ramp.elements[0].color = (1, 1, 1, 1); ramp.color_ramp.elements[1].position = thr + 0.02; ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
    nt.links.new(vo.outputs['Distance'], ramp.inputs['Fac'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
    els = cr.color_ramp.elements; els[0].color = (*dot_cols[0], 1); els[0].position = 0; els[1].color = (*dot_cols[-1], 1); els[1].position = 1 - 1 / len(dot_cols)
    for i, c in enumerate(dot_cols[1:-1]): e = els.new((i + 1) / len(dot_cols)); e.color = (*c, 1)
    sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vo.outputs['Color'], sep.inputs['Color']); nt.links.new(sep.outputs['Red'], cr.inputs['Fac'])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = (*base, 1)
    nt.links.new(ramp.outputs['Color'], mix.inputs[0]); nt.links.new(cr.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], p.inputs['Base Color'])
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 900; wv.bands_direction = 'X'; nt.links.new(tc.outputs['Object'], wv.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; bp.inputs['Distance'].default_value = 0.0006; nt.links.new(wv.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    return m



def chinelo(colT, colS):
    pts = [(0, 0), (0.03, 0.004), (0.044, 0.03), (0.046, 0.07), (0.042, 0.11), (0.046, 0.15), (0.056, 0.19), (0.055, 0.23), (0.04, 0.262), (0.015, 0.273), (-0.012, 0.272), (-0.036, 0.26), (-0.05, 0.235), (-0.052, 0.2), (-0.045, 0.15), (-0.041, 0.11), (-0.045, 0.07), (-0.044, 0.03), (-0.03, 0.004)]
    sm_ = []; n_ = len(pts)
    for i in range(n_):  # contorno suave (Catmull-Rom fechado)
        p0, p1, p2, p3 = (Vector(pts[(i + k) % n_]) for k in (-1, 0, 1, 2))
        for j in range(5):
            t = j / 5; sm_.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts = [(p.x, p.y) for p in sm_]
    me = bpy.data.meshes.new('ch'); me.from_pydata([(x, y, 0) for x, y in pts], [], [list(range(len(pts)))]); ob = bpy.data.objects.new('chinelo', me); col.objects.link(ob)
    m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = 0.016; m.offset = 0; b = ob.modifiers.new('b', 'BEVEL'); b.width = 0.004; b.segments = 3
    me.materials.append(pmat('sola', colT, 0.75))
    cu = bpy.data.curves.new('tira', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.0062; cu.bevel_resolution = 4; cu.use_fill_caps = True
    for sx in (1, -1):
        sp = cu.splines.new('NURBS'); P = [(0.004, 0.2, 0.01), (sx * 0.02, 0.17, 0.04), (sx * 0.04, 0.13, 0.045), (sx * 0.046, 0.095, 0.01)]; sp.points.add(len(P) - 1)
        for p_, c in zip(sp.points, P): p_.co = (*c, 1)
        sp.use_endpoint_u = True; sp.order_u = 3
    t = bpy.data.objects.new('tira', cu); cu.materials.append(pmat('tira', colS, 0.45)); col.objects.link(t); t.parent = ob
    return ob


