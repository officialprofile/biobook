"""hg38 cytobands from UCSC (cytoBandIdeo) -> src/data/cytobands_hg38.json.

Download first (raw files stay outside the repo):
  curl -sSfL -o ../biobook_cache/ucsc/cytoBandIdeo.txt.gz \
    https://hgdownload.soe.ucsc.edu/goldenPath/hg38/database/cytoBandIdeo.txt.gz
  python scripts/data/cytobands.py ../biobook_cache/ucsc/cytoBandIdeo.txt.gz

Keeps chr1-22, X, Y. Positions in Mb with 3 decimals.
"""
import gzip
import sys
import json
from pathlib import Path

URL = "https://hgdownload.soe.ucsc.edu/goldenPath/hg38/database/cytoBandIdeo.txt.gz"
OUT = Path(__file__).resolve().parents[2] / "src/data/cytobands_hg38.json"
names = [f"chr{i}" for i in range(1, 23)] + ["chrX", "chrY"]

bands = {n: [] for n in names}
for line in gzip.open(sys.argv[1], "rt"):
    chrom, start, end, name, stain = line.rstrip("\n").split("\t")
    if chrom in bands:
        bands[chrom].append([round(int(start) / 1e6, 3), round(int(end) / 1e6, 3), name, stain])
out = {
    "source": URL,
    "chromosomes": [
        {"name": n.removeprefix("chr"), "length": max(b[1] for b in bands[n]), "bands": sorted(bands[n])}
        for n in names
    ],
}
OUT.write_text(json.dumps(out, separators=(",", ":")))
print(OUT, OUT.stat().st_size, "bytes", sum(len(c["bands"]) for c in out["chromosomes"]), "bands")
