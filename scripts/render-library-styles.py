# Usage: blender -b -t 3 -P scripts/render-library-styles.py
import bpy, math, json, os, glob
from mathutils import Vector
from pathlib import Path
root=Path('/tmp/d3-library-styles')
def rgba(hex):
    rgb=[int(hex[i:i+2],16)/255.0 for i in (1,3,5)]
    return tuple((v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4) for v in rgb)+(1,)
def material(name,hex):
    m=bpy.data.materials.new(name);m.diffuse_color=rgba(hex);return m
for item in sorted(root.glob('*.json')):
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    points=[]
    for part in json.loads(item.read_text()):
        file=str(root/part['filename'])
        try: bpy.ops.wm.stl_import(filepath=file)
        except AttributeError: bpy.ops.import_mesh.stl(filepath=file)
        o=bpy.context.object;o.data.materials.append(material(part['filename'],part['color']))
        points.extend(o.matrix_world@Vector(v) for v in o.bound_box)
    if not points: continue
    lo=Vector(tuple(min(v[i] for v in points) for i in range(3)));hi=Vector(tuple(max(v[i] for v in points) for i in range(3)));center=(lo+hi)*.5
    size=max(hi-lo)
    bpy.ops.mesh.primitive_plane_add(size=size*10,location=(center.x,center.y,lo.z-size*.001))
    bpy.context.object.data.materials.append(material('Warm backdrop','#EDEBE2'))
    direction=Vector((.24,1.45,.77) if item.stem.startswith('style-parking-') else (.24,-.48,1.14)).normalized()
    bpy.ops.object.camera_add(location=center+direction*size*3)
    cam=bpy.context.object;cam.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO'
    q=cam.rotation_euler.to_quaternion().inverted()
    projected=[q@(v-center) for v in points]
    width=max(v.x for v in projected)-min(v.x for v in projected)
    height=max(v.y for v in projected)-min(v.y for v in projected)
    cam.data.ortho_scale=max(width,height*4/3)*1.19
    scene=bpy.context.scene;scene.camera=cam;scene.render.engine='BLENDER_WORKBENCH'
    sh=scene.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.curvature_ridge_factor=1.35;sh.curvature_valley_factor=1.1;sh.studio_light='paint.sl';sh.background_type='WORLD'
    scene.render.resolution_x=600;scene.render.resolution_y=450;scene.render.resolution_percentage=100;scene.view_settings.view_transform='Standard'
    scene.render.image_settings.file_format='PNG';scene.render.filepath=str(root/(item.stem+'.png'));bpy.ops.render.render(write_still=True)
