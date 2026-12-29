from base import *
import numpy as np, bmesh
limpio(); a,c=cargar(); me=c.data
print("esc", [tuple(round(x,3) for x in r) for r in c.matrix_world], a.matrix_world.to_scale(), "caras",len(me.polygons))
im=bpy.data.images["Image_0"]; px=np.array(im.pixels[:],dtype=np.float32).reshape(im.size[1],im.size[0],4); im.save_render(HERE+"tex0.png")
M=np.array(c.matrix_world); V=np.array([v.co for v in me.vertices]); Vw=V@M[:3,:3].T+M[:3,3]
uv=np.array([d.uv for d in me.uv_layers[0].data]); li=np.array([l.vertex_index for l in me.loops]); u=np.zeros((len(V),2)); u[li]=uv
col=px[(np.clip(u[:,1]%1,0,.9999)*im.size[1]).astype(int),(np.clip(u[:,0]%1,0,.9999)*im.size[0]).astype(int),:3]
F=np.array([p.vertices[:] for p in me.polygons]); W=np.zeros((len(V),len(c.vertex_groups)),np.float32)
for i,v in enumerate(me.vertices):
    for g in v.groups: W[i,g.group]=g.weight
np.savez(HERE+"orig.npz",V=Vw,F=F,col=col,W=W,uv=u,G=np.array([g.name for g in c.vertex_groups]))
# soldar
k=np.round(Vw,3); q,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.ravel(); print("soldados",len(q))
import scipy.sparse as sp, scipy.sparse.csgraph as cg
Fq=inv[F]; E=np.concatenate([Fq[:,[0,1]],Fq[:,[1,2]],Fq[:,[2,0]]]); n,l=cg.connected_components(sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(q),)*2),directed=False); s=np.bincount(l)
print("piezas",n); 
for i in np.argsort(-s)[:14]: P=q[l==i]; print(s[i],P.min(0).round(1),P.max(0).round(1))
Es=np.sort(E,1); _,ct=np.unique(Es,axis=0,return_counts=True); print("aristas borde",(ct==1).sum(),"no variedad",(ct>2).sum())
