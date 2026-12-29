import sys, os, math; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT)
import bpy, mp
from mathutils import Vector, Euler
mp.load_mpfb()
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.materialservice import MaterialService
MH = ROOT + '/mh'
MPFB = os.environ.get('MPFB_SRC', '/home/claude/real/mpfb2/src/mpfb')
for o in list(bpy.data.objects): bpy.data.objects.remove(o)

def make_human():
    mi = TargetService.get_default_macro_info_dict()
    mi.update(gender=0.0, age=0.72, muscle=0.35, weight=0.82, proportions=0.45, height=0.38, cupsize=0.62, firmness=0.3)
    mi['race'] = {'asian': 0.2, 'caucasian': 0.45, 'african': 0.35}
    bm = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=mi)
    return bm

def setup_render(w, h, samples=48):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    sc.cycles.use_denoising = True; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; sc.render.threads_mode = 'AUTO'
    try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception as e: print('vt', e)
    return sc

def cam_at(pos, look, lens=28):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.clip_start = 0.02
    c = bpy.data.objects.new('cam', cd); bpy.context.scene.collection.objects.link(c); c.location = pos
    d = Vector(look) - Vector(pos); c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = c; return c

if __name__ == '__main__':
    bm = make_human(); print('verts', len(bm.data.vertices), 'dims', [round(x, 3) for x in bm.dimensions])
    print('vgroups', [g.name for g in bm.vertex_groups])
    rig = HumanService.add_builtin_rig(bm, 'default', import_weights=True); print('rig', rig and rig.name)
    try:
        HumanService.set_character_skin(None, bm, skin_type='LAYERED'); print('skin LAYERED ok')
    except Exception as e:
        print('skin fail', repr(e)[:200])
        try: MaterialService.create_v2_skin_material('pele', bm, None); print('v2 ok')
        except Exception as e2: print('v2 fail', repr(e2)[:200])
    print('mats', [m.name if m else None for m in bm.data.materials])
    try:
        eyes = HumanService.add_mhclo_asset(f'{MH}/eyes/high-poly/high-poly.mhclo', bm, asset_type='Eyes', subdiv_levels=0, material_type='PROCEDURAL_EYES'); print('eyes', eyes.name)
    except Exception as e: print('eyes fail', repr(e)[:300])
    sc = setup_render(540, 960, 32)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.75, 0.65, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = 3; sd.angle = 0.3; so = bpy.data.objects.new('sun', sd); sc.collection.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-30))
    top = bm.dimensions.z; cam_at((0.05, -0.75, top - 0.12), (0, 0, top - 0.2), 30)
    sc.render.filepath = 't1.jpg'; bpy.ops.render.render(write_still=True)
