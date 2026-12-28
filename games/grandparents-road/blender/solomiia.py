exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/lib.py').read()); exec(open(ROOT+'/blender/face.py').read())
CLIPS=True; COL='COL_Solomiia'; wipe(COL)
# ---------------------------------------------------------------- atlas
sw=lambda i:((i+.3)/16,.02,(i+.7)/16,.042)
A=dict(head=(0,.5,.5,1),cord=(.5,.5,1,1),collar=(0,.25,.5,.5),hair=(.5,.25,.75,.5),fur=(.75,.25,.875,.5),inner=(.875,.25,1,.5),tights=(0,.125,.25,.25),boot=(.25,.125,.5,.25),iris=(.5,.125,.625,.25))
names=['skin','white','shine','dark','brow','lip','mouth','tongue','red','orange','yellow','berry','leaf','sole','lid','thread']
for i,n in enumerate(names): A[n]=sw(i)
col=dict(skin='ffcfa8',white='fffdf8',shine='ffffff',dark='2e1a12',brow='4a2a18',lip='b8543f',mouth='7a1f24',tongue='f07a78',red='e23b2e',orange='f5832a',yellow='ffc933',berry='c3172b',leaf='5d9a3a',sole='5a3318',lid='fbbf96',thread='c98a2b')
T=Canvas()
for i,n in enumerate(names): T.fill((i/16,0,(i+1)/16,.0625),hexc(col[n]))
skin=hexc(col['skin']); T.fill(A['head'],skin)
for du in(-.115,.115): T.ellipse(A['head'],(.75+du,.36),(.055,.075),hexc('ff8f7a'),1.,.75)
for du in(-.03,.0,.03,-.045,.045): pass
def cord(u,v,a):
    k=.5+.5*np.cos(u*tau*46); base=np.array(hexc('a9531f')); hi=np.array(hexc('cf7433')); lo=np.array(hexc('8c4318')); c=lo+(base-lo)*np.clip(k*2,0,1)[...,None]; return c+(hi-base)*np.clip(k*2-1,0,1)[...,None]
T.paint(A['cord'],cord); T.noise(A['cord'],.10,(3,9))
T.fill(A['collar'],hexc('fffaf0')); T.noise(A['collar'],.03,(2,2))
# collar is painted "unrolled": u = angle round the neck (front at .5), v = inner to outer edge. Brown and gold thread.
br,go,gr=hexc('8a4a1e'),hexc('d99a2b'),hexc('7f8f3a'); R=A['collar']; asp=3.4; AX=[0]
fx=lambda x:AX[0]+(x-AX[0])*1.45
fy=lambda y:.43+(y-.5)*.80
T.paint(R,lambda u,v,a:np.where((np.abs(v-.665+.05*np.abs(np.sin(u*pi*11)))<.022)[...,None],np.array(go),a))
def E(c,r,co,ang=0.): T.ellipse(R,(fx(c[0]),fy(c[1])),(r[0]*1.45,r[1]*.80),co,.15,1.,ang)
def ST(pts,w,c): T.stroke(R,[(fx(a),fy(b)) for a,b in pts],w,c,asp)
def flower(x,y): 
    AX[0]=x
    for k in range(5): E((x+cos(tau*k/5)*.011,y+sin(tau*k/5)*.075),(.0085,.055),go)
    E((x,y),(.007,.045),br)
def leaf(x,y,s=1): AX[0]=x; ST([(x-.012*s,y-.12),(x+.012*s,y+.12)],.012,br); E((x+.012*s,y+.02),(.007,.06),gr); E((x-.010*s,y+.06),(.007,.06),go)
def squirrel(x,y,s):
    AX[0]=x
    E((x,y),(.014,.11),br); E((x+.012*s,y+.15),(.010,.07),br); ST([(x+.010*s,y+.2),(x+.012*s,y+.26)],.02,br)
    ST([(x-.012*s,y-.08),(x-.030*s,y),(x-.030*s,y+.14),(x-.021*s,y+.2)],.05,go); ST([(x-.012*s,y-.08),(x-.030*s,y),(x-.030*s,y+.14)],.018,br); E((x+.018*s,y+.01),(.006,.045),go); E((x+.015*s,y+.17),(.002,.014),(1,1,1))
squirrel(.43,.45,1); squirrel(.57,.45,-1)
for x in(.5,.33,.67,.17,.83,.04,.96): flower(x,.5)
for x in(.25,.75,.10,.90): leaf(x,.5)
def hair(u,v,a):
    s=.5+.25*np.sin(u*tau*17+np.sin(v*5)*.7)+.25*np.sin(u*tau*41+1.3); c=np.array(hexc('4a2814'))+(np.array(hexc('7c4826'))-np.array(hexc('4a2814')))*s[...,None]
    g=np.exp(-((v-.78)/.07)**2)*(.35+.65*s); return c+(np.array(hexc('c08350'))-c)*(g*.55)[...,None]
T.paint(A['hair'],hair)
T.paint(A['fur'],lambda u,v,a:np.array(hexc('9a5426'))+(np.array(hexc('4b2511'))-np.array(hexc('9a5426')))*np.clip((v-.62)*3.2,0,1)[...,None]); T.noise(A['fur'],.22,(2,14))
T.paint(A['inner'],lambda u,v,a:np.array(hexc('ffe3c2'))+(np.array(hexc('f3b98c'))-np.array(hexc('ffe3c2')))*np.clip(1-v*1.6,0,1)[...,None]); T.noise(A['inner'],.10,(2,12))
T.fill(A['tights'],hexc('fbf7f2')); T.paint(A['tights'],lambda u,v,a:a*(1-.05*(.5+.5*np.cos(u*tau*26)))[...,None])
T.paint(A['boot'],lambda u,v,a:np.array(hexc('b8742f'))*(.86+.24*v)[...,None]); T.noise(A['boot'],.06,(6,6))
T.fill(A['iris'],hexc('3a1d10')); T.ellipse(A['iris'],(.5,.5),(.5,.5),hexc('5a2f18'),.35); T.ellipse(A['iris'],(.5,.34),(.36,.26),hexc('8a4e26'),1.); T.ellipse(A['iris'],(.5,.54),(.27,.27),hexc('1a0b06'),.12)
IMG=T.image('T_Solomiia_BC'); MAT=material('MAT_Solomiia',IMG,.72,double=True); MATB=material('MAT_Solomiia_Boots',IMG,.38,double=True)

# ---------------------------------------------------------------- skeleton (metres, facing -Y, +X is her left)
HC=V((0,-.005,.93)); HR=V((.205,.19,.205))
B={'root':(None,(0,0,0),(0,0,.1)),'hips':('root',(0,0,.36),(0,0,.44)),'spine':('hips',(0,0,.44),(0,0,.56)),'chest':('spine',(0,0,.56),(0,0,.68)),'neck':('chest',(0,0,.68),(0,0,.745)),'head':('neck',(0,0,.745),(0,0,1.0)),
 'hair_B1':('head',(0,.15,.86),(0,.17,.70)),'hair_B2':('hair_B1',(0,.17,.70),(0,.17,.50))}
for s,n in((1,'L'),(-1,'R')):
    B[f'ear_{n}']=('head',(s*.115,0,1.105),(s*.16,0,1.28)); B[f'hair_{n}']=('head',(s*.19,.03,.86),(s*.19,.03,.60))
    B[f'arm_upper_{n}']=('chest',(s*.095,0,.655),(s*.185,0,.555)); B[f'arm_lower_{n}']=(f'arm_upper_{n}',(s*.185,0,.555),(s*.262,0,.468)); B[f'hand_{n}']=(f'arm_lower_{n}',(s*.262,0,.468),(s*.30,0,.425))
    B[f'leg_upper_{n}']=('hips',(s*.058,0,.35),(s*.060,-.004,.205)); B[f'leg_lower_{n}']=(f'leg_upper_{n}',(s*.060,-.004,.205),(s*.062,.004,.07)); B[f'foot_{n}']=(f'leg_lower_{n}',(s*.062,.004,.07),(s*.062,-.09,.02))
    B[f'skirt_{n}']=('hips',(s*.08,0,.45),(s*.19,0,.27))
B['skirt_F']=('hips',(0,-.07,.45),(0,-.17,.27)); B['skirt_B']=('hips',(0,.07,.45),(0,.17,.27))
ARM=armature('ARM_Solomiia',B,COL)

def surf(x,z,l=0.,HC=HC,HR=HR):
    k=z/HR.z; w=1+.075*math.exp(-((k+.38)/.38)**2)-.02*max(0,k); X=x/(HR.x*w); q=1-X*X-k*k
    if q<=0: # wrap past the outline
        r=math.sqrt(X*X+k*k); X/=r; k/=r; q=0
    y=math.sqrt(q); n=V((X/HR.x,-y/HR.y,k/HR.z)).normalized(); return HC+V((X*HR.x*w,-HR.y*w*y,k*HR.z))+n*l
def headshape(d): return 1.
objs=[]
# head (cheeky round shape) + ears + neck
m=Mesh(); H={'head':1.}; rows=[]
for i in range(1,17):
    p=pi*i/17; row=[]
    for j in range(28):
        a=tau*j/28; k=-cos(p); w=1+.075*math.exp(-((k+.38)/.38)**2)-.02*max(0,k); row.append((HC+V((HR.x*w*sin(p)*cos(a),HR.y*w*sin(p)*sin(a),HR.z*k)),H))
    rows.append(row)
ids=m.grid(rows,A['head'],True); m.cap(ids[0],HC-V((0,0,HR.z)),H,A['skin'][:2],True); m.cap(ids[-1],HC+V((0,0,HR.z)),H,A['skin'][:2])
m.loft([((0,.01,.67),V((.045,0,0)),V((0,.042,0)),{'chest':.7,'neck':.3}),((0,.005,.76),V((.042,0,0)),V((0,.04,0)),{'neck':.4,'head':.6})],12,2,A['skin'],False,False)
objs.append(m.build('SM_Solomiia_Head',COL,MAT))
# hands (mitten + thumb) in the same skin object family
m=Mesh()
for s,n in((1,'L'),(-1,'R')):
    W={f'hand_{n}':1.}; d=V((s*.66,0,-.75)); q=V((0,0,1)).rotation_difference(d).to_matrix(); m.ball(V((s*.283,-.004,.444)),(.030,.024,.038),12,8,W,A['skin'],q); m.ball(V((s*.268,-.030,.446)),(.012,.012,.022),8,6,W,A['skin'],q)
objs.append(m.build('SM_Solomiia_Hands',COL,MAT))
# tights
m=Mesh()
for s,n in((1,'L'),(-1,'R')):
    U,L,F=f'leg_upper_{n}',f'leg_lower_{n}',f'foot_{n}'; r=lambda q:(V((q,0,0)),V((0,q,0)))
    m.loft([((s*.054,0,.37),*r(.060),{'hips':.6,U:.4}),((s*.058,0,.30),*r(.055),{U:1}),((s*.060,-.002,.235),*r(.046),{U:.85,L:.15}),((s*.060,-.004,.205),*r(.044),{U:.5,L:.5}),((s*.060,-.003,.175),*r(.043),{U:.15,L:.85}),((s*.061,.002,.11),*r(.040),{L:1})],14,2,A['tights'],True,False)
objs.append(m.build('SM_Solomiia_Tights',COL,MAT))
# ankle boots
m=Mesh()
for s,n in((1,'L'),(-1,'R')):
    L,F=f'leg_lower_{n}',f'foot_{n}'; r=lambda x,y=None:(V((x,0,0)),V((0,y or x,0)))
    m.loft([((s*.062,.004,.150),*r(.047),{L:1}),((s*.062,.004,.154),*r(.057),{L:1}),((s*.062,.004,.135),*r(.057),{L:1}),((s*.062,.004,.100),*r(.051),{L:.8,F:.2}),((s*.062,-.002,.070),*r(.053,.060),{L:.3,F:.7}),((s*.062,-.016,.045),*r(.056,.078),{F:1}),((s*.062,-.024,.020),*r(.058,.090),{F:1})],16,2,A['boot'],False,False)
    m.loft([((s*.062,-.024,.022),*r(.061,.094),{F:1}),((s*.062,-.024,.002),*r(.060,.092),{F:1})],16,1,A['sole'])
objs.append(m.build('SM_Solomiia_Boots',COL,MATB))
# corduroy dress: gathered waist, flared rippled skirt, long puffy sleeves
m=Mesh(); r=lambda x,y:(V((x,0,0)),V((0,y,0)))
m.loft([((0,.004,.700),*r(.052,.046),{'chest':.8,'neck':.2}),((0,.004,.678),*r(.092,.066),{'chest':1}),((0,.003,.640),*r(.118,.084),{'chest':1}),((0,0,.560),*r(.116,.088),{'chest':.5,'spine':.5}),((0,0,.490),*r(.104,.084),{'spine':.7,'hips':.3}),((0,0,.462),*r(.100,.082),{'hips':1})],24,2,(.5,.75,1,1),False,False)
def skw(a):
    d={'skirt_L':max(0,cos(a))**2,'skirt_R':max(0,-cos(a))**2,'skirt_B':max(0,sin(a))**2,'skirt_F':max(0,-sin(a))**2}; return d
rows=[]; S=48
for i,(z,x,k) in enumerate([(.470,.100,0),(.466,.112,.1),(.446,.128,.25),(.415,.150,.45),(.375,.174,.7),(.335,.196,.9),(.300,.212,1),(.284,.217,1),(.282,.209,1),(.300,.200,1)]):
    row=[]
    for j in range(S):
        a=tau*j/S; f=1+(.045*k+.02*(k<.3))*cos(a*12)+.02*k*cos(a*5+1); w=mixw({'hips':1.},skw(a),smooth(k)); row.append((V((x*f*cos(a),x*.93*f*sin(a),z+.006*k*cos(a*12))),w))
    rows.append(row)
m.grid(rows,(.5,.5,1,.75),True)
# waistband
m.loft([((0,0,.478),*r(.107,.089),{'hips':1}),((0,0,.470),*r(.111,.093),{'hips':1}),((0,0,.458),*r(.109,.091),{'hips':1})],24,2,(.5,.5,1,.53),False,False)
for s,n in((1,'L'),(-1,'R')):
    U,L,HN=f'arm_upper_{n}',f'arm_lower_{n}',f'hand_{n}'; d=V((s*.09,0,-.10)).normalized(); u=V((0,1,0)); v=d.cross(u); P=lambda t:V((s*.088,0,.660))+(V((s*.262,0,.468))-V((s*.088,0,.660)))*t
    K=[(-.06,.040,{'chest':1}),(.10,.052,{'chest':.45,U:.55}),(.28,.050,{U:1}),(.46,.045,{U:.8,L:.2}),(.52,.044,{U:.5,L:.5}),(.58,.044,{U:.2,L:.8}),(.78,.050,{L:1}),(.93,.044,{L:1}),(.98,.033,{L:1}),(1.05,.038,{L:.8,HN:.2}),(1.06,.030,{L:.7,HN:.3})]
    m.loft([(P(t),u*q,v*q,w) for t,q,w in K],16,2,(.5,.75,.8,1),False,False)
objs.append(m.build('SM_Solomiia_Dress',COL,MAT))
# large white scalloped collar
m=Mesh(); rows=[]; S=66; prof=[(.050,.722),(.066,.722),(.092,.708),(.120,.682),(.146,.648),(.160,.622)]
for i,(q,z) in enumerate(prof+[(.158,.616),(.140,.640)]):
    row=[]
    for j in range(S+1):
        a=pi/2+tau*j/S; ed=clamp((i-3)/2); sc=1+ed*.085*abs(sin((j/S)*pi*11))-.045*ed; x=q*sc*cos(a)*1.0; y=q*sc*sin(a)*(.86 if i>1 else .93); f=max(0,-sin(a)); row.append((V((x,y+.003-.012*f*ed,z-.018*ed*f+.010*ed*abs(cos(a)))),{'chest':1. if i>1 else .6,'neck':0. if i>1 else .4}))
    rows.append(row)
m.grid(rows,A['collar']); objs.append(m.build('SM_Solomiia_Collar',COL,MAT))
# hair: cap with a straight fringe + long curtain with rounded ends
m=Mesh(); rows=[]; S=56; hc=HC+V((0,.012,.004)); hr=V((.224,.216,.222))
def edge(a): # a: angle from the front; returns lowest polar height (-1..1)
    return .46-.02*abs(cos(a*9))if abs(a)<rad(62) else lerp(.46,-.35,smooth(abs(a),rad(62),rad(80)))
for i in range(1,12):
    t=i/11; row=[]
    for j in range(S):
        a=tau*j/S; fa=(a+pi/2+pi)%tau-pi; lo=edge(fa); p=lerp(.0,math.acos(lo),t**.9); f=1+.012*cos(a*14)*t; b=.012*smooth(t,.7,1)*(abs(fa)<rad(66)); row.append((hc+V((hr.x*sin(p)*cos(a)*f*(1+b),hr.y*sin(p)*sin(a)*f*(1+b),hr.z*cos(p))),H))
    rows.append(row)
ids=m.grid(rows,(A['hair'][0],1*A['hair'][3],A['hair'][2],A['hair'][1]+.10),True); m.cap(ids[0],hc+V((0,0,hr.z)),H,(.6,.49),True)
# inner edge of the fringe so it reads thick
rows=[]; S=52; Z=[(1.00,.196,0),(.955,.221,0),(.90,.2295,.0),(.83,.234,.15),(.76,.230,.45),(.69,.222,.75),(.62,.212,1),(.56,.203,1.3),(.515,.196,1.6),(.50,.182,1.7)]
for i,(z,q,k) in enumerate(Z):
    row=[]
    for j in range(S+1):
        a=rad(-28)+(pi+rad(56))*j/S; e=j/S; lock=abs(sin(e*pi*9)); en=smooth(k,.9,1.6); f=1+.022*en*lock+.010*cos(a*22); x,y=q*cos(a)*f,q*.98*sin(a)*f+.014
        side=max(0,abs(cos(a))-.55)/.45; zz=z-(.035*lock-.02)*en+.055*side*en
        back=max(0,sin(a)); wL,wR=max(0,cos(a))**1.5,max(0,-cos(a))**1.5; c={'hair_L':wL,'hair_R':wR,'hair_B1':back*clamp(1.6-k),'hair_B2':back*clamp(k-.6)}; row.append((V((x,y,zz)),mixw(H,c,smooth(k/.9)))) 
    rows.append(row)
m.grid(rows,(A['hair'][0],A['hair'][3]-.02,A['hair'][2],A['hair'][1]))
objs.append(m.build('SM_Solomiia_Hair',COL,MAT,70))
# headband, flowers, berries, leaves
m=Mesh(); P=lambda t,l=0.:hc+V((sin(t)*(hr.x+.006+l),-.030-.010*cos(t),cos(t)*(hr.z+.006+l)))
m.tube([P(rad(q)) for q in range(-95,96,10)],.013,8,H,A['leaf'],1)
def bloom(t,c1,c2,s,y=-.0):
    c=P(rad(t),.008)+V((0,y-.012,0)); n=(V((sin(rad(t))*.9,-.75,cos(rad(t))*.9))).normalized(); u=n.orthogonal().normalized(); v=n.cross(u); M=Matrix((u,v,n)).transposed()
    for k in range(6): a=tau*k/6; m.ball(c+(u*cos(a)+v*sin(a))*s*.62,(s*.46,s*.30,s*.20),8,5,H,A[c1],M@Matrix.Rotation(a,3,'Z'))
    m.ball(c+n*s*.12,(s*.30,s*.30,s*.24),8,5,H,A[c2],M)
def leafm(t,ang,s=.045,y=0.):
    c=P(rad(t),.004)+V((0,y-.012,0)); n=V((sin(rad(t))*.8,-.8,cos(rad(t))*.8)).normalized(); u=n.orthogonal().normalized(); v=n.cross(u); d=u*cos(ang)+v*sin(ang); e=n.cross(d); m.ball(c+d*s*.8,(s*.75,s*.34,s*.10),8,5,H,A['leaf'],Matrix((d,e,n)).transposed())
def berry(t,y=0.,r=.013,l=.012): m.ball(P(rad(t),l)+V((0,y-.020,0)),r,8,6,H,A['berry'])
for t,a,b,s in((0,'orange','yellow',.050),(-21,'red','yellow',.043),(21,'yellow','orange',.043),(-62,'yellow','red',.042),(62,'red','yellow',.042),(-78,'orange','yellow',.034),(78,'orange','yellow',.034)): bloom(t,a,b,s)
for t,a in((-11,.5),(11,2.4),(-30,3.6),(32,.2),(-50,1.),(50,2.2),(-70,4.),(70,5.2),(0,4.6),(-88,3.),(88,0)): leafm(t,a)
for t,y in((-10,-.012),(-13,.008),(11,-.012),(14,.008),(-52,-.01),(52,-.01),(-49,.006),(49,.006),(-70,-.012),(70,-.012)): berry(t,y)
objs.append(m.build('SM_Solomiia_Headband',COL,MAT))
# fox ears
m=Mesh()
for s,n in((1,'L'),(-1,'R')):
    W={f'ear_{n}':1.}; b0=V((s*.118,.0,1.095)); tip=V((s*.172,.012,1.330)); ax=(tip-b0).normalized(); side=V((ax.z,0,-ax.x)); fr=V((0,-1,0))
    prof=[(0,.066,.034),(.18,.071,.036),(.40,.062,.031),(.62,.045,.023),(.82,.024,.014),(.94,.010,.007),(1.,.002,.002)]
    m.loft([(b0+(tip-b0)*t,side*w,-fr*d,W) for t,w,d in prof],14,2,A['fur'],True,True)
    rows=[]
    for t,w,d in [(.05,.040,.036),(.2,.050,.0385),(.4,.044,.033),(.6,.030,.025),(.78,.013,.0175),(.84,.003,.015)]:
        rows.append([(b0+(tip-b0)*t+side*w*q+fr*(d*sqrt_(1-(q*w/(max(w,.02)*1.55))**2)+.004),W) for q in(-1,-.6,-.2,.2,.6,1)])
    m.grid(rows,A['inner'])
objs.append(m.build('SM_Solomiia_Ears',COL,MAT))
# face
G=dict(ex=.079,ez=-.024,ew=.049,eh=.064,bul=.010,lash=.011,bz=.082,bh=.022,bw=.036,ba=.010,bt=.0125,mz=-.112,mw=.050,line=.0042,nose=(0,-.066,.0135))
EXPR=dict(
 giggle=dict(lid=.38,low=1.,smile=1.1,op=.85,oup=-.0,mw=1.05,tongue=.8,teeth=1.,brow=.6),
 triumph=dict(lid=.22,tilt=.55,brow=.55,bang=.45,smile=1.2,mw=1.2,op=.55,teeth=1.7,skew=.25),
 blink=dict(lid=1.))
f0=face_mesh(surf,G,dict(smile=.95,op=.30,teeth=1.2,tongue=.5,mw=.95),A); face=f0.build('SM_Solomiia_Face',COL,MAT,60,recalc=False); objs.append(face)
shapes(face,f0,{n:face_mesh(surf,G,p,A).v for n,p in EXPR.items()})
bind(ARM,objs); check(objs,20000)

# ---------------------------------------------------------------- clips (armature axes: +rx leans forward / swings a leg back)
S=lambda t,k=1,o=0.: sin(tau*(t*k+o))
def arms(up=0,out=0,bend=0,**kw): return kw
def run(t,look=False,hz=1):
    p={}; a=S(t); c=S(t,1,.25); bob=abs(S(t,1,.0))
    p['@hips']=(0,0,.040*abs(c)-.012); p['hips']=(9,a*5,a*9); p['spine']=(6,0,-a*8); p['chest']=(3,-a*3,-a*9); p['head']=(-13+abs(c)*4,a*3,a*7)
    for s,n in((1,'L'),(-1,'R')):
        q=S(t,1,0 if s>0 else .5); w=S(t,1,.25 if s>0 else .75)
        p[f'leg_upper_{n}']=(-q*50-10,0,0); p[f'leg_lower_{n}']=(max(0,-w)*0+18+max(0,S(t,1,(.0 if s>0 else .5)+.62))*78,0,0); p[f'foot_{n}']=(-q*18+6,0,0)
        p[f'arm_upper_{n}']=(q*58,s*24,0); p[f'arm_lower_{n}']=(-62-q*12,0,s*-8); p[f'hand_{n}']=(0,s*10,0)
        p[f'hair_{n}']=(20+S(t,2,.1)*9,s*-3+a*6,0); p[f'skirt_{n}']=(8,-s*(7+S(t,2,.2)*7),0)
    p['skirt_F']=(-14-S(t,2,.0)*12,0,0); p['skirt_B']=(22+S(t,2,.5)*10,0,0); p['hair_B1']=(26+S(t,2,.12)*12,a*7,0); p['hair_B2']=(14+S(t,2,-.05)*15,a*8,0)
    if look: p['chest']=(3,-a*3,-a*6+22); p['neck']=(0,0,28); p['head']=(-8,6,52); p['hair_B1']=(20+S(t,2,.12)*10,-14+a*7,0)
    return p
def idle(t):
    b=S(t); p={'@hips':(0,0,-.004+.004*b),'chest':(-2+b*1.5,0,S(t,1,.2)*2),'head':(b*-1.5,S(t,1,.1)*5,S(t,1,.35)*6),'hips':(0,S(t,1,.1)*-2,0),'hair_B1':(b*2,0,0),'skirt_B':(b*2,0,0),'skirt_F':(-b*2,0,0)}
    for s,n in((1,'L'),(-1,'R')): p[f'arm_upper_{n}']=(4+b*3,s*(30-b*3),0); p[f'arm_lower_{n}']=(-20-b*4,s*-6,0)
    return p
exec(open(ROOT+'/blender/person.py').read())

def flat(p): # sitting: the skirt lies on the legs
    p['skirt_F']=(-74,0,0); p['skirt_B']=(-10,0,0); p['skirt_L']=(-40,-8,0); p['skirt_R']=(-40,8,0); return p
def kseat(p,at=.19,up=-82,low=60): return flat(seat(p,.36,at,up,low))
def base(t,k=1.): b=S(t); return {'chest':(b*1.4,0,S(t,1,.2)*2*k),'head':(b*-1.5,S(t,1,.1)*5*k,S(t,1,.35)*8*k),'hair_B1':(b*2,0,0)}
def sit(t):
    p=base(t); p[f'foot_L']=(0,0,0)
    for s,n in SD: arm(p,n,(-26,s*22,0),(-40,0,s*-20))
    p=kseat(p); p['leg_lower_L']=(56+S(t,2)*14,0,0); p['leg_lower_R']=(56-S(t,2)*14,0,0); return p
def sing(t):
    b=S(t,2); p={'chest':(-4+b*2,b*3,S(t)*8),'head':(-8+b*3,S(t)*10,S(t)*6),'hair_B1':(b*6,S(t)*6,0)}
    for s,n in SD: arm(p,n,(-34-S(t,2,.25*s)*16,s*(2-b*6),0),(-54,s*-10,s*-8))
    return kseat(p)
def look(t):
    p={'chest':(6,0,S(t)*10),'head':(2,0,S(t)*8)}
    for s,n in SD: arm(p,n,(-66,s*10,0),(-80,0,s*-28))
    return kseat(p)
def gadget(t):
    k=abs(S(t,1)); p={'chest':(8+k*4,-6,-8),'head':(4+k*6,0,-10)}; arm(p,'L',(-30,10,0),(-46,0,-26)); arm(p,'R',(-62-16*k,-6,0),(-34+22*k,0,18)); return kseat(p)
def cheer(t):
    p={'chest':(-5,S(t)*4,0),'head':(-9,S(t,1,.1)*8,0),'@hips':(0,0,.03*abs(S(t,2))),'hair_B1':(abs(S(t,2))*16,0,0)}
    for s,n in SD: arm(p,n,(-12,s*(-84+S(t,2)*10),0),(0,s*(-24+S(t,2,.2)*22),0))
    return kseat(p)
def swing(p): # skirt and hair follow
    a=[p[f'leg_upper_{q}'][0] for q in 'LR']; p['skirt_F']=(min(a+[0])*.6-3,0,0); p['skirt_B']=(max(a+[0])*.6+4,0,0); return p
def walk(t):
    a=S(t); c=S(t,1,.25); p={'@hips':(0,0,.018*abs(c)-.008),'hips':(2,a*4,a*6),'chest':(0,-a*2,-a*7),'head':(-2,a*2,a*4),'hair_B1':(6+S(t,2,.1)*6,a*4,0),'hair_B2':(4+S(t,2,-.05)*6,a*4,0)}
    for s,n in SD: q=a*s; p[f'leg_upper_{n}']=(-q*30-3,0,0); p[f'leg_lower_{n}']=(8+max(0,S(t,1,(0 if s>0 else .5)+.62))*42,0,0); p[f'foot_{n}']=(-q*10+3,0,0); arm(p,n,(q*30,s*26,0),(-26-q*8,0,s*-6))
    return swing(p)
def carry(t):
    p=walk(t); p['chest']=(-3,0,0)
    for s,n in SD: arm(p,n,(-34,s*26,0),(-56,0,s*-10))
    return p
def push(t):
    p=walk(t); p['hips']=(8,0,S(t)*3); p['chest']=(4,0,0); p['head']=(-10,0,0)
    for s,n in SD: arm(p,n,(-58,s*20,0),(-26,0,s*-10))
    return p
def tiptoe(t):
    a=S(t); c=S(t,1,.25); p={'@hips':(a*.010,0,.030+.012*abs(c)),'hips':(5,a*3,0),'chest':(4,-a*3,0),'head':(-4,a*2,a*10),'hair_B1':(3,a*3,0)}
    for s,n in SD: q=a*s; l=max(0,S(t,1,(0 if s>0 else .5)+.62)); p[f'leg_upper_{n}']=(-q*17-10-l*14,0,0); p[f'leg_lower_{n}']=(12+l*50,0,0); p[f'foot_{n}']=(26,0,0); arm(p,n,(-34,s*24,0),(-58,0,s*-14))
    return swing(p)
def still(t):
    w=S(t,3); p={'@hips':(-.012+w*.004,0,.030),'hips':(3,w*1.5,0),'chest':(3,-w*2.5,0),'head':(-3,w*2,0)}
    for s,n in SD: arm(p,n,(-34,s*(24+w*3),0),(-58,0,s*-14))
    p['leg_upper_R']=(-2,0,0); p['leg_lower_R']=(4,0,0); p['foot_R']=(26,0,0); p['leg_upper_L']=(-52,0,0); p['leg_lower_L']=(66+w*3,0,0); p['foot_L']=(20,0,0); return swing(p)
def throw(t):
    u=smooth(t,0,.28)*(1-smooth(t,.32,.48)); d=smooth(t,.32,.52)*(1-smooth(t,.72,1)); p={'@hips':(0,-.03*d,-.02*u),'hips':(-4*u+8*d,0,18*u-14*d),'chest':(-8*u+12*d,0,20*u-18*d),'head':(-2,0,-24*u+20*d),'hair_B1':(14*d,0,0)}
    arm(p,'R',(60*u-104*d,30+20*u,0),(-70*u-10*d,0,0)); arm(p,'L',(-50*u+20*d,24,0),(-20,0,0))
    p['leg_upper_L']=(-22*u-8*d,0,0); p['leg_lower_L']=(24*u+6*d,0,0); p['leg_upper_R']=(12*d,0,0); p['leg_lower_R']=(8,0,0); return swing(p)
def dance(t):
    j=abs(S(t,1)); a=S(t); p={'@hips':(a*.03,0,.05*j-.02*(1-j)),'hips':(0,a*8,a*16),'chest':(-3,-a*8,a*6),'head':(-6,a*10,0),'hair_B1':(20*(1-j),-a*12,0),'hair_B2':(16*(1-j),-a*12,0)}
    for s,n in SD: arm(p,n,(-14,s*(-62+a*s*30),0),(-10,s*(-34+S(t,2,.2)*18),0)); p[f'leg_upper_{n}']=(-20*max(0,a*s),s*-5,0); p[f'leg_lower_{n}']=(36*max(0,a*s)+4,0,0)
    p=swing(p); p['skirt_L']=(0,-10*(1-j),0); p['skirt_R']=(0,10*(1-j),0); return p
def wave(t): p=idle(t); arm(p,'R',(-18,72-8*S(t,2),0),(-4,30-26*S(t,2,.1),0)); return p
def lie(t):
    b=S(t); p={'root':(-90,0,0),'@root':(0,0,.13),'chest':(b*1.5,0,0),'head':(10,8,14),'hair_B1':(-20,10,0),'hair_B2':(-10,0,0),'skirt_F':(0,0,0)}
    for s,n in SD: arm(p,n,(-6,s*20,0),(-26,0,s*-10))
    return p
def picnic(t): p=base(t); arm(p,'L',(-22,16,0),(-50,0,-24)); b=S(t); arm(p,'R',(-34+b*8,-14,0),(-74+b*18,0,28)); return kseat(p,.075,-84,10)
for n,fr,f,l,st in(('Idle',60,idle,1,4),('Sit',60,sit,1,3),('Sing',44,sing,1,2),('Look',60,look,1,4),('Gadget',26,gadget,1,2),('Cheer',26,cheer,1,1),('Walk',24,walk,1,2),('Carry',24,carry,1,2),('Push',24,push,1,2),('Tiptoe',34,tiptoe,1,2),('Still',40,still,1,2),('Throw',22,throw,0,1),('Dance',32,dance,1,2),('Wave',36,wave,1,2),('Lie',90,lie,1,6),('Picnic',60,picnic,1,4)): clip(ARM,'AN_Solomiia_'+n,fr,f,bool(l),st)
finish_clips(ARM); finish('Solomiia',MAT)
