"""Level kits. Walls are 4 x 1.6 m modules, posts 1.6 x 1.6, features 4 x 4, gaps leave a 1.9 m hole that only Solomiia fits through."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/five-more-minutes/blender/kit.py').read())
def kit(n):
    global COL,rnd; COL=f'COL_Kit{n}'; wipe(COL); rnd=random.Random(n*7)
def mk(name,ao=.55,angle=45):
    def d(f): m=P(); f(m); m.done(f'K{COL[-1]}_{name}',COL,ao,angle); return f
    return d
def end(): export_kit(COL,f'{ROOT}/blender/export/level{COL[-1]}.glb')
def pbox(m,c,size,col,rot=None):
    """Five-sided box without bevels, for small repeated things."""
    c=V(c); r=rot or R0; x,y,z=(q/2 for q in size); v=lambda a,b,d:c+r@V((a*x,b*y,d*z))
    m.quadc([v(-1,-1,1),v(1,-1,1),v(1,1,1),v(-1,1,1)],col)
    for a,b in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))): m.quadc([v(*a,-1),v(*b,-1),v(*b,1),v(*a,1)],col)
def pcyl(m,c,r,h,col,n=7,top=None,r2=None):
    c=V(c); r2=r if r2 is None else r2; lo=[c+V((cos(tau*i/n)*r,sin(tau*i/n)*r,0)) for i in range(n)]; hi=[c+V((cos(tau*i/n)*r2,sin(tau*i/n)*r2,h)) for i in range(n)]
    for i in range(n): j=(i+1)%n; m.quadc([lo[i],lo[j],hi[j],hi[i]],col)
    for i in range(1,n-1): m.quadc([hi[0],hi[i],hi[i+1]],top or col)
def posy(m,c,r,col,s_,mid='ffd23f'):
    """Cheap flower stuck on a wall face (s_ = which side it looks at)."""
    c=V(c)
    for k in range(5): a=tau*k/5; m.ballc(c+V((cos(a)*r*.62,0,sin(a)*r*.62)),(r*.5,r*.24,r*.5),col,5,2)
    m.ballc(c+V((0,s_*r*.2,0)),(r*.36,r*.2,r*.36),mid,5,2)
def hedge(m,g,h=1.5,fl=(),w=4.06,d=1.5,x=0,seg=22):
    m.bush((x,0,h/2),(w,d,h),g,rnd,seg,8,.045)
    for i in range(6 if w>3 else 2): a=rnd.uniform(-.46,.46)*w; s_=rnd.choice((-1,1)); m.ballc((x+a,s_*d*.44,rnd.uniform(.45,h*.85)),(.26,.16,.2),C(g,rnd.uniform(.95,1.18)),6,4)
    for i in range(len(fl)): a=(-.42+.84*(i+.5)/len(fl))*w+rnd.uniform(-.1,.1); s_=(-1)**i; posy(m,(x+a,s_*d*.52,rnd.uniform(.5,h*.8)),.13,fl[i],s_)
def ballbush(m,g,h=1.55,r=.72,pot=None):
    m.bush((0,0,h/2),(1.56,1.56,h),g,rnd,14,7,.05,.55)
    if pot: m.ballc((0,0,h+.16),(.42,.42,.36),C(g,1.12),10,6)
def arch(m,ring,side,top,h=1.62):
    """Opening for Solomiia: two solid sides, a roof and a bright ring that says "small people this way"."""
    for s in(-1,1): side(m,s*1.475)
    top(m); pts=[(cos(a)*.98,0,sin(a)*1.02+.52) for a in[pi*i/12 for i in range(13)]]; pts=[(.98,0,.02)]+pts+[(-.98,0,.02)]
    for y in(-.78,.78): m.tubec([(x,y,z) for x,_,z in pts],.095,ring,7)
    for i in range(1,12,2): x,_,z=pts[i]; m.tubec([(x,-.72,z),(x,.72,z)],.05,'fff7e6',5)
def crate(m,c,s,col,rz=0): m.boxc(c,s,col,.03,RZ(rz))
# ================================================================ 1 PLAYGROUND
kit(1); G='4fae3f'
mk('wall_a')(lambda m:hedge(m,G,1.45,('ff6fb5','ffffff','ffd23f','ff6fb5')))
@mk('wall_b')
def _(m): # crayon fence round a flower box
    cs=('e8352b','ff8a1f','ffd23f','7ccf5a','4fb3e8','8a5be0'); m.boxc((0,0,.30),(3.96,1.2,.6),'8a5a30',.03); m.bush((0,0,.62),(3.8,1.1,.55),G,rnd,16,5,.06)
    for y in(-.68,.68):
        for i in range(7): x=-1.72+i*.573; c=cs[(i+(y>0)*2)%6]; h=1.15+.12*(i%2); pcyl(m,(x,y,0),.185,h,c,8); pcyl(m,(x,y,h),.18,.16,'ffe2b8',8,r2=.06); pcyl(m,(x,y,h+.16),.06,.08,c,6,r2=.01)
        m.boxc((0,y*.93,.62),(3.98,.08,.14),'fff7e6',.02)
@mk('wall_c')
def _(m): # climbing dome bars on rubber tyres
    cs=('e8352b','4fb3e8','ffd23f','7ccf5a')
    for i,x in enumerate((-1.8,-.9,0,.9,1.8)): m.tubec([(x,-.7,0),(x,-.66,.75),(x,-.35,1.38),(x,.35,1.38),(x,.66,.75),(x,.7,0)],.055,cs[i%4],6,1)
    for y,z in((-.68,.42),(-.62,.92),(-.35,1.38),(.35,1.38),(.62,.92),(.68,.42)): m.tubec([(-1.95,y,z),(1.95,y,z)],.045,'fff7e6',6)
    for i,x in enumerate((-1.35,-.45,.45,1.35)): m.tubec([(x+cos(tau*j/10)*.30,0,.36+sin(tau*j/10)*.30) for j in range(11)],.14,('33303a','e8352b')[i%2],7,caps=False)
mk('post_a')(lambda m:ballbush(m,'46a339',1.5))
@mk('post_b')
def _(m): m.cylc((0,0,0),.62,1.35,'ffd23f',6,b=.02); m.cylc((0,0,1.33),.60,.42,'ffe2b8',6,.18,.01); m.cylc((0,0,1.72),.18,.20,'e8352b',6,.03,.005); m.cylc((0,0,0),.68,.20,'ff9ec4',12)
@mk('post_c')
def _(m): crate(m,(0,0,.38),(1.4,1.4,.76),'4fb3e8',0); crate(m,(.02,0,1.02),(1.0,1.0,.52),'ffd23f',18); crate(m,(0,0,1.50),(.62,.62,.44),'e8352b',-12)
mk('gap')(lambda m:arch(m,'ffd23f',lambda m,x:m.bush((x,0,.74),(1.05,1.5,1.48),G,rnd,14,7,.04),lambda m:m.bush((0,0,1.72),(3.9,1.44,.42),C(G,1.),rnd,20,5,.04) if False else m.bush((0,0,1.74),(3.9,1.42,.40),G,rnd,20,5,.04)))
@mk('feature')
def _(m): # play tower with a slide
    for x in(-.8,.8):
        for y in(.1,1.6): m.cylc((x,y,0),.09,2.5,'2f8fd8',8)
    m.boxc((0,.85,1.25),(1.9,1.8,.14),'ffd23f',.03); m.boxc((0,.1,1.55),(.7,.06,.45),'7ccf5a',.02)
    for s in(-1,1): m.boxc((s*.86,.85,1.62),(.07,1.5,.55),'7ccf5a',.02); m.boxc((s*.52,.85,2.72),(1.25,2.05,.10),'e8352b',.03,RY(s*32))
    m.col=C('ff8a1f'); pts=[(-1.9,.16),(-1.45,.18),(-.7,.62),(.0,1.32)]; m.grid([[(V((x,y,z)),{}) for x in(-.42,0,.42)] for y,z in pts]); [m.tubec([(s*.44,y,z+.06) for y,z in pts],.07,'e8352b',7) for s in(-1,1)]
    m.boxc((-1.45,-.6,.18),(.9,1.9,.34),'d9a85a',.04); m.boxc((-1.45,-.6,.34),(.7,1.7,.06),'ffe9b8',.02); m.ballc((-1.4,-.5,.40),(.28,.28,.2),'f7dc9a',8,5); crate(m,(1.45,-.9,.32),(.62,.62,.62),'8a5be0',20); crate(m,(1.5,-1.55,.22),(.44,.44,.44),'ff6fb5',-10); m.tubec([(1.5+cos(tau*j/10)*.34,.9,.42+sin(tau*j/10)*.34) for j in range(11)],.13,'33303a',7,caps=False)
    m.tubec([(-1.7,1.5,0),(-1.7,1.5,1.0)],.05,'8a5a30',6); m.flower((-1.7,1.5,1.05),.2,'ffd23f','e8352b')
end()
# ================================================================ 2 BACKYARD
kit(2); G='7fae35'
mk('wall_a')(lambda m:hedge(m,G,1.45,('ffffff','ff8a4a','ffffff','ffd23f')))
@mk('wall_b')
def _(m): # two washing lines
    def cloth(x,y,w,h,c,st=None):
        rows=[]; o=m.colfn; m.colfn=(lambda p:C(st) if sin(p.z*26)>.2 else C(c)) if st else None; m.col=C(c)
        for k in(0,1):
            rows=[[(V((x+w*(-.5+j/4),y+.035*sin(j*1.6+i*.8+x*3)+(.05 if k else 0),1.32-h*i/4)),{}) for j in range(5)] for i in range(5)]; m.sheet(rows,flip=not k)
        m.colfn=o
    for y in(-.62,.62):
        m.tubec([(-2,y,1.36),(0,y,1.30),(2,y,1.36)],.018,'fff7e6',4)
    items=[(-1.45,.95,1.05,'ffffff',None),(-.45,.75,.70,'e8463c','fff3d6'),(.40,.70,.95,'4fb3e8',None),(1.35,.95,1.10,'ffd23f',None)]
    for i,(x,w,h,c,s_) in enumerate(items): cloth(x,-.62,w,h,c,s_); cloth(-x,.62,w,h,('ff9ec4','7ccf5a','ffffff','8a5be0')[i],s_)
    for sx in(-.30,.30): m.boxc((-.45+sx*1.55,-.61,1.16),(.22,.09,.24),'e8463c',.03,RY(sx*70))
    m.boxc((0,0,.22),(3.8,.95,.44),'8fbf45',.10); m.boxc((-.9,0,.50),(.8,.6,.34),'e2b07a',.08); m.ballc((-.9,0,.68),(.34,.24,.16),'ffffff',9,5); m.boxc((.9,.05,.48),(.7,.55,.30),'4fb3e8',.06); m.ballc((.9,.05,.64),(.28,.2,.14),'ff9ec4',9,5)
@mk('wall_c')
def _(m): # raised flower bed with sunflowers
    m.boxc((0,0,.28),(3.96,1.5,.56),'b8743a',.04); m.boxc((0,0,.55),(3.8,1.34,.08),'5a3820',.02)
    for z in(.18,.38): m.boxc((0,0,z),(4.0,1.54,.035),'8a5226',.01)
    for i in range(6): x=-1.6+i*.64; y=(-.32,.32)[i%2]; h=1.0+.12*(i%3); m.tubec([(x,y,.55),(x+.04,y,h)],.03,'5a9a35',5); posy(m,(x+.04,y*1.1,h+.05),.25,('ffd23f','ff7a3c','ff6fb5')[i%3],-1 if y<0 else 1,'6b3a1c'); m.ballc((x-.12,y,.75),(.16,.10,.05),'6fb03f',6,3)
    for i in range(7): m.ballc((-1.7+i*.56,(.45,-.45)[i%2],.62),(.2,.16,.13),'6fae3a',6,4)
mk('post_a')(lambda m:ballbush(m,'74a22f',1.5))
@mk('post_b')
def _(m): m.cylc((0,0,0),.72,.22,'b8b0a4',10); m.cylc((0,0,.2),.09,1.45,'ffffff',8); m.boxc((0,0,1.36),(.10,1.4,.09),'ffffff',.02); m.boxc((0,0,1.36),(1.4,.10,.09),'ffffff',.02); m.ballc((0,0,1.70),.12,'e8463c',8,6); m.boxc((.1,.1,.40),(.8,.8,.36),'e2b07a',.08)
@mk('post_c')
def _(m): m.cylc((0,0,0),.50,.72,'d9663a',12,.68); m.cylc((0,0,.70),.74,.16,'e87a4a',12); m.bush((0,0,1.08),(1.2,1.2,.62),G,rnd,10,5,.06,.7); [m.flower((cos(a)*.42,sin(a)*.42,1.32),.15,c,rot=RZ(0)) for a,c in((0,'ff6fb5'),(2.1,'ffffff'),(4.2,'ffd23f'))]
mk('gap')(lambda m:arch(m,'ff8a4a',lambda m,x:m.bush((x,0,.74),(1.05,1.5,1.48),G,rnd,14,7,.04),lambda m:m.bush((0,0,1.74),(3.9,1.42,.40),G,rnd,20,5,.04)))
@mk('feature')
def _(m): # garden shed
    m.boxc((0,.15,.95),(3.2,2.8,1.9),'5fb0c9',.04)
    for i in range(7): x=-1.5+i*.5; m.boxc((x,-1.27,.95),(.045,.05,1.86),'4a95ad',.01); m.boxc((x,1.57,.95),(.045,.05,1.86),'4a95ad',.01)
    for s in(-1,1): m.boxc((s*.92,.15,2.30),(2.15,3.3,.13),'d9553a',.03,RY(s*27)); m.boxc((s*1.63,-1.28,.95),(.14,.10,1.9),'fff7e6',.02)
    for y in(-1.24,1.54): m.quadc([(-1.6,y,1.88),(1.6,y,1.88),(0,y,2.70)] if y<0 else [(1.6,y,1.88),(-1.6,y,1.88),(0,y,2.70)],'5fb0c9')
    m.boxc((-.35,-1.30,.80),(1.0,.08,1.55),'fff7e6',.03); m.ballc((-.02,-1.37,.80),.05,'ffc62b',6,4); m.boxc((.95,-1.30,1.15),(.62,.08,.55),'fff7e6',.02); m.boxc((.95,-1.34,1.15),(.46,.04,.40),'bfe8ff',.01)
    m.cylc((1.55,-1.6,0),.26,.40,'d9663a',10,.32); m.ballc((1.55,-1.6,.55),(.34,.34,.26),'6fae3a',8,5); m.boxc((-1.5,-1.62,.24),(.7,.5,.46),'b8743a',.04)
    for s in(-1,1): m.bush((s*1.78,.3,.35),(.42,2.6,.7),G,rnd,10,5,.07)
end()
# ================================================================ 3 HOME
kit(3); W='c98a55'
def books(m,y,sgn,z0,x0,x1,h):
    x=x0; cs=('e8463c','4fb3e8','ffd23f','7ccf5a','8a5be0','ff9ec4','fff3d6')
    while x<x1-.12: w=rnd.uniform(.15,.30); q=h*rnd.uniform(.68,.95); pbox(m,(x+w/2,y,z0+q/2),(w*.92,.36+rnd.uniform(-.04,.04),q),rnd.choice(cs)); x+=w
@mk('wall_a')
def _(m): # low double-sided bookshelf
    m.boxc((0,0,.76),(3.92,.16,1.52),C(W,.8),.02)
    for z in(.05,.76,1.50): m.boxc((0,0,z),(3.98,1.44,.09),W,.02)
    for x in(-1.95,0,1.95): m.boxc((x,0,.76),(.09,1.44,1.5),W,.02)
    for y in(-.45,.45):
        books(m,y,1,.10,-1.86,-.5,.56); books(m,y,1,.10,.1,1.2,.56); books(m,y,1,.81,-1.2,-.1,.56); books(m,y,1,.81,.55,1.85,.56)
        m.ballc((-1.52,y,1.0),.19,'ff9ec4',8,6); m.boxc((1.5,y,.28),(.36,.34,.34),'4fb3e8',.03); m.ballc((.3,y,.98),.16,'ffd23f',8,6)
    m.ballc((-1.2,0,1.66),(.24,.24,.16),'7ccf5a',8,5); m.boxc((.8,0,1.62),(.8,.55,.12),'e8463c',.02); m.boxc((.85,0,1.73),(.65,.48,.10),'fff3d6',.02)
@mk('wall_b')
def _(m): # back-to-back sofas
    c='4f9fb8'; m.boxc((0,0,.62),(3.96,.36,1.24),c,.12); m.boxc((0,0,.20),(3.96,1.56,.32),C(c,.85),.06)
    for y in(-.48,.48):
        for x in(-1.1,0,1.1): m.boxc((x,y,.45),(1.06,.62,.26),C(c,1.15),.09)
    for x in(-1.82,1.82): m.boxc((x,0,.48),(.32,1.58,.88),C(c,.95),.13)
    for x,y,k in((-1.3,-.45,'ffd23f'),(.9,-.45,'ff7a9c'),(1.3,.45,'ffd23f'),(-.8,.45,'fff3d6')): m.boxc((x,y,.80),(.50,.18,.46),k,.08,RX(-18 if y<0 else 18)@RY(8))
@mk('wall_c')
def _(m): # pillow fort wall with a blanket over it
    cs=('ff9ec4','8fd6f5','ffd23f','b99af0','fff3d6','9fdc8a')
    for i in range(4): m.boxc((-1.5+i*1.0,0,.33),(.98,1.45,.62),cs[i%6],.18,RZ((-1)**i*3))
    for i in range(3): m.boxc((-1.0+i*1.0,0,.86),(.96,1.25,.50),cs[(i+3)%6],.17,RZ((-1)**i*5))
    m.colfn=lambda p:C('ff7a9c') if (int((p.x+9)*2.2)+int((p.y+9)*2.6))%2 else C('fff7e6'); rows=[]
    for i in range(9): y=-.84+1.68*i/8; rows.append([(V((x*1.86,y,.42+.92*(1-abs(y/.84)**3.2)+.05*sin(x*7+y*4))),{}) for x in[-1+j/7 for j in range(15)]])
    m.grid(rows); m.colfn=None
@mk('post_a')
def _(m): m.boxc((0,0,.78),(1.5,1.5,1.56),C(W,.92),.05); m.boxc((0,0,1.60),(1.58,1.58,.10),W,.03); m.cylc((0,0,1.64),.22,.26,'fff3d6',10,.28); [m.ballc((cos(a)*.22,sin(a)*.22,2.05),(.12,.12,.26),'5fae4a',6,5,RZ(math.degrees(a))@RY(35)) for a in[tau*i/6 for i in range(6)]]; [m.boxc((s*.0,s*.76,.78),(1.1,.03,.55),C(W,1.15),.01) for s in(-1,1)]; [m.boxc((s*.76,0,.78),(.03,1.1,.55),C(W,1.15),.01) for s in(-1,1)]
@mk('post_b')
def _(m): m.cylc((0,0,.0),.70,.55,'fff3d6',12); m.cylc((0,0,.53),.76,.08,W,14); m.cylc((0,0,.6),.18,.08,'ffc62b',10); m.cylc((0,0,.66),.05,.55,'ffc62b',6); m.cylc((0,0,1.10),.44,.48,'ffb8c8',14,.28)
@mk('post_c')
def _(m): [m.boxc((0,0,.24+i*.42),(1.42-.14*i,1.42-.14*i,.42),('b99af0','ffd23f','8fd6f5','ff9ec4')[i],.16,RZ(i*17)) for i in range(4)]
@mk('gap')
def _(m): # under the table
    m.boxc((0,0,1.60),(3.96,1.56,.12),W,.04)
    for x in(-1.84,1.84):
        for y in(-.62,.62): m.boxc((x,y,.77),(.20,.20,1.54),C(W,.85),.03)
    for s in(-1,1): m.boxc((s*1.42,0,.5),(.78,1.3,.98),'8fd6f5',.10); m.boxc((s*1.42,0,1.18),(.66,1.1,.36),'ffd23f',.12)
    m.colfn=lambda p:C('ff7a9c') if (int((p.x+9)*3)+int((p.y+9)*3))%2 else C('fff7e6'); m.box((0,0,1.68),(3.2,1.66,.04),.01); m.colfn=None
    for y in(-.84,.84): m.col=C('ff7a9c'); [m.quadc([(x-.2,y,1.69),(x+.2,y,1.69),(x,y,1.40)] if y<0 else [(x+.2,y,1.69),(x-.2,y,1.69),(x,y,1.40)],'ff7a9c' if i%2 else 'fff7e6') for i,x in enumerate([-1.4+k*.4 for k in range(8)])]
    m.cylc((.3,0,1.70),.22,.14,'ffffff',12,.30); [m.ballc((.3+cos(a)*.12,sin(a)*.12,1.88),.10,c,7,5) for a,c in((0,'e8463c'),(2.1,'7ccf5a'),(4.2,'ff8a1f'))]
@mk('feature')
def _(m): # big bed with a canopy of cushions
    m.boxc((0,0,.35),(3.5,3.7,.5),W,.08); m.boxc((0,-.05,.72),(3.3,3.5,.42),'fff7e6',.15); m.boxc((0,1.78,1.05),(3.6,.20,1.9),C(W,.9),.09)
    m.colfn=lambda p:C('8a5be0') if sin(p.x*7)*sin(p.y*7)<.35 else C('ffd23f'); m.box((0,-.62,.86),(3.46,2.5,.30),.13); m.colfn=None; [m.boxc((s*.8,1.15,1.05),(1.25,.72,.34),'ffffff',.15,RX(14)) for s in(-1,1)]
    b='c98a4b'; m.ballc((0,.62,1.25),(.32,.28,.34),b,10,7); m.ballc((0,.52,1.72),.27,b,10,7); [m.ballc((s*.22,.55,1.95),.10,b,6,5) for s in(-1,1)]; m.ballc((0,.27,1.66),(.12,.09,.09),'f0cf9a',8,5); [m.ballc((s*.10,.28,1.80),.032,'231510',6,4) for s in(-1,1)]
end()
# ================================================================ 4 SUPERMARKET
kit(4); SH='e9eef2'; PC=('e8463c','4fb3e8','ffd23f','7ccf5a','ff8a1f','8a5be0','ff9ec4')
@mk('wall_a')
def _(m): # product shelf
    m.boxc((0,0,.78),(3.94,.10,1.56),'cfd8e0',.02)
    for z in(.10,.62,1.12): m.boxc((0,0,z),(3.98,1.48,.07),SH,.02); [m.boxc((0,s*.75,z),(3.98,.03,.10),'2fa884',.01) for s in(-1,1)]
    for x in(-1.96,1.96): m.boxc((x,0,.80),(.07,1.48,1.6),SH,.02)
    for y in(-.42,.42):
        for zi,z in enumerate((.14,.66,1.16)):
            for i in range(6):
                x=-1.62+i*.65; c=PC[(i//2+zi*2+(y>0)*3)%7]
                if (zi+i//2)%3==0: pcyl(m,(x,y,z),.19,.36,c,7,'dfe8ee'); pcyl(m,(x,y,z+.11),.198,.13,'fff7e6',7)
                elif (zi+i//2)%3==1: pbox(m,(x,y,z+.19),(.46,.40,.38),c); pbox(m,(x,y*1.03,z+.19),(.26,.41,.16),'fff7e6')
                else: pcyl(m,(x,y,z),.16,.24,c,7); pcyl(m,(x,y,z+.24),.16,.08,c,7,r2=.06); pcyl(m,(x,y,z+.32),.06,.08,'fff7e6',5)
@mk('wall_b')
def _(m): # chest freezers
    m.boxc((0,0,.42),(3.96,1.54,.84),'ffffff',.06); m.boxc((0,0,.60),(3.99,1.57,.13),'4fb3e8',.02); m.boxc((0,0,.86),(3.7,1.3,.05),'bfeaff',.01)
    for i in range(12): m.boxc((-1.62+(i%6)*.65,(-.32,.32)[i//6],.90),(.42,.34,.16),PC[(i*3)%7],.04,RZ(i*23))
    m.boxc((0,0,1.02),(.10,1.5,.10),'dfe8ee',.02); [m.boxc((x,0,1.02),(.08,1.5,.10),'dfe8ee',.02) for x in(-1.94,1.94)]; [m.boxc((0,y,1.02),(3.96,.08,.10),'dfe8ee',.02) for y in(-.73,.73)]
def cans(m,x,cs,n=3):
    z=0
    for k in range(n):
        q=n-k
        for i in range(q):
            for j in range(q if k==0 else q): m.cylc((x+(i-(q-1)/2)*.46,(j-(q-1)/2)*.46,z),.215,.40,cs[k%len(cs)],7,b=.02)
        z+=.40
@mk('wall_c')
def _(m):
    for i,x in enumerate((-1.32,0,1.32)):
        for k in range(4):
            q=(3,3,2,1)[k]
            for a in range(q):
                for b in range(q):
                    if 0<a<q-1 and 0<b<q-1 and k<1: continue
                    if k in(0,1) and (a+b)%2 and 0: continue
                    pcyl(m,(x+(a-(q-1)/2)*.42,(b-(q-1)/2)*.48,k*.36),.205,.35,PC[(i*2+k)%7],7,'eef3f6')
@mk('post_a')
def _(m): m.boxc((0,0,.80),(1.52,1.52,1.6),SH,.05); m.boxc((0,0,1.66),(1.58,1.58,.16),'2fa884',.04); [m.boxc((0,s*.77,.86),(1.1,.03,1.0),'ffd23f',.02) for s in(-1,1)]; [m.boxc((s*.77,0,.86),(.03,1.1,1.0),'ff8a1f',.02) for s in(-1,1)]; [m.boxc((0,s*.79,.86),(.7,.02,.26),'fff7e6',.01) for s in(-1,1)]; [m.boxc((s*.79,0,.86),(.02,.7,.26),'fff7e6',.01) for s in(-1,1)]
@mk('post_b')
def _(m): m.boxc((0,0,.42),(1.56,1.56,.84),'ffffff',.06); m.boxc((0,0,.60),(1.59,1.59,.13),'4fb3e8',.02); m.ballc((0,0,1.02),(.36,.36,.36),'ff9ec4',10,7); m.ballc((0,0,1.36),(.28,.28,.28),'fff3d6',10,7); m.ballc((0,0,1.66),.09,'e8463c',6,5)
@mk('post_c')
def _(m):
    for k in range(4):
        q=(3,3,2,1)[k]; [pcyl(m,((a-(q-1)/2)*.48,(b-(q-1)/2)*.48,k*.38),.225,.37,('e8463c','fff3d6','e8463c','ffd23f')[k],8,'eef3f6') for a in range(q) for b in range(q)]
@mk('gap')
def _(m): # fruit stand you can crawl under
    m.boxc((0,0,1.62),(3.98,1.56,.12),'c98a4b',.03)
    for s in(-1,1): m.boxc((s*1.46,0,.78),(.98,1.5,1.56),'e0a868',.05); [m.boxc((s*1.46,0,z),(1.0,1.53,.05),'b8743a',.01) for z in(.4,.8,1.2)]
    for i in range(18): m.ballc((-1.7+(i%9)*.42,(-.35,.35)[i//9],1.80),(.20,.20,.18),('e8463c','ff8a1f','7ccf5a')[(i%9)//3],7,5)
    for y in(-.80,.80): [m.quadc([(x-.16,y,1.68),(x+.16,y,1.68),(x+.16,y,1.42),(x-.16,y,1.42)] if y<0 else [(x+.16,y,1.68),(x-.16,y,1.68),(x-.16,y,1.42),(x+.16,y,1.42)],'2fa884' if i%2 else 'fff7e6') for i,x in enumerate([-.80+k*.32 for k in range(6)])]
@mk('feature')
def _(m): # vegetable island
    m.boxc((0,0,.36),(3.7,3.7,.72),'c98a4b',.08); m.boxc((0,0,.74),(3.8,3.8,.10),'2fa884',.03); m.boxc((0,0,1.0),(2.3,2.3,.5),'e0a868',.05); m.boxc((0,0,1.27),(2.4,2.4,.07),'2fa884',.02)
    for i in range(20):
        a=tau*i/20; k=i//5; x,y=(1.52*clamp(1.35*cos(a),-1,1),1.52*clamp(1.35*sin(a),-1,1)); m.ballc((x,y,.90),((.24,.24,.22),(.20,.20,.20),(.30,.18,.16),(.22,.22,.18))[k],('7ccf5a','e8463c','ff8a1f','8a5be0')[k],6,4)
    for i in range(9): x,y=((i%3)-1)*.72,((i//3)-1)*.72; m.cylc((x,y,1.30),.10,.22,'9ccc6a',6); m.ballc((x,y,1.64),(.34,.34,.26),C('3f8f3a',1+.1*(i%3)),7,4,None,lambda d:1+.10*sin(d.x*9)*sin(d.y*9+d.z*7))
    m.boxc((0,0,2.15),(1.2,.08,.5),'ffd23f',.03); m.boxc((0,0,1.9),(.08,.06,.5),'b8743a',.01); m.ballc((0,-.05,2.18),(.13,.03,.12),'3f8f3a',7,5); m.boxc((0,-.05,2.04),(.06,.03,.14),'9ccc6a',.01)
end()
# ================================================================ 5 GRANDMA'S GARDEN
kit(5); G='3f8f56'
mk('wall_a')(lambda m:hedge(m,G,1.75,('ffb8d8','fff3d6','c9a0ff','ffb8d8','fff3d6')))
@mk('wall_b')
def _(m): # old stone wall with ivy
    m.boxc((0,0,.55),(3.94,1.30,1.1),'8f8a9a',.06)
    for r_ in range(2):
        for i in range(4):
            x=-1.5+i*.98+(.2 if r_%2 else -.05)
            [m.boxc((x,s*.64,.29+r_*.54),(.88,.18,.48),C(('b9b2c4','a59fb2','c7c0cf')[(i+r_)%3]),.05) for s in(-1,1)]
    m.boxc((0,0,1.16),(4.0,1.52,.14),'cfc8d6',.05)
    for i in range(11): s=(-1)**i; m.ballc((-1.8+i*.36,s*.72,1.12-.10*(i%4)),(.22,.11,.20),C(G,1.+.12*(i%3)),6,4)
    posy(m,(-.9,-.80,.95),.15,'c9a0ff',-1); posy(m,(1.1,.80,.9),.15,'ffb8d8',1)
@mk('wall_c')
def _(m): # cold frames
    m.boxc((0,0,.30),(3.96,1.5,.60),'fff7e6',.03); m.boxc((0,0,.60),(3.8,1.36,.06),'5a3820',.01)
    for i in range(8): x=-1.62+(i%4)*1.08; y=(-.34,.34)[i//4]; m.ballc((x,y,.76),(.26,.24,.18),('7ccf5a','5fae4a')[i%2],7,4); m.ballc((x+.1,y,.90),.11,('e8463c','ff8a1f','8a5be0','ffd23f')[i%4],6,4)
    for x in(-1.94,-.65,.65,1.94): m.boxc((x,0,1.36),(.07,.07,.07),'fff7e6',.01); [m.boxc((x,s*.37,1.02),(.07,.07,1.02),'fff7e6',.01,RX(s*46)) for s in(-1,1)]
    for z,y in((1.37,0),(.66,-.72),(.66,.72)): m.boxc((0,y,z),(3.96,.07,.07),'fff7e6',.01)
def gnome(m,c,h,s=1.):
    c=V(c); m.cylc(c,.17*s,.32*s,'4f7fd0',9,.13*s); m.ballc(c+V((0,0,.40*s)),(.13*s,.12*s,.12*s),'f3b98c',9,6); m.cylc(c+V((0,0,.44*s)),.15*s,.42*s,h,9,.012,.01); m.ballc(c+V((0,-.07*s,.31*s)),(.12*s,.08*s,.14*s),'ffffff',8,5); m.ballc(c+V((0,-.13*s,.40*s)),.035*s,'ff8f7a',6,4)
    for q in(-1,1): m.ballc(c+V((q*.05*s,-.105*s,.445*s)),.016*s,'231510',5,3); m.ballc(c+V((q*.08*s,-.09*s,.03*s)),(.06*s,.09*s,.04*s),'5a3318',6,4); m.ballc(c+V((q*.17*s,-.03*s,.22*s)),.05*s,'4f7fd0',6,4)
@mk('post_a')
def _(m): m.cylc((0,0,0),.60,.34,'d9663a',12,.72); m.bush((0,0,.82),(1.35,1.35,1.05),G,rnd,12,6,.05,.8); m.ballc((0,0,1.62),(.46,.46,.42),C(G,1.1),10,6); m.ballc((0,0,2.12),(.26,.26,.24),C(G,1.2),8,5)
@mk('post_b')
def _(m): m.boxc((0,0,.55),(1.5,1.5,1.1),'a59fb2',.07); m.boxc((0,0,1.16),(1.6,1.6,.14),'cfc8d6',.05); gnome(m,(0,0,1.22),'e8352b',1.15)
@mk('post_c')
def _(m): m.cylc((0,0,0),.72,.30,'cfc8d6',12); gnome(m,(-.28,-.25,.28),'7ccf5a',1.3); gnome(m,(.32,.20,.28),'8a5be0',1.6); m.ballc((.30,-.42,.36),(.16,.16,.08),'e8463c',8,4); m.cylc((.30,-.42,.26),.05,.12,'fff7e6',6)
mk('gap')(lambda m:arch(m,'ff9ec4',lambda m,x:m.bush((x,0,.86),(1.05,1.5,1.72),G,rnd,14,7,.04),lambda m:(m.bush((0,0,1.80),(3.9,1.42,.44),G,rnd,20,5,.04),[posy(m,(-1.5+i*.6,(-1)**i*.74,1.78),.15,('ff6fb5','fff3d6')[i%2],1 if i%2==0 else -1) for i in range(6)])))
@mk('feature')
def _(m): # greenhouse
    m.boxc((0,0,.30),(3.5,3.5,.60),'b86a4a',.05); gl='c4eef0'; m.boxc((0,0,1.15),(3.3,3.3,1.15),gl,.03); [m.boxc((s*.86,0,2.12),(2.02,3.5,.07),gl,.02,RY(s*30)) for s in(-1,1)]
    for y in(-1.66,1.66): m.quadc([(-1.65,y,1.72),(1.65,y,1.72),(0,y,2.62)] if y<0 else [(1.65,y,1.72),(-1.65,y,1.72),(0,y,2.62)],gl)
    w='ffffff'
    for x in(-1.7,-.57,.57,1.7):
        for y in(-1.7,1.7): m.boxc((x,y,1.18),(.10,.10,1.22),w,.02); m.boxc((y,x,1.18),(.10,.10,1.22),w,.02)
    for y in(-1.75,-.6,.6,1.75): [m.boxc((s*.86,y,2.16),(2.08,.09,.09),w,.02,RY(s*30)) for s in(-1,1)]
    m.boxc((0,0,2.66),(.14,3.6,.12),w,.03); [m.boxc((0,y,1.76),(3.5,.10,.10),w,.02) for y in(-1.7,1.7)]; [m.boxc((x,0,1.76),(.10,3.5,.10),w,.02) for x in(-1.7,1.7)]
    for i in range(4): M=RZ(i*90); [m.ballc(M@V((x,-1.68,.92)),(.36,.36,.30),C('5fae4a',1+.1*(i%2)),6,3) for x in(-1.1,0,1.1)]; [m.ballc(M@V((x,-1.98,1.02)),.09,'e8463c',5,3) for x in(-1.0,1.05)]
end()

kit(6); BL='4f8fe0'; YE='ffcf4a'
@mk('wall_a')
def _(m): # two rows of lockers, back to back
    m.boxc((0,0,.06),(3.98,1.30,.12),'8a93a8',.02); m.boxc((0,0,1.58),(4.0,1.42,.08),'f4f1ea',.03); cs=('4f8fe0','ffcf4a','58b7a0','ff8f6b')
    for i in range(5):
        x=-1.6+i*.8; m.boxc((x,0,.83),(.78,1.30,1.42),cs[(i+rnd.randrange(2))%4],.02)
        for s in(-1,1):
            for z in(1.32,1.25,1.18): pbox(m,(x,s*.655,z),(.42,.012,.028),'33415e')
            pbox(m,(x+.26,s*.67,.86),(.05,.05,.16),'eef2f7')
    m.boxc((-1.1,.1,1.72),(.5,.36,.20),'e8463c',.03); m.boxc((-1.08,.1,1.87),(.44,.32,.10),'4fb3e8',.02); m.ballc((1.2,-.1,1.78),(.17,.17,.17),'ff8a1f',10,7)
@mk('wall_b')
def _(m): # classroom wall: windows on top, children's drawings below
    m.boxc((0,0,.44),(4.0,.62,.88),'fff3d6',.03); m.boxc((0,0,.92),(4.04,.74,.09),'c98a55',.02); m.boxc((0,0,1.60),(4.04,.66,.12),'c98a55',.02); m.boxc((0,0,.07),(4.02,.68,.14),'c98a55',.02)
    for x in(-1.94,0,1.94): pbox(m,(x,0,1.26),(.10,.50,.62),'c98a55')
    cs=('e8463c','4fb3e8','ffd23f','7ccf5a','8a5be0','ff9ec4')
    for s in(-1,1):
        for i in range(4):
            x=-1.45+i*.96; c=rnd.choice(cs); d=rnd.choice(cs); pbox(m,(x,s*.318,.52),(.52,.014,.42),'ffffff',RY(rnd.uniform(-7,7))); pbox(m,(x-.08,s*.328,.56),(.17,.012,.17),c,RY(45)); pbox(m,(x+.10,s*.328,.44),(.18,.012,.09),d)
    [m.ballc((x,0,1.12),(.16,.15,.17),'5fae4a',6,4) for x in(-1.3,1.3)]
@mk('wall_c')
def _(m): # coat hooks over a shoe bench, on both sides
    m.boxc((0,0,.80),(3.94,.16,1.60),'e9d3ae',.03); m.boxc((0,0,1.58),(4.0,.30,.10),'58b7a0',.03); cs=('e8463c','4fb3e8','ffd23f','8a5be0','ff9ec4','7ccf5a')
    for s in(-1,1):
        m.boxc((0,s*.42,.40),(3.9,.54,.08),'c98a55',.02); [pbox(m,(x,s*.42,.18),(.08,.48,.36),'b87a48') for x in(-1.9,0,1.9)]
        for i in range(5):
            x=-1.55+i*.78; c=cs[(i*2+(s>0))%6]; pbox(m,(x,s*.12,1.38),(.05,.09,.05),'fff7e6')
            if i%2==0: m.loft([((x,s*.17,.72),V((.20,0,0)),V((0,.07,0)),{}),((x,s*.17,1.05),V((.17,0,0)),V((0,.07,0)),{}),((x,s*.15,1.34),V((.07,0,0)),V((0,.05,0)),{})],8,1) if not setattr(m,'col',C(c)) else 0
            else: m.boxc((x,s*.22,1.02),(.36,.20,.44),c,.07); pbox(m,(x,s*.33,.94),(.26,.05,.20),C(c,.8))
            [pbox(m,(x+q,s*.42,.49),(.12,.28,.10),C(cs[(i+3)%6],.95)) for q in(-.09,.09)] if i%2 else 0
@mk('post_a')
def _(m): m.boxc((0,0,.80),(1.5,1.5,1.60),'58b7a0',.04); m.boxc((0,0,1.64),(1.58,1.58,.10),'f4f1ea',.03); m.cylc((0,0,1.69),.16,.10,'8a5530',10); m.ballc((0,0,2.06),(.30,.30,.30),'4fa8e8',14,9); [m.ballc((cos(a)*.17,sin(a)*.17,2.06+z),(.16,.16,.13),'7ccf5a',7,5) for a,z in((.3,.10),(2.4,-.05),(4.3,.12))]
@mk('post_b')
def _(m): [m.boxc((0,0,.29+i*.52),(1.30-.10*i,1.30-.10*i,.52),('e8463c','4fb3e8','ffd23f')[i],.06,RZ((0,12,-9)[i])) for i in range(3)]; m.boxc((0,0,1.70),(.8,.8,.16),'fff3d6',.04); m.ballc((0,0,1.92),(.15,.15,.16),'e8352b',10,7); m.tubec([(0,0,2.05),(.02,0,2.13)],.016,'5a3318',5)
@mk('post_c')
def _(m): [m.boxc((rnd.uniform(-.06,.06),rnd.uniform(-.06,.06),.17+i*.30),(1.36-.05*i,1.06-.03*i,.28),('4fb3e8','ffd23f','e8463c','7ccf5a','8a5be0')[i],.05,RZ(rnd.uniform(-16,16))) for i in range(5)]; m.ballc((0,0,1.72),(.17,.17,.16),'ffcf4a',10,6)
@mk('gap')
def _(m): # little classroom door with a rainbow arch: children only
    for s in(-1,1): m.boxc((s*1.47,0,.80),(1.06,.62,1.60),'fff3d6',.04); m.boxc((s*1.47,0,.07),(1.08,.68,.14),'c98a55',.02)
    for i,c in enumerate(('e8463c','ffb52b','58b947','4f8fe0')): r=1.16-i*.075; m.tubec([(cos(pi*k/10)*r,0,.62+sin(pi*k/10)*r*.86) for k in range(11)],.060,c,5,1); [m.tubec([(s*r,0,0),(s*r,0,.62)],.060,c,5) for s in(-1,1)]
    m.boxc((0,0,1.84),(1.0,.16,.34),'ffffff',.05); [m.ballc((x,s*.09,1.84),(.10,.02,.10),c,8,5) for s in(-1,1) for x,c in((-.3,'e8463c'),(0,'ffcf4a'),(.3,'4f8fe0'))]
    m.boxc((1.22,-.62,.52),(.08,.78,1.02),'4f8fe0',.03,RZ(-14)); m.ballc((1.17,-.92,.52),.05,'ffd23f',7,5)
@mk('feature')
def _(m): # an island of school desks with a globe
    W='d9a066'
    for sx in(-1,1):
        for sy in(-1,1):
            x,y=sx*.92,sy*.86; m.boxc((x,y,.74),(1.5,1.1,.09),W,.03); m.boxc((x,y,.60),(1.36,.96,.16),C(W,.85),.02); [pbox(m,(x+a*.62,y+b*.42,.30),(.09,.09,.60),'4f8fe0') for a in(-1,1) for b in(-1,1)]
            m.boxc((x,y+sy*.86,.42),(.62,.56,.08),('e8463c','ffcf4a')[sx>0],.03); m.boxc((x,y+sy*1.13,.74),(.62,.07,.44),('e8463c','ffcf4a')[sx>0],.03); [pbox(m,(x+a*.25,y+sy*.86+b*.2,.2),(.06,.06,.4),'8a93a8') for a in(-1,1) for b in(-1,1)]
            pbox(m,(x-.25,y,.80),(.42,.32,.03),'ffffff',RZ(rnd.uniform(-20,20))); pbox(m,(x+.35,y+.05,.83),(.34,.26,.09),rnd.choice(('7ccf5a','8a5be0','ff9ec4')),RZ(rnd.uniform(-20,20))); m.tubec([(x-.05,y-.32,.80),(x+.30,y-.28,.80)],.018,'ff8a1f',5)
    m.cylc((0,0,.78),.18,.08,'8a5530',10); m.tubec([(0,0,.84),(0,0,1.0)],.03,'ffc62b',6); m.ballc((0,0,1.26),(.30,.30,.30),'4fa8e8',14,9); [m.ballc((cos(a)*.17,sin(a)*.17,1.26+z),(.16,.16,.13),'7ccf5a',7,5) for a,z in((.3,.10),(2.4,-.05),(4.3,.12))]
@mk('stage',0)
def _(m): # three cells wide; the audience sits towards -y
    m.boxc((0,0,.15),(15.0,4.0,.30),'b9743f',.03); [pbox(m,(-7.0+i*1.0,0,.302),(.03,3.96,.006),'8f5529') for i in range(15)]; m.boxc((0,-2.0,.17),(15.04,.07,.30),'e8463c',.02); m.boxc((0,-2.3,.08),(3.2,.6,.16),'c98a55',.02)
    m.boxc((0,1.80,1.30),(13.0,.06,2.0),'a9ddf7',.01) # painted scenery
    for x,w,hh,c in((-4.6,4.4,.75,'8fd06a'),(0,5.6,.60,'7cc257'),(4.6,4.6,.85,'8fd06a')): m.ballc((x,1.76,.34),(w/2,.05,hh),c,16,8)
    m.ballc((4.4,1.74,1.85),(.42,.04,.42),'ffd23f',14,8); [pbox(m,(4.4+cos(a)*.58,1.74,1.85+sin(a)*.58),(.20,.03,.07),'ffb52b',RY(-math.degrees(a))) for a in(k*tau/10 for k in range(10))]
    for x,z in((-4.2,1.95),(-1.2,2.05),(1.7,1.85)): [m.ballc((x+q*.30,1.74,z+(.08 if q==0 else 0)),(.28,.04,.18),'ffffff',9,5) for q in(-1,0,1)]
    for x,k in((-5.3,1.),(-3.1,.8),(3.0,.9),(5.7,1.05)): m.boxc((x,1.35,.30+.35*k),(.18,.08,.70*k),'a86a3c',.02); m.ballc((x,1.35,.30+1.0*k),(.48*k,.07,.52*k),'4fa84a',12,7); [m.ballc((x+q*.22*k,1.27,.30+(1.0+w_)*k),.055,'e8463c',6,4) for q,w_ in((-1,.05),(.6,.22),(.3,-.2))]
    for s in(-1,1): # curtains
        rows=[]; m.col=C('d8322f')
        for z,k in((.30,1.),(1.2,.72),(1.5,.62),(2.75,1.05)): rows.append([(V((s*(7.35-1.75*k*j/16),-1.55+.10*sin(j*1.7),z)),{}) for j in range(17)])
        m.sheet(rows,s<0); m.sheet([[(p+V((0,.02,0)),w) for p,w in r] for r in rows],s>0); m.boxc((s*6.85,-1.55,1.36),(1.05,.26,.10),'ffcf4a',.03); m.cylc((s*7.4,-1.55,.30),.07,2.55,'c98a55',8)
    m.boxc((0,-1.55,2.86),(15.0,.16,.14),'c98a55',.02); cs=('ffcf4a','4fb3e8','7ccf5a','ff9ec4','ff8a1f')
    for k in range(20): x=-6.65+k*.7; m.quadc([(x-.26,-1.64,2.80),(x,-1.64,2.36),(x+.26,-1.64,2.80)],cs[k%5]); m.quadc([(x+.26,-1.62,2.80),(x,-1.62,2.36),(x-.26,-1.62,2.80)],cs[k%5])
@mk('audience',.3)
def _(m): # two rows of proud parents on school chairs, looking at the stage (+y)
    sk=('f3b98c','8a5a3c','fbc9a2','d99a6c','ffd6b0','c98a5c'); hr_=('4a2a18','1f1512','c9c4d0','2c1a14','c8602a','6b4a2c'); tp=('58b7a0','ffcf4a','b99af0','e8463c','4fb3e8','ff9ec4')
    for r_ in range(2):
        for q in range(3):
            i=r_*3+q; x=-1.28+q*1.28; y=.92-r_*1.75; c=('e8463c','4f8fe0')[r_]; pbox(m,(x,y,.44),(.52,.50,.06),c); m.boxc((x,y-.25,.78),(.52,.06,.46),c,.03); [pbox(m,(x+a*.22,y+b*.20,.21),(.05,.05,.42),'8a93a8') for a in(-1,1) for b in(-1,1)]
            m.col=C(tp[i]); m.loft([((x,y-.03,.46),V((.19,0,0)),V((0,.15,0)),{}),((x,y-.04,.72),V((.18,0,0)),V((0,.13,0)),{}),((x,y-.03,.96),V((.20,0,0)),V((0,.11,0)),{}),((x,y-.02,1.06),V((.07,0,0)),V((0,.06,0)),{})],10,1)
            for s in(-1,1): m.tubec([(x+s*.09,y,.50),(x+s*.10,y+.36,.50),(x+s*.10,y+.38,.10)],[.085,.075,.055],('33373f','6b4a2c','28406e')[i%3],5,1); m.ballc((x+s*.10,y+.43,.05),(.06,.11,.05),'3a251a',5,3); m.tubec([(x+s*.19,y-.02,.94),(x+s*.23,y+.10,.72),(x+s*.06,y+.26,.70)],[.055,.050,.040],C(tp[i],.92),5,1); m.ballc((x+s*.045,y+.28,.70),.045,sk[i],6,4)
            m.ballc((x,y,1.24),(.145,.140,.165),sk[i],10,6); m.ballc((x,y-.030,1.285),(.160,.148,.155),hr_[i],9,6); [m.ballc((x+s*.052,y+.128,1.25),(.020,.012,.026),'2e1a12',6,4) for s in(-1,1)]; m.ballc((x,y+.138,1.17),(.045,.012,.018),'a8423a',7,4)
            if i in(1,4): m.ballc((x,y-.10,1.44),.075,hr_[i],8,5)
            if i==2: m.tubec([(x-.16,y-.02,1.36),(x,y-.04,1.46),(x+.16,y-.02,1.36)],.03,'ff6fb5',5)
            if i in(0,5): m.ballc((x,y-.06,1.12),(.150,.120,.20),hr_[i],9,6)
end()
