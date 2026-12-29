exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/folk.py').read())
def shirt_front(g,z0=1.36,z1=.93,collar='top',cr=.0): # buttons and a collar
    m=g['Mesh'](); A,ts,TW=g['A'],g['ts'],g['TW']
    for i in range(6): z=lerp(z0-.04,z1,i/5); m.ball(ts(z,0,.004),(.010,.007,.010),7,5,TW(z),A['button'])
    rows=[]
    for l,z,k in((.004,1.350,0),(.012,1.392,0),(.026,1.398,0),(.048,1.352,1)): rows.append([(V((cos(f)*(.080+l+.02*k),sin(f)*(.076+l+.02*k)+.004,z-.020*k*abs(cos((f+pi/2)/2)))),{'neck':.35,'chest':.65}) for f in(-pi/2+rad(16)+(tau-rad(32))*j/26 for j in range(27))])
    m.grid(rows,A[collar] if collar!='top' else (.8,.8,.98,.95)); g['out'](m,'Collar',70)
def volodia(g):
    shirt_front(g); m=Mesh(); A,ts,TW=g['A'],g['ts'],g['TW']
    for s in(-1,1): # braces: two straps in front, crossing at the back
        fr=[(z,s*lerp(.50,.46,smooth(z,1.0,1.3))) for z in(.975,1.05,1.13,1.20,1.27,1.325)]; bk=[(z,s*lerp(pi-.10*0-.05,pi-.62,smooth(z,1.05,1.32))) for z in(1.325,1.27,1.20,1.13,1.05,.975)]
        for path in(fr,bk):
            pts=[ts(z,f,.007) for z,f in path]; rows=[]
            for (z,f),p in zip(path,pts): n=V((sin(f),-cos(f),0)); t=V((cos(f),sin(f),0)); rows.append([(p+t*q*.020+n*l,TW(z)) for q,l in((-1,-.004),(-.9,.005),(.9,.005),(1,-.004))])
            m.grid(rows,A['strap'])
        a,b=ts(1.325,s*.46,.007),ts(1.325,s*(pi-.62),.007); mid=V((s*.115,0,1.372)); rows=[]
        for t in(0,.25,.5,.75,1): p=a.lerp(mid,t*2) if t<.5 else mid.lerp(b,t*2-1); p=p+V((0,0,.014*sin(pi*t))); rows.append([(p+V((q*.020,0,l)),{'chest':1.}) for q,l in((-1,-.002),(-.9,.006),(.9,.006),(1,-.002))])
        m.grid(rows,A['strap']); m.ball(ts(.985,s*.50,.012),(.013,.008,.016),8,5,TW(.98),A['button'])
    a,b,y=g['ab'](.975); m.loft([((0,y,.990),*r(a+.006,b+.007),{'hips':1}),((0,y,.984),*r(a+.010,b+.011),{'hips':1}),((0,y,.955),*r(a+.010,b+.011),{'hips':1}),((0,y,.950),*r(a+.004,b+.005),{'hips':1})],32,1,A['strap'],False,False); g['out'](m,'Braces',60)
def flip(hang):
    def f(t): k=max(0,sin(tau*t)); p=hang({'@hips':(0,0,-.02+.03*k),'chest':(3-6*k,0,0),'head':(-10*k,0,0)}); arm(p,'R',(-44-14*k,-10,0),(-52-10*k,0,14)); arm(p,'L',(-10,-30,0),(-40,70,0)); return p
    return 40,f,2
def vira(g):
    m=Mesh(); A,ts,ab=g['A'],g['ts'],g['ab']; ex=(.755,.255,.995,.495); rows=[]
    for z,w in((1.27,.42),(1.22,.44),(1.15,.48),(1.08,.62),(1.03,.95)): rows.append([(ts(z,w*(-1+2*j/14),.012),g['TW'](z)) for j in range(15)])
    m.grid(rows,ex); rows=[]; a1,b1,y1=ab(.90) # apron skirt follows the dress
    for z in(1.03,.98,.92,.85,.76,.66,.56,.50):
        d=smooth(1.-z,.08,.50); leg=smooth(1.-z,.06,.24); fl=.115*smooth(1.-z,.1,.78); a,b,y=ab(max(z,.90)); row=[]
        for j in range(19): f=1.15*(-1+j/9); q=1+.034*d*sin((f-pi/2)*10); row.append((V(((a+.020+fl)*sin(f)*q,-(b+.022+fl*.8)*cos(f)*q+lerp(y,0,d),z-.02*abs(f)**2*d)),{'hips':1-leg,'skirt_F':leg} if z<1 else g['TW'](z)))
        rows.append(row)
    m.grid(rows,ex); wa,wb,wy=ab(1.03); m.loft([((0,wy,z),*r(wa+q,wb+q),{'spine':.6,'hips':.4}) for z,q in((1.052,.008),(1.046,.019),(1.018,.019),(1.012,.008))],32,1,A['strap'],False,False)
    for s in(-1,1): m.tube([ts(1.265,s*.36,.012),ts(1.32,s*.42,.008),V((s*.085,-.02,1.385)),V((s*.05,.07,1.385))],.009,6,{'chest':1.},A['strap']); m.ball(ts(1.03,pi-s*.18,.035),(.045,.018,.030),10,6,{'spine':1.},A['strap'],Matrix.Rotation(s*.4,3,'Y')); m.tube([ts(1.03,pi,.03),ts(.93,pi-s*.16,.045),ts(.86,pi-s*.22,.06)],[.014,.018,.012],6,{'hips':1.},A['strap'])
    m.box(ts(.83,.42,.058),(.10,.016,.09),.006,{'hips':.35,'skirt_F':.65},Matrix.Rotation(.42,3,'Z'),uv=A['strap'][:2]); shirt_front(g,1.33,1.29,'trim'); g['out'](m,'Apron',60)
def sew(hang):
    def f(t): k=.5+.5*sin(tau*t); p=hang({'chest':(6,0,0),'head':(18+k*3,0,8)}); arm(p,'L',(-34,8,0),(-72,0,-44)); arm(p,'R',(-38-16*k,-14-12*k,0),(-78+20*k,0,40-24*k),(0,0,0)); return p
    return 50,f,2
def ihor(g):
    m=Mesh(); A,ts,TW=g['A'],g['ts'],g['TW']; rows=[]; NS=44; ex=(.755,.255,.995,.495)
    for i,z in enumerate([1.355,1.33,1.29,1.24,1.18,1.12,1.06,1.0,.955,.93,.922]): # knitted vest with a deep V
        v=.95*smooth(z,1.12,1.36)**1.1; rows.append([(ts(z,v+(tau-2*v)*j/NS,.014-(.012 if i==10 else 0)),TW(z)) for j in range(NS+1)])
    m.grid(rows,ex)
    for s in(1,-1): m.tube([ts(z,s*.95*smooth(z,1.12,1.36)**1.1,.016) for z in(1.355,1.33,1.29,1.24,1.18,1.12)],.009,6,{'chest':1.},A['trim'])
    m.tube([ts(.935,tau*j/40,.016) for j in range(41)],.013,6,{'hips':1.},A['trim'],caps=False)
    for z in(1.10,1.03,.97): m.ball(ts(z,0,.020),(.011,.008,.011),7,5,TW(z),A['button'])
    for s,n in SD: q=V((s*(g['sh']-.012),0,1.300)); m.tube([q+V((s*.004,cos(tau*j/18)*.088,sin(tau*j/18)*.090)) for j in range(19)],.012,6,{'chest':.8,f'arm_upper_{n}':.2},A['trim'],caps=False)
    shirt_front(g,1.37,1.22); g['out'](m,'Vest',70)
def blow(hang):
    def f(t): k=smooth(t,.05,.30)*(1-smooth(t,.62,.9)); i=smooth(t,0,.12)*(1-smooth(t,.14,.3)); p=hang({'hips':(k*10,0,0),'spine':(k*12-i*4,0,0),'chest':(k*12-i*8,0,0),'head':(-k*14,0,0),'@hips':(0,.05*k,0)}); [arm(p,n,(-24-k*8,s*10,0),(-40,0,s*-26)) for s,n in SD]; return p
    return 90,f,3
def nadiia(g):
    m=Mesh(); A,ts,TW=g['A'],g['ts'],g['TW']; rows=[]; NS=44
    for i,z in enumerate([1.355,1.32,1.27,1.20,1.13,1.06,.99,.92,.85,.79,.782]): # open cardigan
        gp=.34+.10*smooth(1.35-z,0,.4); row=[]
        for j in range(NS+1): f=gp+(tau-2*gp)*j/NS; e=.016+(.0 if z>.9 else (.9-z)*.30)-(.012 if i==10 else 0); row.append((ts(z,f,e),TW(z) if z>.9 else {'hips':1.}))
        rows.append(row)
    m.grid(rows,(.76,.52,.98,.98))
    for s in(-1,1):
        zs=[1.35,1.28,1.20,1.10,1.0,.90,.79]; pts=[ts(z,s*(.34+.10*smooth(1.35-z,0,.4)),.019+(.0 if z>.9 else (.9-z)*.30)) for z in zs]; [m.tube([a,b],.012,6,TW(max(a.z,.9)),A['trim']) for a,b in zip(pts,pts[1:])]
        for z in(1.22,1.12,1.02,.92): m.ball(ts(z,s*.40,.032),(.012,.009,.012),7,5,TW(z),A['button'])
        m.box(ts(.93,s*.85,.034),(.10,.018,.085),.008,{'hips':1.},Matrix.Rotation(s*.85,3,'Z'),uv=A['trim'][:2])
    for j in range(17): f=-1.9+3.8*j/16; m.ball(V((sin(f)*.098,-cos(f)*.090+.0,1.372-.030*max(0,cos(f)))),.0105,7,5,{'chest':.8,'neck':.2},A['shine']) # pearls
    g['out'](m,'Cardigan',70)
def rope(hang):
    def f(t):
        p=hang({'chest':(4+3*S_(t),0,4*S_(t)),'head':(14,0,-6*S_(t)),'@hips':(0,0,-.02*abs(S_(t)))})
        for s,n in SD: k=.5+.5*S_(t,1,0 if s>0 else .5); arm(p,n,(-30-46*k,s*6,0),(-88+36*k,0,s*-30))
        return p
    return 30,f,2
def kate(g): # neckline, armholes, a loose belt line and the silver necklace
    m=Mesh(); A,ts,TW=g['A'],g['ts'],g['TW']; sh=g['sh']
    m.loft([((0,.004+l*.2,1.374+h),*r(.086+l,.080+l),{'chest':.8,'neck':.2}) for l,h in((-.006,.004),(.006,.010),(.014,.002),(.012,-.010))],30,1,(.76,.26,.99,.49),False,False)
    for s,n in SD: q=V((s*(sh-.004),0,1.306)); m.tube([q+V((s*.004,cos(tau*j/18)*.066,sin(tau*j/18)*.068)) for j in range(19)],.010,6,{'chest':.8,f'arm_upper_{n}':.2},(.76,.26,.99,.49),caps=False)
    def chain(w,d,z0,n,rr,kind):
        P=[]
        for j in range(n): t=j/(n-1); f=lerp(-w,w,t); sag=sin(pi*t); z=z0-d*sag**1.2; P.append(ts(min(z,1.375),f*(.62+.38*sag),.016))
        m.tube(P,.0042,5,{'chest':1.},A['trim'])
        for j in range(2,n-2,1 if kind else 2):
            p=P[j]; k=sin(pi*j/(n-1)); q=V((0,-.008,-.012))
            if kind==1: m.ball(p+q,(rr*(.6+.5*k),.006,rr*(.6+.5*k)),9,5,{'chest':1.},A['trim'] if j%2 else A['shine'])
            elif kind==2: m.ball(p+q*1.4,(rr*.55,.006,rr*(.9+.9*k)),8,5,{'chest':1.},A['trim'])
            else: m.ball(p,(rr,rr*.6,rr),7,4,{'chest':1.},A['shine'])
    chain(.95,.030,1.352,17,.007,0); chain(1.05,.075,1.345,15,.013,1); chain(1.12,.125,1.338,15,.012,2)
    g['out'](m,'Necklace',60)
def hug(hang): # arms wide open, up on her toes
    def f(t):
        b=S_(t); p=hang({'@hips':(0,0,.012+.012*b),'spine':(-4,0,0),'chest':(-6+b*2,0,S_(t)*3),'head':(-6,S_(t)*4,0)})
        for s,n in SD: arm(p,n,(-34,s*(-58+5*b),0),(-14,0,s*(-16-8*b)))
        return p
    return 40,f,2
def dash(hang): # running after the car, one arm up
    def f(t):
        a=S_(t); q=abs(S_(t,1,.25)); p={'@hips':(0,0,.05*q-.045),'hips':(9,a*3,a*8),'spine':(6,0,-a*7),'chest':(3,0,-a*7),'head':(-13+q*4,a*3,a*5)}
        for s,n in SD: o=0 if s>0 else .5; k=S_(t,1,o); p[f'leg_upper_{n}']=(-k*36-10,0,0); p[f'leg_lower_{n}']=(14+max(0,S_(t,1,o+.62))*70,0,0); p[f'foot_{n}']=(-k*14,0,0)
        arm(p,'L',(S_(t)*40,14,0),(-70,0,-10)); arm(p,'R',(-30,70-8*S_(t,2),0),(-20,30-20*S_(t,2,.1),0)); return p
    return 18,f,1
MEN=dict(cheek=.085,jaw=.0,nose=.0230)
P_=dict(
 Volodia=dict(MEN,fem=False,thin=False,head=(.172,.160,.182),scale=(1.,1.,1.),sh=.222,sleeve=1.02,trz=1.06,slippers=True,both=True,armout=-6,bellyout=4,
  torso=[(1.385,.080,.074,0.),(1.362,.122,.096,.002),(1.335,.190,.118,.002),(1.27,.232,.160,-.010),(1.19,.262,.226,-.052),(1.10,.284,.280,-.090),(1.02,.284,.286,-.094),(.96,.262,.248,-.066),(.900,.228,.186,-.024)],torsoTex='top',sleeveTex='top',cuff='button',
  col=dict(brow='241a18',button='fff3dc',shoe='9c4a3a',trim='d9a441',under='f6efe2',strap='3a4a78',dark='1c1413'),tex=dict(top=plaid('f3e2c4','c9553f','35508a',11),low=weave('5a4c40','6d5d4e',70,70),extra=weave('5a4c40','6d5d4e',40,40)),
  hair=('17110f','2e2421','4a3d38'),beard=('120d0c','2b2220','453a36'),iris=('2a170c','74441f'),do='bald',beardT=(.62,.002,0),clothes=volodia,special=flip),
 Vira=dict(fem=True,thin=False,head=(.166,.154,.178),cheek=.075,jaw=.05,nose=.0165,scale=(.812,.93,.915),sh=.178,sleeve=.98,hem=.40,flare=.10,slippers=True,both=False,armout=0,part=16,wave=.012,
  torso=[(1.385,.066,.062,0.),(1.362,.100,.086,.002),(1.335,.150,.112,.002),(1.27,.180,.146,-.008),(1.19,.186,.160,-.012),(1.10,.186,.164,-.018),(1.02,.194,.180,-.028),(.96,.204,.186,-.026),(.900,.210,.180,-.014)],torsoTex='top',sleeveTex='top',cuff='trim',
  col=dict(brow='6f6863',button='fff3dc',shoe='c9553f',trim='fff3dc',under='f3e3d3',strap='e2503f',dark='3a2a26',lip='cf6a62'),tex=dict(top=weave('1f7f86','2f9aa0',60,60),low=weave('1f7f86','2f9aa0',60,60),extra=blooms('fff4dc',['e2503f','f28aa5','4f8fc0','f07f2e'],5)),
  hair=('86817f','b9b4b1','ece9e6'),iris=('1f3a4a','5d9ab5'),do='bob',clothes=vira,special=sew),
 Ihor=dict(MEN,fem=False,thin=True,head=(.158,.152,.182),cheek=.02,jaw=.05,scale=(.943,.90,.955),sh=.176,sleeve=.80,trz=.84,slippers=False,both=False,armout=8,
  torso=[(1.385,.070,.066,0.),(1.362,.104,.086,.002),(1.335,.150,.098,.002),(1.27,.170,.110,0.),(1.19,.166,.112,0.),(1.10,.156,.108,0.),(1.02,.152,.108,0.),(.96,.156,.112,0.),(.900,.162,.116,0.)],torsoTex='top',sleeveTex='top',cuff='white',
  col=dict(brow='8d8782',button='7a4a22',shoe='6b4630',trim='b97a1c',under='3d4660',strap='6b4630',dark='2b2220'),tex=dict(top=weave('f4f4f0','ffffff',60,60),low=weave('3a4562','4b5878',70,70),extra=knit('b8781a','eeb03c',14)),
  hair=('8a8683','bdb9b6','efedea'),beard=('8d8986','c9c5c1','f2f0ee'),iris=('26382a','6d9a63'),do='short',beardT=(.80,.010,0),clothes=ihor,special=blow),
 Nadiia=dict(fem=True,thin=False,head=(.164,.153,.180),cheek=.06,jaw=.06,nose=.0155,scale=(.880,.94,.930),sh=.176,sleeve=.98,hem=.22,flare=.075,slippers=False,both=False,armout=0,part=-15,
  torso=[(1.385,.066,.062,0.),(1.362,.100,.086,.002),(1.335,.148,.110,.002),(1.27,.174,.142,-.008),(1.19,.178,.152,-.010),(1.10,.176,.152,-.014),(1.02,.184,.166,-.022),(.96,.192,.172,-.020),(.900,.198,.168,-.012)],torsoTex='extra',sleeveTex='top',cuff='trim',
  col=dict(brow='a39d98',button='ffe08a',shoe='7a3550',trim='a81f4e',under='c9a48c',strap='a81f4e',dark='33241f',lip='d0566a'),tex=dict(top=knit('b92a5c','e0558a',12),low=plaid('3d4b7d','2f3a66','c8a2d8',7),extra=weave('fff6e8','ffffff',40,40)),
  hair=('d5d3d2','f3f2f1','ffffff'),iris=('2a4a35','6aa57c'),do='bob',length=.56,clothes=nadiia,special=rope),
 Kate=dict(fem=True,thin=True,head=(.160,.152,.182),cheek=.045,jaw=.10,nose=.0145,scale=(.945,.90,.945),sh=.158,sleeve=1.,hem=.40,flare=.105,slippers=False,sandals=True,bare=True,both=False,armout=2,part=7,
  torso=[(1.385,.064,.060,0.),(1.362,.094,.080,.002),(1.335,.138,.098,.002),(1.27,.156,.124,-.008),(1.19,.150,.122,-.008),(1.10,.146,.116,-.002),(1.02,.156,.124,-.002),(.96,.168,.134,-.004),(.900,.180,.144,-.002)],torsoTex='top',sleeveTex='top',cuff='trim',
  col=dict(brow='4a2d1f',button='d8dbe2',shoe='d8c3a2',trim='c9cdd8',under='f5c39c',strap='6b5d3a',dark='2a1710',lip='cf6a66'),tex=dict(top=weave('6f6340','85774f',64,64),low=weave('6f6340','85774f',72,72),extra=weave('5f5436','75683f',40,40)),face=dict(lid=.06,smile=1.05,brow=.35),
  hair=('26140d','4a2b1c','8a5b42'),iris=('2f170d','7a4426'),do='long',clothes=kate,special=hug,more=dict(Run=dash)))
for n in (os.environ.get('WHO') or 'Volodia,Vira,Ihor,Nadiia,Kate').split(','): make(n,P_[n])
if not os.environ.get('EXPORT'):
    for i,n in enumerate((os.environ.get('WHO') or 'Volodia,Vira,Ihor,Nadiia,Kate').split(',')): bpy.data.objects['ARM_'+n].location=(i*.95,0,0)
