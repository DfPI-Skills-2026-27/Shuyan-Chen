"""Install force-trace deformation in the 3D species shader and save v18.16."""
from pathlib import Path
import re

root = Path(project.folder)
if not re.fullmatch(r"BEYOND_THE_COVER_interaction_v18(?:\.\d+)?\.toe", project.name):
    raise RuntimeError("Open a Personal Species v18 project before installing v18.16.")
visual = op("/project1/VisualDNA")
if visual is None:
    raise RuntimeError("/project1/VisualDNA is missing.")
shader = visual.op("glsl_composition")
controller = visual.op("controller")
names = [getattr(shader.par, "vec" + str(index) + "name").eval() for index in range(8, 33)]
expected = ["uSculpt" + str(index) for index in range(25)]
if names != expected:
    raise RuntimeError("The TouchDesigner force-field uniform contract is incomplete.")

shader.par.pixeldat.eval().text = (root / "scripts/species_raymarch.frag").read_text(encoding="utf-8")
controller.module.close()
controller.text = (root / "scripts/td_visual_dna_runtime.py").read_text(encoding="utf-8")
module = controller.module
module.startup()
current = visual.fetch("visual_dna_job", None)
if current:
    module.apply_job_features(current)
module.set_sculpt(module.sculpt_grid())
module.tick()
shader.cook(force=True)
errors = [(node.path, node.errors()) for node in [visual] + visual.findChildren() if node.errors()]
if errors:
    raise RuntimeError("Personal Species v18.16 cook errors: " + str(errors))

target = root / "BEYOND_THE_COVER_interaction_v18.16.toe"
previous = ui.preferences["general.inc"]
try:
    ui.preferences["general.inc"] = 0
    if project.save(str(target)) is False:
        raise RuntimeError("TouchDesigner did not save v18.16.")
finally:
    ui.preferences["general.inc"] = previous
perform = op("/perform")
if perform is not None and hasattr(perform.par, "winopen"):
    perform.par.winopen.pulse()
ui.performMode = True
print("PERSONAL_SPECIES_V18_16_READY / WEBSITE FORCE TRACE DEFORMS 3D SPECIES / SAVED")
