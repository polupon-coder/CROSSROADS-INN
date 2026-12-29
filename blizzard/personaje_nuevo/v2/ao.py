import sys; sys.path.insert(0,"/tmp/claude-0/s/850596906556/scratchpad/bl")
from base import *
import numpy as np, pickle
d=pickle.load(open("tela.pkl","rb")); b=np.load("base.npz"); V=d["Y"]; nF=len(b["F"]); F=d["F"]; limpio(); s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.samples=24; s.cycles.device="CPU"; w=bpy.data.worlds.new("w"); s.world=w; w.light_settings.distance=14
uv=np.load("uv1.npy")   # (caras finas,3,2)
me=bpy.data.meshes.new("t"); me.from_pydata(V.tolist(),[],F.tolist()); me.shade_smooth(); o=bpy.data.objects.new("t",me); s.collection.objects.link(o); ul=me.uv_layers.new(name="u"); ul.data.foreach_set("uv",uv.reshape(-1).astype(np.float32))
im=bpy.data.images.new("ao",1024,1024); im.generated_color=(1,1,1,1); m=bpy.data.materials.new("m"); m.use_nodes=True; t=m.node_tree.nodes.new("ShaderNodeTexImage"); t.image=im; m.node_tree.nodes.active=t; me.materials.append(m); o.select_set(True); bpy.context.view_layer.objects.active=o
bpy.ops.object.bake(type="AO",margin=6); im.filepath_raw="ao.png"; im.file_format="PNG"; im.save(); print("ao listo")
