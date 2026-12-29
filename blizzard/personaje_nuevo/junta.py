import pickle,os,sys,numpy as np
from scipy.ndimage import gaussian_filter
E=pickle.load(open("e0.pkl","rb")); P=E["P"]
# (tamaño del pliegue que se conserva, cuánto de la caída grande, ganancia)
K={"faldon":(16,.45,1),"pantalonI":(20,.45,1),"pantalonD":(20,.45,1),"mangaI":(18,.4,.9),"mangaD":(18,.4,.9),"cuerpoCh":(9,.0,.8),"delantero":(9,.0,.8),"capucha":(18,.12,.26),"esclavina":(11,.05,.5)}
for n,p in P.items():
    if os.path.exists(f"s_{n}.pkl") and n in K:
        Y=pickle.load(open(f"s_{n}.pkl","rb")); s,a,g=K[n]; D=Y-p["pose"]; mo=("nearest","wrap" if p["cer"] else "nearest","nearest"); L=gaussian_filter(D,(s,s,0),mode=mo)
        H=D-L; m=np.linalg.norm(H,axis=-1,keepdims=True); H*=np.minimum(1,(1.3 if n.startswith('manga') else 1.9)/np.maximum(m,1e-6)); 
        if n.startswith('manga'): H=H*np.interp(np.arange(H.shape[0]),[0,14,30,60,83],[.2,.5,1,1,.8])[:,None,None]
        fij=gaussian_filter((p["pin"]>=.9).astype(float),3)[...,None]; p["Y"]=p["pose"]+(L*a+gaussian_filter(H,((2.0,2.0,0) if n.startswith('manga') else (1.3,1.3,0) if n.startswith('pant') else (.8,.8,0)),mode=mo)*g)*(1-np.clip(fij,0,1))
for n in ("guanteI","guanteD","hueco"):
    P[n]=pickle.load(open("piezas.pkl","rb"))[n]
pickle.dump(P,open("e1.pkl","wb"))
