# Blender headless studio rendering; meshes come from render-vehicle-plates.mjs.
import bpy, json, os
from mathutils import Vector
from pathlib import Path
root=Path('/tmp/d3-vehicle-plates')
selected=set(os.environ.get('D3_RENDER_PLATES','').split(','))-{''}
def rgba(hex):
    rgb=[int(hex[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in rgb)+(1,)
def material(name,hex):
    m=bpy.data.materials.new(name);m.diffuse_color=rgba(hex);return m
for item in sorted(root.glob('*.json')):
    if selected and item.stem not in selected: continue
    manifest=json.loads(item.read_text())
    for shot in manifest['shots']:
        bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
        points=[]
        for p in manifest['parts']:
            bpy.ops.wm.stl_import(filepath=str(root/p['filename']))
            o=bpy.context.object;o.data.materials.append(material(p['filename'],p['color']))
            points.extend(o.matrix_world@Vector(v) for v in o.bound_box)
        lo=Vector(tuple(min(v[i] for v in points) for i in range(3)))
        hi=Vector(tuple(max(v[i] for v in points) for i in range(3)))
        center=(lo+hi)*.5;size=max(hi-lo)
        bpy.ops.mesh.primitive_plane_add(size=size*10,location=(center.x,center.y,lo.z-size*.001))
        bpy.context.object.data.materials.append(material('Backdrop','#F3F0E8'))
        direction=Vector({'iso':(.32,-.55,1.4),'alternate':(-.36,-.52,1.4),'front':(0,0,1)}[shot['view']]).normalized()
        bpy.ops.object.camera_add(location=center+direction*size*3)
        cam=bpy.context.object;cam.rotation_euler=(0,0,0) if shot['view']=='front' else (-direction).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO'
        q=cam.rotation_euler.to_quaternion().inverted();projected=[q@(v-center) for v in points]
        w=max(v.x for v in projected)-min(v.x for v in projected)
        h=max(v.y for v in projected)-min(v.y for v in projected)
        cam.data.ortho_scale=max(w,h*4/3)*1.18
        scene=bpy.context.scene;scene.camera=cam;scene.render.engine='BLENDER_WORKBENCH'
        sh=scene.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.curvature_ridge_factor=1.3;sh.curvature_valley_factor=1.1;sh.studio_light='paint.sl';sh.background_type='WORLD'
        scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100
        scene.view_settings.view_transform='Standard'
        scene.render.image_settings.file_format='PNG';scene.render.filepath=str(root/(shot['name']+'.png'))
        bpy.ops.render.render(write_still=True)
