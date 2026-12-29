from base import *
import pickle, numpy as np
from prendas import caras
limpio(); cam=escena((620,780),10); P=pickle.load(open(sys.argv[1],"rb")); clave=sys.argv[4] if len(sys.argv)>4 else "X"
COL={"negra":(.05,.05,.055,1),"pantalon":(.04,.04,.045,1),"faja":(.035,.035,.04,1),"amarilla":(.55,.3,.04,1),"venda":(.06,.057,.055,1),"cuero":(.05,.04,.035,1),"piel":(.04,.04,.042,1),"hueco":(.0005,.0005,.0006,1)}
for n,p in P.items():
    me=bpy.data.meshes.new(n); me.from_pydata(p[clave].reshape(-1,3).tolist(),[],(p['F'].tolist() if 'F' in p else caras(p).tolist())); 
    for q in me.polygons: q.use_smooth=True
    o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o); m=bpy.data.materials.new(n); m.use_nodes=True; m.node_tree.nodes["Principled BSDF"].inputs[0].default_value=COL[p["tela"]]; m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value=.8; me.materials.append(m)
if clave=="X": a,c=cargar(); c.hide_render=False; bpy.data.objects["Icosphere"].hide_render=True; pose(a,None,0); c.location=(0,.0,0); c.scale=(.985,)*3; c.hide_render=True
V=[((0,-52,-5),100,0),((0,-52,-5),100,40),((0,-52,-5),100,180),((0,-52,18),44,20)]
if clave!="X": V=[((0,-5,48),102,0),((0,-5,48),102,40),((0,-5,48),102,180),((0,-8,72),46,20)]
i=int(sys.argv[3])
for k in range(i,4,2): ver(cam,V[k][0],V[k][1],V[k][2],HERE+f"{sys.argv[2]}_{k}.jpg",6)
