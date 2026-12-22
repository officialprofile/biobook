// Spis treści całej książki. Jedno źródło prawdy dla nawigacji, numeracji
// rozdziałów i rysunków. Rozdział ma stronę, gdy istnieje plik
// src/content/rozdzialy/<slug>.mdx; pozostałe pokazują się w spisie jako planowane.

export const czesci = [
  { n: 'I', tytul: 'Komórka i cząsteczki' },
  { n: 'II', tytul: 'Narzędzia biologii molekularnej' },
  { n: 'III', tytul: 'Sekwencjonowanie' },
  { n: 'IV', tytul: 'Pojedyncze komórki' },
  { n: 'V', tytul: 'Genetyka komórek, osób i nowotworów' },
  { n: 'VI', tytul: 'Tkanki, próbki, przestrzeń' },
  { n: 'VII', tytul: 'Układy i tkanki w danych' },
  { n: 'VIII', tytul: 'Drobnoustroje i zanieczyszczenia' },
  { n: 'IX', tytul: 'Atlas pułapek' },
  { n: 'X', tytul: 'AI i metody obliczeniowe w biologii' },
];

export const rozdzialy = [
  { czesc: 'I', slug: 'komorka', tytul: 'Komórka w pigułce' },
  { czesc: 'I', slug: 'dna-i-sekwencja', tytul: 'DNA i sekwencja' },
  { czesc: 'I', slug: 'genom-i-chromosomy', tytul: 'Genom i chromosomy' },
  { czesc: 'I', slug: 'chromatyna-i-nukleosomy', tytul: 'Chromatyna i nukleosomy' },
  { czesc: 'I', slug: 'gen-transkrypcja-splicing', tytul: 'Gen, transkrypcja, splicing' },
  { czesc: 'I', slug: 'rodzaje-rna', tytul: 'Rodzaje RNA' },
  { czesc: 'I', slug: 'bialka', tytul: 'Białka w skrócie' },
  { czesc: 'I', slug: 'roznicowanie', tytul: 'Różnicowanie komórek' },
  { czesc: 'II', slug: 'enzymy', tytul: 'Enzymy, które robią biblioteki' },
  { czesc: 'II', slug: 'pcr-i-duplikaty', tytul: 'PCR i duplikaty' },
  { czesc: 'II', slug: 'biblioteka', tytul: 'Biblioteka do sekwencjonowania' },
  { czesc: 'II', slug: 'wykresy-qpcr', tytul: 'Jak czytać wykresy qPCR' },
  { czesc: 'II', slug: 'bioanalyzer-i-jakosc-biblioteki', tytul: 'Bioanalyzer, jakość biblioteki i liczba cykli PCR' },
  { czesc: 'III', slug: 'illumina', tytul: 'Illumina' },
  { czesc: 'III', slug: 'aviti-i-nanopore', tytul: 'AVITI i Nanopore' },
  { czesc: 'III', slug: 'jakosc-i-fastq', tytul: 'Jakość odczytu i FASTQ' },
  { czesc: 'III', slug: 'mapowanie-i-liczenie', tytul: 'Mapowanie i liczenie' },
  { czesc: 'III', slug: 'referencja-i-deduplikacja', tytul: 'Genom referencyjny, indeksy i deduplikacja' },
  { czesc: 'IV', slug: 'barkody-komorek', tytul: 'Jak oznaczyć komórkę' },
  { czesc: 'IV', slug: 'komorki-i-tlo', tytul: 'Komórki, puste barkody i tło' },
  { czesc: 'IV', slug: 'scrna-seq', tytul: 'scRNA-seq: od macierzy do typów komórek' },
  { czesc: 'IV', slug: 'markery-i-geny-podstawowe', tytul: 'Geny markerowe i geny podstawowe' },
  { czesc: 'IV', slug: 'scatac-seq', tytul: 'scATAC-seq' },
  { czesc: 'IV', slug: 'multiome', tytul: 'Multiome i regulacja genów' },
  { czesc: 'IV', slug: 'epigenom', tytul: 'Epigenom inaczej' },
  { czesc: 'IV', slug: 'dodatkowe-warstwy', tytul: 'Dodatkowe warstwy pomiaru' },
  { czesc: 'V', slug: 'zmiennosc-genetyczna', tytul: 'Zmienność genetyczna' },
  { czesc: 'V', slug: 'dna-mitochondrialne', tytul: 'DNA mitochondrialne' },
  { czesc: 'V', slug: 'liczba-kopii', tytul: 'Liczba kopii i klony' },
  { czesc: 'V', slug: 'fuzje-i-mutacje', tytul: 'Fuzje genów i mutacje kierujące' },
  { czesc: 'VI', slug: 'od-organizmu-do-probowki', tytul: 'Od organizmu do probówki' },
  { czesc: 'VI', slug: 'ffpe', tytul: 'FFPE: tkanka w parafinie' },
  { czesc: 'VI', slug: 'histologia', tytul: 'Histologia: jak czytać skrawek' },
  { czesc: 'VI', slug: 'transkryptomika-przestrzenna', tytul: 'Transkryptomika przestrzenna' },
  { czesc: 'VI', slug: 'spektrometria-mas', tytul: 'Obrazowanie spektrometrią mas' },
  { czesc: 'VII', slug: 'krew-i-szpik', tytul: 'Krew i szpik' },
  { czesc: 'VII', slug: 'uklad-odpornosciowy', tytul: 'Układ odpornościowy' },
  { czesc: 'VII', slug: 'tkanki-w-praktyce', tytul: 'Tkanki w praktyce' },
  { czesc: 'VII', slug: 'cykl-komorkowy', tytul: 'Cykl komórkowy, stres, śmierć' },
  { czesc: 'VII', slug: 'mysz-i-czlowiek', tytul: 'Mysz i człowiek' },
  { czesc: 'VII', slug: 'szczepy-myszy', tytul: 'Szczepy myszy i ich genomy' },
  { czesc: 'VII', slug: 'krzyzowki-f1-i-allele', tytul: 'Krzyżówki F1 i ekspresja alleliczna' },
  { czesc: 'VIII', slug: 'bakterie-i-wirusy', tytul: 'Bakterie i wirusy w danych' },
  { czesc: 'VIII', slug: 'zanieczyszczenia', tytul: 'Zanieczyszczenia laboratoryjne' },
  { czesc: 'IX', slug: 'atlas-pulapek', tytul: 'Atlas pułapek' },
  { czesc: 'X', slug: 'reprezentacje-i-uczenie', tytul: 'Od danych biologicznych do modelu AI' },
  { czesc: 'X', slug: 'autoenkodery-i-modele-komorek', tytul: 'Autoenkodery i modele komórek' },
  { czesc: 'X', slug: 'uczenie-kontrastowe', tytul: 'Uczenie kontrastowe i łączenie pomiarów' },
  { czesc: 'X', slug: 'modele-jezykowe-bialek', tytul: 'Modele językowe białek i ESM' },
  { czesc: 'X', slug: 'struktura-i-projektowanie-bialek', tytul: 'Struktura i projektowanie białek' },
  { czesc: 'X', slug: 'ocena-modeli-ai', tytul: 'Jak oceniać modele AI w biologii' },
].map((r, i) => ({ ...r, nr: i + 1 }));

export const dodatki = [
  { lit: 'A', slug: 'slownik', tytul: 'Słownik' },
  { lit: 'B', slug: 'formaty-plikow', tytul: 'Formaty plików' },
  { lit: 'C', slug: 'bazy-danych', tytul: 'Bazy danych' },
  { lit: 'D', slug: 'skale-i-liczby', tytul: 'Skale i liczby' },
  { lit: 'E', slug: 'nazewnictwo', tytul: 'Nazewnictwo genów i genomów' },
];

export const rozdzialPoSlugu = Object.fromEntries(rozdzialy.map((r) => [r.slug, r]));
export const dodatekPoSlugu = Object.fromEntries(dodatki.map((d) => [d.slug, d]));

// Reading order, shared by chapter/appendix navigation and glossary backlinks.
export const strony = [
  ...rozdzialy.map((r) => ({ slug: r.slug, tytul: r.tytul, etykieta: `Rozdział ${r.nr}` })),
  ...dodatki.map((d) => ({ slug: d.slug, tytul: d.tytul, etykieta: `Dodatek ${d.lit}` })),
];
