# Źródła danych użytych w rysunkach

Każdy plik w `src/data/` pochodzi z publicznego źródła albo z symulacji. Surowe pobrania
leżą poza repozytorium (`../biobook_cache/`); skrypty w `scripts/data/` odtwarzają pliki JSON.

| Plik | Źródło | Licencja | Skrypt |
|---|---|---|---|
| `cytobands_hg38.json` | UCSC Genome Browser, hg38 `cytoBandIdeo.txt.gz` | dane UCSC, wolne do użytku | `scripts/data/cytobands.py` |
| `atac_pbmc3k_lengths.json` | 10x Genomics, PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0, pierwsze 3 mln fragmentów (chr1) | CC BY 4.0 | `scripts/data/atac_fragment_lengths.py` |
| `pbmc3k_markers.json` | 10x Genomics, 3k PBMCs from a Healthy Donor, Cell Ranger 1.1.0, macierz `filtered_gene_bc_matrices` (2638 z 2700 komórek po kontroli jakości, typy komórek z klastrów Leiden i markerów; scanpy 1.9.6, anndata 0.10.3, leidenalg 0.10.1, python-igraph 0.10.6, numpy 1.26.1, scipy 1.12.0, scikit-learn 1.3.2, pynndescent 0.5.10; nowsze wersje inaczej dzielą monocyty) | CC BY 4.0 | `scripts/data/pbmc3k_markers.py` |
| `gencode_hbb.json` | GENCODE, wydanie 50 (Ensembl 116), `gencode.v50.annotation.gtf.gz`: transkrypty HBB-201, -202, -203, -205, wiersze GTF HBB-201, liczba genów każdego `gene_type` i pokrycie genomu przez egzony i introny transkryptów MANE Select | dane GENCODE, wolne do użytku | `scripts/data/gencode_hbb.py` |

Symulacje (bez danych zewnętrznych): `TagmentationSim` (cięcia Tn5 w chromatynie z losowo
rozłożonymi nukleosomami) i `FfpeFragmentation` (losowe pęknięcia RNA; parametry poglądowe).
Modele bez danych: `PcrGrowth` (wzrost w PCR z wydajnością malejącą w miarę przybywania
produktu; parametry poglądowe), `PcrSaturation` (oczekiwana liczba unikalnych cząsteczek przy
losowaniu odczytów, liczba kopii z rozkładu gamma), `InsertReadthrough` (długości insertów
z rozkładu log-normalnego; parametry poglądowe) i `UmiNetwork` (przykładowe liczby odczytów).
Symulacje w rozdziale o różnicowaniu: `TrajectorySim` (komórki wzdłuż rozgałęzionej ścieżki,
przebiegi ekspresji czterech genów i zera z gubienia; parametry poglądowe) i `VelocityPhase`
(model kinetyki RNA z La Manno i in. 2018: transkrypcja, splicing i rozpad o stałych tempach;
parametry poglądowe).

W tekście rozdziału o markerach użyto listy 3804 genów podstawowych Eisenberga i Levanona (2013),
`HK_genes.txt` z tau.ac.il/~elieis/HKG (pobrana do `../biobook_cache/hkg/`), tylko do sprawdzenia,
które klasyczne geny referencyjne są na liście.

Rozdziały o komórce, genie i rodzajach RNA: `IsoformReads` (trzy izoformy jednego genu i stały,
wymyślony zestaw odczytów), schematy `CellVsNucleus`, `LeakyCell` i `ReadsOnGene` (położenie
odczytów i liczby cząsteczek umowne). Wykres `RnaComposition` rysuje przedziały z tabeli 1
w Palazzo i Lee (2015), bez pobierania danych. Długości rRNA w tekście pochodzą z rekordów
NCBI RefSeq (NR_046235.3, NR_003286.4, NR_003287.4, NR_003285.3, NR_023363.1), a liczba genów
tRNA z GtRNAdb (hg38, zestaw wysokiej pewności).

Żadne liczby ani rysunki nie pochodzą z wyników laboratorium autora.
