"""Three views of one public H&E section at three magnifications, for the
histology chapter.

Source: 10x Genomics, "Human Breast Cancer: Ductal Carcinoma In Situ, Invasive
Carcinoma (FFPE)", Space Ranger 1.3.0, CC BY 4.0:

  mkdir -p ../biobook_cache/tkanki/visium_ffpe_breast && cd ../biobook_cache/tkanki/visium_ffpe_breast
  B=https://cf.10xgenomics.com/samples/spatial-exp/1.3.0/Visium_FFPE_Human_Breast_Cancer
  curl -sSLO $B/Visium_FFPE_Human_Breast_Cancer_image.tif
  curl -sSLO $B/Visium_FFPE_Human_Breast_Cancer_spatial.tar.gz && tar xzf Visium_FFPE_Human_Breast_Cancer_spatial.tar.gz
  python -I scripts/data/histologia_he.py ../biobook_cache/tkanki/visium_ffpe_breast

The pixel size comes from the Visium spot grid: neighbouring spots in one row of
tissue_positions_list.csv are 100 um apart. Writes public/img/histologia-he.webp
(three square panels side by side, white gaps) and prints the numbers quoted in
the chapter: image size, um per pixel (from the spot grid and from the TIFF
header), panel fields. Tested with Pillow 10.0.0,
numpy 1.26.1.
"""
import csv
import sys
from pathlib import Path

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
src = Path(sys.argv[1])
out = Path(__file__).resolve().parents[2] / 'public' / 'img' / 'histologia-he.webp'

# um per pixel from the spot grid (same row, array column + 2 = next spot, 100 um)
spots = {}
with open(src / 'spatial' / 'tissue_positions_list.csv') as f:
    for r in csv.reader(f):
        spots[(int(r[2]), int(r[3]))] = (float(r[4]), float(r[5]))
d = [np.hypot(spots[(a, b + 2)][0] - y, spots[(a, b + 2)][1] - x) for (a, b), (y, x) in spots.items() if (a, b + 2) in spots]
um_px = 100 / float(np.median(d))

im = Image.open(src / 'Visium_FFPE_Human_Breast_Cancer_image.tif')
tags = im.tag_v2  # TIFF header: description, x resolution, resolution unit (3 = cm)
xres = float(tags.get(282))
print(f'TIFF ImageDescription {tags.get(270)!r}, XResolution {xres:.0f} px/unit (unit {tags.get(296)}), '
      f'{1e4 / xres:.3f} um/px from the header')
im = im.convert('RGB')
W, H = im.size
print(f'image {W} x {H} px, {um_px:.3f} um/px, {W * um_px / 1000:.2f} x {H * um_px / 1000:.2f} mm, '
      f'uncompressed RGB {W * H * 3 / 1e9:.2f} GB')

# panel fields in full-resolution pixels: (left, top, size)
fields = [(5700, 4900, 16500), (8400, 11600, 4060), (9000, 12800, 800)]
P = 330  # output pixels per panel (about 1.5x the 210 px panel in the figure)
GAP = 24
canvas = Image.new('RGB', (3 * P + 2 * GAP, P), 'white')
for k, (x, y, s) in enumerate(fields):
    tile = im.crop((x, y, x + s, y + s)).resize((P, P), Image.LANCZOS)
    canvas.paste(tile, (k * (P + GAP), 0))
    print(f'panel {k + 1}: field {s * um_px:.0f} um, {s * um_px / P:.2f} um per output px, origin ({x}, {y})')
out.parent.mkdir(parents=True, exist_ok=True)
canvas.save(out, 'WEBP', quality=55, method=6)
print(f'{out}: {out.stat().st_size / 1024:.1f} KB')
