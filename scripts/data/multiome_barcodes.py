"""ATAC fragments and RNA molecules per barcode in a public 10x Multiome run.

Source: 10x Genomics, "PBMC from a healthy donor - granulocytes removed through
cell sorting (3k)", Cell Ranger ARC 2.0.0, CC BY 4.0, per-barcode metrics:
  curl -sSfL -o ../biobook_cache/10x/pbmc3k_atac/per_barcode_metrics.csv \
    https://cf.10xgenomics.com/samples/cell-arc/2.0.0/pbmc_granulocyte_sorted_3k/pbmc_granulocyte_sorted_3k_per_barcode_metrics.csv
  python scripts/data/multiome_barcodes.py ../biobook_cache/10x/pbmc3k_atac/per_barcode_metrics.csv

RNA molecules = gex_exonic_umis + gex_intronic_umis (the gex_umis_count column is
0 in this release); the median share of intronic molecules in cells is also
reported, the median share of ATAC read pairs from chrM in cells and the Spearman
correlation of fragments and molecules across cells, the 5th and 95th
percentile of fragments per cell and the RNA/ATAC barcode pair of one called cell. Writes src/data/multiome_pbmc3k_barcodes.json: for every
called cell and for a random 2500 of the other barcodes with at least one
fragment or molecule, round(100 * log10(1 + count)) of both counts.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.stats import spearmanr

OUT = Path(__file__).resolve().parents[2] / "src/data/multiome_pbmc3k_barcodes.json"
m = pd.read_csv(sys.argv[1], usecols=["barcode", "gex_barcode", "atac_barcode", "is_cell", "atac_fragments",
                                       "gex_exonic_umis", "gex_intronic_umis", "atac_peak_region_fragments",
                                       "atac_raw_reads", "atac_mitochondrial_reads"])
m["umis"] = m.gex_exonic_umis + m.gex_intronic_umis
any_ = m[(m.atac_fragments + m.umis) > 0]
cells = any_[any_.is_cell == 1]
other = any_[any_.is_cell == 0].sample(n=2500, random_state=1)
lg = lambda v: [int(round(100 * np.log10(1 + x))) for x in v]
same = (m.gex_barcode.str[:16] == m.atac_barcode.str[:16]).mean()
out = {
    "source": "10x Genomics PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0 (CC BY 4.0), per_barcode_metrics.csv",
    "points": "round(100 * log10(1 + count))",
    "n_barcodes": int(len(m)),
    "n_barcodes_with_data": int(len(any_)),
    "n_cells": int(len(cells)),
    "median_fragments_cells": int(cells.atac_fragments.median()),
    "median_umis_cells": int(cells.umis.median()),
    "frac_fragments_in_cells": round(float(cells.atac_fragments.sum() / m.atac_fragments.sum()), 3),
    "frac_umis_in_cells": round(float(cells.umis.sum() / m.umis.sum()), 3),
    "median_intronic_frac_cells": round(float((cells.gex_intronic_umis / cells.umis).median()), 3),
    "median_mito_frac_cells": round(float((cells.atac_mitochondrial_reads / cells.atac_raw_reads).median()), 4),
    "spearman_fragments_umis_cells": round(float(spearmanr(cells.atac_fragments, cells.umis)[0]), 2),
    "median_frip_cells": round(float((cells.atac_peak_region_fragments / cells.atac_fragments).median()), 3),
    "frac_identical_gex_atac_barcode": round(float(same), 4),
    "example_pair_cell": [cells.gex_barcode.iloc[0], cells.atac_barcode.iloc[0]],
    "fragments_cells_p5_p95": [int(cells.atac_fragments.quantile(0.05)), int(cells.atac_fragments.quantile(0.95))],
    "cells_atac": lg(cells.atac_fragments),
    "cells_rna": lg(cells.umis),
    "other_atac": lg(other.atac_fragments),
    "other_rna": lg(other.umis),
}
OUT.write_text(json.dumps(out, separators=(",", ":")))
print(OUT, OUT.stat().st_size, "bytes")
for k, v in out.items():
    if not isinstance(v, list) or len(v) < 5:
        print(k, v)
for q in [0.5, 0.9, 0.99, 0.999]:
    print("other q", q, any_[any_.is_cell == 0].atac_fragments.quantile(q), any_[any_.is_cell == 0].umis.quantile(q))
print("cells min", cells.atac_fragments.min(), cells.umis.min())
