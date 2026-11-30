"""HBB isoforms and gene biotype counts from GENCODE v50 -> src/data/gencode_hbb.json.

Download first (raw files stay outside the repo):
  curl -sSfL -o ../biobook_cache/gencode/gencode.v50.annotation.gtf.gz \
    https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_50/gencode.v50.annotation.gtf.gz
  python scripts/data/gencode_hbb.py ../biobook_cache/gencode/gencode.v50.annotation.gtf.gz

Writes the exons and CDS of four HBB transcripts (drawn in the gene chapter),
the GTF lines of HBB-201 (quoted, shortened, in the text), the number of
genes per gene_type on the primary chromosomes, and how much of the genome the
exons and introns of MANE Select transcripts cover (merged, non-redundant; the
genome length is the sum of chromosome lengths in src/data/cytobands_hg38.json).
"""
import gzip
import json
import re
import sys
from collections import Counter
from pathlib import Path

URL = "https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_50/gencode.v50.annotation.gtf.gz"
OUT = Path(__file__).resolve().parents[2] / "src/data/gencode_hbb.json"
SHOW = ["HBB-201", "HBB-202", "HBB-203", "HBB-205"]
attr = lambda s, k: (re.search(rf'{k} "([^"]+)"', s) or [None, None])[1]

types = Counter()
readthrough = 0
mane = {}
tx = {}
gene = None
lines = []
for line in gzip.open(sys.argv[1], "rt"):
    if line.startswith("#"):
        continue
    f = line.rstrip("\n").split("\t")
    if f[2] == "gene":
        types[attr(f[8], "gene_type")] += 1
        if attr(f[8], "gene_type") == "protein_coding" and 'tag "readthrough_gene"' in f[8]:
            readthrough += 1
    if f[2] == "exon" and 'tag "MANE_Select"' in f[8]:
        mane.setdefault((f[0], attr(f[8], "transcript_id")), []).append((int(f[3]), int(f[4])))
    if 'gene_name "HBB";' not in f[8]:
        continue
    if f[2] == "gene":
        gene = {"id": attr(f[8], "gene_id"), "chrom": f[0], "start": int(f[3]), "end": int(f[4]), "strand": f[6]}
        lines.append(line.rstrip("\n"))
        continue
    name = attr(f[8], "transcript_name")
    if name == "HBB-201" and f[2] in ("transcript", "exon"):
        lines.append(line.rstrip("\n"))
    if name not in SHOW:
        continue
    t = tx.setdefault(name, {"name": name, "id": attr(f[8], "transcript_id"), "type": attr(f[8], "transcript_type"), "exons": [], "cds": []})
    if f[2] == "exon":
        t["exons"].append([int(f[3]), int(f[4])])
    elif f[2] == "CDS":
        t["cds"].append([int(f[3]), int(f[4])])

def merged_bp(ivs):
    total, cur = 0, None
    for a, b in sorted(ivs):
        if cur and a <= cur[1] + 1:
            cur[1] = max(cur[1], b)
        else:
            total += cur[1] - cur[0] + 1 if cur else 0
            cur = [a, b]
    return total + (cur[1] - cur[0] + 1 if cur else 0)


ex_by_chr, in_by_chr = {}, {}
for (chrom, _), ex in mane.items():
    ex = sorted(ex)
    ex_by_chr.setdefault(chrom, []).extend(ex)
    in_by_chr.setdefault(chrom, []).extend((a[1] + 1, b[0] - 1) for a, b in zip(ex, ex[1:]))
bands = json.loads((OUT.parent / "cytobands_hg38.json").read_text())
genome_bp = round(sum(c["length"] for c in bands["chromosomes"]) * 1e6)
mane_exon = sum(merged_bp(v) for v in ex_by_chr.values())
mane_intron = sum(merged_bp(v) for v in in_by_chr.values())

out = {
    "source": URL,
    "gene": gene,
    "transcripts": [{**tx[n], "exons": sorted(tx[n]["exons"]), "cds": sorted(tx[n]["cds"])} for n in SHOW],
    "gtf_hbb201": lines,
    "gene_types": dict(types.most_common()),
    "genes_total": sum(types.values()),
    "protein_coding_readthrough": readthrough,
    "mane_select": {"transcripts": len(mane), "exon_bp": mane_exon, "intron_bp": mane_intron, "genome_bp": genome_bp},
}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print(OUT, OUT.stat().st_size, "bytes")
print(json.dumps({k: out[k] for k in ("gene", "genes_total", "protein_coding_readthrough", "mane_select")}), dict(types.most_common(12)))
print(f"MANE exons {100 * mane_exon / genome_bp:.2f} %, introns {100 * mane_intron / genome_bp:.2f} % of {genome_bp} bp")
