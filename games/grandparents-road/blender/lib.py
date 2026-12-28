"""Mesh, texture, rig and clip helpers shared by every asset script."""
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector as V, Matrix, Quaternion, Euler
ROOT = '/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road'
pi, sin, cos, tau = math.pi, math.sin, math.cos, math.tau
rad = math.radians
def lerp(a, b, t): return a + (b - a) * t
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def smooth(x, a=0., b=1.):
    t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)

def collection(name):
    c = bpy.data.collections.get(name)
    if not c: c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    return c
def wipe(name):
    c = bpy.data.collections.get(name)
    if c:
        for o in list(c.objects): bpy.data.objects.remove(o, do_unlink=True)
    for d in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials, bpy.data.images):
        for x in list(d):
            if x.users == 0: d.remove(x)

class Mesh:
    """Collects verts/faces/uvs/weights/colours. Same call order = same topology, which is what makes shape keys work."""
    def __init__(s): s.v=[]; s.f=[]; s.uv=[]; s.w=[]; s.c=[]; s.col=(1,1,1); s.colfn=None
    def vert(s, p, w=None, c=None):
        s.v.append(V(p)); s.w.append(w or {}); s.c.append(c or (s.colfn(V(p)) if s.colfn else s.col)); return len(s.v)-1
    def face(s, ids, uvs=None): s.f.append(tuple(ids)); s.uv.append(uvs or [(0,0)]*len(ids))
    def grid(s, rows, uv=(0,0,1,1), closed=False, flip=False):
        """rows: list of rows of (pos, weights). Adds quads; closed joins last column to first (with its own UV seam)."""
        if uv[2]-uv[0]>.02: uv=(uv[0]+.004,uv[1]+.004,uv[2]-.004,uv[3]-.004) # keep off neighbouring paint
        ids=[[s.vert(p,w) for p,w in r] for r in rows]; R=len(rows); C=len(rows[0]); n=C if closed else C-1
        for i in range(R-1):
            for j in range(n):
                k=(j+1)%C; q=[ids[i][j],ids[i][k],ids[i+1][k],ids[i+1][j]]
                U=lambda a,b:(lerp(uv[0],uv[2],a/n),lerp(uv[1],uv[3],b/(R-1)))
                t=[U(j,i),U(j+1,i),U(j+1,i+1),U(j,i+1)]
                if flip: q.reverse(); t.reverse()
                s.face(q,t)
        return ids
    def cap(s, ring, p, w=None, uv=(.5,.5), flip=False):
        c=s.vert(p,w); n=len(ring)
        for j in range(n):
            t=[ring[j],ring[(j+1)%n],c]
            if flip: t.reverse()
            s.face(t,[uv]*3)
    def loft(s, keys, seg=16, sub=3, uv=(0,0,1,1), cap0=True, cap1=True, shape=None, start=0.):
        """keys: (centre, u axis*radius, v axis*radius, weights). Smoothly interpolated, `sub` rings per key."""
        K=[(V(k[0]),V(k[1]),V(k[2]),k[3]) for k in keys]; rings=[]
        cr=lambda a,b,c,d,t:.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
        for i in range(len(K)-1):
            a,b,c,d=K[max(i-1,0)],K[i],K[i+1],K[min(i+2,len(K)-1)]
            for n in range(sub):
                t=n/sub; rings.append(tuple(cr(a[m],b[m],c[m],d[m],t) for m in range(3))+(mixw(b[3],c[3],t),))
        rings.append(K[-1]); rows=[]
        for i,(c,u,v,w) in enumerate(rings):
            row=[]
            for j in range(seg):
                a=start+tau*j/seg; k=shape(a,i/(len(rings)-1)) if shape else 1.
                row.append((c+(u*cos(a)+v*sin(a))*k,w))
            rows.append(row)
        ids=s.grid(rows,uv,True); mid=((uv[0]+uv[2])/2,)
        if cap0: s.cap(ids[0],rings[0][0],rings[0][3],(mid[0],uv[1]+min(.008,(uv[3]-uv[1])/3)),True)
        if cap1: s.cap(ids[-1],rings[-1][0],rings[-1][3],(mid[0],uv[3]-min(.008,(uv[3]-uv[1])/3)))
        return ids
    def ball(s, c, r, seg=12, rings=8, w=None, uv=(0,0,1,1), rot=None, shape=None):
        c=V(c); r=V(r) if hasattr(r,'__len__') else V((r,r,r)); rot=rot or Matrix.Identity(3); rows=[]
        for i in range(1,rings):
            p=pi*i/rings; row=[]
            for j in range(seg):
                a=tau*j/seg; d=V((sin(p)*cos(a),sin(p)*sin(a),-cos(p)))
                if shape: d=d*shape(d)
                row.append((c+rot@V((d.x*r.x,d.y*r.y,d.z*r.z)),w))
            rows.append(row)
        ids=s.grid(rows,uv,True); m=(uv[0]+uv[2])/2
        b=V((0,0,-1)); t=V((0,0,1))
        if shape: b*=shape(b); t*=shape(t)
        s.cap(ids[0],c+rot@V((0,0,b.z*r.z)),w,(m,uv[1]+min(.008,(uv[3]-uv[1])/3)),True); s.cap(ids[-1],c+rot@V((0,0,t.z*r.z)),w,(m,uv[3]-min(.008,(uv[3]-uv[1])/3)))
    def box(s, c, size, bevel=.02, w=None, rot=None, col=None, uv=None):
        """Chamfered box."""
        old=s.col; s.col=col or old; c=V(c); h=V(size)/2; rot=rot or Matrix.Identity(3); b=min(bevel,min(h)*.9); P={}
        for sx in(-1,1):
            for sy in(-1,1):
                for sz in(-1,1):
                    for ax in range(3):
                        o=V((sx*(h.x-(b if ax!=0 else 0)),sy*(h.y-(b if ax!=1 else 0)),sz*(h.z-(b if ax!=2 else 0)))); P[(sx,sy,sz,ax)]=s.vert(c+rot@o,w)
        def f(k): s.face([P[x] for x in k],[uv or (0,0)]*len(k))
        for ax in range(3):
            o=[i for i in range(3) if i!=ax]
            for sg in(-1,1):
                def key(a,b_): k=[0,0,0]; k[ax]=sg; k[o[0]]=a; k[o[1]]=b_; return (*k,ax)
                f([key(-1,-1),key(1,-1),key(1,1),key(-1,1)])
            for a in(-1,1):
                for b_ in(-1,1):
                    def e(t,m): k=[0,0,0]; k[ax]=t; k[o[0]]=a; k[o[1]]=b_; return (*k,m)
                    f([e(-1,o[0]),e(1,o[0]),e(1,o[1]),e(-1,o[1])])
        for sx in(-1,1):
            for sy in(-1,1):
                for sz in(-1,1): f([(sx,sy,sz,0),(sx,sy,sz,1),(sx,sy,sz,2)])
        s.col=old
    def tube(s, pts, r, seg=8, w=None, uv=(0,0,1,1), sub=1, col=None, caps=True):
        old=s.col; s.col=col or old; pts=[V(p) for p in pts]; keys=[]; up=None
        for i,p in enumerate(pts):
            d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            if up is None: up=d.orthogonal().normalized()
            u=(up-d*up.dot(d)).normalized(); up=u; v=d.cross(u); q=r[i] if hasattr(r,'__len__') else r
            keys.append((p,u*q,v*q,w[i] if isinstance(w,list) else (w or {})))
        ids=s.loft(keys,seg,sub,uv,caps,caps); s.col=old; return ids
    def cyl(s, c, r, h, seg=12, col=None, r2=None, bevel=.02, w=None):
        """Upright cylinder standing on c, slightly rounded rims."""
        r2=r if r2 is None else r2; b=min(bevel,h*.45); k=[(0,r-b),(b*.0+b,r),(h-b,r2),(h,r2-b)]
        old=s.col; s.col=col or old; c=V(c)
        rows=[[(c+V((cos(tau*j/seg)*max(q,.001),sin(tau*j/seg)*max(q,.001),z)),w) for j in range(seg)] for z,q in k]
        ids=s.grid(rows,closed=True); s.cap(ids[0],c,w,flip=True); s.cap(ids[-1],c+V((0,0,h)),w); s.col=old
    def build(s, name, col, mat, smooth_angle=50, recalc=True, colours=False):
        me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in s.v],[],s.f); uv=me.uv_layers.new(name='UVMap')
        flat=[c for f in s.uv for t in f for c in t]; uv.data.foreach_set('uv',flat)
        if colours:
            a=me.color_attributes.new('Color','FLOAT_COLOR','POINT'); lin=lambda c:tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
            a.data.foreach_set('color',[x for c in s.c for x in lin(c[:3])]); me.color_attributes.active_color=a; me.color_attributes.render_color_index=0
        if recalc:
            bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); keep=getattr(s,'keep',set()); bmesh.ops.recalc_face_normals(bm,faces=[f for f in bm.faces if f.index not in keep]); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=rad(smooth_angle)); me.materials.append(mat)
        o=bpy.data.objects.new(name,me); collection(col).objects.link(o)
        g={}
        for i,w in enumerate(s.w):
            t=sum(w.values()) or 1; top=sorted(w.items(),key=lambda x:-x[1])[:4]; t=sum(x[1] for x in top) or 1
            for b,q in top:
                if q/t<.004: continue
                if b not in g: g[b]=o.vertex_groups.new(name=b)
                g[b].add([i],q/t,'REPLACE')
        return o
def mixw(a,b,t):
    r={}
    for k,x in a.items(): r[k]=r.get(k,0)+x*(1-t)
    for k,x in b.items(): r[k]=r.get(k,0)+x*t
    return r
def tris(o): return sum(len(p.vertices)-2 for p in o.data.polygons)

# ---------- painted textures: numpy canvas, y up, sRGB values ----------
class Canvas:
    def __init__(s,n=1024,base=(1,1,1)): s.n=n; s.a=np.ones((n,n,4),np.float32); s.a[...,:3]=base; s.rng=np.random.default_rng(7)
    def _xy(s,r):
        n=s.n; x0,y0,x1,y1=[int(round(q*n)) for q in r]; y,x=np.mgrid[y0:y1,x0:x1]; return (slice(y0,y1),slice(x0,x1)),(x+.5-x0)/(x1-x0),(y+.5-y0)/(y1-y0)
    def paint(s,r,fn):
        """fn(u,v,current) -> rgb array"""
        i,u,v=s._xy(r); s.a[i][...,:3]=np.clip(fn(u,v,s.a[i][...,:3].copy()),0,1)
    def fill(s,r,c): s.paint(r,lambda u,v,a:np.broadcast_to(np.array(c,np.float32),a.shape))
    def noise(s,r,amt,cell=(1,1)):
        i,u,v=s._xy(r); h,w=u.shape; q=s.rng.random((h//cell[1]+2,w//cell[0]+2)); q=np.repeat(np.repeat(q,cell[1],0),cell[0],1)[:h,:w]; s.a[i][...,:3]=np.clip(s.a[i][...,:3]*(1+(q[...,None]-.5)*amt),0,1)
    def ellipse(s,r,c,rad_,col,soft=.02,alpha=1.,ang=0.):
        def f(u,v,a):
            x,y=u-c[0],v-c[1]; X=x*cos(ang)+y*sin(ang); Y=-x*sin(ang)+y*cos(ang); d=np.sqrt((X/rad_[0])**2+(Y/rad_[1])**2); m=(np.clip((1-d)/max(soft,1e-4),0,1)*alpha)[...,None]; return a*(1-m)+np.array(col)*m
        s.paint(r,f)
    def stroke(s,r,pts,wd,col,aspect=1.):
        def f(u,v,a):
            m=np.zeros(u.shape)
            for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
                dx,dy=(x1-x0)*aspect,y1-y0; L=dx*dx+dy*dy+1e-9; t=np.clip(((u-x0)*aspect*dx+(v-y0)*dy)/L,0,1); d=np.sqrt(((u-x0)*aspect-t*dx)**2+(v-y0-t*dy)**2); m=np.maximum(m,np.clip((wd-d)/(wd*.35),0,1))
            m=m[...,None]; return a*(1-m)+np.array(col)*m
        s.paint(r,f)
    def image(s,name):
        old=bpy.data.images.get(name)
        if old: bpy.data.images.remove(old)
        im=bpy.data.images.new(name,s.n,s.n); im.colorspace_settings.name='sRGB'; im.pixels.foreach_set(s.a.ravel()); im.update()
        im.filepath_raw=f'{ROOT}/blender/tex/{name}.png'; im.file_format='PNG'; im.save(); im.pack(); return im
def hexc(h): return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))

def material(name,image=None,rough=.75,vcol=False,double=False,color=None,emit=0):
    m=bpy.data.materials.get(name)
    if m: bpy.data.materials.remove(m)
    m=bpy.data.materials.new(name); m.use_nodes=True; m.use_backface_culling=not double; nt=m.node_tree
    b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=0
    if color: b.inputs['Base Color'].default_value=(*color,1)
    if image: t=nt.nodes.new('ShaderNodeTexImage'); t.image=image; nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if vcol: t=nt.nodes.new('ShaderNodeVertexColor'); t.layer_name='Color'; nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    return m

# ---------- rig ----------
def armature(name,bones,col):
    """bones: name -> (parent, head, tail)"""
    a=bpy.data.armatures.new(name); o=bpy.data.objects.new(name,a); collection(col).objects.link(o)
    bpy.ops.object.select_all(action='DESELECT') if bpy.context.mode=='OBJECT' else None
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for n,(p,h,t) in bones.items():
        b=a.edit_bones.new(n); b.head=h; b.tail=t; b.roll=0
        if p: b.parent=a.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in o.pose.bones: b.rotation_mode='QUATERNION'
    return o
def bind(arm,objs):
    for o in objs:
        o.parent=arm; m=o.modifiers.new('Armature','ARMATURE'); m.object=arm
def rotq(r): return Euler([rad(x) for x in r],'XYZ').to_quaternion()
def set_pose(arm,pose):
    """pose: bone -> (rx,ry,rz) degrees in armature axes; '@bone' -> (x,y,z) offset in metres."""
    for b in arm.pose.bones:
        R=b.bone.matrix_local.to_quaternion(); q=rotq(pose.get(b.name,(0,0,0))); b.rotation_quaternion=R.inverted()@q@R
        b.location=R.inverted()@V(pose.get('@'+b.name,(0,0,0)))
def clip(arm,name,frames,fn,loop=True,step=2):
    """fn(t) -> pose, t in 0..1. Keys every `step` frames at 30 fps."""
    old=bpy.data.actions.get(name)
    if old: bpy.data.actions.remove(old)
    act=bpy.data.actions.new(name); act.use_fake_user=True
    if not arm.animation_data: arm.animation_data_create()
    arm.animation_data.action=act; used=set(); last={}
    for f in range(0,frames+1,step):
        for k in fn(f/frames): used.add(k)
    for f in range(0,frames+1,step):
        set_pose(arm,fn((f/frames)%1. if loop else f/frames))
        for b in arm.pose.bones:
            if b.name in used or f==0:
                q=b.rotation_quaternion.copy()
                if b.name in last and last[b.name].dot(q)<0: b.rotation_quaternion=-q
                last[b.name]=b.rotation_quaternion.copy(); b.keyframe_insert('rotation_quaternion',frame=f)
            if '@'+b.name in used: b.keyframe_insert('location',frame=f)
    act.use_frame_range=True; act.frame_start=0; act.frame_end=frames; return act
def finish_clips(arm): arm.animation_data.action=None; set_pose(arm,{})

def shapes(o,base,keys):
    """keys: name -> list of positions with identical topology."""
    o.shape_key_add(name='Basis',from_mix=False)
    for n,vs in keys.items():
        k=o.shape_key_add(name=n,from_mix=False); k.data.foreach_set('co',[c for p in vs for c in p]); k.value=0
def check(objs,budget):
    print('tris',{o.name:tris(o) for o in objs},'TOTAL',sum(tris(o) for o in objs),'/',budget)
    for o in objs:
        bad=[v.index for v in o.data.vertices if o.vertex_groups and (len(v.groups)==0 or len(v.groups)>4)]
        ng=sum(len(p.vertices)>4 for p in o.data.polygons); bm=bmesh.new(); bm.from_mesh(o.data); loose=sum(not v.link_faces for v in bm.verts); nm=sum(len(e.link_faces)>2 for e in bm.edges); bm.free()
        if bad or ng or loose or nm: print('  !',o.name,'badweights',len(bad),'ngons',ng,'loose',loose,'nonmanifold',nm)
def export(objs,path,anims=False,vcol=False):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.hide_set(False); o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',use_selection=True,export_yup=True,export_apply=False,export_animations=anims,export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_range=False,
        export_morph=True,export_morph_normal=False,export_morph_animation=False,export_skins=True,export_influence_nb=4,export_vertex_color='ACTIVE' if vcol else 'NONE',export_tangents=False,export_optimize_animation_size=True)
    print('exported',path,os.path.getsize(path)//1024,'KB')
