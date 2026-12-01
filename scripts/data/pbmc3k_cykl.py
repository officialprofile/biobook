"""Cell-cycle phase calls in a public dataset with almost no dividing cells.

Source: 10x Genomics, "3k PBMCs from a Healthy Donor", Cell Ranger 1.1.0, CC BY 4.0
(download as in scripts/data/pbmc3k_markers.py). Gene lists: Seurat `cc.genes`
(Tirosh et al. 2016; 43 S and 54 G2/M genes), written to
../biobook_cache/vii_b/cc_genes_orig.tsv (see scripts/data/ortologi_czlowiek_mysz.py).

Same cell filter as pbmc3k_markers.py (200-2500 genes, under 5 % MT counts), counts
scaled to 10,000 per cell and log1p, then scanpy's score_genes_cell_cycle (the
rule of Seurat's CellCycleScoring: both scores below zero = G1, otherwise the
higher score). Made with scanpy 1.9.6, anndata 0.10.3, numpy 1.26.1.

  python -I scripts/data/pbmc3k_cykl.py ../biobook_cache/10x/pbmc3k/x/filtered_gene_bc_matrices/hg19

Writes src/data/pbmc3k_cykl.json.
"""
import json
import sys
from pathlib import Path

import numpy as np
import scanpy as sc

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src/data/pbmc3k_cykl.json"
CC = ROOT.parent / "biobook_cache/vii_b/cc_genes_orig.tsv"

lists = {"S": [], "G2M": []}
for line in CC.read_text().split("\n"):
    if line:
        ph, g = line.split("\t")
        lists[ph].append(g)

ad = sc.read_10x_mtx(sys.argv[1], var_names="gene_symbols", cache=False)
ad.var_names_make_unique()
sc.pp.filter_cells(ad, min_genes=200)
ad.var["mt"] = ad.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(ad, qc_vars=["mt"], percent_top=None, log1p=False, inplace=True)
ad = ad[(ad.obs.n_genes_by_counts < 2500) & (ad.obs.pct_counts_mt < 5)].copy()
mki67 = np.asarray(ad[:, "MKI67"].X.todense()).ravel() > 0
top2a = np.asarray(ad[:, "TOP2A"].X.todense()).ravel() > 0
sc.pp.normalize_total(ad, target_sum=1e4)
sc.pp.log1p(ad)
s_genes = [g for g in lists["S"] if g in ad.var_names]
g2m_genes = [g for g in lists["G2M"] if g in ad.var_names]
sc.tl.score_genes_cell_cycle(ad, s_genes=s_genes, g2m_genes=g2m_genes, random_state=0)
phase = ad.obs.phase.value_counts()
out = {
    "cells": int(ad.n_obs),
    "genes_found": {"S": len(s_genes), "G2M": len(g2m_genes)},
    "phase": {k: int(phase.get(k, 0)) for k in ["G1", "S", "G2M"]},
    "mki67_detected": int(mki67.sum()),
    "top2a_detected": int(top2a.sum()),
    "median_score": {
        "S": round(float(np.median(ad.obs.S_score)), 3),
        "G2M": round(float(np.median(ad.obs.G2M_score)), 3),
    },
}
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print(json.dumps(out, ensure_ascii=False, indent=1))
