"""Genes of human mtDNA (chrM = rCRS, 16 569 bp) from GENCODE v50 -> src/data/mtdna_genes.json.

Download first (raw files stay outside the repo):
  curl -sSfL -o ../biobook_cache/gencode/gencode.v50.annotation.gtf.gz \
    https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_50/gencode.v50.annotation.gtf.gz
  python scripts/data/mtdna_genes.py ../biobook_cache/gencode/gencode.v50.annotation.gtf.gz

Writes every chrM gene as [name, start, end, strand, type] with 1-based inclusive
coordinates as in the GTF; type is protein_coding, Mt_rRNA or Mt_tRNA. GENCODE does
not annotate the control region (D-loop); its ends come from the NCBI RefSeq
record NC_012920.1 (feature D-loop, 16024..16569 and 1..576).
"""
import gzip
import json
import re
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "src/data/mtdna_genes.json"
attr = lambda s, k: re.search(rf'{k} "([^"]+)"', s)[1]

genes = []
for line in gzip.open(sys.argv[1], "rt"):
    if not line.startswith("chrM\t"):
        continue
    f = line.rstrip("\n").split("\t")
    if f[2] != "gene":
        continue
    genes.append([attr(f[8], "gene_name"), int(f[3]), int(f[4]), f[6], attr(f[8], "gene_type")])

out = {
    "source": "GENCODE v50, gencode.v50.annotation.gtf.gz, chrM gene records",
    "length": 16569,
    "dloop": [16024, 576],
    "genes": genes,
}
OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n")
print(len(genes), "genes ->", OUT)
