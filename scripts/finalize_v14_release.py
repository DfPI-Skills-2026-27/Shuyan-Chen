"""Build a clean, non-overwriting handover; no development files are changed."""
from pathlib import Path
import json, shutil, hashlib, struct

root=Path(__file__).resolve().parents[1]
name='BEYOND_THE_COVER_v14_20261104_01'
build=root/'handover_staging'/name
release=root/'handover_staging'/'release'/name
if release.exists(): raise SystemExit('Release already exists; refusing overwrite')
readme=build/'README.md'
text=readme.read_text(encoding='utf-8')
text=text.replace('Enable timeline playback. Its Visual DNA viewer opens automatically.', 'Enable timeline playback. Its Visual DNA viewer opens automatically. Close the previous TD instance before switching copies; reloading a project in the same TD process can leave an old UDP socket bound.')
readme.write_text(text,encoding='utf-8')
report='''# Executed validation — 4 November 2026

## Passed in the isolated staging copy

- The actual CMD launcher started the packaged Python backend on http://127.0.0.1:8784/. Its health response identified v14 and the staging data root, independently from development port 8773.
- All 640 original files matched their metadata SHA-256; all 640 were fetched through this copy's HTTP image endpoint with the same hashes. Both required image-feature tables cover 640 records.
- Combined metadata/person/colour filtering and rejection of a four-cover creation request passed.
- A real five-cover HTTP creation was acknowledged by the running packaged TD project with matching five IDs, fingerprint and staging folder. Both prepared archive cases acknowledged their own cover IDs and staging folder.
- All 13 TD file references were inspected, changed to project.folder-relative expressions where needed, and resolved to included files. The unused TD sample reference was redirected to included media.
- TD rendered the saved five-cover composition, five thumbnails, brief portrait and controls. TD reported no node errors before saving the clean project. The saved clean project has no development /TDMCP component.
- No Python environment, model weights or credential files were included. The required precomputed feature tables are runtime assets, not disposable caches.
- User-approved recording and artwork were copied from their actual files. The recording was inspected at multiple positions; the later TD view is v14. Its earlier browser badge is stale v13. The selected authentic PNG is 1024 x 1024, visually contains artwork and title/artist only, and retains its original JSON/text records.

## Limits — do not treat these as passed

- A final cold start after removing development tools reached TouchDesigner Key Retrieval Error. Normal desktop launch/valid local licensing must be resolved outside this package. This is a local application launch limitation, not a replacement of the actual passing warm-session communication test.
- The post-cleanup standalone TD connection and a NEW PNG export from that cold-started project have not yet been completed. The supplied selected PNG is a real prior user export, not a new export test.
- A same-process reload left the earlier UDP socket bound (WinError 10048). Close the previous TD process before switching copies; do not open simultaneous projects on the same delivery UDP ports.
- No second machine has been used. GPU/driver, fonts, licence and display scaling can differ there. A valid TD licence and the documented software remain required.

The final submission-folder HTTP launch result is recorded separately in destination_checks.json when executed. Staging evidence is labelled with its actual data root, not relabelled as destination execution.
'''
(build/'validation/VALIDATION.md').write_text(report,encoding='utf-8')
release.mkdir(parents=True)
excluded={'BEYOND_THE_COVER_interaction_v14.1.toe','finish_td_delivery.py','initial_state.json'}
for src in sorted(build.rglob('*')):
    rel=src.relative_to(build)
    if any(p in ('Backup','__pycache__','.git') for p in rel.parts) or src.name in excluded: continue
    dst=release/rel
    if src.is_dir(): dst.mkdir(parents=True,exist_ok=True)
    else:
        dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
manifest=[]
for p in sorted(release.rglob('*')):
    if p.is_file():manifest.append({'path':p.relative_to(release).as_posix(),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(release/'validation/file_manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'release':str(release),'files':len(manifest),'bytes':sum(x['bytes'] for x in manifest)},ensure_ascii=False))
