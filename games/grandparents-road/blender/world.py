"""The quilt country: trees, houses, stops along the road. Names starting with f_ get the woolly felt material in the game."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/sew.py').read()); COL='COL_World'; wipe(COL); rnd=random.Random(5)
def pom():
    p=Q()
    def woolly(k): return lambda q:(k*(.86+.14*sin(q.x*31+q.z*17)*sin(q.y*29)),)*3
    lump=lambda ph:(lambda *a:1+.0) # the woolly outline comes from the rings below
    for c,r,sg,rg in(((0,0,2.55),(1.12,1.12,1.05),11,7),((.62,.25,2.1),(.62,.62,.56),7,5),((-.58,-.3,2.05),(.60,.60,.52),7,5)):
        rows=[]
        for i in range(rg+1):
            q=-pi/2+pi*i/rg*.998+.001; rows.append([(V(c)+V((cos(q)*cos(tau*j/sg)*r[0],cos(q)*sin(tau*j/sg)*r[1],sin(q)*r[2]))*(1+(.07 if (i+j)%2 else -.05)*cos(q)),{}) for j in range(sg)])
        p.colfn=lambda v:(lerp(.66,1.,smooth((v.z-1.4)/1.7)),)*3; p.grid(rows,closed=True); p.colfn=None
    p.done('f_pom',COL,0,75)
def trunk(): p=Q(); p.tubec([(0,0,-.3),(.03,0,.5),(0,0,1.75)],[.22,.15,.13],'a8744a',6,2); p.button((0,-.15,.95),.10,'e2503f',RX(90),2,7); p.done('f_trunk',COL,.5,60)
def fir():
    p=Q(); p.cylc((0,0,-.3),.17,.8,'8a5a3a',6)
    for z,r,h in((.42,1.05,1.35),(1.22,.82,1.2),(1.95,.58,1.15)):
        n=10; k=.8+z*.1; rows=[]
        for q,rr in((0,.35),(.0,1.),(.10,.97),(1,.03)): rows.append([(V((cos(tau*j/n)*r*rr,sin(tau*j/n)*r*rr,z+h*q-(.10 if rr>.9 and j%2 else 0))),{}) for j in range(n)])
        p.colfn=lambda v,z=z,h=h:(lerp(.62,1.,smooth((v.z-z)/h*1.3)),)*3; p.grid(rows,closed=True); p.colfn=None
        for j in range(0,n,2): a=tau*(j+.5)/n; p.ballc((cos(a)*r*.93,sin(a)*r*.93,z+.03),.07,(1,1,1),4,3)
    p.done('f_fir',COL,0,60)
def bush():
    p=Q(); p.colfn=lambda v:(lerp(.62,1.,smooth(v.z/.8)),)*3
    for c,r in(((0,0,.34),(.62,.52,.5)),((.45,.1,.24),(.40,.36,.34)),((-.42,-.08,.22),(.38,.36,.32))): p.ball(c,r,8,5)
    p.colfn=None; p.done('f_bush',COL,0,75)
def flower():
    p=Q(); R=RX(62); c=V((0,-.03,.50)); p.tubec([(0,0,-.05),(.02,0,.25),(0,0,.48)],.022,(.38,.55,.30),3); p.ballc((.09,0,.18),(.10,.035,.045),(.42,.62,.34),4,3)
    for k in range(5): a=tau*k/5; p.ballc(c+R@V((cos(a)*.125,sin(a)*.125,0)),(.095,.095,.035),(1,1,1),5,3)
    p.ballc(c+R@V((0,0,.03)),(.07,.07,.04),(.85,.62,.25),5,3); p.done('f_flower',COL,0,60)
def fence():
    p=Q()
    for i in range(5): x=-.8+i*.4; p.boxc((x,0,.42),(.17,.07,.84),'fffaf0' if i%2 else 'f4e4cc',.02); p.boxc((x,0,.86),(.12,.065,.12),'fffaf0' if i%2 else 'f4e4cc',.02,RY(45))
    for z in(.3,.62): p.boxc((0,.05,z),(2.08,.05,.09),'e8d3b4',.02)
    p.done('f_fence',COL,.3)
def cloud():
    p=Q()
    for c,r in(((0,0,0),(1.9,.7,1.05)),((1.9,0,-.25),(1.25,.6,.75)),((-1.8,0,-.2),(1.35,.6,.82)),((.8,-.1,.55),(1.1,.6,.8)),((-.8,.1,.6),(.95,.55,.7)),((3.0,0,-.5),(.7,.45,.42)),((-3.0,0,-.5),(.75,.45,.42))): p.ballc(c,r,(1,1,1),9,6)
    p.done('f_cloud',COL,0,80)
def house():
    p=Q(); p.boxc((0,0,1.35),(4.2,3.4,2.9),(1,.97,.92),.14); p.prism(-2.1,2.1,-1.7,1.7,2.75,1.7,'f4e6cf'); p.roof(-2.1,2.1,-1.7,1.7,2.75,1.7,['e2705a','d85a4a','ee8a6a'],4,2,.35,seed=3); p.door((0,-1.7,0),.9,1.7,'4f8fc0',win=False)
    for s in(-1,1): p.window((s*1.35,-1.7,1.5),.75,.85,glass='ffe39a')
    p.boxc((1.2,.5,4.3),(.5,.5,1.1),'c9744a',.05); p.cloudlet((1.2,.5,5.2),.3); p.done('f_house',COL,.8)
def house2():
    p=Q(); p.boxc((0,0,1.9),(3.2,3.2,3.9),(1,.97,.92),.14); p.prism(-1.6,1.6,-1.6,1.6,3.8,1.9,'f4e6cf','y'); p.roof(-1.6,1.6,-1.6,1.6,3.8,1.9,['5f9ec4','7ab6d6','4f86b0'],3,2,.32,'y',seed=5); p.door((-.6,-1.6,0),.9,1.7,'e8a33a',win=False)
    p.window((.75,-1.6,1.35),.7,.8,glass='ffe39a'); p.window((0,-1.6,3.0),1.0,.8,glass='ffe39a'); p.button((0,-1.62,4.6),.32,'e2503f',RX(90),4,10); p.done('f_house2',COL,.8)
def garden(p,x0,x1,y,cols=('ff6f61','ffd23f','ffffff','b57be8'),n=12):
    for i in range(n): x=lerp(x0,x1,(i+.5)/n); p.tubec([(x,y,0),(x,y,.34)],.02,'5a9a45',3); p.flower((x,y-.03,.40+.08*(i%2)),.13,cols[i%len(cols)],rot=RX(65))
def home(): # the family's own house in town
    p=Q(); w='ffe2b8'; p.boxc((0,0,2.75),(7,4.4,5.7),w,.18); p.boxc((0,0,.28),(7.16,4.56,.56),'c9a58a',.1); p.boxc((0,0,3.0),(7.12,4.52,.16),'fffaf0',.05); p.prism(-3.5,3.5,-2.2,2.2,5.5,2.1,w); p.roof(-3.5,3.5,-2.2,2.2,5.5,2.1,['4f86b8','6aa3cf','3f74a6','8fc0de'],6,3,.4,seed=2)
    p.door((0,-2.2,.0),1.25,2.3,'e2503f')
    for s in(-1,1): p.window((s*2.2,-2.2,1.65),1.15,1.25,box=True); p.window((s*2.3,-2.2,4.25),1.05,1.25,sill='fffaf0')
    p.boxc((0,-2.75,3.12),(2.5,1.15,.16),'fffaf0',.05); p.window((0,-2.2,4.15),1.2,1.7,glass='bfe6f2')
    for i in range(9): p.boxc((-1.16+i*.29,-3.25,3.58),(.09,.09,.8),'fffaf0',.02)
    p.boxc((0,-3.25,4.0),(2.55,.14,.12),'e2503f',.04)
    for x in(-1.,1.): p.pot((x,-2.9,3.2),.16,('ff8fb0','ffffff'),3)
    p.boxc((-2.2,.5,7.2),(.7,.7,1.5),'c9744a',.06); p.cloudlet((-2.2,.5,8.4),.4); p.button((0,-2.42,6.35),.42,'ffd23f',RX(68),4,14); p.stitch([(-3.42,-2.24,.7),(-3.42,-2.24,5.3)],'d99a5a',.4); p.stitch([(3.42,-2.24,.7),(3.42,-2.24,5.3)],'d99a5a',.4)
    for s in(-1,1): p.pot((s*1.15,-2.7,.02),.28,('e2503f','ffd23f'),2); garden(p,s*1.7,s*3.4,-2.6,n=6)
    p.done('f_home',COL,1.)
def cottage(): # Volodia and Vira's house with a garden
    p=Q(); w='fffaf0'; p.boxc((0,0,1.5),(8,4.2,3.2),w,.18); p.boxc((0,0,.3),(8.14,4.34,.6),'5f9ec4',.1); p.prism(-4,4,-2.1,2.1,3.05,2.5,w); p.roof(-4,4,-2.1,2.1,3.05,2.5,['e6b34a','f0c765','d99a3a','f5d88a'],7,3,.5,seed=4,ridge='e2503f')
    p.door((.6,-2.1,0),1.2,2.15,'4f8fc0')
    for x in(-2.9,-1.2,2.7): p.window((x,-2.1,1.75),1.0,1.1,'5f9ec4',box=True)
    for x in(-2.9,-1.2,2.7):
        for s in(-1,1): p.boxc((x+s*.78,-2.16,1.75),(.34,.07,1.3),'4f8fc0',.03); p.stitch([(x+s*.78,-2.21,1.2),(x+s*.78,-2.21,2.3)],'fffaf0',.22,.5,.013)
    p.boxc((2.6,.4,5.4),(.75,.75,1.5),'c9744a',.06); p.cloudlet((2.6,.4,6.7),.42); p.window((0,-2.32,4.2),.7,.6,'fffaf0',rot=RX(-0))
    p.boxc((-2.05,-2.75,.45),(1.7,.45,.1),'c98a4a',.03); [p.boxc((x,-2.75,.2),(.12,.4,.4),'a56a34',.03) for x in(-2.7,-1.4)]
    for x,h in((3.9,1.7),(4.4,2.1),(4.9,1.6),(-4.3,1.9),(-4.8,1.5)): p.sunflower((x,-2.2,0),h,.27)
    garden(p,1.6,4.,-2.7,('e2503f','ffffff','f49ac1'),8); garden(p,-4.,-3.,-2.7,n=4); p.done('f_cottage',COL,.9)
def flats(): # Ihor and Nadiia's block
    p=Q(); w='f2d9c0'; p.boxc((0,0,6.4),(9,4.4,12.9),w,.2); p.boxc((0,0,.5),(9.16,4.56,1.),'c98a7a',.1); p.boxc((0,0,12.9),(9.3,4.7,.4),'e2705a',.1)
    for f in range(5): p.boxc((0,0,.9+f*2.5),(9.1,4.5,.10),'fffaf0',.03)
    p.door((0,-2.2,0),1.5,2.2,'3fa58a'); p.boxc((0,-2.8,2.55),(2.4,1.3,.16),'e2503f',.05); g=['ffe39a','9fd8ee']
    for f in range(5):
        z=2.0+f*2.5
        for i,x in enumerate((-3.3,-1.2,1.2,3.3)):
            if f==0 and abs(x)<2: continue
            if (i+f)%3==1 and f: # balcony
                p.boxc((x,-2.65,z-.95),(1.75,.95,.12),'fffaf0',.04); p.boxc((x,-3.08,z-.55),(1.75,.10,.72),['5f9ec4','8fca66','f2a65a','f49ac1'][(i+f)%4],.04); p.stitch([(x-.75,-3.14,z-.55),(x+.75,-3.14,z-.55)],'fffaf0',.25); p.window((x,-2.2,z),1.1,1.3,glass=g[(i*f)%2]); p.pot((x+.55,-2.8,z-.88),.15,('ff8fb0','ffd23f'),f) if f%2 else None
            else: p.window((x,-2.2,z),1.0,1.15,glass=g[(i+f*2)%3%2],cross=f%2==0)
    a,b=(-4.4,-2.5,9.0),(-2.4,-2.5,9.0); p.boxc((3.4,.6,13.6),(.6,.6,1.2),'c9744a',.05); p.tubec([(-2.5,0,13),(-2.5,0,14.6)],.05,'8a8398',5); [p.tubec([(-3.1,0,13.7+i*.3),(-1.9,0,13.7+i*.3)],.035,'8a8398',4) for i in range(3)]
    p.bunting((-4.4,-2.35,10.8),(4.4,-2.35,10.8),14,.35,['e2503f','ffd23f','4fb3e8','8fca66'],.34)
    for s in(-1,1): garden(p,s*1.2,s*4.2,-2.7,n=6)
    p.done('f_flats',COL,1.)
def fuel():
    p=Q(); p.boxc((0,2.2,1.6),(6.4,3.2,3.3),'fffaf0',.16); p.boxc((0,2.2,.3),(6.5,3.3,.6),'8fca66',.08); p.boxc((0,2.2,3.35),(6.8,3.6,.35),'8fca66',.1); p.window((-1.5,.6,1.7),2.4,1.5,glass='bfe6f2'); p.door((1.7,.6,0),1.1,2.2,'f2a65a')
    p.boxc((0,-1.7,4.3),(8.2,4.2,.55),'fffaf0',.16); p.boxc((0,-1.7,4.3),(8.36,4.36,.20),'8fca66',.06); p.stitch([(-3.9,-3.86,4.46),(3.9,-3.86,4.46)],'e2503f',.4,.6,.03)
    for x in(-3.5,3.5): p.cylc((x,-1.7,0),.17,4.2,'fffaf0',10); p.cylc((x,-1.7,0),.30,.4,'f2a65a',10)
    for x in(-1.6,1.6): p.boxc((x,-1.7,.12),(1.5,.9,.24),'cdbfae',.06); p.boxc((x,-1.7,.95),(.75,.5,1.5),'e2503f',.10); p.boxc((x,-1.96,1.3),(.5,.06,.4),'d9f1f5',.03); p.boxc((x,-1.7,1.8),(.85,.58,.2),'ffd23f',.06); p.tubec([(x+.4,-1.75,1.2),(x+.62,-1.85,.7),(x+.55,-1.8,1.35)],.04,'4a4458',5,2)
    p.col=C('f2a65a'); p.loft([((0,-3.95,4.52),V((.10,0,0)),V((0,.08,0)),{}),((0,-3.95,4.66),V((.38,0,0)),V((0,.16,0)),{}),((0,-3.95,4.95),V((.44,0,0)),V((0,.18,0)),{}),((0,-3.95,5.3),V((.22,0,0)),V((0,.12,0)),{}),((0,-3.95,5.7),V((.02,0,0)),V((0,.02,0)),{})],12,2); p.pot((3.0,.2,0),.3,('ff8fb0','ffffff')); p.done('f_fuel',COL,.8)
def burger():
    p=Q(); p.boxc((0,0,1.6),(8.4,5,3.3),'fff1dc',.16); p.boxc((0,0,.35),(8.55,5.15,.7),'c9744a',.08)
    p.pads((-4.6,-2.9,3.1),(9.2,0,0),(0,.75,1.35),7,1,['d6262f','c21f2a'],.14,taper=.17); p.pads((4.6,2.9,3.1),(-9.2,0,0),(0,-.75,1.35),7,1,['d6262f','c21f2a'],.14,taper=.17); p.pads((4.6,-2.9,3.1),(0,5.8,0),(-.75,0,1.35),4,1,['d6262f','c21f2a'],.14,taper=.26); p.pads((-4.6,2.9,3.1),(0,-5.8,0),(.75,0,1.35),4,1,['d6262f','c21f2a'],.14,taper=.26); p.boxc((0,0,4.42),(7.9,4.5,.2),'c21f2a',.06)
    for x in(-3.9,-1.3,1.3,3.9): p.tubec([(x,-3.0,3.05),(x,-2.62,3.95),(x*.98,-2.12,4.62)],.10,'ffc72c',6,2)
    p.window((-2.4,-2.5,1.65),2.3,1.5,glass='ffe7a8'); p.window((2.6,-2.5,1.65),1.6,1.2,'d6262f','ffe7a8',cross=False,sill='ffc72c'); p.door((.3,-2.5,0),1.2,2.2,'d6262f',win=True); p.boxc((2.6,-2.95,.95),(1.8,.55,.1),'fffaf0',.04)
    garden(p,-4.,-1.,-2.9,('ffc72c','e2503f'),8); p.done('f_burger',COL,.8)
def shop():
    p=Q(); p.boxc((0,0,1.9),(9,4.6,3.9),'cfe9f2',.18); p.boxc((0,0,3.95),(9.3,4.9,.4),'fffaf0',.1); p.boxc((0,-2.3,3.55),(5.2,.25,.8),'4fb3e8',.1)
    for i in range(9): p.boxc((-3.2+i*.8,-2.95,2.75),(.8,1.35,.10),'e2503f' if i%2 else 'fffaf0',.03,RX(22)); p.ballc((-3.2+i*.8,-3.58,2.46),(.40,.06,.18),'e2503f' if i%2 else 'fffaf0',8,4)
    p.window((-2.3,-2.3,1.3),3.0,1.7,glass='ffe7a8',cross=False); p.window((2.5,-2.3,1.3),2.6,1.7,glass='ffe7a8',cross=False); p.boxc((.2,-2.36,1.15),(1.5,.1,2.3),'8fd0e6',.05); p.boxc((.2,-2.42,1.15),(.07,.06,2.3),'fffaf0',.02)
    for x,c in((-3.6,'e2503f'),(-2.6,'8fca66'),(-1.6,'f2a65a')): # fruit crates
        p.boxc((x,-3.1,.35),(.9,.65,.5),'c98a4a',.05); [p.ballc((x-.3+i*.2,-3.1+(j-.5)*.28,.66),.13,c,6,4) for i in range(4) for j in range(2)]
    s=-3.65; [p.ballc((x,-2.52,3.55),(.2,.07,.24),c,8,5) for x,c in((-1.6,'e2503f'),(-.8,'ffd23f'),(0,'8fca66'),(.8,'f2a65a'),(1.6,'b57be8'))]
    p.pot((3.4,-3.0,0),.3); p.done('f_shop',COL,.8)
def picnic():
    p=Q(); w='c98a4a'; p.boxc((-1.2,.4,.78),(2.2,.95,.10),w,.03); p.sheet([[(V((x,y,.845)),{}) for x in(-2.3,-1.2,-.1)] for y in(-.1,.4,.9)]) if 0 else p.boxc((-1.2,.4,.84),(1.3,.99,.04),'e2503f',.02)
    for y in(-.45,1.25): p.boxc((-1.2,y,.46),(2.2,.34,.09),w,.03)
    for x in(-2.0,-.4): p.boxc((x,.4,.42),(.12,1.7,.10),'a56a34',.03); [p.boxc((x,.4+s*.42,.4),(.11,.12,.86),'a56a34',.03,RX(s*18)) for s in(-1,1)]
    p.ballc((-1.5,.4,1.0),(.18,.18,.16),'e2503f',10,6); p.boxc((-.9,.45,1.02),(.42,.30,.30),'d9a55a',.05); p.tubec([(-1.1,.45,1.15),(-.9,.45,1.42),(-.7,.45,1.15)],.025,'a56a34',5,3)
    for x,y in((2.0,1.8),(3.2,2.0),(2.6,1.9)): # hay
        z=.55 if x!=2.6 else 1.5; o=p.col; p.col=C('f0c765'); p.loft([((x-.5,y,z),V((0,.55,0)),V((0,0,.55)),{}),((x+.5,y,z),V((0,.55,0)),V((0,0,.55)),{})],14,1); p.col=o; [p.tubec([(x+q,y+.56*cos(a),z+.56*sin(a)) for a in(tau*i/14 for i in range(15))],.02,'e2503f',3) for q in(-.25,.25)]
    p.ballc((-4.6,2.0,.02),(1.7,1.2,.05),'6cc0dc',20,4); [p.ballc((-4.6+cos(a)*1.72,2.0+sin(a)*1.22,.06),(.24,.2,.15),['cdbfae','b9ab9c'][i%2],6,4) for i,a in enumerate(tau*i/16 for i in range(16))]; [p.ballc(c,(.2,.2,.04),'5fa354',8,3) for c in((-4.9,1.8,.08),(-4.1,2.3,.08))]; p.flower((-4.88,1.78,.14),.13,'f49ac1')
    p.boxc((.9,2.6,1.1),(.12,.12,2.2),'a56a34',.03); p.boxc((.9,2.52,2.0),(1.3,.1,.5),'fffaf0',.04); p.flower((.9,2.45,2.0),.17,'ff8fb0',rot=RX(90)); garden(p,-3.,3.4,2.9,n=14); p.done('f_picnic',COL,.4)
def tunnel():
    """A snowy hill over the road; the way through is 8.8 m wide and 6 m high."""
    p=Q(); W,H,D=4.4,6.,4.; n=14; arch=lambda k,y,a:V((-cos(pi*a)*W*k,y,max(0,sin(pi*a))**.75*H*k if a not in(0,1) else 0))
    sn=lambda v:mix('bcd0e6','ffffff',smooth((v.z)/7+.12*sin(v.x*1.7+v.y)))
    rows=[]; p.colfn=sn
    for i in range(9): # hill, from the arch outwards
        y=lerp(-D-.6,D+.6,i/8); b=1-abs(i/4-1)**3*.35; r=[]
        for j in range(25):
            a=j/24; x=-cos(pi*a); r.append((V((x*13.5*(.9+.1*b),y*(1+.12*sin(pi*a)),max(-.4,(sin(pi*a)**.8 if 0<j<24 else 0)*(9.6*b+.5*sin(j*1.3+i))-.25))),{}))
        rows.append(r)
    p.grid(rows); p.keep=getattr(p,'keep',set())|set(range(len(p.f)))
    for y,fl in((-D-.6,False),(D+.6,True)): # the two faces, between arch and hill edge
        i=0 if y<0 else 8; n0=len(p.f); p.colfn=lambda v:mix('9fb4cc','e6eef6',smooth(v.z/6+.2*sin(v.x*2))); p.grid([[(arch(1.06,y*1.0,j/24),{}) for j in range(25)],[(rows[i][j][0].copy(),{}) for j in range(25)]],flip=fl); p.keep|=set(range(n0,len(p.f)))
    p.colfn=lambda v:mix('5a6478','8b94a8',smooth(v.z/6)); n0=len(p.f); p.grid([[(arch(1.,lerp(-D-.8,D+.8,i/4),j/24),{}) for j in range(25)] for i in range(5)]); p.keep|=set(range(n0,len(p.f))); p.colfn=None
    for s in(-1,1): # stones around the mouth
        for j in range(15): a=j/14; q=arch(1.05,s*(D+.75),a); t=math.atan2(q.z,q.x); p.boxc(q+V((0,0,.05)),(.95,.7,.62),['9aa6ba','b4bfd0','8894aa'][j%3],.14,RY(-math.degrees(t)))
        for j in range(4): p.tubec([(-1.5+j*1.0,s*(D+1.0),6.0-abs(j-1.5)*.12),(-1.5+j*1.0,s*(D+1.0),5.35-(j%2)*.3)],[.13,.02],'e6f4fb',6)
    for x,y,k in((-9,-3,1.),(8.6,-3.4,1.15),(-7.2,1,1.3),(6.8,1.5,1.)): # firs with snow
        z=7.6 if abs(x)<8 else 6.
        for q,r in((.4,1.),(1.2,.78),(1.9,.55)): p.colfn=lambda v,b=z+q*k:mix('4d8f7c','ffffff',smooth((v.z-b)/(.8*k))*1.); p.loft([((x,y,z+q*k),V((r*k,0,0)),V((0,r*k,0)),{}),((x,y,z+(q+1.1)*k),V((.04,0,0)),V((0,.04,0)),{})],9,2); p.colfn=None
    p.done('f_tunnel',COL,0,50)
def bakery():
    p=Q(); p.boxc((0,0,1.7),(6.6,4.4,3.5),'ffe3ef',.18); p.boxc((0,0,.3),(6.75,4.55,.6),'c9744a',.08); p.boxc((0,0,3.55),(7.,4.8,.35),'ffffff',.12); p.window((-1.7,-2.2,1.6),2.2,1.6,'c9744a','ffe7a8',cross=False,sill='c9744a'); p.door((1.8,-2.2,0),1.15,2.2,'f59ab5')
    for i in range(8): p.boxc((-2.9+i*.55,-2.75,2.85),(.55,1.15,.09),'f59ab5' if i%2 else 'ffffff',.03,RX(24)); p.ballc((-2.9+i*.55,-3.28,2.58),(.275,.05,.14),'f59ab5' if i%2 else 'ffffff',8,4)
    for x,c in((-2.4,'fff3d6'),(-1.7,'f59ab5'),(-1.0,'c98a4a')): p.cylc((x,-2.36,1.0),.24,.22,c,10); p.ballc((x,-2.36,1.27),.08,'d6343f',6,4)
    p.cylc((0,-.3,3.7),1.15,1.3,'e6b36a',16,1.55); [p.tubec([(cos(a)*1.17,-.3+sin(a)*1.17,3.75),(cos(a)*1.57,-.3+sin(a)*1.57,4.95)],.07,'d99a4a',4) for a in(tau*i/16 for i in range(16))] # the big cupcake
    for z,r in((5.05,1.62),(5.6,1.25),(6.1,.82)): p.ballc((0,-.3,z),(r,r,.45),'ffd6e4',14,6)
    p.ballc((0,-.3,6.7),.36,'d6343f',10,7); [p.ballc((cos(i*2.4)*1.2*(1-i*.03),-.3+sin(i*2.4)*1.2*(1-i*.03),5.3+i*.06),(.13,.05,.05),['4fb3e8','ffd23f','8fca66'][i%3],5,3) for i in range(12)]
    for x in(-3.2,-.2,3.2): p.cloudlet((x,-2.2,3.75),.24); 
    p.pot((3.0,-2.8,0),.28); p.done('f_bakery',COL,.8)
def crossing():
    """Rails across the road (along x); barriers up."""
    p=Q()
    for i in range(41): p.boxc((-16+i*.8,0,.0),(.28,2.4,.10),'a5794f',.03)
    for y in(-.72,.72): p.boxc((0,y,.09),(32.6,.12,.12),'aeb4c4',.03)
    p.boxc((0,0,.03),(7.2,3.,.09),'8a8398',.03); p.stitch([(-3.4,-1.35,.1),(3.4,-1.35,.1)],'fff3c4',.6,.6,.04); p.stitch([(-3.4,1.35,.1),(3.4,1.35,.1)],'fff3c4',.6,.6,.04)
    for s,y in((-1,-2.6),(1,2.6)):
        x=s*4.4; p.cylc((x,y,0),.12,3.0,'fffaf0',8); p.boxc((x,y,.45),(.6,.5,.9),'e2503f',.08)
        for q in(35,-35): p.boxc((x,y-.12,3.0),(1.5,.06,.2),'fffaf0',.03,RY(q))
        for q in(-.3,.3): p.ballc((x+q,y-.14,2.2),(.19,.08,.19),'ff6b5a',10,5)
        for i in range(7): a=rad(80); b=V((x-s*cos(a)*(.4+i*.62),y,1.+sin(a)*(.4+i*.62))); p.boxc(b,(.15,.13,.62),'e2503f' if i%2 else 'fffaf0',.03,RY(-s*10))
    p.boxc((8,3.4,1.3),(2.6,2.4,2.6),'ffe2b8',.12); p.prism(6.7,9.3,2.2,4.6,2.55,1.2,'ffe2b8'); p.roof(6.7,9.3,2.2,4.6,2.55,1.2,['e2705a','d85a4a'],3,2,.3); p.window((8,2.2,1.5),1.0,.9,glass='ffe39a',box=True); p.done('f_crossing',COL,.3)
def sign():
    p=Q(); [p.boxc((s*.62,.05,1.2),(.12,.12,2.4),'a56a34',.03) for s in(-1,1)]; p.boxc((0,0,2.25),(1.78,.12,1.78),'e2503f',.06); [p.ballc((x*.84,-.03,2.25+z*.84),.13,'ffd23f',8,5) for x in(-1,1) for z in(-1,1)]; p.pot((.62,-.12,0),.16); p.done('f_sign',COL,.4)
for f in(pom,trunk,fir,bush,flower,fence,cloud,house,house2,home,cottage,flats,fuel,burger,shop,picnic,tunnel,bakery,crossing,sign): f()
if os.environ.get('EXPORT'): export_kit(COL,ROOT+'/blender/export/world.glb')
else: print([(o.name[3:],tris(o)) for o in bpy.data.collections[COL].objects]); spread(COL,5,16,30)
