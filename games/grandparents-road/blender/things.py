"""Everything that lies, rolls or is held on the road. Front is -Y."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/sew.py').read()); COL='COL_Things'; wipe(COL); rnd=random.Random(3); U=V((1,0,0)); W_=V((0,1,0)); Z=V((0,0,1))
def lathe(p,prof,col,seg=16,c=(0,0,0),shape=None,rot=None):
    """prof: (radius, height) from bottom to top"""
    o,q=p.col,p.colfn; c=V(c); R=rot or R0; prof=[(.0004 if i in(0,len(prof)-1) and r<=.012 else r,h) for i,(r,h) in enumerate(prof)]
    if callable(col): p.colfn=col
    else: p.col=C(col); p.colfn=None
    p.grid([[(c+R@V((cos(tau*j/seg)*r*(shape(tau*j/seg,h) if shape else 1),sin(tau*j/seg)*r*(shape(tau*j/seg,h) if shape else 1),h)),{}) for j in range(seg)] for r,h in prof],closed=True); p.col,p.colfn=o,q
# ---- on the road
def button():
    p=Q(); w=(1,1,1); p.button((0,-.05,0),.36,w,RX(90),4,14); p.button((0,.05,0),.36,w,RX(-90),4,14); p.done('button',COL,0,50)
def marker(): # a friendly drop that points down
    p=Q(); lathe(p,[(.02,-.55),(.20,-.28),(.40,.05),(.44,.25),(.36,.50),(.16,.66),(.01,.69)],(1,1,1),14); p.col=(1,1,1)
    for s in(-1,1): p.boxc((0,s*.44,.36),(.13,.05,.34),(.25,.2,.25),.03); p.ballc((0,s*.42,.05),.085,(.25,.2,.25),7,5)
    p.done('marker',COL,0,70)
def mouse(): # a clockwork mouse
    p=Q(); p.ballc((0,.02,.13),(.13,.22,.13),'a9b4c8',12,8); p.ballc((0,-.18,.11),(.07,.10,.075),'a9b4c8',10,6); p.ballc((0,-.28,.11),.022,'f08fa0',6,4)
    for s in(-1,1): p.ballc((s*.09,-.09,.25),(.07,.02,.07),'f49ac1',9,5); p.ballc((s*.045,-.225,.15),.018,'22181a',6,4)
    p.tubec([(0,.22,.10),(.06,.36,.05),(-.04,.50,.12)],.016,'f49ac1',5,3); p.cylc((0,.03,.24),.02,.10,'ffd23f',6); [p.ballc((s*.05,.03,.37),(.05,.018,.04),'ffd23f',8,5) for s in(-1,1)]; p.done('mouse',COL,.1)
def pothole():
    p=Q(); n=20; f=lambda a:1+.10*sin(a*3+1)+.06*sin(a*5); d=.46; pt=lambda k,z:[(V((cos(tau*j/n)*.62*k*f(tau*j/n),sin(tau*j/n)*d*k*f(tau*j/n),z)),{}) for j in range(n)]
    for a,b,c in(((1.12,.012),(1.0,.055),'c9b8a8'),((1.0,.055),(.90,.03),'a8988c'),((.90,.03),(.5,.014),'3a3044'),((.5,.014),(.01,.010),'231c2e')): p.col=C(c); p.grid([pt(*a),pt(*b)],closed=True)
    for j in range(n): # frayed threads and big stitches
        a=tau*j/n; q=V((cos(a)*.62*f(a),sin(a)*d*f(a),.05)); p.tubec([q*.92+V((0,0,.02)),q*1.22+V((0,0,.02))],.016,'fff3c4' if j%2 else 'e2503f',3); p.tubec([q*.95,V((q.x*.72,q.y*.72,.05)),V((q.x*.62,q.y*.60,.02))],.010,'d8cabb',3)
    p.done('f_pothole',COL,0,60)
def bump(): # a rolled up seam across the lane
    p=Q(); o=p.col; k=lambda x:max(0,1-(abs(x)/.92)**4)**.5
    p.colfn=lambda v:C('ffd23f' if int((v.x+9)*3.4)%2 else 'e2503f'); xs=[-.92+1.84*i/18 for i in range(19)]; p.loft([((x,0,.0),V((0,.34*max(.25,k(x)),0)),V((0,0,.17*max(.08,k(x)))),{}) for x in xs],12,1); p.colfn=None
    for i in range(9): x=-.72+i*.18; p.tubec([(x,-.33,.05),(x,0,.185),(x,.33,.05)],.016,'fffaf0',3,2)
    p.done('f_bump',COL,0,60)
def ramp(): # drives up from -s to +s, the game's z grows forward: glTF +z = Blender -y
    p=Q(); w=1.35; L=1.8; h=.52; p.col=C('b57be8'); top=[]
    for i in range(7): t=i/6; y=L/2-t*L; top.append((y,h*t**1.35+.03))
    for i in range(6): a,b=top[i],top[i+1]; p.quadc([(-w,a[0],a[1]),(-w,b[0],b[1]),(w,b[0],b[1]),(w,a[0],a[1])],['f49ac1','ffd23f'][i%2]); [p.quadc([(s*w,a[0],0),(s*w,b[0],0),(s*w,b[0],b[1]),(s*w,a[0],a[1])][::s],'b57be8') for s in(-1,1)]
    y,z=top[-1]; p.quadc([(-w,y,0),(w,y,0),(w,y,z),(-w,y,z)],'9a5fd0')
    for s in(-1,1): p.tubec([(s*w,a,b+.02) for a,b in top],.05,'fffaf0',5)
    for k in range(3): yy=.45-k*.5; zz=lambda y:h*clamp((L/2-y)/L)**1.35+.05; [p.boxc((s*.27,yy-.12+0*s,zz(yy-.12)+.01),(.68,.14,.04),'fffaf0',.02,RZ(s*32)@RX(0)@Matrix.Rotation(-math.atan(.38),3,'X')) for s in(-1,1)]
    p.done('f_ramp',COL,.0,40)
def wheel_farm():
    p=Q(); R=RY(90); lathe(p,[(.35,-.13),(.80,-.15),(.97,-.12),(1.0,0),(.97,.12),(.80,.15),(.35,.13)],'3a3444',18,rot=R)
    for s in(-1,1): lathe(p,[(.60,.0),(.58,.16),(.36,.18),(.30,.10),(.01,.12)],'ffc93c',14,rot=RY(90*s)); p.ballc((s*.17,0,0),(.05,.13,.13),'e2503f',8,5)
    for i in range(14): a=tau*i/14; p.boxc((0,cos(a)*.99,sin(a)*.99),(.27,.14,.09),'4a4458',.02,Matrix.Rotation(a+pi/2,3,'X'))
    p.done('wheel_farm',COL,0,50)
def tractor():
    p=Q(); r='e2503f'; p.boxc((0,-.85,.98),(.72,1.35,.60),r,.12); p.boxc((0,-.85,1.32),(.60,1.25,.16),'c9402f',.06); p.boxc((0,-1.55,.98),(.62,.08,.46),'4a4458',.03); [p.ballc((s*.24,-1.58,1.12),(.10,.06,.10),'fff0b8',9,5) for s in(-1,1)]; [p.boxc((0,-1.60,.86+i*.09),(.46,.03,.04),'fffaf0',.01) for i in range(3)]
    p.boxc((0,.45,.85),(.95,1.1,.42),'c9402f',.08); p.tubec([(.22,-1.0,1.35),(.22,-1.0,1.95)],.045,'4a4458',7); p.ballc((.22,-1.0,1.98),.06,'4a4458',7,4)
    for s in(-1,1):
        q=[(s*.76,.75+cos(a)*.90,.78+sin(a)*.90) for a in(rad(d) for d in(15,45,75,105,135,165))]; p.tubec(q,.10,r,6,1) # mudguards
        for y in(.02,.95): p.tubec([(s*.44,y,1.0),(s*.42,y,2.18)],.035,'fffaf0',6)
    p.boxc((0,.48,2.25),(1.15,1.25,.14),'ffc93c',.06); p.stitch([(-.5,-.16,2.27),(.5,-.16,2.27)],'fffaf0',.18,.55,.014)
    p.boxc((0,.62,1.12),(.5,.45,.14),'4a4458',.05); p.boxc((0,.86,1.38),(.5,.12,.48),'4a4458',.05)
    # the farmer: a scarecrow-soft doll in a straw hat
    p.ballc((0,.58,1.42),(.23,.18,.28),'4f8fc0',10,7); p.ballc((0,.55,1.80),(.17,.17,.18),'f3c9a5',12,8); p.cylc((0,.56,1.90),.30,.035,'f0c765',14); p.cylc((0,.56,1.92),.17,.13,'f0c765',12,.14); [p.tubec([(s*.2,.52,1.52),(s*.24,.32,1.34),(s*.10,.12,1.36)],.055,'4f8fc0',6,2) for s in(-1,1)]; p.ballc((0,.385,1.78),.035,'e89a80',6,4); [p.ballc((s*.06,.395,1.83),.018,'22181a',5,4) for s in(-1,1)]; p.boxc((0,.40,1.725),(.12,.03,.03),'8a5a3a',.012)
    p.tubec([(cos(tau*i/12)*.17,.08+sin(tau*i/12)*.06,1.36+sin(tau*i/12)*.16) for i in range(13)],.018,'4a4458',5)
    p.boxc((0,1.12,.72),(.22,.2,.14),'4a4458',.03); p.boxc((0,1.06,1.30),(.42,.06,.42),'fffaf0',.03); p.flower((0,1.10,1.30),.15,'ffd23f','7a4a26',rot=RX(-90)); [p.ballc((s*.40,1.02,1.0),(.07,.05,.07),'ff5a4a',8,5) for s in(-1,1)]; p.done('tractor',COL,.6)
def haycart():
    p=Q(); w='c98a4a'; p.boxc((0,0,.88),(1.45,2.9,.14),w,.03)
    for s in(-1,1):
        for z in(1.08,1.32): p.boxc((s*.76,0,z),(.07,2.95,.13),w,.02)
        for y in(-1.35,-.45,.45,1.35): p.boxc((s*.80,y,1.12),(.06,.10,.62),'a56a34',.02)
    for z in(1.08,1.32): p.boxc((0,1.46,z),(1.5,.07,.13),w,.02)
    p.colfn=lambda v:mix('d9a93a','f8dd82',.5+.5*sin(v.x*19+v.z*13)*sin(v.y*17)); p.ball((0,0,1.35),(.80,1.45,.85),14,9,shape=lambda q:V((q.x,q.y,max(q.z,0)))*(1+.05*sin(q.x*9)*sin(q.y*11))) if False else p.ball((0,0,1.30),(.80,1.48,.90),14,9); p.colfn=None
    for i in range(26): a=i*2.4; r=.25+.5*((i*7)%10)/10; q=V((cos(a)*r*.95,sin(a)*r*1.7,1.32+.88*math.sqrt(max(0,1-r*r*1.35)))); p.tubec([q,q+V((cos(a)*.14,sin(a)*.16,.13))],.016,'fbe7a0',3)
    p.boxc((0,-2.0,.72),(.12,1.2,.10),'a56a34',.03); p.boxc((0,1.52,1.0),(.40,.05,.30),'fffaf0',.03); p.flower((0,1.56,1.0),.12,'e2503f',rot=RX(-90)); [p.ballc((s*.55,1.52,.95),(.07,.05,.07),'ff5a4a',8,5) for s in(-1,1)]
    p.boxc((0,-3.1,1.0),(.62,1.0,.52),'8fca66',.10); p.boxc((0,-2.75,1.5),(.80,.7,.10),'8fca66',.04); [p.boxc((s*.34,-2.45,1.25),(.05,.05,.5),'fffaf0',.02) for s in(-1,1)]; [lathe(p,[(.10,-.09),(.38,-.09),(.38,.09),(.10,.09)],'3a3444',12,(s*.45,-2.95,.38),rot=RY(90)) for s in(-1,1)]; p.done('haycart',COL,.6)
def plough():
    p=Q(); o='ff9a2e'; p.boxc((0,.30,1.15),(1.45,2.2,1.05),o,.14); p.boxc((0,-1.0,1.45),(1.38,1.15,1.55),o,.16); p.boxc((0,-1.56,1.75),(1.15,.08,.62),'bfe6f2',.05); [p.boxc((s*.70,-1.0,1.75),(.05,.75,.55),'bfe6f2',.03) for s in(-1,1)]; p.boxc((0,.0,.62),(1.3,2.8,.24),'4a4458',.05)
    p.colfn=lambda v:mix('d6e4f2','ffffff',(v.z-1.5)*1.6); p.ball((0,.42,1.60),(.66,.95,.5),12,7); p.colfn=None; p.stitch([(-.6,1.42,1.45),(.6,1.42,1.45)],'fffaf0',.2,.55,.018)
    p.cylc((0,-1.0,2.22),.10,.10,'4a4458',8); p.ballc((0,-1.0,2.38),(.14,.14,.12),'ffd23f',10,6)
    rows=[]; # the curved blade
    for i in range(6): a=lerp(-62,38,i/5); z=.55+sin(rad(a))*.62; y=-2.15-cos(rad(a))*.34+.34; rows.append([(V((x,y-abs(x)*-.0-(x*.22),z)),{}) for x in(-1.25,-.6,0,.6,1.25)])
    p.col=C('4fb3e8'); n0=len(p.f); p.grid(rows); p.grid([[(q+V((0,.09,0)),w) for q,w in r] for r in rows],flip=True); p.keep=getattr(p,'keep',set())|set(range(n0,len(p.f))); p.tubec([r[0][0]+V((0,.045,0)) for r in rows],.06,'fffaf0',5); p.tubec([r[-1][0]+V((0,.045,0)) for r in rows],.06,'fffaf0',5); p.tubec([q+V((0,.04,0)) for q,_ in rows[-1]],.06,'ffd23f',5)
    [p.ballc((s*.55,-1.62,1.05),(.10,.06,.10),'fff0b8',9,5) for s in(-1,1)]; [p.ballc((s*.55,1.42,.95),(.08,.05,.08),'ff5a4a',8,5) for s in(-1,1)]; p.flower((0,1.43,1.10),.16,'ffffff','4fb3e8',6,RX(-90)); p.boxc((0,-1.8,.7),(.5,.6,.16),'4a4458',.04); p.done('plough',COL,.6)
def snowman():
    p=Q(); sn=lambda v:mix('c6d8ec','ffffff',v.z*.9+.15); p.colfn=sn; p.ball((0,0,.52),(.62,.60,.56),14,10); p.ball((0,0,1.25),(.46,.44,.42),14,9); p.ball((0,0,1.82),(.34,.33,.32),14,9); p.colfn=None
    p.tubec([(0,-.30,1.82),(.0,-.62,1.79)],[.055,.008],'ff8f3a',7); [p.ballc((s*.12,-.29,1.93),.038,'22181a',7,5) for s in(-1,1)]; [p.ballc((sin(rad(a))*.21,-.30+.02*abs(a)/30,1.70-.06*cos(rad(a*2.0))),.022,'22181a',5,4) for a in(-52,-28,0,28,52)]; [p.ballc((s*.21,-.255,1.80),(.055,.02,.04),'f7b3b3',7,4) for s in(-1,1)]
    p.tubec([(cos(tau*i/14)*.31,sin(tau*i/14)*.30,1.56) for i in range(15)],.075,'e2503f',7); p.tubec([(.12,-.31,1.52),(.17,-.44,1.32),(.15,-.46,1.10)],[.07,.08,.075],'e2503f',6,2); [p.button((0,-.43,1.12+i*.18),.055,['4fb3e8','ffd23f'][i%2],RX(90),2,8) for i in range(2)]
    p.cylc((0,0,2.07),.36,.05,'4a4458',14); p.cylc((0,0,2.10),.24,.34,'4a4458',12,.26); p.cylc((0,0,2.12),.248,.08,'ffd23f',12); p.flower((.17,-.20,2.18),.07,'f49ac1',rot=RX(80))
    for s in(-1,1): p.tubec([(s*.42,0,1.32),(s*.72,-.06,1.50),(s*.92,-.08,1.72)],[.03,.025,.018],'8a5a3a',5); p.tubec([(s*.80,-.07,1.58),(s*.98,-.09,1.56)],.015,'8a5a3a',4)
    p.done('snowman',COL,0)
def wool():
    p=Q(); R=1.15; p.colfn=lambda v:mix('c2417a','ff8fc0',.5+.5*sin(v.z*16+v.x*9)); p.ball((0,0,0),R*.955,18,12); p.colfn=None
    for k in range(9): # wound threads
        n=V((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1))).normalized(); u=n.orthogonal().normalized(); w=n.cross(u); h=rnd.uniform(-.45,.45)*R; r=math.sqrt(R*R*.955-h*h); p.tubec([n*h+(u*cos(tau*i/18)+w*sin(tau*i/18))*r for i in range(19)],.045,['f06aa6','ffb0d2','d9548e'][k%3],4,1,False)
    p.tubec([(0,.1,1.12),(.5,.5,1.15),(1.0,.9,.7),(1.1,1.3,-.2),(1.4,1.6,-1.0)],.035,'f06aa6',5,3); p.done('f_wool',COL,0,70)
# ---- gadgets (reach towards -Y)
def gadgets():
    p=Q(); L=4.0 # carpet: rolls out along x in the game
    p.col=C('c9303f'); p.boxc((0,0,.0),(L,1.15,.05),'c9303f',.015); [p.boxc((0,s*.52,.028),(L,.07,.03),'ffd23f',.01) for s in(-1,1)]; [p.tubec([(s*2.,y,.02),(s*2.12,y,.01)],.018,'ffd23f',3) for s in(-1,1) for y in(-.5+i*.125 for i in range(9))]; p.done('g_carpet',COL,0)
    p=Q(); p.tubec([(0,0,.02),(0,-.35,.10),(0,-.95,.16),(0,-1.2,.22)],.045,'7a4a26',8,2); lathe(p,[(.10,.0),(.19,.10),(.22,.28),(.19,.29),(.16,.18),(.02,.15)],'a56a34',14,(0,-1.28,.16)); p.ballc((0,-1.28,.50),(.13,.13,.13),'d9f1fb',10,7); p.ballc((.16,-1.32,.62),.07,'e8f7ff',8,5); p.ballc((0,.02,.03),.075,'e2503f',9,6); p.done('g_pipe',COL,0)
    p=Q(); p.tubec([(0,0,0),(0,-1.2,.55),(0,-2.4,.80),(0,-3.0,.72)],[.05,.035,.025,.016],'c98a4a',7,3); p.cylc((.08,-.35,.10),.10,.10,'4a4458',10); p.tubec([(0,-3.0,.72),(0,-3.02,.15)],.010,'fffaf0',3); p.tubec([(0,-3.02,.16),(0,-3.02,-.32)],[.10,.02],'ff8f3a',9); [p.tubec([(0,-3.02,.15),(q*.13,-3.02+abs(q)*.03,.40)],[.03,.012],'5fa354',4) for q in(-1,0,1)]; p.done('g_rod',COL,0)
    p=Q(); R=RX(90); lathe(p,[(.02,-.30),(.18,-.26),(.24,-.05),(.20,.15),(.13,.30),(.15,.62),(.12,.62),(.09,.35)],'f49ac1',16,(0,-.35,.30),rot=R); p.tubec([(0,-.32,.12),(0,-.25,-.22)],.075,'d9548e',8); p.tubec([(0,-.24,-.2),(.0,.1,-.24),(.1,.4,-.1)],.022,'4a4458',5,3); p.flower((.24,-.32,.32),.09,'ffd23f','e2503f',rot=RY(90)); lathe(p,[(.16,0),(.16,.03)],'ffd23f',14,(0,-.95,.30),rot=R); p.done('g_dryer',COL,0)
    p=Q(); p.tubec([(0,.2,0),(0,-2.9,.0),(0,-3.5,.0)],[.075,.06,.006],'b9c6d8',9,2); p.ballc((0,.25,0),.17,'e2503f',12,8); p.tubec([(0,-.4,.06),(.2,-.7,.10),(-.1,-1.1,.1),(.15,-1.6,.09)],.025,'f06aa6',4,3); p.done('g_needle',COL,0)
    p=Q()
    for s in(-1,1): R=RX(90); lathe(p,[(.030,-.055),(.034,-.045),(.030,.02),(.044,.055),(.046,.075),(.036,.076),(.034,.07)],'4f8fc0',12,(s*.042,0,0),rot=R); lathe(p,[(.036,.071),(.001,.072)],'bfe6f2',12,(s*.042,0,0),rot=R); lathe(p,[(.047,.060),(.047,.074)],'ffd23f',12,(s*.042,0,0),rot=R)
    p.boxc((0,.0,0),(.05,.05,.03),'4a4458',.01); p.ballc((0,.0,.025),(.014,.014,.012),'ffd23f',7,4); p.done('binoculars',COL,0)
# ---- held by people
def held():
    p=Q(); p.colfn=lambda v:mix('c99a5a','e8c088',v.z*7+.1*sin(v.x*60)); rows=[]
    for z,k in((0,.9),(.10,1.),(.20,1.04),(.235,1.0)): rows.append([(V((cos(tau*(j+.5)/12)*.085*k*(1+.05*(j%2)),sin(tau*(j+.5)/12)*.062*k*(1+.05*(j%2)),z)),{}) for j in range(12)])
    p.grid([[(V((x[0].x*.02,x[0].y*.02,0)),{}) for x in rows[0]]]+rows+[[(x[0]*1.0+V((x[0].x*-.12,x[0].y*-.12,-.05)),{}) for x in rows[-1]],[(V((x[0].x*.02,x[0].y*.02,.16)),{}) for x in rows[-1]]],closed=True); p.colfn=None; p.done('paper_bag',COL,0,35)
    p=Q(); p.boxc((0,0,.07),(.072,.012,.145),'e2503f',.012); p.boxc((0,-.0065,.075),(.062,.004,.118),'bfe6f2',.002); p.ballc((0,-.009,.10),.010,'5fd07a',7,4); p.done('phone',COL,0)
    p=Q(); lathe(p,[(.150,.0),(.152,.05),(.130,.115),(.07,.150),(.01,.158)],'4fb3e8',14); p.sheet([[(V((sin(rad(a))*r*.98,-cos(rad(a))*r-(.02 if r>.16 else 0),.012-(r-.15)*.12)),{}) for a in(-58,-30,0,30,58)] for r in(.140,.20,.245)],flip=False); p.sheet([[(V((sin(rad(a))*r*.98,-cos(rad(a))*r-(.02 if r>.16 else 0),.002-(r-.15)*.12)),{}) for a in(-58,-30,0,30,58)] for r in(.140,.20,.245)],flip=True); n=len(p.v)-30; p.c[n:]=[C('e2503f') if not isinstance(p.c[0],tuple) or len(p.c[0])==3 else (*C('e2503f'),1.)]*30; p.ballc((0,0,.160),.018,'ffd23f',7,4); p.button((0,-.142,.075),.032,'ffd23f',RX(74),4,9); p.done('cap',COL,0)
    p=Q(); p.tubec([(0,.05,0),(0,-.55,.0)],.014,'c98a4a',6); p.tubec([(cos(tau*i/14)*.14,-.69+sin(tau*i/14)*.14,0) for i in range(15)],.012,'4fb3e8',5); [p.tubec([(cos(a)*.13,-.69+sin(a)*.13,0),(cos(a)*.08,-.69+sin(a)*.08,-.13),(0,-.69,-.20)],.005,'fffaf0',3,2) for a in(tau*i/8 for i in range(8))]; p.done('net',COL,0)
    p=Q(); p.tubec([(0,0,0),(.0,-.02,-.45)],.004,'fffaf0',3)
    p.tubec([(0,-.02,-.45),(.01,-.02,-.60),(.03,-.02,-.72)],.006,'fffaf0',4,2); [p.ballc((s*.022+.01+i*.004,-.02,-.50-i*.045),(.030-.002*i,.006,.030),['f49ac1','ff7aa8'][i%2],6,4,RY(s*35)) for i in range(5) for s in(-1,1)]; p.done('feather',COL,0)
    p=Q(); p.tubec([(cos(tau*i/12)*.080,sin(tau*i/12)*.075,.0) for i in range(13)],.028,'e2503f',7); p.tubec([(.03,-.075,-.01),(.05,-.105,-.07),(.045,-.10,-.14)],[.026,.032,.03],'e2503f',6,2); [p.ballc((.045+(i-1)*.02,-.10,-.165),.011,'fffaf0',5,3) for i in range(3)]; p.done('scarf',COL,0)
    # a sandwich, two triangles of bread with green, red and yellow between them; and Mom's hero cape, hanging from her neck
    p=Q()
    def slab(z,h,k,col):
        t=[(-.105*k,-.055*k),(.105*k,-.055*k),(0,.085*k)]; o=p.col; p.col=C(col); a=[p.vert(V((x,y,z)),{}) for x,y in t]; b=[p.vert(V((x,y,z+h)),{}) for x,y in t]; p.face(a[::-1]); p.face(b); [p.face([a[i],a[(i+1)%3],b[(i+1)%3],b[i]]) for i in range(3)]; p.col=o
    for z,h,k,c in((0,.022,1.,'e8bd7c'),(.022,.010,1.12,'7cc04e'),(.032,.012,.98,'e2503f'),(.044,.010,1.08,'ffc93c'),(.054,.022,1.,'e8bd7c')): slab(z,h,k,c)
    p.done('sandwich',COL,0)
    p=Q(); rows=[]
    for i in range(9):
        t=i/8; w=lerp(.10,.34,t**.7); rows.append([(V((w*(j/6-1),.10+.17*t+.05*t*cos(j*1.57)-.03*(1-abs(j/6-1)),-.78*t)),{}) for j in range(13)])
    p.col=C('e2503f'); p.sheet(rows,flip=True); p.sheet([[(q+V((0,.006,0)),w) for q,w in r] for r in rows],flip=False); p.tubec([(-.10,.10,0),(-.07,-.03,-.03),(0,-.085,-.05),(.07,-.03,-.03),(.10,.10,0)],.016,'ffc93c',6,2); p.ballc((0,-.10,-.052),(.030,.014,.030),'ffc93c',10,6); p.done('cape',COL,0)
# ---- presents
def jar():
    p=Q(); lathe(p,[(.10,0),(.155,.02),(.168,.08),(.168,.24),(.13,.305),(.125,.33)],lambda v:mix('a81f3c','e8505a',v.z*3.2),16); lathe(p,[(.150,.318),(.153,.33),(.140,.365),(.02,.375)],'fffaf0',14); [p.ballc((cos(a)*.152,sin(a)*.152,.322),(.035,.035,.022),'fffaf0' if i%2 else 'e2503f',5,3) for i,a in enumerate(tau*i/14 for i in range(14))]
    p.tubec([(cos(tau*i/12)*.138,sin(tau*i/12)*.138,.312) for i in range(13)],.012,'c98a4a',4); [p.boxc((0,s*.166,.155),(.15,.02,.12),'fffaf0',.01) for s in(-1,1)]; [p.ballc((0,s*.178,.155),(.032,.008,.032),'e2503f',7,4) for s in(-1,1)]; p.ballc((0,-.12,.374),(.05,.03,.004),'e2503f',6,3); p.done('jar',COL,0)
def pumpkin():
    p=Q(); lathe(p,[(.04,.0),(.17,.02),(.27,.12),(.28,.22),(.22,.33),(.10,.385),(.03,.365)],lambda v:mix('e07a1f','ffb04a',v.z*2.6),24,shape=lambda a,h:1+.075*abs(cos(a*4))-.04); p.tubec([(0,0,.35),(.01,0,.43),(.06,.0,.48)],[.035,.028,.024],'5a8a3a',6,2); p.ballc((.11,.02,.40),(.09,.06,.012),'6bb04f',7,4,RY(12)); p.done('pumpkin',COL,0,70)
# ---- the cake
def cake():
    p=Q(); lathe(p,[(.10,-.010),(.215,-.004),(.222,.004),(.21,.004),(.01,.001)],'ffffff',22); lathe(p,[(.217,-.002),(.225,.004),(.219,.006)],'4fb3e8',22); p.done('cake_plate',COL,0)
    H=.085
    for i,(r,base,ice,dot) in enumerate(((.165,'fff3d6','f59ab5','ffffff'),(.125,'f59ab5','fffaf0','e2503f'),(.085,'fffaf0','8fd0e6','ffd23f'))):
        p=Q(); lathe(p,[(.01,0),(r,.0),(r,H-.012),(r*.97,H),(.01,H)],base,22); n=22; lathe(p,[(r*1.02,H*.62),(r*1.035,H*.74),(r*1.02,H*.99),(r*.95,H*1.045),(.01,H*1.04)],ice,n,shape=None)
        for j in range(11): a=tau*j/11; p.ballc((cos(a)*r*1.02,sin(a)*r*1.02,H*(.56 if j%2 else .48)),(r*.13,r*.13,H*.24),ice,5,4)
        for j in range(12): a=tau*(j+.5)/12; p.ballc((cos(a)*r*1.02,sin(a)*r*1.02,.010),.012,dot,5,3)
        if i<2: [p.ballc((cos(a)*r*1.02,sin(a)*r*1.02,H*.3),(.010,.010,.010),dot,4,3) for a in(tau*(j+.25)/8 for j in range(8))]
        p.done(f'cake_{i}',COL,0)
    p=Q(); p.ballc((0,0,.020),.021,'d6343f',9,6); p.ballc((-.007,-.009,.031),.005,'ff9aa6',5,3); p.tubec([(0,0,.038),(.006,0,.060),(.016,0,.068)],.0025,'5a8a3a',4,2); p.done('cherry',COL,0)
    p=Q(); lathe(p,[(.004,.0),(.036,.002),(.038,.012),(.024,.022),(.027,.030),(.014,.041),(.015,.046),(.001,.062)],'fffaf0',12,shape=lambda a,h:1+.10*cos(a*6+h*70)); p.done('cream',COL,0)
    p=Q(); p.colfn=lambda v:C('ff7aa8' if sin(v.z*190+math.atan2(v.y,v.x))>0 else 'fffaf0'); p.loft([((0,0,z),V((.0075,0,0)),V((0,.0075,0)),{}) for z in(0,.02,.04,.06,.08)],8,2); p.colfn=None; p.tubec([(0,0,.08),(0,0,.092)],.0015,'4a4458',3); p.done('candle',COL,0)
    p=Q(); lathe(p,[(.001,.094),(.008,.103),(.010,.111),(.005,.126),(.001,.138)],lambda v:mix('ff9a2e','fff3a8',1-(v.z-.096)*26),8); p.done('flame',COL,0)
    p=Q(); p.ballc((0,-.004,0),(.022,.004,.018),'c96a86',10,5); [p.ballc((s*.009,-.008,.002),(.005,.002,.004),'8a3f58',5,3) for s in(-1,1)]; [p.tubec([(s*.03,-.004,z),(s*.062,.004,z*1.6)],.0016,'c96a86',3) for s in(-1,1) for z in(-.006,.004)]; p.done('nose_print',COL,0)
for f in(button,marker,mouse,pothole,bump,ramp,wheel_farm,tractor,haycart,plough,snowman,wool,gadgets,held,jar,pumpkin,cake): f()
if os.environ.get('EXPORT'): export_kit(COL,ROOT+'/blender/export/things.glb')
