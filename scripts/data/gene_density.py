"""Protein-coding genes per 5 Mb along chromosomes 1-22 and X (GENCODE v50, hg38)
-> src/data/gene_density_hg38.json, for the simulated CNV widget.

  python scripts/data/gene_density.py ../biobook_cache/gencode/gencode.v50.annotation.gtf.gz

Counts genes of gene_type protein_coding by their start coordinate, skipping
readthrough genes. Chromosome lengths and centromere positions (Mb) come from
src/data/cytobands_hg38.json (UCSC cytoBandIdeo, the acen bands).
"""
import gzip
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src/data/gene_density_hg38.json"
BIN = 5_000_000
NAMES = [str(i) for i in range(1, 23)] + ["X"]
cyto = {c["name"]: c for c in json.loads((ROOT / "src/data/cytobands_hg38.json").read_text())["chromosomes"]}
counts = {n: [0] * (int(cyto[n]["length"] * 1e6) // BIN + 1) for n in NAMES}
for line in gzip.open(sys.argv[1], "rt"):
    if line.startswith("#"):
        continue
    f = line.split("\t", 9)
    if f[2] != "gene" or 'gene_type "protein_coding"' not in f[8] or "readthrough_gene" in f[8]:
        continue
    n = f[0].removeprefix("chr")
    if n in counts:
        counts[n][int(f[3]) // BIN] += 1

chroms = []
for n in NAMES:
    acen = [b for b in cyto[n]["bands"] if b[3] == "acen"]
    cen = (min(b[0] for b in acen) + max(b[1] for b in acen)) / 2
    chroms.append({"name": n, "length": cyto[n]["length"], "cen": round(cen, 1), "genes": counts[n]})
out = {"source": "GENCODE v50 protein_coding genes (no readthrough) per 5 Mb; UCSC hg38 cytobands", "bin_mb": 5, "chromosomes": chroms}
OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n")
print(sum(sum(c["genes"]) for c in chroms), "genes ->", OUT)
