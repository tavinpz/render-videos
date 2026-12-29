import sys, os, bpy, addon_utils
def load_mpfb():
    ext = bpy.utils.user_resource('EXTENSIONS', path='user_default', create=True)
    dst = os.path.join(ext, 'mpfb')
    if not os.path.exists(dst): os.symlink(os.environ.get('MPFB_SRC', '/home/claude/real/mpfb2/src/mpfb'), dst)
    try: bpy.ops.extensions.repo_refresh_all()
    except Exception as e: print('refresh', e)
    addon_utils.modules_refresh()
    m = addon_utils.enable('bl_ext.user_default.mpfb', default_set=True, persistent=False)
    return m
