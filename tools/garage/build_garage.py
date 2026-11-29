# APEX CLASH crew garage: the set for the main menu, garage and talk scenes.
# Blender 4.5 LTS:  blender -b -P build_garage.py -- <out.glb>
# Units are metres. The car turntable sits at the origin; the camera looks from +Z towards the back wall at -Z.
import bpy, bmesh, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(HERE, 'garage.glb')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------------------------------------------------------------- materials
def mat(name, color=(0.5, 0.5, 0.5), rough=0.6, metal=0.0, emit=None, strength=1.0, tex=None, scale=(1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1); p.inputs['Emission Strength'].default_value = strength
    if tex:
        img = bpy.data.images.load(os.path.join(HERE, tex)); t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
        uv = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale[0], scale[1], 1)
        nt.links.new(uv.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
    return m

M = {
    'floor': mat('Floor', rough=0.32, tex='floor.jpg', scale=(1, 1)),
    'brick': mat('Brick', rough=0.85, tex='brick.jpg', scale=(1, 1)),
    'block': mat('BlockWall', rough=0.8, tex='blockwall.jpg', scale=(1, 1)),
    'shutter': mat('Shutter', rough=0.45, metal=0.6, tex='shutter.jpg', scale=(1, 1)),
    'steel': mat('Steel', (0.16, 0.17, 0.19), 0.35, 0.85),
    'dark': mat('DarkMetal', (0.05, 0.055, 0.065), 0.4, 0.7),
    'ceiling': mat('Ceiling', (0.035, 0.037, 0.045), 0.9),
    'red': mat('ToolRed', (0.55, 0.03, 0.03), 0.3, 0.3),
    'yellow': mat('LiftYellow', (0.85, 0.6, 0.05), 0.4, 0.2),
    'rubber': mat('Rubber', (0.02, 0.02, 0.022), 0.85),
    'chrome': mat('Chrome', (0.8, 0.82, 0.86), 0.12, 1.0),
    'wood': mat('Bench', (0.32, 0.2, 0.11), 0.7),
    'leather': mat('Sofa', (0.09, 0.07, 0.065), 0.55),
    'drumBlue': mat('DrumBlue', (0.04, 0.14, 0.5), 0.45, 0.3),
    'drumRed': mat('DrumRed', (0.5, 0.06, 0.04), 0.45, 0.3),
    'cone': mat('Cone', (1.0, 0.3, 0.02), 0.6),
    'led': mat('LED', (1, 1, 1), 0.5, 0, emit=(1.0, 0.96, 0.9), strength=6),
    'neonO': mat('NeonOrange', (1, 0.4, 0.05), 0.5, 0, emit=(1.0, 0.42, 0.06), strength=8),
    'neonC': mat('NeonCyan', (0.2, 0.9, 1), 0.5, 0, emit=(0.2, 0.94, 1.0), strength=8),
    'screen': mat('Screen', (0.02, 0.05, 0.1), 0.2, 0, emit=(0.06, 0.22, 0.55), strength=3),
    'interior': mat('Interior', (0.02, 0.02, 0.025), 0.9, 0, emit=(0.25, 0.16, 0.08), strength=0.6),
    'banner': mat('Banner', (0.9, 0.9, 0.9), 0.8),   # the game swaps this for the country flag
}

def obj(name, mesh_fn, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    mesh_fn(); o = bpy.context.active_object; o.name = name; o.location = loc; o.rotation_euler = rot; o.scale = scale
    o.data.materials.clear(); o.data.materials.append(M[m]); return o
box = lambda name, size, loc, m, rot=(0, 0, 0): obj(name, lambda: bpy.ops.mesh.primitive_cube_add(size=1), m, loc, rot, size)
cyl = lambda name, r, d, loc, m, rot=(0, 0, 0), v=24: obj(name, lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d), m, loc, rot)

# Blender is Z-up; glTF export converts to Y-up. So here: X right, Y towards the back wall is -Y? Keep it simple: back wall at Y = +9 (becomes -Z in three).
W, D, H = 26.0, 20.0, 7.0
# floor + ceiling
obj('Floor', lambda: bpy.ops.mesh.primitive_plane_add(size=1), 'floor', (0, 2, 0), scale=(W + 14, D + 18, 1))
obj('Ceiling', lambda: bpy.ops.mesh.primitive_plane_add(size=1), 'ceiling', (0, 0, H), (math.pi, 0, 0), (W, D, 1))
# walls: brick back wall, block side walls
box('BackWall', (W, 0.4, H), (0, D / 2, H / 2), 'brick')
for sx in (-1, 1): box('SideWall', (0.4, D, H), (sx * W / 2, 0, H / 2), 'block')
# roller shutter bays in the back wall (the middle one is open, warm light inside)
for i, x in enumerate((-8.5, 0, 8.5)):
    box('ShutterFrame', (5.4, 0.5, 0.35), (x, D / 2 - 0.25, 4.6), 'steel')
    for sx in (-1, 1): box('ShutterPost', (0.3, 0.5, 4.6), (x + sx * 2.55, D / 2 - 0.25, 2.3), 'steel')
    if i == 1: box('OpenBay', (4.8, 0.2, 4.2), (x, D / 2 - 0.05, 2.1), 'interior'); box('ShutterRolled', (5.0, 0.6, 0.55), (x, D / 2 - 0.55, 4.25), 'shutter')
    else: box('Shutter', (4.8, 0.12, 4.3), (x, D / 2 - 0.2, 2.15), 'shutter')
# neon sign above the open bay: "APEX CLASH"
for txt, m, z, size in (('APEX', 'neonO', 5.95, 0.95), ('CLASH', 'neonC', 5.05, 0.75)):
    bpy.ops.object.text_add(location=(0, D / 2 - 0.3, z)); t = bpy.context.active_object; t.data.body = txt; t.data.size = size; t.data.extrude = 0.04; t.data.resolution_u = 3
    t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.rotation_euler = (math.pi / 2, 0, 0); bpy.ops.object.convert(target='MESH')
    t.data.materials.clear(); t.data.materials.append(M[m]); t.name = 'Neon_' + txt
# LED light bars in the ceiling and wall washers
for x in (-7.5, -2.5, 2.5, 7.5):
    for y in (-5, 0, 5): box('LEDBar', (0.18, 3.2, 0.08), (x, y, H - 0.08), 'led')
for x in (-11, 11): box('WallWasher', (0.1, 6, 0.1), (x * 1.08, 0, H - 0.6), 'led')
# turntable with a glowing ring
cyl('Turntable', 3.4, 0.12, (0, 0, 0.06), 'dark', v=48)
bpy.ops.mesh.primitive_torus_add(major_radius=3.42, minor_radius=0.04, major_segments=64, minor_segments=6, location=(0, 0, 0.12)); r = bpy.context.active_object; r.name = 'TurntableRing'; r.data.materials.append(M['neonC'])
# tool cabinets + workbench on the left
for k in range(3):
    box('ToolCabinet', (1.4, 0.7, 1.1), (-11.2, 5.5 - k * 1.5, 0.55), 'red')
    for dz in (0.25, 0.5, 0.75, 0.95): box('Drawer', (1.3, 0.02, 0.02), (-11.2, 5.5 - k * 1.5 - 0.36, dz), 'chrome')
box('Workbench', (1.2, 4.4, 0.08), (-11.4, 1.0, 0.95), 'wood'); box('BenchLegs', (1.1, 4.2, 0.9), (-11.4, 1.0, 0.45), 'steel')
box('Pegboard', (0.05, 4.4, 1.8), (-12.75, 1.0, 2.0), 'dark')
# two-post car lift on the right
for y in (2.8, -1.6):
    box('LiftPost', (0.45, 0.45, 4.2), (10.4, y, 2.1), 'yellow')
    box('LiftArm', (1.6, 0.18, 0.12), (9.7, y, 0.75), 'steel')
box('LiftBeam', (0.3, 4.9, 0.3), (10.4, 0.6, 4.1), 'yellow')
# tyre stacks
def tyre(x, y, z):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.13, major_segments=16, minor_segments=8, location=(x, y, z)); t = bpy.context.active_object; t.name = 'Tyre'; t.data.materials.append(M['rubber'])
for x, y, n in ((11.6, 7.8, 5), (10.8, 7.9, 4), (-11.6, 8.0, 6), (-10.8, 8.2, 3), (11.7, -6.5, 4)):
    for k in range(n): tyre(x, y, 0.13 + k * 0.27)
# oil drums and cones
for x, y, m in ((-12.0, -3.8, 'drumBlue'), (-11.2, -4.3, 'drumRed'), (-12.0, -4.8, 'drumBlue'), (12.0, 5.2, 'drumRed')): cyl('Drum', 0.3, 0.9, (x, y, 0.45), m, v=16)
for x, y in ((5.5, 6.8), (6.4, 7.2), (-5.4, 7.0)): obj('Cone', lambda: bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.2, radius2=0.03, depth=0.6), 'cone', (x, y, 0.3))
# crew corner: sofa, TV, banner (country flag goes here)
box('SofaSeat', (2.6, 0.95, 0.45), (-6.2, 8.3, 0.23), 'leather'); box('SofaBack', (2.6, 0.3, 0.9), (-6.2, 8.8, 0.6), 'leather')
for sx in (-1, 1): box('SofaArm', (0.25, 0.95, 0.65), (-6.2 + sx * 1.3, 8.3, 0.33), 'leather')
box('TV', (2.4, 0.08, 1.35), (-6.2, D / 2 - 0.25, 2.6), 'dark'); box('TVScreen', (2.25, 0.02, 1.22), (-6.2, D / 2 - 0.3, 2.6), 'screen')
obj('Banner', lambda: bpy.ops.mesh.primitive_plane_add(size=1), 'banner', (6.0, D / 2 - 0.25, 2.9), (math.pi / 2, 0, 0), (3.3, 2.2, 1))
# steel roof trusses
for y in (-7, -2, 3, 8): box('Truss', (W, 0.2, 0.35), (0, y, H - 0.45), 'steel')
# apply scale so normals/UVs are right in glTF
for o in bpy.context.scene.objects:
    o.select_set(True)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
# world-scale box-projected UVs for textured surfaces, so bricks, blocks and floor joints keep their real size
TILE = {'Floor': 10.0, 'Brick': 3.2, 'BlockWall': 4.0, 'Shutter': 2.4}
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or not o.data.materials: continue
    size = TILE.get(o.data.materials[0].name)
    if not size: continue
    bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.verify(); mw = o.matrix_world
    for f in bm.faces:
        n = (mw.to_3x3() @ f.normal); ax = max(range(3), key=lambda k: abs(n[k]))
        for l in f.loops:
            p = mw @ l.vert.co; a, b = ((1, 2), (0, 2), (0, 1))[ax]
            l[uv].uv = (p[a] / size, p[b] / size)
    bm.to_mesh(o.data); bm.free()
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=85, export_apply=True, export_lights=False, export_cameras=False)
print('exported', OUT, len(bpy.context.scene.objects), 'objects')
