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
| `mtdna_genes.json` | GENCODE, wydanie 50, `gencode.v50.annotation.gtf.gz`: rekordy `gene` z `chrM` (nazwa, początek, koniec, nić, `gene_type`); granice regionu kontrolnego (16024–576) z rekordu NCBI RefSeq NC_012920.1 | dane GENCODE i NCBI, wolne do użytku | `scripts/data/mtdna_genes.py` |
| `gene_density_hg38.json` | GENCODE, wydanie 50: liczba genów `protein_coding` (bez genów `readthrough`) w oknach 5 mln pz na chromosomach 1–22 i X, według początku genu; długości chromosomów i położenie centromerów z `cytobands_hg38.json` | dane GENCODE i UCSC, wolne do użytku | `scripts/data/gene_density.py` |
| `kang2018_ifn.json` | Kang i in. (2018), [GEO GSE96583](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE96583), batch 2: PBMC ośmiu dawców, kontrola i stymulacja interferonem β przez 6 godzin; typy komórek i oznaczenia singletów z tabeli autorów. Dla siedmiu typów: liczba singletów, mediana UMI i odsetek komórek z co najmniej jednym UMI dla sześciu genów | publiczne dane GEO; pochodzenie i autorzy jak w rekordzie zbioru | `scripts/data/kang2018_ifn.py` |
| `pbmc3k_cykl.json` | Ten sam publiczny zbiór PBMC 3k i filtr 2638 komórek co `pbmc3k_markers.json`; normalizacja do 10 000 zliczeń, log1p i `scanpy.tl.score_genes_cell_cycle` (`random_state=0`, scanpy 1.9.6). Listy faz S i G2/M z `Seurat::cc.genes` według Tirosha i in. (2016); etykiety są wynikiem algorytmu, nie pomiarem rzeczywistej fazy cyklu | dane 10x Genomics: CC BY 4.0; listy genów z cytowanej publikacji i pakietu Seurat | `scripts/data/pbmc3k_cykl.py` |
| `ortologi_czlowiek_mysz.json` | Ensembl 116, [archiwum BioMart z czerwca 2026](https://jun2026.archive.ensembl.org/biomart/martview), GRCh38.p14 i GRCm39: geny `protein_coding` na głównych chromosomach i relacje ortologii. Klasa `none` oznacza brak relacji w tym eksporcie, nie dowód braku biologicznego odpowiednika. Porównanie listy `Seurat::cc.genes` z nazwami i relacjami w eksporcie | [warunki wykorzystania Ensembl](https://www.ensembl.org/info/about/legal/) | `scripts/data/ortologi_czlowiek_mysz.py` |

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

Rozdziały o przygotowaniu próbki i o histologii: `SampleJourney`, `DissociationBias` (długości
słupków umowne, przyczyny z prac cytowanych w rozdziale), `FixFreezeChoice`, `TissueTypes`
(rozmiary komórek według podręczników histologii, kształty rysowane), `HistoArtefacts` i `IhcVsIf`
to schematy bez danych. Jedyny prawdziwy obraz, `public/img/histologia-he.webp` (rysunek `HeZoom`),
to trzy wycinki obrazu H&E z zestawu 10x Genomics „Human Breast Cancer: Ductal Carcinoma In Situ,
Invasive Carcinoma (FFPE)”, Space Ranger 1.3.0 (`Visium_FFPE_Human_Breast_Cancer_image.tif`
i `tissue_positions_list.csv`), licencja CC BY 4.0; rozmiar piksela 0,345 µm wyliczony z odległości
sąsiednich punktów Visium (100 µm) i zgodny z nagłówkiem TIFF (XResolution 29 000 px/cm,
ImageDescription „VS-AREA.TLc.20x-RGB”). Skrypt: `scripts/data/histologia_he.py` (Pillow 10.0.0,
numpy 1.26.1); pobrane pliki w `../biobook_cache/tkanki/visium_ffpe_breast/`.

Rozdział o transkryptomice przestrzennej: `SpotResolution` i `SegmentationSketch` rysują
symulowaną tkankę z `src/lib/przestrzen.ts` (komórki czterech typów z rozmieszczenia losowego,
granice z diagramu Woronoja, jądra przesunięte w komórce, część jąder poza skrawkiem; rozmiary
i proporcje poglądowe; RNA rozłożone równo w komórce, bez dyfuzji). Siatki punktów pomiaru mają
wymiary z dokumentacji 10x Genomics (plamki 55 µm co 100 µm, kwadraty 2 i 8 µm), a poszerzenie
jąder o 5 i 15 µm odpowiada wersjom oprogramowania Xenium. `SpatialCapture` i `SpatialCoords`
to schematy z wymyślonymi punktami.

Rozdział o obrazowaniu spektrometrią mas: masy jonów i proporcje izotopów w `MsiSpectrum`,
`KendrickPlot` i `MassResolution` liczy `src/lib/msi.ts` ze wzorów sumarycznych (masy atomów
z AME 2020, Wang i in. 2021; częstości izotopów IUPAC, Meija i in. 2016). Wysokości pików,
skład widm i obszary tkanki w `IonImage` są wymyślone. `MsiSources` to schemat.

Część V (zmienność genetyczna, DNA mitochondrialne, liczba kopii, fuzje i mutacje):
`AlleleFractions` symuluje udział allelu w 3000 miejscach heterozygotycznych (pokrycie z rozkładu
Poissona o średniej 60, odczyty ALT z rozkładu dwumianowego), widżet `HetDepth` liczy rozkład
dwumianowy liczby odczytów ALT, `CopyNumberStates` symuluje głębokość i udział allelu B w czterech
stanach liczby kopii (szum poglądowy), a widżet `CnvSmoothing` symuluje zliczenia UMI 60 komórek
(geny rozłożone jak w `gene_density_hg38.json`, ekspresja z rozkładu log-normalnego, zliczenia
z rozkładu Poissona; parametry poglądowe) i kroki inferCNV. `MtGenomeMap` rysuje `mtdna_genes.json`,
`ArmVsFocal` i `Translocation` rysują ideogramy z `cytobands_hg38.json` (miejsca pęknięć BCR i ABL1
przybliżone, odcinek 17q12 schematyczny), a `VariantTypes`, `VcfRecord`, `HaplogroupTree`,
`Heteroplasmy`, `CloneTree`, `FusionReads` i `DriverPassenger` to schematy z wymyślonymi sekwencjami,
liczbami kopii i odsetkami. Udział odczytów ATAC z `chrM` w zbiorze PBMC Multiome 3k pochodzi
z `multiome_pbmc3k_barcodes.json`, długość egzonów MANE Select z `gencode_hbb.json`, a położenie
genów TMPRSS2 i ERG z GENCODE 50. Mutacje linii komórkowych w tekście pochodzą z rekordów
Cellosaurus (CVCL_0030, CVCL_0291, CVCL_0023, CVCL_0004, CVCL_7526, pobranych przez
api.cellosaurus.org do `../biobook_cache/agent_v/`) i z cytowanych publikacji.

Rozdziały o krwi, odporności, tkankach, cyklu komórkowym i porównaniu gatunków:
`IsgShift` korzysta z `kang2018_ifn.json`, a `OrthologyMap` z `ortologi_czlowiek_mysz.json`.
`CellCycleScores` symuluje 600 komórek, przebiegi ekspresji genów faz S i G2/M oraz
zliczenia z rozkładu Poissona (dla dużych średnich z przybliżenia normalnego); punktacje
odejmują ekspresję genów kontrolnych, a parametry są poglądowe. `BloodSmear`, `SampleTypes`,
`GranuleGenes`, `ImmuneTree`, `AntigenPresentation`, `LymphNode`, `SkinLayers`, `LiverGut`,
`BrainCells`, `RetinaLayers`, `MuscleFibre`, `CellCycleWheel`, `CellDeath`, `GeneNaming`
i `CreLox` to schematy; rozmiary, układ komórek i szerokości pasm ekspresji służą ilustracji
mechanizmów opisanych w źródłach poszczególnych rozdziałów.

Rozdziały o drobnoustrojach i zanieczyszczeniach: `ViralAmbient` symuluje zliczenia RNA
gospodarza i wirusa w pustych kroplach oraz komórkach (parametry poglądowe), `KitomeCurve`
liczy udział stałej domieszki DNA odczynników jako `c / (c + x)`, gdzie `x` jest ilością DNA
próbki. `BacteriumVsHuman`, `OperonMrna`, `TaxonClassify`, `ContaminationSources`
i `ContaminationScreen` to schematy z przykładowymi sekwencjami i liczbami.

Dodatki B–E: miniaturowe rekordy sekwencji, mapowań, przedziałów, wariantów i macierzy
w „Formatach plików” są wymyślone, zgodnie ze specyfikacjami wskazanymi przy przykładach.
Identyfikatory HBB i wariantu rs334 w „Bazach danych” oraz „Nazewnictwie” pochodzą
z publicznych rekordów HGNC, Ensembl, RefSeq, UniProt i ClinVar, podlinkowanych w dodatkach.
Przykład GEO/SRA/ENA odsyła do opisanego wyżej publicznego GSE96583 (Kang i in. 2018).
Nie pobierano nowych zestawów wyników biologicznych.

Dodatek D: `LibraryMolarity` i `src/lib/units.ts` liczą stężenie molowe dwuniciowego DNA
oraz liczbę cząsteczek. Masa molowa 660 g/mol na parę zasad to przybliżenie z dokumentacji
[Illumina Clarity LIMS](https://support-docs.illumina.com/SW/ClarityLIMS/ClarityIPP/Content/SW/ClarityLIMS/Protocols/IPPMiniSeqv1_swCL.htm),
a stała Avogadra 6,02214076 × 10²³ mol⁻¹ jest dokładna według
[definicji SI, BIPM 2018](https://www.bipm.org/en/-/resolution-cgpm-26-1).
Stężenia, długości, objętości, liczby odczytów i komórek oraz wymiary obrazu w przykładach
są założeniami rachunkowymi. Przybliżoną masę genomu policzono dla długości 3 miliardów pz
(rząd wielkości ludzkiego genomu z [NHGRI](https://www.genome.gov/about-genomics/fact-sheets/DNA-Sequencing-Fact-Sheet)).
Średnica erytrocytu 7–8 µm pochodzi z
[OpenStax, Anatomy and Physiology, 18.3](https://openstax.org/books/anatomy-and-physiology/pages/18-3-erythrocytes),
a orientacyjne 10–30 pg RNA na komórkę ssaka i udział 1–5% mRNA z
[instrukcji Dynabeads mRNA DIRECT, Rev. 009, s. 2](https://documents.thermofisher.com/TFS-Assets/LSG/manuals/dynabeads_mRNA_direct_man.pdf).

Część X (AI i metody obliczeniowe): `RepresentationFlow`, `AutoencoderFlow`,
`ProteinModelTasks` i `GroupedSplit` to schematy bez danych pomiarowych i bez wyników
uruchomienia modeli. `GroupedSplit` przedstawia 18 wymyślonych komórek od sześciu
fikcyjnych dawców A–F, po trzy komórki na dawcę, przy dwóch regułach podziału.
Wektory `(1, 0)`, `(0,8, 0,6)` i `(0, 1)`, przykład obserwowanego zera i modelowej
średniej 2,4, a także przykład dwóch dni przygotowania grup są wymyślone.

`ContrastiveTemperature` oraz `src/lib/contrastive.ts` obliczają softmax i stratę
InfoNCE dla stałych, wymyślonych podobieństw kosinusowych `[0.7, 0.65, 0.2, -0.1]`.
Wzór pochodzi z [van den Oord i in. 2018](https://arxiv.org/abs/1807.03748).
Suwak zmienia wyłącznie temperaturę; widżet nie trenuje sieci.

Przykład punktacji wariantu białka używa wymyślonego fragmentu `MKAGSV` i wymyślonych
prawdopodobieństw 0,20 i 0,05, aby pokazać logarytm ich ilorazu; metoda masked marginal
jest opisana przez [Meiera i in. 2021](https://papers.nips.cc/paper_files/paper/2021/hash/f51338d736f95dd42427296047067694-Abstract.html).
Średnia pLDDT 90 dla dwóch domen po 100 aminokwasów z wynikiem 95 i 20-pozycyjnego
łącznika z wynikiem 40 to rachunek poglądowy. Progi interpretacji pLDDT pochodzą
z [dokumentacji AlphaFold Database](https://alphafold.ebi.ac.uk/faq).
Macierz pomyłek dla 1000 obiektów (20 w klasie rzadkiej, 15 trafień, 15 fałszywych
wskazań, 5 pominięć, 965 poprawnych odrzuceń) jest przykładem rachunkowym.
Publikacje i dokumentacje modeli są wymienione w źródłach poszczególnych rozdziałów.
Do napisania części X nie pobierano wag modeli ani danych do ich treningu.

Rozbudowane wizualizacje części X korzystają z autorskich przykładów dydaktycznych:

- `EmbeddingAngle` i `src/lib/ai-visuals.ts` obliczają wektory jednostkowe `(1, 0)`
  oraz `(cos θ, sin θ)`, ich podobieństwo `cos θ` i odległość `√(2 − 2 cos θ)`.
  Kąt zmienia się od 0° do 180°. Rysunek nie przedstawia komórek ani wyuczonych embeddingów.
- `VaeDistribution` i `src/lib/vae-demo.ts` porównują rozkłady normalne `N(μ, σ²)`
  oraz `N(0, 1)`. Suwaki mają zakresy `μ ∈ [−2, 2]`, `σ ∈ [0,3; 1,5]`,
  a początkowe wartości wynoszą 0,8 i 0,6. Gęstości są próbkowane w 201 punktach
  na odcinku `[−7, 7]`; KL jest obliczana analitycznie jako
  `(μ² + σ² − 1 − ln σ²) / 2`, zgodnie z przykładem gaussowskim VAE
  [Kingmy i Wellinga](https://arxiv.org/abs/1312.6114). Nie trenowano enkodera.
- `CountReconstruction` zestawia wymyślone obserwacje
  `[[0,5,1,0],[2,4,0,1],[0,1,6,2]]` z umownymi średnimi modelu
  `[[2.4,4.6,0.8,0.4],[1.7,3.8,0.5,1.2],[0.6,1.4,5.1,1.9]]`.
  G1–G4 i K1–K3 są fikcyjnymi etykietami. Prawa macierz nie jest wynikiem scVI.
- `ContrastivePairs` oblicza macierz kosinusów różnic kątów dla czterech
  fikcyjnych par RNA–ATAC: kąty RNA to `[0,20,90,170]°`, ATAC `[4,17,93,167]°`.
  Tożsamość par A–D wyznacza przekątną; kolory kodują obliczone podobieństwa.
- `MaskedProtein` i `src/lib/protein-language-demo.ts` używają fragmentu `MKAGSV`
  i ręcznie dobranych rozkładów trzech liter oraz zbiorczej grupy pozostałych 17.
  Każdy rozkład sumuje się do 1; strata to ujemny logarytm prawdopodobieństwa
  ukrytej litery. Są to przykłady maskowania, bez wyników uruchomienia ESM.
  `ProteinPooling` uśrednia macierz `[[1,0,-1,2],[0,2,1,-1],[2,0,0,1],[-1,2,0,2]]`
  do wektora `[0.5,1,0,1]`, pomijając tokeny techniczne. Objaśnienia korzystają
  z pracy Rivesa i współpracowników oraz dokumentacji ESM wskazanych w rozdziale.
- `StructureConfidence` i `src/lib/structure-demo.ts` wykorzystują powyższy
  przykład pLDDT 95/40/95 dla odcinków długości 100/20/100. Macierz PAE dla pozycji
  `[1,25,50,75,100,110,121,145,170,195,220]` zawiera 0 na przekątnej,
  2 Å wewnątrz domen i 18 Å między domenami oraz przy łączniku.
  Profil i macierz pozostają stałe podczas obrotu umownej domeny B.
  Geometria i oceny są wymyślone; zmiana kąta nie oblicza błędu predykcji.
- `DiffusionSteps` przedstawia 12 ręcznie rozmieszczonych punktów i cztery poziomy
  dodanego zaburzenia: `1, 0.65, 0.3, 0`. Wszystkie współrzędne są zapisane
  w komponencie. Jest to schemat odszumiania i późniejszego doboru sekwencji,
  bez wyników RFdiffusion lub ProteinMPNN i bez symulacji fizycznego zwijania.
- `DecisionThreshold` używa 1000 fikcyjnych obiektów. Grupy zapisane jako
  `(ocena, liczba rzadkich, liczba częstych)` to `(0.1,0,950)`, `(0.3,0,15)`,
  `(0.4,5,0)`, `(0.6,0,10)`, `(0.7,10,0)`, `(0.8,0,5)`, `(0.9,5,0)`.
  Wskazanie klasy rzadkiej wymaga oceny większej lub równej progowi;
  próg 0,5 odtwarza macierz pomyłek z tekstu. Dane i rachunki są w `ai-visuals.ts`.
- `CalibrationReliability` pokazuje osobny przykład: po 100 fikcyjnych predykcji
  przy pewności 0,6, 0,7, 0,8 i 0,9. Pierwsza seria ma odpowiednio 60, 70, 80 i 90
  poprawnych odpowiedzi, druga 40, 45, 50 i 55. Punkty pochodzą z `ai-visuals.ts`;
  linie między nimi jedynie ułatwiają śledzenie serii.

Rozdziały „Szczepy myszy i ich genomy” oraz „Krzyżówki F1 i ekspresja alleliczna”:

- `MouseStrainOrigins` przedstawia historię kolonii, bez skali odległości genetycznej.
  Początek linii C57BL w 1921 i hodowla A. Lathrop pochodzą z
  [profilu C57BL/6J, JAX](https://www.jax.org/news-and-insights/1989/july/profile-c57bl-6j),
  wyodrębnienie C57BL/6 w 1937 z [historii szczepu w MGI](https://www.informatics.jax.org/strain/MGI%3A6199956),
  a oddzielenie kolonii NIH w 1951 z [opisu podszczepów JAX](https://www.jax.org/news-and-insights/2013/august/all-black-6-mice-are-not-created-equal).
  Pochodzenie CAST/EiJ z myszy M. m. castaneus z Tajlandii i przywóz do JAX w 1971
  opisuje [JAX, CAST/EiJ i CASA/RkJ](https://www.jax.org/news-and-insights/1994/january/differences-between-casa-rkj-and-cast-eij).
  Kod Ei oznaczający Evę M. Eicher pochodzi z [rejestru kodów ILAR](https://nap.nationalacademies.org/labcode/search_codes_nodep.php?cat=e).
- `MouseVariantScale` pokazuje niezależne, fikcyjne przykłady: SNV `TCAGCT/TCGGCT`,
  indel `ACGT/ACTTGT` i dwa układy liczby kopii odcinka Q: `1 + 1` oraz `2 + 1`.
  Nie są to sekwencje ani warianty zmierzone u C57BL/6J lub CAST/EiJ.
- `MouseCross` i `src/lib/mouse-cross.ts` obliczają prawdopodobieństwa dla jednego
  umownego autosomalnego locus, przy równej segregacji alleli i niezależnym łączeniu
  gamet. B i C oznaczają pochodzenie allelu, bez informacji o dominacji.
  BB × CC daje BC z prawdopodobieństwem 1; BC × BC daje BB/BC/CC w proporcji
  1:2:1, a krzyżówki BC × BB oraz BC × CC odpowiednie proporcje 1:1.
  Nie symulowano miotu ani przeżywalności potomstwa.
- `ReciprocalCross` jest schematem pochodzenia autosomów, X, Y i matczynego mtDNA
  w dwóch kierunkach krzyżowania. Zakłada standardowy układ XX/XY i pomija
  rekombinację w regionie pseudoautosomalnym. Zapis matki jako pierwszego rodzica
  i rozróżnienie krzyżówek odwrotnych opisuje [JAX, Hybrid Mice](https://www.jax.org/jax-mice-and-services/customer-support/technical-support/genetics-and-nomenclature/hybrid-mice).
- `MouseRecombination` przedstawia jedną umowną parę autosomów, skopiowanie DNA,
  wymianę odpowiadających sobie fragmentów między dwiema chromatydami oraz
  połączenie dwóch wybranych gamet w F2. Punkty wymiany przy 30% i 60% długości
  rysunku są założeniami graficznymi, bez związku z mapą genetyczną myszy.
- `AllelicBalance` i `src/lib/allelic-balance.ts` pokazują oczekiwane liczby ze
  100 fikcyjnych informatywnych odczytów RNA. Gen w DNA ma jedną kopię z B6 i jedną
  z CAST. Suwaki ustawiają udział RNA z B6 od 10% do 90% i odsetek zachowanych
  odczytów CAST od 20% do 100%; wszystkie odczyty B6 są zachowywane.
  Dla początkowych 50:50 i zachowania 60% CAST pozostaje 50:30, co daje udział B6
  62,5%. Są to arbitralne parametry dydaktyczne, bez uruchamiania programu
  mapującego i bez twierdzenia, że CAST ma taką wydajność mapowania.
  Problem stronniczości mapowania opisuje [van de Geijn i in. 2015, WASP](https://doi.org/10.1038/nmeth.3582).

Rozdziały „Jak czytać wykresy qPCR” oraz „Bioanalizator i jakość bibliotek”

- `QpcrThreshold` i `src/lib/qpcr-threshold.ts` symulują 40 cykli i punkt początkowy.
  Do cyklu 21 włącznie sygnał A wynosi 5 + 20 × 2^(n−20), potem 95 − 50 × 0,6^(n−21).
  Krzywa B jest przesunięta o 3 cykle, a NTC ma stały sygnał 5. Cq wyznacza
  interpolacja liniowa sąsiednich odczytów. Przy progu 25 przecięcia wypadają
  w cyklach 20 i 23. Granice użytecznego progu wynikają z tego modelu.
  Interpretacja według [MIQE 2.0](https://doi.org/10.1093/clinchem/hvaf043)
  i [Thermo Fisher Scientific](https://tools.thermofisher.com/content/sfs/appendix/PCR_RTPCR/Important%20Parameters%20of%20qPCR.pdf).
- `QpcrControls` korzysta z tego samego tła, progu i plateau. Dla Cq = n + r,
  gdzie n jest częścią całkowitą, sygnał nad tłem w cyklu n to 20/(1+r).
  Podwaja się do n+1, potem w każdym cyklu maleje o 40 % odstęp do plateau.
  Symulowane Cq to 22,0, 22,2 i 22,1 w pierwszym panelu oraz 22,0, 22,2 i 28,1
  w drugim. W trzecim próbka ma Cq 33, a NTC 34. W ostatnim sygnał wynosi 5
  z wyjątkiem pojedynczego skoku do 55 w cyklu 27.
- `QpcrMelting` przedstawia model ujemnej pochodnej fluorescencji. W 301 punktach
  od 65 do 95 °C narysowano krzywą Gaussa o maksimum 1 przy 84 °C i odchyleniu
  standardowym 1,1 °C. W drugim panelu dodano pik o wysokości 0,48 przy 74 °C
  z odchyleniem 0,95 °C. Temperatury są umowne.
- `QpcrStandards` używa zależności Cq = 32 − log₂ Q i pięciu umownych wzorców
  od 1 do 10 000. Dla Cq 27 otrzymujemy Q = 32. Cq 34 wypada poza wzorcami.
  Oddzielny przykład odtworzenia stężenia 8 nM z dwóch rozcieńczeń jest fikcyjny.
  Wpływ długości produktu opisuje [NEB](https://www.neb.com/en-us/faqs/does-the-library-quant-require-a-size-correction).
- `LibraryProfiles` i `src/lib/library-profiles.ts` używają położeń markerów 35
  oraz 10 380 pz z [instrukcji Agilent High Sensitivity DNA](https://www.agilent.com/cs/library/usermanuals/public/G2938-90322_HighSensitivityDNA_QSG.pdf).
  [Zakres wyznaczania długości próbki](https://www.agilent.com/cs/library/technicaloverviews/public/5990-4417EN.pdf)
  wynosi 50–7000 pz. Przebiegi próbek to sumy krzywych Gaussa na osi ln(długości).
  Maksima sumy znaleziono dla całkowitych długości, bez markerów. W kolejnych
  profilach wypadają przy 430 pz, 130 i 430 pz, 430 i 1100 pz oraz 185, 360,
  550 i 740 pz. Przedziały 200–800, 145–900 i 100–1500 pz wybrano do ćwiczenia.
  Wariant bez górnego markera powstał niezależnie na umownej osi czasu.
  Kontekst profilu ATAC-seq podają [Grandi i in. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9189070/).
- `LibraryMassShare` przelicza udział p w masie dwuniciowego DNA na udział
  cząsteczek według (p/130)/(p/130 + (1−p)/390). Długości 130 i 390 pz są
  umowne. Udział 10 % masy krótszej frakcji daje 25 % cząsteczek.
  Wykres nie pobiera wartości z elektroferogramu.

Pomiary bibliotek w rozdziale „Bioanalizator i jakość bibliotek”

Każda z trzech poniższych serii pochodzi z odrębnego badania. Dane źródłowe są
dostępne na licencji [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Pliki do pobrania znajdują się w `public/dane/`.

- `AtacRun`, `src/lib/atac-run.ts` i `scripts/data/alasoo_atac.py` korzystają z
  [pomiarów ATAC-seq z bioanalizatora](https://doi.org/10.5281/zenodo.242383)
  autorstwa K. Alasoo, J. Rodrigues i D. Gaffneya (2017). Plik `bioanalyser.tar.gz`
  zawiera m.in. parę `heja_pelm_120815.xad` i `heja_pelm_120815.pdf`. Skrypt
  sprawdza sumy SHA-256 obu plików i zapisuje niezmieniony raport PDF.
  `alasoo-2017-sygnal.csv` pochodzi z kanału `RedFluorescence`, pola `RawSignal`.
  Odczyty float32 zapisano z dziewięcioma cyframi znaczącymi. `ScriptStep` 10
  odpowiada drabince, a 15, 20, …, 50 ośmiu kolejnym dołkom. Każdy przebieg
  zawiera 3000 pomiarów co 0,05 s od początku kroku. Wykres pokazuje odcinek
  35–125 s bez wygładzania i odejmowania tła. Jednostki pionowej osi surowego
  sygnału nie odpowiadają skorygowanym FU z raportu.
  Pozycje piętnastu wzorców i dwóch markerów w każdej próbce wskazano na tych
  konkretnych krzywych. Skrypt sprawdza, czy są lokalnymi maksimami. Czasy
  markerów dołączono do `alasoo-2017-regiony.csv` obok przepisanych z PDF
  (s. 5–10) wyników `Region table` dla przedziału 200–1000 pz. Przeliczenie
  czasu względem markerów i interpolacja liniowa pomiędzy kolejnymi wzorcami
  są obliczeniami własnymi. Maksimum surowego sygnału w przedziale 150–250 pz
  jest niezależne od detekcji pików w programie 2100 Expert.
- `LibraryAssayPairs` i `hussing-2018-tab3.csv` wykorzystują pierwsze 18 wierszy
  [tabeli 3 pracy C. Hussinga i in. (2018)](https://doi.org/10.1038/s41598-018-19574-w).
  Zostawiono średnie z dwóch oznaczeń w pg/µl dla Qubita, bioanalizatora i qPCR
  IonLibQuant. Nazwy grup przetłumaczono, wiersze ponumerowano w kolejności tabeli.
  Ilorazy i ich statystyki obliczono na potrzeby rozdziału. `AssayTraces` pokazuje
  panele A–C z [ryciny S1, s. 2](https://pmc-oa-opendata.s3.amazonaws.com/PMC5773690.1/41598_2018_19574_MOESM1_ESM.pdf#page=2)
  tej samej pracy, wyodrębnione z PDF bez zmiany wykresów. Pliki w `public/img/`
  mają nazwy `hussing-2018-s1a.png`, `hussing-2018-s1b.png` i `hussing-2018-s1c.png`.
  Polskie komentarze dodano osobno. Paneli nie łączono z numerami wierszy.
- `PcrCycleReview` i `zajac-2025-novaseq6000.csv` oparto na
  [N. Zajac i in. (2025)](https://doi.org/10.1186/s13059-025-03613-7),
  [plik dodatkowy 2, tabela S1](https://media.springernature.com/original/springer-static/esm/art%3A10.1186%2Fs13059-025-03613-7/MediaObjects/13059_2025_3613_MOESM2_ESM.xlsx).
  Wybrano `Novaseq6000`, dodatnią masę RNA oraz trzy pozycje po 2 mln odczytów
  dla danej masy. Wyłączono kontrolę i całą serię 15 ng, ponieważ przy 12 cyklach
  pozostało 1 915 886 odczytów wejściowych. Zachowano wszystkie 18 kolumn
  i uporządkowano 30 wierszy według masy RNA oraz liczby cykli. Odsetek duplikatów
  obliczono wśród zmapowanych, a odsetki utraconych z powodu długości i zachowanych
  po deduplikacji względem wszystkich analizowanych odczytów.
- Wyniki dla trzech dodatkowych bibliotek z ryc. 3d–f
  [Grandi i in. (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9189070/)
  zestawiono w autorskiej tabeli. Są niezależne od ośmiu próbek Alasoo i in.

Odtworzenie danych z XAD i pakietu ćwiczeń z katalogu głównego projektu

```sh
python3 scripts/data/alasoo_atac.py /ścieżka/do/bioanalyser.tar.gz
python3 -m zipfile -c public/dane/analiza-bibliotek.zip scripts/data/analiza-bibliotek.ipynb public/dane/alasoo-2017-regiony.csv public/dane/alasoo-2017-sygnal.csv public/dane/hussing-2018-tab3.csv public/dane/zajac-2025-novaseq6000.csv
```

Żadne liczby ani rysunki nie pochodzą z wyników laboratorium autora.
