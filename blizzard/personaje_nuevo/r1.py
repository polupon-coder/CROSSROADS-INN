from base import *
limpio(); a,c=cargar(); bpy.data.objects["Icosphere"].hide_render=True; cam=escena((700,700),16); pose(a,None,0)
V=[("cap",(0,-52,32),30,25,0),("cap2",(0,-52,32),30,150,35),("pecho",(0,-52,12),36,15,5),("faldon",(0,-52,-20),44,-30,5),("pie",(12,-55,-44),22,30,20),("mano",(42,-52,18),18,10,10)]
i=int(sys.argv[1])
for n,ce,al,an,el in V[i::2]: ver(cam,ce,al,an,HERE+f"r1_{n}.jpg",el)
