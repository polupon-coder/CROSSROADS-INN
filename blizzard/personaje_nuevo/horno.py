# De las prendas finas a la malla del juego: rejilla reducida + mapas (normal, color, rugosidad) en un atlas.
import pickle, numpy as np, sys
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
from malla import *
TAM=2048
# prenda: (filas, columnas, dobladillos, recorte de filas visibles (ini,fin), densidad)
CF={"faldon":(20,64,["abajo","izq","der","corte"],(.1,1),1),"pantalonI":(24,36,[],(.34,1),1),"pantalonD":(24,36,[],(.34,1),1),"botaI":(24,20,[],(0,1),1.1),"botaD":(24,20,[],(0,1),1.1),"mangaI":(20,26,["abajo"],(.03,1),1),"mangaD":(20,26,["abajo"],(.03,1),1),
"cuerpoCh":(16,36,[],(.03,.86),.85),"delantero":(15,20,[],(.03,1),1),"solapa":(16,4,["izq","der"],(.03,1),1),"faja0":(6,44,[],(0,1),.9),"faja1":(6,44,[],(0,1),.9),"faja2":(6,44,[],(0,1),1),"faja3":(6,44,[],(0,1),1),
"capucha":(30,42,["izq","der"],(0,1),1.25),"esclavina":(10,48,["abajo","izq","der"],(.12,1),1.25),"vendaManoI":(4,72,[],(0,1),1),"vendaManoD":(4,72,[],(0,1),1),"vendaPieI":(4,70,[],(0,1),1),"vendaPieD":(4,70,[],(0,1),1)}
PIEL={"guanteI":2300,"guanteD":2300,"hueco":300}
def cum(X,ax): d=np.linalg.norm(np.diff(X,axis=ax),axis=-1).mean(1-ax); return np.concatenate([[0],np.cumsum(d)])
def ruido(sh,s,rng,mo="reflect"): r=gaussian_filter(rng.normal(size=sh),s,mode=mo); return r/r.std()
def linea_(d,c,w): return np.exp(-((d-c)/w)**2)
def alturas(n,p,U,Vv,Lu,Lv,px,rng):   # U,Vv en unidades; altura en unidades
    sh=U.shape; mo=("reflect","wrap") if p["cer"] else "reflect"; k=px; h=.010*ruido(sh,(.10*k,.10*k),rng,mo)+.013*ruido(sh,(.9*k,.22*k),rng,mo)*np.clip(ruido(sh,(3*k,3*k),rng,mo)*.5+.5,0,1.4); ros=np.zeros(sh); cos=np.zeros(sh)
    def costura(d,al,sep=1.35,doble=False):   # d: distancia al borde; al: a lo largo
        nonlocal h,ros,cos
        fr=.030*np.sin(al*3.1+1.7*np.sin(al*.83))*np.exp(-((d-sep)/.75)**2)+.018*np.sin(al*6.3+2*np.sin(al*1.3))*np.exp(-((d-sep)/.5)**2)
        h+=.06*(1-ss(sep-.05,sep+.10,d))+fr-.035*linea_(d,sep,.07); pt=(np.mod(al,.42)<.27)*linea_(d,sep,.045); h+=.03*pt; cos=np.maximum(cos,pt); ros=np.maximum(ros,np.exp(-(d/.28)**2))
    def union(d,al):   # costura entre dos paños (distancia con signo)
        nonlocal h,ros
        h+=-.10*linea_(d,0,.055)+.05*linea_(d,.24,.16)+.03*linea_(d,-.24,.16)+.03*np.sin(al*2.7+np.sin(al*.7)*2)*np.exp(-(d/.9)**2); ros=np.maximum(ros,.45*linea_(d,.2,.12))
    if n=="faldon":
        costura(Lv-Vv,U,1.5); costura(U,Vv,1.2); costura(Lu-U,Vv,1.2)
        for q in (.27,.73): union(U-Lu*q,Vv)
        d=np.abs(U-Lu*.5); fi=Vv>Lv*.42; union(np.where(fi,9,U-Lu*.5),Vv); costura(np.where(fi,d,9),Vv,1.0)
    elif n.startswith("manga"): costura(Lv-Vv,U,1.7); union(U-Lu*.5,Vv)
    elif n.startswith("pantalon"): union(U-Lu*(.25 if n[-1]=="I" else .75),Vv); h+=.05*np.sin(U*4.2+1.5*np.sin(U*1.1))*ss(Lv-4.5,Lv-.3,Vv)
    elif n.startswith("bota"):   # costura de la puntera, del empeine y vira pespunteada
        q=Vv/Lv; union(np.where(np.abs(U-Lu*.5)>Lu*.17,9,(q-.80)*Lv),U); c_=np.abs(U/Lu-.5); costura(np.where(q>.42,np.abs(c_-.36)*Lu+.0,9),Vv,.30); h+=.014*ruido(sh,(.16*k,.16*k),rng,mo)
    elif n=="cuerpoCh": union(U-Lu*.5,Vv)
    elif n=="solapa": costura(U,Vv,.32); costura(Lu-U,Vv,.32)
    elif n=="capucha":
        costura(U,Vv,1.5); costura(Lu-U,Vv,1.5); union(U-Lu*.5,Vv)
    elif n=="esclavina": costura(Lv-Vv,U,1.3); costura(U,Vv,1.1); costura(Lu-U,Vv,1.1)
    elif n.startswith("faja") or n.startswith("venda"):
        ed=np.minimum(Vv,Lv-Vv); ros=np.exp(-(ed/.16)**2); h+=.012*ruido(sh,(.10*k,1.6*k),rng,mo)+.03*np.exp(-(ed/.10)**2)*ruido(sh,(.05*k,.05*k),rng,mo)
    return h,ros,cos
def reduce(n,p):
    R=p["R"]; f0,f1=CF[n][3]; N,Mm=R.shape[:2]; a,b=int(round(f0*(N-1))),int(round(f1*(N-1))); nf,nc=CF[n][0],CF[n][1]
    fi=np.unique(np.round(np.linspace(a,b,nf+1)).astype(int)); 
    if p["cer"]: ci=np.unique(np.round(np.linspace(0,Mm,nc+1)).astype(int))
    else: ci=np.unique(np.round(np.linspace(0,Mm-1,nc+1)).astype(int))
    if p["corte"]: c=p["corte"][1]; ci=np.unique(np.concatenate([ci,[c,c+1]])); ci=ci[(ci<=c-1)|(ci>=c)]; fi=np.unique(np.concatenate([fi,[p["corte"][2]]]))
    if n=="capucha": fi=np.unique(np.concatenate([fi[fi>24],[0,1,2,4,7,11,15,19,23]]))
    if n=="esclavina": ci=np.unique(np.concatenate([ci,np.arange(0,27,2),Mm-1-np.arange(0,27,2)]))
    return fi,ci
def atlas():
    P=pickle.load(open("e2.pkl","rb")); info={}
    for n in CF:
        p=P[n]; fi,ci=reduce(n,p); X=p["R"]; Xc=np.concatenate([X,X[:,:1]],1) if p["cer"] else X; cu,cv=cum(Xc,1),cum(Xc,0); info[n]=dict(fi=fi,ci=ci,cu=cu,cv=cv-cv[fi[0]],Lu=cu[-1],Lv=cv[fi[-1]]-cv[fi[0]],de=CF[n][4])
    # empaquetado por estantes
    otros=[("guanteI",15,11),("guanteD",15,11),("hueco",2,2)]
    def prueba(e):
        rs=[(n,i["Lu"]*e*i["de"],i["Lv"]*e*i["de"]) for n,i in info.items()]+[(n,w*e,h*e) for n,w,h in otros]
        rs=[(n,int(np.ceil(w)),int(np.ceil(h)),False) if w>=h else (n,int(np.ceil(h)),int(np.ceil(w)),True) for n,w,h in rs]; rs.sort(key=lambda r:-r[2]); y=0; est=[]; pos={}
        for n,w,h,g in rs:
            ok=False
            for s in est:
                if s[1]+w+6<=TAM and h<=s[2]: pos[n]=(s[1]+3,s[0]+3,w,h,g); s[1]+=w+6; ok=True; break
            if not ok:
                if y+h+6>TAM or w+6>TAM: return None
                est.append([y,w+6,h+6]); pos[n]=(3,y+3,w,h,g); y+=h+6
        return pos
    lo,hi=4,40
    for _ in range(18):
        m=(lo+hi)/2; 
        if prueba(m): lo=m
        else: hi=m
    pos=prueba(lo); print("px por unidad",round(lo,2),{n:q[2:4] for n,q in pos.items()}); return P,info,pos,lo
if __name__=="__main__": atlas()
