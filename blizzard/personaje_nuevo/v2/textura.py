import numpy as np, pickle, sys
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
T=2048; d=pickle.load(open("tela.pkl","rb")); b=np.load("base.npz"); F=d["F"]; Y=d["Y"]; X=d["X0"]; B=d["B"]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def nor(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
# uv de la malla fina: la misma subdivisión que hizo tela.py (quitando antes las caras nulas igual que allí)
inv,F0,UV0=b["inv"],b["F0"],np.load("uv0.npy"); Fi=inv[F0]; ok=(Fi[:,0]!=Fi[:,1])&(Fi[:,1]!=Fi[:,2])&(Fi[:,2]!=Fi[:,0]); u=UV0[ok]; a_,b_,c_=u[:,0],u[:,1],u[:,2]; ab,bc,ca=(a_+b_)/2,(b_+c_)/2,(c_+a_)/2
UV=np.concatenate([np.stack(q,1) for q in ((a_,ab,ca),(ab,b_,bc),(ca,bc,c_),(ab,bc,ca))]); np.save("uv1.npy",UV)
if len(sys.argv)>1 and sys.argv[1]=="uv": sys.exit()
def normales(P,F):
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); N=np.zeros_like(P); [np.add.at(N,F[:,j],fn) for j in range(3)]; return nor(N)
def raster(UV):
    q=UV.copy(); q[...,0]*=T; q[...,1]*=T; tri=np.full((T,T),-1,np.int32); ba=np.zeros((T,T,3),np.float32)
    for i,(p0,p1,p2) in enumerate(q):
        x0,y0=np.floor(np.minimum(np.minimum(p0,p1),p2)-.5).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(p0,p1),p2)+.5).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,T-1),min(y1,T-1)
        if x1<x0 or y1<y0: continue
        e1,e2=p1-p0,p2-p0; de=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(de)<1e-9: continue
        px=np.arange(x0,x1+1)+.5-p0[0]; py=(np.arange(y0,y1+1)+.5-p0[1])[:,None]; v=(px*e2[1]-py*e2[0])/de; w=(e1[0]*py-e1[1]*px)/de; t=.02; m=(v>=-t)&(w>=-t)&(v+w<=1+t)
        if m.any(): s=(slice(y0,y1+1),slice(x0,x1+1)); tri[s][m]=i; B_=ba[s]; B_[m]=np.stack([1-v-w,v,w],-1)[m]
    return tri,ba
tri,ba=raster(UV); lle=tri>=0; ti=tri[lle]; bb=ba[lle]
at=lambda A:(A[F[ti]]*bb.reshape(-1,3,*([1]*(A.ndim-1)))).sum(1)
Nh=normales(Y,F); nh=nor(at(Nh)); xr=at(X); ys=at(Y)
# malla ligera: los vértices de partida, ya con la forma simulada (devueltos a la postura de reposo)
n0=len(b["X"]); Yl=Y[:n0]; Fl=b["F"]; Nl=normales(Yl,Fl); Bl=B[:n0]; Bi=np.linalg.inv(Bl); Xl=np.einsum("vij,vj->vi",Bi[:,:3,:3],Yl)+Bi[:,:3,3]
m=len(Fl); tl=ti%m; sub=ti//m   # triángulo ligero de cada téxel y sus pesos
w=np.zeros((len(ti),3)); I=np.eye(3); mA,mB,mC=(I[0]+I[1])/2,(I[1]+I[2])/2,(I[2]+I[0])/2; esq=np.array([[I[0],mA,mC],[mA,I[1],mB],[mC,mB,I[2]],[mA,mB,mC]]); w=(esq[sub]*bb[...,None]).sum(1)
nl=nor((Nl[Fl[tl]]*w[...,None]).sum(1)); uvl=u[tl]; p0,p1,p2=[Yl[Fl[tl,k]] for k in range(3)]; e1,e2=p1-p0,p2-p0; du1,du2=uvl[:,1]-uvl[:,0],uvl[:,2]-uvl[:,0]; de=du1[:,0]*du2[:,1]-du1[:,1]*du2[:,0]; de=np.where(np.abs(de)<1e-12,1e-12,de)[:,None]
S=nor((e1*du2[:,1:]-e2*du1[:,1:])/de); Tt=nor((e2*du1[:,:1]-e1*du2[:,:1])/de); MM=np.stack([S,Tt,nl],-1); dt=np.linalg.det(MM); mal=np.abs(dt)<.05; MM[mal]=np.eye(3); nt=np.einsum("nij,nj->ni",np.linalg.inv(MM),nh); nt[mal]=[0,0,1]; nt[:,2]=np.maximum(nt[:,2],.08); nt=nor(nt)
# materiales por la textura de siempre (qué es amarillo, qué es hueco) y por sitio (guantes, vendas, botas)
o=np.asarray(Image.open("orig.png").convert("RGB")).astype(float)[::-1]/255
x,y,z=xr.T; ax=np.abs(x); amaV=at(d["ama"]); oscV=at(d["osc"])
def mapa(v,f=0.): A=np.full((T,T)+v.shape[1:],f,np.float32); A[lle]=v; return A
ind=distance_transform_edt(~lle,return_distances=False,return_indices=True); rel=lambda A:A[ind[0],ind[1]]
amT=ss(.13,.24,o[...,0]-o[...,2]); amT=rel(np.where(lle,amT,0)); ama=ss(.35,.65,gaussian_filter(amT,1.0))[lle]; ama=np.where(z<17,0,ama); osc=np.maximum(np.clip(oscV*1.6,0,1),ss(22.3,24,z))*(1-ama)
mano=ss(39.55,39.95,ax); bota=ss(-46.5,-48,z); venda=np.clip(ss(-38.5,-40.5,z)*(1-bota)+ss(36.4,37.4,ax)*(1-mano)*0,0,1); faja=ss(-1.2,-.2,z)*ss(6.6,5.8,z)*(ax<12)*(1-ama)
rng=np.random.default_rng(5)
def ru3(P,esc,oct=4,sem=0):   # ruido en 3D (sin costuras entre trozos)
    r=np.random.default_rng(sem); s=np.zeros(len(P)); a=1.
    for k in range(oct): g=r.normal(size=(32,32,32)); g=gaussian_filter(g,.7,mode="wrap"); g/=g.std(); s+=a*map_coordinates(g,(P*2**k/esc+k*7.3).T%32,order=1,mode="grid-wrap"); a*=.55
    return s/1.7
P=xr; gra=ru3(P,14,4,1); med=ru3(P,3.5,4,2); fin=ru3(P,.55,3,3); fz=ru3(P*np.array([3.2,3.2,.45]),1.0,3,4); fh=ru3(P*np.array([.45,.45,3.2]),1.0,3,5)
curv=mapa(np.zeros(len(ti))); La=None
# curvatura de la tela simulada: lomos gastados, valles con polvo
import scipy.sparse as sp
n=len(Y); i=np.concatenate([F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]]); j=np.concatenate([F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]); A=sp.coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); A.data[:]=1; L=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
q=Y.copy(); 
for _ in range(10): q=L@q
cu=((Y-q)*Nh).sum(1)/.28; 
for _ in range(1): cu=.5*cu+.5*(L@cu)
cr=np.clip(at(cu),-1.5,1.5)
# alturas menudas (en unidades de la figura): fibra, bolitas de lana, costuras y puntadas
alt=.012*fz+.012*fh+.010*fin
alt=np.where(ama>.5,.016*fz+.012*fh+.016*fin,alt); cos_=np.zeros(len(ti)); hilo=np.zeros(len(ti))
def costura(dist,largo,mask,h=.05,paso=.62):   # surco con puntadas
    global alt,cos_,hilo
    g=np.exp(-(dist/.10)**2)*mask; alt=alt-h*g; p=np.exp(-(dist/.075)**2)*ss(.12,.3,np.abs(((largo/paso)%1)-.5)*1.0+.0)*mask; alt=alt+h*1.25*p; cos_+=g; hilo+=p
th=np.arctan2(x,-(y+52.5)); rad=np.hypot(x,y+52.5)
fal=(z<-1.5)&(z>-31)&(ax<22)&(ama<.5); hem=np.interp(th,np.linspace(-np.pi,np.pi,181),[ (lambda s:np.percentile(s,3) if len(s)>20 else -29.)(z[fal&(rad>9.5)&(np.abs(th-t)<.06)]) for t in np.linspace(-np.pi,np.pi,181)])
costura(z-(hem+1.5),th*rad,fal*(rad>9)*1.); costura(ax-37.4+.0*y,np.arctan2(z-19,y+51)*4,((ax<39)&(ax>35)&(z>8))*1.); costura(ax-10.6-.10*(z-20)*0,z,((z>12)&(ama<.4))*1.*.7)
costura(x+.0,z*.9+y*.5,((ama>.5)&(y>-49)&(z>21.5))*1.,.06)   # la costura de la nuca de la capucha
# borde de la capucha: vuelta cosida, a distancia del hueco
bo=distance_transform_edt(rel(mapa(ama))<.5); dB=bo[lle]/16.7*(T/2048); costura(dB-1.25,th*9+z*.8,(ama>.5)*1.,.045)
alt+=.05*ss(1.25,1.0,dB)*(ama>.5)
for k in range(5): alt=alt-.05*np.exp(-(((z-(-.2+k*1.35)+.35*np.sin(th*2+k*1.7)))/.14)**2)*faja   # vueltas de la faja
gr=ru3(P,.9,4,9); cue=np.clip(mano+bota,0,1); alt=np.where(cue>.5,-.045*np.exp(-(gr/.22)**2)+.012*fin,alt)
H=rel(mapa(alt)); H=gaussian_filter(H,.55); dens=16.7; gx=np.gradient(H,axis=1)*dens; gy=np.gradient(H,axis=0)*dens; k=1.15
nt[:,0]-=k*gx[lle]; nt[:,1]-=k*gy[lle]; nt=nor(nt)
# color: lana amarilla teñida a mano; paño negro parduzco; lino en las vendas; cuero viejo en guantes y botas
LIN=lambda c:np.array(c); neg=LIN([.205,.192,.185]); AM=LIN([.735,.505,.135]); fajaC=LIN([.175,.155,.150]); lino=LIN([.30,.275,.245]); cuero=LIN([.200,.150,.115])
c=neg+0*xr; mez=lambda c,q,m:c*(1-m[:,None])+q*m[:,None]
c=mez(c,neg*[.86,.88,.93],ss(-27,-31,z)*(1-venda)); c=mez(c,fajaC,faja); c=mez(c,lino,venda); c=mez(c,cuero,cue); c=mez(c,AM,ama)
mota=ru3(P,.28,2,11); tin=1+.075*gra+.05*med+.045*fz+.04*fh+.05*mota*(1-cue); c=c*np.clip(tin,.6,1.5)[:,None]
c=c*(1+np.array([.03,-.01,-.10])*np.clip(gra,-1.5,1.5)[:,None]*.5*ama[:,None])            # el tinte, más tostado por zonas
gas=np.clip(ss(.3,1.3,cr+.25*med)*np.where(ama>.5,.7,.42)+cos_*.12,0,1); c=c*(1-gas[:,None])+gas[:,None]*(c*[1.34,1.32,1.30]+[.03,.027,.022])   # lomos rozados
val=np.clip(ss(-.15,-1.1,cr),0,1); c*=(1-.34*val)[:,None]*np.where(ama[:,None]>.5,[1,.95,.86],1)**val[:,None]
c=c*(1-.45*np.clip(cos_,0,1))[:,None]+np.clip(hilo,0,1)[:,None]*np.where(ama[:,None]>.5,[.60,.40,.12],[.26,.235,.215])*.36
bajo=np.clip(ss(4.5,.3,z-hem)*fal*(rad>9)*(.55+.45*med)+ss(-40,-52,z)*(.6+.4*med)+ss(-34,-39,z)*.35*(.5+.5*med),0,1); c=c*(1-.34*bajo)[:,None]+(bajo*.05)[:,None]*np.array([.75,.68,.6])          # bajos mojados y con barro seco
sal=ss(.55,.95,bajo+.25*fin)*ss(.9,.5,bajo)*.0; c=c+sal[:,None]
c=c*(1-osc)[:,None]+osc[:,None]*.0015
ro=.94+.03*fin-.12*gas*(1-ama)-.14*bajo; ro=np.where(cue>.5,.62+.10*gr*.5-.16*gas+.1*fin*.4,ro); ro=np.clip(ro,.38,1); ro=np.where(osc>.5,1,ro); nt[osc>.6]=[0,0,1]
np.savez_compressed("mapas.npz",N=rel(mapa(nt)),C=rel(mapa(np.clip(c,0,1))),R=rel(mapa(ro))); np.savez("ligera.npz",X=Xl,N=nor(np.einsum("vij,vj->vi",Bi[:,:3,:3],Nl)),Y=Yl,F=Fl,U=u,W=b["W"],ama=d["ama"][:n0],osc=d["osc"][:n0]); print("ok",lle.mean().round(3),"mal",mal.mean())
