#!/usr/bin/env python3
"""Re-encode the evidence screenshots as 256-colour palette PNGs.

Run after capture.mjs. Three packages x six themes x two modes is about 1,600
screenshots (about 20 MB as captured); a palette PNG is under half of that.
The quantisation is lossy (median cut, no dithering): flat UI colours survive,
anti-aliased text edges may move by a few levels. The machine checks do not
read these files — capture.mjs samples outline and bar pixels from the
browser's own screenshot before anything is written here — so only the human
review sees the re-encoded images.

Usage (from the repository root):  python3 -I <this file>
Needs Pillow. Idempotent: a file that is already a palette PNG is skipped.
"""

import pathlib
import sys

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
before = after = count = 0
for path in sorted((HERE / "screenshots").rglob("*.png")):
    image = Image.open(path)
    if image.mode == "P":
        continue
    size = path.stat().st_size
    image.convert("RGB").quantize(
        colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE
    ).save(path, "PNG", optimize=True)
    before += size
    after += path.stat().st_size
    count += 1

print(f"{count} files: {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB", file=sys.stderr)
