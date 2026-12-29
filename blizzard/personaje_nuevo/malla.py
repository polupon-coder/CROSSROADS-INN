import pickle, numpy as np, math
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from prendas import caras, ss
from sim import piel
def nor(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def dgrid(X,cer):  # derivadas por fila y columna
    dv=np.gradient(X,axis=0); du=(np.roll(X,-1,1)-np.roll(X,1,1))/2 if cer else np.gradient(X,axis=1); return du,dv
def normales(X,p,ref=None):
    du,dv=dgrid(X,p["cer"]); n=nor(np.cross(du,dv)); c=X.mean(1,keepdims=True); s=np.sign(np.median(((X-c)*n).sum(-1))); return n*s,s
def mete(P,dentro,fuera,gap,lejos=3.0,clave="Y"):
    a,b=P[dentro],P[fuera]; X=b[clave]; f=caras(b); 
    if b["corte"]: _,c,fi=b["corte"]; m=X.shape[1]; f=np.array([q for q in f if not (q[0]%m==c and q[0]//m>=fi)])
    nn,_=normales(X,b); nn=nn.reshape(-1,3); B=BVHTree.FromPolygons([tuple(v) for v in X.reshape(-1,3)],[tuple(int(k) for k in q) for q in f]); n,m=X.shape[:2]; Y=a[clave]; D=np.zeros(Y.shape); k=0
    for i in range(Y.shape[0]):
        for j in range(Y.shape[1]):
            r=B.find_nearest(Vector(Y[i,j]),lejos)
            if r[0] is None: continue
            q=f[r[2]]; ij=[(x//m,x%m) for x in q]
            if any(x<1 or x>n-2 or (not b["cer"] and (y<1 or y>m-2)) for x,y in ij): continue
            nv=nor(nn[q].mean(0)); s=(Y[i,j]-np.array(r[0]))@nv
            if s>-gap: D[i,j]=np.array(r[0])-nv*gap-Y[i,j]; k+=1
    w=(np.abs(D).sum(-1)>0).astype(float); s=(3.0,3.5) if dentro=='esclavina' else (1.0,1.0); mo=("nearest","wrap" if a["cer"] else "nearest"); wb=gaussian_filter(w,s,mode=mo); Db=np.stack([gaussian_filter(D[...,q],s,mode=mo) for q in range(3)],-1)/np.maximum(wb,1e-3)[...,None]*np.clip(wb*1.6,0,1)[...,None]
    a[clave]=Y+(Db if dentro=='esclavina' else np.where(w[...,None]>0,D,Db)); return k
def saca(P,fuera,dentros,gap,clave="Y",lejos=2.6):   # la prenda de fuera se apoya sobre las de dentro
    a=P[fuera]; Y=a[clave]; D=np.zeros(Y.shape); L=np.full(Y.shape[:2],-1.)
    for d in dentros:
        b=P[d]; X=b[clave]; f=caras(b); nn,_=normales(X,b); nn=nn.reshape(-1,3); B=BVHTree.FromPolygons([tuple(v) for v in X.reshape(-1,3)],[tuple(int(k) for k in q) for q in f]); n,mm=X.shape[:2]
        for i in range(4,Y.shape[0]):
            for j in range(Y.shape[1]):
                r=B.find_nearest(Vector(Y[i,j]),lejos)
                if r[0] is None: continue
                q=f[r[2]]
                if d.startswith("manga") and q[0]//mm<14: continue   # (el arranque de la manga va por dentro de la chaqueta)
                nv=nor(nn[q].mean(0)); s=(Y[i,j]-np.array(r[0]))@nv
                if s<gap and gap-s>L[i,j]: D[i,j]=nv*(gap-s); L[i,j]=gap-s
    from scipy.ndimage import maximum_filter
    mag=np.maximum(L,0); mg=gaussian_filter(maximum_filter(mag,(5,7)),(2.0,3.0),mode="nearest"); dr=nor(np.stack([gaussian_filter(D[...,q],(3,4),mode="nearest") for q in range(3)],-1)); nY,_=normales(Y,a); dr=np.where(np.linalg.norm(dr,axis=-1,keepdims=True)<.5,nY,dr); a[clave]=Y+dr*mg[...,None]; return int((L>0).sum())
def prepara():
    E=pickle.load(open("e0.pkl","rb")); M=E["M"]; P=pickle.load(open("e1.pkl","rb"))
    for a,b,g in (("cuerpoCh","delantero",.3),("cuerpoCh","solapa",.45),("solapa","faja1",.2),("solapa","faja2",.2),("solapa","faja3",.2),("delantero","faja1",.25),("delantero","faja2",.25),("delantero","faja3",.25),("cuerpoCh","faja2",.3),("delantero","mangaI",.3),("vendaManoI","mangaI",.35),("vendaManoD","mangaD",.35),("vendaPieI","pantalonI",.25),("vendaPieD","pantalonD",.25),("pantalonI","faldon",.8),("pantalonD","faldon",.8)): print(a,b,mete(P,a,b,g),end="; ")
    for _ in range(2): print("esclavina apoyada",saca(P,"esclavina",["cuerpoCh","delantero","solapa","mangaI","mangaD"],.42),end="; ")
    print(mete(P,"esclavina","capucha",.4),end="; "); e=P["esclavina"]; k=ss(26,10,np.arange(e["Y"].shape[0]))[:,None,None]; e["Y"]=e["Y"]*(1-k)+gaussian_filter(e["Y"],(1.6,2.6,0),mode="nearest")*k
    for p in P.values(): p["R"]=piel(p["Y"].astype(float),p["W"],M,True)
    pickle.dump(P,open("e2.pkl","wb")); print()
if __name__=="__main__": prepara()
