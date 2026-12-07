# Blender CLI: studio thumbnails from the compiled manufacturing meshes.
import bpy, math, json, os
from mathutils import Vector
from pathlib import Path
root=Path('/tmp/d3-lab')
selected=set(os.environ.get('D3_RENDER_MODELS','').split(','))-{''}
def rgba(hex):
    rgb=[int(hex[i:i+2],16)/255.0 for i in (1,3,5)]
    return tuple((v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4) for v in rgb)+(1,)
def material(name,hex):
    m=bpy.data.materials.new(name);m.diffuse_color=rgba(hex);return m
for item in sorted(root.glob('*.json')):
    if selected and not any(item.stem==m or item.stem.startswith(m+'-') for m in selected): continue
    entries=json.loads(item.read_text())
    suffixes=['','-2','-3'] if '-' not in item.stem or item.stem=='lab_illusion-arabic' else ['']
    for suffix in suffixes:
        bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
        points=[]
        for i,part in enumerate(entries):
            file=str(root/part['filename'])
            try: bpy.ops.wm.stl_import(filepath=file)
            except AttributeError: bpy.ops.import_mesh.stl(filepath=file)
            o=bpy.context.object;o.data.materials.append(material(part['filename'],part['color']))
            if suffix=='-3' and len(entries)>1 and not item.stem.startswith(('lab_illusion','lab_sweep','lab_crazy')):
                if item.stem in ['lab_rose','lab_cryptex']: o.location.z+=i*9
                elif item.stem in ['lab_family']: o.location.z+=i*8
                elif item.stem in ['lab_shadow','lab_maze']: o.location.x+=i*18
                else: o.location.z+=i*9
            points.extend(o.matrix_world@Vector(v) for v in o.bound_box)
        if not points: continue
        lo=Vector(tuple(min(v[i] for v in points) for i in range(3)));hi=Vector(tuple(max(v[i] for v in points) for i in range(3)));center=(lo+hi)*.5
        size=max(hi-lo)
        bpy.ops.mesh.primitive_plane_add(size=size*10,location=(center.x,center.y,lo.z-size*.001))
        bpy.context.object.data.materials.append(material('Warm backdrop','#EDEBE2'))
        if item.stem.startswith('lab_illusion'):direction=Vector((.45,-1.2,.8) if suffix=='' else (-1,-1,.0001) if suffix=='-2' else (1,-1,.0001)).normalized()
        elif item.stem.startswith('lab_sweep'):direction=Vector((.43,-1.3,1.16) if suffix=='' else (0,0,1) if suffix=='-2' else (-.8,1.1,.9)).normalized()
        elif item.stem.startswith(('lab_cryptex','lab_maze')):direction=Vector((1.4,-.7,.8) if suffix!='-2' else (1.4,0,.28)).normalized()
        elif item.stem.startswith('lab_shadow'):direction=Vector((1.05,-1.5,.8) if suffix!='-2' else (.1,-1.6,.48)).normalized()
        else:direction=Vector((.24,-.48,1.14) if suffix=='' else (0,-.001,1.3) if suffix=='-2' else (-.8,.45,1)).normalized()
        bpy.ops.object.camera_add(location=center+direction*size*3)
        cam=bpy.context.object;cam.rotation_euler=(0,0,0) if item.stem.startswith('lab_sweep') and suffix=='-2' else (-direction).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO'
        q=cam.rotation_euler.to_quaternion().inverted()
        projected=[q@(v-center) for v in points]
        width=max(v.x for v in projected)-min(v.x for v in projected)
        height=max(v.y for v in projected)-min(v.y for v in projected)
        cam.data.ortho_scale=max(width,height*4/3)*1.18
        scene=bpy.context.scene;scene.camera=cam;scene.render.engine='BLENDER_WORKBENCH'
        sh=scene.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.curvature_ridge_factor=1.6;sh.curvature_valley_factor=1.2;sh.studio_light='paint.sl';sh.background_type='WORLD'
        scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100;scene.view_settings.view_transform='Standard'
        scene.render.image_settings.file_format='PNG';scene.render.filepath=str(root/(item.stem+suffix+'.png'));bpy.ops.render.render(write_still=True)
