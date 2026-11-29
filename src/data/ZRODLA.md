# Źródła danych użytych w rysunkach

Każdy plik w `src/data/` pochodzi z publicznego źródła albo z symulacji. Surowe pobrania
leżą poza repozytorium (`../biobook_cache/`); skrypty w `scripts/data/` odtwarzają pliki JSON.

| Plik | Źródło | Licencja | Skrypt |
|---|---|---|---|
| `cytobands_hg38.json` | UCSC Genome Browser, hg38 `cytoBandIdeo.txt.gz` | dane UCSC, wolne do użytku | `scripts/data/cytobands.py` |
| `atac_pbmc3k_lengths.json` | 10x Genomics, PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0, pierwsze 3 mln fragmentów (chr1) | CC BY 4.0 | `scripts/data/atac_fragment_lengths.py` |

Symulacje (bez danych zewnętrznych): `TagmentationSim` (cięcia Tn5 w chromatynie z losowo
rozłożonymi nukleosomami) i `FfpeFragmentation` (losowe pęknięcia RNA; parametry poglądowe).

Żadne liczby ani rysunki nie pochodzą z wyników laboratorium autora.
