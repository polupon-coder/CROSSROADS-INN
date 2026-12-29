import bpy, numpy as np, math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.ndimage import gaussian_filter, gaussian_filter1d
D=np.load("/tmp/claude-0/s/850596906556/scratchpad/bl/orig.npz"); V,F,C=D["V"],D["F"],D["col"]
bvh=BVHTree.FromPolygons([tuple(v) for v in V],[tuple(f) for f in F],epsilon=0)
amaV=(C[:,0]>C[:,2]*1.6)&(C[:,0]>.12)
def rayo(o,d,R):
    h=bvh.ray_cast(Vector(o),Vector(d),R); return (None,None,None) if h[0] is None else (np.array(h[0]),h[3],h[2])
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def pol(cx,cy,z,th,r): return np.stack([cx+np.sin(th)*r,cy-np.cos(th)*r,z],-1)
def rellena(r,mal,cerrado=True):
    n=len(r); i=np.arange(n); ok=~mal
    if ok.sum()<3: return r
    if cerrado: return np.interp(i,np.concatenate([i[ok]-n,i[ok],i[ok]+n]),np.tile(r[ok],3))
    return np.interp(i,i[ok],r[ok])
def anillo(cx,cy,z,ths,R):   # radio exterior desde fuera
    out=np.zeros(len(ths))
    for k,t in enumerate(ths):
        dx,dy=math.sin(t),-math.cos(t); p,dd,_=rayo((cx+dx*R,cy+dy*R,z),(-dx,-dy,0),R); out[k]=-1 if p is None else R-dd
    return out
P={}
def pon(n,X,rest=None,pin=None,cer=False,esp=.35,tela="negra",corte=None,col=None):
    P[n]=dict(X=X,rest=X.copy() if rest is None else rest,pin=np.zeros(X.shape[:2]) if pin is None else pin,cer=cer,esp=esp,tela=tela,corte=corte)
# ── Faldón: de la faja al bajo; abierto por delante (solapado arriba) y por detrás ──
def faldon():
    nz,nt=74,190; zs=np.linspace(8.5,-25.2,nz); T=np.linspace(0,2*np.pi,121)[:-1]; R=np.zeros((nz,120)); cy=np.interp(zs,[-25,8.5],[-52.6,-54.6])
    for i,z in enumerate(zs):
        r=anillo(0,cy[i],min(z,4.2),T,40); m=np.median(r); mal=(r<.0); 
        for g in (0,180):
            q=np.abs((np.degrees(T)-g+180)%360-180)<34
            ref=np.median(r[(np.abs((np.degrees(T)-g+180)%360-180)>16)&(np.abs((np.degrees(T)-g+180)%360-180)<40)]); mal|=q&(r<ref*.93)
        R[i]=rellena(r,mal)
    R=gaussian_filter(R,(1.6,1.2),mode=("nearest","wrap"))
    X=np.zeros((nz,nt,3)); RS=X.copy(); u=np.linspace(0,1,nt)
    ab=np.radians(1+13*ss(-4,-25,zs)*1.0); 
    for i,z in enumerate(zs):
        a0=-np.radians(11)*(1-ss(4,-7,z))+ab[i]*ss(0,-8,z); a1=2*np.pi-ab[i]*ss(0,-8,z)+np.radians(5)*(1-ss(4,-7,z)); th=a0+(a1-a0)*u
        r=np.interp(th%(2*np.pi),np.append(T,2*np.pi),np.append(R[i],R[i][0])); r=r+.25-.75*(ss(.93,1,u))*(1-ss(-3,-12,z))-.5*ss(5,8.5,z)
        X[i]=pol(0,cy[i],np.full(nt,z),th,r); f=1.05+.09*ss(5,-20,z); RS[i]=X[i]*[f,f,1.0]+[0,cy[i]*(1-f),0]
    pin=np.zeros((nz,nt)); pin[zs>5.2]=1
    pon("faldon",X,RS,pin,esp=.42,corte=("detras",nt//2,int(np.argmin(np.abs(zs+7)))))
# ── Bombachos ──
def pantalon(s):
    nz,nt=78,110; zs=np.linspace(-6,-41.6,nz); T=np.linspace(0,2*np.pi,nt,endpoint=False); R=np.zeros((nz,nt)); cxs=[];cys=[]
    for i,z in enumerate(zs):
        cx=7.3+max(0,-25-z)*.085; cy=np.interp(z,[-42,-40,-36,-25],[-50.1,-50.5,-52.2,-52.6]); cxs.append(cx); cys.append(cy)
        if z<-26.5: 
            r=np.array([ (lambda q:-1 if q<=0 else q)(anillo(s*cx,cy,z,[t],min(13,(cx-.15)/max(1e-3,-s*math.sin(t))) if -s*math.sin(t)>.35 else 13)[0]) for t in T]); r[r>11]=-1; r=rellena(r,r<0)
        else: r=np.full(nt,np.nan)
        R[i]=r
    k=int(np.argmax(zs<-26.5)); base=gaussian_filter1d(np.minimum(R[k+2],7.0),6,mode="wrap")
    for i in range(k+1): R[i]=base*np.interp(zs[i],[-27.5,-24.5,-19,-6],[1,.84,.62,.5])
    R=gaussian_filter(R,(1.5,3),mode=("nearest","wrap")); X=np.zeros((nz,nt,3)); RS=X.copy(); L=0
    for i,z in enumerate(zs):
        r=R[i]; q=ss(-39.2,-41.0,z); r=r*(1-q)+2.7*q; X[i]=pol(s*cxs[i],cys[i],np.full(nt,z),T,r); f=1.20-.12*ss(-38,-41,z); zz=-6+(z+6)*1.12; RS[i]=np.stack([s*cxs[i]+(X[i][:,0]-s*cxs[i])*f,cys[i]+(X[i][:,1]-cys[i])*f,np.full(nt,zz)],-1)
    pin=np.zeros((nz,nt)); pin[zs>-8]=1; pin[zs<-40.9]=1
    pon("pantalon"+("I" if s>0 else "D"),X,RS,pin,cer=True,esp=.4,tela="pantalon")
# ── Mangas ──
def manga(s):
    nx,nt=84,84; xs=np.linspace(6.6,34.6,nx); T=np.linspace(0,2*np.pi,nt,endpoint=False); R=np.zeros((nx,nt)); cz=21.0-(xs-9)*.13; cy=-50.7
    for i,x in enumerate(xs):
        xx=min(max(x,10.6),33.4)
        for k,t in enumerate(T):
            dy,dz=-math.sin(t),math.cos(t); p,dd,_=rayo((s*xx,cy+dy*13,cz[i]+dz*13),(0,-dy,-dz),13); R[i,k]=-1 if p is None else 13-dd
        m=R[i]; R[i]=rellena(m,(m<1.0)|(m>8))
    R=gaussian_filter(R,(1.6,1.6),mode=("nearest","wrap")); X=np.zeros((nx,nt,3)); RS=X.copy()
    for i,x in enumerate(xs):
        r=R[i]*(1-.20*ss(10.4,7.2,x))*1.02; X[i]=np.stack([np.full(nt,s*x)+s*.9*ss(28,34.6,x)*-np.cos(T)*0,cy-np.sin(T)*r,cz[i]+np.cos(T)*r],-1); f=1.06; RS[i]=np.stack([s*(6.6+(X[i][:,0]*s-6.6)*1.05),cy+(X[i][:,1]-cy)*f,cz[i]+(X[i][:,2]-cz[i])*f],-1)
    pin=np.zeros((nx,nt)); pin[xs<9.0]=1; pon("manga"+("I" if s>0 else "D"),X,RS,pin,cer=True,esp=.42)
# ── Chaqueta: cuerpo y delantero cruzado ──
OT=np.array([0,-51.6,19.5])
TS=np.linspace(0,1,70)
def torso_r():
    T=np.linspace(0,2*np.pi,145)[:-1]; R=np.zeros((70,144)); O=np.zeros((70,3)); E=np.zeros(70)
    for i,t in enumerate(TS):
        if t<.62: z=8+(OT[2]-8)*t/.62; O[i]=[0,np.interp(z,[8,15],[-54.6,-51.6]),z]; e=0
        else: O[i]=OT; e=math.radians(66)*((t-.62)/.38)
        E[i]=e
        for k,a in enumerate(T):
            d=(math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)); p,dd,_=rayo(O[i],d,30); r=dd if p is not None else 30
            lim=9.7/max(1e-3,abs(d[0])); r=min(r,lim); 
            if d[2]>0: r=min(r,7.0/max(1e-3,d[2]),7.6/max(1e-3,math.cos(e)) if d[2]>.75 else 99)
            if O[i][2]<11.6 and False: pass
            R[i,k]=r
    R=gaussian_filter(R,(1.4,1.6),mode=("nearest","wrap")); return T,R,O,E
def tp(i,th,off,TT):
    T,R,O,E=TT; r=np.interp(th%(2*np.pi),np.append(T,2*np.pi),np.append(R[i],R[i][0]))+off
    return O[i]+np.stack([np.sin(th)*np.cos(E[i])*r,-np.cos(th)*np.cos(E[i])*r,np.sin(E[i])*r],-1)
def linea(z): return np.interp(z,[8,11,23.5,27],[-7.4,-5.9,3.0,4.6])   # borde del cruce (x según altura)
def chaqueta():
    TT=torso_r(); n=70; nt=150; th=np.linspace(0,2*np.pi,nt,endpoint=False); X=np.stack([tp(i,th,-.15,TT) for i in range(n)]); RS=X.copy(); f=1.05; RS[...,0]*=f; RS[...,1]=-52+(RS[...,1]+52)*f
    pin=np.zeros((n,nt)); pin[TS<.1]=1; pin[TS>.93]=1; pon("cuerpoCh",X,RS,pin,cer=True,esp=.35)
    # delantero de encima: del borde en diagonal a la espalda
    fi=np.linspace(-np.pi/2,np.pi/2,400); nu=86; Y=np.zeros((n,nu,3)); 
    ths=[]
    for i in range(n):
        q=tp(i,fi,.4,TT); g=q[:,0]-linea(q[:,2]); k=np.where((g[:-1]<0)&(g[1:]>=0))[0]; ths.append(fi[k[0]] if len(k) else (ths[-1] if ths else -.8))
    ths=gaussian_filter1d(np.array(ths),2.0); 
    for i in range(n): u=np.linspace(0,1,nu); Y[i]=tp(i,ths[i]+(np.radians(118)-ths[i])*u,.42-.5*ss(.8,1,u),TT)
    RS=Y.copy(); RS[...,0]*=1.04; RS[...,1]=-52+(RS[...,1]+52)*1.04
    pin=np.zeros((n,nu)); pin[TS<.1]=1; pin[TS>.93]=1; pin[:,-3:]=1; K=int(np.argmax(TS>.80)); ths=ths; pin=pin[:K]; pin[-3:]=1; pon("delantero",Y[:K],RS[:K],pin,esp=.42)
    # solapa: banda doblada a lo largo del borde
    nb=9; Z=np.zeros((n,nb,3))
    for i in range(n): w=np.linspace(0,1,nb); Z[i]=tp(i,ths[i]-.02+w*(2.3/9),.42+.42+.22*np.sin(np.pi*w)**.5,TT)
    pon("solapa",Z[:K],None,np.ones((K,nb)),esp=.4)
# ── Faja: vendas cruzadas ──
def faja():
    T=np.linspace(0,2*np.pi,181)[:-1]; zz=np.linspace(3.6,12.6,24); R=np.stack([anillo(0,-54.6,min(max(z,5.4),11.4),T,30) for z in zz]); 
    R=np.where((R>13)|(R<2),np.nan,R); R=np.stack([rellena(np.nan_to_num(r,nan=-1),np.isnan(r)) for r in R]); R=gaussian_filter(R,(3,3),mode=("nearest","wrap"))
    rng=np.random.default_rng(4)
    tiras=[(6.2,0,0,3.9,.35),(10.4,0,0,3.9,.35),(8.3,.5,2.1,3.6,.62),(8.0,1.35,.6,2.7,.92),(8.7,1.5,3.5,2.6,1.2)]
    for k,(z0,am,fa,w,off) in enumerate(tiras):
        nt,nw=220,26; th=np.linspace(0,2*np.pi,nt,endpoint=False); v=np.linspace(-.5,.5,nw); X=np.zeros((nw,nt,3))
        ru=gaussian_filter(rng.normal(size=(nw,nt)),(1.2,13),mode=("nearest","wrap")); ru/=ru.std(); ru2=gaussian_filter(rng.normal(size=(nw,nt)),(.8,6),mode=("nearest","wrap")); ru2/=ru2.std()
        an=1+.16*np.sin(th*2+k)+.08*np.sin(th*5+k*2)
        for j in range(nw):
            z=z0+am*np.sin(th+fa)+v[j]*w*an; r=np.array([np.interp(zc,zz,R[:,int(q)%180]) for zc,q in zip(z,np.arange(nt)/nt*180)]); r=gaussian_filter1d(r,2,mode="wrap")
            borde=1-ss(.34,.5,abs(v[j])); X[j]=pol(0,-54.6,z,th,r+off*(1-.6*ss(.2,-.5,np.cos(th)))+.17*ru[j]*borde+.07*ru2[j]*borde-.18*(1-borde))
        pon(f"faja{k}",X[::-1],None,np.ones((nw,nt)),cer=True,esp=.3,tela="faja")
# ── Capucha y esclavina ──
def capucha():
    HC=(0,-52.0); nz,nt=96,150; zs=np.concatenate([np.linspace(26.2,40,66),40+3.95*np.sin(np.linspace(0,1,31)[1:]*np.pi/2)]); nz=len(zs)
    T=np.radians(np.arange(0,360,2)); R=np.zeros((nz,180)); ed=np.zeros((nz,2)); 
    for i,z in enumerate(zs):
        cy=np.interp(z,[26,38,44],[-52,-51.6,TIP[1]]); r=np.zeros(180); am=np.zeros(180,bool)
        for k,t in enumerate(T):
            dx,dy=math.sin(t),-math.cos(t); p,dd,f=rayo((dx*14,cy+dy*14,z),(-dx,-dy,0),14); 
            if p is not None: r[k]=14-dd; am[k]=amaV[F[f]].mean()>.4
        g=np.degrees(T); lim=lambda m: (np.argmax(m) if m.any() else 0)
        ed[i]=[lim(am[:60])*2, lim(am[::-1][:60])*2+2]; mal=(r<=0)|~am; R[i]=rellena(r,mal) if (~mal).sum()>20 else r
    return zs,T,R,ed
q=V[amaV]; TIP=q[np.argmax(q[:,2])]
def haz_capucha():
    zs,T,R,ed=capucha(); nz=len(zs); nt=150
    e=np.maximum(gaussian_filter1d(ed.mean(1),1.6)*1.10,0); e[zs>41.0]*=0; zp=32.5; ep=np.interp(zp,zs,e); e=np.where(zs<zp,2+(ep-2)*np.clip((zs-26.8)/(zp-26.8),0,1)**.8,e); e=gaussian_filter1d(e,1.5); 
    R=gaussian_filter(R,(1.6,1.6),mode=("nearest","wrap")); X=np.zeros((nz,nt,3)); u=np.linspace(0,1,nt)
    for i,z in enumerate(zs):
        cy=np.interp(z,[26,38,44],[-52,-51.6,TIP[1]]); a=np.radians(e[i]); th=a+(2*np.pi-2*a)*u; r=np.interp(th%(2*np.pi),np.append(T,2*np.pi),np.append(R[i],R[i][0])); r=r-.65*ss(28.6,26.6,z); X[i]=pol(0,cy,np.full(nt,z),th,r)
    X[-1]=X[-1].mean(0)+(X[-1]-X[-1].mean(0))*.5
    np.save("borde_cap.npy",np.stack([zs,e])); RS=X.copy(); RS[...,0]*=1.04; RS[...,1]=-52+(RS[...,1]+52)*1.04; RS[...,2]=26.2+(RS[...,2]-26.2)*1.03
    pin=np.zeros((nz,nt)); pin[zs<27]=.9; pon("capucha",X[::-1],RS[::-1],pin[::-1],esp=.75,tela="amarilla")
    # esclavina
    n=46; nt=190; th=np.radians(4)+(2*np.pi-np.radians(8))*np.linspace(0,1,nt); g=np.degrees(th); g2=np.minimum(g,360-g)
    zb=np.interp(g2,[0,4,12,21,40,60,90,120,150,180],[25.6,25.0,23.2,21.4,22.3,23.5,24.7,25.0,24.0,23.4]); Y=np.zeros((n,nt,3)); rr=np.zeros((n,nt)); Z=np.zeros((n,nt))
    for k in range(nt):
        for i in range(n):
            t=i/(n-1); z0=27.4+2.6*ss(14,48,g2[k]); z=z0+(zb[k]-z0)*t; Z[i,k]=z; dx,dy=math.sin(th[k]),-math.cos(th[k]); p,dd,_=rayo((dx*13,-52+dy*13,max(z,zb[k]+.35)),(-dx,-dy,0),13); rr[i,k]=np.nan if p is None else 13-dd
    rr=np.where((rr>8.9)|(rr<2),np.nan,rr); rr=np.stack([rellena(np.nan_to_num(r,nan=-1),np.isnan(r),False) for r in rr]); rr=gaussian_filter(rr,(1.5,2.0),mode="nearest")
    t=np.linspace(0,1,n)[:,None]; rr=rr*(1-.10*(1-t)**2)+.25+.3*t**2
    for i in range(n): Y[i]=pol(0,-52,Z[i],th,rr[i])
    RS=Y.copy(); RS[...,0]*=1.07; RS[...,1]=-52+(RS[...,1]+52)*1.07
    pin=np.zeros((n,nt)); pin[:9]=1; pon("esclavina",Y,RS,pin,esp=.6,tela="amarilla")
def espiral(n,centro,eje,u,v,r,L,vueltas,ancho,s0=0,semilla=1):
    nt=int(64*vueltas); nw=13; rng=np.random.default_rng(semilla); X=np.zeros((nw,nt,3)); a=np.linspace(0,vueltas*2*np.pi,nt); w=np.linspace(-.5,.5,nw)
    ru=gaussian_filter(rng.normal(size=(nw,nt)),(1.0,7)); ru/=ru.std(); on=gaussian_filter1d(rng.normal(size=nt),18); on/=on.std()
    for j in range(nw):
        h=(a/(vueltas*2*np.pi))*(L-ancho)+ancho/2+w[j]*ancho+.16*on+.10*np.sin(a*1.0+semilla); fin=ss(0,1.2,a)*ss(vueltas*2*np.pi,vueltas*2*np.pi-1.2,a); rr=r(np.clip(h,0,L),a)-.12+.36*fin-.30*w[j]+.05*ru[j]*(1-abs(2*w[j])**4)-.05*abs(2*w[j])**6
        X[j]=centro(np.clip(h,0,L))+np.cos(a)[:,None]*u*rr[:,None]+np.sin(a)[:,None]*v*rr[:,None]
    pon(n,X[::-1] if s0 else X,None,np.ones((nw,nt)),esp=.2,tela="venda")
def vendas(s):
    nm="I" if s>0 else "D"; e=np.eye(3)
    ct=lambda h:np.stack([s*(29.5+h),np.interp(h,[0,8],[-50.4,-51.6]),np.interp(h,[0,8],[18.6,19.0])],-1)
    espiral("vendaMano"+nm,ct,None,e[2],e[1]*s,lambda h,a:np.interp(h,[0,4,7,9.0],[1.95,1.65,1.5,1.62])*(1+.10*np.cos(2*a)*np.interp(h,[5,9],[0,-1])),9.0,5.6,2.25,0,3+s)
    cp=lambda h:np.stack([s*np.interp(h,[0,8],[8.75,9.2]),np.interp(h,[0,8],[-50.1,-50.0]),-39.2-h],-1)
    espiral("vendaPie"+nm,cp,None,e[0]*s,e[1],lambda h,a:np.interp(h,[0,3,5,8],[2.45,2.15,2.0,2.1]),8.0,5.4,2.1,0,8+s)
def todas():
    vendas(1); vendas(-1)
    faldon(); pantalon(1); pantalon(-1); manga(1); manga(-1); chaqueta(); faja(); haz_capucha(); return P
def caras(p,nombre=None):
    n,m=p["X"].shape[:2]; M=m if p["cer"] else m-1; f=[]
    i,j=np.meshgrid(np.arange(n-1),np.arange(M),indexing="ij"); j2=(j+1)%m; f=np.stack([i*m+j,(i+1)*m+j,(i+1)*m+j2,i*m+j2],-1).reshape(-1,4); return f
if __name__=="__main__":
    import pickle; todas(); pickle.dump(P,open("prendas.pkl","wb")); print({k:v["X"].shape for k,v in P.items()})
