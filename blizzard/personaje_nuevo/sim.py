from base import *
import pickle, numpy as np, time
from prendas import caras
from scipy.ndimage import gaussian_filter
S=1/55.
def huesos(accion="quieto_libre",fr=1):
    limpio(); a,c=cargar(); pose(a,accion,fr); bpy.context.view_layer.update(); G=[g.name for g in c.vertex_groups]
    return G,np.array([np.array(a.pose.bones[n].matrix@a.data.bones[n].matrix_local.inverted()) for n in G]),{b.name:(np.array(b.head_local),np.array(b.tail_local)) for b in a.data.bones}
def pesos(X,suave=1.5,cer=False):
    from mathutils.bvhtree import BVHTree
    d=np.load(HERE+"orig.npz"); V,F,W=d["V"],d["F"],d["W"]; b=BVHTree.FromPolygons([tuple(v) for v in V],[tuple(f) for f in F]); sh=X.shape[:2]; out=np.zeros((*sh,W.shape[1]),np.float32)
    for i in range(sh[0]):
        for j in range(sh[1]):
            p,n,f,_=b.find_nearest(Vector(X[i,j])); t=F[f]; A=V[t]; v0,v1,v2=A[1]-A[0],A[2]-A[0],np.array(p)-A[0]; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; de=d00*d11-d01*d01+1e-12; y=np.clip((d11*d20-d01*d21)/de,0,1); z=np.clip((d00*d21-d01*d20)/de,0,1); out[i,j]=W[t[0]]*max(0,1-y-z)+W[t[1]]*y+W[t[2]]*z
    if suave: out=gaussian_filter(out,(suave,suave,0),mode=("nearest","wrap" if cer else "nearest","nearest"))
    return out/out.sum(-1,keepdims=True)
def piel(X,W,M,inv=False):
    B=np.einsum("...g,gij->...ij",W,M); 
    if inv: B=np.linalg.inv(B)
    return np.einsum("...ij,...j->...i",B[...,:3,:3],X)+B[...,:3,3]
def capsula(p,q,r0,r1,n=14):
    p,q=np.array(p,float),np.array(q,float); ax=q-p; L=np.linalg.norm(ax); ax/=L; u=np.cross(ax,[0,0,1.]); u=u if np.linalg.norm(u)>.1 else np.cross(ax,[1.,0,0]); u/=np.linalg.norm(u); v=np.cross(ax,u); Vv=[];
    aro=[(-r0*np.cos(t),r0*np.sin(t)) for t in np.linspace(.05,np.pi/2,4)]+[(L*k,r0+(r1-r0)*k) for k in (.25,.5,.75)]+[(L+r1*np.sin(t),r1*np.cos(t)) for t in np.linspace(0,np.pi/2-.05,4)]
    for h,r in aro:
        for k in range(n): t=2*np.pi*k/n; Vv.append(p+ax*h+(u*np.cos(t)+v*np.sin(t))*r)
    m=len(aro); f=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(m-1) for k in range(n)]; f+=[tuple(range(n))[::-1],tuple((m-1)*n+k for k in range(n))]
    return np.array(Vv),f
def cuerpo(G,M,H):  # cuerpo anatómico, por huesos, ya en postura
    m=lambda n:"mixamorig"+n; L=[]
    for s,sg in (("Left",1),("Right",-1)):
        h=lambda n:H[m(s+n)][0]
        rod=h("Leg"); tob=h("Foot"); cad=h("UpLeg")
        L+=[(m(s+"UpLeg"),cad+(rod-cad)*.12,rod,4.3,3.4),(m(s+"Leg"),rod,rod+(tob-rod)*.35,3.4,3.3),(m(s+"Leg"),rod+(tob-rod)*.35,tob,3.3,2.1)]
        ho,co,mu=h("Arm"),h("ForeArm"),h("Hand"); L+=[(m(s+"Arm"),ho+(co-ho)*.02,co,2.5,2.1),(m(s+"ForeArm"),co,mu,2.1,1.45),(m(s+"Shoulder"),h("Shoulder")+[0,0,-3.5],ho,2.6,2.6)]
    VV,FF=[],[]
    for hu,p,q,r0,r1 in L:
        v,f=capsula(p,q,r0,r1); B=M[G.index(hu)]; v=v@B[:3,:3].T+B[:3,3]; k=sum(map(len,VV)); VV.append(v); FF+=[tuple(i+k for i in x) for x in f]
    return np.concatenate(VV),FF
def obj(n,X,f):
    me=bpy.data.meshes.new(n); me.from_pydata(np.asarray(X).reshape(-1,3).tolist(),[],[tuple(x) for x in f]); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o); return o
def simula(n,p,Xp,rest,colisores,fr=55,flex=.3,ten=20,comp=12,masa=.35,cal=7,gan=1.0,ruido=.05,dist=.0035,aire=1.2,encoge=0,goal=None,rig=1.0):
    limpio(); sc=bpy.context.scene; f=[tuple(x) for x in caras(p)]
    if p["corte"]:   # abertura: se quitan las caras de la columna central bajo la fila dada
        _,c,fi=p["corte"]; m=Xp.shape[1]; f=[q for q in f if not (q[0]%m==c and q[0]//m>=fi)]
    rng=np.random.default_rng(hash(n)%1000 if False else len(n)); o=obj(n,Xp*S+gaussian_filter(rng.normal(size=Xp.shape),(2,2,0))*ruido*S*4,f)
    o.shape_key_add(name="Basis"); k=o.shape_key_add(name="rest"); k.value=0; k.data.foreach_set("co",(rest*S).reshape(-1)); 
    g=o.vertex_groups.new(name="pin"); pw=p["pin"].reshape(-1); 
    for w in np.unique(pw[pw>0]): g.add(np.where(pw==w)[0].tolist(),float(w),"REPLACE")
    if goal is not None:
        g2=pw+0; 
        gm=(goal(p) if callable(goal) else np.full(p["X"].shape[:2],goal)).reshape(-1)
        for w in np.unique(np.round(gm,3)): g.add(np.where((pw<=0)&(np.round(gm,3)==w))[0].tolist(),float(w),"REPLACE")
    md=o.modifiers.new("t","CLOTH"); s=md.settings; s.quality=cal; s.mass=masa/ max(1,1); s.tension_stiffness=ten; s.compression_stiffness=comp; s.shear_stiffness=ten*.4; s.bending_stiffness=flex; s.tension_damping=8; s.compression_damping=8; s.shear_damping=8; s.bending_damping=.6; s.air_damping=aire; s.vertex_group_mass="pin"; s.rest_shape_key=k; s.shrink_min=encoge
    s.mass=masa*.01*3; s.pin_stiffness=rig
    md.collision_settings.distance_min=dist; md.collision_settings.collision_quality=3; md.point_cache.frame_start=1; md.point_cache.frame_end=fr
    for i,(v,fc,g_) in enumerate(colisores): 
        c=obj(f"c{i}",v*S,fc); c.modifiers.new("c","COLLISION"); c.collision.thickness_outer=g_*S; c.collision.thickness_inner=.02; c.collision.cloth_friction=12
    sc.gravity=(0,0,-9.8*gan); sc.frame_start=1; sc.frame_end=fr; t=time.time()
    for q in range(1,fr+1): sc.frame_set(q)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); Y=np.empty(len(e.data.vertices)*3,np.float32); e.data.vertices.foreach_get("co",Y); Y=Y.reshape(Xp.shape)/S; print(n,"seg",round(time.time()-t,1),"mov",np.abs(Y-Xp).max().round(2),np.isnan(Y).any(),flush=True); return Y
