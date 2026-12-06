"""Release this TD process's stale VisualDNA listener and install reload cleanup."""
from pathlib import Path
import gc
import socket

root = Path(project.folder)
v = op('/project1/VisualDNA')
v.op('controller').module.close()
# Saved-project reload left an old controller module holding this exact UDP endpoint.
for candidate in gc.get_objects():
    if isinstance(candidate, socket.socket) and candidate.type == socket.SOCK_DGRAM:
        try:
            endpoint = candidate.getsockname()
        except OSError:
            continue
        if endpoint == ('127.0.0.1', 18766):
            candidate.close()
v.op('controller').text = (root / 'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
v.op('controller').module.startup()
v.op('controller').module.tick()
assert v.op('controller').module._socket is not None
previous = ui.preferences['general.inc']
try:
    ui.preferences['general.inc'] = 0
    assert project.save(str(root / 'BEYOND_THE_COVER_interaction_v17.toe')) is not False
finally:
    ui.preferences['general.inc'] = previous
print('BRIDGE_RELOAD_CLEANUP_INSTALLED / SAVED V17')
