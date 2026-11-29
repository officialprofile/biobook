// Components available in every chapter without an import.
import T from './layout/T.astro';
import Note from './layout/Note.astro';
import Figure from './layout/Figure.astro';
import Ch from './layout/Ch.astro';
import DoubleHelix from './fig/DoubleHelix.astro';
import Sequence from './fig/Sequence.astro';
import NucleotideChain from './fig/NucleotideChain.astro';
import Karyotype from './fig/Karyotype.astro';
import Chromosome from './fig/Chromosome.astro';
import HomologPair from './fig/HomologPair.astro';
import ChromosomeCycle from './fig/ChromosomeCycle.astro';
import CoordRuler from './fig/CoordRuler.astro';
import Nucleosome from './fig/Nucleosome.astro';
import ChromatinFiber from './fig/ChromatinFiber.astro';
import FragmentLengths from './fig/FragmentLengths.astro';
import FFPEBlock from './fig/FFPEBlock.astro';
import Crosslinks from './fig/Crosslinks.astro';
import TissueSection from './fig/TissueSection.astro';
import SequenceExplorer from './widget/SequenceExplorer.astro';
import TagmentationSim from './widget/TagmentationSim.astro';
import FfpeFragmentation from './widget/FfpeFragmentation.astro';

export const mdxComponents = {
  T, Note, Figure, Ch,
  DoubleHelix, Sequence, NucleotideChain, Karyotype, Chromosome, HomologPair, ChromosomeCycle, CoordRuler,
  Nucleosome, ChromatinFiber, FragmentLengths, FFPEBlock, Crosslinks, TissueSection,
  SequenceExplorer, TagmentationSim, FfpeFragmentation,
};
