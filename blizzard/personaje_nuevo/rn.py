from base import *
limpio(); a,c=cargar(sys.argv[1]); 
for o in bpy.data.objects:
    if o.name.startswith(("Icosphere","espalda")): o.hide_render=True
cam=escena((620,780),14); pose(a,sys.argv[3],float(sys.argv[4])); 
V=[((0,-5,48),102,0),((0,-5,48),102,40)][:0]+[((0,-5,48),102,0),((0,-5,48),102,40),((0,-5,48),102,180),((0,-8,72),46,20),((0,-8,80),30,35),((0,-8,45),30,-10),((-15,-8,45),22,-50),((10,-14,8),22,35)]
i=int(sys.argv[5])
for k in range(i,int(sys.argv[6]),2): ver(cam,V[k][0],V[k][1],V[k][2],HERE+f"{sys.argv[2]}_{k}.jpg",6)
