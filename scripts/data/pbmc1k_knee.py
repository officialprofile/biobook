"""Barcode rank (knee) curve and empty-droplet profile of a public 10x dataset.

Source: 10x Genomics, "1k PBMCs from a Healthy Donor (v3 chemistry)", Cell Ranger 3.0.0,
CC BY 4.0:

  mkdir -p ../biobook_cache/10x/pbmc1k_v3 && cd ../biobook_cache/10x/pbmc1k_v3
  for f in raw_feature_bc_matrix.h5 filtered_feature_bc_matrix.h5 metrics_summary.csv; do
    curl -sSLO https://cf.10xgenomics.com/samples/cell-exp/3.0.0/pbmc_1k_v3/pbmc_1k_v3_$f
  done
  python -I scripts/data/pbmc1k_knee.py ../biobook_cache/10x/pbmc1k_v3

The raw matrix holds every barcode that got at least one UMI; the filtered matrix
holds the barcodes Cell Ranger called as cells. Writes src/data/pbmc1k_knee.json:
the rank curve (rank, UMIs, share of all UMIs in barcodes up to that rank) sampled
at log-spaced ranks plus every rank across the cliff (ranks 850-1450), the rank
of the last called cell, the knee and inflection points, and the genes that
dominate the empty droplets. Also prints every number quoted in the chapter
(thresholds, soup shares, mitochondrial share, MAD thresholds).

Knee and inflection come from DropletUtils::barcodeRanks (default arguments) run
in R through Rscript (set RSCRIPT to an Rscript that has DropletUtils, e.g.
RSCRIPT=/usr/bin/Rscript) on the barcode totals; the totals are written next to
the input files. Tested with numpy 1.26.1, h5py 3.10.0, scipy 1.12.0, R 4.2.2,
DropletUtils 1.18.1.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import h5py
import numpy as np
from scipy.sparse import csc_matrix

OUT = Path(__file__).resolve().parents[2] / "src/data/pbmc1k_knee.json"
D = Path(sys.argv[1])


def read(path):
    with h5py.File(path, "r") as f:
        m = f["matrix"]
        X = csc_matrix((m["data"][:], m["indices"][:], m["indptr"][:]), shape=tuple(m["shape"][:]))
        bc = m["barcodes"][:].astype(str)
        names = m["features/name"][:].astype(str)
    return X, bc, names


X, bc, names = read(D / "pbmc_1k_v3_raw_feature_bc_matrix.h5")
F, fbc, _ = read(D / "pbmc_1k_v3_filtered_feature_bc_matrix.h5")
tot = np.asarray(X.sum(0)).ravel()
keep = tot > 0
X, bc, tot = X[:, keep], bc[keep], tot[keep]
order = np.argsort(-tot, kind="stable")
srt = tot[order]
n = len(srt)
cum = np.cumsum(srt) / srt.sum()
is_cell = np.isin(bc[order], fbc)
last_cell = int(np.nonzero(is_cell)[0].max()) + 1
min_cell_umi = int(srt[is_cell].min())

# Knee and inflection from DropletUtils::barcodeRanks (smoothing spline on
# log-rank vs log-total of barcodes above 100 UMIs).
totals_file = D / "pbmc_1k_v3_totals.txt"
np.savetxt(totals_file, tot, fmt="%d")
r_code = (
    "suppressMessages(library(DropletUtils));"
    f"t <- scan('{totals_file}', quiet=TRUE);"
    "m <- S4Vectors::metadata(barcodeRanks(matrix(t, nrow=1)));"
    "cat(m$knee, m$inflection)"
)
knee_umi, infl_umi = (int(float(v)) for v in subprocess.run([os.environ.get("RSCRIPT", "Rscript"), "-e", r_code], capture_output=True, text=True, check=True).stdout.split())
knee_rank = int((srt >= knee_umi).sum())
infl_rank = int((srt >= infl_umi).sum())

ranks = np.unique(np.r_[np.round(np.logspace(0, np.log10(n), 260)).astype(int), np.arange(850, 1451)])
curve = [[int(r), int(srt[r - 1]), round(float(cum[r - 1]), 4)] for r in ranks]

# Empty droplets: barcodes with 1-100 UMIs. Their summed profile is the soup.
empty = tot <= 100
soup = np.asarray(X[:, empty].sum(1)).ravel()
cells = np.asarray(F.sum(1)).ravel()
top = np.argsort(-soup)[:12]
soup_top = [[names[i], round(float(soup[i] / soup.sum()), 4), round(float(cells[i] / cells.sum()), 4)] for i in top]

out = {
    "source": "10x Genomics, 1k PBMCs from a Healthy Donor (v3 chemistry), Cell Ranger 3.0.0 (CC BY 4.0)",
    "barcodes": int(n),
    "cells_called": int(len(fbc)),
    "last_cell_rank": last_cell,
    "min_cell_umi": min_cell_umi,
    "knee": [knee_rank, knee_umi],
    "inflection": [infl_rank, infl_umi],
    "umi_share_in_cells": round(float(srt[is_cell].sum() / srt.sum()), 4),
    "empty_barcodes_1_100": int(empty.sum()),
    "empty_umi_share": round(float(tot[empty].sum() / tot.sum()), 4),
    "soup_top": soup_top,
    "curve": curve,
}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print(OUT, f"{OUT.stat().st_size} bytes")
for k, v in out.items():
    if k not in ("curve",):
        print(k, v)

# QC numbers for the chapter text: called cells only.
Fc = F.tocsc()
umi = np.asarray(Fc.sum(0)).ravel()
ngenes = np.asarray((Fc > 0).sum(0)).ravel()
mt = np.asarray(Fc[np.char.startswith(names.astype(str), "MT-"), :].sum(0)).ravel() / umi * 100
print("cells", len(umi), "median UMI", np.median(umi), "median genes", np.median(ngenes))


def mad(x):
    return 1.4826 * np.median(np.abs(x - np.median(x)))


print(f"MT %: median {np.median(mt):.2f}, MAD {mad(mt):.2f}, median+3MAD {np.median(mt) + 3 * mad(mt):.2f}")
for t in (5, 10, 20):
    print(f"  cells with MT > {t} %: {(mt > t).sum()} ({(mt > t).mean() * 100:.1f} %)")
thr = np.median(mt) + 3 * mad(mt)
print(f"  cells above median+3MAD: {(mt > thr).sum()}")
lg = np.log10(umi)
lthr = 10 ** (np.median(lg) - 3 * mad(lg))
print(f"log10 UMI: lower threshold median-3MAD = {lthr:.0f} UMIs, cells below {(umi < lthr).sum()}")
lgg = np.log10(ngenes)
gthr = 10 ** (np.median(lgg) - 3 * mad(lgg))
print(f"log10 genes: lower threshold median-3MAD = {gthr:.0f} genes, cells below {(ngenes < gthr).sum()}")
print("cells with < 200 genes:", (ngenes < 200).sum(), "; > 2500 genes:", (ngenes > 2500).sum())

# Thresholds on the rank curve quoted in the text.
for thr in (100, 500, 1852, 2000):
    k = int((srt >= thr).sum())
    print(f">= {thr} UMIs: {k} barcodes, {srt[:k].sum() / srt.sum() * 100:.1f} % of all UMIs")
m99 = srt[30 - 1]
print(f"10 % rule with 3000 expected cells: barcode 30 has {m99} UMIs, threshold {m99 / 10:.1f}, {(srt >= m99 / 10).sum()} barcodes pass")
print("called cells below that threshold:", int((umi < m99 / 10).sum()),
      "; not called but above it:", int(((srt >= m99 / 10) & ~is_cell).sum()),
      "; UMIs in called cells from", int(umi.min()), "to", int(umi.max()))
# Soup against cells for a few genes, and the largest deviations among genes
# with at least 1000 UMIs in both.
s = soup / soup.sum()
c = cells / cells.sum()
mt_gene = np.char.startswith(names.astype(str), "MT-")
print(f"MT- genes: {s[mt_gene].sum() * 100:.1f} % of soup, {c[mt_gene].sum() * 100:.1f} % of cells")
for g in ("LYZ", "FOS", "JUNB", "FOSB", "RPL37A", "S100A8"):
    i = int(np.nonzero(names == g)[0][0])
    print(f"{g}: soup {s[i] * 100:.2f} %, cells {c[i] * 100:.2f} %, ratio {s[i] / c[i]:.2f}")
ok = (soup >= 1000) & (cells >= 1000)
ratio = np.where(ok, s / np.where(c > 0, c, 1), np.nan)
idx = np.argsort(-np.nan_to_num(np.abs(np.log(ratio)), nan=-1))[:10]
print("largest soup/cell ratios:", [(names[i], round(float(ratio[i]), 2)) for i in idx])
