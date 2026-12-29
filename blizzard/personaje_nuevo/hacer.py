from sim import *
import prendas, os
fase=sys.argv[1]
if fase=="prep":
    P=prendas.todas(); G,M,H=huesos()
    for n,p in P.items(): p["W"]=pesos(p["X"],1.5,p["cer"])
    for n in ("pantalonI","pantalonD"):   # la parte escondida, a su muslo y a la cadera
        p=P[n]; z=p["X"][...,2]; s="Left" if n[-1]=="I" else "Right"; k=np.clip((-27-z)/4,0,1); k=1-k; W2=np.zeros_like(p["W"]); W2[...,G.index("mixamorig"+s+"UpLeg")]=1; hi=np.clip((z+10)/6,0,1); W2[...,G.index("mixamorigHips")]=hi; W2[...,G.index("mixamorig"+s+"UpLeg")]=1-hi; p["W"]=p["W"]*(1-k[...,None])+W2*k[...,None]
    for p in P.values(): p["pose"]=piel(p["X"],p["W"],M); p["Y"]=p["pose"].copy()
    d=np.load(HERE+"orig.npz"); pickle.dump(dict(P=P,G=G,M=M,H=H,O=piel(d["V"],d["W"]/d["W"].sum(1,keepdims=True),M)),open("e0.pkl","wb")); sys.exit()
E0=pickle.load(open("e0.pkl","rb")); P,G,M,H=E0["P"],E0["G"],E0["M"],E0["H"]; cu=cuerpo(G,M,H); C0=(cu[0],cu[1],.25)
def de(n): return (pickle.load(open(f"s_{n}.pkl","rb")),[tuple(x) for x in caras(P[n])],.35)
z_=lambda p:p["X"][...,2]
CFG={"pantalonI":dict(flex=.12,fr=32,goal=.022,cal=6,gan=.9),"pantalonD":dict(flex=.12,fr=32,goal=.022,cal=6,gan=.9),"mangaI":dict(flex=.08,fr=32,goal=.05,cal=6,gan=.8),"mangaD":dict(flex=.08,fr=32,goal=.05,cal=6,gan=.8),"faldon":dict(flex=.5,fr=36,cal=6,goal=lambda p:.03+.06*np.clip((z_(p)+4)/9,0,1)),"cuerpoCh":dict(flex=.2,fr=26,goal=.07,cal=6),"delantero":dict(flex=.2,fr=26,goal=.07,cal=6),"capucha":dict(flex=.9,fr=26,goal=.05,cal=6,gan=.7),"esclavina":dict(flex=.7,fr=30,goal=.05,cal=6)}
for n in fase.split(","):
    p=P[n]; col=[C0]
    if n=="faldon": col=[]
    if n.startswith('pantalon'): col=[]
    if n in("cuerpoCh","delantero"): # tronco: la propia forma, algo metida
        q=P["cuerpoCh"]; c=q["pose"]; ce=c.mean(1,keepdims=True); col=[(ce+(c-ce)*(.90 if n=="cuerpoCh" else .95),[tuple(x) for x in caras(q)],.05)]
    if n in("capucha","esclavina"):
        col=[]
        if False: 
            q=P["cuerpoCh"]; c=q["pose"]; col+=[(c,[tuple(x) for x in caras(q)],.2)]
    Y=simula(n,p,p["pose"],p["rest"],col,**CFG[n]); pickle.dump(Y,open(f"s_{n}.pkl","wb"))
