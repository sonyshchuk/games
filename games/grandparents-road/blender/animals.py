"""Goose, Liza the cat, duck, ducklings, cow, hedgehog, dog. Vertex colours, one mesh and one material each; eyelids are small shells on their own bones."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/kit.py').read()); exec(open(ROOT+'/blender/person.py').read())
LEG=((1,'L','F'),(-1,'R','F'),(1,'L','B'),(-1,'R','B')); WHO=os.environ.get('WHO')
class An(P):
    def b(s,c,r,col,w,seg=12,rings=8,rot=None,shape=None):
        o,q=s.col,s.colfn
        if callable(col): s.colfn=col
        else: s.col=C(col); s.colfn=None
        s.ball(c,r,seg,rings,{w:1.} if isinstance(w,str) else w,(0,0,.01,.01),rot,shape); s.col,s.colfn=o,q
    def l(s,keys,col,seg=14,sub=2,shape=None,caps=(True,True)): # keys: centre, half width, half depth/height, weights, axis ('y' = ring stands upright)
        o,q=s.col,s.colfn
        if callable(col): s.colfn=col
        else: s.col=C(col); s.colfn=None
        s.loft([(k[0],V((k[1],0,0)),V((0,k[2],0)) if len(k)<5 else V(k[4])*k[2],k[3] if isinstance(k[3],dict) else {k[3]:1.}) for k in keys],seg,sub,(0,0,.01,.01),caps[0],caps[1],shape); s.col,s.colfn=o,q
    def t(s,pts,r,col,w,seg=7): s.tube(pts,r,seg,w if isinstance(w,(dict,list)) else {w:1.},(0,0,.01,.01),2,C(col))
    def eye(s,B,name,c,r,iris,lid,look=(0,0),head='head',shine=True):
        """dark eye with a coloured ring, a shine, and a lid that turns down over it. c: centre, side taken from c.x"""
        sg='L' if c[0]>0 else 'R'; c=V(c); d=V((c.x*look[0],-1,look[1])).normalized(); u=V((0,0,1)); x=u.cross(-d).normalized(); u=(-d).cross(x).normalized()*1.; R=Matrix((x,-d,u)).transposed(); B['lid_'+sg]=(head,c,c+V((0,0,r*1.5)))
        s.b(c,(r,r*.8,r),'fffdf8',head,10,6,R)
        if iris: s.b(c+d*r*.30,(r*.76,r*.60,r*.80),iris,head,10,6,R)
        s.b(c+d*r*.44+V((0,0,0)),(r*.50 if iris else r*.72,r*.50,r*.62 if iris else r*.76),'1b1210',head,8,6,R)
        if shine: s.b(c+d*r*.84+x*(r*-.26)+u*r*.30,(r*.20,r*.12,r*.20),'ffffff',head,6,5,R)
        rows=[]; n0=V((0,.77,.64)); sx=V((1,0,0)); up=n0.cross(sx)
        for i in range(5): a=rad(4+88*i/4); rows.append([(c+(n0*cos(a)+(sx*cos(tau*j/11)+up*sin(tau*j/11))*sin(a))*r*1.10,{'lid_'+sg:1.}) for j in range(11)])
        o=s.col; s.col=C(lid); s.grid(rows,(0,0,.01,.01),True); s.col=o
def lids(p,k):
    for n in 'LR': p['lid_'+n]=(k*142,0,0)
    return p
def blink(p,t,at=(.62,)): return lids(p,1. if any(abs(t-a)<.028 for a in at) else 0.)
def deliver(name,m,B,clips,budget):
    COL='COL_'+name; wipe(COL); M=vmat(); A=armature('ARM_'+name,B,COL); o=m.build(f'SM_{name}_Body',COL,M,70,True,True); bind(A,[o]); check([o],budget)
    for n,fr,f,l,st in clips: clip(A,f'AN_{name}_{n}',fr,f,bool(l),st)
    finish_clips(A)
    if os.environ.get('EXPORT'): globals()['VC']='ACTIVE'; exec(open(ROOT+'/blender/export_characters.py').read(),globals()); export_char(name)
Y=V((0,0,1))
# ================================================================ birds
def bird(name,k,neck,body,wing,head,beak,feet,iris,wingtip,long,budget,hr=1.):
    m=An(); B={'root':(None,(0,0,0),(0,0,.05*k)),'body':('root',(0,.02*k,.26*k),(0,.02*k,.36*k))}; z0=.34*k; nz=neck*k; ny=-.17*k
    N=[(0,-.13*k,z0+.02*k),(0,ny-.03*k,z0+.13*k+nz*.30),(0,ny-.012*k,z0+.16*k+nz*.65),(0,ny-.03*k,z0+.18*k+nz)]
    B['neck1']=('body',N[0],N[1]); B['neck2']=('neck1',N[1],N[3]); hz=N[3][2]; hy=N[3][1]; B['head']=('neck2',(0,hy,hz),(0,hy,hz+.10*k)); B['jaw']=('head',(0,hy-.045*k,hz+.018*k),(0,hy-.13*k,hz+.010*k))
    for s,n in SD: B['wing_'+n]=('body',(s*.115*k,-.06*k,z0+.055*k),(s*.13*k,.20*k,z0+.03*k)); B['wtip_'+n]=('wing_'+n,(s*.13*k,.10*k,z0+.035*k),(s*.12*k,.30*k,z0+.02*k)); B['leg_'+n]=('body',(s*.062*k,.03*k,.22*k),(s*.066*k,.03*k,.05*k)); B['foot_'+n]=('leg_'+n,(s*.066*k,.03*k,.04*k),(s*.066*k,-.08*k,.01*k))
    m.l([((0,.36*k,z0+.10*k),.020*k,.012*k,'body',Y),((0,.29*k,z0+.055*k),.070*k,.050*k,'body',Y),((0,.17*k,z0+.012*k),.128*k,.112*k,'body',Y),((0,.03*k,z0-.006*k),.152*k,.140*k,'body',Y),((0,-.10*k,z0+.012*k),.132*k,.128*k,'body',Y),((0,-.175*k,z0+.045*k),.086*k,.090*k,{'body':.7,'neck1':.3},Y),((0,-.205*k,z0+.060*k),.04*k,.045*k,{'body':.6,'neck1':.4},Y)],body,18,2,lambda a,t:1+.012*sin(a*7+t*30))
    r0=.075*k; r1=(.043 if long else .058)*k
    m.l([((0,-.115*k,z0+.03*k),r0*1.1,r0*1.1,{'body':1}),(N[1],r1*1.25,r1*1.25,{'neck1':.6,'neck2':.4}),(N[2],r1,r1,{'neck2':1}),((0,hy,hz),r1*1.02,r1*1.05,{'neck2':.4,'head':.6})],neckc if (neckc:=head[1]) else body,14,3)
    hc=V((0,hy-.012*k,hz+.040*k)); R=.066*k*hr; m.b(hc,(R*.92,R*1.12,R),head[0],'head',16,11)
    by=hc.y-R*.95; bz=hc.z-R*.22; Lb=(.115 if long else .10)*k
    m.l([((0,by+.02*k,bz+.012*k),.030*k,.026*k,'head',Y),((0,by-.02*k,bz+.006*k),.027*k,.018*k,'head',Y),((0,by-Lb*.7,bz-.004*k),.025*k,.009*k,'head',Y),((0,by-Lb,bz-.006*k),.014*k,.005*k,'head',Y)],beak,10,2)
    m.l([((0,by+.02*k,bz-.012*k),.024*k,.012*k,'jaw',Y),((0,by-.03*k,bz-.012*k),.022*k,.009*k,'jaw',Y),((0,by-Lb*.92,bz-.014*k),.014*k,.004*k,'jaw',Y)],'d9662a',8,2)
    if long: m.b((0,by+.004*k,bz+.032*k),(.017*k,.022*k,.014*k),beak,'head',8,6)
    for s in(-1,1): m.eye(B,name,(s*R*.62,hc.y-R*.66,hc.z+R*.30),.0215*k*(1.25 if not long else 1.),iris,wingtip if False else ('e9e4da' if name=='Goose' else head[2]),(.75,.06))
    for s,n in SD:
        q=lambda y,z,w,h,W:((s*(.130*k+w*.0),y*k,z0+z*k),w*k,h*k,W,Y)
        m.l([((s*.118*k,-.105*k,z0+.050*k),.012*k,.030*k,'wing_'+n,Y),((s*.142*k,-.04*k,z0+.040*k),.024*k,.076*k,'wing_'+n,Y),((s*.150*k,.07*k,z0+.032*k),.024*k,.080*k,'wing_'+n,Y)],wing,12,2,None,(True,False))
        m.l([((s*.150*k,.07*k,z0+.032*k),.024*k,.080*k,'wing_'+n,Y),((s*.140*k,.17*k,z0+.040*k),.019*k,.062*k,{'wing_'+n:.3,'wtip_'+n:.7},Y),((s*.118*k,.27*k,z0+.060*k),.012*k,.034*k,'wtip_'+n,Y),((s*.095*k,.335*k,z0+.076*k),.005*k,.010*k,'wtip_'+n,Y)],wingtip,12,2,None,(False,True))
        x=s*.066*k; m.t([(s*.062*k,.03*k,.25*k),(x,.032*k,.13*k),(x,.03*k,.022*k)],[.024*k,.015*k,.014*k],feet,'leg_'+n)
        for a in(-26,0,26): d=V((sin(rad(a+s*8)),-cos(rad(a+s*8)),0)); m.t([(x,.035*k,.020*k),V((x,.03*k,.012*k))+d*.055*k,V((x,.03*k,.009*k))+d*.105*k],[.013*k,.011*k,.007*k],feet,'foot_'+n,6)
        m.b((x+s*.006*k,-.022*k,.008*k),(.048*k,.052*k,.006*k),feet,'foot_'+n,10,4)
    S=S_
    def idle(t):
        b=S(t); p={'body':(b*1.2,0,0),'neck1':(b*2,0,0),'neck2':(-b*2,0,S(t,1,.2)*10),'head':(2,S(t,2,.1)*5,S(t,1,.1)*(26 if long else 18))}; return blink(p,t,(.3,.72))
    def walk(t):
        a=S(t); c=S(t,2,.1); p={'@body':(a*.012*k,0,.012*k*abs(S(t,1,.25))),'body':(0,a*9,a*6),'neck1':(c*7,0,-a*4),'neck2':(-c*9,0,0),'head':(c*4,-a*7,0)}
        for s,n in SD: q=a*s; p['leg_'+n]=(-q*30,0,0); p['foot_'+n]=(q*16+max(0,S(t,1,(0 if s>0 else .5)+.62))*26,0,0)
        return blink(p,t,())
    def honk(t):
        u=smooth(t,0,.2)*(1-smooth(t,.72,1)); h=max(0,S(t,2,-.05))*u; p={'body':(-8*u,0,0),'neck1':(26*u,0,0),'neck2':(-6*u-h*10,0,0),'head':(-18*u-h*8,0,0),'jaw':(34*h,0,0)}
        for s,n in SD: p['wing_'+n]=(14*u,0,-s*30*u)
        return blink(p,t,())
    def flap(t):
        a=S(t); p={'@body':(0,0,.02*k*S(t,1,.3)),'body':(-20,0,0),'neck1':(-6,0,0),'neck2':(10+a*5,0,0),'head':(8,0,0),'jaw':(20,0,0)}
        for s,n in SD: p['wing_'+n]=(12+a*40,0,-s*78); p['wtip_'+n]=(S(t,1,-.14)*26,0,-s*8); p['leg_'+n]=(10*s*a,0,0)
        return blink(p,t,())
    cl=[('Idle',90,idle,1,2),('Walk',18,walk,1,1)]+([('Honk',34,honk,0,1),('Flap',12,flap,1,1)] if long else []); deliver(name,m,B,cl,budget)
# ================================================================ four legs
def quad(name,k,sp,budget):
    """sp: L body half length, W half width, H half height, leg (length to belly), parts painted by extra()"""
    m=An(); L,Wd,Hh,lg=sp['L']*k,sp['W']*k,sp['H']*k,sp['leg']*k; zc=lg+Hh*sp.get('sink',.72); hd=V(sp['head'])*k; hr=V(sp['hr'])*k; fur=sp['fur']; col=sp['col']; low=sp['lower']
    B={'root':(None,(0,0,0),(0,0,.08*k)),'body':('root',(0,L*.72,zc),(0,L*.72,zc+.1*k)),'chest':('body',(0,-L*.25,zc),(0,-L*.25,zc+.1*k)),'neck':('chest',(0,-L*.78,zc+Hh*.35),V((0,-L*.78,zc+Hh*.35)).lerp(hd,.8)),'head':('neck',V((0,hd.y+hr.y*.45,hd.z-hr.z*.25)),V((0,hd.y+hr.y*.45,hd.z+hr.z*.8)))}
    W=lambda y:{'body':1-smooth(-y,-L*.35,L*.15),'chest':smooth(-y,-L*.35,L*.15)}; bk=lambda y,q,w,h,dz=0.:((0,y*L,zc+dz*Hh),Wd*w,Hh*h,W(y*L),Y)
    m.l([bk(1.03,0,.30,.34,.22),bk(.95,0,.66,.74,.10),bk(.70,0,.98,1.0),bk(.25,0,1.02*sp.get('belly',1.),1.02*sp.get('belly',1.),-.04),bk(-.25,0,1.0,1.02,-.02),bk(-.68,0,.94,1.0,.03),bk(-.93,0,.68,.74,.12),bk(-1.02,0,.34,.36,.18)],fur,sp.get('seg',20),sp.get('sub',3))
    n0=V((0,-L*.72,zc+Hh*.22)); nk=sp['neck']*k; m.l([(n0,nk*1.35,nk*1.35,{'chest':1}),(n0.lerp(hd,.5),nk*1.08,nk*1.12,{'chest':.4,'neck':.6}),(V((0,hd.y+hr.y*.35,hd.z-hr.z*.15)),nk*.95,nk*.98,{'neck':.3,'head':.7})],fur,14,2)
    m.b(hd,hr,sp.get('hfur',fur),'head',18,12)
    for s,n,fb in LEG:
        x=s*Wd*sp.get('stance',.60); y=(-L*.66 if fb=='F' else L*.70); u,l_=f'leg_{fb}{n}',f'low_{fb}{n}'; kn=lg*.52; r=sp['lr']*k; bd=.018*k*(1 if fb=='B' else -.4)
        B[u]=('chest' if fb=='F' else 'body',(x,y,zc-Hh*.15),(x,y+bd,kn)); B[l_]=(u,(x,y+bd,kn),(x,y,.03*k))
        m.l([((x*.80,y,zc+Hh*.38),r*.5,r*.6,{'chest' if fb=='F' else 'body':.8,u:.2}),((x*.95,y,zc-Hh*.02),r*1.55,r*(1.6 if fb=='F' else 2.0),{'chest' if fb=='F' else 'body':.6,u:.4}),((x,y+bd*.3,lg*.92),r*1.25,r*(1.3 if fb=='F' else 1.6),{u:1}),((x,y+bd,kn),r*.98,r*1.02,{u:.5,l_:.5}),((x,y+bd*.4,lg*.22),r*.86,r*.88,{l_:1}),((x,y,.02*k),r*.95,r*.95,{l_:1})],low,12,2)
        m.b((x,y-r*.45,sp['paw'][2]*k),(sp['paw'][0]*k,sp['paw'][1]*k,sp['paw'][2]*k),sp['pawc'],l_,12,7)
    tl=[V(q)*k for q in sp['tail']]; pr='body'
    for i,(a,b) in enumerate(zip(tl,tl[1:])): B[f'tail{i}']=(pr,a,b); pr=f'tail{i}'
    m.tube(tl,[q*k for q in sp['tr']],8,[{'body':.4,'tail0':.6}]+[{f'tail{i-1}':.5,f'tail{i}':.5} for i in range(1,len(tl)-1)]+[{f'tail{len(tl)-2}':1.}],(0,0,.01,.01),2,None) if not callable(fur) else None
    if callable(fur):
        o=m.colfn; m.colfn=sp.get('tfur',fur); m.tube(tl,[q*k for q in sp['tr']],8,[{'body':.4,'tail0':.6}]+[{f'tail{i-1}':.5,f'tail{i}':.5} for i in range(1,len(tl)-1)]+[{f'tail{len(tl)-2}':1.}],(0,0,.01,.01),2); m.colfn=o
    for s,n in SD: e=V(sp['ear'])*k; f=V(sp['eart'])*k; B['ear_'+n]=('head',(s*e.x,e.y,e.z),(s*f.x,f.y,f.z))
    sp['extra'](m,B,k,hd,hr); sp['B']=B; nt=len(tl)-1
    def tail(p,fn):
        for i in range(nt): p[f'tail{i}']=fn(i)
        return p
    S=S_
    def idle(t):
        b=S(t); p={'chest':(b*.8,0,0),'neck':(sp.get('nod',0)+b*1.5,0,S(t,1,.2)*6),'head':(b*2,S(t,1,.15)*6,S(t,1,.1)*12)}
        if sp.get('chew'): p['jaw']=(4+S(t,5)*5,0,S(t,5,.25)*7)
        for s,n in SD: p['ear_'+n]=(0,0,s*max(0,S(t,2,.13*s))*18)
        return blink(tail(p,lambda i:(0,S(t,sp.get('wag',1),-.08*i)*sp.get('wagA',10),S(t,sp.get('wag',1),-.08*i)*sp.get('wagA',10))),t,(.33,.8))
    def walk(t):
        c=S(t,2,.1); p={'@root':(0,0,.012*k*abs(S(t,1,.25))),'body':(0,S(t)*1.5,S(t)*2),'chest':(0,0,-S(t)*4),'neck':(c*4+sp.get('nod',0),0,0),'head':(-c*3,0,0)}; a=sp.get('step',26)
        for s,n,fb in LEG: o=(0 if s>0 else .5)+(.0 if fb=='F' else .27); q=S(t,1,o); lft=max(0,S(t,1,o+.75)); p[f'leg_{fb}{n}']=(-q*a-lft*(10 if fb=='F' else 6),0,0); p[f'low_{fb}{n}']=((lft*46 if fb=='F' else lft*34),0,0)
        for s,n in SD: p['ear_'+n]=(c*8,0,0)
        return lids(tail(p,lambda i:(0,S(t,1,-.1*i)*8,S(t,1,-.1*i)*8)),0.)
    cl=sp['clips'](m,B,tail,idle,walk); deliver(name,m,B,cl,budget)
def mixc(a,b,t): return tuple(lerp(x,y,clamp(t)) for x,y in zip(C(a) if isinstance(a,str) else a,C(b) if isinstance(b,str) else b))
def fold(p,drop,f=(-78,120),b=(-70,112)): # lying down like a loaf of bread
    p['@root']=(0,0,-drop)
    for s,n,fb in LEG: u,l=(f if fb=='F' else b); p[f'leg_{fb}{n}']=(u,0,0); p[f'low_{fb}{n}']=(l,0,0)
    return p
# ---- Liza
def tabby(p):
    st=sin(p.y*62+abs(p.x)*22+1.2*sin(p.z*30))*(.5+.5*smooth(p.z,.13,.26)); c=mixc('e2bd93','bd9062',smooth(st,.15,.62)); wh=smooth(-p.y,.13,.21)*smooth(.34-p.z,0.,.07)*(1-smooth(abs(p.x),.045,.085)); bl=(1-smooth(p.z,.115,.165))*.75; return mixc(c,'fbf8f2',max(wh,bl))
def liza(m,B,k,hd,hr):
    ear='e2bd93'
    for s,n in SD:
        w={'ear_'+n:1.}; a=V((s*.052,-.225,.385)); b=V((s*.088,-.215,.480)); m.l([((s*.056,-.222,.375),.040,.018,w),((s*.066,-.219,.415),.030,.013,w),((b.x-s*.006,b.y,b.z),.003,.003,w)],'d0a676',10,2); m.l([((s*.056,-.237,.385),.026,.006,w),((s*.066,-.231,.418),.018,.005,w),((s*.079,-.219,.458),.002,.002,w)],'efb7a8',8,2)
        m.eye(B,'Liza',(s*.043,hd.y-hr.y*.74,hd.z+.012),.0255,'6fcf4a','d0a676',(.9,.02)); m.b((s*.021,hd.y-hr.y*.93,hd.z-.040),(.026,.024,.021),'fbf8f2','head',10,7); m.b((s*.030,.010*s*0+hd.y-hr.y*.80,hd.z+.050),(.017,.007,.006),'bd9062','head',8,4,RY(s*6))
        for i in(-1,0,1): m.t([(s*.030,hd.y-hr.y*1.06,hd.z-.040+i*.006),(s*.085,hd.y-hr.y*1.02,hd.z-.038+i*.016),(s*.120,hd.y-hr.y*.90,hd.z-.044+i*.026)],[.0018,.0014,.0006],'ffffff','head',3)
        m.b((s*.088,hd.y+.004,hd.z-.030),(.028,.045,.036),'e9cba6','head',10,7)
    m.b((0,hd.y-hr.y*1.10,hd.z-.024),(.011,.009,.008),'e58a86','head',8,5); m.b((0,hd.y-hr.y*.90,hd.z-.064),(.020,.018,.012),'fbf8f2','head',8,6)
    for x in(-.022,0,.022): m.b((x,hd.y-.02,hd.z+hr.z*.90),(.006,.045,.012),'bd9062','head',6,5)
    m.b((0,-.185,.225),(.066,.060,.080),'fbf8f2','chest',14,9)
def lizaclips(m,B,tail,idle0,walk):
    S=S_; th=46
    def sit(t,look=1.):
        b=S(t); q=rad(th); p={'@root':(0,.02,-.068),'body':(-th,0,0),'chest':(4+b,0,0),'neck':(20,0,0),'head':(14+b*1.5,S(t,1,.2)*3*look,S(t,1,.1)*16*look)}
        for s,n in SD:
            d=.118; p[f'leg_F{n}']=(th-4,0,0); p[f'@leg_F{n}']=(0,-d*sin(q)*-1*-1*0+d*math.sin(q)*-0,-d); p[f'low_F{n}']=(0,0,0); p[f'leg_B{n}']=(-44+th*.0,s*-14,0); p[f'low_B{n}']=(88,0,0); p['ear_'+n]=(0,0,s*max(0,S(t,2,.13*s))*14)
        return tail(p,lambda i:(14 if i==0 else 0,0,(-58 if i else -34)+S(t,1,-.1*i)*10))
    def idle(t): p=blink(sit(t),t,(.33,.8)); return p
    def loaf(t): b=S(t); p=fold({'body':(0,0,8),'chest':(b*1.6,0,22),'neck':(34+b,0,20),'head':(6,20,24)},.098); return tail(p,lambda i:(16 if i==0 else 0,0,-52))
    def sleep(t): return lids(loaf(t),1.)
    def pounce(t):
        c=smooth(t,0,.25)*(1-smooth(t,.28,.42)); f=clamp((t-.32)/.42); h=sin(pi*f); wg=S(t,9)*c*5; p={'@root':(0,-.10*smooth(t,.32,.7),-.05*c+.30*h),'body':(-6*c-26*h+18*max(0,f-.5)*h,0,wg),'chest':(10*c,0,0),'neck':(-14*c,0,0),'head':(4,0,0)}
        for s,n in SD: p[f'leg_F{n}']=(-30*c-88*h,0,0); p[f'low_F{n}']=(50*c+16*h,0,0); p[f'leg_B{n}']=(-30*c+58*h,0,0); p[f'low_B{n}']=(56*c,0,0)
        return lids(tail(p,lambda i:(-14*h,0,S(t,4,-.1*i)*16)),0.)
    def stand(t): return walk(t)
    return [('Idle',90,idle,1,2),('Walk',26,walk,1,1),('Sleep',90,sleep,1,5),('Pounce',34,pounce,0,1)]
LIZA=dict(L=.205,W=.112,H=.112,leg=.135,sink=.80,belly=1.10,head=(0,-.262,.335),hr=(.098,.086,.084),neck=.058,fur=tabby,hfur=lambda p:mixc(mixc('e2bd93','bd9062',smooth(sin(abs(p.x)*88+p.z*20),.35,.8)*smooth(abs(p.x),.03,.06)),'fbf8f2',(1-smooth(p.z,.285,.312))*smooth(-p.y,.26,.31)),col='e2bd93',lower=lambda p:mixc('fbf8f2','dab488',smooth(p.z+.012*sin(p.z*160),.045,.10)),lr=.027,stance=.62,paw=(.034,.043,.022),pawc='fbf8f2',tail=[(0,.19,.24),(0,.265,.235),(0,.34,.25),(0,.41,.285),(0,.465,.335)],tr=[.030,.030,.030,.029,.018],tfur=lambda p:mixc('e2bd93','b58758',smooth(sin(p.y*88),.0,.5) if p.y<.44 else 1.),ear=(.056,-.222,.375),eart=(.088,-.215,.48),extra=liza,clips=lizaclips,seg=20,sub=4,step=24)
# ---- dog
def dogx(m,B,k,hd,hr):
    for s,n in SD:
        w={'ear_'+n:1.}; m.l([((s*.100,-.335,.655),.030,.052,w),((s*.140,-.340,.610),.022,.062,w),((s*.152,-.345,.540),.018,.060,w),((s*.146,-.350,.490),.008,.030,w)],'8a5630',10,2)
        m.eye(B,'Dog',(s*.050,hd.y-hr.y*.76,hd.z+.022),.026,'7a4a22','c98f55',(.7,.02)); m.b((s*.050,hd.y-hr.y*.84,hd.z+.066),(.022,.008,.007),'8a5630','head',8,4,RY(s*14))
    m.l([((0,hd.y-.05,hd.z-.022),.072,.056,'head',Y),((0,hd.y-.12,hd.z-.030),.060,.046,'head',Y),((0,hd.y-.185,hd.z-.030),.046,.036,'head',Y),((0,hd.y-.205,hd.z-.030),.020,.018,'head',Y)],'f3dcb4',14,2); m.b((0,hd.y-.203,hd.z-.004),(.026,.018,.018),'241a18','head',10,7); B['jaw']=('head',(0,hd.y-.06,hd.z-.055),(0,hd.y-.18,hd.z-.062)); m.b((0,hd.y-.125,hd.z-.070),(.044,.070,.014),'e9cfa2','jaw',10,6); m.b((0,hd.y-.135,hd.z-.060),(.028,.060,.009),'ef7f86','jaw',8,5)
    m.t([(.105*cos(a),-.275+.105*sin(a)*.9,.475+.02*sin(a)) for a in(tau*i/14 for i in range(15))],.013,'e2503f','neck',6); m.b((0,-.385,.455),.022,'ffd23f','neck',8,6)
def dogclips(m,B,tail,idle,walk):
    def sleep(t): b=S_(t); p=fold({'body':(0,0,4),'chest':(b*1.4,0,14),'neck':(52+b,0,14),'head':(-34,10,12)},.232,(-86,86),(-72,110)); return lids(tail(p,lambda i:(44 if i==0 else 0,0,-40)),1.)
    return [('Idle',60,idle,1,1),('Walk',24,walk,1,1),('Sleep',90,sleep,1,5)]
DOG=dict(L=.27,W=.125,H=.130,leg=.29,sink=.75,head=(0,-.345,.600),hr=(.108,.105,.098),neck=.066,fur=lambda p:mixc('d9a263','f3dcb4',max((1-smooth(p.z,.30,.36)),smooth(-p.y,.22,.30)*(1-smooth(abs(p.x),.05,.09))*(1-smooth(p.z,.46,.52)))),col='d9a263',lower=lambda p:mixc('f6e6c8','d9a263',smooth(p.z,.08,.16)),lr=.038,stance=.62,paw=(.044,.058,.028),pawc='f6e6c8',tail=[(0,.26,.44),(0,.33,.50),(0,.37,.58),(0,.37,.66)],tr=[.032,.034,.032,.014],tfur=lambda p:mixc('d9a263','f6e6c8',smooth(p.z,.58,.63)),ear=(.092,-.335,.665),eart=(.15,-.34,.50),extra=dogx,clips=dogclips,wag=4,wagA=22,step=26)
# ---- cow
def spots(p): q=sin(p.y*4.6+1.1)+sin(p.z*5.2+p.x*3.1+.4)+sin(p.x*4.4-p.y*2.7+2.); return mixc('fffaf0','8a5236',smooth(q,.55,.72))
def cowx(m,B,k,hd,hr):
    m.l([((0,hd.y-.06,hd.z-.05),.128,.125,'head',Y),((0,hd.y-.20,hd.z-.11),.112,.098,'head',Y),((0,hd.y-.30,hd.z-.135),.122,.088,'head',Y),((0,hd.y-.365,hd.z-.135),.09,.062,'head',Y),((0,hd.y-.385,hd.z-.135),.04,.03,'head',Y)],lambda p:mixc('fffaf0','f3a9a4',smooth(-p.y,-hd.y+.19,-hd.y+.27)),18,2)
    B['jaw']=('head',(0,hd.y-.10,hd.z-.20),(0,hd.y-.32,hd.z-.23)); m.b((0,hd.y-.24,hd.z-.215),(.092,.125,.042),'eb9b98','jaw',12,6)
    for s,n in SD:
        m.b((s*.050,hd.y-.375,hd.z-.110),(.018,.012,.014),'a8544f','head',8,6); m.eye(B,'Cow',(s*.105,hd.y-.095,hd.z+.030),.046,'5a3320','8a5236',(.62,.0)); w={'ear_'+n:1.}
        m.l([((s*.125,hd.y+.05,hd.z+.075),.020,.030,w,(0,0,1)),((s*.205,hd.y+.05,hd.z+.085),.030,.012,w,(0,0,1)),((s*.285,hd.y+.045,hd.z+.050),.010,.006,w,(0,0,1))],'8a5236',10,2); m.b((s*.205,hd.y+.035,hd.z+.066),(.075,.014,.038),'8a5236','ear_'+n,10,7,RY(s*14)); m.b((s*.205,hd.y+.024,hd.z+.064),(.052,.010,.022),'f3a9a4','ear_'+n,8,6,RY(s*14))
        m.t([(s*.070,hd.y+.05,hd.z+.13),(s*.125,hd.y+.04,hd.z+.185),(s*.130,hd.y+.02,hd.z+.245)],[.026,.020,.006],'ecd9a8','head',8)
        for i in(-1,0,1): c=V((s*.118,hd.y-.137,hd.z+.066)); m.t([c+V((i*.018,.004,0)),c+V((i*.028+s*.010,-.016,.020))],[.004,.0015],'2b1a14','head',3)
    m.b((0,hd.y+.0,hd.z+.150),(.062,.07,.036),'6e3f28','head',10,7); m.b((0,hd.y-.08,hd.z+.125),(.034,.05,.026),'6e3f28','head',8,6)
    m.b((0,.20,.545),(.125,.15,.075),'f3a9a4','body',14,8); [m.b((s*.055,.20+q*.06,.475),(.018,.018,.035),'eb8f8f','body',5,4) for s in(-1,1) for q in(-1,1)]
    m.t([(.165*cos(a),-.72+.15*sin(a),1.10+.05*sin(a)) for a in(tau*i/12 for i in range(13))],.020,'c9463a','neck',5); m.l([((0,-.88,.99),.030,.030,'neck'),((0,-.88,.96),.048,.048,'neck'),((0,-.88,.89),.062,.062,'neck'),((0,-.88,.875),.052,.052,'neck')],'ffc62e',12,2)
def cowclips(m,B,tail,idle,walk): return [('Idle',90,idle,1,2),('Walk',34,walk,1,1)]
COW=dict(L=.72,W=.32,H=.33,leg=.62,sink=.80,belly=1.06,head=(0,-.98,1.23),hr=(.150,.155,.155),neck=.150,fur=spots,hfur=lambda p:mixc('8a5236','fffaf0',1-smooth(abs(p.x),.025,.050)),col='fffaf0',lower=lambda p:mixc('fffaf0',spots(p),smooth(p.z,.36,.5)),lr=.074,stance=.60,paw=(.076,.092,.050),pawc='4a3830',tail=[(0,.72,1.08),(0,.80,.92),(0,.82,.74),(0,.82,.56),(0,.82,.42)],tr=[.030,.022,.018,.040,.012],tfur=lambda p:mixc('fffaf0','6e3f28',1-smooth(p.z,.60,.68)),ear=(.125,-.93,1.305),eart=(.28,-.93,1.28),extra=cowx,clips=cowclips,wag=2,wagA=14,chew=True,step=22,seg=18,sub=3)
# ---- hedgehog
def hedgehog():
    m=An(); B={'root':(None,(0,0,0),(0,0,.04)),'body':('root',(0,.03,.10),(0,.03,.16)),'head':('body',(0,-.09,.10),(0,-.09,.17))}; rnd=random.Random(4)
    m.b((0,.03,.115),(.112,.145,.100),'6b4a34','body',18,11); m.b((0,-.055,.085),(.082,.085,.070),'e8c79c','body',14,9)
    m.l([((0,-.085,.105),.062,.058,'head',Y),((0,-.135,.098),.048,.044,'head',Y),((0,-.180,.090),.026,.024,'head',Y),((0,-.205,.090),.012,.012,'head',Y)],'f0d3ab',14,2); m.b((0,-.212,.094),.0135,'241a18','head',8,6)
    for i in range(112): # soft quills, golden-angle spread over the back
        z=1-1.52*(i+.5)/112; a=i*2.39996; r_=math.sqrt(1-z*z); d=V((r_*cos(a),r_*sin(a),z))
        if d.y<-.62 or z<-.38: continue
        c=V((0,.03,.115))+V((d.x*.105,d.y*.138,d.z*.094)); n=(d+V((0,.45,.0))).normalized(); m.tube([c,c+n*.030,c+n*.062],[.0175,.013,.0012],3,{'body':1.},(0,0,.01,.01),1,C(['7d5638','5a3c28','a87a50'][i%3]),False)
    for s,n in SD:
        m.eye(B,'Hedgehog',(s*.034,-.136,.124),.0165,None,'e8c79c',(.9,.05)); B['ear_'+n]=('head',(s*.055,-.09,.145),(s*.07,-.09,.175)); m.b((s*.056,-.092,.152),(.018,.008,.018),'d9a57c','ear_'+n,8,6); m.b((s*.040,-.150,.098),(.012,.006,.010),'f2a08c','head',6,4)
        for fb,y in(('F',-.055),('B',.10)): B[f'leg_{fb}{n}']=('body',(s*.062,y,.06),(s*.062,y-.01,.01)); m.l([((s*.058,y,.070),.024,.024,f'leg_{fb}{n}'),((s*.062,y,.020),.018,.018,f'leg_{fb}{n}')],'d9b58c',8,2); m.b((s*.062,y-.012,.012),(.020,.028,.012),'d9a57c',f'leg_{fb}{n}',8,5)
    def idle(t): p={'body':(S_(t)*1.5,0,0),'head':(S_(t,4)*3,0,S_(t,1,.1)*16)}; return blink(p,t,(.4,))
    def walk(t):
        a=S_(t); p={'@body':(0,0,.006*abs(S_(t,1,.25))),'body':(0,a*4,a*5),'head':(S_(t,2)*3,0,-a*5)}
        for s,n,fb in LEG: p[f'leg_{fb}{n}']=(-S_(t,1,(0 if s>0 else .5)+(0 if fb=='F' else .5))*34,0,0)
        return lids(p,0.)
    deliver('Hedgehog',m,B,[('Idle',60,idle,1,2),('Walk',12,walk,1,1)],2600)
# ---------------------------------------------------------------- Coco the parrot
def coco():
    m=An(); g=lambda p:mixc('5fbf5a','ffd94a',smooth(-p.y,.045,.085)*(1-smooth(abs(p.x),.045,.075))*(1-smooth(p.z,.27,.31))); G='5fbf5a'
    B={'root':(None,(0,0,0),(0,0,.04)),'body':('root',(0,.02,.09),(0,.02,.20)),'head':('body',(0,-.01,.285),(0,-.01,.42)),'jaw':('head',(0,-.095,.325),(0,-.155,.305)),'crest':('head',(0,.0,.43),(0,.02,.50)),'tail':('body',(0,.10,.11),(0,.27,-.02))}
    m.l([((0,.03,.055),.050,.055,'body'),((0,.025,.085),.088,.092,'body'),((0,.015,.16),.108,.112,'body'),((0,.005,.23),.092,.094,'body'),((0,-.004,.285),.078,.078,{'body':.5,'head':.5}),((0,-.008,.33),.080,.080,'head')],g,16,3)
    m.b((0,-.012,.365),(.104,.102,.098),G,'head',16,11); m.b((0,-.078,.335),(.070,.040,.050),'fff3d6','head',10,7)
    m.l([((0,-.080,.362),.042,.038,'head',Y),((0,-.118,.358),.038,.036,'head',Y),((0,-.150,.336),.028,.030,'head',(0,.6,.8)),((0,-.162,.306),.014,.016,'head',(0,.9,.4)),((0,-.158,.286),.003,.003,'head',(0,1,.1))],'4a4458',12,3); m.l([((0,-.085,.322),.032,.016,'jaw',Y),((0,-.120,.312),.026,.013,'jaw',Y),((0,-.140,.306),.010,.006,'jaw',Y)],'3a3448',9,2); m.b((0,-.105,.328),(.020,.030,.008),'e5636b','jaw',7,5)
    for s,n in SD:
        m.eye(B,'Coco',(s*.054,-.082,.394),.033,None,'5fbf5a',(.75,.10),shine=False); e=V((s*.054,-.082,.394)); d=V((s*.60,-1,.10)).normalized(); m.b(e+d*.0185,(.0205,.016,.0215),'1b1210','head',10,7); m.b(e+d*.0325+V((s*-.006,0,.009)),.0068,'ffffff','head',7,5); m.b((s*.062,-.080,.348),(.018,.010,.013),'f49a8a','head',7,5)
        w='wing_'+n; B[w]=('body',(s*.092,.0,.235),(s*.115,.05,.08)); B['wtip_'+n]=(w,(s*.112,.04,.13),(s*.10,.12,.02))
        m.l([((s*.088,-.005,.262),.012,.024,w),((s*.112,.012,.215),.022,.066,w),((s*.120,.034,.150),.021,.070,w)],'4aa548',11,2,None,(True,False)); m.l([((s*.120,.034,.150),.021,.070,w),((s*.114,.066,.095),.017,.055,{w:.3,'wtip_'+n:.7}),((s*.102,.098,.045),.011,.034,'wtip_'+n),((s*.094,.122,.008),.004,.010,'wtip_'+n)],'3f8fd8',11,2,None,(False,True)); m.b((s*.128,.018,.195),(.012,.045,.024),'e2503f',w,8,5,RX(-12))
        B['leg_'+n]=('body',(s*.042,.01,.075),(s*.045,.005,.012)); m.t([(s*.042,.012,.09),(s*.045,.008,.018)],[.022,.012],'f5a02a','leg_'+n); [m.t([(s*.045,.006,.014),(s*.045+a*.022,y*.6,.012),(s*.045+a*.030,y,.007)],[.012,.010,.006],'f5a02a','leg_'+n,6) for a,y in((-.6,-.055),(.6,-.055),(0,.055))]
    for x,c,z in((-.030,'ffd23f',.485),(0,'e2503f',.515),(.030,'ffd23f',.485)): m.t([(x*.4,-.005,.440),(x*.9,.010,.475),(x*1.4,.045,z)],[.018,.020,.006],c,'crest')
    for x,c,L in((-.036,'3f8fd8',.27),(.036,'3f8fd8',.27),(0,'e2503f',.32)): m.t([(x*.5,.085,.115),(x,.17,.045),(x*1.5,L,-.035)],[.030,.030,.012],c,'tail')
    S=S_
    def base(t,fold_=0):
        b=S(t); return {'body':(b*1.5,0,0),'head':(b*2,S(t,2,.1)*5,S(t,1,.1)*20),'crest':(b*5,0,0),'tail':(b*4,0,0)}
    def idle(t): return blink(base(t),t,(.35,.78))
    def talk(t):
        h=.5+.5*S(t,4); p={'body':(4+S(t,2)*4,S(t,1)*4,0),'head':(-6+h*8,S(t,1,.2)*10,S(t,1)*8),'jaw':(6+h*32,0,0),'crest':(-24-h*10,0,0),'tail':(S(t,2)*8,0,0)}
        for s,n in SD: p['wing_'+n]=(0,0,-s*(10+8*h))
        return lids(p,0.)
    def flap(t):
        a=S(t); p={'@body':(0,0,.02*S(t,1,.3)),'body':(14,0,0),'head':(-12,0,0),'jaw':(24,0,0),'crest':(-30,0,0),'tail':(-14+a*8,0,0)}
        for s,n in SD: p['wing_'+n]=(-8,-s*(74+a*38),0); p['wtip_'+n]=(0,-s*S(t,1,-.14)*22,0); p['leg_'+n]=(28,0,0)
        return lids(p,0.)
    def dance(t):
        a=S(t); b=abs(S(t,1,.25)); p={'@body':(.018*a,0,-.012*b),'body':(0,a*13,0),'head':(b*8,-a*20,a*10),'jaw':(18*b,0,0),'crest':(-26,0,0),'tail':(0,a*14,0)}
        for s,n in SD: p['wing_'+n]=(0,-s*(16+16*b),0); p['leg_'+n]=(0,-a*13,0)
        return lids(p,0.)
    def eat(t):
        h=.5+.5*S(t,3); p={'body':(10+h*4,0,0),'head':(26-h*10,0,0),'jaw':(4+18*(.5+.5*S(t,6)),0,0),'crest':(6,0,0),'tail':(6,0,0)}; return lids(p,.55)
    deliver('Coco',m,B,[('Idle',90,idle,1,2),('Talk',40,talk,1,1),('Flap',12,flap,1,1),('Dance',26,dance,1,1),('Eat',30,eat,1,1)],6000)
ALL=dict(
 Coco=coco,
 Goose=lambda:bird('Goose',1.,.33,'fbf8f0','f4efe4',('fbf8f0',None,'e9e4da'),'f58a2a','f58a2a','6a4a2a','ded8ca',True,4600),
 Duck=lambda:bird('Duck',.52,.07,lambda p:mixc('b98a5c','e8cfa6',1-smooth(p.z,.13,.18)),'9a6c42',('a87a4c','a87a4c','8a5f38'),'f5a02a','f58a2a',None,'5f7fd0',False,4600,1.22),
 Duckling=lambda:bird('Duckling',.27,.02,'ffd94a','ffcf2e',('ffe05c','ffdd52','f5c22a'),'f58a2a','f58a2a',None,'f5bd1e',False,4600,1.75),
 Liza=lambda:quad('Liza',1.,LIZA,6000),Dog=lambda:quad('Dog',1.,DOG,6000),Cow=lambda:quad('Cow',1.,COW,6000),Hedgehog=hedgehog)
XX=0
for n,f in ALL.items():
    if WHO and n not in WHO.split(','): continue
    f()
    if not os.environ.get('EXPORT'): bpy.data.objects['ARM_'+n].location=(XX,0,0); XX+=dict(Cow=1.,Dog=.8,Goose=.55).get(n,.6)
