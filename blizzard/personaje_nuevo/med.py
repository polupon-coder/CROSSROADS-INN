import bpy
import numpy as np, math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
d=np.load("orig.npz"); V=d["V"]; F=d["F"]; C=d["col"]
b=BVHTree.FromPolygons([tuple(v) for v in V],[tuple(f) for f in F],epsilon=0)
def rad(cx,cy,z,th,R):
    dx=math.sin(th); dy=-math.cos(th); h=b.ray_cast(Vector((cx+dx*R,cy+dy*R,z)),Vector((-dx,-dy,0)),R)
    return -1 if h[0] is None else R-h[3]
print("torso/falda radios por z (th 0=frente, 45..)")
for z in range(30,-36,-3): print(z,[round(rad(0,-52,z,math.radians(t),10.2 if z>10 else 40),1) for t in range(0,360,30)])
print("piernas x=7.3"); 
for z in (-26,-28,-30,-32,-34,-36,-38,-40,-42,-44,-46): cx=7.3+max(0,(-25-z))*.085; print(z,round(cx,1),[round(rad(cx,-52,z,math.radians(t),12 if t in(0,45,90,135,180) else min(12,cx-.1)),1) for t in range(0,360,45)])
print("brazo (eje z=20.2..19,y=-50.3)")
for x in (8,9,10,11,12,15,18,21,24,27,30,33,35,36,37,38,39,40):
    r=[]
    for t in range(0,360,45):
        a=math.radians(t); dy,dz=-math.sin(a),math.cos(a); zc=21.3-(x-9)*.09; h=b.ray_cast(Vector((x,-50.8+dy*14,zc+dz*14)),Vector((0,-dy,-dz)),14); r.append(-1 if h[0] is None else round(14-h[3],1))
    print(x,r)
am=(C[:,0]>C[:,2]*1.6)&(C[:,0]>.12); P=V[am]; print("amarillo",am.sum(),P.min(0),P.max(0))
for t in range(0,360,20):
    a=math.atan2; th=np.degrees(np.arctan2(P[:,0],-(P[:,1]+52)))%360; s=np.abs((th-t+180)%360-180)<8; q=P[s]; print(t, "zmin",q[:,2].min().round(1) if len(q) else None, "r",np.hypot(q[:,0],q[:,1]+52).max().round(1) if len(q) else None, end=" | ")
osc=(C.max(1)<.02)&(V[:,2]>24); print("\nhueco",osc.sum(),V[osc].min(0),V[osc].max(0))
