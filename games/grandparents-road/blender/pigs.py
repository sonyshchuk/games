exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/lib.py').read()); exec(open(ROOT+'/blender/face.py').read()); exec(open(ROOT+'/blender/person.py').read())
S=lambda t,k=1,o=0.: sin(tau*(t*k+o)); LEG=((1,'L','F'),(-1,'R','F'),(1,'L','B'),(-1,'R','B'))
def make_pig(name,jn):
    COL='COL_'+name; wipe(COL); random.seed(5); sw=lambda i:((i+.3)/16,.02,(i+.7)/16,.042)
    A=dict(head=(0,.5,.5,1),body=(.5,.5,1,1),iris=(.5,.125,.625,.25),ear=(.625,.125,.75,.25))
    names=['skin','white','shine','dark','brow','lip','mouth','tongue','lid','paw','tuft','nose']
    for i,n in enumerate(names): A[n]=sw(i)
    c=dict(skin='c98f6a',white='fffdf8',shine='ffffff',dark='24140d',brow='4b2a16',lip='5a3018',mouth='6d1f22',tongue='f07a78',lid='6f4224',paw='1a1412',tuft='8a5630',nose='4a2817')
    if jn: c.update(lid='4a4240',paw='f3b6a4',tuft='ffffff',nose='ee9a8c',brow='3a2b26',lip='8a4a3c')
    T=Canvas()
    for i,n in enumerate(names): T.fill((i/16,0,(i+1)/16,.0625),hexc(c[n]))
    br=np.array(hexc('8f5a32')); dk=np.array(hexc('6a3f22')); wh=np.array(hexc('fbf6ee')); bk=np.array(hexc('2d2624')); cb=np.array(hexc('a8622f'))
    if not jn:
        for q in('head','body'): T.paint(A[q],lambda u,v,a:np.broadcast_to(br,a.shape))
        T.paint(A['body'],lambda u,v,a:a+(np.array(hexc('b98352'))-a)*np.clip(.55-np.abs(u-.75)*3.2,0,1)[...,None]); T.ellipse(A['head'],(.75,.36),(.10,.17),hexc('b98352'),1.,.9)
    else:
        for q in('head','body'): T.paint(A[q],lambda u,v,a:np.broadcast_to(wh,a.shape))
        T.ellipse(A['head'],(.86,.66),(.13,.30),bk,.10); T.ellipse(A['head'],(.99,.62),(.09,.30),bk,.10); T.ellipse(A['head'],(.02,.62),(.10,.28),bk,.10); T.ellipse(A['head'],(.61,.72),(.10,.22),cb,.10); T.ellipse(A['head'],(.40,.62),(.10,.25),cb,.10)
        T.ellipse(A['body'],(.30,.30),(.13,.17),bk,.10); T.ellipse(A['body'],(.13,.62),(.12,.15),cb,.10); T.ellipse(A['body'],(.42,.72),(.11,.12),cb,.10); T.ellipse(A['body'],(.02,.25),(.09,.13),cb,.10); T.ellipse(A['body'],(.98,.28),(.05,.10),cb,.10)
    for q in('head','body'): T.noise(A[q],.16,(2,11)); T.noise(A[q],.08,(3,5))
    T.fill(A['ear'],hexc('1a1412' if not jn else '332b29')); T.ellipse(A['ear'],(.5,.5),(.4,.4),hexc('2e2421' if not jn else 'e79a90'),.5)
    T.fill(A['iris'],hexc('20110b')); T.ellipse(A['iris'],(.5,.32),(.36,.26),hexc('6b3c20'),1.); T.ellipse(A['iris'],(.5,.55),(.3,.3),hexc('0f0604'),.12)
    M=material('MAT_'+name,T.image(f'T_{name}_BC'),.85,double=True); k=.92 if jn else 1.
    HC=V((0,-.172,.132))*k; HR=V((.093,.118,.082))*k # real guinea pig: a long wedge of a head, no neck
    B={'root':(None,(0,.0,0),(0,0,.05)),'body':('root',(0,.06*k,.10*k),(0,-.04*k,.11*k)),'head':('body',(0,-.08*k,.125*k),(0,-.20*k,.15*k)),'tuft':('head',(0,-.155*k,.205*k),(0,-.155*k,.255*k))}
    for s,n in((1,'L'),(-1,'R')):
        B[f'ear_{n}']=('head',(s*.058*k,-.122*k,.188*k),(s*.098*k,-.122*k,.150*k)); B[f'leg_F{n}']=('body',(s*.054*k,-.055*k,.055*k),(s*.054*k,-.070*k,.015)); B[f'leg_B{n}']=('body',(s*.068*k,.155*k,.050*k),(s*.068*k,.135*k,.015))
    ARM=armature('ARM_'+name,B,COL); objs=[]; ho=lambda y:smooth(-y,.065*k,.125*k)
    def body(rd):
        m=Mesh(); K=[(.245,.092,.028,.028),(.232,.097,.070,.060),(.195,.103,.102,.086),(.135,.108,.117,.095),(.060,.111,.118,.095),(-.015,.114,.111,.091),(-.075,.121,.100,.086),(-.130,.130,.086,.080)]
        keys=[]
        for y,z,rx,rz in K:
            g=rd*math.exp(-((y-.10)/.12)**2); q=1+.30*g; keys.append(((0,y*k,z*k+.018*k*g),V((rx*k*q,0,0)),V((0,0,rz*k*(1+.24*g))),{'body':1-ho(y*k),'head':ho(y*k)}))
        m.loft(keys,26,3,A['body'],True,True,lambda a,t:1+.012*sin(a*9+t*40)); return m
    b0=body(0.); o=b0.build(f'SM_{name}_Body',COL,M,80); objs.append(o)
    m=Mesh(); H={'head':1.}; m.ball(HC,HR,26,15,H,A['head'],None,lambda d:1+.05*math.exp(-((d.z+.35)/.35)**2)*(abs(d.x)**.6))
    # soft muzzle and nose
    m.ball(HC+V((0,-.098,-.026))*k,(.045*k,.038*k,.034*k),14,8,H,(.355,.62,.395,.72)); m.ball(HC+V((0,-.135,-.006))*k,(.013*k,.008*k,.008*k),10,6,H,A['nose']); objs.append(m.build(f'SM_{name}_Head',COL,M,80))
    m=Mesh()
    for s,n in((1,'L'),(-1,'R')):
        W={f'ear_{n}':1.}; R=Matrix.Rotation(s*rad(52),3,'Y')@Matrix.Rotation(rad(-14),3,'X'); m.ball(V((s*.080,-.122,.168))*k,(.036*k,.009*k,.027*k),14,8,W,A['ear'],R)
    if jn: # nervous, spiky hairdo
        for i in range(9): a=tau*i/8; q=.0 if i==8 else .026; b=V((q*cos(a)*.75,-.155+q*sin(a)*.9,.204)); d=V((q*cos(a)*1.2,q*sin(a)*1.0-.004,.052 if i<8 else .066)); m.tube([b*k,(b+d*.6)*k,(b+d)*k],[.016,.011,.001],7,{'tuft':1.},A['tuft'],caps=False)
    else: m.ball(V((0,-.155,.209))*k,(.028,.042,.010),12,6,{'tuft':1.},A['tuft'])
    for s,n,fb in LEG:
        W={f'leg_{fb}{n}':1.}; h=V(B[f'leg_{fb}{n}'][1]); y=h.y-.008
        m.loft([((h.x,h.y,h.z+.015),V((.032*k,0,0)),V((0,.034*k,0)),W),((h.x,y,.034),V((.026*k,0,0)),V((0,.028*k,0)),W),((h.x,y,.018),V((.024*k,0,0)),V((0,.026*k,0)),W)],10,2,(.12,.72,.2,.78) if not jn else A['tuft'],False,False); m.ball((h.x,y-.014,.016),(.027*k,.038*k,.016),12,6,W,A['paw'])
        if not jn: m.loft([((h.x,y,.031),V((.0275*k,0,0)),V((0,.0295*k,0)),W),((h.x,y,.018),V((.0265*k,0,0)),V((0,.0285*k,0)),W)],10,1,A['paw'],False,False) # black just above the paw
    objs.append(m.build(f'SM_{name}_Limbs',COL,M,80))
    HS=HR
    def surf(x,z,l=0.):
        kk=z/HS.z; X=x/(HS.x*1.02); q=1-X*X-kk*kk
        if q<=0: r_=math.sqrt(X*X+kk*kk); X/=r_; kk/=r_; q=0
        y=math.sqrt(q); base=V((X*HS.x*1.02,-HS.y*y,kk*HS.z)); n=V((X/HS.x,-y/HS.y,kk/HS.z)).normalized()
        if z<-.008*k and abs(x)<.045*k: # sit on the muzzle
            u=x/(.045*k); v=(z+.026*k)/(.034*k); t=1-u*u-v*v
            if t>0: base.y=min(base.y,-.098*k-.038*k*math.sqrt(t))
        return HC+base+n*l
    G=dict(ex=.051*k,ez=.022*k,ew=.0235*k,eh=.026*k,bul=.006,lash=.005,bz=.036*k,bh=.008,bw=.014*k,ba=.003,bt=.0055,mz=-.034*k,mw=.021*k,line=.0024)
    base=dict(lid=.16,brow=.75,bang=-.75,arch=1.4,smile=.8,mw=.95,op=.30,teeth=2.4) if not jn else dict(eye=1.08,pup=.78,smile=.1,mw=.8,teeth=2.2,op=.5,bang=-.45)
    E=dict(proud=dict(lid=.6,brow=.9,smile=1.1,mw=1.15,arch=1.6),scared=dict(eye=1.25,pup=.42,brow=1.4,bang=-1.,smile=-.3,op=.8,oup=.4,mw=.8,teeth=.8),chew=dict(lid=.25,low=.25,smile=.5,mw=.65,skew=.5,mx=.25,op=.3,teeth=2.5),blink=dict(lid=1.))
    f0=face_mesh(surf,G,base,A); f=f0.build(f'SM_{name}_Face',COL,M,60,recalc=False); shapes(f,f0,{n:face_mesh(surf,G,p,A).v for n,p in E.items()}); objs.append(f); bind(ARM,objs); check(objs,6000)
    hz=1.35 if jn else 1.
    def run(t):
        a,c=S(t),S(t,1,.25); p={'@body':(0,0,.022*abs(a)*hz),'body':(c*9*hz,0,a*5),'head':(-c*9,0,-a*5),'tuft':(20+c*18,0,0)}
        for s,n,fb in LEG: q=S(t,1,(.0 if fb=='F' else .42)+(.08 if s>0 else 0)); p[f'leg_{fb}{n}']=(-q*48,0,0); p[f'ear_{n}']=(0,s*(-10+c*26),0)
        return p
    def idle(t):
        b=S(t,2 if jn else 1); p={'body':(b*1.2,0,0),'head':(-2+b*2,S(t,1,.1)*(6 if not jn else 3),(S(t)*8 if not jn else S(t,3)*14)),'tuft':(b*4,0,0)}
        for s,n in((1,'L'),(-1,'R')): p[f'ear_{n}']=(0,s*max(0,S(t,3 if jn else 2,.2*s))*-14,0)
        return p
    def proud(t):
        b=S(t); p={'body':(-14+b*2,0,b*4),'head':(-6+b*3,b*5,0),'@body':(0,0,.012+.006*b),'tuft':(b*6,0,0)}
        for s,n in((1,'L'),(-1,'R')): p[f'ear_{n}']=(0,s*-20,0)
        p['leg_FL']=(-14-b*8,0,0); p['leg_FR']=(-14+b*8,0,0); return p
    def sit(t): # riding in the box: noses up, they sniff the trip
        b=S(t); q=S(t,3 if not jn else 5); p={'body':(-10+b*1.5,0,b*3),'head':(-2+q*2.5,b*5,S(t,1,.3)*(12 if not jn else 18)),'tuft':(b*4,0,0)}
        for s,n in((1,'L'),(-1,'R')): p[f'ear_{n}']=(0,s*max(0,S(t,2,.2*s))*-16,0)
        return p
    def bounce(t):
        j=abs(S(t,1)); p={'@body':(0,0,.05*j),'body':(-6+S(t)*6,0,0),'head':(-8+S(t,1,.2)*8,S(t)*6,0),'tuft':(20*(1-j),0,0)}
        for s,n in((1,'L'),(-1,'R')): p[f'ear_{n}']=(0,s*(24-52*j),0)
        for s,n,fb in LEG: p[f'leg_{fb}{n}']=(-14*j if fb=='F' else 14*j,0,0)
        return p
    def squeak(t):
        z=S(t,5); p={'@body':(0,0,.018*abs(z)),'body':(-20,z*3,0),'head':(-16+z*4,z*4,0),'tuft':(z*14,0,0),'leg_FL':(-26-z*10,0,0),'leg_FR':(-26+z*10,0,0)}
        for s,n in((1,'L'),(-1,'R')): p[f'ear_{n}']=(0,s*(-24+z*8),0)
        return p
    def eat(t):
        b=S(t,2); p={'head':(10+b*7,0,S(t)*5),'body':(4,0,0),'tuft':(b*8,0,0)}
        for s,n in((1,'L'),(-1,'R')): p[f'ear_{n}']=(0,s*b*10,0)
        return p
    for n,fr,fn,l,st in(('Idle',60,idle,1,2 if jn else 3),('Sit',70,sit,1,2),('Bounce',18,bounce,1,1),('Squeak',30,squeak,1,1),('Eat',16,eat,1,1)): clip(ARM,f'AN_{name}_{n}',fr,fn,bool(l),st)
    finish_clips(ARM); finish(name,M); return ARM
ARMS=[make_pig('Capybara',False),make_pig('Johnson',True)]
