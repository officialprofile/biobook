# Źródła danych użytych w rysunkach

Każdy plik w `src/data/` pochodzi z publicznego źródła albo z symulacji. Surowe pobrania
leżą poza repozytorium (`../biobook_cache/`); skrypty w `scripts/data/` odtwarzają pliki JSON.

| Plik | Źródło | Licencja | Skrypt |
|---|---|---|---|
| `cytobands_hg38.json` | UCSC Genome Browser, hg38 `cytoBandIdeo.txt.gz` | dane UCSC, wolne do użytku | `scripts/data/cytobands.py` |
| `atac_pbmc3k_lengths.json` | 10x Genomics, PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0, pierwsze 3 mln fragmentów (chr1) | CC BY 4.0 | `scripts/data/atac_fragment_lengths.py` |
| `pbmc3k_markers.json` | 10x Genomics, 3k PBMCs from a Healthy Donor, Cell Ranger 1.1.0, macierz `filtered_gene_bc_matrices` (2638 z 2700 komórek po kontroli jakości, typy komórek z klastrów Leiden i markerów; scanpy 1.9.6, anndata 0.10.3, leidenalg 0.10.1, python-igraph 0.10.6, numpy 1.26.1, scipy 1.12.0, scikit-learn 1.3.2, pynndescent 0.5.10; nowsze wersje inaczej dzielą monocyty) | CC BY 4.0 | `scripts/data/pbmc3k_markers.py` |
| `gencode_hbb.json` | GENCODE, wydanie 50 (Ensembl 116), `gencode.v50.annotation.gtf.gz`: transkrypty HBB-201, -202, -203, -205, wiersze GTF HBB-201, liczba genów każdego `gene_type` i pokrycie genomu przez egzony i introny transkryptów MANE Select | dane GENCODE, wolne do użytku | `scripts/data/gencode_hbb.py` |
| `pbmc1k_knee.json` | 10x Genomics, 1k PBMCs from a Healthy Donor (v3 chemistry), Cell Ranger 3.0.0, macierze `raw_feature_bc_matrix.h5` i `filtered_feature_bc_matrix.h5` oraz `metrics_summary.csv`: krzywa rang barkodów (rangi logarytmicznie rozłożone i każda ranga 850–1450), kolano i punkt przegięcia z funkcji barcodeRanks (DropletUtils 1.18.1, R 4.2.2), profil pustych kropel (1–100 UMI); numpy 1.26.1, h5py 3.10.0, scipy 1.12.0 | CC BY 4.0 | `scripts/data/pbmc1k_knee.py` |
| `scatac_pbmc3k_tss.json` | 10x Genomics, PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0: pierwsze 3 mln fragmentów (chr1:10 073–162 029 050) i `per_barcode_metrics.csv` (wywołanie komórek); TSS z GENCODE 50 (1438 transkryptów MANE Select genów kodujących białka, dla porównania 25 910 TSS wszystkich transkryptów): profil cięć Tn5 wokół TSS względem tła 1900–2000 pz, wygładzony średnią z 21 pz, oraz liczba fragmentów i uproszczony TSS enrichment każdego barkodu (±50 pz wobec 1000–2000 pz; wszystkie komórki, losowe 1500 innych barkodów z co najmniej 10 fragmentami); numpy 1.26.1, pandas 1.5.3 | CC BY 4.0; dane GENCODE, wolne do użytku | `scripts/data/scatac_tss.py` |
| `scatac_pbmc3k_sparsity.json` | 10x Genomics, PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0: `atac_peaks.bed`, pierwsze 3 mln fragmentów i komórki z `per_barcode_metrics.csv`: liczba i długość pików w genomie, udział niezerowych pól macierzy komórki × piki na odcinku chr1, podział niezerowych pól na 1, 2, 3 i więcej fragmentów, korelacja pierwszych składowych LSI (TF-IDF jak w Signac `RunTFIDF`, metoda 1) z liczbą fragmentów; scipy 1.12.0, scikit-learn 1.3.2 (`TruncatedSVD`, `random_state=1`) | CC BY 4.0 | `scripts/data/scatac_sparsity.py` |
| `multiome_pbmc3k_barcodes.json` | 10x Genomics, PBMC granulocyte-sorted 3k, Cell Ranger ARC 2.0.0, `per_barcode_metrics.csv`: fragmenty ATAC i cząsteczki RNA (egzonowe + intronowe) każdego barkodu, wszystkie komórki i losowe 2500 z pozostałych barkodów z danymi (`random_state=1`), mediany i udziały w komórkach (także udział cząsteczek z intronów, par odczytów ATAC z `chrM` i korelacja Spearmana fragmentów z cząsteczkami RNA, 5. i 95. percentyl fragmentów na komórkę, para barkodów RNA/ATAC jednej komórki) | CC BY 4.0 | `scripts/data/multiome_barcodes.py` |
| `pbmc3k_umap.json` | 10x Genomics, 3k PBMCs from a Healthy Donor, Cell Ranger 1.1.0, te same kroki co `pbmc3k_markers.json`: współrzędne UMAP 2638 komórek, klastry Leiden przy rozdzielczościach 0,1, 0,5, 1 i 2, wariancja 50 składowych PCA; scanpy 1.9.6, anndata 0.10.3, numpy 1.26.1, scipy 1.12.0, scikit-learn 1.3.2, umap-learn 0.5.4, pynndescent 0.5.10, leidenalg 0.10.1, python-igraph 0.10.6, `random_state=0`, bez ograniczania liczby wątków (z 8 wątkami monocyty dzielą się inaczej) | CC BY 4.0 | `scripts/data/pbmc3k_umap.py` |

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

Rozdziały o barkodach i o pustych kroplach: `SplitPool` liczy odsetek komórek w kolizjach barkodów
ze wzoru 1 − (1 − 1/N)^(n−1) (bez danych), `Barnyard` to symulacja mieszaniny komórek człowieka
i myszy (liczby komórek, dubletów i UMI poglądowe), a `DropletGen`, `SplitPoolPlates`
i `AmbientDroplet` to schematy. Tabela multipletów pochodzi z instrukcji 10x CG000204 Rev D.

Rozdziały o scATAC-seq, multiome, epigenomie i dodatkowych warstwach pomiaru: `PseudobulkTracks`,
`PeakGeneArcs`, `BroadNarrowTracks` i `ChipVsCutTag` to schematy z wymyślonym sygnałem (sumy
krzywych Gaussa i szumu), `AtacToMatrix`, `EnhancerLoop`, `AdtCapture` i `HashingFlow` to schematy
z wymyślonymi pozycjami i liczbami. `WnnSketch` rysuje symulowane punkty czterech typów komórek.
`AdtVsRna` symuluje komórki: RNA genu CD4 z rozkładu Poissona tak, by odsetki komórek z co najmniej
jedną cząsteczką zgadzały się z PBMC 3k (11 % limfocytów T CD4, 25 % monocytów), sygnał
przeciwciała z rozkładu normalnego (parametry poglądowe). Widżet `PeakGeneCorr` symuluje 1500
komórek z ukrytym stanem, otwartym albo zamkniętym pikiem i zliczeniami z rozkładu Poissona
(parametry poglądowe). Sekwencje w rysunkach o bisulficie i o SLAM-seq są przykładowe.

W tekście rozdziału o markerach użyto listy 3804 genów podstawowych Eisenberga i Levanona (2013),
`HK_genes.txt` z tau.ac.il/~elieis/HKG (pobrana do `../biobook_cache/hkg/`), tylko do sprawdzenia,
które klasyczne geny referencyjne są na liście.

Rozdziały o komórce, genie i rodzajach RNA: `IsoformReads` (trzy izoformy jednego genu i stały,
wymyślony zestaw odczytów), schematy `CellVsNucleus`, `LeakyCell` i `ReadsOnGene` (położenie
odczytów i liczby cząsteczek umowne). Wykres `RnaComposition` rysuje przedziały z tabeli 1
w Palazzo i Lee (2015), bez pobierania danych. Długości rRNA w tekście pochodzą z rekordów
NCBI RefSeq (NR_046235.3, NR_003286.4, NR_003287.4, NR_003285.3, NR_023363.1), a liczba genów
tRNA z GtRNAdb (hg38, zestaw wysokiej pewności).

Rozdziały o sekwencjonowaniu (Illumina, AVITI i Nanopore, FASTQ, mapowanie): `TwoColorCalls`
symuluje jasność klastrów w dwóch kanałach (spadek sygnału, utrata fazy i szum poglądowe),
`NanoporeSquiggle` symuluje sygnał prądu (poziom zależny od piątki liter, czasy i szum poglądowe),
`ReadLengths` rysuje poglądowe rozkłady długości odczytów (średnia HiFi 13,5 tys. z Wenger i in.
2019, najdłuższy odczyt 882 tys. z Jain i in. 2018), `QualityProfile` to symulowany profil jakości,
a `PhredSlider` liczy wzór Phred. `BridgeAmp`, `SbsCycle`, `PolonyCluster`, `FastqRecord`,
`CigarDecode`, `Pileup` i `Multimap` to schematy z przykładowymi sekwencjami i odczytami. Udział
niezerowych pól macierzy PBMC 3k (2 286 884 z 32 738 × 2700) podaje `scripts/data/pbmc3k_sparsity.py`
z nagłówka tej samej macierzy co `pbmc3k_markers.json`. Wartości jakości zapisywane przez sekwenatory
(NovaSeq 6000, NovaSeq X, NextSeq 500, AVITI, pliki SRA Lite) liczy `scripts/data/quality_bins.py`
z pierwszych 20 000 odczytów R1 publicznych przebiegów ENA (DRR336476, SRR23100406, SRR22520262,
SRR22721100, DRR1000124, DRR1000974, DRR1000999, DRR191195, DRR1076230; dane publiczne INSDC),
bez zapisywania plików.

Żadne liczby ani rysunki nie pochodzą z wyników laboratorium autora.
