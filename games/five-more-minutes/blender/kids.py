"""Four schoolmates for level 6: one skeleton, one mesh each, vertex colours."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/five-more-minutes/blender/kit.py').read()); COL='COL_Kid'; wipe(COL)
S=lambda t,k=1,o=0.: sin(tau*(t*k+o)); SD=((1,'L'),(-1,'R')); HC=V((0,0,.90)); HR=V((.185,.175,.185))
B={'root':(None,(0,0,0),(0,0,.1)),'hips':('root',(0,0,.36),(0,0,.46)),'chest':('hips',(0,0,.46),(0,0,.68)),'head':('chest',(0,0,.71),(0,0,1.0))}
for s,n in SD: B[f'arm_{n}']=('chest',(s*.115,0,.635),(s*.215,0,.40)); B[f'leg_{n}']=('hips',(s*.062,0,.36),(s*.062,0,.04))
ARM=armature('ARM_Kid',B,COL); H={'head':1.}
def kid(i,skin,hair,top,low,shoe,style):
    m=P(); K=lambda c,k=1.:C(c,k)
    def ball(c,r,col,w,seg=10,rings=7,rot=None): m.col=K(col); m.ball(c,r,seg,rings,w,(0,0,.01,.01),rot)
    def tube(p,r,col,w,seg=7,sub=1): m.tube(p,r,seg,w,(0,0,.01,.01),sub,K(col))
    # body
    m.col=K(top); m.loft([((0,0,.37),V((.118,0,0)),V((0,.090,0)),{'hips':1}),((0,0,.46),V((.116,0,0)),V((0,.088,0)),{'hips':.5,'chest':.5}),((0,0,.60),V((.112,0,0)),V((0,.082,0)),{'chest':1}),((0,0,.68),V((.060,0,0)),V((0,.055,0)),{'chest':1})],12,1)
    if style in('dress',): m.col=K(top); m.loft([((0,0,.46),V((.118,0,0)),V((0,.092,0)),{'hips':1}),((0,0,.24),V((.185,0,0)),V((0,.165,0)),{'hips':1}),((0,0,.25),V((.12,0,0)),V((0,.10,0)),{'hips':1})],14,1,(0,0,.01,.01),False,False)
    else: ball((0,0,.37),(.122,.096,.07),low,{'hips':1},12,6)
    if style=='glasses': tube([(-.05,-.095,.62),(-.045,-.10,.52)],.010,'ffffff',{'chest':1},5); tube([(.05,-.095,.62),(.045,-.10,.52)],.010,'ffffff',{'chest':1},5); ball((0,.07,.68),(.10,.06,.05),top,{'chest':1},9,5)
    if style=='braid': [tube([(s*.06,-.085,.66),(s*.065,-.098,.54),(s*.06,-.10,.44)],.017,low,{'chest':1},5) for s in(-1,1)]; ball((0,-.085,.50),(.075,.03,.06),low,{'chest':1},8,5)
    tube([(0,0,.66),(0,0,.76)],.045,skin,{'chest':.5,'head':.5},8)
    for s,n in SD:
        A_={f'arm_{n}':1}; L={f'leg_{n}':1}; a,b=V(B[f'arm_{n}'][1]),V(B[f'arm_{n}'][2]); tube([a,a+(b-a)*.48],[.046,.050],top,A_); tube([a+(b-a)*.40,b],[.034,.030],skin,A_); ball(b+(b-a)*.10,(.040,.034,.044),skin,A_,8,6)
        x=s*.062; tube([(x,0,.37),(x,0,.22)],[.060,.062],low if style!='dress' else 'ffffff',L); tube([(x,0,.24),(x,0,.07)],[.040,.038],skin if style!='dress' else 'ffffff',L); ball((x,-.022,.045),(.052,.085,.045),shoe,L,9,6); tube([(x,0,.10),(x,0,.13)],.044,'ffffff',L)
    # head
    ball(HC,HR,skin,H,18,12); [ball((s*.182,.01,.885),(.026,.035,.042),skin,H,7,5) for s in(-1,1)]
    def on(x,z,l=0.): X,Z=x/HR.x,z/HR.z; q=math.sqrt(max(.02,1-X*X-Z*Z)); return HC+V((x,-HR.y*q-l,z))
    for s in(-1,1): ball(on(s*.066,-.005),(.041,.016,.050),'fffdf8',H,10,6); ball(on(s*.062,-.008,.010),(.026,.012,.034),'2e1a12',H,9,6); ball(on(s*.054,.010,.021),(.009,.006,.011),'ffffff',H,5,4); tube([on(s*.036,.066,.004),on(s*.068,.076,.004),on(s*.100,.064,.004)],.0085,C(hair,.8) if 0 else hair,H,5); ball(on(s*.108,-.052),(.027,.012,.018),'ff9a86',H,7,4)
    ball(on(0,-.040,.006),(.017,.015,.014),skin,H,6,5); tube([on(-.048,-.072,.002),on(-.026,-.092,.002),on(0,-.098,.002),on(.026,-.092,.002),on(.048,-.072,.002)],.0085,'8a2f2a',H,5)
    ball(HC+V((0,.022,.030)),(.198,.182,.176),hair,H,16,10) if style!='x' else 0
    # the hair ball is cut open for the face by a fringe that ends above the eyebrows
    if style=='short': [ball(HC+V((cos(a)*.11,-.02+sin(a)*.10,.165)),(.065,.065,.045),hair,H,7,5) for a in[k*.9 for k in range(7)]]
    if style=='dress': [ball((s*.150,.05,1.055),(.075,.075,.075),hair,H,10,7) for s in(-1,1)]; [tube([(s*.118,.04,1.02),(s*.135,.045,1.035)],.050,'4fb3e8',H,8) for s in(-1,1)]
    if style=='glasses': [tube([on(s*.066+cos(tau*k/12)*.050,-.005+sin(tau*k/12)*.050,.026) for k in range(13)],.0065,'e8463c',H,5) for s in(-1,1)]; tube([on(-.018,.0,.028),on(.018,.0,.028)],.006,'e8463c',H,5); [ball(HC+V((x,-.10,.155)),(.060,.05,.045),hair,H,7,5,RY(x*200)) for x in(-.07,0,.07)]
    if style=='braid': tube([HC+V((.02,.17,-.02)),HC+V((.05,.215,-.12)),HC+V((.04,.21,-.24)),HC+V((.05,.20,-.34))],[.055,.050,.040,.018],hair,H,8,2); ball(HC+V((.05,.20,-.33)),(.035,.035,.030),'ffcf4a',H,7,5); tube([HC+V((-.198,.02,.06)),HC+V((-.12,.0,.185)),HC+V((0,-.005,.216)),HC+V((.12,.0,.185)),HC+V((.198,.02,.06))],.017,'ff6fb5',H,6)
    return m
SPEC=[('8a5a3c','231512','e8463c','2f5fa8','ffffff','short'),('ffd6b0','c8602a','ffcf4a','ffcf4a','e8463c','dress'),('fbc9a2','e8b85a','58b947','7a6248','4f8fe0','glasses'),('d99a6c','2c1a14','fff3d6','8a5be0','ff8a1f','braid')]
objs=[]
for i,sp in enumerate(SPEC):
    m=kid(i,*sp)
    # open the hair ball over the face: drop its triangles in front of and below the hairline
    hc=C(sp[1]); keep=[k for k,f in enumerate(m.f) if not (all(abs(m.c[v][0]-hc[0])+abs(m.c[v][1]-hc[1])+abs(m.c[v][2]-hc[2])<1e-4 for v in f) and (lambda q:q.y<-.045 and q.z<HC.z+.088 and abs(q.x)<.172 and q.y>-.2)(sum((m.v[v] for v in f),V((0,0,0)))/len(f)) and max((m.v[v]-m.v[f[0]]).length for v in f)>.035)]
    m.f=[m.f[k] for k in keep]; m.uv=[m.uv[k] for k in keep]; m.keep=set()
    used=sorted({v for f in m.f for v in f}); r_={v:k for k,v in enumerate(used)}; m.v=[m.v[v] for v in used]; m.w=[m.w[v] for v in used]; m.c=[m.c[v] for v in used]; m.f=[tuple(r_[v] for v in f) for f in m.f]
    objs.append(m.done(f'Kid{i}',COL,0,50))
bind(ARM,objs); check(objs,9000)
def run(t,k=1.):
    a=S(t); p={'@hips':(0,0,.035*abs(S(t,1,.25))*k-.01),'hips':(6*k,0,a*6*k),'chest':(4*k,0,-a*9*k),'head':(-6*k,0,a*4*k)}
    for s,n in SD: q=S(t,1,0 if s>0 else .5); p[f'leg_{n}']=(-q*46*k,0,0); p[f'arm_{n}']=(q*52*k-6,s*(10+8*k),0)
    return p
def idle(t): b=S(t); return {'chest':(b*1.5,0,0),'head':(b*2,S(t,1,.2)*5,S(t,1,.1)*12),'arm_L':(0,-4+b*2,0),'arm_R':(0,4-b*2,0)}
def five(t): k=smooth(t,0,.25)*(1-smooth(t,.75,1)); p=run(t*2%1.,.7); p['arm_R']=(-165*k+p['arm_R'][0]*(1-k),8,0); p['head']=(-8*k,0,0); return p
def talk(t): b=abs(S(t,2)); return {'@hips':(0,0,.045*b),'chest':(-4,0,S(t)*4),'head':(-16,S(t)*6,0),'arm_L':(-112+S(t)*6,-26,0),'arm_R':(-112+S(t)*6,26,0)}
def jump(t): b=abs(S(t,1)); return {'@hips':(0,0,.13*b),'chest':(-4,0,0),'head':(-8,0,S(t)*6),'arm_L':(-160+b*14,16,0),'arm_R':(-160+b*14,-16,0),'leg_L':(-14*b,0,0),'leg_R':(12*b,0,0)}
for n,fr,f,st in(('Idle',50,idle,3),('Walk',24,lambda t:run(t,.55),2),('Run',14,run,1),('Five',18,five,1),('Talk',30,talk,2),('Jump',18,jump,1)): clip(ARM,'AN_Kid_'+n,fr,f,True,st)
finish_clips(ARM)
exec(open(ROOT+'/blender/export_characters.py').read().replace("export_vertex_color='NONE'","export_vertex_color='ACTIVE'")); export_char('Kid')
