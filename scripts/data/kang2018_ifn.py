"""Interferon-stimulated genes in blood cells before and after interferon beta.

Source: Kang H. M. et al. (2018) Nat Biotechnol 36, 89-94, GEO GSE96583 (batch 2):
PBMCs from 8 lupus patients, pooled, half left untreated ("ctrl") and half stimulated with
interferon beta for 6 hours ("stim"), 10x Chromium v2. Cell types and singlet calls are the
authors' table GSE96583_batch2.total.tsne.df.tsv.gz.

  mkdir -p ../biobook_cache/kang2018 && cd ../biobook_cache/kang2018
  curl -O https://ftp.ncbi.nlm.nih.gov/geo/series/GSE96nnn/GSE96583/suppl/GSE96583_RAW.tar
  curl -O https://ftp.ncbi.nlm.nih.gov/geo/series/GSE96nnn/GSE96583/suppl/GSE96583_batch2.genes.tsv.gz
  curl -O https://ftp.ncbi.nlm.nih.gov/geo/series/GSE96nnn/GSE96583/suppl/GSE96583_batch2.total.tsne.df.tsv.gz
  tar xf GSE96583_RAW.tar GSM2560248_2.1.mtx.gz GSM2560248_barcodes.tsv.gz \
      GSM2560249_2.2.mtx.gz GSM2560249_barcodes.tsv.gz

Run from the repository root:
  /mnt/Work/dpanas/env/bin/python scripts/data/kang2018_ifn.py ../biobook_cache/kang2018

Output: src/data/kang2018_ifn.json - for each cell type and condition the number of singlets,
the median UMIs per cell and, for each gene, the percentage of cells with at least one UMI.
"""
import gzip
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.io import mmread

src = Path(sys.argv[1])
out = Path('src/data/kang2018_ifn.json')

GENES = ['ISG15', 'IFI6', 'MX1', 'IFIT3', 'CXCL10', 'GBP1']
TYPES = {
    'CD14+ Monocytes': 'mono CD14',
    'FCGR3A+ Monocytes': 'mono CD16',
    'Dendritic cells': 'DC',
    'B cells': 'B',
    'CD4 T cells': 'T CD4',
    'CD8 T cells': 'T CD8',
    'NK cells': 'NK',
}

genes = pd.read_csv(src / 'GSE96583_batch2.genes.tsv.gz', sep='\t', header=None, names=['id', 'sym'])
meta = pd.read_csv(src / 'GSE96583_batch2.total.tsne.df.tsv.gz', sep='\t', index_col=0)

res = {'genes': GENES, 'types': list(TYPES.values()), 'data': {}}
for cond, gsm, part in [('ctrl', 'GSM2560248', '2.1'), ('stim', 'GSM2560249', '2.2')]:
    m = mmread(gzip.open(src / f'{gsm}_{part}.mtx.gz')).tocsc()  # genes x cells
    with gzip.open(src / f'{gsm}_barcodes.tsv.gz', 'rt') as f:
        bcs = [l.strip() for l in f]
    md = meta[meta['stim'] == cond]
    # the authors' table lists the cells of each condition in barcode-file order; stimulated
    # barcodes that also occur among the controls carry the suffix -11 instead of -1
    assert [b.replace('-11', '-1') for b in md.index] == bcs, cond
    umi = np.asarray(m.sum(axis=0)).ravel()
    for ct, short in TYPES.items():
        sel = np.where((md['cell'].values == ct) & (md['multiplets'].values == 'singlet'))[0]
        row = {'n': int(len(sel)), 'median_umi': int(np.median(umi[sel]))}
        for g in GENES:
            gi = int(np.where(genes['sym'].values == g)[0][0])
            v = m[gi, :].toarray().ravel()[sel]
            row[g] = round(100 * float((v > 0).mean()), 1)
        res['data'].setdefault(short, {})[cond] = row

out.write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(json.dumps(res['data'], indent=1))
