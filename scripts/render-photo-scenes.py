"""Composite exact printable geometry into generated photographic locations.
Photographic backgrounds are illustrative; no props are exported with a model.
blender -b -t 6 -P scripts/render-photo-scenes.py
"""
import bpy, math, os, json, hashlib, random, sys, importlib.util
from pathlib import Path
from mathutils import Vector, Matrix
from math import radians
here=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('action',here/'render-action-scenes.py')
base=importlib.util.module_from_spec(spec);spec.loader.exec_module(base)
root=base.root;out=root/'photographic';out.mkdir(exist_ok=True)
backgrounds=here/'photo-backdrops'
selected=set(os.environ.get('D3_ACTION_MODELS','').split(','))-{''}
key_ids={'plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','keychain','dual','luggage'}
wall_ids={'house_sign','office_sign','national_address','name_magnet','lab_family','lab_heritage','wall_grid','spool_holder'}
upright={'name','monogram','standalone_name','lab_crazy','house_sign','office_sign','national_address','name_magnet','lab_family','lab_heritage','lightbox','qr_sign','lab_voice','lithophane','topper','wall_grid','spool_holder'}
desk_ids={'monogram','lab_sweep','lab_illusion','desk_sign','lab_crazy','standalone_name','name','qr_sign','lightbox','lithophane','lab_shadow','lab_voice','lab_map','ramadan_lantern','lab_rose','phone_stand','lab_cryptex','lab_maze'}
work_ids={'battery','basket','bin','gridfinity','drawer','modular_drawer','nozzle_organizer','router_mount','rack_shelf','electronics','cable','tool_battery_mount','screw_organizer','silica','wire_guide'}
kitchen_ids={'cookie_tool','logo_cookie','stencil','wax_stamp','topper'}
key_models=['plate','uae_plate','egypt_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','keychain','dual','monogram','luggage']
key_photos=['keys1-0','keys2-1','keys1-2','keys1-1','keys2-2','keys1-3','keys2-3','keys2-0']
def allbounds(objects):
 bpy.context.view_layer.update()
 pts=[o.matrix_world@Vector(c)/base.S for o in objects for c in o.bound_box]
 return Vector([min(p[i] for p in pts) for i in range(3)]),Vector([max(p[i] for p in pts) for i in range(3)])
def scene_for(data):
 ident=data['id'];output=data.get('output',ident);p=data['params'];parts=data['parts'];seed=int.from_bytes(hashlib.sha256(output.encode()).digest()[:4],'little');rng=random.Random(seed)
 M=max(data['bounds']['size']);base.S=2.5/M;S=base.S;product=[]
 for part in parts:
  bpy.ops.wm.stl_import(filepath=str(root/part['filename']));o=bpy.context.object;o.name='Model '+part['part'];o.scale=(S,S,S);base.assign(o,base.mat(part['color'] or '#D8CFB9','printed'));product.append(o)
 bpy.context.view_layer.update()
 def partmove(i,loc=(0,0,0),rot=(0,0,0)):
  if i>=len(product):return
  o=product[i];o.location=base.vec(loc);o.rotation_euler=tuple(radians(a) for a in rot)
 if ident=='electronics':partmove(1,(-(p['inner_width']+2*p['wall']+8),0,p['inner_height']+p['floor_thickness']+p['wall']),(180,0,0))
 if ident=='silica':partmove(1,(-(p['outer_diameter']+8),0,p['height']+p['wall']),(180,0,0))
 if ident=='wax_stamp':
  partmove(0,(0,0,parts[0]['max'][2]),(180,0,0));partmove(1,(-p['diameter']*.78,0,parts[0]['max'][2]+p['handle_height']),(180,0,0))
 if ident=='lab_maze' and p.get('maze_preview')=='open':partmove(1,(M*.62,0,-parts[1]['min'][2]))
 if ident=='lightbox' and len(product)>2:
  product[2].data.materials.clear();base.assign(product[2],base.mat('#F9DB92','light'))
 if ident=='lithophane':
  o=product[0];m=base.mat('#FFF0D4','light');n=m.node_tree.nodes;l=m.node_tree.links
  attr=o.data.color_attributes.new(name='Thickness',type='FLOAT_COLOR',domain='POINT')
  min_t=p['min_thickness'];max_t=p['max_thickness']
  for v in o.data.vertices:
   k=max(0,min(1,(v.co.z-min_t)/max(.1,max_t-min_t)));c=.88*(1-k)**1.7+.08;attr.data[v.index].color=(c,c*.82,c*.58,1)
  nd=n.new('ShaderNodeVertexColor');nd.layer_name='Thickness';bs=n.get('Principled BSDF');l.new(nd.outputs['Color'],bs.inputs['Emission Color']);l.new(nd.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Emission Strength'].default_value=.35
  o.data.materials.clear();base.assign(o,m)
 # Stand the tabletop sculptures in their intended orientation.
 angle=(0,0,180) if ident in ('parking','desk_sign') else (90,0,0) if ident in upright and ident not in key_ids else (0,0,0)
 R=Matrix.Rotation(radians(angle[2]),4,'Z')@Matrix.Rotation(radians(angle[0]),4,'X')
 bpy.context.view_layer.update()
 for o in product:o.matrix_world=R@o.matrix_world
 lo,hi=allbounds(product);center=(lo+hi)/2;size=hi-lo
 wall=ident in wall_ids
 # Center the object and put its base at table height, or back on the wall.
 offset=Vector((-center.x,-center.y,-lo.z))
 for o in product:o.location+=base.vec(offset)
 lo,hi=allbounds(product);center=(lo+hi)/2;size=hi-lo
 props=[];direction=Vector((.20,-1.35,.74));coverage=.58;screen_y=.58;screen_x=.50
 if ident in key_ids:
  idx=(key_models.index(ident)+(seed%7 if '--' in output else 0))%8
  photo=key_photos[idx];direction=Vector((rng.uniform(-.16,.16),-.28,1.5));coverage=.69;screen_y=.51
  if ident=='luggage':photo='personal-2'
  # One unbranded polished split ring, without any car key, logo or fob.
  if p.get('keychain_mode')!='None' and ident!='luggage':
   before=set(bpy.data.objects)
   side=1 if ident=='dual' else -1
   hx=hi.x-3 if side==1 else lo.x+max(2,float(p.get('keychain_hole_d',4))/2+1.8)
   if ident=='keychain':hx=lo.x+float(p.get('height',24))/2
   r=max(5,min(12,M*.12))
   base.ring((hx+side*2,0,2.6),3.6,.48,rot=(0,-27*side,0))
   base.ring_split((hx+side*(r+4),0,1.6),r,.65,rot=(0,3*side,0))
   props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
  if ident=='luggage':
   before=set(bpy.data.objects);xx=lo.x+8;base.box((xx-20,0,3),(38,12,2),'#B78C63','fabric',1);base.line([(xx,0,1.2),(xx-6,0,8),(xx-32,0,9),(xx-40,0,2)],2,'#B78C63','fabric');base.box((xx-33,0,9),(18,17,2),'#36454B','rubber',2);props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
  turn=rng.choice([-24,-16,-8,10,18,27]);base.transform_group(product+props,turn)
 elif ident in ('parking','flip_parking'):
  photo='car-'+str(seed%4);direction=Vector((.09,-1.65,.70));coverage=.49;screen_y=.53 if ident=='parking' else .59
 elif wall:
  photo={'house_sign':'walls-0','office_sign':'walls-2','national_address':'walls-'+str(1 if seed%2==0 else 3),'name_magnet':'walls-2','lab_family':'walls-0','lab_heritage':'walls-3','wall_grid':'walls-2','spool_holder':'walls-2'}[ident]
  direction=Vector((.045,-1,.025));coverage=.46 if ident in ('national_address','house_sign','office_sign') else .52;screen_y=.36 if ident=='house_sign' else .40 if ident=='office_sign' else .45
  if ident=='lab_family':photo='desk-2';screen_y=.28;coverage=.42
  if ident=='national_address':screen_x=.47;screen_y=.34 if photo.endswith('1') else .5
  if ident=='name_magnet':photo='special-0' if (backgrounds/'special-0.jpg').exists() else 'walls-2';coverage=.40
  if ident in ('spool_holder','wall_grid'):
   photo='special-1' if (backgrounds/'special-1.jpg').exists() else 'walls-2';screen_y=.43;direction=Vector((.6,-1.7,.38));coverage=.49
   before=set(bpy.data.objects)
   if ident=='spool_holder':base.spool(0,-p['wall']-p['spool_width']/2+offset.y,offset.z,146,p['spool_width']-4,p['hub_diameter'])
   if ident=='wall_grid' and p.get('wall_grid_mode')=='panel':
    pitch=p['cell_diameter']+p['wall'];step=pitch*.87
    for j,xx in [(min(2,p['rows']-1),-pitch),(min(2,p['rows']-1),pitch),(0,0)]:
     px=xx+(pitch*.25 if j%2 else -pitch*.25)+offset.x;pz=(j-(p['rows']-1)/2)*step+offset.z
     if (root/'wall_grid-hook.stl').exists():
      bpy.ops.wm.stl_import(filepath=str(root/'wall_grid-hook.stl'));o=bpy.context.object;o.scale=(S,S,S);o.rotation_euler=(radians(90),0,0);o.location=base.vec((px,offset.y,pz));base.assign(o,base.mat('#C0A269','printed'))
     base.ring((px,offset.y-p['thickness']-p['hook_depth']+4,pz-10),8,1.2,'#58636A',(90,0,0),'metal');base.rod((px,offset.y-p['thickness']-p['hook_depth']+4,pz-18),(px,offset.y-p['thickness']-p['hook_depth']+4,pz-43),5,'#59656B','metal')
   props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']

 elif ident=='calligraphy_name':
  photo={'calligraphy_name':'keys1-0','calligraphy_name--arabic-pair':'personal-3','calligraphy_name--arabic-only':'keys2-0'}.get(output,'personal-3')
  direction=Vector((.12,-.35,1.55));coverage=.68;screen_x=.50;screen_y=.56
  if p.get('display_mode')=='stand':photo='desk-2';direction=Vector((.20,-1.4,.62));coverage=.60;screen_y=.61
 elif ident in desk_ids:
  photo='desk-'+str(seed%4);direction=Vector((rng.uniform(-.45,.45),-1.35,.64));coverage=.57;screen_y=.64
  if ident in ('lab_sweep','lab_illusion','lab_crazy','name','standalone_name'):photo='desk-'+str((seed+1)%4);direction=Vector((.25,-1.45,.52));coverage=.58
  if ident=='lab_illusion':direction=Vector((1.05,-1.05,.70));coverage=.66
  if ident=='phone_stand':
   # Phone placed on the exact support plane; preserve charging slot.
   before=set(bpy.data.objects);tilt=p['tilt'];seat=-p['base_depth']/2+p['device_thickness']+2*p['wall']+3;L=146;ang=radians(tilt);normal=Vector((0,-math.sin(ang),math.cos(ang)));axisV=Vector((0,math.cos(ang),math.sin(ang)));pc=Vector((0,seat,p['wall']))+normal*(p['wall']+4.3)+axisV*(L/2)+offset
   base.box(pc,(70,L,8),'#2B3539','metal',4,rot=(tilt,0,0));base.box(pc+normal*4.2,(65,L-6,.45),'#152E3B','screen',3,rot=(tilt,0,0))
   props=[o for o in bpy.data.objects if o not in before and o.type=='MESH'];coverage=.52;direction=Vector((.95,-1.25,.76))
  if ident=='lab_rose':
   photo='personal-3';direction=Vector((.24,-.6,1.6));screen_y=.56
   if p.get('open_angle',0)>15:
    before=set(bpy.data.objects);base.ring((0,0,hi.z-3),7,1.3,'#CDB064');base.ellipsoid((0,6,hi.z-1),(4.6,4.6,4),'#E7E9F2','glass');props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
  if ident=='lab_map':direction=Vector((.3,-.85,1.6))
  if ident=='lab_shadow':
   before=set(bpy.data.objects);base.cyl(Vector((0,-p['light_distance'],parts[0]['max'][2]-5))+offset,16,18,'#383B3E','metal',(90,0,0));base.cyl(Vector((0,-p['light_distance']+10,parts[0]['max'][2]-5))+offset,13,1,'#FFF5D9','light',(90,0,0));props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
  if ident=='ramadan_lantern':
   before=set(bpy.data.objects);base.cyl((0,0,8),27,12,'#FFF0B9','light');base.ellipsoid((0,0,17),(8,8,11),'#FFD49A','light');props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']

 elif ident in work_ids:
  photo='workshop-'+str(seed%3);direction=Vector((.32,-1.25,1.1));coverage=.56;screen_y=.64
  if ident in ('drawer','modular_drawer'):photo='workshop-3';direction=Vector((.04,-1.2,1.35));screen_y=.65
  before=set(bpy.data.objects)
  if ident=='battery':
   diam={'AA':14.5,'AAA':10.5,'18650':18,'21700':21}.get(p['battery_type'],p['custom_diameter']);pitch=diam+p['clearance']+p['wall']
   for i in range(p['columns']):
    for j in range(p['rows']):
     if (i+j)%3!=1:base.battery((i-(p['columns']-1)/2)*pitch+offset.x,(j-(p['rows']-1)/2)*pitch+offset.y,2.1,diam-.3,50 if diam<16 else 65)
  elif ident=='nozzle_organizer':
   pitch=p['socket_diameter']+p['wall']+2
   for i in range(p['columns']):
    for j in range(p['rows']):
     if (i+j)%3!=1:
      xx=(i-(p['columns']-1)/2)*pitch+offset.x;yy=(j-(p['rows']-1)/2)*pitch+offset.y;base.cyl((xx,yy,hi.z+1.5),7.6,3,'#BD9A51','metal',verts=6);base.cyl((xx,yy,hi.z+4),4.0,2.3,'#DEC780','metal');base.cyl((xx,yy,hi.z+5.2),1.3,.2,'#32393D','metal')
  elif ident=='basket':
   for xx,yy in [(-30,-20),(26,-20),(-30,20),(26,20)]:
    bh=64 if xx<0 else 56;base.cyl((xx,yy,3+bh/2),21,bh,'#DFD9CE','plastic');base.cyl((xx,yy,3+bh+3),15,7,'#467674','plastic');base.box((xx,yy-10.5,28),(12,1,14),'#8AACA1','paper',.5)
  elif ident in ('bin','gridfinity','screw_organizer','drawer','modular_drawer'):
   cols=p.get('columns',3);rows=p.get('rows',2);iw=p.get('inner_width',size.x-4);ide=p.get('inner_depth',size.y-4);pitchx=iw/cols;pitchy=ide/rows
   for i in range(min(cols,5)):
    for j in range(min(rows,4)):
     xx=(i-(cols-1)/2)*pitchx;yy=(j-(rows-1)/2)*pitchy
     base.hardware(xx,yy,3,kind='screw' if (i+j)%2 else 'nut',d=5,length=10)
  elif ident=='wire_guide':
   radius=p['cable_diameter']/2+.35;pitch=2*(radius+p['wall'])+2;zc=p['base_thickness']+radius+p['wall']-.6
   for i in range(p['cable_count']):
    xx=(i-(p['cable_count']-1)/2)*pitch+offset.x;base.line([(xx,-M*.65,zc),(xx,-M*.28,zc),(xx,M*.25,zc),(xx+(-1)**i*9,M*.55,zc)],p['cable_diameter']/2,['#263F4C','#BFB8A3','#647D84','#B19569'][i%4])
  elif ident=='tool_battery_mount':
   bw=p['rail_width']-2;bl=p['rail_length']-12;base.box((0,-5,p['wall']+19),(bw,bl,36),'#354049','rubber',5);base.box((0,-5,p['wall']+34),(bw+10,bl+8,10),'#C6993A','plastic',4)
  elif ident=='router_mount':
   for o in product:o.location.z+=12*S
   w0=min(p['inner_width']-6,112);d0=min(p['inner_depth']-6,112);base.box((0,0,5),(110,110,10),'#32363A','rubber',4);base.box((0,0,12+p['floor_thickness']+55),(w0,d0,110),'#E0E2DD','plastic',7)
   for i in [-1,1]:base.rod((i*w0*.32,d0*.29,110),(i*w0*.45,d0*.29,160),4,'#5E686B','plastic')
  elif ident=='rack_shelf':
   rw=p['rack_width'];W0=rw-2*p['ear_width']
   for side in [-1,1]:base.box((side*(rw/2+6),-5,54),(14,12,108),'#303B42','metal',1)
   base.box((0,-5,103),(rw+25,13,8),'#303B42','metal',1);base.box((0,47,15),(W0*.65,76,22),'#27323A','plastic',3)
   for i in range(4):base.line([(-25+i*13,7,14),(-25+i*13,-18,12),(-15+i*14,-30,5),(-M*.35+i*16,-45,4)],2.3,['#587F86','#C8A66D','#537681','#B2B7B7'][i])
  elif ident=='electronics':
   base.line([(0,-p['inner_depth']/2,9),(0,-45,9),(-20,-60,3),(-62,-67,3)],2.4,'#35434B')
  elif ident=='cable':
   cx=offset.x;cy=-p['plate_width']/2-p['cable_diameter']/2+.2+offset.y;base.line([(cx,cy,0),(cx,cy,9),(cx,cy,20),(cx-4,cy-12,20),(cx-M*.65,cy-20,13)],p['cable_diameter']/2,'#262F36')
  elif ident=='silica':
   base.spool(85,22,67,134,64,56,color='#B89B75');direction=Vector((-.35,-1.5,.75));coverage=.66
  props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']

 elif ident in kitchen_ids:
  photo={'cookie_tool':'kitchen-0','logo_cookie':'kitchen-0','stencil':'kitchen-1','wax_stamp':'kitchen-3','topper':'kitchen-2'}[ident]
  direction=Vector((.08,-.9,1.45));coverage=.52;screen_y=.60
  if ident=='topper':
   photo='special-2' if (backgrounds/'special-2.jpg').exists() else 'kitchen-2';direction=Vector((.03,-1.5,.23));coverage=.52;screen_y=.54;screen_x=.51
   # Hide the insertion portion of the stick beneath the real cake icing.
   for o in product:o.location.z-=p['stick_length']*.72*S
  if ident=='stencil':
   photo='special-3' if (backgrounds/'special-3.jpg').exists() else 'kitchen-1';direction=Vector((.015,-.01,1.8));coverage=1.27;screen_y=.50;screen_x=.56
  if ident=='wax_stamp':
   direction=Vector((.26,-1.25,.9));coverage=.47
   before=set(bpy.data.objects);base.cyl((-M*.42,-M*.24,1.5),p['diameter']*.86,3,'#A9483E','ceramic');props=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
 elif ident=='bookmark':
  photo='personal-0';direction=Vector((.02,-.12,1.6));coverage=.62;screen_x=.59;screen_y=.48
 else:photo='personal-'+str(seed%4)
 focus=product+props;lo,hi=allbounds(focus);center=(lo+hi)/2
 # Physical cast/contact shadows are rendered onto a transparent catcher,
 # then composited over the actual photographic pixels without altering them.
 if wall:
  catcher=base.box((center.x,hi.y+.15+2,center.z),(M*10,4,M*10),'#BDB8B0','paper')
 else:catcher=base.box((center.x,center.y,-2),(M*15,M*15,4),'#B9B7B3','paper')
 catcher.is_shadow_catcher=True
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.render.film_transparent=True
 scene.cycles.samples=int(os.environ.get('D3_PHOTO_SAMPLES','28'));scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.065;scene.cycles.adaptive_min_samples=8;scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=3
 scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.7,.74,.8,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.5
 target=base.vec(center);sign=-1 if seed%3 else 1
 if wall:sign=-1
 for name,offset,power,sz,col in [('Daylight',(sign*3,-4,5),520,4.2,(1,.93,.83)),('Fill',(-sign*4,-2,4),180,4.5,(.83,.91,1)),('Bounce',(1,3,4),80,4,(1,.95,.86))]:
  if ident=='lithophane':power*=.4
  bpy.ops.object.light_add(type='AREA',location=target+Vector(offset));a=bpy.context.object;a.name=name;a.data.energy=power;a.data.shape='DISK';a.data.size=sz;a.data.color=col;a.rotation_euler=(target-a.location).to_track_quat('-Z','Y').to_euler()
 direction.normalize();q=(-direction).to_track_quat('-Z','Y')
 pts=[q.inverted()@(o.matrix_world@Vector(c)-target) for o in focus for c in o.bound_box]
 w=2*max(abs(v.x) for v in pts);h=2*max(abs(v.y) for v in pts)
 frame=max(w,h*4/3)/coverage;lens=60;dist=frame*lens/36
 bpy.ops.object.camera_add(location=target+direction*dist);cam=bpy.context.object;cam.rotation_euler=q.to_euler();cam.data.lens=lens;cam.data.sensor_width=36
 cam.data.shift_x=(.5-screen_x);cam.data.shift_y=(screen_y-.5)*.75
 scene.camera=cam;scene.render.resolution_x=640;scene.render.resolution_y=480;scene.render.resolution_percentage=100
 scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
 scene.use_nodes=True;tree=scene.node_tree;tree.nodes.clear()
 photoNode=tree.nodes.new('CompositorNodeImage');photoNode.image=bpy.data.images.load(str(backgrounds/(photo+'.jpg')),check_existing=True)
 layers=tree.nodes.new('CompositorNodeRLayers');over=tree.nodes.new('CompositorNodeAlphaOver');over.inputs[0].default_value=1
 tree.links.new(photoNode.outputs['Image'],over.inputs[1]);tree.links.new(layers.outputs['Image'],over.inputs[2]);comp=tree.nodes.new('CompositorNodeComposite');tree.links.new(over.outputs[0],comp.inputs[0])
 scene.render.filepath=str(out/(output+'.png'));bpy.ops.render.render(write_still=True)
 print('PHOTO OK',output,photo,flush=True)

fail=[]
for file in sorted(root.glob('*.json'),key=lambda f:('--' in f.stem,f.stem)):
 if 'audit-report' in file.stem or selected and file.stem not in selected or (out/(file.stem+'.png')).exists() and os.environ.get('D3_PHOTO_OVERWRITE')!='1':continue
 try:base.reset();scene_for(json.loads(file.read_text()))
 except Exception as e:
  import traceback;traceback.print_exc();print('PHOTO FAIL',file.stem,str(e),flush=True);fail.append(file.stem)
if fail:raise RuntimeError('Failed: '+', '.join(fail))
