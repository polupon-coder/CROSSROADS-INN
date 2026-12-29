import bpy,sys,math,os
from mathutils import Vector
HERE="/tmp/claude-0/s/850596906556/scratchpad/bl/"
def limpio(): bpy.ops.wm.read_factory_settings(use_empty=True)
def cargar(f="/home/user/CROSSROADS-INN/blizzard/modelos/personaje.glb"):
    bpy.ops.import_scene.gltf(filepath=f); a=bpy.data.objects["Armature"]; c=bpy.data.objects["cuerpo"]; return a,c
def pose(a,accion,fr):
    if a.animation_data:
        for t in a.animation_data.nla_tracks: t.mute=True
    else: a.animation_data_create()
    if accion is None: a.data.pose_position="REST"; return
    a.data.pose_position="POSE"; a.animation_data.action=bpy.data.actions[accion]
    s=bpy.data.actions[accion].slots
    if len(s): a.animation_data.action_slot=s[0]
    bpy.context.scene.frame_set(int(fr))
def escena(res=(520,760),mu=24):
    s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.device="CPU"; s.cycles.samples=mu; s.cycles.use_denoising=True; s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=100
    s.view_settings.view_transform="AgX"; s.render.image_settings.file_format="JPEG"
    w=bpy.data.worlds.new("w"); s.world=w; w.use_nodes=True; b=w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground"); b.inputs[0].default_value=(.55,.62,.75,1); b.inputs[1].default_value=.9
    for n,r,e,an in (("sol",(math.radians(50),0,math.radians(35)),3.2,.12),("rel",(math.radians(70),0,math.radians(-120)),1.4,.4)):
        l=bpy.data.lights.new(n,"SUN"); l.energy=e; l.angle=an; o=bpy.data.objects.new(n,l); o.rotation_euler=r; s.collection.objects.link(o)
    c=bpy.data.cameras.new("cam"); c.type="PERSP"; c.lens=70; o=bpy.data.objects.new("cam",c); s.collection.objects.link(o); s.camera=o; return o
def ver(cam,centro,alto,ang,salida,elev=5):
    # ang 0 = de frente (-Y)
    d=alto*70/36*(1.05)*max(1,1)*bpy.context.scene.render.resolution_y/max(bpy.context.scene.render.resolution_y,bpy.context.scene.render.resolution_x); a=math.radians(ang); e=math.radians(elev); C=Vector(centro)
    p=C+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*d
    cam.location=p; cam.rotation_euler=(C-p).to_track_quat("-Z","Y").to_euler(); cam.data.clip_end=5000
    bpy.context.scene.render.filepath=salida; bpy.ops.render.render(write_still=True)
