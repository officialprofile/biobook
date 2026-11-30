"""How sparse a cell-by-peak matrix is, from a public 10x Multiome ATAC run.

Source: 10x Genomics, "PBMC from a healthy donor - granulocytes removed through
cell sorting (3k)", Cell Ranger ARC 2.0.0, CC BY 4.0. Uses the first 3 million
fragments (chr1, see scatac_tss.py), the peak file and the per-barcode metrics:
  curl -sSfL -o ../biobook_cache/10x/pbmc3k_atac/atac_peaks.bed \
    https://cf.10xgenomics.com/samples/cell-arc/2.0.0/pbmc_granulocyte_sorted_3k/pbmc_granulocyte_sorted_3k_atac_peaks.bed
  python scripts/data/scatac_sparsity.py ../biobook_cache/10x/pbmc3k_first3M_fragments.tsv \
    ../biobook_cache/10x/pbmc3k_atac/atac_peaks.bed ../biobook_cache/10x/pbmc3k_atac/per_barcode_metrics.csv

Counts, for called cells only and for peaks lying entirely inside the covered
stretch of chr1, how many fragments overlap each peak in each cell (a fragment
counts once per peak it overlaps). Writes src/data/scatac_pbmc3k_sparsity.json
with the number of peaks in the whole genome and their total length, the share
of the matrix that is non-zero, the median share of peaks hit per cell, and how
the non-zero entries split into 1, 2, 3 and 4 or more fragments; and |r| between
the first five LSI components (TF-IDF as Signac RunTFIDF method 1, truncated SVD)
and log10 of the fragments in peaks per cell.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import sparse
from sklearn.decomposition import TruncatedSVD

OUT = Path(__file__).resolve().parents[2] / "src/data/scatac_pbmc3k_sparsity.json"
frag_path, peaks_path, metrics_path = sys.argv[1:4]
fr = pd.read_csv(frag_path, sep="\t", header=None, names=["chrom", "start", "end", "bc", "n"])
pk = pd.read_csv(peaks_path, sep="\t", header=None, comment="#", usecols=[0, 1, 2], names=["chrom", "start", "end"])
m = pd.read_csv(metrics_path, usecols=["barcode", "is_cell"])
cells = sorted(set(m.barcode[m.is_cell == 1]))
cidx = {b: i for i, b in enumerate(cells)}

lo, hi = int(fr.start.min()), int(fr.end.max())
p1 = pk[(pk.chrom == "chr1") & (pk.start >= lo) & (pk.end <= hi)].sort_values("start").reset_index(drop=True)
fc = fr[fr.bc.isin(cidx)]
fs, fe = fc.start.values, fc.end.values
fb = fc.bc.map(cidx).values
order = np.argsort(fs)
fs, fe, fb = fs[order], fe[order], fb[order]
maxlen = int((fe - fs).max())

rows, cols = [], []
for j, (s, e) in enumerate(zip(p1.start.values, p1.end.values)):
    a = np.searchsorted(fs, s - maxlen)
    b = np.searchsorted(fs, e)
    sel = fe[a:b] > s
    bc = fb[a:b][sel]
    rows.append(np.full(len(bc), j))
    cols.append(bc)
rows = np.concatenate(rows)
cols = np.concatenate(cols)
key = rows.astype(np.int64) * len(cells) + cols
_, counts = np.unique(key, return_counts=True)
n_entries = len(p1) * len(cells)
# LSI as in Signac (RunTFIDF method 1, then truncated SVD): how strongly each of
# the first components follows the number of fragments in peaks per cell.
uk, counts_u = np.unique(key, return_counts=True)
X = sparse.csr_matrix((counts_u.astype(float), (uk % len(cells), uk // len(cells))), shape=(len(cells), len(p1)))
depth = np.asarray(X.sum(axis=1)).ravel()
ok = depth > 0
X, depth = X[ok], depth[ok]
# Signac method 1: IDF = number of cells / all fragments in the peak (rowSums of the counts)
idf = X.shape[0] / np.maximum(np.asarray(X.sum(axis=0)).ravel(), 1)
tf = sparse.diags(1 / depth) @ X
tfidf = (tf @ sparse.diags(idf)).tocsr()
tfidf.data = np.log1p(tfidf.data * 1e4)
svd = TruncatedSVD(n_components=10, random_state=1).fit_transform(tfidf)
lsi_r = [round(float(abs(np.corrcoef(svd[:, k], np.log10(depth))[0, 1])), 2) for k in range(5)]
per_cell = np.bincount(np.unique(key) % len(cells), minlength=len(cells))
out = {
    "source": "10x Genomics PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0 (CC BY 4.0): atac_peaks.bed, first 3,000,000 fragments (chr1), called cells",
    "peaks_genome": int(len(pk)),
    "peaks_genome_mb": round(float((pk.end - pk.start).sum()) / 1e6, 1),
    "peak_median_width": int((pk.end - pk.start).median()),
    "peaks_region": int(len(p1)),
    "cells": len(cells),
    "nonzero_fraction": round(float(len(counts) / n_entries), 4),
    "median_peaks_hit_fraction": round(float(np.median(per_cell) / len(p1)), 4),
    "lsi_abs_r_with_log_depth": lsi_r,
    "nonzero_split": {
        "1": round(float((counts == 1).mean()), 3),
        "2": round(float((counts == 2).mean()), 3),
        "3": round(float((counts == 3).mean()), 3),
        "4+": round(float((counts >= 4).mean()), 3),
    },
}
OUT.write_text(json.dumps(out, indent=1))
print(json.dumps(out, indent=1))
