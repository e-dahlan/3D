"""Contextual product renders from the actual compiled geometry. Props are
illustrative, and are not included in the downloadable models.
Run: blender -b -t 6 -P scripts/render-action-scenes.py
D3_ACTION_MODELS can select comma-separated model IDs.
"""
import bpy, math, json, os, random, sys, hashlib
from mathutils import Vector, Matrix
from pathlib import Path
from math import sin, cos, pi, radians
root=Path(os.environ.get('D3_ACTION_DIR','/tmp/d3-action'))
textures=Path(__file__).resolve().parent/'action-textures'
selected=set(os.environ.get('D3_ACTION_MODELS','').split(','))-{''}
S=1
materials={}
def rgba(h):
    h=h.lstrip('#')
    if len(h)!=6:return (.2,.2,.2,1)
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
def mat(h,kind='plastic'):
    k=(h,kind)
    if k in materials:return materials[k]
    m=bpy.data.materials.new(kind+' '+h);m.diffuse_color=rgba(h);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=rgba(h)
    bs.inputs['Roughness'].default_value={'metal':.25,'rubber':.7,'wood':.56,'glass':.19,'paper':.85,'ceramic':.25,'screen':.18,'fabric':.9,'printed':.42,'light':.3}.get(kind,.46)
    if kind=='metal':bs.inputs['Metallic'].default_value=.96
    if kind=='rubber':bs.inputs['Roughness'].default_value=.48
    if kind=='printed':bs.inputs['Coat Weight'].default_value=.12
    if kind.startswith('photo:'):
        tile=kind.split(':')[1];f=textures/(tile+'.jpg')
        if f.exists():
            image=n.new('ShaderNodeTexImage');image.image=bpy.data.images.load(str(f),check_existing=True);image.extension='REPEAT'
            coord=n.new('ShaderNodeTexCoord');mul=n.new('ShaderNodeVectorMath');mul.operation='MULTIPLY';scale=1/max(.001,S*({'leather':55,'cognac':70,'wood':175,'stone':165,'fabric':60,'concrete':155}[tile]));mul.inputs[1].default_value=(scale,scale,scale)
            l.new(coord.outputs['Object'],mul.inputs[0])
            # Mirror-repeat the source material so tile edges have no jumps in color.
            sep=n.new('ShaderNodeSeparateXYZ');comb=n.new('ShaderNodeCombineXYZ');l.new(mul.outputs['Vector'],sep.inputs[0])
            for axis in ('X','Y','Z'):
                ping=n.new('ShaderNodeMath');ping.operation='PINGPONG';ping.inputs[1].default_value=1.0;l.new(sep.outputs[axis],ping.inputs[0]);l.new(ping.outputs[0],comb.inputs[axis])
            l.new(comb.outputs[0],image.inputs[0]);l.new(image.outputs['Color'],bs.inputs['Base Color']);bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.16;bump.inputs['Distance'].default_value=.006;l.new(image.outputs['Color'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal']);bs.inputs['Roughness'].default_value={'wood':.41,'stone':.57,'leather':.44,'cognac':.46,'fabric':.84,'concrete':.73}[tile]
    if kind=='glass':bs.inputs['Transmission Weight'].default_value=.88
    if kind=='light':bs.inputs['Emission Color'].default_value=rgba(h);bs.inputs['Emission Strength'].default_value=1.6
    if kind in ('wood','rubber','paper','fabric','printed'):
        tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value={'wood':6,'rubber':190,'paper':140,'fabric':180,'printed':270}[kind];tex.inputs['Detail'].default_value=2
        co=n.new('ShaderNodeTexCoord')
        if kind=='wood':
            v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(.7,35,6);l.new(co.outputs['Generated'],v.inputs[0]);l.new(v.outputs[0],tex.inputs['Vector'])
            ramp=n.new('ShaderNodeValToRGB');c=rgba(h);ramp.color_ramp.elements[0].position=.13;ramp.color_ramp.elements[0].color=tuple(v*.65 for v in c[:3])+(1,);ramp.color_ramp.elements[1].position=.87;ramp.color_ramp.elements[1].color=tuple(min(1,v*1.25) for v in c[:3])+(1,);l.new(tex.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],bs.inputs['Base Color'])
        else:l.new(co.outputs['Generated'],tex.inputs['Vector'])
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15 if kind=='printed' else .22;bump.inputs['Distance'].default_value=.0035 if kind=='printed' else .008;l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],bs.inputs['Normal'])
    if kind=='printed':
        wave=n.new('ShaderNodeTexWave');wave.wave_type='BANDS';wave.bands_direction='Z';wave.inputs['Scale'].default_value=max(1,1/(S*.24*20));wave.inputs['Distortion'].default_value=.04;coord=n.new('ShaderNodeTexCoord');l.new(coord.outputs['Object'],wave.inputs[0]);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.13;b.inputs['Distance'].default_value=.0035;l.new(wave.outputs['Color'],b.inputs['Height']);l.new(b.outputs['Normal'],bs.inputs['Normal'])
    materials[k]=m;return m
def assign(o,m):
    o.data.materials.append(m);return o
def vec(v):return Vector(v)*S
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
    return o
def box(pos,size,h,kind='plastic',bev=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=vec(pos));o=bpy.context.object;o.dimensions=vec(size);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        b=o.modifiers.new('Rounded edges','BEVEL');b.width=bev*S;b.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    o.rotation_euler=tuple(radians(x) for x in rot);return assign(o,mat(h,kind))
def cyl(pos,d,h,color,kind='plastic',rot=(0,0,0),verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=d*S/2,depth=h*S,location=vec(pos),rotation=tuple(radians(x) for x in rot));o=assign(bpy.context.object,mat(color,kind));
    for face in o.data.polygons:face.use_smooth=abs(face.normal.z)<.5
    return o
def ring(pos,r,t,h='#C1C7CA',rot=(0,0,0),kind='metal'):
    bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=12,major_radius=r*S,minor_radius=t*S,location=vec(pos),rotation=tuple(radians(x) for x in rot));return smooth(assign(bpy.context.object,mat(h,kind)))
def ellipsoid(pos,size,h,kind='plastic'):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=vec(pos));o=bpy.context.object;o.scale=vec(tuple(x/2 for x in size));return smooth(assign(o,mat(h,kind)))
def line(points,r,h,kind='rubber'):
    c=bpy.data.curves.new('Flexible cord','CURVE');c.dimensions='3D';c.resolution_u=18;c.bevel_depth=r*S;c.bevel_resolution=3
    sp=c.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
    for b,p in zip(sp.bezier_points,points):b.co=vec(p);b.handle_left_type='AUTO';b.handle_right_type='AUTO'
    o=bpy.data.objects.new('Cord',c);bpy.context.collection.objects.link(o);o.data.materials.append(mat(h,kind));return o
def rod(a,b,d,h,kind='metal'):
    a,b=Vector(a),Vector(b);o=cyl((a+b)/2,d,(b-a).length,h,kind);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def txt(s,pos,size,color='#E6E8E6',rot=(90,0,0)):
    c=bpy.data.curves.new('Prop label','FONT');c.body=s;c.align_x='CENTER';c.align_y='CENTER';c.size=size*S;c.extrude=.1*S
    o=bpy.data.objects.new(s,c);bpy.context.collection.objects.link(o);o.location=vec(pos);o.rotation_euler=tuple(radians(a) for a in rot);o.data.materials.append(mat(color))
def book(x,y,z,w,d,h,color='#687D79'):
    t=min(1.2,h*.2);box((x,y,z+h/2),(w,d,h-2*t),'#F0E7D7','paper',.35);box((x,y,z+t/2),(w+3,d+3,t),color,'fabric',.4);box((x,y,z+h-t/2),(w+3,d+3,t),color,'fabric',.4);box((x-w/2-1,y,z+h/2),(2,d+3,h),color,'fabric',.4)
def pen(a,b,color='#213940'):rod(a,b,6,color,'plastic');rod(a,Vector(a)+(Vector(b)-Vector(a))*.13,3.2,'#B3B8BC','metal')
def plant(x,y,z,r):
    cyl((x,y,z+r*.45),r*1.65,r*.9,'#CBB89F','ceramic');cyl((x,y,z+r*.91),r*1.45,.8,'#47362C','rubber')
    for i in range(7):
        a=i*2.4;p=(x+cos(a)*r*.64,y+sin(a)*r*.64,z+r*(1.5+i%3*.22));rod((x,y,z+r*.88),p,r*.035,'#44634C','plastic');o=ellipsoid(p,(r*.53,r*.25,r*1.15),'#547B52');o.rotation_euler=(radians(20+i*6),radians(38),a)
def hardware(x,y,z,kind='screw',d=6,length=17):
    if kind=='nut':
        cyl((x,y,z+d*.3),d*1.7,d*.6,'#A9B2B9','metal',verts=6);cyl((x,y,z+d*.61),d*.8,.25,'#5E666A','metal')
    else:
        cyl((x,y,z+length/2),d*.55,length,'#A7B3BE','metal');cyl((x,y,z+length),d,2.1,'#9AA3A8','metal',verts=24);box((x,y,z+length+1.1),(d*.7,.65,.2),'#444C50')
def battery(x,y,z,d=14.5,h=50):
    cyl((x,y,z+h/2),d,h,'#55605F','metal');cyl((x,y,z+h*.14),d+.08,h*.28,'#C5A15E','metal');cyl((x,y,z+h+.6),d*.36,1.2,'#D2D4D4','metal');cyl((x,y,z+.45),d+.1,.9,'#C6C9C8','metal')
def circuit(x,y,z,w,d):
    box((x,y,z),(w,d,1.7),'#356A62','plastic',.8)
    for i in range(4):box((x-w*.3+i*w*.2,y,z+2.4),(w*.12,d*.22,3.1),'#282F32','plastic',.5)
    for i in range(9):box((x-w*.4+i*w*.1,y-d*.39,z+1.5),(w*.05,3,1.6),'#CBB36E','metal')
    box((x,y+d*.32,z+3),(w*.34,d*.2,5),'#B7BDBE','metal',.5)
def transform_group(objects,angle,origin=(0,0,0)):
    R=Matrix.Translation(vec(origin))@Matrix.Rotation(radians(angle),4,'Z')
    for ob in objects:ob.matrix_world=R@ob.matrix_world
def ring_split(pos,r,t,h='#C5C9CE',rot=(0,0,0)):
    # Two offset steel turns and the slightly raised end of a split ring.
    q=Matrix.Rotation(radians(rot[1]),3,'Y')@Matrix.Rotation(radians(rot[0]),3,'X')
    p=Vector(pos)
    for off in [-t*.70,t*.70]:ring(p+q@Vector((0,0,off)),r,t,h,rot)
def fob_shell(profile,z,thickness,color,kind='rubber'):
    # Sculpted longitudinal body; rounded elliptical sections instead of blocks.
    V=[];F=[];N=24
    for xx,yy in profile:
        for k in range(N):
            a=2*pi*k/N;v=sin(a);u=cos(a)
            V.append((xx*S, yy*math.copysign(abs(u)**.70,u)*S,(z+thickness*.5*math.copysign(abs(v)**.78,v))*S))
    for j in range(len(profile)-1):
        for k in range(N):F.append((j*N+k,j*N+(k+1)%N,(j+1)*N+(k+1)%N,(j+1)*N+k))
    F.extend([tuple(reversed(range(N))),tuple((len(profile)-1)*N+k for k in range(N))])
    mesh=bpy.data.meshes.new('Sculpted key remote');mesh.from_pydata(V,[],F);mesh.update()
    o=bpy.data.objects.new('Key remote',mesh);bpy.context.collection.objects.link(o);assign(o,mat(color,kind));smooth(o)
    mod=o.modifiers.new('Smooth molded body','SUBSURF');mod.levels=2;mod.render_levels=2
    return o
def lock_symbol(x,y,z,opened=False):
    # Tiny white lock icon, printed on the rubber button.
    box((x,y,z),(3.3,2.8,.10),'#DACFD0','plastic',.22)
    pts=[(x-1.1,y+1.1,z),(x-1.1,y+2.4,z),(x,y+3,z),(x+1.1,y+2.4,z),(x+1.1,y+(.55 if opened else 1.1),z)]
    line(pts,.19,'#D8DADF','plastic')
def fob_brand(mark,pos):
    x,y,z=pos
    if mark=='BMW':
        cyl((x,y,z),9,.50,'#1B2023','rubber');ring((x,y,z+.43),4.1,.32,'#BFC4C4',kind='metal')
        for i in range(4):
            v=[(x,y,z+.42)]+[(x+3*cos(a)*1,y+3*sin(a)*1,z+.42) for a in [i*pi/2+j*pi/24 for j in range(13)]]
            m=bpy.data.meshes.new('Blue white roundel');m.from_pydata([vec(q) for q in v],[],[tuple(range(len(v)))]);m.update();o=bpy.data.objects.new('Roundel',m);bpy.context.collection.objects.link(o);assign(o,mat('#E9E8E3' if i%2==0 else '#2863A4','ceramic'))
    elif mark=='Mercedes':
        ring((x,y,z),4.55,.31,'#D5D9DF')
        for a in [pi/2,pi/2+2*pi/3,pi/2+4*pi/3]:rod((x,y,z),(x+4.2*cos(a),y+4.2*sin(a),z),.75,'#D5D9DF')
    elif mark=='Audi':
        for i in range(4):ring((x+(i-1.5)*3.0,y,z),2.15,.24,'#C6CED1')
    elif mark=='Toyota':
        for a,sz in [(0,(7,4)),(90,(4,2.5)),(0,(4,2.1))]:
            o=ring((x,y,z),1,.11,'#D6D9DC');o.scale.x=sz[0]/2;o.scale.y=sz[1]/2;o.rotation_euler.z=radians(a)
    else:
        txt(mark.upper(),(x,y,z),3.2 if len(mark)>6 else 4.2,'#CFD2D4',(0,0,90))
def keyset(hole,side,span,mark,style,twist):
    x,y,z=hole;sg=side;before=set(bpy.context.scene.objects)
    ring((x+sg*2.1,y,3.25),3.8,.53,rot=(0,-43*sg,0))
    mx=x+sg*17;my=y+3.8*twist
    ring_split((mx,my,2.6),12,.72,rot=(0,5*sg,twist*5))
    # Rotate the fob independently around the main ring. Each brand has a
    # distinctive shape, trim, color and button arrangement.
    shapes=[
       ([(4,3),(7,9),(15,13),(28,14),(51,12.6),(62,7),(65,1)],11,'#15171A','#6B7075'),
       ([(3,2),(8,11),(19,15),(45,15),(58,11),(63,4),(64,1)],12,'#202227','#BABCC0'),
       ([(3,2),(8,8),(22,12.5),(46,13.5),(63,11),(68,3),(69,1)],10,'#191B1D','#A6ADB6'),
       ([(3,2),(7,12),(18,15),(46,15),(57,12),(63,3),(64,1)],12,'#15171A','#3C4448'),
       ([(2,2),(8,10),(16,12),(45,11.6),(57,10),(61,3),(62,1)],11,'#232225','#B9C3C9')]
    profile,thick,base,trim=shapes[style%len(shapes)]
    fbefore=set(bpy.context.scene.objects)
    # Metal eyelet at base of the fob links into the main split-ring.
    ring((2,0,3.0),4.1,.72,'#B9BFC6',rot=(0,18,0))
    if style==3:
        # Squarer Audi/Kia style rectangular key with separate polished side rail.
        box((33,0,thick*.43),(58,27,thick*.82),trim,'metal',5)
        box((33,0,thick*.62),(56,24,thick*.69),base,'rubber',4.2)
    elif style==2:
        # Mercedes-like polished chrome frame around black inlay.
        fob_shell([(a,b+.85) for a,b in profile],thick*.49,thick,trim,'metal')
        fob_shell([(a,b*.87) for a,b in profile],thick*.65,thick*.71,base,'rubber')
    else:
        fob_shell(profile,thick*.50,thick,base,'rubber')
        if style%3!=1:fob_shell([(a,b+.30) for a,b in profile],thick*.48,1.6,trim,'metal')
    # Outer stainless trim remains visible, molded buttons have seams.
    z=thick*.96;bodylength=profile[-1][0]
    yy=0
    for i in range(3 if style%3!=0 else 2):
        xx=18+i*12.3
        box((xx,yy,z-.15),(10.5,17 if style%2==0 else 12,1.35),'#24262A','rubber',1.8)
        if i<2:lock_symbol(xx,yy-.8,z+.56,i==1)
        else:txt('HOLD',(xx,yy,z+.63),3.7,'#D1D3D1',(0,0,90))
    fob_brand(mark,(bodylength-11,0,z+.30))
    if style%3==0:box((13,-11,z-3),(13,1.5,3),'#AEB4B8','metal',.5)
    bpy.context.view_layer.update()
    a=(0 if sg>0 else 180)+twist*24
    theta=radians(a)
    origin=(mx+10.5*cos(theta),my+10.5*sin(theta),0)
    transform_group([o for o in bpy.context.scene.objects if o not in fbefore],a,origin)
    # Sometimes the remote shares the ring with an actual cut Yale-style
    # key; sometimes it is a single smart key. No repeated key arrangement.
    if style%3!=1:
        kbefore=set(bpy.context.scene.objects)
        ring((2,0,2.6),3.1,.6,'#B7B9B6')
        # Brass/nickel key bow and notched blade, laid on the same surface.
        ring((12,0,1.9),8.0,2.0,'#C7C0A4' if style%2==0 else '#A9B0B4',kind='metal')
        outline=[(18,-4.5),(49,-4.5),(54,-1.5),(54,3.2),(48,3.2),(46,1.5),(43,3.2),(40,3.2),(38,0.9),(35,3.2),(31,3.2),(28,1.1),(24,4.5),(18,4.5)]
        verts=[vec((xx,yy,zz)) for zz in [.6,2.6] for xx,yy in outline];N=len(outline);faces=[tuple(reversed(range(N))),tuple(N+i for i in range(N))]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)]
        m=bpy.data.meshes.new('Notched metal key');m.from_pydata(verts,[],faces);m.update();ob=bpy.data.objects.new('Spare key',m);bpy.context.collection.objects.link(ob);assign(ob,mat('#BBB9AD','metal'));bev=ob.modifiers.new('Milled edges','BEVEL');bev.width=.24*S;bev.segments=3
        box((34,-2,2.76),(26,1.1,.15),'#767C7B','metal',.25)
        bpy.context.view_layer.update();ka=(0 if sg>0 else 180)-twist*39-22;kt=radians(ka)
        transform_group([o for o in bpy.context.scene.objects if o not in kbefore],ka,(mx+10*cos(kt),my+10*sin(kt),0))
    return [o for o in bpy.context.scene.objects if o not in before]

def scenic_backdrop(x,y,z,w,h,texture='street.jpg',mirror=False):
    # A generated photographic backdrop behind the windscreen, used as an
    # emissive image plane so the model casts no shadow onto the distant scene.
    f=textures/texture
    if not f.exists():return
    vs=[(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)]
    me=bpy.data.meshes.new('Distant view');me.from_pydata([vec(v) for v in vs],[],[(0,1,2,3)]);me.update()
    uv=me.uv_layers.new(name='View texture')
    for i,co in enumerate([(1,0),(0,0),(0,1),(1,1)] if mirror else [(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=co
    ob=bpy.data.objects.new('Street beyond windscreen',me);bpy.context.collection.objects.link(ob)
    m=bpy.data.materials.new('Outdoor background');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    n.clear();im=n.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(f),check_existing=True);em=n.new('ShaderNodeEmission');em.inputs['Strength'].default_value=.88;l.new(im.outputs['Color'],em.inputs['Color']);out=n.new('ShaderNodeOutputMaterial');l.new(em.outputs[0],out.inputs['Surface']);assign(ob,m)
    ob.visible_diffuse=False;ob.visible_glossy=False;ob.visible_shadow=False

def stitches(y,xmin,xmax,z,thread='#BCAC8E',step=5):
    for xx in range(int(xmin),int(xmax),step):
        line([(xx,y-.7,z),(xx+step*.55,y+.35,z+.15)],.16,thread,'fabric')
def cup(x,y,z,r,color='#EEE3CE'):
    # ceramic cup with separate coffee surface and handle
    bpy.ops.mesh.primitive_torus_add(major_radius=r*S,minor_radius=2.4*S,major_segments=64,minor_segments=12,location=vec((x,y,z+43)));assign(bpy.context.object,mat(color,'ceramic'))
    cyl((x,y,z+22),r*2+1,42,color,'ceramic');cyl((x,y,z+43.2),r*2-3,.6,'#8F6241','plastic')
    ring((x+r+9,y,z+23),13,3,color,(90,0,0),'ceramic')
def spool(x,y,z,diam=190,width=64,hub=52,rot=(90,0,0),color='#CA7C4E'):
    # annular geometry so the physical holder remains inside an open hub
    def annulus(r1,r2,dep,pos,h,kind):
        verts=[];faces=[];N=64
        for zz in (-dep/2,dep/2):
            for rr in (r1,r2):
                verts.extend([(rr*cos(i*2*pi/N)*S,rr*sin(i*2*pi/N)*S,zz*S) for i in range(N)])
        for i in range(N):
            j=(i+1)%N
            faces += [(i,j,N+j,N+i),(2*N+i,3*N+i,3*N+j,2*N+j),(i,2*N+i,2*N+j,j),(N+i,N+j,3*N+j,3*N+i)]
        me=bpy.data.meshes.new('Annular spool');me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new('Spool',me);bpy.context.collection.objects.link(o);o.location=vec(pos);o.rotation_euler=tuple(radians(a) for a in rot);assign(o,mat(h,kind));smooth(o)
    q=Matrix.Rotation(radians(rot[0]),3,'X');v=Vector((x,y,z))
    annulus(hub/2,diam*.44,width-8,v,color,'plastic')
    for zz in [-width/2+2,width/2-2]:annulus(hub/2,diam/2,4,v+q@Vector((0,0,zz)),'#3C4145','plastic')
    for zz in range(int(-width/2+6),int(width/2-6),2):ring(v+q@Vector((0,0,zz)),diam*.44,.45,color,rot,'plastic')
def reset():
    global materials
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for me in list(bpy.data.meshes):
        if not me.users:bpy.data.meshes.remove(me)
    for m in list(bpy.data.materials):
        if not m.users:bpy.data.materials.remove(m)
    materials={}
def make_scene(data):
    global S
    ident=data['id'];output=data.get('output',ident);seed=int.from_bytes(hashlib.sha256(output.encode()).digest()[:4],'little');rng=random.Random(seed);p=data['params'];parts=data['parts'];dim=data['bounds']['size'];W,D,H=dim;M=max(dim)
    S=2.5/M
    # Import the exact STLs. Parts in print layout are positioned in their
    # designed installed location; the original files are never edited.
    product=[]
    for part in parts:
        bpy.ops.wm.stl_import(filepath=str(root/part['filename']));o=bpy.context.object;o.name='Model · '+part['part'];o.scale=(S,S,S);assign(o,mat(part['color'] or '#D8CFB9','printed'))
        product.append(o)
    bpy.context.view_layer.update()
    def partmove(i,loc=(0,0,0),rot=(0,0,0)):
        o=product[i];o.location=vec(loc);o.rotation_euler=tuple(radians(a) for a in rot)
    upright={'name','monogram','standalone_name','lab_crazy','house_sign','office_sign','national_address','name_magnet','lab_family','lab_heritage','lightbox','qr_sign','lab_voice','lithophane','topper','wall_grid','spool_holder','silica'}
    if ident in ['parking','desk_sign']:angle=(0,0,180)
    elif ident in upright:angle=(90,0,0)
    else:angle=(0,0,0)
    if ident=='electronics':
        # Closed box + visible power/IO cable. Lid's locating lip is flipped inward.
        partmove(1,(-(p['inner_width']+2*p['wall']+8),0,p['inner_height']+p['floor_thickness']+p['wall']),(180,0,0))
    if ident=='silica':
        partmove(1,(-(p['outer_diameter']+8),0,p['height']+p['wall']),(180,0,0))
    if ident=='wax_stamp':
        # Stamp face down, handle inserted into its blind socket.
        partmove(0,(0,0,parts[0]['max'][2]),(180,0,0))
        partmove(1,(-p['diameter']*.78,0,parts[0]['max'][2]+p['handle_height']),(180,0,0))
    if ident=='lab_maze' and p.get('maze_preview')=='open':partmove(1,(M*.62,0,-parts[1]['min'][2]))
    if ident=='lightbox':
        # Make the name luminous to illustrate its intended LED illumination.
        product[2].data.materials.clear();assign(product[2],mat('#F9DB92','light'))
    if ident=='lithophane':
        # Shade the actual relief thickness, simulating transmitted LED light.
        o=product[0];m=mat('#FFF0D4','light');n=m.node_tree.nodes;l=m.node_tree.links
        attr=o.data.color_attributes.new(name='Thickness',type='FLOAT_COLOR',domain='POINT')
        min_t=p['min_thickness'];max_t=p['max_thickness']
        for v in o.data.vertices:
            k=max(0,min(1,(v.co.z-min_t)/max(.1,max_t-min_t)))
            c=.88*(1-k)**1.7+.08;attr.data[v.index].color=(c,c*.82,c*.58,1)
        nd=n.new('ShaderNodeVertexColor');nd.layer_name='Thickness'
        bs=n.get('Principled BSDF');l.new(nd.outputs['Color'],bs.inputs['Emission Color']);l.new(nd.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Emission Strength'].default_value=1.5
        o.data.materials.clear();assign(o,m)
    # Rigid display rotation for every part, preserving relative assembly.
    bpy.context.view_layer.update()
    R=Matrix.Rotation(radians(angle[2]),4,'Z')@Matrix.Rotation(radians(angle[0]),4,'X')
    for o in product:o.matrix_world=R@o.matrix_world
    bpy.context.view_layer.update()
    pts=[o.matrix_world@Vector(c)/S for o in product for c in o.bound_box]
    lo=Vector([min(v[i] for v in pts) for i in range(3)]);hi=Vector([max(v[i] for v in pts) for i in range(3)])
    center=(lo+hi)/2;size=hi-lo
    # Orient wall-mounted parts in the middle of an actual wall scene.
    wall_ids={'house_sign','national_address','office_sign','name_magnet','lab_family','lab_heritage','wall_grid','spool_holder'}
    wall=ident in wall_ids
    floor_z=0 if not wall else -M*.7
    lift=(-lo.z if not wall else -lo.z+M*.18)
    if ident=='topper':lift=-lo.z+9
    if ident=='silica':lift=67
    for o in product:o.location.z+=lift*S
    lo.z+=lift;hi.z+=lift;center.z+=lift
    x,y,z=center;w,d,h=size
    # Material and camera intent, specific to the use case.
    ground='#CAB49A';kind='wood';wallcolor='#E9E1D6';direction=Vector((.8,-1.4,1.3));look=Vector(center);frame=max(w,d,h)*1.55
    backdrop=True;focus_objects=product
    if ident in ['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','keychain','dual']:
        # Country/preset-specific editorial scene. Scene layout differs in
        # key brand, key angle, physical setting, finish and camera.
        profiles={
          'plate':('Toyota',0,'leather',-18,1.0),
          'egypt_plate':('BMW',1,'stone',14,-.8),
          'uae_plate':('Mercedes',2,'cognac',-32,.75),
          'bahrain_plate':('Audi',3,'wood',25,-1.0),
          'qatar_plate':('Lexus',4,'fabric',-6,1.3),
          'kuwait_plate':('NISSAN',2,'concrete',18,.90),
          'jordan_plate':('KIA',3,'cognac',-12,-1.1),
          'keychain':('FORD',4,'wood',23,.85),
          'dual':('LAND ROVER',1,'stone',-25,-1.1)}
        mark,style,surface,turn,twist=profiles[ident]
        if '--' in output:
            marks=['BMW','Toyota','Audi','Mercedes','Lexus','NISSAN','KIA','FORD','LAND ROVER']
            mark=marks[(seed//19)%len(marks)];style=(style+seed%4+1)%5
            surface=['stone','wood','leather','cognac','fabric','concrete'][(seed//31)%6]
            turn=turn+(-39+seed%79);twist=(-1 if seed%2 else 1)*(.70+(seed%8)*.13)
        backdrop=False
        if ident in ['keychain','dual']:
            hx= -p['width']/2+p['height']/2 if ident=='keychain' else p['tag_width']/2+2
            side=-1 if ident=='keychain' else 1
        else:hx=lo.x+p['keychain_hole_d']/2+2.4;side=-1
        accessories=keyset((hx,0,1.5),side,M,mark,style,twist)
        bpy.context.view_layer.update()
        transform_group(product+accessories,turn)
        bpy.context.view_layer.update()
        pts=[o.matrix_world@Vector(c)/S for o in product+accessories for c in o.bound_box]
        pmin=Vector([min(v[i] for v in pts) for i in range(3)]);pmax=Vector([max(v[i] for v in pts) for i in range(3)])
        look=(pmin+pmax)/2;look.z=4
        frame=max((pmax-pmin).x,(pmax-pmin).y*1.2)*1.17
        direction=Vector((-.48+.20*(seed%5),-.74-.16*(seed%4),.95+.47*(seed%4)))
        focus_objects=product+accessories
        ground='#544D48';kind='photo:'+surface
        if surface in ['leather','fabric','cognac']:
            # Seat seam and edge of padded console; stitched on opposite sides
            # of the keyset, never occluding the exact plate artwork.
            fy=pmin.y-12;fx=pmax.x+13
            basecolor={'leather':'#1A1B1C','fabric':'#2B2D31','cognac':'#91542D'}[surface]
            line([(pmin.x-80,fy,0.1),(pmin.x,fy+.5,.1),(pmax.x+20,fy+2,.1),(pmax.x+75,fy+8,.1)],.75,basecolor,'rubber')
            stitches(fy+2,pmin.x-75,pmax.x+80,.20,'#BD9B6F' if surface=='cognac' else '#767C7D',5)
            if surface=='leather':
                # Chrome surround, cupholder and black liner in the distance.
                rr=min(frame*.18,35);cx=look.x+frame*.42;cy=pmax.y+rr+7
                cyl((cx,cy,.05),rr*2.2,.8,'#161A1D','rubber')
                ring((cx,cy,.5),rr,1.25,'#969EA4');ring((cx,cy,.2),rr*.86,.50,'#272A2D',kind='rubber')
            if surface=='cognac':
                # Padded stitched leather edge adds depth and context.
                box((look.x,pmax.y+30,4),(frame*1.8,20,9),'#774221','photo:cognac',6)
                stitches(pmax.y+22,look.x-frame,look.x+frame,8,'#D7AE79',6)
        elif surface=='wood':
            # Corner of a real folded leather wallet with edge stitching.
            wx=pmax.x+33;wy=pmax.y-4
            ob=box((wx,wy,5),(61,84,10),'#74442F','photo:cognac',4,rot=(0,0,-18))
            box((wx-4,wy,9.5),(53,72,1.4),'#5E3222','photo:cognac',2,rot=(0,0,-18))
        elif surface=='stone':
            # A pair of metal-rimmed sunglasses sits casually beyond the keys.
            sx=pmax.x+13;sy=pmax.y+26
            for off in [-22,22]:
                o=ellipsoid((sx+off,sy,3),(39,25,3),'#374044','screen')
                r=ring((sx+off,sy,4.5),1,.035,'#B5A77F');r.scale.x=20;r.scale.y=13
            rod((sx-4,sy,4),(sx+4,sy,4),1.8,'#B5A77F')
            for off in [-1,1]:line([(sx+off*42,sy,4),(sx+off*46,sy+26,4),(sx+off*37,sy+57,4)],.85,'#2A2A2A','rubber')
        else:
            line([(pmin.x-25,pmax.y+25,.3),(look.x,pmax.y+21,.3),(pmax.x+30,pmax.y+33,.3)],.4,'#878583','rubber')
    elif ident in ['parking','flip_parking']:
        ground='#272D30';kind='rubber';wallcolor='#A0B4BD';backdrop=False
        # dashboard top, seam, windscreen and ventilation grille behind display
        floor_z=-10
        box((x,y+M*.12,-4),(M*2.7,M*1.6,8),'#4B5357','photo:leather' if ident=='parking' else 'photo:cognac',12)
        stitches(y-M*.29,x-M*1.3,x+M*1.3,.2,'#777775' if ident=='parking' else '#D5B291',5)
        box((x,y+M*.52,12),(M*2.5,16,35),'#333A3D','rubber',7)
        # The windshield looks out onto an actual photographic streetscape.
        scenic_backdrop(x,y+M*1.30,M*.48,M*3.7,M*1.65,mirror=bool(seed%2))
        # Recessed demister vent grille, metallic detail and curved dashboard.
        box((x,y+M*.46,.25),(M*1.01,M*.15,.7),'#171A1C','rubber',1.8)
        for i in range(15):box((x+(i-7)*M*.064,y+M*.46,.65),(M*.031,M*.13,1.1),'#363A3C','rubber',.5)
        box((x,y+M*.56,13),(M*2.5,3,2),'#8C9398','metal',.7)
        if ident=='parking':
            # small cropped edge of the instrument cluster, not an invented
            # object standing on the dashboard.
            box((x-M*.92,y-M*.40,-9),(M*.47,M*.45,16),'#292C30','photo:leather',11)
        frame=M*1.65;direction=Vector(((-.25 if seed%2 else .40),-1.35,.80 if ident=='parking' else 1.3));look.z+=M*.045
    elif ident=='topper':
        # Printed sticks are inserted into a celebration cake, lettering above icing.
        cake_top=lo.z+45;cyl((x,0,cake_top/2),M*1.36,cake_top,'#FFF2DD','ceramic')
        cyl((x,0,2),M*1.54,4,'#D7BB93','metal')
        for i in range(13):
            a=i*2*pi/13;ellipsoid((x+M*.56*cos(a),M*.56*sin(a),cake_top+.7),(9,9,4),'#D9AB9E','ceramic')
        look.z=cake_top+M*.22;frame=M*1.78;direction=Vector((.32,-1.4,.7));ground='#D8C2AE';kind='paper'
    elif ident=='bookmark':
        # Bookmark's long blade lies inside an open book; decorative top protrudes.
        floor_z=-11
        book(0,-26,-10,w*2.6,D*.91,9,'#7B8B8A')
        box((0,-26,-.6),(w*2.6,D*.91,1.1),'#F0E5CB','paper',.3)
        box((0,-26,-.02),(.55,D*.88,.06),'#A59C89','paper',.1)
        for i in range(22):
            yy=-26-D*.43+i*D*.039
            if yy<-57 or yy>64:continue
            for j in [-1,1]:box((j*w*.68,yy,.04),(w*.9,.2,.08),'#ABA69E','paper')
        line([(0,84,1),(8,98,2),(16,110,3),(23,117,1)],.9,'#DCB86B','fabric')
        for i in range(12):line([(23,117,1),(23+(i-5.5)*.8,132,1)],.3,'#C09748','fabric')
        frame=D*1.43;look.y+=3;direction=Vector((.45,-.75,1.8))
    elif ident=='luggage':
        ground='#C5B9AA';kind='fabric';backdrop=False
        floor_z=-25
        box((x,y,-12),(M*1.9,M*1.3,24),'#667C7E','fabric',9)
        for yy in [-M*.47,M*.47]:box((x,yy,.4),(M*1.8,3,.8),'#28383C','rubber',.5)
        # Folded webbing strap through the rectangular slot.
        xx=-p['width']/2+9
        box((xx-20,0,4),(38,12,2),'#B78656','fabric',1)
        line([(xx,0,1.2),(xx-6,0,8),(xx-32,0,9),(xx-40,0,2)],2,'#B78656','fabric')
        box((xx-33,0,9),(18,17,2),'#36454B','rubber',2)
        look.x-=12;frame=M*1.65;direction=Vector((.47,-.8,1.75))
    elif ident in ['name','monogram','standalone_name','lab_crazy','lab_sweep','lab_illusion','desk_sign','lab_voice','lab_map','qr_sign','lightbox','lithophane']:
        ground='#BCA185';frame=M*1.55
        if ident=='lab_map':
            direction=Vector((.55,-1,1.65));look.y+=4
            pen((x-w*.65,y-d*.43,4),(x-w*.65,y+d*.45,4));book(x+w*.68,y+8,0,w*.35,d*.6,9,'#6C8586')
        elif ident=='lab_illusion':
            direction=Vector((.48,-1.4,.88));frame=M*1.65
            book(x,y+M*.37,0,M*.9,M*.46,M*.10,'#C8A78A');plant(x+M*.75,y+M*.42,0,M*.23)
        elif ident=='qr_sign':
            # Plaque leans on a small café countertop display easel/stand.
            box((x,y+10,5),(w*.70,22,10),'#9A745B','wood',2);cup(x+w*.65,y+25,0,26);frame=M*1.7
        else:
            # Distinct editorial settings: professional desk, living room,
            # bookshelf or gift display; never the same props for every name.
            if ident=='desk_sign':
                # A keyboard edge at the back of a work desk and a pen beside it.
                kx=x+M*.40;ky=y+M*.51
                box((kx,ky,5),(M*1.05,M*.36,9),'#26292D','plastic',2)
                for i in range(11):
                    for j in range(3):box((kx+(i-5)*M*.087,ky+(j-1)*M*.097,10),(M*.075,M*.081,2.3),'#40454B','rubber',1.1)
                pen((x-M*.6,y-M*.25,3),(x-M*.30,y-M*.44,3),'#3A4144')
                wallcolor='#CACBCC'
            elif ident in ('lab_sweep','monogram','name'):
                # Contemporary home shelf: ceramic vase with a few stems,
                # small framed print/books at different ends of the shelf.
                side=1 if seed%2==0 else -1
                vx=x+side*M*.66;vy=y+M*.40
                cyl((vx,vy,M*.15),M*.20,M*.30,'#D8C7B4','ceramic')
                ring((vx,vy,M*.30),M*.072,M*.012,'#EBDBC5',kind='ceramic')
                for j in range(5):
                    a=j*2.4;tip=(vx+M*.13*cos(a),vy+M*.09*sin(a),M*(.52+j*.025))
                    rod((vx,vy,M*.23),tip,M*.008,'#74805A','plastic')
                    leaf=ellipsoid(tip,(M*.06,M*.035,M*.15),'#6D7E58');leaf.rotation_euler=(radians(j*9),radians(j*19),a)
                bx=x-side*M*.70
                box((bx,y+M*.48,M*.31),(M*.42,M*.04,M*.62),'#7C5C47','photo:wood',1.5)
                box((bx,y+M*.45,M*.31),(M*.36,.7,M*.55),'#ECE4D6','paper',.5)
                box((bx,y+M*.445,M*.31),(M*.16,.3,M*.28),'#D1A28E','paper',.4)
                wallcolor=['#E8E4DC','#D1D9D5','#D7CEC1'][seed%3]
            elif ident in ('lab_crazy','standalone_name'):
                # Personal study table, stacked notebooks and a pencil.
                bx=x+M*.65
                book(bx,y+M*.23,0,M*.43,M*.48,M*.05,'#75909C')
                book(bx,y+M*.24,M*.05,M*.38,M*.42,M*.05,'#B56D50')
                pen((x-M*.65,y-M*.30,3),(x-M*.42,y-M*.50,3),'#D39B41')
                wallcolor='#DDDACF'
            elif ident=='lab_voice':
                # Gift photo: handwritten card and folded ribbon beside plaque.
                box((x+M*.67,y-M*.20,2),(M*.35,M*.40,3),'#C7A47F','paper',.7,rot=(0,0,-15))
                line([(x+M*.55,y-M*.38,4),(x+M*.70,y-M*.29,7),(x+M*.69,y-M*.18,5),(x+M*.76,y-M*.28,5)],M*.009,'#B98B64','fabric')
                wallcolor='#EAD9D2'
            else:
                # Illuminated display on a dim bedside cabinet.
                bx=x+M*.68;by=y+M*.35
                book(bx,by,0,M*.44,M*.45,M*.08,'#5C626B')
                cyl((x-M*.65,y+M*.45,M*.08),M*.23,M*.16,'#B59471','ceramic')
            if ident in ('lightbox','lithophane'):ground='#615B5D';wallcolor='#54575D'
            if ident=='lithophane':
                box((x,y+7,5),(w*.85,25,10),'#7B6B58','wood',2)
                box((x,y+4,z),(w*.97,3,h*.97),'#F6CD97','light',.3)
            if ident=='lab_illusion':direction=Vector((.55,-1.1,.70))
            if ident=='lab_voice':
                box((x,y+9,4),(w*.68,20,8),'#78624D','wood',2)
        if ident=='desk_sign':direction=Vector((.25,-1.6,.85));frame=M*1.5
        if ident in ['name','monogram','standalone_name','lab_crazy','lightbox','lithophane','lab_voice']:direction=Vector((.30,-1.55,.74))
    elif wall:
        ground='#B9A38D';kind='wood';frame=M*1.48;direction=Vector((.40,-1.75,.55))
        if ident=='name_magnet':
            wallcolor='#8E9C9F';box((x,y+M*.16,z),(M*2.7,M*.34,M*2.7),'#A7B4B4','metal',7)
            box((x+M*.57,y-M*.11,z-M*.40),(M*.42,2,M*.53),'#F8EFDA','paper',1,rot=(0,0,4));txt('NOTES',(x+M*.57,y-M*.13,z-M*.24),6,'#565C5B')
            frame=M*1.66
        elif ident in ['house_sign','national_address','office_sign']:
            wallcolor='#DDD4C4'
            box((x+w*.75,y+M*.06,z),(M*.23,M*.12,M*1.65),'#A57B5A','wood',2)
            box((x+w*.72,y-M*.03,z-M*.25),(M*.19,5,M*.025),'#353D40','metal',2)
        elif ident in ['lab_heritage','lab_family']:
            wallcolor='#E6D9C4';box((x,y+15,lo.z-12),(M*1.7,38,8),'#9A7B5F','wood',2);plant(x-M*.64,y-4,lo.z-8,M*.12)
        elif ident=='spool_holder':
            # Actual spool on the horizontal rod after rotating the wall plate.
            spool(0,-p['wall']-p['spool_width']/2,0+lift,146,p['spool_width']-4,p['hub_diameter']);look=Vector((0,-p['spool_width']/2,lift));frame=230;direction=Vector((1.45,-1.1,.66));wallcolor='#C3C8C6'
        elif ident=='wall_grid':
            wallcolor='#C4B8A9'
            pitch=p['cell_diameter']+p['wall'];step=pitch*.87
            # Contextual generic tools held by removable pegs; show panel
            # occupied without obscuring the hexagonal holes.
            for j,xx in [(2,-pitch),(2,pitch),(0,0)]:
                px=xx+(pitch*.25 if j%2 else -pitch*.25);pz=(j-(p['rows']-1)/2)*step+lift
                if (root/'wall_grid-hook.stl').exists():
                    bpy.ops.wm.stl_import(filepath=str(root/'wall_grid-hook.stl'))
                    hook=bpy.context.object;hook.scale=(S,S,S);hook.rotation_euler=(radians(90),0,0);hook.location=vec((px,0,pz));assign(hook,mat('#C0A269','printed'))
                else:
                    cyl((px,-9,pz),p['cell_diameter']-1,10,'#C0A269','plastic',(90,0,0),6)
                    rod((px,-12,pz),(px,-31,pz),5,'#C0A269','plastic')
                ring((px,-p['thickness']-p['hook_depth']+4,pz-10),8,1.2,'#3A464A',(90,0,0),'metal');rod((px,-p['thickness']-p['hook_depth']+4,pz-18),(px,-p['thickness']-p['hook_depth']+4,pz-43),5,'#59656B','metal')
            frame=M*1.6;direction=Vector((.5,-1.6,.62))
    elif ident=='lab_rose':
        ground='#C8A6A0';kind='fabric';direction=Vector((.42,-.9,1.65));frame=M*1.43
        # The open center is used as a small jewelry presentation dish.
        if p.get('open_angle',0)>15:
            ring((0,0,hi.z-3),7,1.3,'#CDB064');ellipsoid((0,6,hi.z-1),(4.6,4.6,4),'#E7E9F2','glass')
        box((x+w*.55,y+d*.38,2),(w*.47,d*.36,4),'#EEE5D5','paper',1,rot=(0,0,-11))
    elif ident in ['lab_cryptex','lab_maze']:
        ground='#9D8870';frame=M*1.6;direction=Vector((1.2,-1.6,.9));book(x-M*.36,y+M*.38,0,M*.7,M*.65,M*.10,'#6F6758');box((x+M*.38,y-M*.3,1.1),(M*.51,M*.34,2.2),'#E7DDC4','paper',.5,rot=(0,0,12))
        if ident=='lab_maze' and p.get('maze_preview')=='open':frame=M*1.65;direction=Vector((.55,-1.4,1.05));look.z=30
    elif ident=='lab_shadow':
        ground='#766354';wallcolor='#DCC6AA';frame=M*2.6;direction=Vector((1.45,-.95,.52));look=Vector((0,19,37))
        # LED light fits the rear cradle; warm spotlight points through stencil.
        cyl((0,-p['light_distance'],parts[0]['max'][2]-5),16,18,'#383B3E','metal',(90,0,0))
        cyl((0,-p['light_distance']+10,parts[0]['max'][2]-5),13,1,'#FFF5D9','light',(90,0,0))
        bpy.ops.object.light_add(type='POINT',location=vec((0,-p['light_distance']+11,parts[0]['max'][2]-5)));bpy.context.object.data.energy=105;bpy.context.object.data.color=(1,.70,.36);bpy.context.object.data.shadow_soft_size=.012
    elif ident=='ramadan_lantern':
        ground='#857865';wallcolor='#9A826C';direction=Vector((.7,-1.2,.8));frame=M*1.35
        cyl((0,0,8),27,12,'#FFF0B9','light');ellipsoid((0,0,17),(8,8,11),'#FFD49A','light');cyl((0,0,p['height']*.45),p['width']*.49,p['height']*.70,'#FFD49A','light')
        bpy.ops.object.light_add(type='POINT',location=vec((0,0,37)));bpy.context.object.data.energy=22;bpy.context.object.data.color=(1,.67,.28);bpy.context.object.data.shadow_soft_size=.06
        for i in range(4):ellipsoid((x+M*.4+(i%2)*8,y+M*.27+i*4,4),(11,8,8),'#B19262','wood')
    elif ident in ['bin','basket','gridfinity','drawer','modular_drawer','screw_organizer','battery','nozzle_organizer']:
        ground='#A5A39C';kind='wood';frame=M*1.52;direction=Vector((.65,-1.1,1.4))
        if ident=='battery':
            diam={'AA':14.5,'AAA':10.5,'18650':18,'21700':21}.get(p['battery_type'],p['custom_diameter'])
            pitch=diam+p['clearance']+p['wall'];# use real hole centers from CAD
            for i in range(p['columns']):
                for j in range(p['rows']):
                    if (i+j)%3!=1:battery((i-(p['columns']-1)/2)*pitch,(j-(p['rows']-1)/2)*pitch,2.1,diam-.3,50 if diam<16 else 65)
            look.z+=10;frame=max(M,70)*1.70
        elif ident=='nozzle_organizer':
            pitch=p['socket_diameter']+p['wall']+2
            for i in range(p['columns']):
                for j in range(p['rows']):
                    if (i+j)%3!=1:
                        xx=(i-(p['columns']-1)/2)*pitch;yy=(j-(p['rows']-1)/2)*pitch
                        cyl((xx,yy,hi.z+1.5),7.6,3,'#BD9A51','metal',verts=6);cyl((xx,yy,hi.z+4),4.0,2.3,'#DEC780','metal');cyl((xx,yy,hi.z+5.2),1.3,.2,'#32393D','metal')
            pen((x+w*.67,y-d*.6,3),(x+w*.67,y+d*.5,3),'#384247')
        elif ident=='basket':
            # Small bottles and neatly loaded everyday supplies below the handle.
            for xx,yy in [(-30,-20),(26,-20),(-30,20),(26,20)]:
                bh=64 if xx<0 else 56
                cyl((xx,yy,3+bh/2),21,bh,'#DFD9CE','plastic')
                cyl((xx,yy,3+bh+3),15,7,'#467674','plastic')
                box((xx,yy-10.5,28),(12,1,14),'#8AACA1','paper',.5)
            frame=M*1.6
        elif ident in ['drawer','modular_drawer','gridfinity','screw_organizer']:
            cols=p.get('columns',4);rows=p.get('rows',3);iw=p.get('inner_width',w-4);ide=p.get('inner_depth',d-4);pitchx=iw/cols;pitchy=ide/rows
            for i in range(cols):
                for j in range(rows):
                    xx=(i-(cols-1)/2)*pitchx;yy=(j-(rows-1)/2)*pitchy
                    if (i+j)%3==0:hardware(xx-4,yy,3,'nut',6)
                    elif (i+j)%3==1:
                        for k in range(2):hardware(xx+(k-0.5)*9,yy,3,'screw',5,10)
                    else:box((xx,yy,7),(min(17,pitchx*.5),min(13,pitchy*.5),7),'#8BA7A7','plastic',1)
            if ident in ['drawer','modular_drawer']:
                box((x,y+d*.54,6),(w*1.18,8,12),'#8A745C','wood',2)
                for side in [-1,1]:box((x+side*w*.57,y,6),(9,d*1.15,12),'#8A745C','wood',1)
        elif ident=='bin':
            for i in range(5):hardware((i-2)*11,(-1)**i*12,3,'screw',6,19)
            box((x+w*.65,y+d*.45,3),(w*.36,d*.32,6),'#D3B671','plastic',2)
    elif ident in ['phone_stand','router_mount','rack_shelf','electronics','tool_battery_mount','wire_guide','cable','silica']:
        ground='#9D9F9B';kind='wood';frame=M*1.55
        if ident=='phone_stand':
            tilt=p['tilt'];seat=-p['base_depth']/2+p['device_thickness']+2*p['wall']+3
            # Phone back rests on the exact plane of the inclined support.
            L=146;ang=radians(tilt);normal=Vector((0,-sin(ang),cos(ang)));axis=Vector((0,cos(ang),sin(ang)));base=Vector((0,seat,p['wall']))+normal*(p['wall']+4.3)
            pc=base+axis*(L/2);box(pc,(70,L,8),'#2B3539','metal',4,rot=(tilt,0,0))
            box(pc+normal*4.2,(65,L-6,.45),'#152E3B','screen',3,rot=(tilt,0,0))
            # Screen layout is generic, no copied phone interface.
            for i in range(3):box(pc+normal*4.5+axis*(35-i*19),(53,13,.5),['#445E67','#6A7E7E','#B2A285'][i],'plastic',3,rot=(tilt,0,0))
            line([(0,-38,7),(0,-50,2),(20,-75,2),(65,-78,2)],1.7,'#3B4244')
            frame=238;look.z=69;look.y=1;direction=Vector((.92,-1.4,.75))
        elif ident=='router_mount':
            # Fan is below the printed tray, and a measured-size router rests within it.
            for o in product:o.location.z+=12*S
            w0=min(p['inner_width']-6,112);d0=min(p['inner_depth']-6,112)
            box((0,0,5),(110,110,10),'#32363A','rubber',4)
            box((0,0,12+p['floor_thickness']+55),(w0,d0,110),'#E0E2DD','plastic',7)
            for i in range(7):box((0,-d0/2-.3,28+i*3),(w0*.64,.7,1.2),'#6C7778','rubber',.4)
            for i in [-1,1]: rod((i*w0*.32,d0*.29,110),(i*w0*.45,d0*.29,160),4,'#5E686B','plastic')
            look.z=80;frame=M*1.95;direction=Vector((.78,-1.4,.85))
        elif ident=='rack_shelf':
            rw=p['rack_width'];W0=rw-2*p['ear_width']
            for side in [-1,1]:
                box((side*(rw/2+6),-5,54),(14,12,108),'#303B42','metal',1)
                for iz in [7,37.45]:cyl((side*(rw/2-8),-p['wall']-1,iz),8,2,'#BAC0C2','metal',(90,0,0))
            box((0,-5,103),(rw+25,13,8),'#303B42','metal',1)
            box((0,47,15),(W0*.65,76,22),'#27323A','plastic',3)
            for i in range(8):box(((i-3.5)*13,8,15),(10,2,9),'#141F26','rubber',.5)
            for i in range(4):line([(-25+i*13,7,14),(-25+i*13,-18,12),(-15+i*14,-30,5),(-M*.35+i*16,-45,4)],2.3,['#587F86','#C8A66D','#537681','#B2B7B7'][i])
            direction=Vector((.5,-1.4,.8));look.y=30;frame=M*1.37
        elif ident=='electronics':
            # Cabled project enclosure: connectors align to the front port.
            # Reopen the lid and position it beside the box to expose PCB.
            partmove(1,(-(p['inner_width']+2*p['wall']+8)+p['inner_width']+17,0,p['wall']),(180,0,0))
            circuit(0,0,p['floor_thickness']+5,p['inner_width']-15,p['inner_depth']-15)
            line([(0,-p['inner_depth']/2,9),(0,-45,9),(-20,-60,3),(-62,-67,3)],2.4,'#35434B')
            look=Vector((p['inner_width']*.49,0,12));frame=M*1.40;direction=Vector((.42,-.9,1.4))
        elif ident=='tool_battery_mount':
            # Battery housing rests within measured rail spacing; leave yellow
            # mount visible at both ends to demonstrate the actual sliding rail.
            bw=p['rail_width']-2;bl=p['rail_length']-12
            box((0,-5,p['wall']+19),(bw,bl,36),'#354049','rubber',5)
            box((0,-5,p['wall']+34),(bw+10,bl+8,10),'#C6993A','plastic',4)
            for i in range(3):box((0,-bl/2-6,12+i*6),(bw*.72,2,2),'#151E24','rubber',.4)
            frame=M*1.7;look.z+=10
        elif ident=='wire_guide':
            radius=p['cable_diameter']/2+.35;pitch=2*(radius+p['wall'])+2;zc=p['base_thickness']+radius+p['wall']-.6
            for i in range(p['cable_count']):
                xx=(i-(p['cable_count']-1)/2)*pitch
                line([(xx,-M*.65,zc),(xx,-M*.28,zc),(xx,M*.25,zc),(xx+(-1)**i*9,M*.55,zc)],p['cable_diameter']/2,['#263F4C','#BFB8A3','#647D84','#B19569'][i%4])
            direction=Vector((.5,-1.0,1.65));frame=M*1.5
        elif ident=='cable':
            # Clip's hole is Z-directed; the cable threads the actual bore.
            cx=0;cy=-p['plate_width']/2-p['cable_diameter']/2+.2
            line([(cx,cy,-11),(cx,cy,0),(cx,cy,9),(cx,cy,20),(cx-4,cy-12,20),(cx-M*.65,cy-20,13)],p['cable_diameter']/2,'#262F36')
            floor_z=-13;look.y=-3;look.z=4;frame=M*1.73;direction=Vector((.55,-.8,1.7))
        elif ident=='silica':
            # Perforated holder installed beside filament on a dry-box shelf.
            # Lid is attached, while translucent beads nearby show purpose.
            spool(0,-25,67,134,64,56,color='#B89B75')
            for i in range(24):
                a=i*2.4;r=(i%5)*2.3;ellipsoid((-31+r*cos(a),-32+r*sin(a),1.4),(2.8,2.8,2.8),'#CAAA6B','glass')
            frame=202;look=Vector((0,-31,65));direction=Vector((1.0,-1.45,.70))
    elif ident in ['cookie_tool','logo_cookie','wax_stamp','stencil']:
        ground='#BEA182';kind='wood';frame=M*1.68;direction=Vector((.45,-.8,1.6))
        if ident=='stencil':
            # Disc lays on cup rim, ready to dust cocoa through the cut-out.
            cup(0,0,-43,p['disc_diameter']/2-3);floor_z=-43;direction=Vector((.35,-.8,1.6));frame=M*1.40
            pen((x+M*.55,y-M*.35,-40),(x+M*.63,y+M*.25,-40),'#9A744F')
        elif ident=='wax_stamp':
            floor_z=-4.2
            box((15,-4,-1.8),(M*1.6,M*1.15,3.6),'#F4E9D5','paper',1,rot=(0,0,-12))
            if (root/'wax-impression.stl').exists():
                bpy.ops.wm.stl_import(filepath=str(root/'wax-impression.stl'));wax=bpy.context.object;wax.scale=(S,S,S);wax.location=vec((-M*.42,-M*.24,0));assign(wax,mat('#A9483E','ceramic'))
            else:cyl((-M*.42,-M*.24,1.5),p['diameter']*.86,3,'#A9483E','ceramic')
            look.x-=5;look.z+=5;frame=M*1.48
        else:
            floor_z=-5
            box((0,0,-2),(M*1.55,M*1.25,4),'#B48A5D','wood',4)
            cyl((0,-M*.2,-.3),M*.82,3.4,'#E9C391','paper')
            # Keep cutter / stamp separate from finished cookie to show shape.
            cyl((x+w*.63,y+d*.28,3),M*.45,5,'#C9995B','ceramic')
            cyl((x+w*.55,y-d*.38,3),M*.34,5,'#D7A66C','ceramic')
            rod((x-w*.56,y-d*.55,9),(x-w*.56,y+d*.53,9),15,'#B38655','wood')
    else:raise RuntimeError('Scene missing '+ident)
    # Room and table. The mounted product remains in front of its wall surface.
    if wall or backdrop:
        wy=(hi.y+.08 if wall else y+M*1.05)
        if ident=='lab_shadow':wy=hi.y+M*.55
        box((x,wy+2,z+M*.4),(M*7,4,M*5),wallcolor,'paper',0)
    if kind=='wood' and ident not in ('lab_shadow','lightbox','lithophane','ramadan_lantern'):
        kind='photo:'+(['wood','stone','concrete'][seed%3])
    elif kind=='fabric':kind='photo:'+('fabric' if seed%2 else 'cognac')
    box((look.x,look.y,floor_z-3),(max(frame,M)*6,max(frame,M)*6,6),ground,kind,0)
    # Studio-grade softbox lighting from three directions. Render an
    # illustrative scene rather than claiming a photograph of a real print.
    scene=bpy.context.scene;scene.render.engine=os.environ.get('D3_ACTION_ENGINE','CYCLES');scene.cycles.samples=int(os.environ.get('D3_ACTION_SAMPLES','32'));scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.07;scene.cycles.adaptive_min_samples=8;scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=3
    scene.world.color=(.22,.22,.22);scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.52,.57,.64,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    target=vec(look)
    sign=-1 if seed%2 else 1
    for name,offset,power,sz,col in [('Window',(sign*3.0,-3.0,5.8),1050,3.0+(seed%3)*.45,(1,.94,.87)),('Fill',(-sign*4.2,-1.5,3.4),140,4.0,(.82,.90,1)),('Rim',(1.0,5.5,5.9),380,2.8,(1,.92,.79))]:
        if ident in ['ramadan_lantern','lightbox','lithophane']:power*=.5
        if ident=='lab_shadow':power*=.13
        bpy.ops.object.light_add(type='AREA',location=target+Vector(offset));a=bpy.context.object;a.name=name;a.data.energy=power;a.data.shape='DISK';a.data.size=sz;a.data.color=col;a.rotation_euler=(target-a.location).to_track_quat('-Z','Y').to_euler()
    direction.normalize()
    bpy.context.view_layer.update()
    projected=[(-direction).to_track_quat('-Z','Y').inverted()@(o.matrix_world@Vector(c)-target) for o in focus_objects for c in o.bound_box]
    frame=max(frame,2*max(abs(v.x) for v in projected)/S*1.06,2*max(abs(v.y) for v in projected)/S*4/3*1.06)
    # Perspective photography, subtle depth-of-field kept on the actual model.
    lens=58 if len(focus_objects)>len(product) else 54+(seed%4)*5
    dist=frame*S*lens/36*1.08
    bpy.ops.object.camera_add(location=target+direction*dist)
    cam=bpy.context.object;cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='PERSP';cam.data.lens=lens;cam.data.sensor_width=36
    cam.data.dof.use_dof=True;cam.data.dof.focus_distance=dist;cam.data.dof.aperture_fstop=6.3 if len(focus_objects)>len(product) else 5.6
    scene.camera=cam;scene.render.resolution_x=int(os.environ.get("D3_ACTION_WIDTH","640"));scene.render.resolution_y=scene.render.resolution_x*3//4;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.render.image_settings.file_format='PNG';scene.render.filepath=str(root/(output+'-action.png'))
    bpy.ops.render.render(write_still=True)
    print('ACTION OK',output,flush=True)
if __name__=='__main__':
    failures=[]
    for file in sorted(root.glob('*.json'),key=lambda f:(0 if f.stem in ('plate','parking','flip_parking','keychain','phone_stand') else 1 if '--' not in f.stem else 2,f.stem)):
        if file.stem.endswith('audit-report') or selected and file.stem not in selected:continue
        if (root/(file.stem+'-action.png')).exists() and os.environ.get('D3_ACTION_OVERWRITE')!='1':continue
        try:
            reset();make_scene(json.loads(file.read_text()))
        except Exception as ex:
            import traceback
            print('ACTION FAIL',file.stem,str(ex),flush=True);traceback.print_exc();failures.append(file.stem)
    if failures:raise RuntimeError('Failed renders: '+', '.join(failures))
