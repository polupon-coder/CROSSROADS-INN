# La capa: un paño de verdad colgado de los hombros; sus pliegues finos quedan en el mapa de normales y el bajo, deshilachado.
import sys; sys.path.insert(0,"/tmp/claude-0/s/850596906556/scratchpad/bl")
from base import *
import numpy as np, time
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
import os; HAY=os.path.exists('capaY.npy') and len(sys.argv)<2
limpio(); sc=bpy.context.scene; S=1/55.; nu,nv=110,170; Lu,Lv=44.,60.; u=np.linspace(0,1,nu); v=np.linspace(0,1,nv); U,V=np.meshgrid(u,v)
rng=np.random.default_rng(4); fr=U+.012*np.sin(U*19)+.008*np.sin(U*41+1)
g=np.sin(fr*2*np.pi*8.5+.8*np.sin(U*7)); x0=(U-.5)*Lu*(.60+.24*V); prof=(1-.5*V)*1.15*g; X=np.stack([x0,prof+.9*gaussian_filter(rng.normal(size=U.shape),(9,4))*9*(V>.03),-V*Lv],-1); R=np.stack([(U-.5)*Lu,0*U,-V*Lv],-1)
i=np.arange(nu*nv).reshape(nv,nu); F=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
me=bpy.data.meshes.new("t"); me.from_pydata((X*S).reshape(-1,3).tolist(),[],F.tolist()); o=bpy.data.objects.new("t",me); sc.collection.objects.link(o); o.shape_key_add(name="B"); k=o.shape_key_add(name="r"); k.value=0; k.data.foreach_set("co",(R*S).reshape(-1))
gr=o.vertex_groups.new(name="pin"); gr.add(i[0].tolist(),1.,"REPLACE"); gr.add(i[1:].ravel().tolist(),.004,"REPLACE")
m=o.modifiers.new("c","CLOTH"); s=m.settings; s.quality=6; s.mass=.02; s.tension_stiffness=20; s.compression_stiffness=16; s.shear_stiffness=8; s.bending_stiffness=.5; s.tension_damping=s.compression_damping=s.shear_damping=8; s.bending_damping=.7; s.air_damping=1.2; s.vertex_group_mass="pin"; s.rest_shape_key=k; m.collision_settings.use_collision=False; t=time.time(); m.point_cache.frame_end=40
for q in range(1,2 if HAY else 41): sc.frame_set(q)
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); Y=np.empty(nu*nv*3,np.float32); e.data.vertices.foreach_get("co",Y); Y=Y.reshape(nv,nu,3)/S; print("seg",round(time.time()-t,1),"prof",np.ptp(Y[...,1]),np.isnan(Y).any())
Y=np.load('capaY.npy') if HAY else Y; np.save('capaY.npy',Y); W,H=768,1024; Y[...,1]=gaussian_filter(Y[...,1],(2.2,.9)); cc,rr=np.meshgrid((np.arange(W)+.5)/W*(nu-1),(np.arange(H)+.5)/H*(nv-1)); D=map_coordinates(Y[...,1],[rr,cc],order=3,mode="nearest")   # fila 0: arriba
base=gaussian_filter(D,(150,95),mode="nearest"); D=D-base; D=gaussian_filter(D,(60,26),mode='nearest'); D/=max(D.std(),1e-6); ppu=W/34.
ruid=lambda s,sy=None:(lambda g:g/g.std())(gaussian_filter(rng.normal(size=(H,W)),(sy or s,s)))
h=D*.11+.05*ruid(22,60)+.022*ruid(5,13)+.010*ruid(.7,6)+.010*ruid(6,.7)+.008*ruid(1.1)
x=(np.arange(W)+.5)/W*34; y=(np.arange(H)+.5)/H*57; XX,YY=np.meshgrid(x,y); lado=np.minimum(XX,34-XX); hem=57-YY+.35*ruid(26)[:1].repeat(H,0)
hilo=np.zeros((H,W))
for d,al,sep in ((hem,XX,2.4),(lado,YY,1.25)): lin=np.exp(-((d-sep)/.10)**2); pt=lin*(np.mod(al,.62)<.38); h+=-.06*lin+.09*pt+.05*(d<sep); hilo+=pt
N=np.stack([-np.gradient(h,axis=1)*ppu,np.gradient(h,axis=0)*ppu,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
cur=np.clip((h-gaussian_filter(h,14))/.22,-1.5,1.5); gra=ruid(70,110); med=ruid(13,18); fib=.6*ruid(.6,7)+.6*ruid(7,.6)
l=1+.06*gra+.05*med+.04*fib+.02*np.clip(cur,0,1.5)-.035*np.clip(-cur,0,1.5); C=np.array([1,1,1.])*l[...,None]*.80; C*=1-np.array([0,.03,.10])*np.clip(gra,0,2)[...,None]*.5
ba=np.clip((1-hem/15)*.9+.28*med-.05,0,1); C=C*(1-.42*ba)[...,None]*(1+ba[...,None]*np.array([-.04,0,.22])); gas=np.exp(-(np.minimum(hem,lado*1.4)/.55)**2)*np.clip(.6+.4*med,0,1); C=C*(1-gas[...,None]*.5)+gas[...,None]*.5*np.array([.92,.93,1.1]); C+=hilo[...,None]*[.10,.10,.14]
# el bajo: mordido y con hilos sueltos; por los lados, algún enganchón
bord=.9+.75*ruid(34)[0]+.38*ruid(9)[1]+.2*ruid(3)[2]; bord=np.clip(bord,.15,3.2); hilos=np.clip(ruid(.8)[3]*.9+.3*ruid(5)[4],-.9,1.6)*.85; roto=np.clip(1+1.5*ruid(30)[5]+.9*ruid(9)[6],.12,4.5); f=(hem-bord+.45*np.maximum(hilos,-.2)); a=np.where(f<0,.25+f*.25,.25+f/roto*.11); a=np.minimum(a,.25+(lado-.08-.05*ruid(1,9)-.10*np.clip(ruid(3,20),0,3))*1.2); a=np.clip(a,0,1)   # (corte a 0.25: el bajo gastado; a 0.5: rasgado del todo)
im=lambda A,f,q:Image.fromarray(np.uint8(np.clip(A,0,1)*255+.5)).save(f,quality=q,subsampling=0) if f.endswith("jpg") else Image.fromarray(np.uint8(np.clip(A,0,1)*255+.5)).save(f)
NN=N*.5+.5; NN[...,2]=a; NN[...,1]=1-NN[...,1]; NN=NN[::-1]; im(NN,"capa_normal.jpg",88)   # (en el azul va el recorte del bajo; la z se rehace en el sombreado); im(C[::-1],"capa_color.jpg",86); 
rgba=np.concatenate([C,a[...,None]],-1); Image.fromarray(np.uint8(np.clip(rgba,0,1)*255+.5)).save("capa_color.webp",quality=84); import os; print([ (f,os.path.getsize(f)//1024) for f in ("capa_normal.jpg","capa_color.webp")]); Image.fromarray(np.uint8(np.clip(np.concatenate([N*.5+.5,C*(a>.25)[...,None],np.stack([a>.25,a>.5,a],-1)*1.],1),0,1)*255)).resize((1152,512)).save("capa_v.jpg")
