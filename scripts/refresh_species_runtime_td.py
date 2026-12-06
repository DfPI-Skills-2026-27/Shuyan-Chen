"""Refresh the open Personal Species runtime without saving or replacing the TOE."""
from pathlib import Path

root = Path(project.folder)
visual = op('/project1/VisualDNA')
if visual is None:
    raise RuntimeError('/project1/VisualDNA is missing.')

controller = visual.op('controller')
album_rules = visual.op('album_rules')
if controller is None or album_rules is None:
    raise RuntimeError('The Personal Species runtime DATs are incomplete.')

current_job = visual.fetch('visual_dna_job', None)
current_sculpt = [list(point) for point in visual.fetch('visual_dna_sculpt', [])]

try:
    controller.module.close()
except Exception:
    pass

album_rules.text = (root / 'album_dna.py').read_text(encoding='utf-8')
controller.text = (root / 'scripts/td_visual_dna_runtime.py').read_text(encoding='utf-8')
runtime = controller.module
runtime.startup()

if current_job is not None:
    visual.store('visual_dna_job', current_job)
    runtime.apply_job_features(current_job)
if current_sculpt:
    runtime.set_sculpt(current_sculpt)
runtime.apply_uniforms()
runtime.tick()

errors = [(node.path, node.errors()) for node in [visual] + visual.findChildren() if node.errors()]
if errors:
    raise RuntimeError('Runtime refresh produced cook errors: ' + str(errors))

print('PERSONAL_SPECIES_RUNTIME_REFRESHED_IN_MEMORY')
