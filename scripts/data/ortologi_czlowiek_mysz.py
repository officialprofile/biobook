"""Human-mouse orthology of protein-coding genes in Ensembl, and the Tirosh cell-cycle list.

Source: Ensembl 116 (June 2026) BioMart, GRCh38.p14 and GRCm39, public data
(https://www.ensembl.org/info/about/legal/). Genes with biotype protein_coding on the
primary chromosomes (1-22, X, Y, MT for human; 1-19, X, Y, MT for mouse), with the
homologue attributes of the other species. Downloads once into ../biobook_cache/vii_b/ensembl/.

The cell-cycle gene lists are Seurat's `cc.genes` (Tirosh et al. 2016; 43 S and
54 G2/M genes), written to ../biobook_cache/vii_b/cc_genes_orig.tsv with
  Rscript -e 'library(Seurat); writeLines(c(paste0("S\\t", cc.genes$s.genes),
              paste0("G2M\\t", cc.genes$g2m.genes)), "cc_genes_orig.tsv")'
(Seurat 5.6.0).

A gene counts as one2one when Ensembl gives it a one-to-one ortholog, otherwise
one2many or many2many when it has such an ortholog, otherwise none.

  python -I scripts/data/ortologi_czlowiek_mysz.py

Writes src/data/ortologi_czlowiek_mysz.json.
"""
import csv
import json
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT.parent / "biobook_cache/vii_b"
OUT = ROOT / "src/data/ortologi_czlowiek_mysz.json"
MART = "https://jun2026.archive.ensembl.org/biomart/martservice"

QUERY = (
    '<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE Query><Query virtualSchemaName="default" '
    'formatter="TSV" header="1" uniqueRows="1" datasetConfigVersion="0.6">'
    '<Dataset name="{ds}" interface="default"><Filter name="biotype" value="protein_coding"/>'
    '<Filter name="chromosome_name" value="{chrom}"/>'
    '<Attribute name="ensembl_gene_id"/><Attribute name="external_gene_name"/>'
    '<Attribute name="{o}_homolog_ensembl_gene"/><Attribute name="{o}_homolog_associated_gene_name"/>'
    '<Attribute name="{o}_homolog_orthology_type"/><Attribute name="{o}_homolog_orthology_confidence"/>'
    "</Dataset></Query>"
)
SPECIES = {
    "human": ("hsapiens_gene_ensembl", "mmusculus", [str(i) for i in range(1, 23)] + ["X", "Y", "MT"], "human_mouse_chr.tsv"),
    "mouse": ("mmusculus_gene_ensembl", "hsapiens", [str(i) for i in range(1, 20)] + ["X", "Y", "MT"], "mouse_human_chr.tsv"),
}
ORDER = ["ortholog_one2one", "ortholog_one2many", "ortholog_many2many"]


def fetch(sp):
    ds, other, chrom, name = SPECIES[sp]
    path = CACHE / "ensembl" / name
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        q = QUERY.format(ds=ds, chrom=",".join(chrom), o=other)
        subprocess.run(["curl", "-sSL", "-m", "600", "-o", str(path), f"{MART}?query={quote(q)}"], check=True)
    rows = list(csv.reader(path.open(), delimiter="\t"))[1:]
    genes = defaultdict(lambda: {"name": "", "types": set(), "orth": set()})
    for gid, name, oid, oname, typ, conf in rows:
        g = genes[gid]
        g["name"] = name
        if typ:
            g["types"].add(typ)
            g["orth"].add(oname)
    for g in genes.values():
        g["cls"] = next((t.replace("ortholog_", "") for t in ORDER if t in g["types"]), "none")
    return genes


def family(name):
    m = re.match(r"^([A-Za-z]+)", name)
    return m.group(1) if m else name


def main():
    out = {"ensembl": 116, "assemblies": {"human": "GRCh38.p14", "mouse": "GRCm39"}}
    by_name = {}
    for sp in SPECIES:
        genes = fetch(sp)
        counts = Counter(g["cls"] for g in genes.values())
        none_fam = Counter(family(g["name"]) for g in genes.values() if g["cls"] == "none" and g["name"])
        out[sp] = {
            "genes": len(genes),
            "classes": {k: counts.get(k, 0) for k in ["one2one", "one2many", "many2many", "none"]},
            "none_families": dict(none_fam.most_common(6)),
        }
        by_name[sp] = {g["name"]: g for g in genes.values() if g["name"]}

    def ex(sp, name):
        g = by_name[sp].get(name)
        return {"cls": g["cls"], "orthologs": sorted(o for o in g["orth"] if o)} if g else None

    out["examples"] = {
        "human": {n: ex("human", n) for n in ["GAPDH", "MKI67", "RHO", "CXCL8", "CD1A", "NOTCH2NLA", "CYP2D6", "FCGR3A", "FCGR3B", "HBB", "MYH2", "MYH4", "POLD3", "ATAD2", "CKS1B"]},
        "mouse": {n: ex("mouse", n) for n in ["Gapdh", "Ly6g", "Klra1", "Mup1", "Hbb-bs", "Myh4"]},
    }
    out["mouse"]["mup_genes"] = sum(1 for n in by_name["mouse"] if re.match(r"^Mup\d", n))

    # Tirosh cell-cycle list: Ensembl class and whether title-casing the human symbol gives the mouse ortholog.
    cc = [line.split("\t") for line in (CACHE / "cc_genes_orig.tsv").read_text().split("\n") if line]
    tir = Counter()
    naive_ok = 0
    missing = []
    for _, sym in cc:
        g = by_name["human"].get(sym)
        if g is None:
            tir["symbol_not_in_ensembl"] += 1
            missing.append(sym)
            continue
        tir[g["cls"]] += 1
        if g["cls"] == "none":
            missing.append(sym)
        naive_ok += (sym[0] + sym[1:].lower()) in g["orth"]
    out["tirosh"] = {"genes": len(cc), "classes": dict(tir), "titlecase_matches": naive_ok, "missing": missing}
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
