"""The trip to Aunt Kate: her house in Lviv, the giant playground, pizza, balloons, the four new stops and the last garage items. Front is -Y."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/stops.py').read().split('def fuel():')[0].replace("COL='COL_Stops'","COL='COL_Lviv'"))
CO='5fbfa6'; W='fffaf0'
def arch(p,c,w,h,col,frame_=W,d=.10): # a window with a round top on a wall that looks to -Y
    c=V(c); p.boxc(c+V((0,-.02,0)),(w+.24,d,h+.1),frame_,.04); p.ballc(c+V((0,-.02,h/2)),(w/2+.12,d*.5,w*.42+.1),frame_,12,6); p.boxc(c+V((0,-.07,0)),(w,.06,h),col,.02); p.ballc(c+V((0,-.055,h/2)),(w/2,.05,w*.42),col,12,6); p.boxc(c+V((0,-.11,.08)),(.06,.05,h+.3),frame_,.015); p.boxc(c+V((0,-.11,h*.22)),(w,.05,.06),frame_,.015); p.boxc(c+V((0,-.13,-h/2-.12)),(w+.4,.26,.12),frame_,.03)
def dome(p,c,r,col=CO,tip='ffd23f'):
    x,y,z=c; lathe(p,[(r*.92,0),(r*1.08,.10*r),(r*1.10,.22*r),(r*.98,.65*r),(r*.62,1.05*r),(r*.28,1.25*r),(r*.22,1.45*r),(r*.34,1.62*r),(r*.26,1.85*r),(r*.05,2.3*r),(.01,2.6*r)],col,14,(x,y,z)); p.ballc((x,y,z+2.65*r),r*.11,tip,7,5)
def lion(p,c,k=1.,col='e9dcc0'):
    c=V(c); q=lambda x,y,z:c+V((x,y,z))*k; p.ballc(q(0,.12,.32),(.20*k,.34*k,.24*k),col,10,7); p.ballc(q(0,-.16,.42),(.19*k,.18*k,.30*k),col,10,7); p.ballc(q(0,-.20,.78),(.27*k,.17*k,.27*k),'d9b878',12,7); p.ballc(q(0,-.30,.77),(.17*k,.14*k,.17*k),col,10,7); p.ballc(q(0,-.43,.72),(.09*k,.07*k,.07*k),W,8,5); p.ballc(q(0,-.49,.75),.03*k,'4a4458',6,4); [p.ballc(q(s*.065,-.425,.82),.022*k,'22181a',6,4) for s in(-1,1)]; [p.ballc(q(s*.18,-.20,1.0),.06*k,col,7,5) for s in(-1,1)]; [p.tubec([q(s*.12,-.22,.4),q(s*.13,-.30,.18),q(s*.13,-.38,.05)],.065*k,col,6,2) for s in(-1,1)]; p.tubec([q(.12,.42,.25),q(.32,.45,.35),q(.30,.36,.62)],.03*k,col,5,2); p.ballc(q(.30,.35,.66),.07*k,'d9b878',7,5)
def townhouse(p,x,w,h,wall,top,floors,glass=('ffe39a','9fd8ee'),n=3,y=0.,d=4.4,roof='c9604a'):
    f=y-d/2; p.boxc((x,y,h/2),(w,d,h),wall,.10); p.boxc((x,y,.45),(w+.12,d+.12,.9),mix(wall,'8a7a78',.45),.06); p.boxc((x,y,h),(w+.36,d+.36,.34),W,.08); fh=(h-1.1)/floors
    for i in range(1,floors): p.boxc((x,y,1.0+fh*i),(w+.14,d+.14,.12),W,.03)
    if top=='gable': # a stepped front, as in the old market square
        for i,k in enumerate((.92,.66,.38)): p.boxc((x,f+.25,h+.17+(i+.5)*.72),(w*k,.5,.74),wall,.05); p.boxc((x,f+.22,h+.17+(i+1)*.72),(w*k+.14,.62,.12),W,.03)
        p.ballc((x,f-.03,h+.95),(.34,.06,.34),'9fd8ee',10,5); p.ballc((x,f+.25,h+2.5),.16,'ffd23f',8,5); p.roof(x-w/2,x+w/2,f+.5,y+d/2,h+.1,1.5,[roof,mix(roof,W,.15)],3,2,.1,'y',t=.10)
    elif top=='roof': p.prism(x-w/2,x+w/2,y-d/2,y+d/2,h+.1,1.42,wall); p.roof(x-w/2,x+w/2,y-d/2,y+d/2,h+.1,1.5,[roof,mix(roof,W,.15)],4,2,.2,t=.12); p.boxc((x+w*.28,y+.4,h+1.5),(.5,.5,1.3),'c9744a',.05)
    return f,fh
def lviv(): # Kate's house: she lives behind the balcony with the geraniums
    p=Q(); f,fh=townhouse(p,0,7.6,10.4,'f3c9a0','none',3); wx=(-2.7,0,2.7)
    for i in range(1,3):
        for x in wx:
            if i==1 and x==0: continue
            arch(p,(x,f,1.0+fh*(i+.5)),1.05,1.35,'ffe39a' if (x>0)==(i==1) else '9fd8ee')
    p.door((0,f,0),1.7,2.5,'5f7fb8'); p.ballc((0,f-.08,2.62),(1.0,.14,.55),W,14,6); lion(p,(0,f-.25,2.72),.55)
    for x in(-2.6,2.6): arch(p,(x,f,2.15),1.5,1.4,'bfe6f2'); p.boxc((x,f-.55,3.35),(2.1,1.1,.10),'e2705a',.03,RX(18)); [p.ballc((x-.84+j*.42,f-1.06,3.12),(.21,.05,.16),W if j%2 else 'e2705a',7,4) for j in range(5)]
    z=1.0+fh; p.boxc((0,f-.65,z+.05),(2.6,1.3,.18),W,.05); arch(p,(0,f,z+fh*.5),1.3,1.9,'ffe39a'); [p.tubec([(-1.2+j*.24,f-1.2,z+.1),(-1.2+j*.24,f-1.28,z+.5),(-1.2+j*.24,f-1.2,z+.95)],.03,'4a4458',4,2) for j in range(11)]; p.boxc((0,f-1.2,z+1.0),(2.6,.10,.09),'4a4458',.03); [p.pot((x,f-1.05,z+.98),.17,('e2503f','ff8fb0','e2503f'),j) for j,x in enumerate((-.95,-.32,.32,.95))]
    h=10.4; p.boxc((-3.2,f+.75,h+1.0),(2.0,2.0,2.2),'f3c9a0',.08); p.boxc((-3.2,f+.75,h+2.1),(2.3,2.3,.24),W,.06); arch(p,(-3.2,f-.25,h+1.05),.8,1.0,'ffe39a'); dome(p,(-3.2,f+.75,h+2.2),1.12)
    p.prism(-2.0,3.8,-2.2,2.2,h+.1,1.8,'f3c9a0'); p.prism(3.9,7.3,-2.,1.6,7.3,1.22,'9cc6c0'); p.roof(-2.0,3.8,-2.2,2.2,h+.1,1.9,['c9604a','d8745a'],5,2,.2,t=.14); p.boxc((1.0,f+.7,h+.95),(1.3,1.0,1.2),'f3c9a0',.05); p.prism(.25,1.75,f+.1,f+1.3,h+1.5,.65,'c9604a','y'); arch(p,(1.0,f+.2,h+.9),.55,.6,'9fd8ee')
    p.boxc((5.6,-.2,3.6),(3.4,3.6,7.2),'9cc6c0',.1); p.boxc((5.6,-.2,.4),(3.5,3.7,.8),'6f9a96',.06); p.boxc((5.6,-.2,7.2),(3.7,3.9,.3),W,.08); [arch(p,(x,-2.0,z),.85,1.15,'ffe39a' if (x>5.5)==(z>3) else '9fd8ee') for x in(4.8,6.4) for z in(2.3,5.2)]; p.roof(3.9,7.3,-2.,1.6,7.3,1.3,['8a6a8a','9a7a9a'],3,2,.15,t=.12)
    [p.cylc((x,f-1.6,0),.07,2.6,'4a4458',7) for x in(-4.3,4.2)]; [(p.ballc((x,f-1.6,2.8),(.2,.2,.26),'fff0b8',8,6),p.cylc((x,f-1.6,3.02),.22,.08,'4a4458',8)) for x in(-4.3,4.2)]; garden(p,-4.0,-1.2,f-.5,n=5) if 'garden' in globals() else None; p.done('f_lviv',COL,1.)
def skyline(): # far roofs of the old town, for the photo and behind Kate's window
    p=Q(); x=-15
    for i,(w,h,c,t,n) in enumerate(((4,7,'f7d08a','gable',2),(3.4,8.4,'e79a86','roof',3),(3.8,6.6,'a8cfc4','gable',2),(4.2,8.8,'f3c9a0','none',3),(3.4,7.0,'c9b4dc','roof',2),(4.0,7.8,'f2b8a8','gable',3),(3.6,6.8,'f6e2b0','roof',2))):
        f,fh=townhouse(p,x+w/2,w-.1,h,c,t,n,d=2.2); [p.boxc((x+w/2+s*w*.24,f-.02,1.0+fh*(j+.5)),(.72,.10,1.1),['ffe39a','9fd8ee'][(i+j+(s>0))%2],.04) for j in range(n) for s in(-1,1)]; [p.boxc((x+w/2+s*w*.24,f-.08,1.0+fh*(j+.5)-.65),(1.0,.2,.12),W,.03) for j in range(n) for s in(-1,1)]; x+=w+.05
    p.boxc((1.2,3.2,7.5),(3.0,2.6,15),'e9d6b8',.1); [p.boxc((1.2,3.2,z),(3.3,2.9,.3),W,.06) for z in(9.6,14.8)]; p.ballc((1.2,1.86,12.6),(1.0,.08,1.0),W,18,5); p.tubec([(1.2,1.76,13.2),(1.2,1.76,12.6),(1.65,1.76,12.35)],.05,'4a4458',4); dome(p,(1.2,3.2,15.),1.2)
    for x,h,r in((-9.5,11,1.5),(10.4,10.4,1.3)): p.cylc((x,3.4,0),r,h,'f3e2c4',14); p.cylc((x,3.4,h-.3),r*1.1,.35,W,14); dome(p,(x,3.4,h),r)
    p.done('f_skyline',COL,0)
def playground():
    p=Q(); p.ballc((0,0,.0),(9.6,4.6,.07),'f0d9a0',36,4)
    # the tower with a net and a crow's nest
    for x in(-1,1):
        for y in(-1,1): p.cylc((x,y,0),.12,4.0,'e2503f' if x*y>0 else '4fb3e8',9); p.ballc((x,y,4.05),.18,'ffd23f',8,5)
    p.boxc((0,0,2.45),(2.3,2.3,.16),'c98a4a',.04); p.roof(-1,1,-1,1,4.0,1.3,['e2503f','ffd23f','4fb3e8'],3,2,.3,'y',t=.12); p.tubec([(0,0,5.3),(0,0,6.3)],.04,W,5); p.quadc([(0,.01,6.3),(.9,.01,6.05),(0,.01,5.75)],'f49ac1'); p.quadc([(0,-.01,5.75),(.9,-.01,6.05),(0,-.01,6.3)],'f49ac1')
    for a in(-1,1): p.boxc((0,a*1.05,2.95),(2.1,.09,.75),'8fca66',.03); p.button((0,a*1.05-.06*(1 if a<0 else -1),2.95),.22,'ffd23f',RX(90*(1 if a<0 else -1)),4,10)
    for i in range(6): p.tubec([(-1.0-(5-i)*.27,-.8,.05+i*.48),(-1.0-(5-i)*.27,.8,.05+i*.48)],.05,W,5)
    for y in(-.8,-.27,.27,.8): p.tubec([(-2.4,y,0),(-1.0,y,2.5)],.045,'4f8fc0',5)
    # the long wavy slide goes to the right
    P=[(1.0,2.55),(1.4,2.5),(2.0,1.95),(2.7,1.60),(3.3,1.45),(3.9,.95),(4.6,.45),(5.2,.32),(5.8,.32)]; rows=[]
    for x,z in P: rows.append([(V((x,y,z+dz)),{}) for y,dz in((-.52,.30),(-.46,.30),(-.40,.02),(0,-.02),(.40,.02),(.46,.30),(.52,.30),(.52,-.08),(-.52,-.08))])
    p.col=C('ffcf2e'); p.grid(rows,closed=True); [p.boxc((x,0,z/2-.05),(.12,.7,z-.1),'e2705a',.03) for x,z in((3.0,1.5),(5.2,.32))]
    # the second, higher tower: a rope bridge leads to it, a spiral tube slide comes down
    bx,by=2.9,2.7
    for x in(-.85,.85):
        for y in(-.85,.85): p.cylc((bx+x,by+y,0),.12,5.2,'b57be8' if x*y>0 else '8fca66',9)
    p.boxc((bx,by,3.45),(2.0,2.0,.16),'c98a4a',.04); [p.boxc((bx,by+a*.9,3.92),(1.8,.09,.7),'f49ac1',.03) for a in(-1,1)]; lathe(p,[(1.45,5.1),(1.35,5.25),(.75,6.1),(.05,6.9),(.01,6.9)],lambda v:C(['e2503f','ffd23f','4fb3e8','8fca66'][int((math.atan2(v.y-by,v.x-bx)+pi)/tau*7.99)%4]),16,(bx,by,0)); p.ballc((bx,by,7.0),.16,'ffd23f',8,5)
    for k in range(8): t=(k+.5)/8; p.boxc((lerp(.9,2.1,t),lerp(.9,2.0,t),lerp(2.5,3.42,t)-.18*sin(pi*t)),(.5,.13,.06),['ffd23f','e2705a'][k%2],.02,RZ(-45))
    for s in(-1,1): p.tubec([(lerp(.9,2.1,t)+s*.28,lerp(.9,2.0,t)-s*.28,lerp(3.2,4.1,t)-.25*sin(pi*t)) for t in(0,.25,.5,.75,1)],.03,W,4)
    cx=bx+2.35; H=[(bx+.8,by,3.85),(bx+1.2,by,3.85)]+[(cx-1.05*cos(tau*2*t),by+1.05*sin(tau*2*t),lerp(3.75,.55,t)) for t in(i/26 for i in range(1,27))]+[(cx-1.05,by-.7,.42),(cx-1.0,by-1.4,.36)]; p.colfn=lambda v:C('ff6b5a' if int(v.z*2.6+9)%2 else 'ffb03a'); p.tube([V(q) for q in H],.40,10,None,(0,0,.01,.01),1); p.colfn=None; p.cylc((cx,by,0),.10,4.4,W,8); [p.boxc((cx,by,z),(1.9,.08,.08),W,.02,RZ(40*z)) for z in(1.2,2.8)]
    # swings (the seats hang separately), a see-saw, a climbing dome, spring horses
    for x in(-6.4,-3.4): [p.tubec([(x,s*.95,0),(x,0,3.1)],.09,'8fca66',7) for s in(-1,1)]
    p.tubec([(-6.6,0,3.1),(-3.2,0,3.1)],.10,'e2503f',8)
    for j in range(5): a=pi*j/5; p.tubec([(7.6+cos(a)*1.4*cos(t),.6+sin(a)*1.4*cos(t),1.5*sin(t)) for t in(pi*k/8 for k in range(9))],.045,['e2503f','ffd23f','4fb3e8','8fca66','f49ac1'][j],5)
    for z in(.55,1.1): r=1.4*math.sqrt(1-(z/1.5)**2); ring(p,(7.6,.6,z),r,.04,W,18,4)
    for x,c in((-1.8,'f49ac1'),(-.4,'4fb3e8')): y=-2.7; [ring(p,(x,y,.08+k*.09),.12,.025,'4a4458',8,4) for k in range(4)]; p.ballc((x,y,.62),(.42,.17,.20),c,10,6); p.ballc((x-.38,y,.95),(.17,.12,.18),c,9,6); p.tubec([(x-.25,y,.68),(x-.36,y,.90)],.11,c,7); p.tubec([(x-.28,y-.2,.92),(x-.28,y+.2,.92)],.03,W,5); p.ballc((x-.45,y-.11,1.0),.025,'22181a',5,4); p.boxc((x+.1,y,.80),(.26,.24,.06),'ffd23f',.02)
    p.boxc((4.0,-2.6,.12),(2.2,1.6,.24),'c98a4a',.05); p.boxc((4.0,-2.6,.16),(1.9,1.3,.22),'f8e3a8',.03); lathe(p,[(.18,.26),(.13,.52),(.01,.53)],'e8c97a',10,(3.6,-2.5,0)); lathe(p,[(.13,.26),(.16,.48),(.02,.47)],'e2503f',10,(4.4,-2.8,0)); p.bunting((-1,-1.0,3.9),(-6.4,-.4,3.4),10,.5,['e2503f','ffd23f','4fb3e8','8fca66'],.32); p.done('f_playground',COL,0)
    p=Q(); [p.tubec([(s*.28,0,0),(s*.28,0,-2.3)],.022,'4a4458',4) for s in(-1,1)]; p.boxc((0,0,-2.33),(.72,.34,.07),'e2503f',.03); p.done('swing',COL,0)
    p=Q(); p.cylc((0,0,.18),1.15,.10,'4fb3e8',22); ring(p,(0,0,.27),1.14,.05,'ffd23f',22,5); p.cylc((0,0,0),.16,1.0,W,10); ring(p,(0,0,.95),.85,.04,'e2503f',18,5); [p.tubec([(0,0,.95),(cos(a)*.85,sin(a)*.85,.95),(cos(a)*1.0,sin(a)*1.0,.25)],.035,W,5) for a in(tau*i/5 for i in range(5))]; p.done('roundabout',COL,0)
def room(): # Kate's flat: a tall old window with the roofs of the town, a sofa, silver things, and a perch
    p=Q(); w='cfe0d2'; p.boxc((0,2.5,2.1),(11,.2,4.6),w,.02); p.boxc((0,2.38,.75),(11,.05,1.5),'f6efe0',.02); [p.boxc((-5.1+i*.85,2.34,.75),(.66,.03,1.1),'eee4cf',.03) for i in range(13)]; p.boxc((0,2.33,1.52),(11,.10,.10),W,.03); p.boxc((0,2.33,.10),(11,.12,.22),W,.03); p.boxc((0,0,-.05),(11,7,.1),'b9794a',.01); [p.boxc((-5+i*.72,-.3,.004),(.02,6.2,.006),'9a6238',.001) for i in range(15)]; p.ballc((0,0,.006),(3.4,1.9,.03),'6f7f5a',30,4); p.ballc((0,0,.020),(3.0,1.6,.03),'e8dfc4',30,4)
    x=-2.7; p.boxc((x,2.36,2.35),(2.3,.10,2.9),W,.04); p.boxc((x,2.30,2.35),(2.0,.06,2.6),'a9dcf2',.02)
    for i,(dx,ww,h,c) in enumerate(((-.8,.42,.9,'f2b8a8'),(-.36,.40,1.15,'f6e2b0'),(.08,.38,.8,'a8cfc4'),(.80,.42,1.0,'f3c9a0'))): p.boxc((x+dx,2.26,1.05+h/2),(ww,.03,h),c,.01); p.prism(x+dx-ww/2,x+dx+ww/2,2.245,2.275,1.05+h,.22,'c9604a','y'); [p.boxc((x+dx+s*.09,2.235,1.05+h*k),(.08,.02,.13),W,.004) for s in(-1,1) for k in(.35,.7)]
    p.boxc((x+.45,2.262,1.85),(.26,.03,1.6),'e9d6b8',.01); lathe(p,[(.15,0),(.17,.05),(.10,.2),(.03,.28),(.01,.42)],CO,10,(x+.45,2.262,2.65)); p.ballc((x+.45,2.24,2.35),(.09,.015,.09),W,10,4)
    for q in(-.33,.33): p.boxc((x+q*1.0,2.20,2.35),(.05,.05,2.6),W,.01)
    p.boxc((x,2.20,2.75),(2.0,.05,.06),W,.01); p.boxc((x,2.18,.98),(2.6,.36,.10),W,.03); [p.pot((x+q,2.12,1.03),.13,('e2503f','ff8fb0'),3) for q in(-.7,.75)]; [p.pads((x+s*1.45-.32,2.22,.55),(.64,0,0),(0,0,3.3),3,1,['8a8a5a','a09f6c'],.07,.05) for s in(-1,1)]; p.tubec([(x-1.9,2.15,3.88),(x+1.9,2.15,3.88)],.04,'c9cdd8',6)
    p.boxc((2.9,1.9,.45),(2.8,.95,.5),'c98f7a',.12); p.boxc((2.9,2.2,.95),(2.8,.34,1.0),'c98f7a',.12); [p.boxc((2.9+s*1.35,1.9,.65),(.28,.95,.7),'b57a66',.1) for s in(-1,1)]; [p.boxc((x,1.95,.92),(.5,.16,.45),c,.07,RX(-14)) for x,c in((2.1,'8a8a5a'),(3.6,'fff0dc'))]
    frame(p,(2.2,2.36,2.65),1.1,.85,'c9cdd8'); face_(p,(2.02,2.28,2.6),1.3); face_(p,(2.40,2.28,2.55),1.0); frame(p,(3.55,2.36,2.75),.75,.95,'c9cdd8'); lion(p,(3.55,2.30,2.42),.5); plant(p,(4.9,1.7,0),1.35); plant(p,(-4.7,1.6,0),1.2)
    p.tubec([(0,1.2,4.3),(0,1.2,3.5)],.02,'4a4458',4); lathe(p,[(.55,3.05),(.42,3.32),(.10,3.52),(.01,3.52)],'e8dfc4',16,(0,1.2,0)); p.done('kate_room',COL,0)
    p=Q(); lathe(p,[(.01,0),(.30,0),(.28,.05),(.05,.07),(.035,.10),(.035,1.45),(.01,1.47)],'c9cdd8',12); p.tubec([(-.36,0,1.45),(.36,0,1.45)],.028,'c98a4a',7); [p.ballc((s*.37,0,1.45),.045,'c9cdd8',7,5) for s in(-1,1)]; lathe(p,[(.03,1.46),(.08,1.47),(.09,1.54),(.07,1.53),(.01,1.49)],'4fb3e8',10,(-.27,0,0)); p.done('perch',COL,0)
    p=Q(); p.cylc((0,0,.70),.82,.06,'c98a4a',26); p.cylc((0,0,0),.09,.72,'a56a34',10); lathe(p,[(.01,0),(.42,0),(.40,.05),(.10,.10),(.01,.10)],'a56a34',14)
    for x,y in((-.52,-.36),(.52,-.36),(-.60,.22),(.60,.22)): lathe(p,[(.01,.762),(.08,.762),(.115,.775),(.11,.777),(.01,.768)],W,12,(x,y,0)); lathe(p,[(.03,.762),(.04,.765),(.043,.86),(.037,.86),(.01,.83)],['4fb3e8','ffd23f','8fca66','e2503f'][int(x*9+19)%4],9,(x*.62,y*1.55 if y<0 else y+.32,0))
    p.done('round_table',COL,0)
def pizza():
    def top(p,a0,a1,R,n):
        seg=lambda r,z:[(V((cos(lerp(a0,a1,j/n))*r,sin(lerp(a0,a1,j/n))*r,z)),{}) for j in range(n+1)]
        for a,b,c in(((R,.0),(R,.03),'d9933f'),((R,.03),(R*.97,.045),'e8ab58'),((R*.97,.045),(R*.90,.045),'d9933f'),((R*.90,.045),(R*.87,.030),'d6402f'),((R*.87,.030),(.004,.032),'ffd46a')): p.col=C(c); p.sheet([seg(*a),seg(*b)])
        r=random.Random(5); t=lerp(a0,a1,.5); f=[(.62,t-.12*(a1-a0) if n<9 else .4,'s'),(.34,t+.05,'s')]
        if n>9: f=[(.66 if i%2 else .36,tau*i/9+.2,'s') for i in range(9)]+[(.52,tau*i/7+.55,'b') for i in range(7)]+[(.75,tau*i/8+.1,'o') for i in range(8)]
        else: f+=[(.76,t+.2*(a1-a0),'b'),(.50,t+.2*(a1-a0),'o')]
        for k,a,q in f:
            c=(cos(a)*R*k,sin(a)*R*k,.034)
            if q=='s': p.ballc(c,(.038,.038,.010),'c9382f',10,4)
            elif q=='b': p.ballc((c[0],c[1],.040),(.034,.018,.008),'4f9a3d',7,3,RZ(math.degrees(a)*3))
            else: ring(p,(c[0],c[1],.040),.014,.007,'4a3a4a',7,4)
    p=Q(); top(p,0,tau,.33,36); p.boxc((0,0,-.012),(.76,.76,.022),'e8d2a8',.006); p.done('pizza',COL,0)
    p=Q(); top(p,-.36,.36,.33,7); p.v=[V((-q.y,-(q.x-.18),q.z)) for q in p.v]; p.done('pizza_slice',COL,0,60)
    p=Q(); p.boxc((0,0,.03),(.80,.80,.06),'f6efe0',.01); p.boxc((0,0,.065),(.80,.80,.01),'e2503f',.004); p.ballc((0,0,.07),(.22,.22,.006),'ffd46a',16,4); [p.ballc((cos(a)*.12,sin(a)*.12,.075),(.04,.04,.005),'c9382f',8,3) for a in(0,2.1,4.2)]; p.done('pizza_box',COL,0)
def balloon():
    p=Q(); lathe(p,[(.02,-.02),(.05,.0),(.03,.03),(.10,.12),(.25,.30),(.33,.50),(.345,.64),(.30,.80),(.19,.92),(.07,.975),(.01,.98)],(1,1,1),16); p.col=(1,1,1); p.done('balloon',COL,0,80)
    p=Q(); p.tubec([(0,0,0),(.03,0,-.35),(-.03,0,-.75),(.02,0,-1.1)],.008,W,4,2); p.done('balloon_string',COL,0)
    p=Q(); p.cylc((0,0,0),.40,.07,'e2503f',18); p.cylc((0,0,.06),.13,.95,'ffd23f',14); p.cylc((0,0,.98),.16,.08,'e2503f',14); [p.boxc((0,-.13,.28+i*.2),(.10,.03,.05),W,.01) for i in range(4)]; p.tubec([(.12,0,.16),(.42,0,.10),(.72,0,.24),(.86,0,.62),(.86,0,.86)],.04,'4a4458',7,3); lathe(p,[(.05,0),(.065,.04),(.03,.10),(.02,.14)],'e2503f',10,(.86,0,.84)); p.done('air_pump',COL,0)
    p=Q(); p.cylc((0,0,-.55),.028,.60,'c9cdd8',8); p.tubec([(-.27,0,.07),(.27,0,.07)],.040,'e2503f',8); [p.ballc((s*.27,0,.07),.052,'ffd23f',8,5) for s in(-1,1)]; p.done('pump_handle',COL,0)
def stopsides():
    p=Q() # car wash
    p.boxc((0,1.4,1.9),(9,3.4,3.8),'8fd0e6',.14); p.boxc((0,1.4,.35),(9.12,3.52,.7),'4f8fc0',.06); p.boxc((0,1.4,3.85),(9.4,3.8,.4),W,.10); p.boxc((0,-.33,1.6),(4.6,.10,3.2),'2f4a6a',.04); [p.boxc((s*2.5,-.45,1.75),(.42,.42,3.5),['e2503f','ffd23f'][s>0],.08) for s in(-1,1)]; p.boxc((0,-.45,3.5),(5.4,.42,.5),'ff8fb0',.10)
    for s in(-1,1): p.cylc((s*1.55,-.55,.2),.50,2.7,['f49ac1','ffd23f'][s>0],14); [ring(p,(s*1.55,-.55,.35+k*.34),.54,.07,[W,'4fb3e8'][k%2],14,5) for k in range(8)]
    for i in range(9): p.boxc((-2.0+i*.5,-.42,2.75),(.36,.05,1.1),['e2503f','ffd23f','8fca66'][i%3],.02)
    for x,z,r in((-3.6,4.6,.55),(-2.7,5.1,.38),(3.3,4.7,.62),(2.4,5.3,.32),(0,5.0,.44),(.9,4.55,.26),(-1.2,4.5,.28)): p.ballc((x,.4,z),r,'e6f8ff',12,8); p.ballc((x-r*.35,.4-r*.86,z+r*.35),r*.16,'ffffff',6,4)
    p.window((-3.6,-.3,2.0),1.0,1.2); p.window((3.6,-.3,2.0),1.0,1.2,glass='ffe39a'); p.pot((-4.2,-.8,0),.25); p.pot((4.2,-.8,0),.25,('ffd23f','ffffff')); p.done('f_wash',COL,.6)
    p=Q() # the balloon tent
    lathe(p,[(3.2,0),(3.1,2.4)],lambda v:C('e2503f' if int((math.atan2(v.y,v.x)+pi)/tau*16+.01)%2 else 'fffaf0'),32,(0,1.2,0)); lathe(p,[(3.65,2.25),(3.6,2.45),(1.9,3.7),(.5,4.7),(.12,5.0),(.01,5.0)],lambda v:C('e2503f' if int((math.atan2(v.y-1.2,v.x)+pi)/tau*16+.01)%2 else 'ffd23f'),32,(0,1.2,0)); [p.ballc((cos(a)*3.55,1.2+sin(a)*3.55,2.25),(.34,.34,.30),W if i%2 else '4fb3e8',7,4) for i,a in enumerate(tau*i/24 for i in range(24))]; p.ballc((0,1.2,5.2),.24,'4fb3e8',9,6)
    p.ballc((0,-1.86,1.1),(1.0,.22,1.35),'5a2f3a',14,7); p.boxc((0,-2.6,.55),(3.0,.7,1.1),'8fca66',.08); p.boxc((0,-2.6,1.14),(3.2,.9,.10),W,.03); p.stitch([(-1.3,-2.97,.6),(1.3,-2.97,.6)],W,.24)
    r=random.Random(6)
    for x0 in(-3.6,3.6):
        for i in range(8): c=(x0+r.uniform(-.9,.9),-1.6+r.uniform(-.5,.5),3.4+r.uniform(-.7,1.1)); p.tubec([(x0,-1.7,.3),(c[0],c[1],c[2]-.4)],.012,W,3); lathe(p,[(.03,-.42),(.20,-.20),(.36,.08),(.36,.26),(.22,.46),(.01,.53)],['e2503f','ffd23f','4fb3e8','8fca66','f49ac1','b57be8'][i%6],10,c)
        p.boxc((x0,-1.7,.18),(.5,.5,.36),'c98a4a',.05)
    p.done('f_fair',COL,.6)
    p=Q() # the viewpoint with a picture frame as big as a house
    p.ballc((0,.6,.0),(4.6,2.6,.12),'e8d2b0',30,4); [p.boxc((s*2.7,0,2.0),(.5,.4,4.0),'ffd23f',.08) for s in(-1,1)]; [p.boxc((0,0,z),(5.9,.44,.5),'ffd23f',.08) for z in(.35,4.0)]; [p.button((s*2.7,-.24,z),.26,'e2503f',RX(90)) for s in(-1,1) for z in(.35,4.0)]; [p.boxc((s*2.38,0,2.15),(.10,.3,3.2),W,.02) for s in(-1,1)]
    p.boxc((0,3.2,1.0),(7.4,.3,.9),'d9cbb8',.05); [p.boxc((-3.4+i*.85,3.2,1.6),(.5,.34,.4),'d9cbb8',.04) for i in range(9)]; p.boxc((-4.0,-1.0,.5),(1.0,1.0,1.0),'d9cbb8',.06); lion(p,(-4.0,-1.0,1.0),1.15); p.cylc((3.9,-1.0,0),.10,1.3,'4f8fc0',9); p.boxc((3.9,-1.0,1.5),(.5,.55,.35),'4f8fc0',.10); [p.cylc((3.9+s*.13,-1.4,1.5),.10,.16,'ffd23f',10) for s in(-1,1)]; [p.pot((x,-.3,.05),.24,('ff8fb0','ffffff'),j) for j,x in enumerate((-1.9,1.9))]; p.done('f_photo',COL,.5)
    p=Q() # a bandstand
    p.cylc((0,1.,0),3.0,.6,'e8d2b0',20); p.cylc((0,1.,.55),2.9,.10,'c98a4a',20)
    for i in range(8): a=tau*(i+.5)/8; x,y=cos(a)*2.6,1+sin(a)*2.6; p.cylc((x,y,.6),.10,2.7,W,8); p.ballc((x,y,3.3),.17,'e2503f',7,5)
    lathe(p,[(3.2,3.25),(3.15,3.42),(1.9,4.1),(.6,4.6),(.3,4.7),(.3,5.0),(.01,5.0)],lambda v:C(['4fb3e8','fffaf0'][int((math.atan2(v.y-1,v.x)+pi)/tau*16+.01)%2]) if v.z<4.65 else C('ffd23f'),32,(0,1,0)); p.boxc((0,-1.0,5.25),(.01,.01,.01),W,.001)
    for x,c in((-1.1,'e2503f'),(0,'ffd23f'),(1.1,'8fca66')): p.ballc((x,.4,1.25),(.30,.24,.45),c,9,6); p.ballc((x,.36,1.9),(.23,.21,.23),'f3c9a5',10,7); p.ballc((x,.42,2.08),(.25,.24,.14),'4a4458',9,5); [p.ballc((x+s*.08,.16,1.93),.025,'22181a',5,4) for s in(-1,1)]
    p.cylc((-1.1,-.15,.9),.34,.45,W,14); ring(p,(-1.1,-.15,1.12),.35,.035,'e2503f',14,4); p.tubec([(0,.15,1.72),(0,-.35,1.72)],.04,'ffc62e',6); lathe(p,[(.04,0),(.09,.16),(.22,.26)],'ffc62e',10,(0,-.32,1.72),rot=RX(90)); p.boxc((1.1,-.0,1.4),(.6,.15,.34),'c98a4a',.05); [p.boxc((x,-1.95+.0,.28),(1.4,.5,.3),'cdbfae',.05) for x in(0,)]; p.bunting((-2.4,-.0,3.1),(2.4,-.0,3.1),11,.35,['e2503f','ffd23f','4fb3e8','8fca66'],.3); p.done('f_band',COL,.5)
def minis():
    p=Q(); p.cylc((0,0,0),.10,2.5,'4a4458',9) # a soft roller brush
    for k in range(9):
        z=.18+k*.27; c=['4fb3e8','ff8fb0','ffd23f'][k%3]; lathe(p,[(.10,-.10),(.50,-.12),(.56,0),(.50,.12),(.10,.10)],c,18,(0,0,z),shape=lambda a,h:1+.10*cos(a*9))
    p.done('wash_brush',COL,0)
    p=Q(); p.boxc((0,0,.05),(.55,.55,.10),'4a4458',.03); p.cylc((0,0,.05),.09,2.2,'e2503f',10); [(p.boxc((-.18,0,.5+i*.5),(.34,.10,.10),'ffd23f',.03),lathe(p,[(.03,0),(.05,.05),(.09,.13),(.01,.13)],'c9cdd8',9,(-.34,0,.5+i*.5),rot=RY(-90))) for i in range(4)]; p.done('wash_spray',COL,0)
    p=Q(); [p.boxc((s*2.7,0,1.7),(.36,.7,3.4),'ff8fb0',.08) for s in(-1,1)]; p.boxc((0,0,3.5),(5.9,.8,.55),'4fb3e8',.12); [p.ballc((-2.3+i*.66,-.42,3.5),(.17,.05,.17),['ffd23f',W][i%2],8,5) for i in range(8)]; [p.boxc((-2.2+i*.55,.05,2.95),(.40,.05,.75),['e2503f','ffd23f','8fca66'][i%3],.02) for i in range(9)]; p.done('wash_arch',COL,0)
    p=Q(); r=random.Random(3)
    for i in range(22): a=pi*(i/21); q=r.uniform(.75,1.08); p.ballc((cos(a)*.125*q,-.10-.035*sin(a),-.085-sin(a)*.125*q+r.uniform(-.02,.02)),r.uniform(.032,.052),'ffffff',7,5)
    [p.ballc((s*.05,-.165,-.045),(.05,.025,.025),'ffffff',7,5) for s in(-1,1)]; p.ballc((.02,.0,.20),(.12,.12,.05),'ffffff',9,5); p.ballc((-.03,-.02,.25),.06,'ffffff',8,5); p.done('foam_beard',COL,0)
    p=Q(); [p.tubec([(0,0,1.0),(cos(a)*.42,sin(a)*.42,0)],.028,'c98a4a',6) for a in(-.5,pi/2,pi+.5)]; p.boxc((0,0,1.16),(.44,.26,.32),'4a4458',.05); p.boxc((0,0,1.35),(.18,.18,.09),'c9cdd8',.03); lathe(p,[(.13,0),(.13,.14),(.10,.15),(.09,.10),(.01,.10)],'c9cdd8',16,(0,.10,1.16),rot=RX(-90)); p.ballc((0,.21,1.16),(.08,.02,.08),'9fd8ee',10,5); p.boxc((-.15,.13,1.27),(.09,.03,.06),'fff0b8',.01); p.ballc((.16,.0,1.34),(.04,.04,.03),'e2503f',7,4); p.done('photo_camera',COL,0)
    p=Q(); lathe(p,[(.01,0),(.34,0),(.36,.03),(.36,.06),(.34,.07),(.34,.40),(.36,.41),(.36,.45),(.33,.46),(.01,.465)],lambda v:C('fffaf0' if v.z>.455 or v.z<.03 else 'ffd23f' if (v.z<.07 or v.z>.40) else 'e2503f'),20); [p.tubec([(cos(tau*i/8)*.35,sin(tau*i/8)*.35,.06),(cos(tau*(i+.5)/8)*.35,sin(tau*(i+.5)/8)*.35,.41)],.010,W,3) for i in range(8)]; [p.tubec([(s*.22,0,.02),(s*.30,0,-.4)],.03,'c98a4a',6) for s in(-1,1)]; p.tubec([(0,.25,.02),(0,.32,-.4)],.03,'c98a4a',6); p.done('drum',COL,0)
    p=Q(); p.cylc((0,0,-.4),.16,.05,'4a4458',12); p.cylc((0,0,-.36),.03,.62,'4a4458',7); p.ballc((0,.20,.36),(.11,.13,.11),'e2503f',12,8); p.tubec([(0,.10,.36),(0,-.05,.36),(0,-.12,.36)],.045,'ffc62e',8,2); lathe(p,[(.05,0),(.08,.10),(.16,.20),(.24,.25),(.22,.25),(.02,.12)],'ffc62e',16,(0,-.08,.36),rot=RX(90)); p.done('toy_horn',COL,0)
    p=Q(); p.cylc((0,0,-.4),.20,.05,'4a4458',12); p.tubec([(.0,.12,-.38),(0,.12,.70),(0,0,.76)],.03,'4a4458',7,2); lathe(p,[(.30,.12),(.29,.15),(.22,.24),(.19,.42),(.13,.54),(.05,.60),(.01,.62)],'8fd0e6',18); lathe(p,[(.31,.10),(.32,.13),(.30,.16)],W,18); p.ballc((0,0,.12),.06,'ffd23f',8,6); p.boxc((0,-.215,.33),(.12,.02,.10),W,.02); p.done('bell',COL,0)
    p=Q(); p.boxc((0,0,.20),(5.4,2.2,.40),'c98a4a',.05); [p.boxc((-2.4+i*.6,-1.11,.2),(.40,.04,.26),['e2503f','ffd23f','4fb3e8','8fca66'][i%4],.02) for i in range(9)]; p.done('band_stage',COL,0)
    p=Q(); lathe(p,[(.01,-.012),(.075,-.012),(.080,0),(.075,.012),(.01,.012)],'e8b46a',14,shape=lambda a,h:1+.05*cos(a*12)); [p.ballc((cos(a)*.04,sin(a)*.04,.012),.006,'a56a34',4,3) for a in(.3,1.6,2.8,4.1,5.4)]; p.done('cracker',COL,0)
    p=Q(); [p.tubec([(x,-.02*sin(x*9),.02*sin(x*6)) for x in(-.9+i*.15 for i in range(13))][k:k+2],.075,['8a8a5a','fff0dc'][k%2],7,1) for k in range(12)]; [p.tubec([(s*.92,y,0),(s*1.08,y*1.2,-.03)],.012,'fff0dc',3) for s in(-1,1) for y in(-.05,0,.05)]; p.done('scarf_kate',COL,0)
    p=Q(); r=random.Random(9); p.ballc((0,0,.02),(3.1,1.35,.16),'7a5238',30,6); cs=['e2503f','ffd23f','ff8fb0','ffffff','b57be8','f2a65a']
    for i in range(46): a=i*2.4; q=math.sqrt((i+.5)/46)*.92; x,y=cos(a)*3.0*q,sin(a)*1.28*q; h=.30+r.random()*.22; p.tubec([(x,y,.1),(x,y,h)],.014,'5a9a45',3); p.flower((x,y-.02,h+.02),.12,cs[i%6],'ffd23f' if i%6!=1 else 'a56a34',5,RX(48))
    for i in range(18): a=i*1.7; q=.3+.65*r.random(); p.ballc((cos(a)*3*q,sin(a)*1.28*q,.18),(.14,.10,.10),'5fa354',6,4)
    p.done('flowerbed',COL,0)
def garage(): # what stars 13 to 18 unlock
    p=Q()
    for i,(x,y,z,c) in enumerate(((0,0,.62,'e2503f'),(-.26,.05,.50,'ffd23f'),(.26,.05,.52,'4fb3e8'),(-.12,-.18,.42,'8fca66'),(.14,-.18,.40,'f49ac1'),(.02,.22,.45,'b57be8'))): lathe(p,[(.02,-.02),(.06,.04),(.14,.16),(.165,.28),(.14,.39),(.06,.45),(.01,.46)],c,11,(x,y,z)); p.tubec([(0,0,0),(x*.6,y*.6,z*.6),(x,y,z)],.007,W,3)
    p.ballc((0,0,.01),(.07,.07,.03),'c98a4a',8,4); p.done('x_balloons',COL,0)
    p=Q() # wings, in the same place as the fins
    for s in(-1,1):
        for i in range(6): t=i/5; a=V((s*.80,-.35+i*.20,.78)); b=V((s*(1.02+.10*sin(pi*t)),-.10+i*.24,1.02-.10*t)); p.ballc(a.lerp(b,.55),(.045,.30-.02*i,.085),['8fca66','5fbf5a','ffd23f','4fb3e8','5fbf5a','e2503f'][i],8,5,RX(-24+i*6))
    p.done('x_wings',COL,0)
    p=Q(); p.cylc((0,0,0),.13,.05,'c9cdd8',12); p.cylc((0,0,.04),.03,.16,'c9cdd8',7); n=20; R=.34; seg=lambda r,y:[(V((cos(tau*j/n)*r,y,.52+sin(tau*j/n)*r)),{}) for j in range(n)]; p.col=C('d9933f'); p.grid([seg(R*.86,-.05),seg(R,-.03),seg(R,.03),seg(R*.86,.05)],closed=True)
    for y in(-1,1): p.ballc((0,y*.030,.52),(R*.88,.018,R*.88),'ffd46a',20,4); [p.ballc((cos(a)*R*k,y*.048,.52+sin(a)*R*k),(.052,.010,.052),'c9382f',8,4) for a,k in((.4,.5),(1.7,.55),(2.9,.5),(4.1,.55),(5.3,.5),(0,0))]; [p.ballc((cos(a)*R*.68,y*.048,.52+sin(a)*R*.68),(.035,.008,.018),'4f9a3d',6,3) for a in(1.0,2.3,3.5,4.8)]
    p.done('x_pizza',COL,0)
    p=Q(); coco_doll(p); p.done('x_coco',COL,0)
def coco_doll(p):
    g='5fbf5a'; p.ballc((0,.02,.18),(.105,.115,.155),g,12,9); p.ballc((0,-.055,.16),(.075,.055,.11),'ffd94a',10,7); p.ballc((0,-.02,.36),(.098,.098,.095),g,12,9); p.ballc((0,-.105,.345),(.045,.055,.045),'4a4458',9,6); p.ballc((0,-.135,.315),(.028,.03,.04),'4a4458',7,5)
    for s in(-1,1): p.ballc((s*.055,-.078,.385),(.036,.022,.038),'ffffff',9,6); p.ballc((s*.057,-.098,.387),.016,'22181a',6,5); p.ballc((s*.10,.035,.19),(.030,.09,.115),'3f9fd8',9,6,RX(-18)); p.ballc((s*.095,.10,.10),(.022,.07,.05),'e2503f',8,5,RX(-30)); p.ballc((s*.045,-.045,.02),(.028,.045,.018),'f5a02a',7,4)
    [p.tubec([(x*.3,.01,.44),(x*.9,.03,.50),(x*1.4,.0+.05,.545)],[.018,.017,.006],c,6,2) for x,c in((-.03,'ffd23f'),(0,'e2503f'),(.03,'ffd23f'))]; [p.tubec([(x*.4,.11,.08),(x,.20,.0),(x*1.4,.27,-.05)],[.028,.030,.012],c,6,2) for x,c in((-.04,'3f9fd8'),(0,'e2503f'),(.04,'3f9fd8'))]
exec(open(ROOT+'/blender/home.py').read().split('def frame(')[1].join(['def frame(','']).split('def bedroom')[0])
for f in(lviv,skyline,playground,room,pizza,balloon,stopsides,minis,garage): f()
if os.environ.get('EXPORT'): export_kit(COL,ROOT+'/blender/export/lviv.glb')
else: print([(o.name[3:],tris(o)) for o in bpy.data.collections[COL].objects])
