# Tela de verdad sobre la figura de siempre: misma silueta, y encima la tela se simula (sobra paño donde sobra, y se arruga donde toca).
import sys; sys.path.insert(0,"/tmp/claude-0/s/850596906556/scratchpad/bl")
from base import *
import numpy as np, pickle, time
from scipy.sparse import coo_matrix, diags
S=1/55.; FR=int(sys.argv[1]) if len(sys.argv)>1 else 24
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lap(F,n):
    i=np.concatenate([F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]]); j=np.concatenate([F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]); A=coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); A.data[:]=1; return diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def parte(F,*C):
    e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,inv=np.unique(e,axis=0,return_inverse=True); inv=inv.ravel(); n=len(C[0]); m=len(F); a,b,c=inv[:m]+n,inv[m:2*m]+n,inv[2*m:]+n
    F2=np.concatenate([np.stack(x,1) for x in ((F[:,0],a,c),(a,F[:,1],b),(c,b,F[:,2]),(a,b,c))]); return (F2,)+tuple(np.concatenate([x,(x[u[:,0]]+x[u[:,1]])/2]) for x in C)
if __name__=="__main__":
    limpio(); a,c=cargar(); m=c.data; im=[i for i in bpy.data.images if i.size[0]>0][0]; px=np.array(im.pixels[:]).reshape(im.size[1],im.size[0],4)[...,:3]
    pose(a,"quieto_libre",1); bpy.context.view_layer.update(); G=[g.name for g in c.vertex_groups]; M=np.array([np.array(a.pose.bones[n].matrix@a.data.bones[n].matrix_local.inverted()) for n in G])
    V=np.array([v.co for v in m.vertices]); W=np.zeros((len(V),len(G)),np.float32)
    for v in m.vertices:
        for g in v.groups: W[v.index,g.group]=g.weight
    k,ix,inv=np.unique(np.round(V,4),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); F0=np.array([p.vertices[:] for p in m.polygons]); F=inv[F0]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])]; X=k; W=W[ix]; W/=W.sum(1,keepdims=True)
    uv=np.array([d.uv for d in m.uv_layers[0].data]); L=np.array([l.vertex_index for l in m.loops]); col=np.zeros((len(k),3)); cn=np.zeros(len(k)); q=px[np.clip((uv[:,1]*2048).astype(int),0,2047),np.clip((uv[:,0]*2048).astype(int),0,2047)]; np.add.at(col,inv[L],q); np.add.at(cn,inv[L],1); col/=cn[:,None]
    # mangas más largas: hasta el arranque de la mano (la muñeca vendada queda dentro)
    s_=(X[:,2]>5); q=np.abs(X[:,0]); X[:,0]=np.where(s_,np.sign(X[:,0])*np.interp(q,[0,16,33,39.4,60],[0,16,39.0,39.5,60.1]),X[:,0])
    ama=ss(.10,.30,col[:,0]-col[:,2]); La=lap(F,len(X))
    for _ in range(2): ama=.5*ama+.5*(La@ama)
    osc=((col.max(1)<.09)&(X[:,2]>22)&(X[:,1]<-52)&(np.abs(X[:,0])<8)).astype(float)
    for _ in range(2): osc=.5*osc+.5*(La@osc)
    np.savez("base.npz",X=X,F=F,W=W,G=np.array(G),M=M,col=col,ama=ama,osc=osc,inv=inv,F0=F0,V=V)
    F,X,W,col,ama,osc=parte(F,X,W,col,ama,osc); La=lap(F,len(X)); x,y,z=X.T; ax=np.abs(x)
    # quita las facetas del modelo de partida (sin encoger: Taubin), menos manos, pies y punta de la capucha
    fijo=np.clip(ss(39.6,40.3,ax)+ss(-47,-49,z)*1+osc+.0,0,1); Xs=X.copy(); fz=(1-fijo)[:,None]
    for _ in range(14): Xs+=.55*fz*(La@Xs-Xs); Xs-=.58*fz*(La@Xs-Xs)
    Xb=X.copy(); X=Xs; x,y,z=X.T; ax=np.abs(x)
    falda=ss(1,-2,z)*ss(-32,-28,z); pant=ss(-28,-31,z)*ss(-43,-39,z); venda=ss(-39,-43,z); faja=ss(-1.5,.5,z)*ss(7,5.5,z)*(ax<13); manga=ss(10.5,14,ax)*(z>5)*(1-ss(39.6,40.2,ax)); torso=ss(5.5,7,z)*(1-manga)*(1-ama); cap=ama
    # caída del paño: pliegues que nacen fruncidos en la faja y se juntan de dos en dos al bajar; luego la simulación los asienta
    th=np.arctan2(x,-(y+52.5)); w=th+.10*np.sin(z*.21+th*2)+.05*np.sin(z*.5+1); r1=np.sin(w*11+1.1*np.sin(w*3+.7)); r2=np.sin(w*23+1.7*np.sin(w*4+2)); lomo=lambda q:1.7*np.abs((q+1)/2)**.62-1.05
    b=ss(-1,-26,z); pl=falda*ss(-.5,-4,z)*(lomo(r2)*.42*(1-.75*b)+lomo(r1)*(.35+1.25*b)*(.75+.35*np.sin(w*2.3+.4)))
    rad=np.stack([np.sin(th),-np.cos(th),0*th],1); X=X+rad*pl[:,None]
    for s_ in (1,-1):   # calzón: fruncido en el tobillo y en bolsa
        q=pant*(x*s_>0)*ss(-28,-32,z)*ss(-42,-38.5,z); t2=np.arctan2(x-8.2*s_,-(y+52.5)); w2=t2+.12*np.sin(z*.4+t2*3*s_); f1=lomo(np.sin(w2*13+1.3*np.sin(w2*3+s_))); f2=np.sin(z*.9+2.2*np.sin(t2*1.5+s_)+t2); u=np.stack([np.sin(t2),-np.cos(t2),0*t2],1); X=X+u*(q*(f1*.55*ss(-33,-38,z)+.18*f1+.38*f2*ss(-39,-35,z)))[:,None]
    # capucha: el paño cae y se dobla sobre los hombros y por detrás
    q=cap*(1-osc)*ss(37,30,z)*ss(-57,-52,y); h=np.sin(z*1.05+1.5*np.sin(x*.28)+.5*np.sin(x*.7+1)+.35*(y+50)); La_=1; n_=np.stack([x,(y+50)*1.0,0*x],1); n_/=np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-6); X=X+n_*(q*lomo(h)*.55)[:,None]
    x,y,z=X.T; ax=np.abs(x)
    # cuánta tela sobra, y en qué sentido
    R=X.copy(); cx,cy=0,-52.5
    kf=(1+.16*falda+.14*pant+.05*venda); R[:,0]=cx+(x-cx)*kf; R[:,1]=cy+(y-cy)*kf
    zz=z.copy(); R[:,2]=z*(1+.0*z)
    sg=np.sign(x); R[:,0]+=sg*manga*np.maximum(ax-11,0)*.17; kr=1+.07*manga; R[:,1]=-51+(R[:,1]+51)*kr
    R[:,2]=z+torso*(z-5)*.12+(z+30)*.0+np.where(z<-28,(z+28)*.16*(1-venda*.3),0); capz=cap*(z>20); R[:,2]+=capz*(z-22)*.08; kc=1+.07*cap; R[:,0]=np.where(ama>.5,x*kc,R[:,0]); R[:,1]=np.where(ama>.5,-50+(y+50)*kc,R[:,1])
    goal=.05*np.ones(len(X)); goal=np.where(falda>.3,.030+.12*ss(-5,.5,z),goal); goal=np.where(manga>.5,.03,goal); goal=np.where(pant>.5,.035,goal); goal=np.where(faja>.3,.30,goal); goal=np.where(cap>.5,.035,goal); goal=np.where(venda>.5,.35,goal); goal=np.clip(goal+fijo,0,1); goal[goal>.98]=1
    B=np.einsum("vg,gij->vij",W,M); P=np.einsum("vij,vj->vi",B[:,:3,:3],X)+B[:,:3,3]
    limpio(); sc=bpy.context.scene; rng=np.random.default_rng(3); N=np.zeros_like(P); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); [np.add.at(N,F[:,j],fn) for j in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    ru=rng.normal(size=len(P)); 
    for _ in range(4): ru=La@ru
    P0=P+N*(ru*.35*(goal<.9))[:,None]
    me=bpy.data.meshes.new("t"); me.from_pydata((P0*S).tolist(),[],F.tolist()); o=bpy.data.objects.new("t",me); sc.collection.objects.link(o); o.shape_key_add(name="B"); rk=o.shape_key_add(name="r"); rk.value=0; rk.data.foreach_set("co",(R*S).reshape(-1))
    g=o.vertex_groups.new(name="pin"); gq=np.round(goal,2); gq=np.maximum(gq,.01)
    for w in np.unique(gq): g.add(np.where(gq==w)[0].tolist(),float(w),"REPLACE")
    md=o.modifiers.new("c","CLOTH"); s=md.settings; s.quality=6; s.mass=.012; s.tension_stiffness=18; s.compression_stiffness=14; s.shear_stiffness=7; s.bending_stiffness=.22; s.tension_damping=9; s.compression_damping=9; s.shear_damping=9; s.bending_damping=.8; s.air_damping=1.5; s.vertex_group_mass="pin"; s.rest_shape_key=rk; s.pin_stiffness=1
    md.collision_settings.use_collision=False; md.point_cache.frame_end=FR; sc.gravity=(0,0,-9.8); t=time.time()
    for q in range(1,FR+1): sc.frame_set(q)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); Y=np.empty(len(P)*3,np.float32); e.data.vertices.foreach_get("co",Y); Y=Y.reshape(-1,3)/S; d=np.linalg.norm(Y-P,axis=1); print("seg",round(time.time()-t,1),"vert",len(P),"mov max",d.max().round(2),"p95",np.percentile(d,95).round(2),np.isnan(Y).any(),flush=True)
    pickle.dump(dict(F=F,X=X,X0=Xb,P=P,Y=Y,W=W,col=col,ama=ama,osc=osc,B=B,goal=goal),open("tela.pkl","wb"))
