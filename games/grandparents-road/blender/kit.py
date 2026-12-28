"""Shared building blocks for props and level kits (vertex colours, one material)."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/lib.py').read())
C=lambda h,k=1.:tuple(clamp(x*k) for x in hexc(h))
R0=Matrix.Identity(3); RX=lambda d:Matrix.Rotation(rad(d),3,'X'); RY=lambda d:Matrix.Rotation(rad(d),3,'Y'); RZ=lambda d:Matrix.Rotation(rad(d),3,'Z')
VM=None
def vmat():
    global VM
    if VM is None: VM=material('MAT_Props_VertexColour',None,.8,vcol=True,double=False)
    return VM
class P(Mesh):
    def ballc(s,c,r,col,seg=10,rings=6,rot=None,shape=None): o=s.col; s.col=C(col) if isinstance(col,str) else col; s.ball(c,r,seg,rings,None,(0,0,.01,.01),rot,shape); s.col=o
    def boxc(s,c,size,col,b=.03,rot=None): s.box(c,size,b,None,rot,C(col) if isinstance(col,str) else col)
    def cylc(s,c,r,h,col,seg=12,r2=None,b=.02): s.cyl(c,r,h,seg,C(col) if isinstance(col,str) else col,r2,b)
    def tubec(s,pts,r,col,seg=6,sub=1,caps=True): s.tube(pts,r,seg,None,(0,0,.01,.01),sub,C(col) if isinstance(col,str) else col,caps)
    def bush(s,c,size,col,rnd,seg=22,rings=9,amp=.05,e=.42):
        """Rounded, bumpy block of leaves (superellipsoid)."""
        c=V(c); h=V(size)/2; base=C(col); f=lambda x:math.copysign(abs(x)**e,x); rows=[]; o=s.colfn; ph=rnd.random()*9
        def cf(p):
            k=.80+.26*clamp((p.z-c.z)/size[2]+.5)+.10*sin(p.x*9+ph)*sin(p.y*11+p.z*8); return tuple(clamp(x*k) for x in base)
        s.colfn=cf
        for i in range(rings+1):
            q=-pi/2+pi*i/rings*.999+.0005; row=[]
            for j in range(seg):
                a=tau*(j+.5)/seg; d=V((f(cos(q))*f(cos(a)),f(cos(q))*f(sin(a)),f(sin(q)))) if 0<i<rings else V((0,0,-1. if i==0 else 1.)); k=1+amp*(sin(d.x*size[0]*5+ph)*sin(d.z*size[2]*6+j)+rnd.uniform(-.5,.5)); row.append((c+V((d.x*h.x*min(k,1.03),d.y*h.y*k,d.z*h.z*(k if d.z>0 else 1))),{}))
            rows.append(row)
        s.grid(rows,closed=True); s.colfn=o
    def flower(s,c,r,col,mid='ffd23f',n=5,rot=None):
        rot=rot or R0; c=V(c)
        for k in range(n): a=tau*k/n; s.ballc(c+rot@V((cos(a)*r*.62,sin(a)*r*.62,0)),(r*.46,r*.46,r*.22),col,6,4,rot)
        s.ballc(c+rot@V((0,0,r*.12)),r*.34,mid,6,4,rot)
    def sheet(s,rows,flip=False):
        """Open cloth: keeps the winding as written."""
        n=len(s.f); s.grid(rows,flip=flip); s.keep=getattr(s,'keep',set())|set(range(n,len(s.f)))
    def quadc(s,pts,col):
        s.keep=getattr(s,'keep',set())|{len(s.f)}; o=s.col; s.col=C(col) if isinstance(col,str) else col; ids=[s.vert(p) for p in pts]; s.face(ids); s.col=o
    def done(s,name,col,ao=.5,angle=45):
        """Paints soft contact shade near the floor, then builds."""
        if ao: s.c=[tuple(x*lerp(.70,1.,smooth(p.z/ao)) for x in c[:3]) for p,c in zip(s.v,s.c)]
        return s.build('SM_'+name,col,vmat(),angle,True,True)
def export_kit(col,path):
    objs=[o for o in bpy.data.collections[col].objects if o.type=='MESH']
    for o in objs: o.hide_set(False)
    big=[(o.name,tris(o)) for o in objs if tris(o)>2000]; print(col,len(objs),'props',sum(tris(o) for o in objs),'tris','OVER BUDGET' if big else 'ok',big); export(objs,path,False,True)
def spread(col,cols=5,dx=5,y=30):
    for i,o in enumerate(o for o in bpy.data.collections[col].objects): o.location=((i%cols)*dx,y-(i//cols)*dx,0)
def gather(col):
    for o in bpy.data.collections[col].objects: o.location=(0,0,0)
