exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/five-more-minutes/blender/lib.py').read()); exec(open(ROOT+'/blender/face.py').read())
COL='COL_Mom'; wipe(COL); random.seed(4)
sw=lambda i:((i+.3)/16,.02,(i+.7)/16,.042)
A=dict(head=(0,.5,.5,1),wool=(.5,.5,1,1),denim=(0,.125,.5,.5),hair=(.5,.25,.75,.5),boot=(.75,.25,1,.5),iris=(.5,.125,.625,.25),rib=(.625,.125,1,.25))
names=['skin','white','shine','dark','brow','lip','mouth','tongue','gold','glove','sole','lid','gloveD']
for i,n in enumerate(names): A[n]=sw(i)
col=dict(skin='fbc9a2',white='fffdf8',shine='ffffff',dark='23130d',brow='5a3826',lip='d9655c',mouth='7a1f24',tongue='f07a78',gold='ffc83a',glove='ffd21f',sole='2a150e',lid='f0b491',gloveD='e8a800')
T=Canvas()
for i,n in enumerate(names): T.fill((i/16,0,(i+1)/16,.0625),hexc(col[n]))
T.fill(A['head'],hexc(col['skin']))
for du in(-.11,.11): T.ellipse(A['head'],(.75+du,.37),(.055,.06),hexc('ff8f80'),1.,.7)
W1=np.array(hexc('fff3dc')); W0=np.array(hexc('e6d0a8'))
T.paint(A['wool'],lambda u,v,a:np.broadcast_to(W1,a.shape)); T.rng=np.random.default_rng(3)
def fluff(u,v,a):
    q=np.zeros(u.shape)
    for k in range(26):
        fx,fy,ph=T.rng.integers(12,70),T.rng.integers(12,70),T.rng.random()*tau; q+=np.sin(u*tau*fx+ph+2*np.sin(v*tau*fy*.3))*np.sin(v*tau*fy+ph*2)
    q=np.clip(q/9+.62,0,1)[...,None]; return W0+(W1-W0)*q
T.paint(A['wool'],fluff)
T.paint(A['rib'],lambda u,v,a:W0+(W1-W0)*(.5+.5*np.cos(u*tau*40))[...,None])
D1,D0=np.array(hexc('28406e')),np.array(hexc('18294c'))
def denim(u,v,a):
    tw=.5+.5*np.sin((u*90+v*70)*tau); fade=np.exp(-((((u*2)%1)-.75)/.16)**2)*(.25+.75*np.exp(-((v-.55)/.25)**2)); c=D0+(D1-D0)*(.55+.3*tw)[...,None]; c=c+(np.array(hexc('4f70a6'))-c)*(fade*.45)[...,None]
    seam=(np.abs(((u*2)%1)-.0)<.012)|(np.abs(((u*2)%1)-.988)<.006); return np.where(seam[...,None],np.array(hexc('d9963c')),c)
T.paint(A['denim'],denim); T.noise(A['denim'],.14,(2,2))
def hair(u,v,a):
    s=.5+.25*np.sin(u*tau*15+np.sin(v*5)*.7)+.25*np.sin(u*tau*37+1.3); h0,h1=np.array(hexc('2c170f')),np.array(hexc('54301e')); c=h0+(h1-h0)*s[...,None]; g=np.exp(-((v-.74)/.07)**2)*(.35+.65*s); return c+(np.array(hexc('946446'))-c)*(g*.5)[...,None]
T.paint(A['hair'],hair)
T.paint(A['boot'],lambda u,v,a:np.array(hexc('3a1b10'))*(.9+.3*v)[...,None])
T.fill(A['iris'],hexc('2f170d')); T.ellipse(A['iris'],(.5,.34),(.36,.26),hexc('7a4426'),1.); T.ellipse(A['iris'],(.5,.54),(.27,.27),hexc('150805'),.12)
IMG=T.image('T_Mom_BC'); MAT=material('MAT_Mom',IMG,.8,double=True); GL=material('MAT_Mom_Glossy',IMG,.16,double=True)

HC=V((0,-.010,1.545)); HR=V((.153,.146,.174))
B={'root':(None,(0,0,0),(0,0,.12)),'hips':('root',(0,0,.90),(0,0,.99)),'spine':('hips',(0,0,.99),(0,0,1.13)),'chest':('spine',(0,0,1.13),(0,0,1.31)),'neck':('chest',(0,0,1.31),(0,0,1.405)),'head':('neck',(0,0,1.405),(0,0,1.62)),
 'necklace':('chest',(0,-.165,1.255),(0,-.175,1.175)),'hair_B':('head',(0,.12,1.50),(0,.13,1.32)),'skirt_F':('hips',(0,0,.88),(0,-.02,.50)),'skirt_B':('hips',(0,0,.88),(0,.02,.50))}
for s,n in((1,'L'),(-1,'R')):
    B[f'hair_{n}']=('head',(s*.13,.0,1.50),(s*.135,.0,1.32)); B[f'arm_upper_{n}']=('chest',(s*.150,0,1.285),(s*.275,0,1.075)); B[f'arm_lower_{n}']=(f'arm_upper_{n}',(s*.275,0,1.075),(s*.385,-.005,.885)); B[f'hand_{n}']=(f'arm_lower_{n}',(s*.385,-.005,.885),(s*.43,-.005,.80))
    B[f'leg_upper_{n}']=('hips',(s*.080,0,.88),(s*.085,-.006,.475)); B[f'leg_lower_{n}']=(f'leg_upper_{n}',(s*.085,-.006,.475),(s*.087,.006,.095)); B[f'foot_{n}']=(f'leg_lower_{n}',(s*.087,.006,.095),(s*.087,-.13,.03))
ARM=armature('ARM_Mom',B,COL); H={'head':1.}; r=lambda x,y:(V((x,0,0)),V((0,y,0)))
wid=lambda k:1+.05*math.exp(-((k+.30)/.38)**2)-.10*smooth(-k,.45,1.)
def surf(x,z,l=0.):
    k=z/HR.z; w=wid(k); X=x/(HR.x*w); q=1-X*X-k*k
    if q<=0: rr=math.sqrt(X*X+k*k); X/=rr; k/=rr; q=0
    y=math.sqrt(q); n=V((X/HR.x,-y/HR.y,k/HR.z)).normalized(); return HC+V((X*HR.x*w,-HR.y*w*y,k*HR.z))+n*l
objs=[]
m=Mesh(); rows=[]
for i in range(1,17):
    p=pi*i/17; k=-cos(p); w=wid(k); rows.append([(HC+V((HR.x*w*sin(p)*cos(tau*j/28),HR.y*w*sin(p)*sin(tau*j/28),HR.z*k)),H) for j in range(28)])
ids=m.grid(rows,A['head'],True); m.cap(ids[0],HC-V((0,0,HR.z)),H,A['skin'][:2],True); m.cap(ids[-1],HC+V((0,0,HR.z)),H,A['skin'][:2])
m.loft([((0,.01,1.29),*r(.060,.052),{'chest':1}),((0,.006,1.35),*r(.047,.045),{'chest':.3,'neck':.7}),((0,.004,1.42),*r(.046,.045),{'neck':.4,'head':.6})],14,3,A['skin'],False,False)
objs.append(m.build('SM_Mom_Head',COL,MAT))
def hands(infl,uv,cuff=False):
    m=Mesh()
    for s,n in((1,'L'),(-1,'R')):
        W={f'hand_{n}':1.}; d=V((s*.47,0,-.88)); q=V((0,0,1)).rotation_difference(d).to_matrix(); m.ball(V((s*.412,-.006,.838)),(.030+infl,.022+infl,.052+infl),12,8,W,uv,q); m.ball(V((s*.394,-.034,.848)),(.013+infl,.013+infl,.030+infl),8,6,W,uv,q)
        if cuff:
            P=lambda t:V((s*.385,-.005,.885))-d*t; u=V((0,1,0)); v=d.cross(u); m.loft([(P(-.02),u*.034,v*.034,W),(P(.03),u*.050,v*.050,{f'arm_lower_{n}':1}),(P(.085),u*.060,v*.060,{f'arm_lower_{n}':1}),(P(.09),u*.066,v*.066,{f'arm_lower_{n}':1}),(P(.082),u*.054,v*.054,{f'arm_lower_{n}':1})],14,2,A['gloveD'],False,False)
    return m
objs.append(hands(0,A['skin']).build('SM_Mom_Hands',COL,MAT)); objs.append(hands(.007,A['glove'],True).build('SM_Mom_Gloves',COL,GL))
# denim skirt: as long as the old jeans, down to the boot tops; the front swings with the leading leg and the back with the trailing one, so both legs stay inside
m=Mesh(); rows=[]; NS=40
for i,(z,rx,ry) in enumerate([(1.015,.118,.092),(.965,.128,.100),(.90,.140,.109),(.82,.148,.117),(.73,.156,.124),(.64,.165,.131),(.55,.176,.142),(.50,.182,.149),(.462,.187,.154),(.450,.187,.154),(.452,.174,.141)]):
    d=smooth(1.-z,.08,.50); leg=smooth(1.-z,.06,.24); row=[]
    for q in range(NS):
        a=tau*q/NS; f=1+.030*d*sin(a*9); x,y=rx*cos(a)*f,ry*sin(a)*f; front=smooth(-y/ry,-.45,.45)
        w={'hips':1-leg,'skirt_F':leg*front,'skirt_B':leg*(1-front)} if z<1. else {'spine':.6,'hips':.4}
        row.append(((x,y+.003,z),{k:v for k,v in w.items() if v>.001}))
    rows.append(row)
m.grid(rows,(.012,.13,.238,.5),True) # the part of the denim without a seam: it would stretch
for s,n in((1,'L'),(-1,'R')): # dark tights between skirt and boots
    U,L=f'leg_upper_{n}',f'leg_lower_{n}'; m.loft([((s*.080,0,.74),*r(.060,.064),{U:1}),((s*.084,-.002,.60),*r(.060,.064),{U:1}),((s*.087,-.005,.50),*r(.060,.064),{U:.7,L:.3}),((s*.088,-.004,.45),*r(.061,.065),{U:.4,L:.6}),((s*.088,0,.395),*r(.062,.066),{L:1})],16,2,A['sole'],True,False)
objs.append(m.build('SM_Mom_Skirt',COL,MAT))
# glossy slouchy knee boots, round toes, low block heels
m=Mesh()
for s,n in((1,'L'),(-1,'R')):
    L,F=f'leg_lower_{n}',f'foot_{n}'; x=s*.088; K=[((x,.002,.415),*r(.060,.064),{L:1}),((x,.002,.432),*r(.080,.084),{L:1}),((x,.002,.420),*r(.084,.088),{L:1})]
    for i in range(8): z=.39-i*.037; f=1.05 if i%2 else .95; q=.078-.0022*i; K.append(((x,.004+.004*(i%2),z),*r(q*f,q*f*1.04),{L:1}))
    K+=[((x,.002,.105),*r(.060,.068),{L:.6,F:.4}),((x,-.012,.080),*r(.061,.082),{F:1}),((x,-.036,.052),*r(.063,.110),{F:1}),((x,-.044,.028),*r(.064,.122),{F:1})]
    m.loft(K,20,2,A['boot'],False,False); m.loft([((x,-.044,.032),*r(.067,.126),{F:1}),((x,-.044,.018),*r(.066,.125),{F:1}),((x,-.056,.016),*r(.060,.108),{F:1})],20,1,A['sole']); m.box((x,.036,.014),(.10,.075,.028),.008,{F:1},uv=A['sole'][:2]); m.box((x,-.095,.009),(.095,.105,.018),.008,{F:1},uv=A['sole'][:2])
objs.append(m.build('SM_Mom_Boots',COL,GL))
# oversized fluffy sweater
m=Mesh(); fl=lambda a,t:1+.020*sin(a*8+t*31)*sin(t*47+a*3)+.012*sin(a*17+t*13)
m.loft([((0,.008,1.375),*r(.064,.058),{'neck':.6,'chest':.4}),((0,.006,1.392),*r(.078,.072),{'neck':.6,'chest':.4}),((0,.004,1.372),*r(.092,.084),{'neck':.3,'chest':.7}),((0,.004,1.340),*r(.120,.100),{'chest':1}),((0,.004,1.295),*r(.160,.120),{'chest':1}),((0,0,1.22),*r(.170,.132),{'chest':1}),((0,0,1.12),*r(.170,.136),{'chest':.45,'spine':.55}),((0,0,1.04),*r(.174,.140),{'spine':.8,'hips':.2}),((0,0,.985),*r(.170,.140),{'hips':.7,'spine':.3}),((0,0,.955),*r(.154,.126),{'hips':.8,'spine':.2})],40,3,A['wool'],False,False,fl)
m.loft([((0,0,.965),*r(.154,.126),{'hips':.8,'spine':.2}),((0,0,.945),*r(.158,.130),{'hips':1}),((0,0,.915),*r(.153,.125),{'hips':1}),((0,0,.910),*r(.140,.112),{'hips':1})],36,2,A['rib'],False,False)
for s,n in((1,'L'),(-1,'R')):
    U,L=f'arm_upper_{n}',f'arm_lower_{n}'; a0,a1=V((s*.135,0,1.300)),V((s*.385,-.005,.885)); d=(a1-a0).normalized(); u=V((0,1,0)); v=d.cross(u); P=lambda t:a0+(a1-a0)*t
    m.loft([(P(t),u*q,v*q,w) for t,q,w in[(-.10,.070,{'chest':1}),(.03,.080,{'chest':.6,U:.4}),(.18,.078,{U:1}),(.36,.074,{U:1}),(.48,.072,{U:.75,L:.25}),(.54,.071,{U:.5,L:.5}),(.60,.071,{U:.25,L:.75}),(.76,.078,{L:1}),(.88,.074,{L:1}),(.93,.050,{L:1})]],22,2,A['wool'],False,False,fl)
    m.loft([(P(t),u*q,v*q,{L:1}) for t,q in[(.91,.050),(.94,.053),(1.01,.049),(1.02,.036)]],18,2,A['rib'],False,False)
objs.append(m.build('SM_Mom_Sweater',COL,MAT,80))
# necklace
m=Mesh(); pts=[]
for j in range(17): a=pi+pi*j/16; t=sin(pi*j/16); pts.append((.098*cos(a)*(1-.10*t),-.050-.112*t,1.385-.125*t**1.1))
m.tube(pts,.0042,6,{'chest':1.},A['gold']); N={'necklace':1.}; c=V((0,-.176,1.225)); f=[];b=[]
for k in range(10): a=pi/2+tau*k/10; q=.034 if k%2==0 else .016; f.append(m.vert(c+V((q*cos(a),0,q*sin(a))),N))
c1,c2=m.vert(c+V((0,-.012,0)),N),m.vert(c+V((0,.012,0)),N)
for k in range(10): m.face([f[k],f[(k+1)%10],c1],[A['gold'][:2]]*3); m.face([f[(k+1)%10],f[k],c2],[A['gold'][:2]]*3)
m.tube([(0,-.164,1.262),(0,-.176,1.256)],.007,6,{'chest':1.},A['gold']); objs.append(m.build('SM_Mom_Necklace',COL,GL,30))
# hair, parted a little to her left; always tidy
def hair_mesh(mess):
    rnd=random.Random(11); m=Mesh(); hc=HC+V((0,.012,.006)); hr=V((.168,.165,.187)); S=56; part=rad(13)
    def edge(f):
        d=(f-part); d=d/(rad(62)+part) if d<0 else d/(rad(62)-part); d=abs(d); return lerp(.84,.02,smooth(d,.0,1.)**.8) if d<1 else lerp(.02,-.45,smooth(abs(f),rad(62),rad(85)))
    jit=lambda k:V((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-.6,1)))*k*mess
    rows=[]
    for i in range(1,12):
        t=i/11; row=[]
        for j in range(S):
            a=tau*j/S; fa=(a+pi/2+pi)%tau-pi; lo=edge(fa); p=math.acos(lo)*t**.9; gr=.016*math.exp(-((fa-part)/.07)**2)*(1-t*.3); f=1+.012*cos(a*14)*t-gr+.02*smooth(t,.6,1)*(abs(fa)<rad(70)); row.append((hc+V((hr.x*sin(p)*cos(a)*f,hr.y*sin(p)*sin(a)*f,hr.z*cos(p)-gr*.3))+jit(.007*t),H))
        rows.append(row)
    ids=m.grid(rows,(.5,.5,.75,.34),True); m.cap(ids[0],hc+V((0,0,hr.z-.004)),H,(.6,.49),True)
    rows=[]; S=48
    for i,(z,q,k) in enumerate([(1.615,.152,0),(1.58,.166,0),(1.53,.174,.1),(1.475,.176,.3),(1.42,.174,.6),(1.37,.170,.9),(1.325,.165,1.),(1.300,.158,1.),(1.292,.146,1.)]):
        row=[]
        for j in range(S+1):
            e=j/S; a0=lerp(rad(-36),rad(34),smooth(k,.55,1.)); a=a0+(pi-2*a0)*e; # the tips lie behind the shoulders, never inside the sweater
            f=1+.012*cos(a*20)+.018*smooth(k,.8,1)*abs(sin(e*pi*8)); x,y=q*cos(a)*f,q*.97*sin(a)*f+.014; wL,wR=max(0,cos(a))**1.5,max(0,-cos(a))**1.5
            fl=mess*k*(.022+.022*sin(e*37)); row.append((V((x*(1+fl*4),y*(1+fl*3),z-.012*abs(sin(e*pi*8))*smooth(k,.8,1)+mess*k*.030*sin(e*53)))+jit(.007*k),mixw(H,{'hair_L':wL,'hair_R':wR,'hair_B':max(0,sin(a))},smooth(k))))
        rows.append(row)
    m.grid(rows,(.5,.48,.75,.25))
    return m
h0=hair_mesh(0.); hr_=h0.build('SM_Mom_Hair',COL,MAT,70); objs.append(hr_)
for d in hr_.data.uv_layers[0].data: d.uv=(clamp(d.uv[0],.515,.735),clamp(d.uv[1],.27,.475)) # stay clear of the wool next door
G=dict(ex=.057,ez=.002,ew=.040,eh=.050,bul=.006,lash=.0085,bz=.072,bh=.017,bw=.031,ba=.007,bt=.0068,mz=-.088,mw=.044,line=.0036,nose=(0,-.036,.0125))
# Mom is always kind: open eyes, soft raised brows, and even her 'Mom face' is playful. bang>0 pulls the inner brows down (angry), so keep it at or below 0.
EXPR=dict(
 momface=dict(lid=.06,brow=.55,bang=-.10,arch=1.3,smile=.75,mw=.85,skew=.22,pup=1.05),
 shocked=dict(eye=1.12,pup=.85,brow=1.2,bang=-.35,smile=.2,op=.75,oup=.4,mw=.55,tongue=.5),
 disgusted=dict(lid=.12,low=.12,brow=.35,bang=-.7,smile=-.3,op=.18,mw=.7,skew=.25,tongue=.8),
 tired=dict(lid=.22,tilt=.6,brow=.35,bang=-.6,smile=.45,op=.22,mw=.7,tongue=.5),
 laugh=dict(lid=.30,low=.95,smile=1.2,op=1.,mw=1.2,tongue=.8,teeth=1.,brow=.7,bang=-.15,arch=1.3),
 blink=dict(lid=1.,brow=.3,bang=-.15,smile=.9))
f0=face_mesh(surf,G,dict(lid=.04,brow=.35,bang=-.15,arch=1.3,smile=.95,mw=1.,pup=1.05),A); face=f0.build('SM_Mom_Face',COL,MAT,60,recalc=False); objs.append(face)
shapes(face,f0,{n:face_mesh(surf,G,p,A).v for n,p in EXPR.items()}); bind(ARM,objs); check(objs,20000)

S=lambda t,k=1,o=0.: sin(tau*(t*k+o)); SD=((1,'L'),(-1,'R'))
def run(t):
    p={}; a=S(t); c=S(t,1,.25); p['@hips']=(0,0,.045*abs(c)-.05); p['hips']=(8,a*4,a*8); p['spine']=(6,0,-a*7); p['chest']=(4,-a*3,-a*8); p['head']=(-12+abs(c)*4,a*2,a*7)
    for s,n in SD:
        o=0 if s>0 else .5; q=S(t,1,o); p[f'leg_upper_{n}']=(-q*40-12,0,0); p[f'leg_lower_{n}']=(16+max(0,S(t,1,o+.62))*76,0,0); p[f'foot_{n}']=(-q*16+4,0,0)
        p[f'arm_upper_{n}']=(q*46,s*20,0); p[f'arm_lower_{n}']=(-76-q*12,0,s*-10); p[f'hair_{n}']=(8+S(t,2,.1)*6,s*-3,0)
    p['hair_B']=(12+S(t,2,.12)*7,a*3,0); p['necklace']=(-20-S(t,2,.15)*30,a*18,0); return p
def idle(t):
    b=S(t); p={'@hips':(0,0,-.004+.004*b),'chest':(b*1.5,0,0),'head':(3+b,S(t,1,.2)*4,S(t,1,.3)*5),'necklace':(b*2,0,0)}
    for s,n in SD: p[f'arm_upper_{n}']=(18,s*-14,0); p[f'arm_lower_{n}']=(-20,s*95,s*0) # hands on hips
    return p
def lunge(t):
    k=smooth(t,0,.25)*(1-smooth(t,.8,1)*.15); w=smooth(t,.12,.5); p={'@hips':(0,-.16*w,-.20*w-.05*k),'hips':(20*k+18*w,0,0),'spine':(10*k,0,0),'chest':(8*w,0,0),'head':(-34*w,0,0),'hair_B':(30*w,0,0),'necklace':(-40*w,0,0)}
    for s,n in SD: p[f'arm_upper_{n}']=(40*k*(1-w)-104*w,s*22,0); p[f'arm_lower_{n}']=(-30*(1-w)-8,0,0)
    p['leg_upper_L']=(-70*w,0,0); p['leg_lower_L']=(58*w,0,0); p['leg_upper_R']=(16*w,0,0); p['leg_lower_R']=(14*w,0,0); p['foot_R']=(26*w,0,0); return p
def gasp(t):
    k=smooth(t,0,.22); b=S(t,5)*(1-t)*2; p={'@hips':(0,.03*k,-.02*k),'hips':(-5*k,0,0),'chest':(-8*k+b,0,0),'head':(-4*k,b,0),'hair_B':(-8*k,0,0)}
    for s,n in SD: p[f'arm_upper_{n}']=(-34*k,s*-22*k,0); p[f'arm_lower_{n}']=(-34*k,s*-118*k,0)
    return p
# In scrub and sweep the game itself bends the arms, so that the hands stay on the tools (src/view/actor.ts, reach).
def scrub(t):
    a=S(t); p={'@hips':(a*.015,.10,-.425),'hips':(20,a*2,0),'spine':(28,a*3,0),'chest':(24,a*4,a*4),'head':(-36,-a*3,0),'hair_B':(-6,a*4,0),'necklace':(-66,a*14,0)}
    for s,n in SD: p[f'leg_upper_{n}']=(-22,s*1,0); p[f'leg_lower_{n}']=(96,0,0); p[f'foot_{n}']=(44,0,0); p[f'arm_upper_{n}']=(-70,s*10,0); p[f'arm_lower_{n}']=(-20,0,0)
    return p
def sweep(t):
    a=S(t); p={'@hips':(a*.012,.0,-.045),'hips':(8,0,a*4),'spine':(7,0,a*4),'chest':(6,0,a*4),'head':(10,0,-a*6),'hair_B':(-4,0,0),'necklace':(-18,a*10,0)}
    for s,n in SD: q=S(t,1,0 if s>0 else .5); p[f'leg_upper_{n}']=(-20-q*12,s*-3,0); p[f'leg_lower_{n}']=(24+max(0,-q)*18,0,0); p[f'foot_{n}']=(-2,0,0); p[f'arm_upper_{n}']=(-24,s*10,0); p[f'arm_lower_{n}']=(-40,0,0)
    return p
def phone(t):
    b=S(t); p={'hips':(0,4,0),'spine':(0,-3,0),'head':(b*3,-10+b*2,S(t,1,.2)*10),'chest':(b,0,b*3)}
    p['arm_upper_R']=(-26,30,0); p['arm_lower_R']=(-22,118,0); p['arm_upper_L']=(-38+b*8,16,0); p['arm_lower_L']=(-58+S(t,2)*20,0,-20); p['hand_L']=(0,S(t,2,.2)*24,0); p['foot_L']=(-14*max(0,S(t,3)),0,0); return p
def carry(t):
    p=run(t); q={k:tuple(x*.55 for x in v) for k,v in p.items()}; q['chest']=(-6,0,0); q['spine']=(-6,0,0); q['head']=(6,0,0); q['necklace']=(0,0,0)
    for s,n in SD: q[f'arm_upper_{n}']=(-58,s*16,0); q[f'arm_lower_{n}']=(-46,0,s*-24)
    return q
def laugh(t):
    b=abs(S(t,2)); p={'@hips':(0,0,-.02*b),'hips':(-4,0,0),'spine':(-6+b*8,0,0),'chest':(-8+b*8,0,S(t)*4),'head':(-18+b*8,S(t)*6,0),'hair_B':(b*10,0,0),'necklace':(-b*12,0,0)}
    for s,n in SD: p[f'arm_upper_{n}']=(-20,s*24,0); p[f'arm_lower_{n}']=(-64,0,s*-62)
    return p
for n,fr,f,l,st in(('Idle',60,idle,1,4),('Run',16,run,1,2),('Lunge',18,lunge,0,2),('Gasp',22,gasp,0,2),('Scrub',18,scrub,1,2),('Sweep',22,sweep,1,2),('Phone',60,phone,1,3),('Carry',28,carry,1,2),('Laugh',30,laugh,1,2)):
    def skirted(t,f=f):
        p=f(t); a=[p.get(f'leg_upper_{q}',(0,0,0))[0] for q in 'LR']; p['skirt_F']=(min(a+[0])-2,0,0); p['skirt_B']=(max(a+[0])+2,0,0); return p
    clip(ARM,'AN_Mom_'+n,fr,skirted,bool(l),st)
finish_clips(ARM)
