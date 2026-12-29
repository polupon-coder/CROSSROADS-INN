import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from horno import ruido,linea_
from malla import ss,nor
W,H=640,1024; rng=np.random.default_rng(12); u=(np.arange(W)+.5)/W; v=(np.arange(H)+.5)/H; UU,VV=np.meshgrid(u,v)   # v=0: borde de abajo
Lu=34.; Lv=57.; k=W/Lu; kv=H/Lv; x=UU*Lu; y=VV*Lv
h=.010*ruido((H,W),(.10*kv,.10*k),rng)+.013*ruido((H,W),(.9*kv,.22*k),rng)*np.clip(ruido((H,W),(3*kv,3*k),rng)*.5+.5,0,1.4)
# pliegues verticales finos, que nacen arriba (fruncido) y se van abriendo; algún pliegue de tensión en diagonal
f=ruido((H,W),(16*kv,.55*k),rng)*.10*ss(.55,1,VV)+ruido((H,W),(13*kv,1.1*k),rng)*.13*ss(1.05,.2,VV)+ruido((H,W),(5*kv,1.6*k),rng)*.06; h+=f
def costura(d,al,sep):
    global h; pt=(np.mod(al,.5)<.32)*linea_(d,sep,.055)
    h+=.045*(1-ss(sep-.05,sep+.12,d))+.04*np.sin(al*2.9+1.7*np.sin(al*.83))*np.exp(-((d-sep)/.8)**2)-.04*linea_(d,sep,.08)+.014*pt; return pt
c=np.maximum.reduce([costura(y,x,1.7),costura(x,y,1.3),costura(Lu-x,y,1.3)]); de=np.minimum(np.minimum(y,x),Lu-x); ros=np.exp(-(de/.35)**2)
h+=-.10*linea_(x-Lu/2,0,.07)+.04*linea_(x-Lu/2,.28,.18)+.02*linea_(x-Lu/2,-.28,.18)
gx=np.gradient(h,axis=1)*k; gy=np.gradient(h,axis=0)*kv; N=nor(np.stack([-gx,-gy,np.ones_like(h)],-1)); Image.fromarray(np.uint8((N*.5+.5)*255+.5)).save("c_normal.png")
am=ruido((H,W),(4*kv,4*k),rng); fib=ruido((H,W),(1.6*kv,.05*k),rng)*.6+ruido((H,W),(.05*kv,1.2*k),rng)*.6; cur=np.clip((h-gaussian_filter(h,(kv*.6,k*.6)))/.06,-1,1); pol=np.clip(.3*am+.4*ruido((H,W),(1.2*kv,1.2*k),rng),0,1)
l=.86*(1+.05*am+.045*fib+.07*cur); C=np.stack([l,l*(1-.02*np.clip(-am,0,1)),l*(1-.05*np.clip(-am,0,1))],-1); C=C+(ros*pol*.12+c*.05)[...,None]*[1,1,1.1]; ba=ss(.22,0,VV)*np.clip(.5+.5*ruido((H,W),(2*kv,1.*k),rng),0,1); C*=(1-.13*ba)[...,None]; Image.fromarray(np.uint8(np.clip(C,0,1)*255)).save("c_color.png")
