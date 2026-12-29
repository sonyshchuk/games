"""The four grandparents. One body plan (1.80 m, from Dad), then stretched to each one's height; clothes, hair and belly differ."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/lib.py').read()); exec(open(ROOT+'/blender/face.py').read()); exec(open(ROOT+'/blender/person.py').read())
sw=lambda i:((i+.3)/16,.02,(i+.7)/16,.042); H=lambda h:np.array(hexc(h))
r=lambda x,y:(V((x,0,0)),V((0,y,0)))
def weave(a0,a1,fu,fv):
    def f(u,v,a): k=.5+.25*np.sin(u*tau*fu)+.25*np.sin(v*tau*fv); return H(a0)+(H(a1)-H(a0))*k[...,None]
    return f
def plaid(base,c1,c2,n):
    def f(u,v,a):
        c=np.broadcast_to(H(base),a.shape).copy(); x=(u*n)%1; y=(v*n)%1
        for q in(x,y): c=np.where((q<.42)[...,None],c*.55+H(c1)*.45,c); c=np.where((np.abs(q-.70)<.045)[...,None],c*.35+H(c2)*.65,c)
        return c
    return f
def knit(c0,c1,n):
    def f(u,v,a): x=(u*n)%1; y=(v*n*1.2+np.abs(x-.5)*.9)%1; k=np.clip(1.15-np.abs(y-.5)*1.6-np.abs(np.abs(x-.5)-.25)*1.2,0,1); return H(c0)+(H(c1)-H(c0))*k[...,None]
    return f
def blooms(base,cols,n,seed=3,rr=.30):
    rng=np.random.default_rng(seed)
    def f(u,v,a):
        c=np.broadcast_to(H(base),a.shape).copy()
        for i in range(n):
            for j in range(n):
                cx,cy=(i+.5+rng.uniform(-.18,.18))/n,(j+.5+rng.uniform(-.18,.18))/n; k=cols[rng.integers(len(cols))]; ph=rng.random()*tau; dx,dy=(u-cx)*n,(v-cy)*n; d=np.sqrt(dx*dx+dy*dy); an=np.arctan2(dy,dx); R=rr*(.72+.28*np.cos(an*5+ph)); c[d<R]=H(k); c[d<rr*.30]=H('ffd23f'); lf=np.sqrt(((dx-rr*1.1)/.12)**2+((dy+rr*.8)/.07)**2); c[lf<1]=H('5d9a4a')
        return c
    return f
def strands(h0,h1,shine,n=15):
    def f(u,v,a): s=.5+.25*np.sin(u*tau*n+np.sin(v*5)*.7)+.25*np.sin(u*tau*37+1.3); c=H(h0)+(H(h1)-H(h0))*s[...,None]; g=np.exp(-((v-.74)/.08)**2)*(.35+.65*s); return c+(H(shine)-c)*(g*.5)[...,None]
    return f
def long_hair(g):
    """Straight, down to the waist, a natural parting; falls over both shoulders in front and down the back."""
    m,hc,hr,HD,A,c,S,HR=(g[k] for k in('m','hc','hr','HD','A','c','S','HR')); part=rad(c.get('part',6))
    def edge(f): d=(f-part); d=d/(rad(60)+part) if d<0 else d/(rad(60)-part); d=abs(d); return lerp(.86,.02,smooth(d,.0,1.)**.75) if d<1 else lerp(.02,-.45,smooth(abs(f),rad(60),rad(85)))
    rows=[]
    for i in range(1,12):
        t=i/11; row=[]
        for j in range(S): a=tau*j/S; fa=(a+pi/2+pi)%tau-pi; p=math.acos(edge(fa))*t**.9; gr=.014*math.exp(-((fa-part)/.06)**2)*(1-t*.3); f=1.02+.008*cos(a*16)*t-gr+.02*smooth(t,.6,1)*(abs(fa)<rad(70)); row.append((hc+V((hr.x*sin(p)*cos(a)*f,hr.y*sin(p)*sin(a)*f,hr.z*cos(p)*1.02-gr*.3)),HD))
        rows.append(row)
    ids=m.grid(rows,(.5,.5,.75,.34),True); m.cap(ids[0],hc+V((0,0,hr.z*1.02-.004)),HD,(.6,.49),True)
    W=lambda z:HD if z>1.47 else mixw(HD,{'chest':1.},smooth(1.47-z,0,.14)) if z>1.30 else mixw({'chest':1.},{'spine':1.},smooth(1.30-z,0,.22))
    rows=[]; S2=52
    for z,q,d,op in[(1.67,.158,.170,34),(1.62,.172,.176,33),(1.56,.180,.178,31),(1.50,.180,.172,28),(1.44,.176,.160,24),(1.38,.176,.152,18),(1.32,.182,.156,10),(1.24,.186,.166,6),(1.16,.184,.172,8),(1.08,.178,.174,12),(1.01,.166,.170,18),(.975,.150,.160,22),(.968,.130,.145,24)]:
        row=[] # down the back, tapering to the waist
        for j in range(S2+1): e=j/S2; a0=rad(op); a=a0+(pi-2*a0)*e; f=1+.012*cos(a*22)+.010*sin(a*9+z*4); row.append((V((q*cos(a)*f,d*sin(a)*f+.012,z-.022*abs(sin(e*pi*7))*smooth(1.2-z,0,.2))),W(z)))
        rows.append(row)
    m.grid(rows,(.5,.48,.75,.25))
    for s in(-1,1): # the locks in front, over the shoulders
        K=[]
        for z,x,y,rx,ry in((1.70,.100,.000,.010,.040),(1.66,.132,-.012,.022,.060),(1.60,.150,-.030,.030,.062),(1.52,.158,-.052,.032,.058),(1.45,.152,-.070,.034,.050),(1.385,.136,-.096,.038,.036),(1.32,.122,-.134,.044,.028),(1.24,.112,-.158,.047,.026),(1.15,.108,-.160,.045,.025),(1.06,.106,-.150,.036,.022),(1.00,.108,-.142,.018,.014),(.985,.109,-.140,.004,.004)): K.append(((s*x,y,z),V((rx,-s*rx*.25,0)),V((s*ry*.2,ry,0)),W(z)))
        m.loft(K,14,2,(.5,.26,.75,.47),True,True,lambda a,t:1+.05*sin(a*4+t*5))
def make(name,c):
    COL='COL_'+name; wipe(COL); random.seed(9); fem=c['fem']
    A=dict(head=(0,.5,.5,1),top=(.5,.5,1,1),low=(0,.125,.5,.5),hair=(.5,.25,.75,.5),extra=(.75,.25,1,.5),iris=(.5,.125,.625,.25),beard=(.625,.125,1,.25))
    names=['skin','white','shine','dark','brow','lip','mouth','tongue','lid','button','shoe','sole','trim','under','strap','ear']
    for i,n in enumerate(names): A[n]=sw(i)
    col=dict(skin='f5c39c',white='fffdf8',shine='ffffff',dark='2b1a14',lip='cc7566',mouth='7a1f24',tongue='f07a78',lid='e8b08c',ear='efb38e',sole='6b5140'); col.update(c['col']); T=Canvas()
    for i,n in enumerate(names): T.fill((i/16,0,(i+1)/16,.0625),hexc(col[n]))
    T.fill(A['head'],hexc(col['skin']))
    for du in(-.11,.11): T.ellipse(A['head'],(.75+du,.39),(.055,.062),hexc('f58d7c'),1.,.62)
    for k in('top','low','extra'): T.paint(A[k],c['tex'][k])
    T.noise(A['top'],.05,(2,2)); T.noise(A['low'],.07,(2,2)); T.paint(A['hair'],strands(*c['hair'])); T.paint(A['beard'],strands(*c.get('beard',c['hair'])[:3],9))
    T.fill(A['iris'],hexc(c['iris'][0])); T.ellipse(A['iris'],(.5,.34),(.36,.26),hexc(c['iris'][1]),1.); T.ellipse(A['iris'],(.5,.54),(.27,.27),hexc('120704'),.12)
    MAT=material('MAT_'+name,T.image(f'T_{name}_BC'),.82,double=True)
    kz,kx,kh=c['scale']; NZ=1.42
    def fit(p):
        p=V(p); q=smooth(p.z,1.30,1.45); z=p.z*kz if p.z<NZ else NZ*kz+(p.z-NZ)*kh; k=lerp(kx,kh,q); return V((p.x*k,p.y*k,z))
    B={'root':(None,(0,0,0),(0,0,.12)),'hips':('root',(0,0,.90),(0,0,1.00)),'spine':('hips',(0,0,1.00),(0,0,1.15)),'chest':('spine',(0,0,1.15),(0,0,1.35)),'neck':('chest',(0,0,1.35),(0,0,1.445)),'head':('neck',(0,0,1.445),(0,0,1.68))}; sh=c['sh']
    for s,n in SD:
        B[f'arm_upper_{n}']=('chest',(s*sh,0,1.325),(s*(sh+.125),0,1.095)); B[f'arm_lower_{n}']=(f'arm_upper_{n}',(s*(sh+.125),0,1.095),(s*(sh+.225),-.008,.890)); B[f'hand_{n}']=(f'arm_lower_{n}',(s*(sh+.225),-.008,.890),(s*(sh+.265),-.008,.800))
        B[f'leg_upper_{n}']=('hips',(s*.092,0,.88),(s*.098,-.006,.475)); B[f'leg_lower_{n}']=(f'leg_upper_{n}',(s*.098,-.006,.475),(s*.100,.006,.095)); B[f'foot_{n}']=(f'leg_lower_{n}',(s*.100,.006,.095),(s*.104,-.14,.03))
    if fem: B['skirt_F']=('hips',(0,0,.88),(0,-.02,.5)); B['skirt_B']=('hips',(0,0,.88),(0,.02,.5))
    B={k:(p,fit(a),fit(b)) for k,(p,a,b) in B.items()}; ARM=armature('ARM_'+name,B,COL); HD={'head':1.}; objs=[]
    def out(m,part,angle=50,recalc=True): m.v=[fit(p) for p in m.v]; objs.append(m.build(f'SM_{name}_{part}',COL,MAT,angle,recalc)); return objs[-1]
    HC=V((0,-.012,1.600)); HR=V(c['head']); ch=c['cheek']; wid=lambda k:1+ch*math.exp(-((k+.40)/.40)**2)-.05*smooth(k,.4,1.)-c['jaw']*smooth(-k,.5,1.)
    def surf(x,z,l=0.):
        k=z/HR.z; w=wid(k); X=x/(HR.x*w); q=1-X*X-k*k
        if q<=0: rr=math.sqrt(X*X+k*k); X/=rr; k/=rr; q=0
        y=math.sqrt(q); n=V((X/HR.x,-y/HR.y,k/HR.z)).normalized(); return HC+V((X*HR.x*w,-HR.y*w*y,k*HR.z))+n*l
    # head, ears, neck
    m=Mesh(); rows=[]
    for i in range(1,17): p=pi*i/17; k=-cos(p); w=wid(k); rows.append([(HC+V((HR.x*w*sin(p)*cos(tau*j/28),HR.y*w*sin(p)*sin(tau*j/28),HR.z*k)),HD) for j in range(28)])
    ids=m.grid(rows,A['head'],True); m.cap(ids[0],HC-V((0,0,HR.z)),HD,A['skin'][:2],True); m.cap(ids[-1],HC+V((0,0,HR.z)),HD,A['skin'][:2]); nk=.062 if fem or c['thin'] else .076
    m.loft([((0,.012,1.30),*r(nk*1.1,nk),{'chest':1}),((0,.008,1.37),*r(nk,nk*.95),{'chest':.4,'neck':.6}),((0,.004,1.47),*r(nk*.97,nk*.95),{'neck':.4,'head':.6})],14,3,A['skin'],False,False)
    if not fem:
        for s in(-1,1): m.ball((s*HR.x*1.03,.012,1.590),(.024,.036,.048),10,7,HD,A['ear']); m.ball((s*HR.x*1.12,.004,1.592),(.008,.020,.030),8,5,HD,A['lid'])
    out(m,'Head')
    # hands
    m=Mesh(); hx=sh+.251
    for s,n in SD: W={f'hand_{n}':1.}; d=V((s*.41,0,-.91)); q=V((0,0,1)).rotation_difference(d).to_matrix(); k=.90 if fem or c['thin'] else 1.; m.ball(V((s*hx,-.008,.836)),(.036*k,.027*k,.058*k),12,8,W,A['skin'],q); m.ball(V((s*(hx-.020),-.042,.848)),(.016*k,.016*k,.034*k),8,6,W,A['skin'],q)
    out(m,'Hands')
    # torso
    TO=c['torso']; TW=lambda z:{'neck':.5,'chest':.5} if z>1.37 else {'chest':1.} if z>1.20 else {'chest':.45,'spine':.55} if z>1.08 else {'spine':.75,'hips':.25} if z>.98 else {'hips':1.}
    def ab(z):
        z0=clamp(z,TO[-1][0],TO[0][0]); i=next(k for k in range(len(TO)-1) if TO[k][0]>=z0>=TO[k+1][0]); t=(TO[i][0]-z0)/(TO[i][0]-TO[i+1][0]); return tuple(lerp(TO[i][k],TO[i+1][k],t) for k in(1,2,3))
    def ts(z,f,l=0.): a,b,y=ab(z); return V((sin(f)*(a+l),y-cos(f)*(b+l),z)) # f: 0 = front, + = her left
    m=Mesh(); m.loft([((0,y,z),*r(a,b),TW(z)) for z,a,b,y in TO],32,3,A[c['torsoTex']],False,False); out(m,'Torso')
    # lower body
    m=Mesh(); tz=c['trz'] if not fem else 0
    if not fem:
        a9,b9,y9=ab(.965); m.loft([((0,y9,.985),*r(a9+.003,b9+.004),{'hips':1}),((0,y9,.90),*r(a9*.98,b9*.97),{'hips':1}),((0,y9*.4,.835),*r(.196*tz,.142*tz),{'hips':1}),((0,.004,.79),*r(.165*tz,.105*tz),{'hips':1})],28,3,(.27,.42,.48,.49),False,True)
        for s,n in SD:
            U,L=f'leg_upper_{n}',f'leg_lower_{n}'; X=lambda z:s*(.100-.008*smooth(z,.5,.9)); q=tz
            m.loft([((X(.89)*.92,.004,.89),*r(.098*q,.116*q),{'hips':.75,U:.25}),((X(.79),.002,.79),*r(.100*q,.111*q),{U:.85,'hips':.15}),((X(.66),0,.66),*r(.097*q,.104*q),{U:1}),((X(.54),-.004,.54),*r(.091*q,.097*q),{U:1}),((X(.48),-.005,.48),*r(.090*q,.095*q),{U:.6,L:.4}),((X(.42),-.002,.42),*r(.088*q,.092*q),{U:.15,L:.85}),((X(.28),.002,.28),*r(.087*q,.091*q),{L:1}),((X(.14),.004,.125),*r(.088*q,.092*q),{L:1}),((X(.14),.004,.10),*r(.080*q,.084*q),{L:1})],20,2,(.02,.135,.24,.44),False,True)
    else:
        rows=[]; NS=40; a0,b0,y0=ab(.90); ln=c['hem']; zs=[1.0,.95,.90,.82,.73,.64,.55]+[z for z in(.46,.38,.30,.24) if z>ln+.03]+[ln+.012,ln,ln+.002]
        for i,z in enumerate(zs):
            d=smooth(1.-z,.08,.50); leg=smooth(1.-z,.06,.24); fl=c['flare']*smooth(1.-z,.1,.78); a1,b1,y1=ab(max(z,.90)); row=[]; inn=.012 if i==len(zs)-1 else 0
            for q in range(NS):
                a=tau*q/NS; f=1+.034*d*sin(a*10); x=(a1+.006+fl-inn)*cos(a)*f; y=(b1+.006+fl*.8-inn)*sin(a)*f+lerp(y1,.0,d); front=smooth(-sin(a),-.45,.45); w={'hips':1-leg,'skirt_F':leg*front,'skirt_B':leg*(1-front)} if z<1. else {'spine':.6,'hips':.4}; row.append(((x,y,z),{k:v for k,v in w.items() if v>.001}))
            rows.append(row)
        m.grid(rows,A['low'],True)
        for s,n in SD: U,L=f'leg_upper_{n}',f'leg_lower_{n}'; m.loft([((s*.092,0,.70),*r(.062,.066),{U:1}),((s*.098,-.005,.50),*r(.060,.064),{U:.7,L:.3}),((s*.099,-.004,.45),*r(.060,.064),{U:.4,L:.6}),((s*.100,0,.30),*r(.060,.064),{L:1}),((s*.100,.004,.10),*r(.046,.050),{L:1})],14,2,A['under'],True,False)
    out(m,'Low')
    # shoes or slippers
    m=Mesh()
    for s,n in SD if c.get('sandals') else ():
        F={f'foot_{n}':1.}; x=s*.102; m.loft([((x,-.050,.004),*r(.050,.146),F),((x,-.050,.020),*r(.054,.150),F),((x,-.050,.026),*r(.050,.146),F)],20,1,A['shoe']); m.ball((x,-.100,.046),(.042,.080,.030),12,7,F,A['skin']); m.ball((x,.010,.062),(.040,.090,.048),12,7,F,A['skin'])
        for q in(-1.6,-.8,0,.8,1.6): m.ball((x+q*.0175,-.176+abs(q)*.012,.036),(.0115,.018,.0125),7,5,F,A['skin'])
        for y,h,w in((-.125,.082,.050),(-.078,.094,.050)): m.tube([V((x+w*cos(pi*j/8),y,.024+(h-.024)*sin(pi*j/8)**.8)) for j in range(9)],.0095,6,F,A['trim'])
        m.tube([V((x+.052*cos(tau*j/14),.012+.056*sin(tau*j/14),.105)) for j in range(15)],.0075,6,F,A['trim'],caps=False); m.ball((x+s*.050,-.004,.106),.012,7,5,F,A['shine'])
    for s,n in () if c.get('sandals') else SD:
        F={f'foot_{n}':1.}; x=s*.102; m.loft([((x,-.050,.004),*r(.056,.150),F),((x,-.050,.022),*r(.060,.156),F),((x,-.050,.030),*r(.056,.150),F)],20,1,A['sole'])
        m.ball((x,-.120,.050),(.054,.080,.048),14,8,F,A['shoe'])
        if c['slippers']: m.loft([((x,-.070,.060),*r(.052,.060),F),((x,-.045,.088),*r(.046,.050),F),((x,-.030,.090),*r(.036,.040),F)],16,1,A['trim'],False,False); m.ball((x,-.165,.088),.020,8,6,F,A['trim']); m.ball((x,.045,.040),(.046,.050,.036),12,7,F,A['under'])
        else: m.ball((x,-.010,.070),(.054,.110,.056),14,8,F,A['shoe']); m.ball((x,.060,.062),(.050,.044,.055),12,8,F,A['shoe']); m.ball((x,-.075,.098),(.026,.040,.012),8,5,F,A['trim'])
    out(m,'Shoes')
    # sleeves
    m=Mesh(); q0=c['sleeve']
    for s,n in SD if c.get('bare') else (): # no sleeves: just arms
        U,L=f'arm_upper_{n}',f'arm_lower_{n}'; a0,a1=V((s*(sh-.012),0,1.318)),V((s*(sh+.225),-.008,.890)); d=(a1-a0).normalized(); u=V((0,1,0)); v=d.cross(u); P=lambda t:a0+(a1-a0)*t
        m.loft([(P(t),u*q,v*q,w) for t,q,w in[(-.10,.020,{'chest':1}),(-.07,.042,{'chest':1}),(0,.055,{'chest':.7,U:.3}),(.10,.054,{U:1}),(.30,.049,{U:1}),(.46,.045,{U:.75,L:.25}),(.52,.045,{U:.5,L:.5}),(.58,.045,{U:.25,L:.75}),(.72,.044,{L:1}),(.90,.036,{L:1}),(1.02,.031,{L:1}),(1.09,.026,{L:.4,f'hand_{n}':.6})]],16,2,A['skin'],True,True)
    for s,n in () if c.get('bare') else SD:
        U,L=f'arm_upper_{n}',f'arm_lower_{n}'; a0,a1=V((s*(sh-.019),0,1.318)),V((s*(sh+.225),-.008,.890)); d=(a1-a0).normalized(); u=V((0,1,0)); v=d.cross(u); P=lambda t:a0+(a1-a0)*t; fold=lambda a,t:1+.022*sin(a*5+t*26)*smooth(t,.2,.5)
        m.loft([(P(t),u*q*q0,v*q*q0,w) for t,q,w in[(-.13,.020,{'chest':1}),(-.105,.056,{'chest':1}),(-.05,.080,{'chest':.85,U:.15}),(.04,.089,{'chest':.5,U:.5}),(.16,.087,{U:1}),(.34,.080,{U:1}),(.46,.076,{U:.75,L:.25}),(.52,.075,{U:.5,L:.5}),(.58,.074,{U:.25,L:.75}),(.74,.070,{L:1}),(.90,.062,{L:1})]],20,2,(.52,.52,.75,.98) if c['sleeveTex']=='top' else A[c['sleeveTex']],False,False,fold)
        m.loft([(P(t),u*q*q0,v*q*q0,{L:1}) for t,q in[(.87,.061),(.88,.067),(.985,.064),(.99,.052)]],18,1,A[c['cuff']],False,False)
    out(m,'Sleeves')
    c['clothes'](globals()|locals())
    # hair
    m=Mesh(); hc=HC+V((0,.010,.004)); hr=HR+V((.010,.013,.012)); S=56; kind=c['do']
    if kind=='bald': # a short dark band round the back, and three hairs that never gave up
        rows=[]
        for i in range(8):
            t=i/7; row=[]
            for j in range(37):
                f=rad(78)+rad(204)*j/36; z=lerp(.36-.30*abs(cos((f-pi)*.5))**4*0,-.50,t); lift=.010*sin(pi*clamp(t*.94+.04))*(min(1,min(j,36-j)/3)); k=clamp(z,-1,1); w=wid(k); g=math.sqrt(1-k*k); row.append((HC+V(((HR.x*w*g+lift)*sin(f),-(HR.y*w*g+lift)*cos(f),HR.z*k)),HD))
            rows.append(row)
        m.grid(rows[::-1],A['hair'])
        for x,b in((-.02,-.05),(0,.0),(.02,.05)): m.tube([surf(x,.172,-.004)+V((0,.05,0)),V((x*1.6+b*.3,-.02,1.812)),V((x*2+b,-.055,1.822)),V((x*2+b*1.6,-.08,1.806))],[.0045,.004,.003,.0012],5,HD,A['dark'],2)
    elif kind=='short':
        def edge(f): f=abs(f); return lerp(.66,.42,smooth(f,0,rad(52))) if f<rad(52) else lerp(.42,-.16,smooth(f,rad(52),rad(74))) if f<rad(74) else lerp(-.16,.02,smooth(f,rad(86),rad(97))) if f<rad(100) else lerp(.02,-.62,smooth(f,rad(100),rad(122)))
        rows=[]
        for i in range(1,14):
            t=i/13; row=[]
            for j in range(S):
                a=tau*j/S; fa=(a+pi/2+pi)%tau-pi; p=math.acos(edge(fa))*t**.9; top=max(0,cos(p)); vol=.014*top+.016*top*top*math.exp(-((fa+rad(20))/.9)**2); lay=.0045*sin(a*26+p*5); k=1+vol/.17+lay*smooth(t,.1,.5)-.055*smooth(t,.93,1.); row.append((hc+V((hr.x*sin(p)*cos(a)*k,hr.y*sin(p)*sin(a)*k,hr.z*cos(p)*(1+vol/.17))),HD))
            rows.append(row)
        ids=m.grid(rows[::-1],A['hair'],True); m.cap(ids[-1],hc+V((0,0,hr.z*1.09)),HD,(.62,.47))
        for i in range(9): f=rad(20-i*8.5); p0=math.acos(.66)*.98; b=lambda p,l,df=0:hc+V((hr.x*sin(p)*sin(f+df)*(1+l),-hr.y*sin(p)*cos(f+df)*(1+l),hr.z*cos(p)*(1+l))); m.tube([b(p0-.42,.08,.10),b(p0-.20,.14,.04),b(p0-.02,.10,-.08),b(p0+.07,.04,-.16)],[.022,.024,.018,.005],6,HD,(.56,.40,.62,.48),2)
    elif kind=='long': long_hair(globals()|locals())
    else: # a bob that ends just above the shoulders, softly turned in
        part=rad(c.get('part',14)); 
        def edge(f): d=(f-part); d=d/(rad(62)+part) if d<0 else d/(rad(62)-part); d=abs(d); return lerp(.80,.06,smooth(d,.0,1.)**.8) if d<1 else lerp(.06,-.45,smooth(abs(f),rad(62),rad(85)))
        rows=[]
        for i in range(1,12):
            t=i/11; row=[]
            for j in range(S):
                a=tau*j/S; fa=(a+pi/2+pi)%tau-pi; p=math.acos(edge(fa))*t**.9; gr=.012*math.exp(-((fa-part)/.07)**2)*(1-t*.3); wv=c.get('wave',0)*sin(a*9+p*6)*t; f=1.06+.012*cos(a*14)*t-gr+.03*smooth(t,.6,1)*(abs(fa)<rad(70))+wv; row.append((hc+V((hr.x*sin(p)*cos(a)*f,hr.y*sin(p)*sin(a)*f,hr.z*cos(p)*1.05-gr*.3)),HD))
            rows.append(row)
        ids=m.grid(rows,(.5,.5,.75,.34),True); m.cap(ids[0],hc+V((0,0,hr.z*1.05-.004)),HD,(.6,.49),True); rows=[]; S2=48; X=HR.x/.166
        for z,q,k in[(1.67,.158,0),(1.63,.176,0),(1.58,.187,.1),(1.52,.194,.3),(1.47,.198,.6),(1.43,.196,.85),(1.405,.186,1.),(1.395,.170,1.),(1.402,.150,1.)]:
            z=1.67-(1.67-z)*c.get('length',1.); row=[]
            for j in range(S2+1):
                e=j/S2; a0=lerp(rad(-34),rad(-8),smooth(k,.3,1.)); a=a0+(pi-2*a0)*e; f=1+.012*cos(a*20)+.022*smooth(k,.6,1)*abs(sin(e*pi*8))+c.get('wave',0)*sin(z*70+a*5); x,y=q*X*cos(a)*f,q*.96*sin(a)*f+.012; row.append((V((x,y,z-.010*abs(sin(e*pi*8))*smooth(k,.8,1))),HD))
            rows.append(row)
        m.grid(rows,(.5,.48,.75,.25))
    for i,t in enumerate(m.uv): m.uv[i]=[(clamp(u,.515,.735),clamp(v,.265,.485)) if v>.1 else (u,v) for u,v in t]
    out(m,'Hair',72)
    if 'beardT' in c:
        th,lo,cut=c['beardT']; m=Mesh(); Cn=46; Rn=11; rows=[]
        def cheek(f): f=abs(f); return lerp(-.70,-.38,smooth(f,rad(13),rad(30))) if f<rad(30) else lerp(-.38,-.32,smooth(f,rad(30),rad(58))) if f<rad(58) else lerp(-.32,.10,smooth(f,rad(58),rad(84)))
        for i in range(Rn+1):
            t=i/Rn; row=[]
            for j in range(Cn+1):
                f=rad(-86+172*j/Cn); k=lerp(cheek(f),-1.02,t); kk=clamp(k,-.985,1); ring=(1-abs(kk)**2.9)**(1/2.9); w=wid(kk); thick=(.022+.016*math.exp(-(f/.55)**2))*th*min(1,sin(pi*clamp(t)*.86+.10)*1.25)*smooth(t,-.02,.12)*(1-.55*smooth(abs(f),rad(62),rad(86))); chin=.020*th*math.exp(-(f/.50)**2)*smooth(t,.35,.9); x=(HR.x*w*ring+thick)*sin(f); y=-(HR.y*w*ring+thick+chin)*cos(f); z=HR.z*k-lo*smooth(t,.6,1)-thick*.35*smooth(t,.5,1); q=1+.012*sin(j*2.3+i*1.7); row.append((HC+V((x*q,y*q,z)),HD))
            rows.append(row)
        ids=m.grid(rows[::-1],A['beard']); base=ids[0]; cc=m.vert(HC+V((0,-.045,-HR.z-lo-.004)),HD)
        for j in range(Cn): m.face([base[j+1],base[j],cc],[(A['beard'][0]+.18,A['beard'][1]+.02)]*3)
        for s in(-1,1): m.tube([surf(s*.004,-.060,.012),surf(s*.026,-.062,.017),surf(s*.052,-.078,.014),surf(s*.070,-.104,.008)],[.0125,.0175,.0150,.007],8,HD,(.70,.15,.95,.23),2)
        out(m,'Beard',75)
    G=dict(ex=.060,ez=.008,ew=.036,eh=.043,bul=.005,lash=.0070 if fem else .0060,bz=.066,bh=.015,bw=.033,ba=.007,bt=.0085 if fem else .0125,mz=-.092,mw=.040,line=.0035,nose=(0,-.036,c['nose'])); base=dict(lid=.12,brow=.3,bang=-.15,arch=1.3,smile=.95,mw=1.,pup=1.05); base.update(c.get('face',{}))
    EX=dict(laugh=dict(lid=.36,low=.95,smile=1.2,op=.85,mw=1.15,tongue=.8,teeth=1.,brow=.7,bang=-.15,arch=1.3),wow=dict(eye=1.10,brow=1.1,bang=-.25,smile=.4,op=.6,oup=.25,mw=.6,tongue=.5),blow=dict(lid=.35,brow=.4,bang=-.1,smile=.0,op=.30,oup=.28,mw=.30),blink=dict(lid=1.,smile=1.))
    f0=face_mesh(surf,G,base,A); F0=[fit(p) for p in f0.v]; keys={n:[fit(p) for p in face_mesh(surf,G,p_,A).v] for n,p_ in EX.items()}; f0.v=F0; face=f0.build(f'SM_{name}_Face',COL,MAT,60,recalc=False); objs.append(face); shapes(face,f0,keys)
    bind(ARM,objs); check(objs,20000); hip=.90*kz; wf=skirted if fem else (lambda f:f)
    def hang(p,b=0,out_=4):
        for s,n in SD: arm(p,n,(-4+b,s*out_,0),(-16,0,0)); p[f'leg_upper_{n}']=(0,s*-3,0); p[f'leg_lower_{n}']=(0,0,0)
        return p
    ao=c.get('armout',4)
    def idle(t): b=S_(t); return hang({'@hips':(.006*S_(t,1,.2),0,-.004+.004*b),'chest':(b*1.4,0,0),'head':(2+b,S_(t,1,.2)*4,S_(t,1,.3)*6)},b,ao)
    def wave(t):
        p=idle(t); 
        for s,n in(SD if c['both'] else SD[1:]): arm(p,n,(-18,s*(-78+6*S_(t,2)),0),(-6,s*(-38+24*S_(t,2,.1)),0),(0,s*S_(t,2,0)*16,0))
        p['spine']=(0,S_(t,2)*3,0); p['@hips']=(0,0,.012*abs(S_(t,2))); return p
    def laugh(t):
        b=abs(S_(t,2)); p=hang({'@hips':(0,0,-.018*b),'spine':(-5+b*7,0,0),'chest':(-6+b*6,0,S_(t)*3),'head':(-14+b*7,S_(t)*5,0)})
        for s,n in SD: arm(p,n,(-26,s*c.get('bellyout',14),0),(-66,0,s*-50))
        return p
    def picnic(t): b=S_(t); p={'spine':(-6,0,0),'chest':(2+b*1.4,0,0),'head':(6+b*2,S_(t,1,.2)*5,S_(t,1,.35)*9)}; arm(p,'L',(-30,ao,0),(-58,0,-30)); arm(p,'R',(-34+b*8,-ao,0),(-70+b*16,0,34)); return ground(p,hip,.14)
    for n,fr,f,st in(('Idle',60,idle,4),('Wave',36,wave,2),('Laugh',30,laugh,2),('Special',*c['special'](hang)),('Picnic',60,picnic,4),*((n_,*f_(hang)) for n_,f_ in c.get('more',{}).items())): clip(ARM,f'AN_{name}_{n}',fr,wf(f),True,st)
    finish_clips(ARM); finish(name,MAT)
