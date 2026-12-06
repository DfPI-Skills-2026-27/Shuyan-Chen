"""Generate transparent, model-derived visual traces for the current five-cover study."""

from pathlib import Path
import argparse
import hashlib
import json
import time

import numpy as np
from PIL import Image, ImageFilter
from ultralytics import SAM


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "local_interface" / "model_traces"
MODEL = ROOT / "sam_b.pt"

STUDIES = [
    {
        "key": "A_2010-2017/1107471199",
        "source": ROOT / "A_2010-2017" / "images" / "1107471199.jpg",
        "artist": "SEVENTEEN",
        "title": "FIRST 'LOVE&LETTER'",
        "prompts": [
            ("member_huddle", "SAM prompt / member huddle", [35, 55, 370, 335]),
            ("iridescent_feather", "SAM prompt / iridescent feather", [275, 0, 400, 115]),
            ("seventeen_script", "SAM prompt / handwritten Seventeen title", [220, 300, 400, 390]),
        ],
    },
    {
        "key": "A_2010-2017/1698478178",
        "source": ROOT / "A_2010-2017" / "images" / "1698478178.jpg",
        "artist": "miss A",
        "title": "Bad But Good - EP",
        "prompts": [
            ("stocking_legs", "SAM prompt / stocking legs", [145, 10, 260, 280]),
            ("bad_but_good_script", "SAM prompt / Bad But Good lettering", [85, 130, 330, 305]),
            ("miss_a_logo", "SAM prompt / miss A logo", [130, 295, 270, 365]),
        ],
    },
    {
        "key": "A_2010-2017/1555389971",
        "source": ROOT / "A_2010-2017" / "images" / "1555389971.jpg",
        "artist": "TWICE",
        "title": "Page Two - EP",
        "prompts": [
            ("performer_left", "YOLO person region / left performer", [45, 75, 155, 285]),
            ("performer_center", "YOLO person region / central performer", [140, 135, 280, 340]),
            ("performer_front", "YOLO person region / foreground performer", [175, 230, 355, 395]),
        ],
    },
    {
        "key": "A_2010-2017/1555401119",
        "source": ROOT / "A_2010-2017" / "images" / "1555401119.jpg",
        "artist": "TWICE",
        "title": "Twicecoaster: Lane 1",
        "prompts": [
            ("portrait_left", "YOLO person region / left portrait cluster", [25, 70, 185, 300]),
            ("portrait_center", "YOLO person region / central portrait cluster", [120, 35, 290, 250]),
            ("portrait_right", "YOLO person region / right portrait cluster", [220, 65, 390, 310]),
        ],
    },
    {
        "key": "B_2018-2026/1551479990",
        "source": ROOT / "B_2018-2026" / "images" / "1551479990.jpg",
        "artist": "BLACKPINK",
        "title": "SQUARE UP - EP",
        "prompts": [
            ("black_cube", "SAM prompt / central black cube", [120, 130, 275, 285]),
            ("folded_plane", "SAM prompt / folded architectural plane", [55, 55, 345, 345]),
            ("cube_shadow", "SAM prompt / cube and gradient shadow", [105, 150, 285, 315]),
        ],
    },
    {
        "key": "B_2018-2026/1741605277",
        "source": ROOT / "B_2018-2026" / "images" / "1741605277.jpg",
        "artist": "ILLIT",
        "title": "Magnetic (Remixes) - Single",
        "prompts": [
            ("magnetic_logo", "SAM prompt / magnetic logo charm", [120, 95, 350, 245]),
            ("star_charm", "SAM prompt / star-shaped charm", [5, 145, 155, 285]),
            ("bead_chain", "SAM prompt / coloured bead chain", [90, 215, 325, 390]),
        ],
    },
    {
        "key": "B_2018-2026/1826976186",
        "source": ROOT / "B_2018-2026" / "images" / "1826976186.jpg",
        "artist": "TWS",
        "title": "Kiss Kiss Shy Shy (Korean Ver.) - Single",
        "prompts": [
            ("kiss_type", "SAM prompt / KISS title block", [65, 95, 470, 275]),
            ("shy_type", "SAM prompt / SHY title block", [120, 215, 455, 500]),
            ("music_note", "SAM prompt / music-note drawing", [390, 85, 585, 310]),
        ],
    },
    {
        "key": "B_2018-2026/1779150243",
        "source": ROOT / "B_2018-2026" / "images" / "1779150243.jpg",
        "artist": "TWS",
        "title": "Last Bell",
        "prompts": [
            ("last_bell_wordmark", "Colour-key mask / Last Bell wordmark", [55, 155, 355, 305], "light"),
            ("star_cluster", "Colour-key mask / star-light cluster", [0, 0, 245, 190], "light"),
            ("silver_light_ribbon", "Colour-key mask / silver light ribbon", [225, 5, 400, 235], "light"),
        ],
    },
    {
        "key": "B_2018-2026/1841828519",
        "source": ROOT / "B_2018-2026" / "images" / "1841828519.jpg",
        "artist": "Hearts2Hearts",
        "title": "FOCUS - The 1st Mini Album - EP",
        "prompts": [
            ("heart_locket", "SAM prompt / open heart locket", [105, 105, 305, 285]),
            ("silver_key", "SAM prompt / silver key", [55, 245, 225, 400]),
            ("blonde_doll", "SAM prompt / blonde doll", [275, 35, 400, 185]),
        ],
    },
    {
        "key": "B_2018-2026/1540251303",
        "source": ROOT / "B_2018-2026" / "images" / "1540251303.jpg",
        "artist": "aespa",
        "title": "Black Mamba - Single",
        "prompts": [
            ("aespa_chrome_logo", "Colour-key mask / chrome aespa logo", [25, 120, 385, 285], "light"),
            ("black_mamba_title", "Colour-key mask / Black Mamba title", [90, 0, 310, 65], "light"),
            ("purple_scale_glint", "Colour-key mask / purple scale glints", [180, 70, 400, 360], "light"),
        ],
    },
    {
        "key": "B_2018-2026/1688299356",
        "source": ROOT / "B_2018-2026" / "images" / "1688299356.jpg",
        "artist": "BOYNEXTDOOR",
        "title": "WHO! - Single",
        "prompts": [
            ("boy_lettering", "Colour-key mask / BOY lettering", [105, 60, 300, 165], "light"),
            ("next_lettering", "Colour-key mask / NEXT lettering", [65, 145, 345, 250], "light"),
            ("door_house_lockup", "Colour-key mask / DOOR and house lockup", [95, 230, 390, 385], "light"),
        ],
    },
    {
        "key": "B_2018-2026/1749589149",
        "source": ROOT / "B_2018-2026" / "images" / "1749589149.jpg",
        "artist": "RIIZE",
        "title": "RIIZING - The 1st Mini Album",
        "prompts": [
            ("cloud_wordmark", "Colour-key mask / RIIZING cloud wordmark", [15, 175, 590, 405], "light"),
            ("cloud_swoosh", "Colour-key mask / left cloud swoosh", [0, 205, 210, 455], "light"),
            ("sunrise_cloud", "Colour-key mask / sunrise cloud cluster", [165, 365, 520, 600], "light"),
        ],
    },
]


def source_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--key", action="append", dest="keys", help="Generate only this archive key; repeat for multiple keys")
    args = parser.parse_args()
    if not MODEL.is_file():
        raise FileNotFoundError(MODEL)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    model = SAM(str(MODEL))
    manifest_path = OUTPUT / "manifest.json"
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    else:
        manifest = {
            "schema": "btc-sam-traces-v1",
            "model": "sam_b.pt",
            "model_sha256": source_hash(MODEL),
            "method": "One authored bounding-box prompt per candidate; SAM mask exported with the source pixels and transparent background.",
            "items": [],
        }
    studies = [study for study in STUDIES if not args.keys or study["key"] in set(args.keys)]
    if args.keys and len(studies) != len(set(args.keys)):
        known = {study["key"] for study in STUDIES}
        raise ValueError("Unknown key(s): " + ", ".join(sorted(set(args.keys) - known)))
    for study in studies:
        source = study["source"]
        original = Image.open(source).convert("RGB")
        album_dir = OUTPUT / study["key"].replace("/", "_")
        album_dir.mkdir(parents=True, exist_ok=True)
        item = {k: study[k] for k in ("key", "artist", "title")}
        item.update({"source": source.relative_to(ROOT).as_posix(), "source_sha256": source_hash(source), "traces": []})
        for index, prompt in enumerate(study["prompts"]):
            slug, label, box, *mask_modes = prompt
            mask_mode = mask_modes[0] if mask_modes else "sam"
            start = time.time()
            if mask_mode == "light":
                hsv = np.asarray(original.convert("HSV"))
                x1, y1, x2, y2 = box
                mask = np.zeros((original.height, original.width), dtype=bool)
                crop = hsv[y1:y2, x1:x2]
                mask[y1:y2, x1:x2] = (crop[..., 2] > 170) & ((crop[..., 1] < 175) | (crop[..., 2] > 225))
                alpha = Image.fromarray(mask.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(.8))
            else:
                result = model.predict(source=str(source), bboxes=[box], device="cpu", imgsz=1024, save=False, verbose=False)[0]
                if result.masks is None or not len(result.masks.data):
                    raise RuntimeError(f"No SAM mask for {study['key']} / {slug}")
                masks = result.masks.data.cpu().numpy()
                mask = max(masks, key=lambda value: float(value.sum())) > 0.5
                alpha = Image.fromarray(mask.astype(np.uint8) * 255).resize(original.size, Image.Resampling.NEAREST)
            layer = original.copy()
            layer.putalpha(alpha)
            bounds = alpha.getbbox()
            if not bounds:
                raise RuntimeError(f"Empty SAM mask for {study['key']} / {slug}")
            padding = 8
            bounds = (
                max(0, bounds[0] - padding),
                max(0, bounds[1] - padding),
                min(original.width, bounds[2] + padding),
                min(original.height, bounds[3] + padding),
            )
            layer = layer.crop(bounds)
            filename = f"{index + 1:02d}_{slug}.png"
            layer.save(album_dir / filename)
            item["traces"].append({
                "slug": slug,
                "label": label,
                "prompt_box_xyxy": box,
                "source_crop_xyxy": list(bounds),
                "file": (album_dir / filename).relative_to(ROOT / "local_interface").as_posix(),
                "mask_fraction": round(float(mask.mean()), 6),
                "extraction_method": mask_mode,
                "seconds": round(time.time() - start, 3),
            })
        manifest["items"] = [existing for existing in manifest["items"] if existing.get("key") != study["key"]]
        manifest["items"].append(item)
        manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        print("completed", study["key"], flush=True)
    print(manifest_path, flush=True)


if __name__ == "__main__":
    main()
