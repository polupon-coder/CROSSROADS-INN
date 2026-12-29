from sim import *
import bmesh
G,M,H=huesos(); d=np.load(HERE+"orig.npz"); V,F,W=d["V"],d["F"],d["W"]; k=np.round(V,3); q,inv=np.unique(k,axis=0,return_inverse=True); Fq=inv.ravel()[F]; out={}
def pieza(n,sel,vox,suav,fn=None):
    limpio(); f=Fq[sel(q[Fq]).all(1)]; us,i2=np.unique(f,return_inverse=True); o=obj(n,q[us],i2.reshape(-1,3)); bm=bmesh.new(); bm.from_mesh(o.data)
    ed=[e for e in bm.edges if e.is_boundary]; bmesh.ops.holes_fill(bm,edges=ed,sides=0); bm.to_mesh(o.data); bpy.context.view_layer.objects.active=o
    m=o.modifiers.new("r","REMESH"); m.mode="VOXEL"; m.voxel_size=vox; m=o.modifiers.new("s","LAPLACIANSMOOTH"); m.iterations=1; m.lambda_factor=suav; m.use_volume_preserve=True
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; X=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get("co",X); X=X.reshape(-1,3); N=np.empty(len(X)*3,np.float32); e.vertices.foreach_get("normal",N); N=N.reshape(-1,3); fa=np.array([p.vertices[:] for p in e.polygons if len(p.vertices)==4])
    if fn: X=fn(X.astype(float),N)
    w=pesos(X[None].astype(float),0)[0]; print(n,len(X),len(fa),X.min(0).round(1),X.max(0).round(1)); return dict(X=X[None],W=w[None],F=fa,pin=np.ones((1,len(X))),cer=False,esp=0,tela="piel" if n!="hueco" else "hueco",corte=None,rest=X[None],pose=piel(X[None].astype(float),w[None],M),Y=piel(X[None].astype(float),w[None],M))
from scipy.spatial import cKDTree
def mano(n,lado,s):
    B=lambda q:H["mixamorig"+lado+q][0].astype(float); mu=B("Hand"); L=[]; seg=[]
    ej=mu-B("ForeArm"); ej/=np.linalg.norm(ej); no=np.array([0,0,1.]); R0={"Thumb":(.95,.80,.66),"Index":(.68,.60,.52),"Middle":(.70,.62,.53),"Ring":(.66,.58,.50),"Pinky":(.58,.51,.44)}
    L.append((mu-ej*5.0,mu-ej*.2,1.42,1.32)); seg.append((mu-ej*5,mu,"ForeArm"))
    for d_,rs in R0.items():
        P_=[B("Hand"+d_+str(k)) for k in (1,2,3)]; u=P_[2]-P_[1]; P_.append(P_[2]+u/np.linalg.norm(u)*(1.15 if d_!="Thumb" else 1.35)); 
        if d_=="Thumb": L+=[(mu+ej*.4,P_[0],1.15,1.12)]
        else: L+=[(mu+ej*.1+(P_[0]-mu)*.10,P_[0]-(P_[0]-mu)*.08,1.05,.86),(mu+(P_[0]-mu)*.45-no*.32,P_[0]-(P_[0]-mu)*.18-no*.18,.86,.72)]
        seg.append((mu,P_[0],"Hand"))
        for k in range(3):
            L.append((P_[k],P_[k+1],rs[k],rs[k]*.90)); seg.append((P_[k],P_[k+1],"Hand"+d_+str(k+1)))
            if k<3 and d_!="Thumb": L.append((P_[k]+no*.10,P_[k]+no*.11,rs[k]*1.05,rs[k]*1.05))   # nudillo
    a=B("HandIndex1"); b=B("HandPinky1"); L+=[(a-ej*.5,b-ej*.6,.72,.62),(a-ej*1.9,b-ej*1.8,.95,.82)]
    limpio(); VV,FF=[],[]
    for q in L:
        v,f=capsula(*q,16); k=sum(map(len,VV)); VV.append(v); FF+=[tuple(i+k for i in x) for x in f]
    o=obj(n,np.concatenate(VV),FF); m=o.modifiers.new("r","REMESH"); m.mode="VOXEL"; m.voxel_size=.115; m=o.modifiers.new("s","SMOOTH"); m.iterations=9; m.factor=.5
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; X=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get("co",X); X=X.reshape(-1,3).astype(float); fa=np.array([q.vertices[:] for q in e.polygons if len(q.vertices)==4])
    D=np.zeros((len(X),len(seg)))
    for k,(p,q,_) in enumerate(seg): v=q-p; t=np.clip(((X-p)@v)/(v@v),0,1); D[:,k]=np.linalg.norm(X-p-t[:,None]*v,axis=1)
    w=np.exp(-(D-D.min(1,keepdims=True))/.16); w/=w.sum(1,keepdims=True); W_=np.zeros((len(X),len(G)),np.float32)
    for k,(_,_,h) in enumerate(seg): W_[:,G.index("mixamorig"+lado+h)]+=w[:,k]
    print(n,len(X),len(fa)); po=piel(X[None],W_[None],M); return dict(X=X[None],W=W_[None],F=fa,pin=np.ones((1,len(X))),cer=False,esp=0,tela="piel",corte=None,rest=X[None],pose=po,Y=po)
out["guanteI"]=mano("guanteI","Left",1); out["guanteD"]=mano("guanteD","Right",-1)
v,f=capsula([0,-51.4,29],[0,-51.0,37.5],4.6,3.2,28); 
v=np.array(v); w=np.zeros((len(v),len(G)),np.float32); w[:,G.index("mixamorigHead")]=1; fa=np.array([x for x in f if len(x)==4])
out["hueco"]=dict(X=v[None],W=w[None],F=fa,pin=np.ones((1,len(v))),cer=False,esp=0,tela="hueco",corte=None,rest=v[None],pose=piel(v[None],w[None],M),Y=piel(v[None],w[None],M))
pickle.dump(out,open("piezas.pkl","wb"))
