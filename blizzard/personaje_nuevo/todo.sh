cd /tmp/claude-0/s/850596906556/scratchpad/bl
v/bin/python junta.py && v/bin/python malla.py 2>&1 | grep -v INFO && v/bin/python cuece.py trozos 2>&1 | grep -iE "error" ; (v/bin/python cuece.py mapas 2>&1 | grep -E "vért|rror" & v/bin/python cuece.py ao 2>&1 | grep -E "listo|rror" & wait); v/bin/python glb.py | grep -v "^ "
