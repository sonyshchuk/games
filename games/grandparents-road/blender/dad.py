"""Dad: broad, sturdy and a little round, full beard with grey, navy overshirt, charcoal jeans with cuffs, mustard sneakers. Same style, face system and skeleton as Mom."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/lib.py').read()); exec(open(ROOT+'/blender/face.py').read())
COL='COL_Dad'; wipe(COL); random.seed(9)
sw=lambda i:((i+.3)/16,.02,(i+.7)/16,.042)
A=dict(head=(0,.5,.5,1),shirt=(.5,.5,1,1),tee=(0,.25,.25,.5),jean=(.25,.125,.5,.5),hair=(.5,.25,.75,.5),beard=(.75,.25,1,.5),iris=(.5,.125,.625,.25),suede=(.625,.125,.75,.25),cuff=(.75,.125,.875,.25))
names=['skin','white','shine','dark','brow','lip','mouth','tongue','lid','button','sole','stripe','lace','leather','seam','ear']
for i,n in enumerate(names): A[n]=sw(i)
col=dict(skin='f2bf96',white='fffdf8',shine='ffffff',dark='23130d',brow='3a251a',lip='c0705c',mouth='7a1f24',tongue='f07a78',lid='e6ad86',button='d8dbe4',sole='fbfaf5',stripe='9aa0a8',lace='c98a2e',leather='a86a1e',seam='31436f',ear='eeb088')
T=Canvas()
for i,n in enumerate(names): T.fill((i/16,0,(i+1)/16,.0625),hexc(col[n]))
T.fill(A['head'],hexc(col['skin']))
for du in(-.11,.11): T.ellipse(A['head'],(.75+du,.40),(.05,.06),hexc('ef9a80'),1.,.45)
H=lambda h:np.array(hexc(h))
def weave(a0,a1,fu,fv):
    def f(u,v,a): k=.5+.25*np.sin(u*tau*fu)+.25*np.sin(v*tau*fv); return H(a0)+(H(a1)-H(a0))*k[...,None]
    return f
T.paint(A['shirt'],weave('1b2949','283b66',70,70)); T.noise(A['shirt'],.10,(3,3))
def tee(u,v,a):
    c=np.broadcast_to(H('1b2747'),a.shape).copy(); row=np.floor(v*20); d=((u*40+.5*(row%2))%1-.5)**2*.9+((v*20)%1-.5)**2; c[d<.022]=H('7486b3'); return c
T.paint(A['tee'],tee)
def denim(u,v,a): tw=.5+.5*np.sin((u*80+v*60)*tau); fade=np.exp(-((((u*2)%1)-.75)/.18)**2)*np.exp(-((v-.55)/.28)**2); c=H('33373f')+(H('474c56')-H('33373f'))*(.5+.35*tw)[...,None]; return c+(H('6b717c')-c)*(fade*.40)[...,None]
T.paint(A['jean'],denim); T.noise(A['jean'],.12,(2,2)); T.paint(A['cuff'],weave('8f959f','b4bac4',30,30))
def hair(grey,seed):
    rng=np.random.default_rng(seed); fr=[(rng.integers(30,95),rng.random()*tau) for _ in range(5)]
    def f(u,v,a):
        s=.5+.22*np.sin(u*tau*15+np.sin(v*5)*.7)+.22*np.sin(u*tau*37+1.3); c=H('2a1a12')+(H('4d3323')-H('2a1a12'))*s[...,None]; q=np.zeros(u.shape)
        for k,p in fr: q+=np.sin(u*tau*k+p+np.sin(v*7+p)*1.4)
        g=np.clip((q-1.1)*.9,0,1)*grey(u,v); return c+(H('b9b4ae')-c)*g[...,None]
    return f
side=lambda u,v:np.clip(np.exp(-((u-.53)/.10)**2)+np.exp(-((u-.97)/.10)**2),0,1)*np.clip(1.15-v*1.3,0,1)
T.paint(A['hair'],hair(side,3)); T.paint(A['beard'],hair(lambda u,v:np.clip(.35+.9*np.exp(-((u-.5)/.20)**2)*(1-v*.5),0,1),8))
def suede(u,v,a): return H('d99a2b')*(.93+.07*np.sin(u*40)*np.sin(v*36))[...,None]
T.paint(A['suede'],suede); T.noise(A['suede'],.12,(2,2))
T.fill(A['iris'],hexc('27150c')); T.ellipse(A['iris'],(.5,.34),(.36,.26),hexc('6a3d22'),1.); T.ellipse(A['iris'],(.5,.54),(.27,.27),hexc('120704'),.12)
MAT=material('MAT_Dad',T.image('T_Dad_BC'),.82,double=True)

HC=V((0,-.012,1.600)); HR=V((.166,.154,.180))
B={'root':(None,(0,0,0),(0,0,.12)),'hips':('root',(0,0,.90),(0,0,1.00)),'spine':('hips',(0,0,1.00),(0,0,1.15)),'chest':('spine',(0,0,1.15),(0,0,1.35)),'neck':('chest',(0,0,1.35),(0,0,1.445)),'head':('neck',(0,0,1.445),(0,0,1.68))}
SD=((1,'L'),(-1,'R'))
for s,n in SD:
    B[f'arm_upper_{n}']=('chest',(s*.205,0,1.325),(s*.330,0,1.095)); B[f'arm_lower_{n}']=(f'arm_upper_{n}',(s*.330,0,1.095),(s*.430,-.008,.890)); B[f'hand_{n}']=(f'arm_lower_{n}',(s*.430,-.008,.890),(s*.470,-.008,.800))
    B[f'leg_upper_{n}']=('hips',(s*.098,0,.88),(s*.104,-.006,.475)); B[f'leg_lower_{n}']=(f'leg_upper_{n}',(s*.104,-.006,.475),(s*.106,.006,.095)); B[f'foot_{n}']=(f'leg_lower_{n}',(s*.106,.006,.095),(s*.110,-.14,.03))
ARM=armature('ARM_Dad',B,COL); HD={'head':1.}; r=lambda x,y:(V((x,0,0)),V((0,y,0)))
# broad face: full cheeks, wide jaw, round chin
wid=lambda k:1+.085*math.exp(-((k+.42)/.40)**2)-.03*smooth(k,.4,1.)
def surf(x,z,l=0.):
    k=z/HR.z; w=wid(k); X=x/(HR.x*w); q=1-X*X-k*k
    if q<=0: rr=math.sqrt(X*X+k*k); X/=rr; k/=rr; q=0
    y=math.sqrt(q); n=V((X/HR.x,-y/HR.y,k/HR.z)).normalized(); return HC+V((X*HR.x*w,-HR.y*w*y,k*HR.z))+n*l
objs=[]
m=Mesh(); rows=[]
for i in range(1,17):
    p=pi*i/17; k=-cos(p); w=wid(k); rows.append([(HC+V((HR.x*w*sin(p)*cos(tau*j/28),HR.y*w*sin(p)*sin(tau*j/28),HR.z*k)),HD) for j in range(28)])
ids=m.grid(rows,A['head'],True); m.cap(ids[0],HC-V((0,0,HR.z)),HD,A['skin'][:2],True); m.cap(ids[-1],HC+V((0,0,HR.z)),HD,A['skin'][:2])
m.loft([((0,.012,1.30),*r(.082,.070),{'chest':1}),((0,.008,1.37),*r(.070,.064),{'chest':.4,'neck':.6}),((0,.004,1.47),*r(.068,.064),{'neck':.4,'head':.6})],14,3,A['skin'],False,False)
for s in(-1,1): m.ball((s*.170,.012,1.590),(.024,.036,.048),10,7,HD,A['ear']); m.ball((s*.186,.004,1.592),(.008,.020,.030),8,5,HD,A['lid'])
objs.append(m.build('SM_Dad_Head',COL,MAT))
m=Mesh()
for s,n in SD:
    W={f'hand_{n}':1.}; d=V((s*.41,0,-.91)); q=V((0,0,1)).rotation_difference(d).to_matrix(); m.ball(V((s*.456,-.008,.836)),(.036,.027,.058),12,8,W,A['skin'],q); m.ball(V((s*.436,-.042,.848)),(.016,.016,.034),8,6,W,A['skin'],q)
objs.append(m.build('SM_Dad_Hands',COL,MAT))
# T-shirt over a slightly round belly
TORSO=[(1.385,.078,.072,0.),(1.362,.120,.094,.002),(1.335,.182,.112,.002),(1.27,.210,.134,0.),(1.19,.216,.150,-.004),(1.10,.215,.166,-.012),(1.01,.210,.172,-.016),(.94,.200,.160,-.012),(.900,.188,.146,-.006)]
TW=lambda z:{'neck':.5,'chest':.5} if z>1.37 else {'chest':1.} if z>1.20 else {'chest':.45,'spine':.55} if z>1.08 else {'spine':.75,'hips':.25} if z>.98 else {'hips':1.}
m=Mesh(); m.loft([((0,y,z),*r(a,b),TW(z)) for z,a,b,y in TORSO],32,3,A['tee'],False,False); m.tube([(cos(tau*j/20)*.080,sin(tau*j/20)*.074,1.386+.012*sin(tau*j/20)) for j in range(21)],.010,6,{'neck':.5,'chest':.5},A['tee'],caps=False)
objs.append(m.build('SM_Dad_TShirt',COL,MAT))
# jeans and rolled cuffs
m=Mesh()
m.loft([((0,-.004,.965),*r(.196,.158),{'hips':1}),((0,0,.90),*r(.200,.150),{'hips':1}),((0,.004,.835),*r(.196,.138),{'hips':1}),((0,.004,.79),*r(.165,.105),{'hips':1})],28,3,(.25,.42,.5,.5),False,True)
for s,n in SD:
    U,L=f'leg_upper_{n}',f'leg_lower_{n}'; X=lambda z:s*(.106-.010*smooth(z,.5,.9))
    m.loft([((X(.89)*.92,.004,.89),*r(.100,.118),{'hips':.75,U:.25}),((X(.79),.002,.79),*r(.103,.114),{U:.85,'hips':.15}),((X(.66),0,.66),*r(.099,.106),{U:1}),((X(.54),-.004,.54),*r(.092,.098),{U:1}),((X(.48),-.005,.48),*r(.090,.095),{U:.6,L:.4}),((X(.42),-.002,.42),*r(.088,.092),{U:.15,L:.85}),((X(.28),.002,.28),*r(.085,.089),{L:1}),((X(.14),.004,.14),*r(.084,.088),{L:1})],20,2,(.25 if s>0 else .375,.125,.375 if s>0 else .5,.44),False,True)
    m.loft([((X(.1),.004,.192),*r(.086,.090),{L:1}),((X(.1),.004,.196),*r(.096,.100),{L:1}),((X(.1),.004,.150),*r(.099,.103),{L:1}),((X(.1),.004,.108),*r(.097,.101),{L:1}),((X(.1),.004,.106),*r(.080,.084),{L:1})],22,1,A['cuff'],False,False)
objs.append(m.build('SM_Dad_Jeans',COL,MAT))
# sneakers: thick white sole, grey stripe, suede panels, laces
m=Mesh()
for s,n in SD:
    F={f'foot_{n}':1.}; L=f'leg_lower_{n}'; x=s*.108
    m.loft([((x,-.050,.004),*r(.058,.158),F),((x,-.050,.030),*r(.063,.166),F),((x,-.050,.052),*r(.060,.160),F),((x,-.050,.054),*r(.044,.140),F)],22,1,A['sole'],True,True)
    m.loft([((x,-.050,.019),*r(.0640,.1672),F),((x,-.050,.025),*r(.0646,.1678),F),((x,-.050,.031),*r(.0640,.1672),F)],22,1,A['stripe'],False,False)
    m.ball((x,-.128,.066),(.054,.082,.046),14,8,F,A['suede']); m.ball((x,-.020,.082),(.055,.112,.060),14,8,F,A['suede']); m.ball((x,.066,.082),(.050,.044,.062),12,8,F,A['leather'])
    m.loft([((x,.018,.085),*r(.050,.066),F),((x,.024,.130),*r(.052,.062),{f'foot_{n}':.6,L:.4}),((x,.026,.140),*r(.047,.056),{f'foot_{n}':.5,L:.5})],16,2,A['suede'],False,False)
    [m.tube([(x-.032,-.092+i*.026,.108+i*.0085),(x,-.096+i*.026,.118+i*.0085),(x+.032,-.092+i*.026,.108+i*.0085)],.0058,5,F,A['lace']) for i in range(4)]
objs.append(m.build('SM_Dad_Sneakers',COL,MAT))
# overshirt, worn open: a coat of the torso with a gap in front, collar, two flap pockets, buttons
m=Mesh(); GAP=rad(27); off=.026; NS=44
def coat(z,e,l=0.):
    """Point on the overshirt; e runs from one front edge (0) round the back to the other (1)."""
    zs=[q for q in TORSO]; z0=clamp(z,.900,1.385); i=next(k for k in range(len(zs)-1) if zs[k][0]>=z0>=zs[k+1][0]); t=(zs[i][0]-z0)/(zs[i][0]-zs[i+1][0]); a,b,y=(lerp(zs[i][k],zs[i+1][k],t) for k in(1,2,3))
    if z<.900: a+=(.9-z)*.10; b+=(.9-z)*.12
    open_=GAP*(1+.55*smooth(1.35-z,.0,.45)); f=-pi/2+open_+(tau-2*open_)*e; return V((cos(f)*(a+off+l),y+sin(f)*(b+off+l),z)),V((cos(f)/a,sin(f)/b,0)).normalized()
zz=[1.372,1.345,1.31,1.26,1.20,1.13,1.06,.99,.92,.86,.815,.806]; rows=[]
for i,z in enumerate(zz): rows.append([(coat(z,j/NS,.004*sin(j*1.9+i)*smooth(1.2-z,0,.2)-(.010 if i==len(zz)-1 else 0))[0],TW(z)) for j in range(NS+1)])
m.grid(rows,A['shirt'])
for e in(0,1): # front bands
    pts=[coat(z,e,.004)[0] for z in(1.36,1.28,1.18,1.08,.98,.88,.812)]; [m.tube([a,b],.011,6,TW((a.z+b.z)/2),A['seam']) for a,b in zip(pts,pts[1:])]
m.tube([coat(.809,j/NS,.002)[0] for j in range(0,NS+1,2)],.008,5,{'hips':1.},A['seam'],caps=False)
for i in range(6): p,n=coat(1.30-i*.088,0.012,.014); m.ball(p,(.011,.011,.011),7,5,TW(p.z),A['button'])
def pocket(e):
    p,n=coat(1.215,e,.010); R=V((0,-1,0)).rotation_difference(n).to_matrix(); W={'chest':1.}
    m.box(p-V((0,0,.018)),(.122,.022,.126),.010,W,R,uv=((A['shirt'][0]+A['shirt'][2])/2,.80)); m.box(p+V((0,0,.040))+n*.010,(.132,.020,.050),.008,W,R,uv=A['seam'][:2]); m.ball(p+V((0,0,.026))+n*.024,(.010,.010,.010),7,5,W,A['button'])
pocket(.062); pocket(.938)
# collar
rows=[]; 
for l,z,k in((.004,1.352,0),(.012,1.392,0),(.026,1.398,0),(.050,1.352,1)): rows.append([(V((cos(f)*(.092+l+.02*k),sin(f)*(.086+l+.02*k)+.004,z-.020*k*abs(cos((f+pi/2)/2)))),{'neck':.35,'chest':.65}) for f in(-pi/2+rad(30)+(tau-rad(60))*j/26 for j in range(27))])
m.grid(rows,A['shirt'])
for s,n in SD:
    U,L=f'arm_upper_{n}',f'arm_lower_{n}'; a0,a1=V((s*.186,0,1.318)),V((s*.430,-.008,.890)); d=(a1-a0).normalized(); u=V((0,1,0)); v=d.cross(u); P=lambda t:a0+(a1-a0)*t; fold=lambda a,t:1+.022*sin(a*5+t*26)*smooth(t,.2,.5)
    m.loft([(P(t),u*q,v*q,w) for t,q,w in[(-.13,.020,{'chest':1}),(-.105,.058,{'chest':1}),(-.05,.082,{'chest':.85,U:.15}),(.04,.092,{'chest':.5,U:.5}),(.16,.090,{U:1}),(.34,.083,{U:1}),(.46,.079,{U:.75,L:.25}),(.52,.078,{U:.5,L:.5}),(.58,.077,{U:.25,L:.75}),(.74,.072,{L:1}),(.90,.064,{L:1})]],22,2,A['shirt'],False,False,fold)
    m.loft([(P(t),u*q,v*q,{L:1}) for t,q in[(.87,.063),(.88,.069),(.985,.066),(.99,.054)]],18,1,A['seam'],False,False)
objs.append(m.build('SM_Dad_Overshirt',COL,MAT,70))
# hair: short, a little longer on top, side part, grey at the temples
m=Mesh(); hc=HC+V((0,.010,.004)); hr=V((.176,.168,.192)); S=56; part=rad(26)
def edge(f): # cosine of the hairline angle: high forehead, sideburns in front of the ears, neck
    f=abs(f); return lerp(.66,.40,smooth(f,0,rad(52))) if f<rad(52) else lerp(.40,-.16,smooth(f,rad(52),rad(74))) if f<rad(74) else lerp(-.16,.02,smooth(f,rad(86),rad(97))) if f<rad(100) else lerp(.02,-.66,smooth(f,rad(100),rad(122)))
rows=[]
for i in range(1,14):
    t=i/13; row=[]
    for j in range(S):
        a=tau*j/S; fa=(a+pi/2+pi)%tau-pi; p=math.acos(edge(fa))*t**.9; top=max(0,cos(p)); vol=.016*top+.020*top*top*math.exp(-((fa+rad(20))/.9)**2)-.013*math.exp(-((fa-part)/.10)**2)*(1-t*.2)*(top>.2); lay=.0045*sin(a*26+p*5); k=1+vol/.17+lay*smooth(t,.1,.5)-.055*smooth(t,.93,1.)
        row.append((hc+V((hr.x*sin(p)*cos(a)*k,hr.y*sin(p)*sin(a)*k,hr.z*cos(p)*(1+vol/.17))),HD))
    rows.append(row)
ids=m.grid(rows[::-1],A['hair'],True); m.cap(ids[-1],hc+V((0,0,hr.z*1.13)),HD,(.62,.47))
for i in range(11): # loose locks swept away from the part
    f=rad(16-i*8.0); p0=math.acos(.66)*.98; b=lambda p,l,df=0:hc+V((hr.x*sin(p)*sin(f+df)*(1+l),-hr.y*sin(p)*cos(f+df)*(1+l),hr.z*cos(p)*(1+l))); m.tube([b(p0-.42,.10,.10),b(p0-.20,.17,.04),b(p0-.02,.13,-.08),b(p0+.07,.045,-.16)],[.024,.026,.020,.005],6,HD,(.56,.40,.62,.48),2)
objs.append(m.build('SM_Dad_Hair',COL,MAT,75))
# beard: one thick shell round cheeks, jaw and chin, plus moustache
m=Mesh(); C=46; Rn=11; rows=[]
def cheek(f): f=abs(f); return lerp(-.70,-.36,smooth(f,rad(13),rad(30))) if f<rad(30) else lerp(-.36,-.30,smooth(f,rad(30),rad(58))) if f<rad(58) else lerp(-.30,.10,smooth(f,rad(58),rad(84)))
for i in range(Rn+1):
    t=i/Rn; row=[]
    for j in range(C+1):
        f=rad(-86+172*j/C); k0=cheek(f); k=lerp(k0,-1.02,t); kk=clamp(k,-.985,1); ring=(1-abs(kk)**2.9)**(1/2.9); w=wid(kk); thick=(.022+.016*math.exp(-(f/.55)**2))*min(1,sin(pi*clamp(t,.0,1.)*.86+.10)*1.25)*smooth(t,-.02,.12)*(1-.55*smooth(abs(f),rad(62),rad(86)))
        chin=.020*math.exp(-(f/.50)**2)*smooth(t,.35,.9); x=(HR.x*w*ring+thick)*sin(f); y=-(HR.y*w*ring+thick+chin)*cos(f); z=HR.z*k-.014*smooth(t,.6,1)-thick*.35*smooth(t,.5,1); q=1+.012*sin(j*2.3+i*1.7)
        row.append((HC+V((x*q,y*q,z)),HD))
    rows.append(row)
ids=m.grid(rows[::-1],A['beard']); base=ids[0]; c=m.vert(HC+V((0,-.045,-.196)),HD)
for j in range(C): m.face([base[j+1],base[j],c],[(A['beard'][0]+.12,A['beard'][1]+.02)]*3)
for s in(-1,1): m.tube([surf(s*.004,-.060,.012),surf(s*.026,-.062,.016),surf(s*.050,-.078,.013),surf(s*.066,-.104,.008)],[.0125,.0165,.0145,.007],8,HD,(.80,.30,.95,.45),2)
m.ball(surf(0,-.118,.006),(.018,.012,.014),8,6,HD,(.84,.33,.90,.40)); objs.append(m.build('SM_Dad_Beard',COL,MAT,75))
G=dict(ex=.060,ez=.010,ew=.0335,eh=.036,bul=.005,lash=.0062,bz=.062,bh=.015,bw=.036,ba=.006,bt=.0135,mz=-.092,mw=.036,line=.0034,nose=(0,-.036,.0215))
EXPR=dict(
 laugh=dict(lid=.30,low=.9,smile=1.1,op=.75,mw=1.1,tongue=.8,teeth=1.,brow=.6,bang=-.1),
 wow=dict(eye=1.12,brow=1.1,bang=-.25,smile=.3,op=.6,oup=.25,mw=.6,tongue=.5),
 sneeze=dict(lid=.94,low=.4,brow=1.1,bang=-.5,smile=-.05,op=.55,oup=.35,mw=.62,tongue=.3),
 blink=dict(lid=1.,smile=.8))
f0=face_mesh(surf,G,dict(lid=.14,brow=.2,bang=-.10,arch=1.2,smile=.85,mw=1.,pup=1.04),A); face=f0.build('SM_Dad_Face',COL,MAT,60,recalc=False); objs.append(face)
shapes(face,f0,{n:face_mesh(surf,G,p,A).v for n,p in EXPR.items()}); bind(ARM,objs); check(objs,20000)

S_=lambda t,k=1,o=0.: sin(tau*(t*k+o))
def idle(t):
    b=S_(t); p={'@hips':(.006*S_(t,1,.2),0,-.004+.004*b),'chest':(b*1.4,0,0),'head':(2+b,S_(t,1,.2)*4,S_(t,1,.3)*6)}
    for s,n in SD: p[f'arm_upper_{n}']=(-4+b,s*4,0); p[f'arm_lower_{n}']=(-14,0,0); p[f'leg_upper_{n}']=(0,s*-3,0); p[f'leg_lower_{n}']=(0,0,0)
    return p
exec(open(ROOT+'/blender/person.py').read())

def drive(t):
    b=S_(t); p={'@hips':(.004*b,0,0),'chest':(2+b*1.2,0,0),'head':(1+b,S_(t,1,.2)*3,S_(t,1,.3)*7)}
    for s,n in SD: arm(p,n,(-52,s*10,0),(-52,0,s*-16))
    return seat(p,.90,.30,-80,38)
def doze(t):
    b=S_(t); p={'chest':(6+b*2,4,0),'neck':(6,6,0),'head':(14+b*2.4,13,4)}
    for s,n in SD: arm(p,n,(-18,s*4,0),(-46,0,s*-36))
    return seat(p,.90,.30,-80,38)
def sneeze(t):
    u=smooth(t,0,.45)*(1-smooth(t,.55,.66)); d=smooth(t,.55,.68)*(1-smooth(t,.78,1)); p=drive(0); p['spine']=(-4*u+8*d,0,0); p['chest']=(-9*u+13*d,0,0); p['head']=(-20*u+20*d,0,0); return p
def cheer(t):
    j=abs(S_(t,1)); p={'@hips':(0,0,.07*j-.02),'chest':(-4,0,S_(t)*4),'head':(-6,S_(t)*6,0)}
    for s,n in SD: arm(p,n,(-12,s*(-84+S_(t,2)*8),0),(-4,s*(-34+S_(t,2,.2)*18),0)); p[f'leg_upper_{n}']=(-10*(1-j),s*-4,0); p[f'leg_lower_{n}']=(18*(1-j),0,0)
    return p
def laugh(t):
    b=abs(S_(t,2)); p={'@hips':(0,0,-.018*b),'spine':(-5+b*7,0,0),'chest':(-6+b*6,0,S_(t)*3),'head':(-14+b*7,S_(t)*5,0)}
    for s,n in SD: arm(p,n,(-16,s*18,0),(-62,0,s*-58)); p[f'leg_upper_{n}']=(0,s*-3,0); p[f'leg_lower_{n}']=(0,0,0)
    return p
def wave(t): p=idle(t); arm(p,'R',(-18,78-6*S_(t,2),0),(-6,38-24*S_(t,2,.1),0)); return p
def picnic(t): b=S_(t); p={'spine':(-6,0,0),'chest':(2+b*1.4,0,0),'head':(6+b*2,S_(t,1,.2)*5,S_(t,1,.35)*9)}; arm(p,'L',(-30,4,0),(-58,0,-30)); arm(p,'R',(-34+b*8,-4,0),(-70+b*16,0,34)); return ground(p,.90,.14)
for n,fr,f,st in(('Idle',60,idle,4),('Drive',60,drive,4),('Doze',90,doze,5),('Sneeze',48,sneeze,1),('Cheer',26,cheer,1),('Laugh',30,laugh,2),('Wave',36,wave,2),('Picnic',60,picnic,4)): clip(ARM,'AN_Dad_'+n,fr,f,n!='Sneeze',st)
finish_clips(ARM); finish('Dad',MAT)
