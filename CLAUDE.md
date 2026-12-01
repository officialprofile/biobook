# Biobook - praktyczny podręcznik biologii

Polish practical biology textbook. Astro 7 + MDX, static
output for GitHub Pages (`https://officialprofile.github.io/biobook/`).

## Commands

Node 24 (`.nvmrc`); the system default is Node 20, which Astro 7 refuses.

```bash
nvm use   # Node 24 from .nvmrc
npm run dev          # live preview at http://localhost:4321/biobook/
npm run build        # terms check, astro build, Pagefind, link check, size budget
npm run shots -- dna-i-sekwencja galeria   # screenshots into shots/ (desktop/phone, light/dark)
```

## Where things live

- `src/data/spis.mjs` - the table of contents; a chapter page exists when
  `src/content/rozdzialy/<slug>.mdx` exists. Appendix content lives in
  `src/content/dodatki/<slug>.mdx`; appendix A is the generated glossary page.
  Numbers and appendix letters come from the table of contents, not from files.
  `<Ch slug>` links to either kind of page; the slot supplies the Polish word form.
- `src/data/slownik/*.yaml` - glossary split into files (shared terms in `podstawy.yaml`, chapter terms in `<slug>.yaml`), merged at build; an id defined twice fails the build; values in double quotes (`termin`, `ang`, `krotko` for the margin note,
  `dlugo` for the glossary page, `zobacz`).
- `src/plugins/remark-notes.mjs` - first `<T id>` in a chapter gets a margin note;
  `<Side>` makes a free margin note; `<Figure>` gets its number.
- `src/lib/sketch.ts` - hand-drawn look: `ink()` pen strokes (perfect-freehand +
  seeded wobble), `blob()` offset flat fills. Everything is computed at build time.
- `src/components/fig/` static SVG figures, `src/components/widget/` interactive ones,
  `src/components/mdx.ts` - components available in MDX without imports.
- `src/styles/tokens.css` - every colour (light and dark). Figures use these variables only.

## Content rules

- Polish. Tool, gene and file-format names stay in the original.
- Do not use the user's lab results, sample names, people or projects. Projects give
  topics only. Every number comes from literature or a public dataset listed in
  `src/data/ZRODLA.md`, or from a simulation that says so.
- Writing follows the no-AI-slop rules (`../writting_SKILL.md`): lead with the point, concrete
  numbers and mechanisms, active voice, one word per concept, no puffery, no "not X but Y",
  no recap endings, no bold for emphasis. No em dash; a Polish dash only where grammar needs it.
- Never write on the site that the book is for bioinformaticians (title, intro, chapter
  names, meta descriptions). The writing level still assumes a reader who knows
  programming and statistics, not biology.
- Every term beyond secondary-school biology gets `<T id>` and a glossary entry.
- Figure captions are minimal. 2-D maps of cells are UMAPs only.
- Widgets carry controls only (labelled sliders with values); the explanation is in the text.

## Figure style

Hand-drawn, in the spirit of Anthropic's illustrations, with our own shapes and colours
(never their assets or exact brand colours): variable-width ink lines, flat muted fills
shifted 2-4 px from the outline, warm cream paper. Labels in IBM Plex Sans; Caveat only
for short handwritten asides. No SVG filters (slow to render).
