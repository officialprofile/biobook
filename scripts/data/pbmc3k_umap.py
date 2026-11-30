"""UMAP, Leiden clusters at several resolutions and PCA variance of PBMC 3k.

Source: 10x Genomics, "3k PBMCs from a Healthy Donor", Cell Ranger 1.1.0, CC BY 4.0
(download as in scripts/data/pbmc3k_markers.py):

  python -I scripts/data/pbmc3k_umap.py ../biobook_cache/10x/pbmc3k/x/filtered_gene_bc_matrices/hg19

Steps are those of scripts/data/pbmc3k_markers.py (the scanpy PBMC 3k tutorial):
cells with 200-2500 genes and under 5 % mitochondrial counts, counts scaled to
10,000 per cell and log1p, highly variable genes, scaling, PCA (50 components),
kNN graph (10 neighbours, 40 components), then UMAP and Leiden at resolutions
0.1, 0.5, 1 and 2, all with random_state=0. Clusters at resolution 1 are named by
the same marker scores as in the markers chapter.

Writes src/data/pbmc3k_umap.json: UMAP coordinates of every kept cell scaled to
0-1000 (flat list x0, y0, x1, y1, ...), one string per resolution with the
cluster of each cell (characters 0-9a-z), cluster names at resolution 1, the
variance ratio of the first 50 PCs and the matrix sizes quoted in the text.

Library versions used for the JSON in the repository: scanpy 1.9.6, anndata
0.10.3, numpy 1.26.1, scipy 1.12.0, scikit-learn 1.3.2, umap-learn 0.5.4,
pynndescent 0.5.10, leidenalg 0.10.1, python-igraph 0.10.6. Other versions move
the UMAP and the cluster borders, and so does the number of threads: the JSON was
made without OMP_NUM_THREADS/NUMBA_NUM_THREADS set (495 CD14 and 144 CD16
monocytes, as in pbmc3k_markers.json); with both set to 8 the same code gave 436
and 203.
"""
import json
import sys
from pathlib import Path

import numpy as np
import scanpy as sc

OUT = Path(__file__).resolve().parents[2] / "src/data/pbmc3k_umap.json"
RES = [0.1, 0.5, 1.0, 2.0]
TYPES = {
    "T CD4": ["IL7R", "CCR7", "CD3E", "LDHB"],
    "T CD8": ["CD8A", "CD8B", "CD3E"],
    "NK": ["GNLY", "NKG7", "KLRD1", "GZMB"],
    "B": ["MS4A1", "CD79A", "CD79B"],
    "mono CD14": ["CD14", "LYZ", "S100A8", "S100A9"],
    "mono FCGR3A": ["FCGR3A", "MS4A7"],
    "DC": ["FCER1A", "CLEC10A", "CST3"],
    "płytki": ["PPBP", "PF4"],
}
B36 = "0123456789abcdefghijklmnopqrstuvwxyz"

ad = sc.read_10x_mtx(sys.argv[1], var_names="gene_symbols", cache=False)
ad.var_names_make_unique()
raw_shape = ad.shape
raw_zero = 1 - ad.X.nnz / (ad.shape[0] * ad.shape[1])
sc.pp.filter_cells(ad, min_genes=200)
ad.var["mt"] = ad.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(ad, qc_vars=["mt"], percent_top=None, log1p=False, inplace=True)
ad = ad[(ad.obs.n_genes_by_counts < 2500) & (ad.obs.pct_counts_mt < 5)].copy()
counts = ad.X.tocsc().copy()
sc.pp.normalize_total(ad, target_sum=1e4)
sc.pp.log1p(ad)
work = ad[:, np.asarray((counts > 0).sum(0)).ravel() >= 3].copy()
n_genes_used = work.n_vars
sc.pp.highly_variable_genes(work, min_mean=0.0125, max_mean=3, min_disp=0.5)
n_hvg = int(work.var.highly_variable.sum())
work = work[:, work.var.highly_variable].copy()
sc.pp.scale(work, max_value=10)
sc.tl.pca(work, svd_solver="arpack", random_state=0)
sc.pp.neighbors(work, n_neighbors=10, n_pcs=40, random_state=0)
sc.tl.umap(work, random_state=0)
for r in RES:
    sc.tl.leiden(work, resolution=r, random_state=0, key_added=f"leiden_{r}")

# Name clusters at resolution 1 by the highest mean z-score of each type's markers.
X = ad.X.tocsc()
col = {g: i for i, g in enumerate(ad.var_names)}
zs = {}
for t, ms in TYPES.items():
    m = np.vstack([np.asarray(X[:, col[g]].todense()).ravel() for g in ms])
    m = (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-9)
    zs[t] = m.mean(0)
ref = work.obs["leiden_1.0"].astype(int).values
names = {}
for c in sorted(set(ref)):
    sel = ref == c
    names[int(c)] = max(TYPES, key=lambda t: zs[t][sel].mean())

u = work.obsm["X_umap"]
u = (u - u.min(0)) / (u.max(0) - u.min(0)).max() * 1000
xy = np.round(u).astype(int)
clusters = {}
for r in RES:
    lab = work.obs[f"leiden_{r}"].astype(int).values
    assert lab.max() < len(B36)
    clusters[str(r)] = "".join(B36[v] for v in lab)
    print(f"resolution {r}: {lab.max() + 1} clusters, sizes {np.bincount(lab).tolist()}")
for c, t in names.items():
    print(f"cluster {c} ({(ref == c).sum()} cells): {t}")
# Expected share of homotypic doublets if cells pair at random: sum of squared
# type shares over the eight marker-named types (quoted in komorki-i-tlo).
type_n = {}
for c, t in names.items():
    type_n[t] = type_n.get(t, 0) + int((ref == c).sum())
shares = np.array(list(type_n.values())) / len(ref)
print("cells per type:", type_n, "sum of squared shares:", round(float((shares ** 2).sum()), 3))

out = {
    "source": "10x Genomics, 3k PBMCs from a Healthy Donor, Cell Ranger 1.1.0 (CC BY 4.0)",
    "raw_shape": list(raw_shape),
    "raw_zero_fraction": round(float(raw_zero), 4),
    "cells": int(ad.n_obs),
    "genes_used": int(n_genes_used),
    "kept_zero_fraction": round(float(1 - counts.nnz / (counts.shape[0] * counts.shape[1])), 4),
    "hvg": n_hvg,
    "pca_variance_ratio": [round(float(v), 5) for v in work.uns["pca"]["variance_ratio"]],
    "resolutions": RES,
    "clusters": clusters,
    "names_res1": [names[c] for c in sorted(names)],
    "xy": xy.ravel().tolist(),
}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print(OUT, f"{OUT.stat().st_size} bytes")
print({k: v for k, v in out.items() if k not in ("xy", "clusters", "pca_variance_ratio")})
print("PCA variance ratio, first 12:", out["pca_variance_ratio"][:12])
print("cumulative variance at 10/20/40/50 PCs:", [round(sum(out["pca_variance_ratio"][:k]), 3) for k in (10, 20, 40, 50)])
