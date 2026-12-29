import pickle,os,sys,numpy as np
from scipy.ndimage import gaussian_filter
E=pickle.load(open("e0.pkl","rb")); P=E["P"]
# (tamaño del pliegue que se conserva, cuánto de la caída grande, ganancia)
K={"faldon":(16,.45,1),"pantalonI":(17,.15,1.7),"pantalonD":(17,.15,1.7),"mangaI":(12,.3,1.25),"mangaD":(12,.3,1.25),"cuerpoCh":(9,.0,.8),"delantero":(9,.0,.8),"capucha":(16,.12,.34),"esclavina":(11,.05,.5)}
for n,p in P.items():
    if os.path.exists(f"s_{n}.pkl") and n in K:
        Y=pickle.load(open(f"s_{n}.pkl","rb")); s,a,g=K[n]; D=Y-p["pose"]; mo=("nearest","wrap" if p["cer"] else "nearest","nearest"); L=gaussian_filter(D,(s,s,0),mode=mo)
        H=D-L; m=np.linalg.norm(H,axis=-1,keepdims=True); H*=np.minimum(1,(.85 if n.startswith('manga') else 1.5)/np.maximum(m,1e-6)); 
        if n.startswith('manga'): H=H*np.interp(np.arange(H.shape[0]),[0,14,30,60,83],[.25,.5,1,1,.45])[:,None,None]
        fij=gaussian_filter((p["pin"]>=.9).astype(float),3)[...,None]; p["Y"]=p["pose"]+(L*a+gaussian_filter(H,(.7,.7,0),mode=mo)*g)*(1-np.clip(fij,0,1))
for n in ("guanteI","guanteD","botaI","botaD","hueco"):
    P[n]=pickle.load(open("piezas.pkl","rb"))[n]
pickle.dump(P,open("e1.pkl","wb"))
