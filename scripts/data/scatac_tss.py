"""TSS enrichment profile and per-barcode QC from a public 10x ATAC fragments file.

Source: 10x Genomics, "PBMC from a healthy donor - granulocytes removed through
cell sorting (3k)", Cell Ranger ARC 2.0.0, CC BY 4.0. Only the first 3 million
fragments of the fragments file are used (chr1:10,000-162,028,985, about 65 % of
chr1), plus the per-barcode metrics table (cell calls and whole-genome counts):
  curl -sS https://cf.10xgenomics.com/samples/cell-arc/2.0.0/pbmc_granulocyte_sorted_3k/pbmc_granulocyte_sorted_3k_atac_fragments.tsv.gz \
    | zcat | grep -v '^#' | head -n 3000000 > ../biobook_cache/10x/pbmc3k_first3M_fragments.tsv
  curl -sSfL -o ../biobook_cache/10x/pbmc3k_atac/per_barcode_metrics.csv \
    https://cf.10xgenomics.com/samples/cell-arc/2.0.0/pbmc_granulocyte_sorted_3k/pbmc_granulocyte_sorted_3k_per_barcode_metrics.csv
TSSs: GENCODE v50, one per protein-coding gene (the MANE Select transcript), on
chr1 inside the covered stretch.
  python scripts/data/scatac_tss.py ../biobook_cache/10x/pbmc3k_first3M_fragments.tsv \
    ../biobook_cache/10x/pbmc3k_atac/per_barcode_metrics.csv ../biobook_cache/gencode/gencode.v50.annotation.gtf.gz

Writes src/data/scatac_pbmc3k_tss.json:
- profile: Tn5 insertions (both fragment ends; the 10x file is already shifted
  to the cut sites) per bp around the TSSs, strand-aware, divided by the mean of
  the outer 100 bp on each side (ENCODE style), smoothed with a 21-bp mean,
  every 10 bp from -2000 to +2000; separately for cell barcodes and for all other
  barcodes. The maximum of the curve is the TSS enrichment.
- cells: per barcode with at least 10 fragments in the stretch, log10 of the
  fragment count (x100, rounded) and a per-barcode score (rounded): insertion density within +-50 bp of a
  TSS divided by the density 1000-2000 bp away on both sides (wide flanks, so
  that a few hundred fragments per barcode are enough). All 10x cells are kept;
  other barcodes are subsampled to 1500 for the figure.
"""
import gzip
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

OUT = Path(__file__).resolve().parents[2] / "src/data/scatac_pbmc3k_tss.json"
frag_path, metrics_path, gtf_path = sys.argv[1:4]
W = 2000

fr = pd.read_csv(frag_path, sep="\t", header=None, names=["chrom", "start", "end", "bc", "n"],
                 dtype={"chrom": str, "start": np.int64, "end": np.int64, "bc": str, "n": np.int32})
lo, hi = int(fr.start.min()), int(fr.end.max())

tss = []
tss_all = set()
attr = lambda s, k: (re.search(rf'{k} "([^"]+)"', s) or [None, None])[1]
for line in gzip.open(gtf_path, "rt"):
    if not line.startswith("chr1\t"):
        continue
    f = line.split("\t", 8)
    if f[2] != "transcript":
        continue
    pos = int(f[3]) - 1 if f[6] == "+" else int(f[4]) - 1
    if not lo + W < pos < hi - W:
        continue
    tss_all.add((pos, 1 if f[6] == "+" else -1))
    if 'tag "MANE_Select"' in f[8] and attr(f[8], "gene_type") == "protein_coding":
        tss.append((pos, 1 if f[6] == "+" else -1))
tss = sorted(set(tss))

m = pd.read_csv(metrics_path, usecols=["barcode", "is_cell", "atac_fragments", "atac_TSS_fragments",
                                         "atac_peak_region_fragments"])
cellset = set(m.barcode[m.is_cell == 1])

codes, uniq = pd.factorize(fr.bc)
is_cell_bc = np.array([b in cellset for b in uniq])
ins = np.concatenate([fr.start.values, fr.end.values - 1])
ins_bc = np.concatenate([codes, codes])
order = np.argsort(ins, kind="stable")
ins, ins_bc = ins[order], ins_bc[order]
ins_cell = is_cell_bc[ins_bc]

prof = {True: np.zeros(2 * W + 1), False: np.zeros(2 * W + 1)}
nb = len(uniq)
center = np.zeros(nb)
flank = np.zeros(nb)
for pos, strand in tss:
    a, b = np.searchsorted(ins, [pos - W, pos + W + 1])
    rel = (ins[a:b] - pos) * strand
    bc = ins_bc[a:b]
    cellmask = ins_cell[a:b]
    for k in (True, False):
        prof[k] += np.bincount(rel[cellmask == k] + W, minlength=2 * W + 1)
    c = np.abs(rel) <= 50
    fl = (np.abs(rel) >= 1000) & (np.abs(rel) < 2000)
    center += np.bincount(bc[c], minlength=nb)
    flank += np.bincount(bc[fl], minlength=nb)


# Same aggregate profile over every annotated transcript TSS (ENCODE uses all
# GENCODE TSSs), to show how much the number depends on the TSS set.
prof_all = np.zeros(2 * W + 1)
for pos, strand in sorted(tss_all):
    a, b = np.searchsorted(ins, [pos - W, pos + W + 1])
    sel = ins_cell[a:b]
    prof_all += np.bincount(((ins[a:b] - pos) * strand)[sel] + W, minlength=2 * W + 1)


def norm(p):
    base = np.r_[p[:100], p[-100:]].mean()
    sm = np.convolve(p / base, np.ones(21) / 21, mode="same")
    return sm


curves = {k: norm(prof[k]) for k in prof}
step = 10
idx = np.arange(0, 2 * W + 1, step)
nfrag = np.bincount(codes, minlength=nb)
score = (center / 101) / ((flank + 1) / 2000)

keep = nfrag >= 10
cells = np.where(keep & is_cell_bc)[0]
other = np.where(keep & ~is_cell_bc)[0]
rng = np.random.default_rng(1)
other_s = rng.choice(other, size=min(1500, len(other)), replace=False)
lx = lambda ids: [int(round(np.log10(nfrag[i]) * 100)) for i in ids]
sy = lambda ids: [int(round(score[i])) for i in ids]

mc = m[m.is_cell == 1]
out = {
    "source": "10x Genomics PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0 (CC BY 4.0); first 3,000,000 fragments (chr1); TSSs: GENCODE v50 MANE Select, protein-coding",
    "region": f"chr1:{lo}-{hi}",
    "n_tss": len(tss),
    "n_fragments": int(len(fr)),
    "n_cells": int(len(cellset)),
    "frac_fragments_in_cells": round(float(fr.bc.isin(cellset).mean()), 3),
    "median_fragments_per_cell_region": int(np.median(nfrag[is_cell_bc])),
    "genome_median_fragments_per_cell": int(mc.atac_fragments.median()),
    "genome_median_frip": round(float((mc.atac_peak_region_fragments / mc.atac_fragments).median()), 3),
    "genome_median_tss_fraction": round(float((mc.atac_TSS_fragments / mc.atac_fragments).median()), 3),
    "barcodes_with_fragments": int(nb),
    "tss_enrichment_cells": round(float(curves[True].max()), 1),
    "tss_enrichment_other": round(float(curves[False].max()), 1),
    "n_tss_all_transcripts": len(tss_all),
    "tss_enrichment_cells_all_transcripts": round(float(norm(prof_all).max()), 1),
    "profile_step": step,
    "profile_cells": [round(float(v), 2) for v in curves[True][idx]],
    "profile_other": [round(float(v), 2) for v in curves[False][idx]],
    "n_points_cells": int(len(cells)),
    "n_points_other_total": int(len(other)),
    "median_score_cells": round(float(np.median(score[cells])), 1),
    "median_score_other": round(float(np.median(score[other])), 1),
    "points": "x = round(100 * log10(fragments)), y = round(score)",
    "cells_x": lx(cells),
    "cells_y": sy(cells),
    "other_x": lx(other_s),
    "other_y": sy(other_s),
}
OUT.write_text(json.dumps(out, separators=(",", ":")))
print(OUT, OUT.stat().st_size, "bytes")
for k, v in out.items():
    if not isinstance(v, list):
        print(k, v)
