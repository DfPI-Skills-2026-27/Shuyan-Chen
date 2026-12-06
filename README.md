# BEYOND THE COVER — 640-image dataset release

## Status (2026-11-03)
- Dataset A (2010–2017): 320 actual cover image files.
- Dataset B (2018–2026 through 2026-11-03): 320 actual cover image files.
- B includes 57 newly collected covers uploaded by the user. All decoded correctly and matched the existing candidate artist/date/source records.
- Total: 640 images; no identical decoded RGB pixel hashes across the two groups. Near duplicates and semantic labels still require manual review.
- The course's two-dataset / >=300-media-per-dataset numeric requirement is met. This does NOT mean the entire assignment is complete.

## Files
Each dataset contains images/, metadata.json, metadata.csv, artist_counts.json and four contact sheets covering all 320 images. metadata includes release URLs, artwork URLs, IDs, catalog dates and saved-file SHA-256 checksums. analysis/ contains measured per-image brightness, saturation and contrast statistics plus the report. new_b_audit.json documents validation of the upload.

## Source and sampling
Source: iTunes Search API (US catalog) and the returned Apple Music release/artwork URLs. These are project-defined date cohorts from one catalog, not categories specified by the instructor. Singles, EPs, studio albums and some soundtracks/non-Korean-language releases by K-pop artists are included. Do not call every item a studio album.

Exact artist names/explicit aliases were checked and a catalog artistId was selected using the count of K-Pop-category releases for each query. Candidates were selected round-robin by artist and then in catalog-date order. This is convenience sampling. Matching catalog IDs is not independent external verification of artist identity.

Images were decoded and automatically deduplicated using source RGB hashes/quantized thumbnail signatures. The latest audit additionally checks delivered RGB pixels across both groups. No guarantee is made that every alternate crop, recolor, reissue or text variant is identified. Copyright remains with the respective rights holders; retain attribution.

Catalog releaseDate can refer to a regional issue/reissue rather than the first historical release. A/B artist and year distributions differ; B has 137/320 covers labeled 2018. Descriptive differences cannot establish historical trends or causes.

## Coursework checklist
- Two datasets each >=300 images: complete numerically, manual content review remains.
- Workshop 2 YOLO analysis on the K-pop data: NOT complete.
- Workshop 3 Canny/SAM/Blender exploration on the K-pop data: NOT complete; prior explorations on other datasets must not be relabeled.
- Blender installed according to user; Unreal Engine installation status unconfirmed.
- Two assignments submitted to GitHub: NOT complete.
- Website is a presentation/exploration layer, not evidence of GitHub submission.

## Scripts
collect.py replays included successful API caches by default. build.py reflects the earlier cache-only workflow and can rebuild a partial set if used without the latest data; do not rerun it over this verified release casually. resume_b.py (if copied from the separate tool package) will stop when B already has 320 images. Do not run the old package.py to regenerate documentation; it contains the earlier partial-state description. Source scripts are retained in scripts/ for process evidence.
