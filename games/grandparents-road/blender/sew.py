"""Shared needlework for the quilt world: stitches, buttons, padded roofs, felt windows and doors. Front is -Y, 1 unit = 1 metre."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/kit.py').read())
C0=C
def C(h,k=1.): return C0(h,k) if isinstance(h,str) else tuple(clamp(x*k) for x in h)
def mix(a,b,t): return tuple(lerp(x,y,clamp(t)) for x,y in zip(C(a) if isinstance(a,str) else a,C(b) if isinstance(b,str) else b))
class Q(P):
    def stitch(s,pts,col='fffaf0',step=.34,dash=.6,r=.022,close=False):
        pts=[V(p) for p in pts]; pts+= [pts[0]] if close else []
        for a,b in zip(pts,pts[1:]):
            d=b-a; n=max(1,round(d.length/step))
            for i in range(n): u=a+d*((i+.5-dash/2)/n); v=a+d*((i+.5+dash/2)/n); s.tube([u,v],r,3,None,(0,0,.01,.01),1,C(col))
    def button(s,c,r,col,rot=None,holes=4,seg=12):
        rot=rot or R0; c=V(c); k=C(col); o=s.col; s.col=k; q=lambda x,y,z:c+rot@V((x,y,z))
        rings=[(r*.98,0),(r,r*.10),(r*.94,r*.20),(r*.78,r*.20),(r*.70,r*.12)]; s.grid([[(q(a*cos(tau*j/seg),a*sin(tau*j/seg),h),{}) for j in range(seg)] for a,h in rings],closed=True)
        n0=len(s.v)-seg; s.col=tuple(x*.9 for x in k); m=s.vert(q(0,0,r*.12)); [s.face([n0+j,n0+(j+1)%seg,m]) for j in range(seg)]
        for i in range(holes): a=tau*(i+.5)/holes; s.ballc(q(cos(a)*r*.3,sin(a)*r*.3,r*.12),(r*.115,r*.115,r*.05),tuple(x*.35 for x in k),5,3,rot)
        s.col=o
    def prism(s,x0,x1,y0,y1,z0,h,col,along='x'):
        """Roof-shaped block: the ridge runs along x or y."""
        o=s.col; s.col=C(col); ym,xm=(y0+y1)/2,(x0+x1)/2
        q=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)]+([(x0,ym,z0+h),(x1,ym,z0+h)] if along=='x' else [(xm,y0,z0+h),(xm,y1,z0+h)]); v=lambda *i:s.face([s.vert(q[k]) for k in i])
        if along=='x': v(0,1,5,4); v(2,3,4,5); v(3,0,4); v(1,2,5)
        else: v(1,2,5,4); v(3,0,4,5); v(0,1,4); v(2,3,5)
        s.col=o
    def pads(s,o,u,v,nu,nv,cols,t=.16,puff=.07,gap=.0,seed=1,taper=0.):
        """A quilted slope: padded patches. o corner, u and v the two edges."""
        o,u,v=V(o),V(u),V(v); n=u.cross(v).normalized(); r=random.Random(seed); old=s.col; k=[]
        for j in range(nv):
            for i in range(nu):
                c=r.randrange(len(cols)); c=(c+1)%len(cols) if k[-1:]==[c] or (len(k)>=nu and k[-nu]==c) else c; k.append(c); s.col=C(cols[c]); f=lambda a,b,h:o+u*(.5+((i+a)/nu-.5)*(1-taper*(j+b)/nv))+v*((j+b)/nv)+n*h; e=.10
                rows=[[(f(a,b,h),{}) for a,b in ((q,q),(1-q,q),(1-q,1-q),(q,1-q))] for q,h in ((gap,0),(gap,t*.55),(e,t),(.30,t+puff))]; s.grid(rows,closed=True); m=len(s.v)-4; s.face([m,m+1,m+2,m+3])
        s.quadc([o+n*.01,o+u*(taper/2)+v+n*.01,o+u*(1-taper/2)+v+n*.01,o+u+n*.01],tuple(x*.72 for x in C(cols[0]))); s.col=old
    def roof(s,x0,x1,y0,y1,z0,h,cols,nx=5,ny=3,over=.35,along='x',seed=1,t=.16,ridge='fffaf0'):
        if along=='x':
            ym=(y0+y1)/2; k=h/(ym-y0); a=V((x0-over,y0-over,z0-over*k)); b=V((x1+over,y1+over,z0-over*k)); L=V((x1-x0+2*over,0,0)); top=V((0,ym-y0+over,h+over*k))
            s.pads(a,L,top,nx,ny,cols,t,seed=seed); s.pads(b,-L,V((0,-top.y,top.z)),nx,ny,cols,t,seed=seed+7); s.tubec([(x0-over-.05,ym,z0+h+t*.75),(x1+over+.05,ym,z0+h+t*.75)],min(.13,t*.8),ridge,6)
        else:
            xm=(x0+x1)/2; k=h/(xm-x0); a=V((x0-over,y1+over,z0-over*k)); b=V((x1+over,y0-over,z0-over*k)); L=V((0,-(y1-y0+2*over),0)); top=V((xm-x0+over,0,h+over*k))
            s.pads(a,L,top,nx,ny,cols,t,seed=seed); s.pads(b,-L,V((-top.x,0,top.z)),nx,ny,cols,t,seed=seed+7); s.tubec([(xm,y0-over-.05,z0+h+t*.75),(xm,y1+over+.05,z0+h+t*.75)],min(.13,t*.8),ridge,6)
    def window(s,c,w=.9,h=1.1,frame='fffaf0',glass='9fd8ee',cross=True,sill=None,box=False,rot=None,lit=False):
        """c: middle, on the wall's surface; looks to -Y"""
        c=V(c); R=rot or R0; q=lambda x,y,z:c+R@V((x,y,z)); s.boxc(q(0,-.02,0),(w+.22,.10,h+.22),frame,.05,R); s.boxc(q(0,-.07,0),(w,.06,h),glass,.03,R)
        if cross: s.boxc(q(0,-.11,0),(.07,.05,h),frame,.02,R); s.boxc(q(0,-.11,.0),(w,.05,.07),frame,.02,R)
        if sill: s.boxc(q(0,-.14,-h/2-.13),(w+.36,.26,.11),sill,.04,R)
        if box:
            s.boxc(q(0,-.26,-h/2-.02),(w+.15,.24,.24),'c98a4a',.05,R)
            for i in range(5): x=(i-2)*w*.22; s.ballc(q(x,-.28,-h/2+.17),(.13,.13,.12),['e2503f','ffd23f','f49ac1','ffffff','e2503f'][i],6,4)
    def door(s,c,w=1.1,h=2.,col='e2503f',frame='fffaf0',win=True):
        c=V(c); s.boxc(c+V((0,-.02,h/2)),(w+.26,.12,h+.2),frame,.06); s.boxc(c+V((0,-.08,h/2-.02)),(w,.10,h-.04),col,.05); s.stitch([c+V((x*(w/2-.1),-.14,z)) for x,z in((-1,.14),(-1,h-.18),(1,h-.18),(1,.14))],'fffaf0',.24,.55,.014); s.ballc(c+V((w*.34,-.17,h*.48)),.06,'ffd23f',7,5)
        if win: s.ballc(c+V((0,-.12,h*.72)),(w*.26,.05,w*.26),'fff0b8',12,5)
        s.boxc(c+V((0,-.42,.07)),(w+.5,.8,.14),'cdbfae',.05)
    def patch(s,c,w,h,col,rot=None,st='fffaf0'):
        c=V(c); R=rot or R0; q=lambda x,z,y=-.03:c+R@V((x,y,z)); s.boxc(c,(w,.05,h),col,.02,R); s.stitch([q(-w/2+.05,-h/2+.05),q(w/2-.05,-h/2+.05),q(w/2-.05,h/2-.05),q(-w/2+.05,h/2-.05)],st,.2,.55,.012,True)
    def pot(s,c,r=.2,cols=('e2503f','ffd23f'),seed=1):
        c=V(c); s.cylc(c,r*.78,r*1.5,'c9744a',10,r); rnd=random.Random(seed)
        for i in range(6): a=tau*i/6; s.ballc(c+V((cos(a)*r*.6,sin(a)*r*.6,r*1.8+rnd.random()*r*.5)),r*.46,cols[i%len(cols)],6,4)
        s.ballc(c+V((0,0,r*1.6)),(r*1.05,r*1.05,r*.6),'5fa354',8,5)
    def cloudlet(s,c,r,col='ffffff'): c=V(c); [s.ballc(c+V(d)*r,r*k,col,7,5) for d,k in (((0,0,0),1),((.8,.1,-.1),.7),((-.7,-.1,.1),.62),((.1,0,.7),.6))]
    def bunting(s,a,b,n,sag,cols,size=.3):
        a,b=V(a),V(b); at=lambda t:a.lerp(b,t)+V((0,0,-sag*4*t*(1-t))); s.tubec([at(i/8) for i in range(9)],.018,'fffaf0',3)
        for i in range(n): t=(i+.5)/n; p=at(t); d=(b-a).normalized()*size*.5; o=s.col; s.col=C(cols[i%len(cols)]); q=[p-d,p+d,p+V((0,0,-size))]; m=V((0,.02,0)) if abs(d.y)<abs(d.x) else V((.02,0,0)); s.face([s.vert(x-m) for x in q]); s.face([s.vert(x+m) for x in q[::-1]]); s.keep=getattr(s,'keep',set())|{len(s.f)-1,len(s.f)-2}; s.col=o
    def sunflower(s,c,h,r=.2,turn=0):
        c=V(c); s.tubec([c,c+V((.03,0,h*.6)),c+V((0,-.05,h))],.03,'5a9a45',5); R=RZ(turn)@RX(75); t=c+V((0,-.07,h)); [s.ballc(t+R@V((cos(tau*k/9)*r*.72,sin(tau*k/9)*r*.72,0)),(r*.34,r*.34,r*.10),'ffcf2e',5,3) for k in range(9)]; s.ballc(t+R@V((0,0,.02)),(r*.5,r*.5,r*.5),'7a4a26',8,5); s.ballc(c+V((.12,0,h*.45)),(.13,.05,.07),'6bb04f',6,4)
    def flower(s,c,r,col,mid='ffd23f',n=5,rot=None):
        rot=rot or R0; c=V(c); [s.ballc(c+rot@V((cos(tau*k/n)*r*.62,sin(tau*k/n)*r*.62,0)),(r*.46,r*.46,r*.22),col,5,2,rot) for k in range(n)]; s.ballc(c+rot@V((0,0,r*.12)),r*.34,mid,5,3,rot)
