"""Allowlisted standalone delivery copy. Does not alter development settings."""
from pathlib import Path
import shutil,json,hashlib

ROOT=Path(__file__).resolve().parents[1]
NAME='BEYOND_THE_COVER_v14_20261104_01'
DEST=ROOT/'handover_staging'/NAME
if DEST.exists():raise SystemExit('Refusing to overwrite existing delivery: '+str(DEST))
DEST.mkdir(parents=True)
def copy(rel):
    source=ROOT/rel;target=DEST/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,target)
for rel in ['art_explorer_windows.py','visual_dna.py','visual_dna_sculpt.py','colour_features.py','album_dna.py',
    'BEYOND_THE_COVER_interaction_v14.toe','analysis/per_image_features.csv','Canny_analysis_EN/per_image_edges.csv',
    'YOLO_analysis/per_image.json','YOLO_analysis/per_image_summary.csv','YOLO_analysis/summary.json',
    'local_interface/index.html','local_interface/app.js','local_interface/styles.css','local_interface/favicon.svg',
    'local_interface/td_bridge.py','local_interface/td_archive_bridge.py','local_interface/colour_features.json',
    'local_interface/visual_dna_features.json','local_interface/album_dna_research.json',
    'scripts/td_visual_dna_runtime.py','scripts/visual_dna_shader.frag',
    'scripts/install_album_dna_td.py','scripts/build_visual_dna_td.py']:
    copy(rel)
for group in ('A_2010-2017','B_2018-2026'):
    copy(group+'/metadata.json')
    for item in json.loads((ROOT/group/'metadata.json').read_text(encoding='utf-8-sig')):
        copy(group+'/'+item['image'])
for folder in ('BTC_TD_STARTER/assets','BTC_TD_COVER_SWITCH/assets'):
    for file in (ROOT/folder).iterdir():
        if file.is_file() and file.suffix.lower() in ('.jpg','.png'):copy(file.relative_to(ROOT).as_posix())
for group,ident in [('A_2010-2017','999644771'),('B_2018-2026','1608248892')]:
    copy('analysis/canny/20261103_184151_893696/'+group+'/edges_100_200/'+ident+'.png')
for folder in ('docs','presentation/demo','presentation/selected_artworks','creative_output/requests','creative_output/artworks','validation'):
    (DEST/folder).mkdir(parents=True,exist_ok=True)
# Runtime feature tables are required data, not disposable development caches.
replacements={
 'visual_dna.py':[("('127.0.0.1', 18766)","('127.0.0.1', 18786)")],
 'local_interface/td_bridge.py':[("('127.0.0.1', 18765)","('127.0.0.1', 18785)")],
 'local_interface/td_archive_bridge.py':[("('127.0.0.1', 18765)","('127.0.0.1', 18785)")],
 'scripts/td_visual_dna_runtime.py':[("('127.0.0.1',18766)","('127.0.0.1',18786)")],
 'local_interface/app.js':[('127.0.0.1:8773','127.0.0.1:8784')]
}
for rel,pairs in replacements.items():
    p=DEST/rel;text=p.read_text(encoding='utf-8')
    for old,new in pairs:
        if old not in text:raise ValueError('Expected configuration missing: '+rel+' '+old)
        text=text.replace(old,new)
    p.write_text(text,encoding='utf-8')
# This PC has a broken WindowsApps py alias. The portable launcher first accepts
# an explicit interpreter, then standard installed Python locations, then PATH.
(DEST/'launch_archive.ps1').write_text('''$ErrorActionPreference='Stop'
$root=$PSScriptRoot
$candidates=@()
if($env:BTC_PYTHON){$candidates+= $env:BTC_PYTHON}
$candidates+=@("$env:LOCALAPPDATA\\Python\\pythoncore-3.13-64\\python.exe","$env:LOCALAPPDATA\\Programs\\Python\\Python313\\python.exe")
$command=Get-Command python.exe -ErrorAction SilentlyContinue
if($command -and $command.Source -notlike '*WindowsApps*'){$candidates+=$command.Source}
$python=$candidates | Where-Object {Test-Path -LiteralPath $_} | Select-Object -First 1
if(-not $python){Write-Host 'Install Python 3.13 (64-bit), or set BTC_PYTHON to its python.exe.';Read-Host 'Press Enter';exit 1}
Set-Location -LiteralPath $root
& $python -B (Join-Path $root 'art_explorer_windows.py') --port 8784 --open
if($LASTEXITCODE -ne 0){Read-Host 'Press Enter'}
''',encoding='utf-8')
(DEST/'START_VISUAL_DNA.cmd').write_text('@echo off\r\nsetlocal\r\ncd /d "%~dp0"\r\necho BEYOND THE COVER v14 delivery - http://127.0.0.1:8784/\r\necho Open the included BEYOND_THE_COVER_interaction_v14.toe in TouchDesigner.\r\npowershell.exe -NoProfile -File "%~dp0launch_archive.ps1"\r\nendlocal\r\n',encoding='utf-8')
video=Path(os.environ.get('BTC_DEMO_VIDEO', 'presentation/demo/source-recording.mp4'))
if video.is_file():shutil.copy2(video,DEST/'presentation/demo/BEYOND_THE_COVER_v14_demo.mp4')
(DEST/'presentation/MEDIA_STATUS.md').write_text('''# Presentation media

The included 106-second recording is the actual latest recording, not a v09 substitution. Its final section visibly contains v14's two-paragraph reading, three keywords and five thumbnails. The Desktop and Videos 20:47 files are byte-identical (SHA-256 542becf06a87ad945f5187c9c6043c7f100aaa6fb1a12bce9356d8d34e62f7d2); only one copy is included. The browser portion retains an older v13 connection badge from its earlier page load; the native TD scene is visibly the v14 layout.

Final artwork selection is pending the user's explicit choice. No automated validation image is presented as a final artwork. User-made candidates are 20261104T203150Z_2282cabfa6 and 20261104T204746Z_c428c059c2 (both artist name yuyu). They have not been promoted into selected_artworks without confirmation.
''',encoding='utf-8')
(DEST/'dependencies.txt').write_text('''Runtime tested: Windows NT 10.0.26200.0 (64-bit), Python 3.13.17 (64-bit), TouchDesigner 2025.33230, installed Chromium browser.
Required: Python 3.13.x, TouchDesigner 2025.33230 with a valid local licence, a modern browser; Windows Arial font.
Python web runtime: standard library only; no pip packages or model weights required. TD supplies its own Python/NumPy.
The precomputed colour/visual/YOLO tables are required runtime data and intentionally included. YOLO/SAM inference and cache rebuilding are not part of this delivery workflow.
Not bundled: Python/TD installers, virtual environments, model weights, MCP tools, credentials, development caches, intermediate test outputs.
''',encoding='utf-8')
print(json.dumps({'staging':str(DEST),'file_count':sum(p.is_file() for p in DEST.rglob('*'))},ensure_ascii=False))
