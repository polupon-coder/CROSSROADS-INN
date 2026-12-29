from base import *
limpio(); a,c=cargar(); bpy.data.objects["Icosphere"].hide_render=True; cam=escena()
acc=sys.argv[1]; acc=None if acc=="rest" else acc
pose(a,acc,float(sys.argv[2])); bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); e=c.evaluated_get(dg); P=[e.matrix_world@v.co for v in e.data.vertices]; lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]; print("caja",lo,hi)
C=[(lo[i]+hi[i])/2 for i in range(3)]
for k,g in enumerate((0,40,180,140)): ver(cam,C,hi[2]-lo[2],g,HERE+f"r0_{sys.argv[1]}_{k}.jpg")
