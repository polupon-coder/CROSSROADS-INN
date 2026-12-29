from sim import *
import prendas, os
fase=sys.argv[1]
if fase=="prep":
    P=prendas.todas(); G,M,H=huesos()
    for n,p in P.items(): p["W"]=pesos(p["X"],1.5,p["cer"])
    for n in ("pantalonI","pantalonD"):   # caderas arriba, muslo, y de la rodilla abajo la pantorrilla, con paso suave
        p=P[n]; z=p["X"][...,2]; s="Left" if n[-1]=="I" else "Right"; g=lambda q:G.index("mixamorig"+q); W2=np.zeros_like(p["W"]); hi=prendas.ss(-10,-4,z); ro=prendas.ss(-20,-30,z); W2[...,g("Hips")]=hi; W2[...,g(s+"UpLeg")]=(1-hi)*(1-ro); W2[...,g(s+"Leg")]=(1-hi)*ro; p["W"]=W2
    for n in ("mangaI","mangaD"):   # el arranque de la manga va con el hombro, no con el brazo
        p=P[n]; k=prendas.ss(11.8,8.6,np.abs(p["X"][...,0]))[...,None]; W2=np.zeros_like(p["W"]); W2[...,G.index("mixamorig"+("Left" if n[-1]=="I" else "Right")+"Shoulder")]=1; p["W"]=p["W"]*(1-k)+W2*k
    for n in ("botaI","botaD"):
        p=P[n]; X_=p["X"]; s="Left" if n[-1]=="I" else "Right"; g=lambda q:G.index("mixamorig"+q); W2=np.zeros_like(p["W"]); f_=(np.abs(X_[...,0])-9.15)*.505-(X_[...,1]+50.35)*.863; pi=prendas.ss(-45.2,-48.2,X_[...,2]+.25*np.clip(f_,0,3)*0); de=prendas.ss(5.2,8.2,f_); W2[...,g(s+"Leg")]=1-pi; W2[...,g(s+"Foot")]=pi*(1-de); W2[...,g(s+"ToeBase")]=pi*de; p["W"]=W2
    for p in P.values(): p["pose"]=piel(p["X"],p["W"],M); p["Y"]=p["pose"].copy()
    d=np.load(HERE+"orig.npz"); pickle.dump(dict(P=P,G=G,M=M,H=H,O=piel(d["V"],d["W"]/d["W"].sum(1,keepdims=True),M)),open("e0.pkl","wb")); sys.exit()
E0=pickle.load(open("e0.pkl","rb")); P,G,M,H=E0["P"],E0["G"],E0["M"],E0["H"]; cu=cuerpo(G,M,H); C0=(cu[0],cu[1],.25)
def de(n): return (pickle.load(open(f"s_{n}.pkl","rb")),[tuple(x) for x in caras(P[n])],.35)
z_=lambda p:p["X"][...,2]
CFG={"pantalonI":dict(flex=.45,fr=34,goal=.012,cal=6),"pantalonD":dict(flex=.45,fr=34,goal=.012,cal=6),"mangaI":dict(flex=.6,fr=32,goal=.03,cal=6),"mangaD":dict(flex=.6,fr=32,goal=.03,cal=6),"faldon":dict(flex=.5,fr=36,cal=6,goal=lambda p:.03+.06*np.clip((z_(p)+4)/9,0,1)),"cuerpoCh":dict(flex=.2,fr=26,goal=.07,cal=6),"delantero":dict(flex=.2,fr=26,goal=.07,cal=6),"capucha":dict(flex=.9,fr=26,goal=.05,cal=6,gan=.7),"esclavina":dict(flex=.7,fr=30,goal=.05,cal=6)}
for n in fase.split(","):
    p=P[n]; col=[C0]
    if n=="faldon": col=[]
    if n.startswith('pantalon'): col=[C0]
    if n in("cuerpoCh","delantero"): # tronco: la propia forma, algo metida
        q=P["cuerpoCh"]; c=q["pose"]; ce=c.mean(1,keepdims=True); col=[(ce+(c-ce)*(.90 if n=="cuerpoCh" else .95),[tuple(x) for x in caras(q)],.05)]
    if n in("capucha","esclavina"):
        col=[]
        if False: 
            q=P["cuerpoCh"]; c=q["pose"]; col+=[(c,[tuple(x) for x in caras(q)],.2)]
    Y=simula(n,p,p["pose"],p["rest"],col,**CFG[n]); pickle.dump(Y,open(f"s_{n}.pkl","wb"))
