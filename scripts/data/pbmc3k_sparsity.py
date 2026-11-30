"""Share of non-zero entries in the 10x PBMC 3k count matrix (Cell Ranger 1.1.0,
filtered_gene_bc_matrices/hg19), quoted in the chapter on mapping and counting.

Reads only the Matrix Market header of the copy in ../biobook_cache/10x/pbmc3k/
(see pbmc3k_markers.py for the download). Prints genes, cells, non-zero entries
and their share; nothing is written to src/data/.
"""
from pathlib import Path

MTX = Path(__file__).resolve().parents[2].parent / 'biobook_cache/10x/pbmc3k/x/filtered_gene_bc_matrices/hg19/matrix.mtx'

with open(MTX) as fh:
    for line in fh:
        if line.startswith('%'):
            continue
        genes, cells, nnz = map(int, line.split())
        break

share = nnz / (genes * cells)
print(f'genes {genes}, cells {cells}, non-zero {nnz}, share {share:.4f}')
