"""Marker and housekeeping genes per blood cell type in a public 10x dataset.

Source: 10x Genomics, "3k PBMCs from a Healthy Donor", Cell Ranger 1.1.0, CC BY 4.0:
https://cf.10xgenomics.com/samples/cell/pbmc3k/pbmc3k_filtered_gene_bc_matrices.tar.gz

  mkdir -p ../biobook_cache/10x/pbmc3k/x && cd ../biobook_cache/10x/pbmc3k
  curl -sSLO https://cf.10xgenomics.com/samples/cell/pbmc3k/pbmc3k_filtered_gene_bc_matrices.tar.gz
  tar xzf pbmc3k_filtered_gene_bc_matrices.tar.gz -C x
  python -I scripts/data/pbmc3k_markers.py ../biobook_cache/10x/pbmc3k/x/filtered_gene_bc_matrices/hg19

Steps follow the scanpy PBMC 3k tutorial: cells with 200-2500 genes and under 5 %
mitochondrial counts, counts scaled to 10,000 per cell and log1p, highly variable
genes, PCA, kNN graph, Leiden clusters. Each cluster gets the cell type whose
canonical markers have the highest mean there; clusters with the same type merge.

Cluster boundaries depend on library versions. The JSON in the repository was made
with scanpy 1.9.6, anndata 0.10.3, numpy 1.26.1, scipy 1.12.0, scikit-learn 1.3.2,
pynndescent 0.5.10, leidenalg 0.10.1 and python-igraph 0.10.6 (random_state=0); newer
versions (e.g. scanpy 1.11.5, leidenalg 0.12.0) split the two monocyte groups differently
(about 423 CD14 and 216 CD16 monocytes instead of 495 and 144).

Writes src/data/pbmc3k_markers.json: per cell type the number of cells, median
counts per cell and the median share of MT- and RPL/RPS counts; per gene the total
count in all kept cells, the fraction of cells with at least one count (frac), the
mean log-normalised expression (mean) and the one-vs-rest AUC.
"""
import json
import sys
from pathlib import Path

import numpy as np
import scanpy as sc
from scipy.stats import rankdata

OUT = Path(__file__).resolve().parents[2] / "src/data/pbmc3k_markers.json"

# Cell types and the markers used to name clusters.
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
# Genes written to the JSON (figures and the gene-picker widget), by group.
GENES = {
    "markery": ["CD3E", "CD3D", "IL7R", "CCR7", "CD4", "CD8A", "CD8B", "GNLY", "NKG7", "KLRD1", "NCAM1",
                "MS4A1", "CD79A", "CD19", "TCL1A", "CD14", "LYZ", "S100A8", "FCGR3A", "MS4A7", "FCER1A",
                "CLEC10A", "CST3", "HLA-DRA", "PPBP", "PF4", "HBB", "PTPRC", "CD34"],
    "podstawowe": ["ACTB", "GAPDH", "B2M", "PPIA", "RPLP0", "TBP", "HPRT1"],
    "zakłócające": ["MT-CO1", "MT-ND1", "RPL13", "RPS12", "MALAT1", "NEAT1", "FOS", "JUN", "EGR1",
                    "HSPA1A", "XIST", "RPS4Y1", "MKI67", "TOP2A", "ISG15", "IFI6"],
}


def auc(x, labels):
    """One-vs-rest AUC (Mann-Whitney U / n1 n0) of expression x for boolean labels."""
    r = rankdata(x)
    n1 = labels.sum()
    n0 = len(x) - n1
    return float((r[labels].sum() - n1 * (n1 + 1) / 2) / (n1 * n0))


ad = sc.read_10x_mtx(sys.argv[1], var_names="gene_symbols", cache=False)
ad.var_names_make_unique()
raw_cells = ad.n_obs
sc.pp.filter_cells(ad, min_genes=200)
ad.var["mt"] = ad.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(ad, qc_vars=["mt"], percent_top=None, log1p=False, inplace=True)
ad = ad[(ad.obs.n_genes_by_counts < 2500) & (ad.obs.pct_counts_mt < 5)].copy()
counts = ad.X.tocsc().copy()
sc.pp.normalize_total(ad, target_sum=1e4)
sc.pp.log1p(ad)
# Genes in fewer than 3 cells stay in `ad` for the lookups below (HBB, XIST)
# and leave only the copy used for clustering.
work = ad[:, np.asarray((counts > 0).sum(0)).ravel() >= 3].copy()
sc.pp.highly_variable_genes(work, min_mean=0.0125, max_mean=3, min_disp=0.5)
work = work[:, work.var.highly_variable].copy()
sc.pp.scale(work, max_value=10)
sc.tl.pca(work, svd_solver="arpack", random_state=0)
sc.pp.neighbors(work, n_neighbors=10, n_pcs=40, random_state=0)
sc.tl.leiden(work, resolution=1.0, random_state=0)

X = ad.X.tocsc()
names = list(ad.var_names)
col = {g: i for i, g in enumerate(names)}


def dense(g):
    return np.asarray(X[:, col[g]].todense()).ravel()


# Name each cluster by the highest mean z-score of its type's markers.
zs = {}
for t, ms in TYPES.items():
    m = np.vstack([dense(g) for g in ms])
    m = (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-9)
    zs[t] = m.mean(0)
cl = work.obs.leiden.astype(str).values
label = np.empty(ad.n_obs, dtype=object)
for c in sorted(set(cl), key=int):
    sel = cl == c
    score = {t: zs[t][sel].mean() for t in TYPES}
    best = max(score, key=score.get)
    label[sel] = best
    print(f"cluster {c:>2}: {sel.sum():4d} cells -> {best:12s}",
          " ".join(f"{t}={v:+.2f}" for t, v in score.items()))

types = list(TYPES)
n = {t: int((label == t).sum()) for t in types}
genes = [g for grp in GENES.values() for g in grp if g in col]
missing = [g for grp in GENES.values() for g in grp if g not in col]
data = {}
for g in genes:
    x = dense(g)
    raw = np.asarray(counts[:, col[g]].todense()).ravel()
    det = raw > 0
    data[g] = {
        "total": int(raw.sum()),
        "frac": [round(float(det[label == t].mean()), 3) for t in types],
        "mean": [round(float(x[label == t].mean()), 3) for t in types],
        "auc": [round(auc(x, label == t), 3) for t in types],
    }

umis = np.asarray(counts.sum(1)).ravel()
mt = np.asarray(counts[:, ad.var_names.str.startswith("MT-")].sum(1)).ravel() / umis
rp = np.asarray(counts[:, ad.var_names.str.match(r"^RP[LS]\d")].sum(1)).ravel() / umis
per_type = {
    "median_umis": [int(np.median(umis[label == t])) for t in types],
    "median_mt_frac": [round(float(np.median(mt[label == t])), 3) for t in types],
    "median_rp_frac": [round(float(np.median(rp[label == t])), 3) for t in types],
}
for i, t in enumerate(types):
    print(f"{t:12s} median UMIs {per_type['median_umis'][i]:6d}  MT- {per_type['median_mt_frac'][i]:.3f}  RPL/RPS {per_type['median_rp_frac'][i]:.3f}")
OUT.write_text(json.dumps({
    "source": "10x Genomics, 3k PBMCs from a Healthy Donor, Cell Ranger 1.1.0 (CC BY 4.0)",
    "cells_raw": int(raw_cells),
    "cells": int(ad.n_obs),
    "median_umis": int(np.median(umis)),
    "median_genes": int(np.median(np.asarray((counts > 0).sum(1)).ravel())),
    "median_mt_frac": round(float(np.median(mt)), 4),
    "median_rp_frac": round(float(np.median(rp)), 4),
    "types": types,
    "n": [n[t] for t in types],
    "per_type": per_type,
    "groups": {k: [g for g in v if g in col] for k, v in GENES.items()},
    "genes": data,
}, ensure_ascii=False, separators=(",", ":")))
print(OUT, ad.n_obs, "cells of", raw_cells, "; missing genes:", missing)
print("cells per type:", n)
for g in ["CD3E", "IL7R", "CD4", "CD8A", "MS4A1", "CD79A", "CD19", "HLA-DRA", "TCL1A", "CD14", "LYZ", "FCGR3A",
          "NCAM1", "PPBP", "HBB", "ACTB", "GAPDH", "B2M", "TBP", "HPRT1", "MALAT1", "MKI67"]:
    if g in data:
        print(f"{g:8s} frac", data[g]["frac"], "auc", data[g]["auc"])
print("median UMIs", int(np.median(umis)), "median mt", round(float(np.median(mt)), 4))
