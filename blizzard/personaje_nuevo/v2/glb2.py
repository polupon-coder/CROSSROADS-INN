import json,struct,numpy as np,io
from PIL import Image, ImageFilter
b=open("/home/user/CROSSROADS-INN/blizzard/modelos/personaje.glb","rb").read(); n=struct.unpack("<I",b[12:16])[0]; j=json.loads(b[20:20+n]); BIN=b[20+n+8:]; A=j["accessors"]; Bv=j["bufferViews"]
pr=j["meshes"][0]["primitives"][0]["attributes"]; q=np.load("base.npz"); L=np.load("ligera.npz"); inv=q["inv"]; V=q["V"]
def lee(k): a=A[k]; v=Bv[a["bufferView"]]; o=v.get("byteOffset",0)+a.get("byteOffset",0); s=v.get("byteStride",12); return np.stack([np.frombuffer(BIN,"<f4",3,o+i*s) for i in range(a["count"])])
P0=lee(pr["POSITION"])
from scipy.spatial import cKDTree
Mx,_,_,_=np.linalg.lstsq(np.c_[V,np.ones(len(V))],P0,rcond=None) if len(V)==len(P0) else (None,)*4
e=np.abs(np.c_[V,np.ones(len(V))]@Mx-P0).max(); print("ajuste",e); assert e<1e-2
P=(np.c_[L["X"][inv],np.ones(len(V))]@Mx).astype("<f4"); N=L["N"][inv]@np.linalg.inv(Mx[:3]).T; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); N=N.astype("<f4")
m=np.load("mapas.npz"); ao=np.asarray(Image.open("ao.png").convert("L").resize((2048,2048),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
C=m["C"][::-1]*(.50+.50*np.clip(ao*1.12,0,1))[...,None]; NM=m["N"][::-1]*.5+.5; R=m["R"][::-1]
def jpg(a,c,t=None,s=0):
    i=Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5)); i=i.resize((t,t),Image.LANCZOS) if t else i; f=io.BytesIO(); i.save(f,"JPEG",quality=c,subsampling=s,optimize=True); return f.getvalue()
IM=[jpg(C,87,None,2),jpg(NM,82),jpg(np.stack([np.clip(ao*1.08,0,1),R,0*R],-1),82,1024,2),open("capa_color.jpg","rb").read(),open("capa_normal.jpg","rb").read()]; print("KB",[len(x)//1024 for x in IM])
quita={im["bufferView"] for im in j["images"]}|{A[pr[k]]["bufferView"] for k in ("POSITION","NORMAL")}; nb=bytearray(); nv=[]; mp={}
def mete(x,**k):
    while len(nb)%4: nb.append(0)
    nv.append(dict(buffer=0,byteOffset=len(nb),byteLength=len(x),**k)); nb.extend(x); return len(nv)-1
for i,v in enumerate(Bv):
    if i in quita: continue
    o=v.get("byteOffset",0); mp[i]=mete(BIN[o:o+v["byteLength"]],**{k:v[k] for k in("byteStride","target") if k in v})
for k,a in enumerate(A):
    if k in (pr["POSITION"],pr["NORMAL"]): continue
    a["bufferView"]=mp[a["bufferView"]]
A[pr["POSITION"]]=dict(bufferView=mete(P.tobytes(),target=34962),componentType=5126,type="VEC3",count=len(P),min=P.min(0).tolist(),max=P.max(0).tolist()); A[pr["NORMAL"]]=dict(bufferView=mete(N.tobytes(),target=34962),componentType=5126,type="VEC3",count=len(P))
A+= [dict(bufferView=mete(np.zeros((3,3),"<f4").tobytes(),target=34962),componentType=5126,type="VEC3",count=3,min=[0,0,0],max=[0,0,0]),dict(bufferView=mete(np.zeros((3,2),"<f4").tobytes(),target=34962),componentType=5126,type="VEC2",count=3)]
sam=dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497); j["samplers"]=[sam,dict(sam,wrapS=33071,wrapT=33071)]; j["images"]=[dict(bufferView=mete(x),mimeType="image/jpeg") for x in IM]; j["textures"]=[dict(sampler=int(i>2),source=i) for i in range(5)]
j["materials"]=[dict(name="tela",doubleSided=True,normalTexture=dict(index=1),occlusionTexture=dict(index=2),pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2),metallicFactor=0,roughnessFactor=1)),dict(name="capa",doubleSided=True,normalTexture=dict(index=4),pbrMetallicRoughness=dict(baseColorTexture=dict(index=3),metallicFactor=0,roughnessFactor=1))]
j["meshes"][0]["primitives"][0]["material"]=0; j["meshes"].append(dict(primitives=[dict(attributes=dict(POSITION=len(A)-2,TEXCOORD_0=len(A)-1),material=1)])); j["nodes"].append(dict(name="telaCapa",mesh=len(j["meshes"])-1)); j["scenes"][j.get("scene",0)]["nodes"].append(len(j["nodes"])-1); j["bufferViews"]=nv
while len(nb)%4: nb.append(0)
j["buffers"]=[dict(byteLength=len(nb))]; js=json.dumps(j,separators=(",",":")).encode(); js+=b" "*(-len(js)%4); T=28+len(js)+len(nb)
open("personaje_n.glb","wb").write(struct.pack("<4sII",b"glTF",2,T)+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(nb),b"BIN\0")+bytes(nb)); print("glb KB",T//1024)
