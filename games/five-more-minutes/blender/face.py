"""Cartoon face made of patches that lie on the head surface. One parameter set per expression, so all keys share topology."""
BASE=dict(lid=.0,low=.0,tilt=0.,look=(0,0),pup=1.,brow=0.,bang=0.,arch=1.,mw=1.,smile=.5,op=.0,oup=0.,mx=0.,skew=0.,tongue=0.,teeth=0.,lash=1.,eye=1.)
def face_mesh(surf,G,P,A):
    """surf(x,z,lift)->V on head. G: geometry sizes. P: expression. A: atlas swatches."""
    m=Mesh(); H={'head':1.}; p={**BASE,**P}; W=lambda x,z,l:(surf(x,z,l),H)
    for s in(-1,1):
        ex,ez,ew,eh=s*G['ex'],G['ez'],G['ew'],G['eh']*p['eye']
        sk=-.016*max(smooth(p['lid'],.7,1.),smooth(p['low'],.6,.95))
        def disc(cx,cz,rx,rz,l0,bul,uv,rings=4,seg=20):
            rows=[[W(cx+cos(tau*j/seg)*rx*max(k/rings,.02),cz+sin(tau*j/seg)*rz*max(k/rings,.02),l0+bul*(1-(k/rings)**2)) for j in range(seg)] for k in range(rings,-1,-1)]
            ids=[[m.vert(*q) for q in r] for r in rows]; u0,v0,u1,v1=uv
            for i in range(rings):
                for j in range(seg):
                    k=(j+1)%seg; f=lambda a,b:((u0+u1)/2+cos(tau*a/seg)*(u1-u0)/2*(1-b/rings),(v0+v1)/2+sin(tau*a/seg)*(v1-v0)/2*(1-b/rings))
                    m.face([ids[i][j],ids[i][k],ids[i+1][k],ids[i+1][j]],[f(j,i),f(j+1,i),f(j+1,i+1),f(j,i+1)])
        disc(ex,ez,ew,eh,.002+sk*.4,G['bul']+sk*.5,A['white'])
        ix=ex-s*ew*.12+p['look'][0]*ew*.3; iz=ez+p['look'][1]*eh*.3; ir=ew*.78*p['pup']; jr=min(eh*.78*p['pup'],eh*.95)
        disc(ix,iz,ir,jr,G['bul']+.0035+sk,.002,A['iris'],3)
        disc(ix+ew*.24,iz+eh*.3,ew*.24*p['pup']**.5,eh*.2*p['pup']**.5,G['bul']+.008+sk,.001,A['shine'],1,10)
        N=14
        # upper lid, lower lid and lash line all follow the same curves
        top=lambda u:sqrt_(1-u*u)*eh*1.06
        def lidz(u): return lerp(top(u),-eh*(1.0-.62*u*u)*1.0*sqrt_(1-u*u*.999)-0,p['lid'])+p['tilt']*s*u*eh*.35*min(1,p['lid']*4)*-1
        def lowz(u): return lerp(-top(u),eh*.62*(1-u*u)-eh*.12,p['low'])
        def up(u): return max(min(lidz(u),top(u)),lowz(u) if p['low']>0 else -top(u))
        for hi,lo,uvk in((top,up,'lid'),(lowz,lambda u:-top(u),'lid')):
            rows=[]
            for i in range(5):
                t=i/4; row=[]
                for j in range(N+1):
                    u=-1+2*j/N; a,b=hi(u),lo(u); z=lerp(a,b,t); q=1-clamp((u*u+(z/(eh*1.06))**2)); row.append(W(ex+u*ew*1.06,ez+z,.0045+(G['bul']+.0065)*q))
                rows.append(row)
            m.grid(rows,A[uvk])
        lt=G['lash']*p['lash']; rows=[[],[],[]]
        for j in range(N+1):
            u=-1.04+2.08*j/N; uc=clamp(u,-1,1); z=up(uc); th=lt*(.45+.55*cos(uc*1.3)); q=1-clamp(uc*uc+(z/(eh*1.06))**2); l=.0075+(G['bul']+.0065)*q; out=.6*lt*max(0,s*u-.6)
            for r,k in enumerate((-.5,.0,.5)): rows[r].append(W(ex+u*ew*1.05+s*out,ez+z+k*th+out,l+(.0025 if k==0 else 0)))
        m.grid(rows,A['dark'])
        bz=ez+G['bz']+p['brow']*G['bh']; rows=[[],[],[]]
        for j in range(11):
            u=-1+j/5; x=ex*1.04+u*G['bw']; z=bz+p['arch']*G['ba']*(1-u*u)+p['bang']*G['bh']*(-s*u)*-1; th=G['bt']*(.55+.45*cos((u*s+.25)*1.25))
            for r,k in enumerate((-1,0,1)): rows[r].append(W(x,z+k*th*.5,.006+(.006 if k==0 else 0)))
        m.grid(rows,A['brow'])
    mz,mw=G['mz'],G['mw']*p['mw']; N=20; k=G['mw']
    def mid(u): return mz+p['smile']*k*.55*(u*u-.35)+p['skew']*u*k*.3
    def hiL(u): return mid(u)+max(p['oup']*k*sqrt_(1-u*u),G['line']*(1-.75*u*u))
    def loL(u): return mid(u)-max(p['op']*k*sqrt_(1-u*u),G['line']*(1-.75*u*u))
    def patch(hi,lo,wd,lift,uv,R=4):
        rows=[]
        for i in range(R+1): rows.append([W(p['mx']*k+(-1+2*j/N)*mw*wd,lerp(hi(-1+2*j/N),lo(-1+2*j/N),i/R),lift) for j in range(N+1)])
        m.grid(rows,uv)
    ol=G['line']*1.1
    patch(lambda u:hiL(u)+ol*(1-u**4),lambda u:loL(u)-ol*(1-u**4),1.05,.0035,A['lip'])
    patch(hiL,loL,1.,.0055,A['mouth'])
    gap=lambda u:hiL(u)-loL(u)
    patch(lambda u:hiL(u),lambda u:hiL(u)-gap(u)*.34*p['teeth'],.94,.0072,A['white'],1)
    patch(lambda u:loL(u)+gap(u)*.55*p['tongue']*sqrt_(1-min(1,(u*1.25)**2)),lambda u:loL(u)-(.55*k*max(0,p['tongue']-1)*sqrt_(1-min(1,(u*2)**2))),.8,.0072,A['tongue'],3)
    if 'nose' in G:
        nx,nz,nr=G['nose']; m.ball(surf(nx,nz,.0),(nr,nr*.8,nr*.8),10,6,H,A['skin'])
    return m
def sqrt_(x): return math.sqrt(max(0,x))
