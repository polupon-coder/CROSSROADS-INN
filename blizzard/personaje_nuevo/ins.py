import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
for f in ("personaje","capa"):
    try: bpy.ops.import_scene.gltf(filepath=f"/home/user/CROSSROADS-INN/blizzard/modelos/{f}.glb")
    except Exception as e: print("ERR",f,str(e)[-400:])
for o in bpy.data.objects:
    print(o.name,o.type,[round(x,2) for x in o.dimensions],[round(x,2) for x in o.location],o.parent and o.parent.name, len(o.data.vertices) if o.type=="MESH" else "", [m.name for m in o.data.materials] if o.type=="MESH" else [ (b.name,[round(c,2) for c in b.head_local]) for b in o.data.bones] if o.type=="ARMATURE" else "")
print([ (a.name,tuple(a.frame_range)) for a in bpy.data.actions])
print([(i.name,tuple(i.size)) for i in bpy.data.images])
