exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/five-more-minutes/blender/kit.py').read()); COL='COL_Props'; wipe(COL); rnd=random.Random(2)
def mk(name,ao=0,angle=45):
    def d(f): m=P(); f(m); m.done(name,COL,ao,angle); return f
    return d
# ---- snacks
@mk('snack0')
def _(m):
    m.colfn=lambda p:C('ff8a1f',.86+.14*(sin(p.z*70)>-.5)); m.loft([((0,0,.02),V((.012,0,0)),V((0,.012,0)),{}),((0,0,.12),V((.055,0,0)),V((0,.055,0)),{}),((0,0,.34),V((.095,0,0)),V((0,.095,0)),{}),((0,0,.42),V((.075,0,0)),V((0,.075,0)),{})],12,5); m.colfn=None
    for a in range(5): d=V((cos(a*1.257)*.09,sin(a*1.257)*.09,.20)); m.tubec([(0,0,.40),V((0,0,.42))+d*.6,V((0,0,.42))+d],[.02,.028,.004],'5fb03a')
@mk('snack1')
def _(m):
    R=RY(35); m.colfn=lambda p:C('4f9e3c',.9+.25*(abs(sin(math.atan2(p.y,p.x-.0)*4))>.8)); m.tube([R@V((0,0,z)) for z in(-.2,-.17,-.05,.08,.18,.21)],[.03,.075,.09,.09,.072,.03],12,None,(0,0,.01,.01),2); m.colfn=None
    m.v=[p+V((0,0,.24)) for p in m.v]
@mk('snack2')
def _(m):
    sh=lambda d:1-.16*abs(sin(math.atan2(d.y,d.x)*1.5))**2-.10*(d.z>.8); m.ballc((0,0,.22),(.15,.15,.17),'e8352b',18,12,None,sh); m.tubec([(0,0,.35),(0,.01,.40),(.03,.03,.46)],[.03,.018,.016],'4d9a35')
@mk('ice')
def _(m):
    m.colfn=lambda p:C('e2a04f',1. if (sin(p.z*60+math.atan2(p.y,p.x)*5)>-.4) else .82); m.loft([((0,0,0),V((.01,0,0)),V((0,.01,0)),{}),((0,0,.26),V((.10,0,0)),V((0,.10,0)),{})],14,8); m.colfn=None
    m.ballc((0,0,.32),(.13,.13,.12),'ff9ec4',14,9); m.ballc((.0,0,.45),(.105,.105,.10),'fff3d6',14,8); m.ballc((0,0,.555),.036,'e8352b',8,6); m.tubec([(0,0,.57),(.03,0,.64)],.007,'4d7a35',5)
    for i in range(16): a=i*2.4; m.boxc((cos(a)*.115,sin(a)*.115,.33+.018*(i%5)),(.03,.012,.012),('4fb3e8','ffd23f','7ccf5a')[i%3],.004,RZ(i*50))
@mk('scooter')
def _(m):
    m.boxc((0,0,.10),(.16,.62,.035),'ff5a4a',.015); 
    for y in(-.36,.34): m.tubec([(-.03,y,.075),(.03,y,.075)],.075,'33303a',14); m.tubec([(-.034,y,.075),(.034,y,.075)],.035,'ffd23f',10)
    m.tubec([(0,-.34,.10),(0,-.30,.40),(0,-.26,.72)],.022,'4fb3e8',8); m.tubec([(-.18,-.26,.72),(.18,-.26,.72)],.018,'d8dde6',8)
    for s in(-1,1): m.tubec([(s*.12,-.26,.72),(s*.21,-.26,.72)],.028,'7a3fd0',8); m.tubec([(s*.2,-.26,.72),(s*.24,-.22,.62)],[.012,.004],'ffd23f',5)
@mk('skateboard')
def _(m):
    m.tube([(0,y,z) for y,z in((-.36,.17),(-.28,.115),(0,.11),(.28,.115),(.36,.17))],[.05,.10,.11,.10,.05],10,None,(0,0,.01,.01),2,C('8a5be0')); m.v=[V((p.x,p.y,.12+(p.z-.12)*.35)) for p in m.v]
    for y in(-.2,.2):
        for x in(-.08,.08): m.tubec([(x-.02,y,.045),(x+.02,y,.045)],.045,'ffd23f',10)
    m.flower((0,0,.168),.07,'ff9ec4')
@mk('puddle')
def _(m):
    for k,(c,z) in enumerate((('2f8fd8',.012),('63bdf2',.02),('bfe8ff',.026))):
        q=(.80,.68,.30)[k]; o=V((0,0,0)) if k<2 else V((-.18,.2,0)); o1=m.col; m.col=C(c); ct=m.vert(o+V((0,0,z))); ids=[m.vert(o+V((cos(tau*j/28)*q*(1+.13*sin(j*1.35+.5)),sin(tau*j/28)*q*(.86+.10*sin(j*.9+2)),z))) for j in range(28)]
        for j in range(28): m.face([ids[j],ids[(j+1)%28],ct])
        m.col=o1
@mk('gum')
def _(m):
    m.ballc((0,0,.0),(.62,.56,.05),'ff6fb5',22,6,None,lambda d:1+.2*sin(math.atan2(d.y,d.x)*5)); m.ballc((.1,.05,.05),(.24,.22,.13),'ff8fc8',12,6); m.ballc((-.26,-.16,.03),(.12,.11,.07),'ff9fd0',10,5); m.ballc((.16,.0,.14),(.05,.04,.03),'ffd3ea',8,4)
# ---- poop, tools
@mk('poop')
def _(m):
    m.colfn=lambda p:C('6b3a1c',.78+.9*clamp(p.z)); pts=[];rr=[]
    for i in range(36): t=i/45; a=t*tau*3.1; q=.235*(1-t)**.85; pts.append((cos(a)*q,sin(a)*q,.085+t*.36)); rr.append(.105*(1-t)**.6+.012)
    m.tube(pts,rr,9); m.ball((0,0,.14),(.2,.2,.14),14,7); m.colfn=None
    m.ballc((-.13,-.20,.25),(.035,.016,.022),'c08a5c',6,4)
@mk('pellet')
def _(m): m.ballc((0,0,.035),(.034,.055,.034),'5f3318',8,6); m.ballc((-.01,.01,.06),(.010,.016,.006),'a87448',5,3)
@mk('brush')
def _(m): m.boxc((0,0,.04),(.11,.22,.05),'4fb3e8',.02); m.boxc((0,0,.005),(.095,.20,.05),'fff3d6',.008); m.tubec([(0,-.09,.07),(0,-.05,.12),(0,.05,.12),(0,.09,.07)],.016,'2f86bd',6)
@mk('dustpan') # long handle, so she can stand while she sweeps; opening towards -y, flat on the floor
def _(m): m.boxc((0,0,.012),(.32,.24,.02),'ff5a4a',.008); m.boxc((0,.12,.06),(.32,.02,.12),'d8402f',.008); [m.boxc((s*.16,0,.04),(.02,.24,.07),'d8402f',.008) for s in(-1,1)]; m.tubec([(0,.12,.06),(0,.455,.855)],.017,'ffd23f',8)
@mk('broom') # bristles on the floor under the origin, stick leaning back to her hand
def _(m): m.boxc((0,0,.045),(.30,.075,.09),'fff3d6',.012); m.boxc((0,.004,.105),(.31,.085,.045),'4fb3e8',.015); m.tubec([(0,.01,.11),(0,.46,1.0)],.017,'ffd23f',8); m.tubec([(0,.425,.93),(0,.465,1.01)],.022,'2f86bd',8)
# ---- missions
def ducky(m,b,beak='ff8a1f',s=1.,hat=None):
    m.ballc((0,.02,.17*s),(.17*s,.21*s,.14*s),b,16,10,None,lambda d:1+.22*max(0,d.y)*max(0,d.z+.4)); m.ballc((0,-.10*s,.37*s),.125*s,b,14,9); m.ballc((0,-.225*s,.345*s),(.06*s,.055*s,.022*s),beak,10,5)
    for q in(-1,1): m.ballc((q*.052*s,-.196*s,.41*s),(.026*s,.016*s,.032*s),'231510',8,5); m.ballc((q*.045*s,-.212*s,.425*s),.009*s,'ffffff',5,3); m.ballc((q*.16*s,.04*s,.19*s),(.035*s,.10*s,.065*s),b,8,5,RX(-20))
    if hat=='sail': m.cylc((0,-.09,.475),.075,.035,'ffffff'); m.cylc((0,-.09,.50),.055,.045,'2f6fd0')
    if hat=='bow': [m.ballc((q*.06,-.09,.50),(.055,.025,.04),'e8352b',8,5) for q in(-1,1)]; m.ballc((0,-.10,.50),.022,'c0241c',6,4)
    if hat=='crown': [m.tubec([(cos(a*tau/6)*.06,-.09+sin(a*tau/6)*.06,.47),(cos(a*tau/6)*.075,-.09+sin(a*tau/6)*.075,.55)],[.026,.004],'ffc62b',5) for a in range(6)]
mk('toy0')(lambda m:ducky(m,'ffd21f',s=1.05)); mk('duck0')(lambda m:ducky(m,'ffd21f',hat='sail')); mk('duck1')(lambda m:ducky(m,'ff9ec4',hat='bow')); mk('duck2')(lambda m:ducky(m,'6fc8f2',hat='crown'))
@mk('toy1')
def _(m): # teddy
    b='c98a4b'; m.ballc((0,0,.17),(.13,.11,.14),b,14,9); m.ballc((0,-.095,.16),(.08,.03,.09),'f0cf9a',10,6); m.ballc((0,0,.38),(.13,.12,.12),b,14,9); m.ballc((0,-.11,.355),(.055,.04,.042),'f0cf9a',10,6); m.ballc((0,-.15,.37),.018,'3b2418',6,4)
    for q in(-1,1): m.ballc((q*.10,.01,.48),(.05,.03,.05),b,8,6); m.ballc((q*.048,-.108,.41),.015,'231510',6,4); m.ballc((q*.15,-.03,.21),(.045,.045,.09),b,8,6,RY(q*-35)); m.ballc((q*.085,-.09,.05),(.055,.08,.05),b,8,6); m.ballc((q*.085,-.168,.05),(.034,.01,.034),'f0cf9a',8,4)
    [m.ballc((q*.045,-.10,.285),(.042,.018,.03),'e8352b',6,4) for q in(-1,1)]
@mk('toy2')
def _(m): # beach ball
    cs=['e8352b','fff7e6','2f8fd8','fff7e6','ffd23f','fff7e6']
    for k in range(6):
        rows=[[(V((sin(pi*i/10)*cos(tau*(k+j/3)/6),sin(pi*i/10)*sin(tau*(k+j/3)/6),-cos(pi*i/10)))*.19+V((0,0,.2)),{}) for j in range(4)] for i in range(11)]; m.col=C(cs[k]); m.grid(rows)
    m.col=C('ff8a1f'); m.ball((0,0,.385),(.04,.04,.012),8,4)
def sock(m,a,b,pat):
    m.colfn=lambda p:C(b) if (pat==0 and sin(p.z*48-p.y*16)>.1) or (pat==1 and sin(p.z*42)*sin(math.atan2(p.x,p.y+.02)*3)>.45) or (pat==2 and (p.z>.40 or p.y<-.17 or (p.y>.02 and p.z<.10))) else C(a)
    m.tube([(0,0,.47),(0,0,.46),(0,0,.36),(0,0,.22),(0,-.012,.13),(0,-.07,.085),(0,-.15,.08),(0,-.215,.085),(0,-.24,.09)],[.05,.075,.068,.066,.075,.074,.070,.055,.02],14,None,(0,0,.01,.01),4); m.colfn=None
for i,q in enumerate((('ff5f8f','fff3d6',0),('4fb3e8','ffd23f',1),('7ccf5a','8a5be0',2))): mk(f'sock{i}')(lambda m,q=q:sock(m,*q))
def cookie(m,k):
    m.v; R=RX(78); m.ballc((0,0,.2),(.17,.17,.045),'d9964e',18,6,R,lambda d:1+.03*sin(math.atan2(d.y,d.x)*7))
    for i in range(9): a=i*2.4; q=.045*math.sqrt(i)*1.0; m.ballc(V((0,0,.2))+R@V((cos(a)*q,sin(a)*q,.040)),(.024,.024,.016),('4a2412','4a2412','e8352b')[(i*k)%3],6,4,R)
for i in range(3): mk(f'cookie{i}')(lambda m,i=i:cookie(m,i))
def yarn(m,c,k):
    m.ballc((0,0,.2),.185,C(c,.82),14,9)
    for i in range(9):
        M=RZ(i*40+k*20)@RX(i*37+15); o=.05*(i%3-1); m.tubec([V((0,0,.2))+M@V((cos(tau*j/14)*.185,sin(tau*j/14)*.185,o)) for j in range(15)],.017,C(c,1.+.05*(i%2)),4,caps=False)
for i,c in enumerate(('e8463c','3f8fe0','a05be0')): mk(f'yarn{i}')(lambda m,c=c,i=i:yarn(m,c,i))
def broc(m,c,s=1.):
    c=V(c); m.tubec([c,c+V((0,0,.16*s))],[.055*s,.075*s],'9ccc6a',8)
    for i in range(5): a=i*tau/4+.4; q=.095*s if i<4 else 0; m.ballc(c+V((cos(a)*q,sin(a)*q,(.21 if i<4 else .28)*s)),(.10*s,.10*s,.085*s),C('3f8f3a',1+.12*(i%3)),6,4)
@mk('broccoli')
def _(m): # a crate display that hides a cookie
    m.boxc((0,0,.22),(1.3,.55,.44),'c98a4b',.03)
    for z in(.10,.22,.34): m.boxc((0,-.28,z),(1.32,.03,.08),'e0a868',.01); m.boxc((0,.28,z),(1.32,.03,.08),'e0a868',.01)
    for i in range(5): broc(m,(-.5+i*.25,-.10+.18*(i%2),.42),1.25)
    broc(m,(-.12,.02,.62),1.2); broc(m,(.2,.02,.62),1.2)
@mk('spaghettiFork') # a giant forkful for the level 4 ending; it is held level, with +x pointing down
def _(m):
    m.tubec([(0,0,-.60),(0,0,.10)],[.019,.015],'d8dde6',8); m.tubec([(0,0,-.64),(0,0,-.30)],.024,'4fb3e8',8); m.boxc((0,0,.12),(.12,.02,.05),'d8dde6',.01); [m.tubec([(x,0,.12),(x,0,.44)],[.010,.006],'d8dde6',5) for x in(-.045,0,.045)]
    r=random.Random(7); c=V((0,0,.27)); m.ballc(c,(.125,.125,.11),'e8b64a',10,7)
    for k in range(12): # noodles wound round the fork
        t=(k-5.5)/5.5; q=.142*math.sqrt(1-(t*.86)**2); z=.27+t*.105; tilt=r.uniform(-.25,.25); ph=r.random()*tau
        m.tubec([(cos(tau*u/14)*q,sin(tau*u/14)*q,z+sin(tau*u/14+ph)*tilt*q) for u in range(15)],.017,C('f7d774',.9+.2*r.random()),5,1,False)
    for k in range(6): # loose ends hanging down
        y=-.10+k*.04; l=.20+.11*r.random(); z=.20+.13*r.random(); m.tubec([(.10,y,z),(.10+l*.4,y+.02*sin(k*2),z+.02),(.10+l*.75,y-.02*sin(k*2),z-.01),(.10+l,y+.01,z+.01)],[.016,.016,.016,.013],C('f7d774',.95+.1*(k%2)),5,2)
    for a in range(7): b=a*.9; m.ballc((-.10-.045*(a==6),cos(b)*.075*(a<6),.27+sin(b)*.07*(a<6)),(.055,.055,.05),C('e8552b',.95+.1*(a%2)),7,5) # sauce on top
    for s_ in(-1,1): m.ballc((-.175,s_*.03,.27+s_*.012),(.010,.036,.022),'4fa03a',7,4)
@mk('noodleStrand') # hangs from her mouth, slurped up by scaling
def _(m): m.tubec([(0,0,0),(.012,-.03,-.03),(-.012,-.035,-.13),(.014,-.03,-.24),(-.006,-.032,-.36)],[.012,.013,.013,.013,.011],'f7d774',6,3)
@mk('sauceFace') # sauce moustache; the origin is the middle of the mouth
def _(m):
    for s_ in(-1,1): m.ballc((s_*.030,.004,.026),(.026,.011,.012),'e8552b',8,5,RY(s_*14)); m.ballc((s_*.058,.016,.016),(.014,.010,.010),'e8552b',7,5)
    m.ballc((.036,.010,-.034),(.012,.008,.010),'e8552b',6,4)
# ---- distractions
@mk('phone',.3)
def _(m):
    m.cylc((0,0,0),.24,.05,'8a5530'); m.cylc((0,0,.04),.05,.56,'8a5530',10); m.cylc((0,0,.58),.27,.05,'a86a3c',16); m.boxc((0,.02,.72),(.30,.24,.16),'e8352b',.05); m.tubec([(0,-.105,.74),(0,-.145,.77)],.085,'fff3d6',14); m.tubec([(0,-.14,.765),(0,-.158,.777)],.035,'e8352b',10)
    m.tubec([(-.19,.03,.87),(-.12,.03,.91),(.12,.03,.91),(.19,.03,.87)],.034,'c0241c',8); [m.ballc((s*.19,.03,.85),(.06,.06,.045),'c0241c',10,6) for s in(-1,1)]
    for s in(-1,1): [m.tubec([(s*(.30+k*.07),.0,.98+k*.02),(s*(.35+k*.07),0,.90),(s*(.30+k*.07),0,.82-k*.02)],.014,'ffd23f',5) for k in range(2)]
@mk('neighbour',.4)
def _(m): # a friendly, chatty neighbour with curlers and a dressing gown
    m.loft([((0,0,.04),V((.21,0,0)),V((0,.18,0)),{}),((0,0,.35),V((.20,0,0)),V((0,.17,0)),{}),((0,0,.72),V((.16,0,0)),V((0,.14,0)),{}),((0,0,.98),V((.18,0,0)),V((0,.13,0)),{}),((0,0,1.12),V((.07,0,0)),V((0,.06,0)),{})],14,2) if not setattr(m,'colfn',lambda p:C('8a5be0') if sin(p.x*30)*sin(p.z*30)<.55 else C('ffd3ea')) else 0; m.colfn=None
    m.boxc((0,0,.66),(.36,.31,.05),'ffd23f',.02); [m.ballc((s*.09,-.07,.03),(.07,.12,.045),'ff9ec4',10,5) for s in(-1,1)]
    m.ballc((0,-.01,1.30),(.17,.16,.18),'f3b98c',14,9); m.ballc((0,.03,1.36),(.185,.165,.16),'c9c4d0',12,7)
    for i in range(6): a=rad(-75+i*30); m.tubec([(sin(a)*.19-.03,-.02,1.36+cos(a)*.17),(sin(a)*.19+.03,-.02,1.36+cos(a)*.17)],.042,'ff6fb5',8)
    for s in(-1,1): m.ballc((s*.06,-.155,1.32),(.026,.014,.034),'2e1a12',8,5); m.ballc((s*.052,-.168,1.332),.009,'ffffff',5,3); m.tubec([(s*.03,-.165,1.375),(s*.09,-.150,1.385)],.008,'8a8490',5); m.ballc((s*.10,-.135,1.255),(.03,.012,.02),'ff8f7a',6,4)
    m.ballc((0,-.155,1.235),(.055,.02,.040),'7a1f24',10,6); m.ballc((0,-.172,1.215),(.034,.010,.016),'f07a78',8,4); m.ballc((0,-.175,1.29),.024,'f0a878',8,5)
    m.tubec([(.16,0,1.02),(.32,-.02,1.10),(.38,-.04,1.32)],[.06,.058,.05],'8a5be0',8,2); m.ballc((.385,-.045,1.40),(.05,.03,.06),'f3b98c',8,6); m.tubec([(-.16,0,1.02),(-.27,-.05,.86),(-.17,-.18,.82)],[.06,.058,.05],'8a5be0',8,2); m.ballc((-.14,-.20,.82),.045,'f3b98c',8,6)
# ---- outfits (origin = where they sit on the head / neck)
@mk('pirate')
def _(m):
    k='2b2733'; m.ballc((0,0,.03),(.105,.095,.075),k,16,7)
    rows=[]
    for i,(q,z) in enumerate(((.085,.0),(.125,.02),(.155,.075),(.150,.085),(.115,.03))): rows.append([(V((cos(a)*q*1.18,sin(a)*q*.72,z+(.075*abs(cos(a))**2 if i in(2,3) else .03*abs(cos(a))**2)*1.)),{}) for a in[tau*j/24 for j in range(24)]])
    m.colfn=lambda p:C('ffc62b') if p.z>.078+.075*(abs(p.x)/.19)**2 else C(k); m.grid(rows,closed=True); m.colfn=None
    m.ballc((0,-.108,.085),(.030,.010,.028),'ffffff',10,6); m.boxc((0,-.108,.058),(.028,.016,.014),'ffffff',.004); [m.ballc((s*.011,-.118,.088),(.007,.004,.009),k,5,3) for s in(-1,1)]
    for s in(-1,1): m.tubec([(s*-.045,-.106,.040),(s*.045,-.110,.066)],.006,'ffffff',5)
@mk('sunglasses')
def _(m):
    for s in(-1,1): m.ballc((s*.052,0,0),(.047,.012,.040),'ff3f8f',14,6); m.ballc((s*.052,-.006,0),(.037,.012,.031),'1c1830',14,6); m.ballc((s*.040,-.018,.012),(.012,.002,.007),'9adcff',6,3,RY(-30)); m.boxc((s*.104,.05,.012),(.010,.11,.012),'ff3f8f',.003)
    m.tubec([(-.012,0,.008),(.012,0,.008)],.007,'ff3f8f',6)
@mk('cape')
def _(m):
    rows=[]; back=[]
    for i in range(9):
        t=i/8; w=lerp(.085,.215,t**.8); rows.append([(V((w*(-1+j/5),.03+.055*sin(t*2.2)+.018*t*cos(j*2.1)+.015*(1-abs(-1+j/5)),-.40*t)),{}) for j in range(11)])
    m.col=C('e8352b'); m.grid(rows); m.col=C('ffc62b'); m.grid([[(p+V((0,-.008,0)),w) for p,w in r] for r in rows],flip=True); star=[]
    m.col=C('ffd23f'); c=V((0,.112,-.19)); ids=[m.vert(c+V((sin(tau*k/10)*(.062 if k%2==0 else .027),0,cos(tau*k/10)*(.062 if k%2==0 else .027)))) for k in range(10)]; q=m.vert(c+V((0,.016,0))); [m.face([ids[k],ids[(k+1)%10],q]) for k in range(10)]
    m.tubec([(-.085,.03,0),(-.075,-.05,.004),(0,-.085,-.004),(.075,-.05,.004),(.085,.03,0)],.012,'ffc62b',6)
@mk('chef')
def _(m):
    m.cylc((0,0,-.01),.082,.065,'fffdf6',18,.088,.006); [m.ballc((cos(a*tau/6)*.062,sin(a*tau/6)*.062,.095),(.062,.062,.055),'fffdf6',10,7) for a in range(6)]; m.ballc((0,0,.115),(.07,.07,.055),'ffffff',10,7)
@mk('scarf')
def _(m):
    st=lambda p:C('3f8fe0') if sin(math.atan2(p.x,p.y)*9+p.z*20)>0 else C('ffd23f'); m.colfn=st; m.tube([(cos(tau*j/20)*.118,sin(tau*j/20)*.105,.006*sin(j*1.7)) for j in range(21)],.030,8,None,(0,0,.01,.01),1,None,False)
    m.colfn=lambda p:C('3f8fe0') if sin(p.z*75)>0 else C('ffd23f'); m.tube([(.05,-.105,0),(.066,-.135,-.05),(.070,-.140,-.115)],[.022,.028,.030],8); m.colfn=None; m.ballc((.048,-.115,.0),.034,'3f8fe0',8,6)
# ---- set pieces for the endings
@mk('tub',.3)
def _(m):
    prof=[(.50,.05),(.62,.10),(.72,.38),(.76,.60),(.82,.63),(.80,.66),(.70,.62),(.62,.30)]; m.col=C('ffffff'); m.grid([[(V((cos(tau*j/30)*q*1.35,sin(tau*j/30)*q,z)),{}) for j in range(30)] for q,z in prof],closed=True); m.ballc((0,0,.52),(.94,.68,.05),'8fd6f5',24,5)
    for x in(-.55,.55):
        for y in(-.4,.4): m.ballc((x,y,.05),(.09,.09,.08),'ffc62b',8,5)
    for i in range(17): a=i*2.4; q=.15*math.sqrt(i); m.ballc((cos(a)*q*1.35,sin(a)*q*.95,.58+.03*(i%3)),.12+.03*(i%4),'f4fcff',7,5)
    m.tubec([(1.02,0,.60),(1.02,0,.92),(.90,0,.96),(.80,0,.90)],.035,'c8d2dc',8,2)
@mk('foamBeard')
def _(m): [m.ballc((x,y,z),r,'f8feff',8,6) for x,y,z,r in((0,0,0,.040),(-.04,.012,.012,.034),(.04,.012,.012,.034),(-.022,0,-.032,.032),(.022,0,-.032,.032),(0,0,-.058,.026),(-.07,.03,.03,.024),(.07,.03,.03,.024))]
@mk('foamHat')
def _(m): [m.ballc((cos(a*tau/5)*.05,sin(a*tau/5)*.05,.02),.05,'f8feff',8,6) for a in range(5)]; m.ballc((0,0,.07),.055,'ffffff',8,6)
@mk('slide',.4)
def _(m):
    for x in(-.35,.35): m.tubec([(x,1.3,0),(x,1.3,2.1)],.05,'2f8fd8',8); m.tubec([(x,.8,0),(x,.8,2.1)],.05,'2f8fd8',8); m.tubec([(x*1.05,-1.3,.22),(x*1.05,-.6,.40),(x*1.05,.8,1.52)],.045,'ff5a4a',8,3)
    m.boxc((0,1.05,1.45),(.8,.6,.08),'ffd23f',.02); m.boxc((0,1.05,2.15),(1.0,.8,.10),'ff5a4a',.04); [m.tubec([(-.35,1.34,z),(.35,1.34,z)],.035,'ffd23f',6) for z in(.3,.6,.9,1.2)]
    pts=[(-1.35,.16),(-.6,.32),(0,.78),(.8,1.44)]; m.col=C('ffb52b'); m.grid([[(V((x,y,z)),{}) for x in(-.33,.33)] for y,z in pts]); m.grid([[(V((x,y,z-.03)),{}) for x in(-.33,.33)] for y,z in pts],flip=True)
@mk('toyheap',.4)
def _(m):
    cs=['e8352b','2f8fd8','ffd23f','7ccf5a','8a5be0','ff9ec4','ff8a1f']
    for i in range(36):
        a=i*2.399; q=.17*math.sqrt(i); z=max(0,.92-q*.82); p=V((cos(a)*q,sin(a)*q,z+.06)); k=i%5; c=cs[(i*3)%7]
        if k==0: m.ballc(p,.17,c,7,5)
        elif k==1: m.boxc(p,(.23,.23,.23),c,.03,RZ(i*31)@RX(i*17))
        elif k==2: m.cylc(p-V((0,0,.08)),.12,.20,c,7)
        elif k==3: m.boxc(p,(.36,.14,.12),c,.03,RZ(i*47)@RY(i*13))
        else: m.tubec([p+V((cos(tau*j/7)*.13,sin(tau*j/7)*.13,.02)) for j in range(8)],.045,c,4,caps=False)
@mk('bundle')
def _(m): # enormous grandma sweater, worn over everything
    m.colfn=lambda p:C('fff3d6') if .30<p.z<.44 and sin(math.atan2(p.x,p.y)*10)*(1 if p.z>.37 else -1)>0 else (C('e8463c') if p.z>.17 else C('fff3d6',.92)); m.loft([((0,0,.12),V((.27,0,0)),V((0,.25,0)),{}),((0,0,.20),V((.31,0,0)),V((0,.29,0)),{}),((0,0,.42),V((.33,0,0)),V((0,.30,0)),{}),((0,0,.62),V((.24,0,0)),V((0,.21,0)),{}),((0,0,.72),V((.13,0,0)),V((0,.12,0)),{})],26,4); m.colfn=None
    for s in(-1,1): m.tube([(s*.24,0,.58),(s*.36,0,.50),(s*.45,-.01,.42)],[.11,.105,.085],12,None,(0,0,.01,.01),2,C('e8463c')); m.ballc((s*.47,-.01,.40),.085,'fff3d6',10,7)
@mk('bobble')
def _(m): m.colfn=lambda p:C('3f8fe0') if sin(p.z*60)>-.2 else C('fff3d6'); m.ball((0,0,.0),(.25,.24,.22),20,12,None); m.colfn=None; m.tube([(cos(tau*j/20)*.245,sin(tau*j/20)*.235,-.02) for j in range(21)],.045,8,None,(0,0,.01,.01),1,C('fff3d6'),False); m.ballc((0,0,.25),.085,'fff3d6',10,8)
@mk('star')
def _(m):
    m.col=C('ffc62b'); f=[m.vert((sin(tau*k/10)*(.3 if k%2==0 else .13),0,.32+cos(tau*k/10)*(.3 if k%2==0 else .13))) for k in range(10)]; a,b=m.vert((0,-.1,.32)),m.vert((0,.1,.32)); [(m.face([f[k],f[(k+1)%10],a]),m.face([f[(k+1)%10],f[k],b])) for k in range(10)]
@mk('phoneHand')
def _(m): m.boxc((0,0,0),(.045,.022,.14),'2f6fd0',.01); m.boxc((0,-.010,.01),(.036,.008,.10),'bfe8ff',.003)
# ---- school (level 6)
@mk('school0')
def _(m): # pencil pot
    m.cylc((0,0,0),.13,.24,'4fb3e8',12,.14); m.cylc((0,0,.20),.146,.03,'ffffff',12)
    for i,c in enumerate(('e8463c','ffd23f','58b947','8a5be0','ff8a1f')): a=i*1.26; p=V((cos(a)*.06,sin(a)*.06,.10)); d=V((cos(a)*.10,sin(a)*.10,.34+.03*(i%2))); m.tubec([p,p+d],.026,c,6); m.tubec([p+d,p+d*1.16],[.026,.004],'ffe2b8',6); m.ballc(p+d*1.15,.011,c,5,3)
@mk('school1')
def _(m): # thick book
    m.boxc((0,0,.23),(.34,.11,.44),'fff7e6',.01); [m.boxc((0,s*.065,.23),(.37,.025,.47),'e8463c',.01) for s in(-1,1)]; m.boxc((-.18,0,.23),(.03,.15,.47),'c0302a',.01); [m.ballc((.02,s*.082,.27),(.09,.012,.09),'ffd23f',10,5) for s in(-1,1)]; m.boxc((.08,0,.02),(.04,.03,.10),'4fb3e8',.005)
@mk('school2')
def _(m): # spiral exercise books
    m.boxc((.03,.03,.22),(.34,.03,.44),'7ccf5a',.008,RY(9)); m.boxc((0,-.02,.23),(.34,.03,.44),'8a5be0',.008); m.boxc((.03,-.038,.29),(.18,.012,.10),'ffffff',.004); [m.tubec([(-.17+cos(a)*.022,-.02+sin(a)*.03,.07+i*.055) for a in(0,1.6,3.2,4.8,6.3)],.007,'dfe5ee',4,1,False) for i in range(7)]
@mk('school3')
def _(m): # backpack
    m.boxc((0,0,.25),(.38,.22,.48),'ff8a1f',.09); m.boxc((0,-.13,.17),(.28,.10,.22),'ffb052',.045); m.boxc((0,-.185,.22),(.20,.012,.025),'fff3d6',.004); m.tubec([(-.07,0,.48),(-.05,0,.55),(.05,0,.55),(.07,0,.48)],.018,'c0560f',6,2); [m.tubec([(s*.11,.10,.44),(s*.14,.19,.34),(s*.13,.17,.16),(s*.12,.10,.08)],.024,'c0560f',6,2) for s in(-1,1)]; m.ballc((0,-.12,.40),(.05,.02,.05),'ffd23f',8,5)
@mk('school4')
def _(m): # lunch box with an apple
    m.boxc((0,0,.11),(.42,.28,.20),'58b7a0',.05); m.boxc((0,0,.225),(.43,.29,.05),'e8f7f2',.02); m.tubec([(-.10,0,.24),(-.08,0,.32),(.08,0,.32),(.10,0,.24)],.017,'3a8a76',6,2); [m.boxc((s*.12,-.145,.19),(.05,.02,.08),'ffd23f',.008) for s in(-1,1)]; m.ballc((.13,.03,.32),(.075,.075,.07),'e8352b',10,7); m.tubec([(.13,.03,.38),(.145,.03,.42)],.009,'5a3318',4)
@mk('school5')
def _(m): # gym shoes
    for s in(-1,1): x=s*.10; m.boxc((x,-.01,.025),(.13,.34,.05),'ffffff',.02); m.ballc((x,-.09,.075),(.063,.10,.06),'4f8fe0',9,6); m.boxc((x,.08,.10),(.115,.17,.14),'4f8fe0',.045); m.boxc((x,.02,.135),(.06,.10,.03),'ffffff',.012,RX(24)); [m.tubec([(x-.035,-.02+i*.035,.128+i*.016),(x+.035,-.02+i*.035,.128+i*.016)],.007,'e8463c',4) for i in range(3)]
@mk('school6')
def _(m): # jacket on a hanger
    m.col=C('e8463c'); m.loft([((0,0,.06),V((.17,0,0)),V((0,.075,0)),{}),((0,0,.24),V((.16,0,0)),V((0,.075,0)),{}),((0,0,.38),V((.15,0,0)),V((0,.065,0)),{}),((0,0,.43),V((.06,0,0)),V((0,.045,0)),{})],12,2); [m.tube([(s*.13,0,.38),(s*.21,0,.26),(s*.23,0,.13)],[.05,.048,.042],8,None,(0,0,.01,.01),2,C('e8463c')) for s in(-1,1)]; [m.ballc((s*.232,0,.11),(.045,.045,.025),'ffffff',8,4) for s in(-1,1)]; m.boxc((0,-.078,.23),(.018,.012,.32),'ffd23f',.003); m.tubec([(0,0,.43),(0,0,.49),(.03,0,.52),(.01,0,.55)],.010,'8a93a8',5,2)
@mk('school7')
def _(m): # ruler and set square
    m.boxc((.02,.02,.24),(.10,.022,.50),'ffd23f',.006,RY(20)); [m.boxc(RY(20)@V((-.035,0,-.21+i*.06))+V((.02,.006,.24)),(.028 if i%2 else .045,.012,.008),'5a3318',.001) for i in range(8)]
    a=[V((-.20,-.02,.03)),V((.18,-.02,.03)),V((-.20,-.02,.40))]; m.tubec([a[0],a[1],a[2],a[0]],.026,'4fb3e8',6)
@mk('school8')
def _(m): # paint box with a brush
    m.boxc((0,0,.05),(.44,.28,.06),'fff3d6',.02); [m.ballc((-.14+(i%4)*.093,-.055+(i//4)*.11,.085),(.036,.036,.016),c,8,4) for i,c in enumerate(('e8463c','ff8a1f','ffd23f','7ccf5a','4fb3e8','8a5be0','ff9ec4','2e2a3a'))]; m.tubec([(-.20,.03,.12),(.16,-.02,.17)],.012,'c98a55',5); m.tubec([(.16,-.02,.17),(.23,-.03,.18)],[.017,.003],'e8463c',5)
@mk('school9')
def _(m): m.ballc((0,.01,.03),(.205,.20,.125),'4f8fe0',14,8); m.boxc((0,-.20,.025),(.25,.20,.022),'e8463c',.01,RX(8)); m.ballc((0,.01,.158),.022,'e8463c',6,4); m.ballc((0,-.175,.085),(.055,.02,.045),'ffffff',8,5) # cap, origin on the head
@mk('grad')
def _(m): m.cylc((0,0,-.02),.115,.075,'2f3a66',14,.12); m.boxc((0,0,.068),(.36,.36,.022),'2f3a66',.005,RZ(45)); m.ballc((0,0,.085),.018,'ffcf4a',6,4); m.tubec([(0,0,.085),(.12,-.05,.088),(.19,-.08,.075),(.195,-.083,-.01)],.009,'ffcf4a',5); m.ballc((.195,-.083,-.03),(.018,.018,.032),'ffcf4a',6,4)
@mk('drawing')
def _(m): # what the friends show Mom: held up, picture towards -y
    m.boxc((0,0,.17),(.42,.012,.32),'ffffff',.002); m.boxc((0,-.010,.045),(.40,.006,.05),'7ccf5a',.001); m.ballc((-.12,-.010,.27),(.04,.006,.04),'ffcf4a',8,4); m.ballc((.05,-.010,.19),(.045,.006,.05),'ffcfa8',8,5); m.boxc((.05,-.010,.10),(.08,.006,.10),'e8463c',.002); m.ballc((-.07,-.010,.09),(.05,.006,.03),'8f5a32',7,4); m.ballc((.15,-.010,.24),(.03,.006,.03),'ff6fb5',6,4)
@mk('schoolDesk')
def _(m): W='d9a066'; m.boxc((0,0,.60),(1.0,.56,.06),W,.02); m.boxc((0,-.24,.36),(.94,.05,.46),C(W,.85),.02); [m.boxc((s*.44,y,.29),(.06,.06,.58),'4f8fe0',.015) for s in(-1,1) for y in(-.22,.22)]; m.boxc((.26,-.02,.645),(.24,.30,.03),'ffffff',.004,RZ(8)); m.tubec([(.05,-.10,.645),(.10,.10,.645)],.012,'e8463c',5)
@mk('blackboard')
def _(m):
    m.boxc((0,0,1.35),(2.7,.08,1.35),'2f6b52',.01); [m.boxc((0,0,z),(2.86,.14,.09),'c98a55',.02) for z in(.66,2.05)]; [m.boxc((s*1.39,0,1.35),(.09,.14,1.46),'c98a55',.02) for s in(-1,1)]; [m.boxc((s*1.1,.02,.35),(.08,.10,.70),'c98a55',.02) for s in(-1,1)]; m.boxc((0,-.12,.70),(1.2,.14,.03),'c98a55',.01); [m.boxc((x,-.12,.725),(.10,.03,.03),c,.008) for x,c in((-.3,'ffffff'),(-.12,'ff9ec4'),(.1,'ffd23f'))]
    ch=lambda pts,c='ffffff':m.tubec([(x,-.05,z) for x,z in pts],.020,c,5,1); o=-1.0
    ch([(o+.24,1.80),(o,1.80),(o,1.55),(o+.15,1.58),(o+.24,1.47),(o+.20,1.32),(o+.02,1.28)]) # 5
    ch([(-.52,1.52),(-.28,1.52)]); ch([(-.40,1.40),(-.40,1.64)]) # +
    o=-.06; ch([(o+.24,1.80),(o,1.80),(o,1.55),(o+.15,1.58),(o+.24,1.47),(o+.20,1.32),(o+.02,1.28)]) # 5
    ch([(.36,1.58),(.60,1.58)]); ch([(.36,1.46),(.60,1.46)]); ch([(.76,1.70),(.84,1.80),(.84,1.28)],'ffd23f'); ch([(1.02+cos(tau*k/12)*.10,1.54+sin(tau*k/12)*.26) for k in range(13)],'ffd23f'); ch([(-.9,1.0),(-.6,.94),(-.3,1.0),(0,.94),(.3,1.0),(.6,.94),(.9,1.0)],'ff9ec4')
# ---- the school play
@mk('dadPhone')
def _(m): m.boxc((0,0,0),(.180,.016,.092),'2a2d36',.007); m.boxc((0,.009,0),(.158,.003,.074),'a9ddf7',.001); m.ballc((-.062,-.010,.024),(.014,.006,.014),'11131a',8,5); m.ballc((-.028,-.010,.024),(.010,.005,.010),'11131a',7,4); m.ballc((.066,-.010,.026),(.008,.005,.008),'ff2f2f',7,4) # lens towards -y
@mk('spot')
def _(m): # the place in the light where Solomiia joins the play
    m.cylc((0,0,0),.95,.012,'fff3b0',28,b=.004); m.col=C('ffc62b'); f=[m.vert((sin(tau*k/10)*(.72 if k%2==0 else .32),cos(tau*k/10)*(.72 if k%2==0 else .32),.020)) for k in range(10)]; c=m.vert((0,0,.022)); [m.face([f[(k+1)%10],f[k],c]) for k in range(10)]
@mk('cosSun')
def _(m): [m.ballc((cos(a)*.215,.02,sin(a)*.215),(.05,.022,.05),'ffcf4a',7,4) for a in(k*tau/14 for k in range(14))]; [m.tubec([(cos(a)*.23,.02,sin(a)*.23),(cos(a)*.34,.02,sin(a)*.34)],[.030,.006],'ffb52b',5) for a in(k*tau/14+.22 for k in range(14))]
@mk('cosFlower')
def _(m): [m.ballc((cos(a)*.24,.03,sin(a)*.24),(.095,.022,.095),'ff8fc0',9,5) for a in(k*tau/8 for k in range(8))]; [m.ballc((cos(a)*.21,.045,sin(a)*.21),(.08,.018,.08),'ffd3ea',7,4) for a in(k*tau/8+.39 for k in range(8))]
@mk('cosMushroom')
def _(m): m.ballc((0,.01,.12),(.33,.32,.19),'e8463c',18,9,None,lambda d:1. if d.z>-.1 else .55); [m.ballc((cos(a)*q,.01+sin(a)*q,.12+z),(.055,.055,.022),'ffffff',8,4) for a,q,z in((0.5,.17,.162),(2.4,.19,.153),(4.4,.20,.148),(3.4,.02,.188),(5.7,.26,.110),(1.5,.27,.10))]
@mk('cosBunny')
def _(m): m.tubec([(cos(pi*k/10)*.196,0,sin(pi*k/10)*.205) for k in range(11)],.018,'ffffff',6,1); [ (m.ballc((s*.085,.0,.36),(.052,.028,.17),'ffffff',9,7,RY(s*9)),m.ballc((s*.085,-.018,.36),(.028,.016,.12),'ff9ec4',7,6,RY(s*9))) for s in(-1,1)]
export_kit(COL,ROOT+'/blender/export/props.glb')
