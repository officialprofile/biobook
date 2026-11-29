"""Fragment-length histogram from a public 10x Genomics ATAC fragments file.

Source: 10x Genomics, "PBMC from a healthy donor - granulocytes removed through
cell sorting (3k)", Cell Ranger ARC 2.0.0, CC BY 4.0:
https://cf.10xgenomics.com/samples/cell-arc/2.0.0/pbmc_granulocyte_sorted_3k/pbmc_granulocyte_sorted_3k_atac_fragments.tsv.gz

Only the first 3 million fragments (all on chr1) are read:
  curl -sS URL | zcat | grep -v '^#' | head -n 3000000 > ../biobook_cache/10x/pbmc3k_first3M_fragments.tsv
  python scripts/data/atac_fragment_lengths.py ../biobook_cache/10x/pbmc3k_first3M_fragments.tsv
Writes src/data/atac_pbmc3k_lengths.json: counts per 5 bp bin, 0-1000 bp.
"""
import json
import sys
from pathlib import Path

BIN = 5
MAX = 1000
OUT = Path(__file__).resolve().parents[2] / "src/data/atac_pbmc3k_lengths.json"
counts = [0] * (MAX // BIN)
n = 0
for line in open(sys.argv[1]):
    f = line.split("\t")
    length = int(f[2]) - int(f[1])
    n += 1
    if length < MAX:
        counts[length // BIN] += 1
OUT.write_text(json.dumps({
    "source": "10x Genomics PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0 (CC BY 4.0), first 3,000,000 fragments on chr1",
    "bin": BIN,
    "fragments": n,
    "counts": counts,
}))
peak = max(range(len(counts)), key=counts.__getitem__)
print(OUT, n, "fragments; highest bin", peak * BIN, "bp")
for lo, hi in [(0, 100), (100, 147), (147, 294), (294, 441), (441, 1000)]:
    s = sum(counts[lo // BIN:hi // BIN])
    print(f"{lo:4d}-{hi:4d} bp: {s / n:6.1%}")
