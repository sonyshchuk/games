"""The family car: a white hatchback, slightly toy-like. Blender -Y is the front; f = metres forward."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/kit.py').read())
COL='COL_Car'; wipe(COL)
W_='ffffff'; DK='2b2d36'; GR='6d7280'; BELT=1.0
def ip(x,ks): # smooth interpolation through (x,y) keys, sorted ascending
    if x<=ks[0][0]: return ks[0][1]
    for (a,p),(b,q) in zip(ks,ks[1:]):
        if x<=b: return lerp(p,q,smooth(x,a,b))
    return ks[-1][1]
top=lambda f: ip(f,[(-1.96,.86),(-1.80,.98),(-1.2,1.02),(.6,1.0),(1.05,.985),(1.6,.86),(1.86,.72),(1.96,.58)])
bot=lambda f: ip(f,[(-1.96,.36),(-1.75,.24),(1.7,.24),(1.96,.34)])
wid=lambda f: ip(f,[(-1.96,.70),(-1.80,.85),(-1.2,.905),(1.0,.90),(1.55,.86),(1.80,.76),(1.96,.56)])
FS=[-1.96,-1.93,-1.86,-1.78,-1.66,-1.5,-1.3,-1.1,-.85,-.6,-.35,-.1,.15,.4,.65,.85,1.02,1.2,1.4,1.55,1.68,1.79,1.87,1.93,1.96]
def section(f):
    """bottom middle -> side -> shoulder -> top middle"""
    w,t,b=wid(f),top(f),bot(f); h=t-b; hood=smooth(f,.9,1.3)+smooth(-f,1.6,1.85)
    P=[(0,b),(w*.55,b),(w*.86,b+.015),(w*.975,b+h*.10),(w*1.0,b+h*.30),(w*1.0,b+h*.50),(w*.995,b+h*.64),(w*.965,b+h*.74),(w*.955,b+h*.84),(w*.925,b+h*.95),(w*.875,t),(w*.70,t+.022*hood),(w*.42,t+.040*hood),(0,t+.05*hood)]
    return P
m=P(); m.col=C(W_); rows=[]
for f in FS:
    s=section(f); rows.append([V((x,-f,z)) for x,z in s]+[V((-x,-f,z)) for x,z in s[-2:0:-1]])
ids=[[m.vert(p) for p in r] for r in rows]; n=len(rows[0]); T=len(section(0))
for i in range(len(FS)-1):
    cabin=FS[i]>=-1.79 and FS[i+1]<=1.03
    for j in range(n):
        if cabin and 10<=j<n-10: continue
        k=(j+1)%n; m.face([ids[i][j],ids[i][k],ids[i+1][k],ids[i+1][j]])
for i,f in((0,-1.96),(-1,1.96)): m.cap(ids[i],(0,-f*1.004,(top(f)+bot(f))/2),flip=i==0)
# greenhouse: rings from the belt to the roof; pillars stay, windows are glass
NF,NC,NS=8,3,14
def ring(k):
    """k 0 = belt, 1 = roof edge"""
    fr=lerp(1.03,.30,k**.92); bk=lerp(-1.80,-1.42,k**1.3); w=lerp(.862,.655,k**1.15); r=lerp(.20,.24,k); z=lerp(.995,1.665,k)-.0; crown=lerp(.0,.05,k); pts=[]
    bow_f=lambda x:.10*(1-(x/w)**2)*(1-.3*k); bow_b=lambda x:.06*(1-(x/w)**2)
    for i in range(NF+1): x=lerp(-(w-r),w-r,i/NF); pts.append((x,fr+bow_f(x)-bow_f(w-r)*0,z+crown*(1-(x/w)**2)))
    for i in range(1,NC): a=pi/2*i/NC; pts.append((w-r+r*sin(a),fr-r+r*cos(a)+bow_f(w-r)*cos(a),z))
    for i in range(NS+1): pts.append((w,lerp(fr-r,bk+r,i/NS),z))
    for i in range(1,NC): a=pi/2*i/NC; pts.append((w-r+r*cos(a),bk+r-r*sin(a)-bow_b(w-r)*sin(a),z))
    for i in range(NF+1): x=lerp(w-r,-(w-r),i/NF); pts.append((x,bk-bow_b(x),z+crown*(1-(x/w)**2)))
    for i in range(1,NC): a=pi/2*i/NC; pts.append((-(w-r)-r*sin(a),bk+r-r*cos(a)-bow_b(w-r)*cos(a),z))
    for i in range(NS+1): pts.append((-w,lerp(bk+r,fr-r,i/NS),z))
    for i in range(1,NC): a=pi/2*i/NC; pts.append((-(w-r)-r*cos(a),fr-r+r*sin(a)+bow_f(w-r)*sin(a),z))
    return [V((x,-f,z)) for x,f,z in pts]
KS=[0,.06,.22,.40,.58,.76,.92,1.0]; N=len(ring(0)); KIND=[]
for part,c in(('front',NF),('pillar',NC),('side',NS),('pillar',NC),('back',NF),('pillar',NC),('side',NS),('pillar',NC)): KIND+=[(part,i) for i in range(c)]
def glass(i,j):
    part,c=KIND[j]
    if not 1<=i<=5: return False
    if part=='pillar': return False
    if part=='side': return not c in(6,) and not (c in(0,NS-1) and i>=5)
    return True
R=[ring(k) for k in KS]; rid=[[m.vert(p) for p in r] for r in R]; g=P(); g.col=(1,1,1); gid={}
for i in range(len(KS)-1):
    for j in range(N):
        k=(j+1)%N
        if glass(i,j):
            q=[]
            for a,b in((i,j),(i,k),(i+1,k),(i+1,j)):
                if (a,b) not in gid: c=V((0,0,1.25)); p=R[a][b]; d=V((p.x,p.y+ -.4*0,0)); gid[(a,b)]=g.vert(p-V((p.x*.012,p.y*.006,0)))
                q.append(gid[(a,b)])
            g.face(q)
        else: m.face([rid[i][j],rid[i][k],rid[i+1][k],rid[i+1][j]])
# roof: rings shrink towards the middle
prev=rid[-1]; mid=V((0,.52,0))
for q,z in((.93,.040),(.78,.075),(.5,.098),(.22,.106)):
    cur=[m.vert(V((lerp(0,p.x,q),lerp(.56,p.y,q),lerp(1.70,p.z,q*q)*.0+p.z*q+(1-q)*1.705+z*(1-.0)*.9))) for p in R[-1]]
    for j in range(N): k=(j+1)%N; m.face([prev[j],prev[k],cur[k],cur[j]])
    prev=cur
m.cap(prev,(0,.56,1.80))
# spoiler bar across the split rear window, wings run into the tail lights
def rear(x,k): # point on the back of the greenhouse
    pts=ring(k); i0=NF+1+NC-1+NS+1+NC-1; pts=pts[i0-1:i0+NF+2]
    for p,q in zip(pts,pts[1:]):
        if q.x<=x<=p.x: return p.lerp(q,(p.x-x)/max(p.x-q.x,1e-6))
    return pts[0] if x>0 else pts[-1]
m.loft([(rear(x,.36)+V((0,.045,.0)),V((0,.085,.012)),V((0,-.006,.042)),{}) for x in(-.74,-.6,-.3,0,.3,.6,.74)],10,2)
m.loft([(V((x,1.40+.035*(1-(x/.6)**2),1.735-.03*(x/.6)**2)),V((0,.17,-.02)),V((0,.004,.022)),{}) for x in(-.60,-.3,0,.3,.60)],10,2) # roof lip
# fender flares
for s in(-1,1):
    for f in(1.22,-1.20):
        m.tube([(s*.905,-(f+cos(a)*.415),.33+sin(a)*.415) for a in(rad(q) for q in range(-10,191,10))],.034,7)
    m.loft([((s*.93,-.80,1.05),V((.02,0,0)),V((0,.03,.03)),{}),((s*.99,-.80,1.07),V((.03,-.07,0)),V((0,.03,.07)),{}),((s*1.06,-.78,1.075),V((.03,-.05,0)),V((0,.02,.055)),{}),((s*1.09,-.77,1.075),V((.01,-.02,0)),V((0,.01,.03)),{})],10,2) # door mirrors
m.done('car_body',COL,.75,40); g.build('SM_car_glass',COL,vmat(),40,True,True)
# trim
t=P(); t.col=C(DK)
for s in(-1,1):
    for f in(1.22,-1.20): # dark wheel arch: a disc just proud of the side, cut off at the sill
        c0=t.vert((s*.918,-f,.42)); arc=[t.vert((s*(.918 if abs(cos(rad(q)))<.99 else .915),-(f+cos(rad(q))*.40),max(.25,.33+sin(rad(q))*.40))) for q in range(-12,193,12)]
        for u,v in zip(arc,arc[1:]+arc[:1]): t.keep=getattr(t,'keep',set())|{len(t.f)}; t.face([c0,u,v] if s<0 else [c0,v,u])
    t.boxc((s*.885,0,.275),(.06,1.75,.10),DK,.025)
    for f in(.17,): t.tube([(s*.913,-f,.40),(s*.910,-f+.02,.80),(s*.872,-f+.02,.99)],.005,4,None,(0,0,1,1),1,C(GR))
    t.tube([(s*.913,.92,.62),(s*.910,.80,.85),(s*.872,.76,.99)],.005,4,None,(0,0,1,1),1,C(GR)); t.tube([(s*.912,-.80,.40),(s*.905,-.86,.80),(s*.868,-.90,.97)],.005,4,None,(0,0,1,1),1,C(GR))
    t.boxc((s*.916,.02,.80),(.022,.16,.028),'c9ccd4',.01); t.boxc((s*.905,.72,.82),(.022,.14,.028),'c9ccd4',.01)
    for j in range(0,1): pass
    t.tube([(s*.56,.95,1.76),(s*.56,-.15,1.79)],.020,6,None,(0,0,1,1),1,C('aeb3bd'))
    for y in(.85,-.05): t.boxc((s*.56,y,1.755),(.05,.09,.06),DK,.012)
for y in(.80,.02): t.tube([(-.62,y,1.805),(.62,y,1.805)],.018,6,None,(0,0,1,1),1,C('aeb3bd'))
belt=[p+V((p.x*.012,0,-.004)) for p in ring(.03)]; t.tube(belt+[belt[0]],.014,5,None,(0,0,1,1),1,C(DK),False)
for j,(part,c) in enumerate(KIND): # dark B pillar
    if part=='side' and c==6:
        a,b=[[r_[q]*1.0+V((math.copysign(.006,r_[q].x),0,0)) for r_ in R[1:7]] for q in(j,(j+1)%N)]; i0=[t.vert(p) for p in a]; i1=[t.vert(p) for p in b]
        for q in range(5): t.face([i0[q],i1[q],i1[q+1],i0[q+1]])
t.loft([((x,-(1.905-.24*(abs(x)/.62)**2.4),.40),V((0,.05,0)),V((0,0,.085)),{}) for x in(-.60,-.4,0,.4,.60)],10,2) # lower grille
t.loft([((x,-(1.925-.20*(abs(x)/.62)**2.4),.645),V((0,.04,0)),V((0,0,.040)),{}) for x in(-.56,-.35,0,.35,.56)],10,2)
t.loft([((x,1.94-.13*(abs(x)/.72)**3,.36),V((0,.05,0)),V((0,0,.10)),{}) for x in(-.70,-.4,0,.4,.70)],10,2) # rear bumper insert
t.boxc((0,1.965,.60),(.62,.05,.20),'dfe2e8',.02)
t.tube([(-.20,-1.10,1.02),(.40,-1.02,1.045)],.012,5,None,(0,0,1,1),1,C(DK)); t.tube([(.10,-1.10,1.02),(-.42,-1.02,1.04)],.012,5,None,(0,0,1,1),1,C(DK))
for s in(-1,1): t.tube([(s*.42,1.93,.33),(s*.42,2.0,.33)],.04,8,None,(0,0,1,1),1,C('9ea3ad'))
for s in(-1,1): t.loft([((s*(.27+q*.56),-(1.888-.40*q**2.2),.70+.10*q),V((0,.045,0)),V((0,0,.040+.062*math.sin(pi*min(1,q*1.15+.05)))),{}) for q in(0,.2,.45,.7,.9,1.)],10,2) # dark frame round the headlights
t.done('car_trim',COL,0,40)
# lamps
l=P()
for s in(-1,1):
    l.loft([((s*(.30+q*.52),-(1.905-.40*q**2.2),.70+.10*q),V((0,.045,0)),V((0,0,.028+.050*math.sin(pi*min(1,q*1.15+.05)))),{}) for q in(0,.2,.45,.7,.9,1.)],10,2)
    n0=len(l.v); l.c=[C('f3f8ff')]*n0 if s<0 else l.c
l.c=[C('cfe4f7')]*len(l.v)
for s in(-1,1): l.ballc((s*.50,-1.84,.75),(.06,.03,.05),'ffe9a8',10,6); l.ballc((s*.60,-1.85,.42),(.05,.03,.035),'fff3cf',8,6)
# tail lights: a red wing on each side, joined by a red line under the bar
for s in(-1,1):
    n0=len(l.v); l.loft([(V((s*x,y,z)),V((0,.05,0)),V((s*.0,0,h)),{}) for x,y,z,h in((.50,1.905,.93,.035),(.62,1.890,.93,.075),(.74,1.845,.94,.105),(.83,1.76,.965,.10),(.885,1.62,.99,.065),(.90,1.44,1.0,.02))],10,2); l.c[n0:]=[C('e8232f')]*(len(l.v)-n0)
    l.boxc((s*.66,1.925,.90),(.14,.03,.035),'fff0dd',.01)
n0=len(l.v); l.loft([((x,1.935,.945),V((0,.02,0)),V((0,0,.018)),{}) for x in(-.55,-.2,.2,.55)],8,1); l.c[n0:]=[C('e8232f')]*(len(l.v)-n0)
l.done('car_lamps',COL,0,40)
# inside
i=P(); SEAT='4d5568'; SE2='c9773f'; CR='e9e1d0'
i.boxc((0,.25,.27),(1.56,2.7,.06),'3c404c',.02) # floor
for s in(-1,1):
    i.boxc((s*.40,-.12,.42),(.50,.52,.16),SEAT,.06); i.boxc((s*.40,.20,.78),(.48,.15,.66),SEAT,.07,RX(-10)); i.boxc((s*.40,.13,.76),(.30,.06,.50),SE2,.03,RX(-10)); i.boxc((s*.40,.285,1.19),(.27,.11,.17),SEAT,.05,RX(-8))
    i.boxc((s*.80,.10,.62),(.05,2.2,.50),CR,.02); i.boxc((s*.80,-.05,.80),(.06,.62,.06),SEAT,.02)
i.boxc((0,.86,.46),(1.36,.52,.18),SEAT,.07); i.boxc((0,1.16,.80),(1.36,.16,.62),SEAT,.07,RX(-12)); 
for x in(-.45,.45): i.boxc((x,1.25,1.18),(.26,.10,.15),SEAT,.05)
i.boxc((0,.76,.60),(.44,.44,.10),'8b52d6',.05); i.boxc((0,.98,.92),(.42,.10,.66),'8b52d6',.05,RX(-10)); [i.boxc((s*.225,.82,.76),(.07,.34,.20),'8b52d6',.03) for s in(-1,1)]; [i.boxc((s*.19,.93,1.20),(.08,.16,.26),'8b52d6',.035,RX(-10)) for s in(-1,1)]
i.loft([((x,-.86,.86),V((0,.24,0)),V((0,.03,.13)),{}) for x in(-.80,-.5,0,.5,.80)],12,1); i.c[-(12*5+2):]=[C('454a58')]*(12*5+2)
i.boxc((.40,-.66,.965),(.34,.12,.07),'2d3038',.03); i.boxc((0,-.625,.86),(.24,.05,.14),'9bd3e4',.02); i.boxc((0,-.28,.56),(.26,.78,.30),'454a58',.05); i.boxc((0,-.40,.775),(.44,.30,.16),'b98a55',.05); i.boxc((0,-.40,.86),(.38,.24,.03),'f3e6c8',.01) # console with the pigs' box
# headliner and pillars seen from inside
R2=[[V((p.x*.965,lerp(.3,p.y,.972),p.z-.012)) for p in ring(k)] for k in KS]; o=i.col; i.col=C(CR); q=[[i.vert(p) for p in r] for r in R2]
for a in range(len(KS)-1):
    for b in range(N):
        if not glass(a,b): c=(b+1)%N; i.quad=0; i.keep=getattr(i,'keep',set())|{len(i.f)}; i.face([q[a][c],q[a][b],q[a+1][b],q[a+1][c]])
pv=q[-1]
for k,z in((.75,.045),(.35,.075)):
    cu=[i.vert(V((p.x*k,lerp(.56,p.y,k),p.z+z))) for p in R2[-1]]
    for b in range(N): c=(b+1)%N; i.keep.add(len(i.f)); i.face([pv[c],pv[b],cu[b],cu[c]])
    pv=cu
top_=i.vert((0,.56,1.76))
for b in range(N): c=(b+1)%N; i.keep.add(len(i.f)); i.face([pv[c],pv[b],top_])
i.col=o; i.done('car_inside',COL,0,40)
# steering wheel, origin at the hub, facing the driver (+Y is towards him)
s=P(); s.tube([(cos(tau*j/22)*.185,0,sin(tau*j/22)*.185) for j in range(23)],.019,8,None,(0,0,1,1),1,C(DK),False); s.ballc((0,.0,0),(.062,.03,.055),DK,12,6)
for a in(180,0,270): s.tube([(0,0,0),(cos(rad(a))*.18,0,sin(rad(a))*.18)],.016,6,None,(0,0,1,1),1,C(GR))
s.tube([(0,-.02,0),(0,-.22,-.03)],.03,8,None,(0,0,1,1),1,C(DK)); s.done('car_steering',COL,0,40)
# wheel: origin in the middle, axle along x, outside +x
w=P(); prof=[(-.095,.20),(-.095,.29),(-.075,.322),(-.03,.33),(.03,.33),(.075,.322),(.095,.29),(.095,.225),(.075,.215)]; w.col=C('2a2a31')
w.grid([[(V((x,cos(tau*j/28)*r,sin(tau*j/28)*r)),None) for j in range(28)] for x,r in prof],closed=True); w.tube([(.0,0,0),(.055,0,0)],.217,24,None,(0,0,1,1),1,C('4a4d57'))
w.tube([(.088,cos(tau*j/28)*.212,sin(tau*j/28)*.212) for j in range(29)],.016,6,None,(0,0,1,1),1,C('dfe3ea'),False); w.tube([(.04,0,0),(.10,0,0)],.05,12,None,(0,0,1,1),1,C('dfe3ea'))
for k in range(5): a=tau*k/5+pi/2; d=V((0,cos(a),sin(a))); e=V((0,-sin(a),cos(a))); w.loft([(V((.088,0,0))+d*.03,V((.018,0,0)),e*.040,{}),(V((.092,0,0))+d*.11,V((.016,0,0)),e*.030,{}),(V((.080,0,0))+d*.212,V((.016,0,0)),e*.048,{})],8,2); w.c[-(8*5+2):]=[C('eef1f6')]*(8*5+2)
w.done('car_wheel',COL,0,40)
b=P(); b.boxc((-.27,-.30,.17),(.50,.62,.26),'d9822e',.07); b.boxc((-.27,-.30,.31),(.10,.64,.03),'7a4a22',.01); b.boxc((.28,-.26,.13),(.46,.52,.20),'4f8fc0',.06); b.boxc((.28,-.26,.24),(.08,.54,.03),'fff3dc',.01); b.tubec([(-.45,.36,.13),(.45,.36,.13)],.12,'b7566d',12); [b.tubec([(x-.02,.36,.13),(x+.02,.36,.13)],.125,'fff3dc',12) for x in(-.25,.25)]; b.done('roof_bags',COL,0,40)
# ---------- garage
RT=.0
x=P()
for k in range(5): a=tau*k/5+pi/2; b0=V((cos(a)*.20,sin(a)*.20,.16)); x.loft([(b0,V((-sin(a)*.10,cos(a)*.10,0)),V((cos(a)*.02,sin(a)*.02,0)),{}),(b0+V((cos(a)*.03,sin(a)*.03,.16)),V((-sin(a)*.012,cos(a)*.012,0)),V((cos(a)*.012,sin(a)*.012,0)),{})],8,1); x.c[-18:]=[C('ffc62e')]*18; x.ballc(b0+V((cos(a)*.03,sin(a)*.03,.18)),.032,['e2503f','4fb3e8','8fca66','ff7aa8','f07f2e'][k])
x.tubec([(cos(tau*j/20)*.21,sin(tau*j/20)*.21,.10) for j in range(21)],.045,'ffc62e',8,1,False); x.cylc((0,0,.02),.215,.15,'ffc62e',20); x.done('x_crown',COL,0)
x=P(); x.ball((0,0,.02),(.30,.32,.27),20,10,None,(0,0,1,1)); 
def capc(p): return C(['e2503f','ffd23f','4fb3e8','8fca66'][int(((math.atan2(p.y,p.x)+pi)/tau*8))%4])
x.c=[capc(p) for p in x.v]; x.v=[V((p.x,p.y,max(p.z,.0))) for p in x.v]; x.loft([((0,-.30,.02),V((.24,0,0)),V((0,0,.02)),{}),((0,-.44,.01),V((.19,0,0)),V((0,0,.015)),{}),((0,-.50,.0),V((.08,0,0)),V((0,0,.01)),{})],10,2); x.c[-(10*5+2):]=[C('e2503f')]*(10*5+2); x.tubec([(0,0,.26),(0,0,.34)],.018,DK); x.done('x_hat',COL,0)
x=P(); x.ballc((0,0,.02),.035,'ffd23f'); [x.ballc((s*.17,0,.02),(.15,.045,.012),c,10,6,RX(s*22)) for s,c in((-1,'e2503f'),(1,'4fb3e8'))]; x.done('x_propeller',COL,0)
x=P()
for s in(-1,1):
    rows=[(1.15,1.0,.02),(1.35,1.05,.16),(1.70,1.16,.30),(1.95,1.30,.36),(2.12,1.46,.30)]; x.loft([(V((s*.80,y,z)),V((.030,0,0)),V((0,-.02,h*.5)),{}) for y,z,h in rows],10,2); x.c[-(10*9+2):]=[C('e2503f')]*(10*9+2); x.ballc((s*.80,1.98,1.10),(.055,.10,.055),'ffd23f')
x.boxc((0,0,-9),(.001,.001,.001),W_,.0001) if False else None; x.done('x_fins',COL,0)
x=P()
for s in(-1,1):
    for y,z,r,c in((-1.1,.80,.13,'ff7aa8'),(-.35,.62,.15,'ffd23f'),(.35,.72,.12,'4fb3e8'),(1.2,.86,.11,'f07f2e'),(.75,.52,.10,'8fca66')): x.flower((s*.915,y,z),r,c,'fff3c4' if c!='ffd23f' else 'f07f2e',6,RY(s*90))
for X,y,c in((-.35,-1.45,'ffd23f'),(.32,-1.3,'ff7aa8')): x.flower((X,y,.985),.14,c,'fff3c4',6,RX(16))
x.done('x_stickers',COL,0)
x=P(); x.tubec([(0,0,0),(0,.03,.30),(0,.08,.58)],.010,DK); x.ballc((0,.085,.64),.085,'ff7aa8',14,10,None,lambda d:1+.06*sin(d.x*22)*sin(d.y*22+d.z*18)); x.done('x_aerial',COL,0)
x=P(); x.ballc((0,.02,.09),(.10,.14,.085),'ffd23f',14,8); x.ballc((0,-.07,.20),.075,'ffd23f',12,8); x.ballc((0,-.155,.19),(.045,.05,.018),'f07f2e'); [x.ballc((s*.035,-.13,.225),.013,DK,6,5) for s in(-1,1)]; x.done('x_duck',COL,0)
x=P(); x.ballc((0,0,.12),(.12,.10,.11),'fffaf0',14,8); x.ballc((0,-.09,.085),(.085,.05,.055),'f3a9a4',12,6); [x.ballc((s*.05,-.075,.165),.016,DK,6,5) for s in(-1,1)]; [x.ballc((s*.14,.01,.15),(.055,.02,.03),'5a4038') for s in(-1,1)]; [x.tubec([(s*.06,0,.21),(s*.10,0,.27)],.017,'e8cf9a') for s in(-1,1)]; [x.ballc((s*.03,-.135,.09),.011,'a8544f',6,4) for s in(-1,1)]; x.done('x_cow',COL,0)
x=P(); x.loft([(V((0,y,.10)),V((r,0,0)),V((0,0,r)),{}) for y,r in((.24,.02),(.05,.028),(-.08,.05),(-.17,.10),(-.21,.155))],14,2,cap1=False); x.c=[C('ffc62e')]*len(x.v); x.boxc((0,.10,.04),(.06,.06,.08),DK,.01); x.done('x_opera',COL,0)
for o in bpy.data.collections[COL].objects: print(o.name,tris(o))
if __name__=='__main__' and 'EXPORT' in globals() or os.environ.get('EXPORT'): export_kit(COL,ROOT+'/blender/export/car.glb')
