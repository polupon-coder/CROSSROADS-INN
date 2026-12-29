from horno import *
from PIL import Image
import json,struct,bpy
P,info,pos,ESC=atlas(); fase=sys.argv[1]
def uvpx(n,U,Vv):  # unidades -> píxel del atlas
    x,y,w,h,g=pos[n]; i=info[n]; a=U/i["Lu"]*w; b=Vv/i["Lv"]*h; return (x+b,y+a) if False else ((x+b*1.0,y+a) if g else (x+a,y+b))
# al girar, w es el lado U y h el V en «pos» si no hay giro; con giro se guardaron cambiados
def lados(n): x,y,w,h,g=pos[n]; return (h,w) if g else (w,h)
def aPix(n,U,Vv):
    x,y,w,h,g=pos[n]; i=info[n]; lu,lv=lados(n); a=U/i["Lu"]*lu; b=Vv/i["Lv"]*lv; return (x+b,y+a) if g else (x+a,y+b)
if fase=="ao":
    from base import *
    from sim import obj
    limpio(); s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.samples=20; s.cycles.device="CPU"; w=bpy.data.worlds.new("w"); s.world=w; w.light_settings.distance=9; RES=1024
    im=bpy.data.images.new("ao",RES,RES,float_buffer=False); im.generated_color=(1,1,1,1); O=[]; T=pickle.load(open("trozos.pkl","rb"))
    for n in CF:
        p=P[n]; X=p["Y"]; f=caras(p); m=X.shape[1]; i=info[n]; cu=i["cu"]; 
        if p["corte"]: _,c,fi=p["corte"]; f=f[~((f[:,0]%m==c)&(f[:,0]//m>=fi))]
        r0,r1=i["fi"][0],i["fi"][-1]; f=f[(f[:,0]//m>=r0)&(f[:,1]//m<=r1)]; gir=normales(X,p)[1]>0; o=obj(n,X,f[:,::-1] if gir else f); ul=o.data.uv_layers.new(name="u"); uv=np.zeros((len(f)*4,2))
        for k in range(4):
            q=f[:,k]; col=q%m; kd=3-k if gir else k; fila=q//m; U=cu[col].copy()
            if p["cer"] and k>=2: U=np.where(col==0,cu[-1],U)
            a,b=aPix(n,U,i["cv"][fila]); uv[kd::4,0]=a/TAM; uv[kd::4,1]=1-b/TAM
        ul.data.foreach_set("uv",uv.reshape(-1).astype(np.float32)); O.append(o)
    for n,t in T.items():
        o=obj(n,t["Y"],t["F"]); ul=o.data.uv_layers.new(name="u"); u=t["uv"][t["F"]].reshape(-1,2).copy(); u[:,1]=1-u[:,1]; ul.data.foreach_set("uv",u.reshape(-1).astype(np.float32)); O.append(o)
    m=bpy.data.materials.new("m"); m.use_nodes=True; t=m.node_tree.nodes.new("ShaderNodeTexImage"); t.image=im; m.node_tree.nodes.active=t
    for o in O: o.data.materials.append(m); o.select_set(True)
    bpy.context.view_layer.objects.active=O[0]; bpy.ops.object.bake(type="AO",margin=4); im.filepath_raw=HERE+"ao.png"; im.file_format="PNG"; im.save(); print("ao listo"); sys.exit()
if fase=="trozos":
    from sim import obj
    from base import *
    T={}
    for n,obj_t in PIEL.items():
        p=P[n]; limpio(); o=obj(n,p["R"],p["F"]); bpy.context.view_layer.objects.active=o; o.select_set(True); md=o.modifiers.new("d","DECIMATE"); md.ratio=min(1,obj_t/(2*len(p["F"]))); bpy.ops.object.modifier_apply(modifier="d")
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(angle_limit=math.radians(75),island_margin=.02); bpy.ops.object.mode_set(mode="OBJECT")
        me=o.data; X=np.array([v.co for v in me.vertices]); Nn=np.array([v.normal for v in me.vertices]); F=np.array([q.vertices[:] for q in me.polygons]); uv=np.array([d.uv for d in me.uv_layers[0].data]); L=np.array([l.vertex_index for l in me.loops])
        x,y,w,h,g=pos[n]; uv=np.stack([(x+uv[:,0]*w)/TAM,(y+uv[:,1]*h)/TAM],1); k,inv=np.unique(np.concatenate([L[:,None],np.round(uv*TAM*4)],1),axis=0,return_index=True)[1:] if False else (None,None)
        cl=np.concatenate([L[:,None].astype(float),np.round(uv*TAM*4)],1); _,idx,inv=np.unique(cl,axis=0,return_index=True,return_inverse=True); Xn=X[L[idx]]; F2=inv.ravel().reshape(-1,3)
        from scipy.spatial import cKDTree
        q=cKDTree(p["R"][0]).query(Xn)[1]; T[n]=dict(X=Xn,N=Nn[L[idx]],F=F2,uv=uv[idx],W=p["W"][0][q],Y=p["Y"][0][q]); print(n,len(F2),len(Xn))
    pickle.dump(T,open("trozos.pkl","wb")); sys.exit()
# ── mapas y malla ──
pickle.dump(pos,open('pos.pkl','wb'))
T=pickle.load(open("trozos.pkl","rb")); NM=np.zeros((TAM,TAM,3),np.float32); NM[...,2]=1; CO=np.zeros((TAM,TAM,3),np.float32); RO=np.full((TAM,TAM),.9,np.float32)
NEG=np.array([.215,.206,.205]); AMA=np.array([.725,.515,.125]); TON={"negra":NEG,"pantalon":NEG*[.90,.90,.93],"faja":NEG*[.80,.79,.80],"venda":NEG*[1.16,1.10,1.05],"amarilla":AMA,"piel":NEG*[.74,.72,.72],"cuero":NEG*[.78,.70,.64],"hueco":np.array([.004,.004,.006])}
VX,VN,VU,VW,TR=[],[],[],[],[]; base=0
for kk,n in enumerate(CF):
    p=P[n]; i=info[n]; fi,ci,cu,cv=i["fi"],i["ci"],i["cu"],i["cv"]; X=p["R"]; Xc=np.concatenate([X,X[:,:1]],1) if p["cer"] else X; Wc=np.concatenate([p["W"],p["W"][:,:1]],1) if p["cer"] else p["W"]; nr,nc=len(fi),len(ci)
    _,sg=normales(X,p); L=Xc[np.ix_(fi,ci)]; hueco=np.zeros((nr-1,nc-1),bool)
    if p["corte"]: c=p["corte"][1]; hueco[fi[:-1]>=p["corte"][2],list(ci).index(c)]=True
    id_=np.arange(nr*nc).reshape(nr,nc); tris=[]
    for r in range(nr-1):
        for c in range(nc-1):
            if hueco[r,c]: continue
            A,B,C_,D_=id_[r,c],id_[r,c+1],id_[r+1,c+1],id_[r+1,c]; t=[(A,D_,C_),(A,C_,B)]; tris+=t if sg<0 else [(a,c2,b) for a,b,c2 in t]
    # (orden de giro: se comprueba contra la normal fina)
    tris=np.array(tris); Lf=L.reshape(-1,3); fn=np.cross(Lf[tris[:,1]]-Lf[tris[:,0]],Lf[tris[:,2]]-Lf[tris[:,0]]); nm,_=normales(X,p); nmc=np.concatenate([nm,nm[:,:1]],1) if p["cer"] else nm; Nf=nmc[np.ix_(fi,ci)].reshape(-1,3)
    if np.median((fn*Nf[tris[:,0]]).sum(1))<0: tris=tris[:,[0,2,1]]; fn=-fn
    U,Vv=np.meshgrid(cu[ci],cv[fi]); a,b=aPix(n,U,Vv); uvL=np.stack([a,b],-1).reshape(-1,2)/TAM; WL=Wc[np.ix_(fi,ci)].reshape(nr*nc,-1); ex,eu,ew,et=[],[],[],[]; m0=nr*nc
    def solapa_(linea,dentro,dist,gir):
        global ex
        k0=m0+len(ex); B_=Lf[linea]; d=nor(B_-Lf[dentro]); nn=Nf[linea]; e=p["esp"]; P1=B_-nn*e*.9+d*.06; P2=B_-d*np.minimum(dist,np.linalg.norm(B_-Lf[dentro],axis=1)*.95)[:,None]-nn*e; q=len(linea)
        ex+=list(P1)+list(P2); t=np.minimum(dist/np.maximum(np.linalg.norm(B_-Lf[dentro],axis=1),1e-6),.95)[:,None]; eu.extend(list(uvL[linea]*.88+uvL[dentro]*.12)+list(uvL[linea]*(1-t)+uvL[dentro]*t)); ew.extend(list(WL[linea])*2)
        for k in range(q-1):
            for a_,b_ in ((np.array([linea[k],linea[k+1]]),np.array([k0+k,k0+k+1])),(np.array([k0+k,k0+k+1]),np.array([k0+q+k,k0+q+k+1]))): 
                x0,x1,y0,y1=a_[0],a_[1],b_[0],b_[1]; et.extend([(x0,x1,y1),(x0,y1,y0)] if gir else [(x0,y1,x1),(x0,y0,y1)])
    for q in CF[n][2]:
        dd=np.full(500,1.6 if q=='abajo' else .95)
        if q=="abajo":
            if p["corte"]: c=list(ci).index(p["corte"][1]); tr=[id_[-1,:c+1],id_[-1,c+1:]]; de=[id_[-2,:c+1],id_[-2,c+1:]]
            else: tr=[id_[-1]]; de=[id_[-2]]
            for x_,y_ in zip(tr,de): solapa_(x_,y_,dd[:len(x_)],None)
        r0_=np.where(fi>=(int(np.argmax(np.linalg.norm(X[:,0]-X[:,-1],axis=1)>.12))-1 if n=="capucha" else 0))[0]
        if q=="izq": solapa_(id_[r0_,0],id_[r0_,1],dd[:len(r0_)],None)
        if q=="der": solapa_(id_[r0_,-1],id_[r0_,-2],dd[:len(r0_)],None)
        if q=="corte": c=list(ci).index(p["corte"][1]); r=np.where(fi>=p["corte"][2])[0]; solapa_(id_[r,c],id_[r,c-1],dd[:len(r)],None); solapa_(id_[r,c+1],id_[r,c+2],dd[:len(r)],None)
    if ex:
        et=np.array(et); allX=np.concatenate([Lf,np.array(ex)]); # giro: la normal del dobladillo mira hacia fuera del borde
        F1=np.cross(allX[et[:,1]]-allX[et[:,0]],allX[et[:,2]]-allX[et[:,0]])
        # tramo a tramo: el canto mira hacia «d», la vuelta mira hacia -n
        cen=allX[et].mean(1); from scipy.spatial import cKDTree; j=cKDTree(Lf).query(cen)[1]; inte=np.array([Lf[id_[min(max(q//nc,1),nr-2),min(max(q%nc,1),nc-2)]] for q in j]); ref=(cen-inte); ref=nor(ref-0)*.6-Nf[j]*.8; mal=(F1*ref).sum(1)<0; et[mal]=et[mal][:,[0,2,1]]; tris=np.concatenate([tris,et]); 
    else: allX=Lf
    fn=np.cross(allX[tris[:,1]]-allX[tris[:,0]],allX[tris[:,2]]-allX[tris[:,0]]); Nl=np.zeros_like(allX); [np.add.at(Nl,tris[:,k],fn) for k in range(3)]
    if p["cer"]: s_=Nl[id_[:,0]]+Nl[id_[:,-1]]; Nl[id_[:,0]]=s_; Nl[id_[:,-1]]=s_
    Nl=nor(np.nan_to_num(Nl)); Nl[np.linalg.norm(Nl,axis=1)<.5]=[0,0,1]; VX.append(allX); VN.append(Nl); VU.append(np.concatenate([uvL]+([np.array(eu)] if ex else []))); VW.append(np.concatenate([WL]+([np.array(ew)] if ex else []))); TR.append(tris+base); base+=len(allX)
    # píxeles
    lu,lv=lados(n); mg=3; pu=(np.arange(-mg,lu+mg)+.5)/lu*i["Lu"]; pv=(np.arange(-mg,lv+mg)+.5)/lv*i["Lv"]; 
    pad=6; idxc=np.arange(-pad,Xc.shape[1]-1+pad+1); m1=X.shape[1]; Xp=X[:,idxc%m1] if p["cer"] else X[:,np.clip(idxc,0,m1-1)]
    cu_=cu; ccol=np.interp(np.clip(pu,0,i["Lu"]),cu_,np.arange(len(cu_))); crow=np.interp(np.clip(pv,0,i["Lv"]),cv,np.arange(len(cv)))
    if p["cer"]: ccol=np.where(pu<0,(pu/ i["Lu"])*m1,np.where(pu>i["Lu"],m1+(pu-i["Lu"])/i["Lu"]*m1,ccol))
    RR,CC=np.meshgrid(crow,ccol+pad,indexing="ij"); Pp=np.stack([map_coordinates(Xp[...,q],[RR,CC],order=3,mode="nearest") for q in range(3)],-1)
    UU,VV_=np.meshgrid(pu,pv); rng=np.random.default_rng(100+kk); h,ros,cos=alturas(n,p,UU,VV_,i["Lu"],i["Lv"],ESC*i["de"],rng); 
    def nrm(Q): 
        gu=np.gradient(Q,axis=1); gv=np.gradient(Q,axis=0); return nor(np.cross(gu,gv))
    n0=nrm(Pp); s2=np.sign(np.median((n0*nmc[np.clip(np.round(RR).astype(int),0,X.shape[0]-1),np.clip(np.round(CC-pad).astype(int),0,nmc.shape[1]-1)]).sum(-1))); n0=n0*s2; nh=nrm(Pp+n0*h[...,None])*s2; bad=~np.isfinite(nh).all(-1)|(np.linalg.norm(nh,axis=-1)<.5); nh[bad]=n0[bad]
    uc,vr=cu[ci],cv[fi]; ic=np.clip(np.searchsorted(uc,pu,side="right")-1,0,nc-2); ir=np.clip(np.searchsorted(vr,pv,side="right")-1,0,nr-2); fa=np.clip((pu-uc[ic])/(uc[ic+1]-uc[ic]),0,1); fb=np.clip((pv-vr[ir])/(vr[ir+1]-vr[ir]),0,1)
    IR,IC=np.meshgrid(ir,ic,indexing="ij"); FB,FA=np.meshgrid(fb,fa,indexing="ij"); NLg=Nl[:nr*nc].reshape(nr,nc,3); A,B,C_,D_=[L[IR+x,IC+y] for x,y in((0,0),(0,1),(1,1),(1,0))]; nA,nB,nC,nD=[NLg[IR+x,IC+y] for x,y in((0,0),(0,1),(1,1),(1,0))]
    t1=(FB>=FA)[...,None]; Pu=np.where(t1,C_-D_,B-A); Pv=np.where(t1,D_-A,C_-B); fa_,fb_=FA[...,None],FB[...,None]; N_=nor(np.where(t1,nA*(1-fb_)+nD*(fb_-fa_)+nC*fa_,nA*(1-fa_)+nB*(fa_-fb_)+nC*fb_))
    g=pos[n][4]; S=nor(Pv if g else Pu); Tt=nor(Pu if g else Pv); MM=np.stack([S,Tt,N_],-1); det=np.linalg.det(MM); mm=np.where((np.abs(det)>.05)[...,None],np.einsum("...ij,...j->...i",np.linalg.inv(np.where((np.abs(det)>.05)[...,None,None],MM,np.eye(3))),nh),[0,0,1.]); mm[...,2]=np.maximum(mm[...,2],.15); mm=nor(mm)
    # curvatura: crestas gastadas, fondos oscuros
    Hs=((gaussian_filter(Pp,(ESC*.7,ESC*.7,0))-Pp)*n0).sum(-1); cr=np.clip(-Hs/.10,-1,1); k_=ESC*i["de"]; mo=("reflect","wrap") if p["cer"] else "reflect"; am=ruido(h.shape,(4*k_,4*k_),rng,mo); fib=ruido(h.shape,(1.6*k_,.05*k_),rng,mo)*.6+ruido(h.shape,(.05*k_,1.2*k_),rng,mo)*.6; pol_=np.clip(ruido(h.shape,(1.2*k_,1.2*k_),rng,mo)*.4+am*.3,0,1)
    ama=p["tela"]=="amarilla"; c0=TON[p["tela"]]; bajo=0
    if n=="faldon": bajo=ss(.72,1,VV_/i["Lv"])
    if n.startswith("pantalon"): bajo=ss(.6,1,VV_/i["Lv"])*.7
    lum=1+.055*am+.045*fib+.09*cr*(1 if not ama else .6)-.10*np.clip(-cr,0,1); c=c0*lum[...,None]; gas=np.clip(ros*(.5+.5*pol_)*.55+np.clip(cr,0,1)*.12*pol_,0,1)[...,None]; c=c*(1-gas)+(c0*1.45+[.02,.018,.015])*gas if not ama else c*(1-gas)+np.minimum(c0*1.16+[.03,.04,.05],1)*gas
    c=c*(1+.16*bajo*pol_)[...,None]; c=c+cos[...,None]*(c0*.35+.01)
    if ama: c=c*(1-np.array([.0,.05,.10])*np.clip(-am*.5,0,1)[...,None])
    ro=np.clip((.74 if p['tela']=='cuero' else .93)+.05*am*.5-.10*gas[...,0]+.04*fib*.5,.6,1)
    x,y,w,hh,g=pos[n]
    def pega(D,v): 
        v=np.swapaxes(v,0,1) if g else v; D[y-mg:y-mg+v.shape[0],x-mg:x-mg+v.shape[1]]=v
    pega(NM,np.stack([mm[...,0],-mm[...,1],mm[...,2]],-1)); pega(CO,np.clip(c,0,1)); pega(RO,ro)
for n,t in T.items():
    x,y,w,h,g=pos[n]; rng=np.random.default_rng(len(n)); sh=(h+6,w+6); k=ESC; hh=.012*ruido(sh,(.10*k,.10*k),rng)+.008*ruido(sh,(.5*k,.5*k),rng); gx=np.gradient(hh,axis=1)*k*.6; gy=np.gradient(hh,axis=0)*k*.6; NM[y-3:y+h+3,x-3:x+w+3]=nor(np.stack([-gx,gy,np.ones(sh)],-1)); am=ruido(sh,(1.5*k,1.5*k),rng); tn="hueco" if n=="hueco" else "piel"; CO[y-3:y+h+3,x-3:x+w+3]=TON[tn]*(1+.07*am+.05*ruido(sh,(.1*k,.1*k),rng))[...,None]; RO[y-3:y+h+3,x-3:x+w+3]=1 if n=="hueco" else np.clip((.66 if n[0]=="b" else .74)+.06*am,.45,1)
    VX.append(t["X"]); VN.append(t["N"]); VU.append(t["uv"]); VW.append(t["W"]); TR.append(t["F"]+base); base+=len(t["X"])
VX,VN,VU,VW,TR=[np.concatenate(q) for q in (VX,VN,VU,VW,TR)]; print("vértices",len(VX),"triángulos",len(TR))
Image.fromarray(np.uint8(np.clip(NM*.5+.5,0,1)*255+.5)).save("t_normal.png"); Image.fromarray(np.uint8(CO*255+.5)).save("t_color.png"); np.save("ro.npy",RO); pickle.dump(dict(X=VX,N=VN,U=VU,W=VW,T=TR),open("baja.pkl","wb"))
