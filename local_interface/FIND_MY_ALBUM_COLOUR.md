# Find My Album Colour — local implementation / 2026-11-04

Live URL: http://127.0.0.1:8771/

Source root: the project root containing this file.
Use `START_FIND_MY_ALBUM_COLOUR.cmd` to reopen this version. Port 8771 is
dedicated to this workspace; do not substitute the submission service URL.
The health endpoint includes the feature version and exact data root. The
launcher refuses to reuse a port owned by a different root or older version.

## Files

Modified: `art_explorer_windows.py`, `local_interface/index.html`,
`local_interface/app.js`, `local_interface/styles.css`.

Added: `colour_features.py`, `local_interface/colour_features.json`,
`tests/test_colour_search.py`, `START_FIND_MY_ALBUM_COLOUR.cmd`, this report.
Server output: `local_interface/colour_server.stdout.log` and
`local_interface/colour_server.stderr.log`.

Pre-edit originals: `local_interface/backups/20261104_find_album_colour/`.
Original artwork, metadata, saved YOLO/SAM outputs, TD files and
`BEYOND_THE_COVER_SUBMISSION` were not modified.

## Method and limits

Traditional pixel analysis, no CLIP, AI semantic search, model download or
inference. Existing five-colour metadata palettes lack area proportions.
The new cache samples each actual image, preserving aspect ratio at a maximum
128 by 128 pixels, applies EXIF orientation, and converts RGB to D65 CIELAB.
It separates neutral pixels before median-cut quantization: up to 32 chromatic
representatives and 12 each for black, white and grey, retaining every occupied
palette cell and its pixel fraction. Fractions sum to one for each cover.
Chroma <=14 is neutral: L<25 black, L>85 white, otherwise grey.
Matching accepts only the target's class, including at broad tolerance.

Tolerance is a Delta E 76 radius from 5 to 60. At least 1% of total cover
area must fall inside that radius. Rank is descending sum of
`proportion * exp(-2 * (distance / tolerance)^2)` for accepted representatives;
ties use matching area, closest distance, artist and ID. Displayed percentage
is matching area, so it need not decrease in ranked order. Small details can
be lost in sampling/quantization; this is an approximate colour retrieval tool.

All metadata/person filters intersect with colour before pagination. Clearing
only colour preserves keyword, artist, year, cohort and saved YOLO filters.
Detail swatches expose hex, sampled area and neutral category on hover/focus.

Rebuild/reuse cache (Pillow already available in the existing venv):

```
.yolo-venv\Scripts\python.exe colour_features.py
```

Cache version plus SHA-256 controls reuse. No image writes occur. The runtime
uses the standard library and checks cache digests against saved source digests.
Changed source images require updating the archive integrity metadata and
rebuilding the cache. An incomplete cache blocks colour searches explicitly.

## Verification

` .yolo-venv\Scripts\python.exe -m unittest discover -s tests -v `:
19 tests passed, including 5 new colour checks and existing archive/TD tests.

- 640/640 images analysed, zero failures, 640 unique cache keys.
- Every source hash equals both cache and original metadata SHA-256.
- Multi-colour fractions and synthetic red/blue split verified.
- Neutral separation verified, including at tolerance 60.
- All ten presets checked at 5/25/60: non-decreasing result sets and descending scores across all result pages.
- Combined keyword/artist/year/cohort/person/count filters checked; clearing colour returns exactly the previous result payload.
- All 640 images served over HTTP and hashes checked by the existing tests.
- Rebuild reused all 640 cached images.
- Browser confirmed pink #ff348e at tolerance 25 gives 46 results;
  Clear colour restores 640/640. Pink/black visual style and palettes inspected.
- Health endpoint confirmed `find-album-colour-v1` and the original workspace.

Example counts at tolerance 5 / 25 / 60 with no other filters:

| Colour | 5 | 25 | 60 |
|---|---:|---:|---:|
| Pink #ff348e | 0 | 46 | 309 |
| Black #101010 | 284 | 456 | 456 |
| White #f5f5f5 | 389 | 499 | 499 |
| Grey #808080 | 161 | 499 | 543 |

## Remaining manual checks

Additional browser checks completed after the first implementation:

- Native Chrome colour picker opened and selected RGB (51, 252, 255),
  hex #33fcff; results immediately updated to 14 at tolerance 25.
- Focused tolerance slider accepted keyboard End and reached 60;
  results expanded to 314.
- Adding keyword ITZY produced 12 results with this colour at tolerance 60.
  Clear colour preserved the keyword and restored 24 results, matching the API.
- Chrome responsive mode at 257 by 810 CSS pixels showed wrapped preset
  buttons, readable controls, reachable metadata/YOLO filters, and two-column
  cover results without visible horizontal overflow. ITZY + year 2022
  returned 4 covers, matching the API.
- No implementation changes were needed during these additional checks.

Still requiring user judgement or the correct original TD session:

- Actual phone/touch hardware interaction (responsive emulation was checked).
- Visual judgement of preferred tolerance on representative covers.
- Live switching of the two prepared TD covers after opening the original
  working TD project. The observed TD window currently belongs to the submission
  copy, so no live TD command was sent. Availability, allowlist, origin checks
  and failure behaviour passed regression tests; TD project/bridge code unchanged.

## Colour usability update / 2026-11-04

Authorized scope: improve existing colour search experience and instructions.
Pre-edit files are in `local_interface/backups/20261104_colour_usability/`.
Modified `local_interface/index.html`, `app.js`, `styles.css`,
`README_LOCAL_INTERFACE_EN.md` and this report. Backend, colour cache, original
images, YOLO/SAM outputs, TD files and submission copy were not changed.

- Added HEX input accepting six digits with optional #, case-insensitive.
  Use colour or Enter applies it. Invalid text receives an inline error,
  preserving the current active condition and results.
- Added explicit colour on/off indicator and disabled Clear colour while off.
  Draft HEX input does not alter the active filter until confirmed.
- Added result-order explanation: card percentages are sampled area, not
  confidence or the rank score.
- Added empty-result actions to broaden tolerance by 10 (capped at 60) or
  clear only colour, preserving all other filters. At 60 the broaden button
  is replaced by guidance to choose or clear a colour.
- Palette swatches now show HEX, sampled percentage and class in a visible
  caption on pointer hover or keyboard focus. Sizes do not encode exact area.
- Updated the main local README to identify 8771 and the dedicated launcher,
  explain colour use and distinguish absent old tags from full pixel coverage.

Validation: all 19 existing tests passed; `app.js` parsed successfully using
Node's JavaScript parser. Browser checks: invalid `oops` + Enter retained 640
results; `FF348E` + Enter normalized to #ff348e and returned 46 results at 25.
At 5 it returned zero; the broaden action changed tolerance to 15 and restored
13 results, matching the API. ITZY + pink at 15 gave zero; Clear colour only
retained the ITZY input and restored its cover results. A focused palette
swatch displayed its value and area in the new caption. A 400px responsive
viewport showed the HEX field/button, status and wrapped presets without
visible horizontal overflow. Existing manual TD
and actual-phone limitations above still apply.

## Original-project live linkage acceptance / 2026-11-04

The earlier TD startup/session blocker was resolved for this acceptance run.
The original working v09 .toe was opened directly from its source folder;
the extra submission-copy session was closed normally without saving. Before
explore commands, the remaining TD main-window title showed the original
workspace path and the loopback status endpoint responded successfully.

Actual browser clicks from **http://127.0.0.1:8771/** passed for both exact
prepared records: ITZY / 1608248892 opened IT'z Different artwork, then
SEVENTEEN / 999644771 changed the same viewer to 17 CARAT. Status replies
confirmed the appropriate cover and `demo_running: false` after each click.

ITZY manual controls were also checked: initial DEPTH 40% / EXPLODE 0%;
EXPLODE dragged to 66% visibly separated the layers; REASSEMBLE restored 0%;
DEPTH adjusted to 80%; RESET restored 40%. Final viewer is on SEVENTEEN,
with demo playback stopped. Physical parallax, held-click Canny and the
PLAY DEMO/STOP sequence were not separately verified in this run.

No TD code or project was saved or rewritten. Original .toe SHA-256 remained
`834BF189027188FBE979F04D56A8B6FC363F2B5FE5AC073D6916F62492E54020`.
Submission files were not modified. The full machine-readable record is
`local_interface/td_live_acceptance_20261104.json`; its pre-update version and
this report were backed up in `local_interface/backups/20261104_td_live_acceptance/`.
This live result supersedes the earlier pending status for the two-cover linkage.

## Remaining runtime acceptance continued / 2026-11-04

PLAY DEMO, STOP and pointer parallax were checked in the same original project.
The short viewer window initially hid the lower controls; maximizing exposed
the full existing UI without changing project code. PLAY DEMO started the ITZY
assembled/exploded sequence and reported `demo_running: true`. STOP returned
to full artwork, DEPTH 40%, EXPLODE 0%, READY, and `demo_running: false`.
A second uninterrupted run traversed both covers and ended at
`DEMO COMPLETE / MANUAL READY`, on SEVENTEEN with EXPLODE 0% and demo stopped.

With SEVENTEEN DEPTH at 96%, pointer positions in the upper-left and lower-right
of the artwork visibly changed triangle/logo offsets. RESET restored 40%.
The held-button Canny state could not be reliably captured by a brief automated
drag, so it was not marked passed; the user was asked to verify press/release
behaviour directly. No inference or new image analysis was run.

Original .toe SHA-256 is still unchanged. Final state is SEVENTEEN,
DEPTH 40%, EXPLODE 0%, demo stopped. Pre-update reports were backed up under
`local_interface/backups/20261104_td_demo_acceptance/`.

## Canny gesture confirmation / 2026-11-04

The user confirmed: holding left-click on the TD artwork shows the edge image,
and releasing restores the colour cover. This closes the pending held-Canny
gesture check by user visual confirmation, distinct from automated evidence.
The live desktop linkage/runtime acceptance now covers both prepared covers,
manual controls, pointer parallax, PLAY DEMO completion, STOP and held-Canny
press/release. Actual-phone testing remains an optional separate check.
No code, image or TD project was changed for this confirmation. Previous
reports were backed up in `local_interface/backups/20261104_canny_user_confirmation/`.
