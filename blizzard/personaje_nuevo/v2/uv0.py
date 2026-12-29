import sys; sys.path.insert(0,"/tmp/claude-0/s/850596906556/scratchpad/bl")
from base import *
import numpy as np
limpio(); a,c=cargar(); m=c.data; np.save("uv0.npy",np.array([d.uv for d in m.uv_layers[0].data]).reshape(-1,3,2))
