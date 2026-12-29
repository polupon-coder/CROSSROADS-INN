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
def suela(X,N):   # vira cosida y suela
    z=X[:,2]-X[:,2].min(); h=np.clip((.95-z)/.12,0,1)*(np.clip((z-.02)/.1,0,1)); lado=1-np.abs(N[:,2]); return X+N*[1,1,0]*(h*lado*.24)[:,None]
for s,n in((1,"I"),(-1,"D")):
    out["guante"+n]=pieza("guante"+n,lambda P:(P[...,0]*s>35.6)&(P[...,2]>15.4),.13,.35)
    out["bota"+n]=pieza("bota"+n,lambda P:(P[...,2]<-43.2)&(P[...,0]*s>0),.17,1.2,suela)
v,f=capsula([0,-51.4,29],[0,-51.0,37.5],4.6,3.2,28); 
v=np.array(v); w=np.zeros((len(v),len(G)),np.float32); w[:,G.index("mixamorigHead")]=1; fa=np.array([x for x in f if len(x)==4])
out["hueco"]=dict(X=v[None],W=w[None],F=fa,pin=np.ones((1,len(v))),cer=False,esp=0,tela="hueco",corte=None,rest=v[None],pose=piel(v[None],w[None],M),Y=piel(v[None],w[None],M))
pickle.dump(out,open("piezas.pkl","wb"))
