import json,struct,pickle,numpy as np,io
from PIL import Image, ImageFilter
b=open("/home/user/CROSSROADS-INN/blizzard/modelos/personaje.glb","rb").read(); n=struct.unpack("<I",b[12:16])[0]; j=json.loads(b[20:20+n]); BIN=b[20+n+8:]
d=pickle.load(open("baja.pkl","rb")); G=list(np.load("orig.npz")["G"]); X,N,U,W,T=d["X"],d["N"],d["U"],d["W"],d["T"]
nombres=[j["nodes"][k]["name"] for k in j["skins"][0]["joints"]]; W=W[:,[G.index(x) if x in G else 0 for x in nombres]]*np.array([x in G for x in nombres])
ord_=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,ord_,1); w4/=w4.sum(1,keepdims=True); q=np.round(w4*255).astype(int); q[:,0]+=255-q.sum(1)
# de Blender (z arriba) a glTF (y arriba): el nodo original no lleva giro; la malla de rejilla ya se midió en mundo Blender
a0=j["accessors"][0]; bv=j["bufferViews"][a0["bufferView"]]; o0=bv.get("byteOffset",0)+a0.get("byteOffset",0); P0=np.frombuffer(BIN,"<f4",a0["count"]*3,o0).reshape(-1,3) if not bv.get("byteStride") else np.stack([np.frombuffer(BIN,"<f4",3,o0+k*bv["byteStride"]) for k in range(a0["count"])])
V0=np.load("orig.npz")["V"]; Mx,res,_,_=np.linalg.lstsq(np.c_[V0,np.ones(len(V0))],P0,rcond=None); print("ajuste",np.abs(np.c_[V0,np.ones(len(V0))]@Mx-P0).max(),"\n",Mx.round(4))
P=(np.c_[X,np.ones(len(X))]@Mx).astype("<f4"); No=N@np.linalg.inv(Mx[:3]).T; Lo=np.linalg.norm(No,axis=1,keepdims=True); malo=~(Lo[:,0]>1e-6); print("normales nulas",malo.sum(),X[malo][:4].round(1).tolist()); No=np.where(malo[:,None],[0,1,0],No/np.where(malo[:,None],1,Lo))
ao=np.asarray(Image.open("ao.png").convert("L").resize((2048,2048),Image.BICUBIC)).astype(float)/255; ao=np.asarray(Image.fromarray(np.uint8(ao*255)).filter(ImageFilter.GaussianBlur(1.5))).astype(float)/255
ao=ao.copy()
for n_,mi in (("esclavina",.62),("capucha",.45),("delantero",.5)): x_,y_,w_,h_,_g=pickle.load(open("pos.pkl","rb"))[n_]; z_=ao[y_-3:y_+h_+3,x_-3:x_+w_+3]; ao[y_-3:y_+h_+3,x_-3:x_+w_+3]=mi+(1-mi)*z_
c=np.asarray(Image.open("t_color.png")).astype(float)/255; vac=c.max(-1)==0; k=np.clip(ao*1.12,0,1)[...,None]; c2=c*(.52+.48*k); 
# relleno de los huecos del atlas (sin bordes negros al alejarse)
from scipy.ndimage import distance_transform_edt
i=distance_transform_edt(vac,return_distances=False,return_indices=True); c2=c2[i[0],i[1]]
ro=np.load("ro.npy"); orm=np.stack([np.clip(ao*1.1,0,1),ro,np.zeros_like(ro)],-1)
def jpg(a,q,t=None,sub=0):
    im=Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5)); im=im.resize((t,t),Image.LANCZOS) if t else im; f=io.BytesIO(); im.save(f,"JPEG",quality=q,subsampling=sub,optimize=True); return f.getvalue()
nm=np.asarray(Image.open("t_normal.png")).astype(float)/255
def arch(f,q,s): o=io.BytesIO(); Image.open(f).save(o,"JPEG",quality=q,subsampling=s,optimize=True); return o.getvalue()
IM=[jpg(c2,88,None,2),jpg(nm,80),jpg(orm,82,1024,2),arch("c_color.png",86,2),arch("c_normal.png",84,0)]; print("imagenes KB",[len(x)//1024 for x in IM])
A=j["accessors"]; Bv=j["bufferViews"]; usados=set(range(len(A)))-set(range(6)); nb=bytearray(); nbv=[]; mapa={}
def mete(bs,tgt=None):
    while len(nb)%4: nb.append(0)
    v=dict(buffer=0,byteOffset=len(nb),byteLength=len(bs)); 
    if tgt: v["target"]=tgt
    nb.extend(bs); nbv.append(v); return len(nbv)-1
viejas={Bv_i for a in (A[k] for k in usados) for Bv_i in [a["bufferView"]]}
for v in sorted(viejas):
    o=Bv[v]; s=o.get("byteOffset",0); z=dict(o); mapa[v]=mete(BIN[s:s+o["byteLength"]]); nbv[mapa[v]].update({k:o[k] for k in("byteStride","target") if k in o})
for k in usados: A[k]["bufferView"]=mapa[A[k]["bufferView"]]
def acc(k,arr,ct,ty,norm=False,tgt=34962):
    a=dict(bufferView=mete(arr.tobytes(),tgt),componentType=ct,type=ty,count=len(arr)); 
    if norm: a["normalized"]=True
    if k==0: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
    A[k]=a
T=T.reshape(-1); acc(0,P,5126,"VEC3"); acc(1,ord_.astype("u1"),5121,"VEC4"); acc(2,q.astype("u1"),5121,"VEC4",True); acc(3,No.astype("<f4"),5126,"VEC3"); acc(4,U.astype("<f4"),5126,"VEC2"); acc(5,T.astype("<u2") if len(X)<65536 else T.astype("<u4"),5123 if len(X)<65536 else 5125,"SCALAR",False,34963)
j["images"]=[dict(bufferView=mete(x),mimeType="image/jpeg") for x in IM]; j["textures"]=[dict(sampler=0,source=k) for k in range(5)]
j["materials"]=[dict(name="tela",doubleSided=True,normalTexture=dict(index=1),occlusionTexture=dict(index=2),pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2),metallicFactor=0,roughnessFactor=1)),dict(name='capa',doubleSided=True,normalTexture=dict(index=4),pbrMetallicRoughness=dict(baseColorTexture=dict(index=3),metallicFactor=0,roughnessFactor=1))]
O=np.load("orig.npz"); V1,F1,W1=O["V"],O["F"],O["W"][:,[G.index(x) if x in G else 0 for x in nombres]]*np.array([x in G for x in nombres]); se=(V1[:,2]>1)&(V1[:,2]<29)&(V1[:,1]>-56)&(np.abs(V1[:,0])<19); fe=F1[se[F1].all(1)]; us,fi_=np.unique(fe,return_inverse=True); fv=fi_.reshape(-1,3); fn=np.cross(V1[us][fv[:,1]]-V1[us][fv[:,0]],V1[us][fv[:,2]]-V1[us][fv[:,0]]); ne=np.zeros((len(us),3)); [np.add.at(ne,fv[:,k],fn) for k in range(3)]
kk,iv=np.unique(np.round(V1[us],3),axis=0,return_inverse=True); iv=iv.ravel(); ns=np.zeros((len(kk),3)); np.add.at(ns,iv,ne); ne=ns[iv]; ne/=np.maximum(np.linalg.norm(ne,axis=1,keepdims=True),1e-9); ne=ne@np.linalg.inv(Mx[:3]).T
oe=np.argsort(-W1[us],1)[:,:4]; we=np.take_along_axis(W1[us],oe,1); we/=we.sum(1,keepdims=True); qe=np.round(we*255).astype(int); qe[:,0]+=255-qe.sum(1)
A.extend([None]*6); z=len(A)-6; acc(z+5,np.zeros((len(us),2),'<f4'),5126,'VEC2'); acc(z,((np.c_[V1[us],np.ones(len(us))]@Mx)).astype("<f4"),5126,"VEC3"); A[z]["min"]=P0.min(0).tolist(); A[z]["max"]=P0.max(0).tolist(); acc(z+1,oe.astype("u1"),5121,"VEC4"); acc(z+2,qe.astype("u1"),5121,"VEC4",True); acc(z+3,ne.astype("<f4"),5126,"VEC3"); acc(z+4,fi_.ravel().astype("<u2"),5123,"SCALAR",False,34963)
j["meshes"].append(dict(primitives=[dict(attributes=dict(POSITION=z,JOINTS_0=z+1,WEIGHTS_0=z+2,NORMAL=z+3,TEXCOORD_0=z+5),indices=z+4,material=1)])); nc=next(k for k,x in enumerate(j["nodes"]) if x.get("name")=="cuerpo"); pa=next(x for x in j["nodes"] if nc in x.get("children",[])) if any(nc in x.get("children",[]) for x in j["nodes"]) else j["scenes"][0]; nn_=dict(j["nodes"][nc]); nn_.update(name="espalda",mesh=len(j["meshes"])-1); j["nodes"].append(nn_); (pa["children"] if "children" in pa else pa["nodes"]).append(len(j["nodes"])-1); print("espalda",len(us))
j["bufferViews"]=nbv
while len(nb)%4: nb.append(0)
j["buffers"]=[dict(byteLength=len(nb))]; js=json.dumps(j,separators=(",",":")).encode(); js+=b" "*(-len(js)%4)
open("nuevo.glb","wb").write(struct.pack("<4sII",b"glTF",2,28+len(js)+len(nb))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(nb),b"BIN\0")+bytes(nb)); print("glb KB",(28+len(js)+len(nb))//1024)
