// Remark plugin for chapter and appendix MDX files.
//
// 1. The first <T id="..."> of every glossary term in a chapter gets a margin
//    note. Notes cannot live inside the paragraph (on a phone they must sit
//    under it), so the plugin wraps the top-level block that holds the term in
//    <div class="blk"> together with <aside class="notes"> holding a <Note id>.
// 2. <Side>...</Side> is a free-form margin note; it is moved out of the
//    paragraph into the same aside.
// 3. <Figure> gets num="<chapter or appendix>.<k>" (e.g. "2.1" or "B.1").
import path from 'node:path';
import { rozdzialPoSlugu, dodatekPoSlugu } from '../data/spis.mjs';

const isJsx = (n) => n && (n.type === 'mdxJsxTextElement' || n.type === 'mdxJsxFlowElement');
const attr = (n, name) => n.attributes?.find((a) => a.type === 'mdxJsxAttribute' && a.name === name)?.value;
const el = (name, attrs, children = []) => ({
  type: 'mdxJsxFlowElement',
  name,
  attributes: Object.entries(attrs).map(([k, v]) => ({ type: 'mdxJsxAttribute', name: k, value: v })),
  children,
});

export default function remarkNotes() {
  return (tree, file) => {
    const slug = path.basename(file.history?.[0] ?? file.path ?? '', '.mdx');
    const chapter = rozdzialPoSlugu[slug]?.nr ?? dodatekPoSlugu[slug]?.lit ?? 0;
    const seen = new Set();
    let fig = 0;

    // Returns the notes found under `node` in document order and removes <Side>.
    const collect = (node, notes) => {
      if (!node.children) return;
      const kept = [];
      for (const child of node.children) {
        if (isJsx(child) && child.name === 'Side') {
          notes.push(el('div', { class: 'note' }, [{ type: 'paragraph', children: child.children }]));
          continue;
        }
        if (isJsx(child) && child.name === 'T') {
          const id = attr(child, 'id');
          if (id && !seen.has(id)) {
            seen.add(id);
            child.attributes.push({ type: 'mdxJsxAttribute', name: 'first', value: null });
            notes.push(el('Note', { id }));
          }
        }
        if (isJsx(child) && child.name === 'Figure') {
          fig += 1;
          child.attributes.push({ type: 'mdxJsxAttribute', name: 'num', value: `${chapter}.${fig}` });
        }
        collect(child, notes);
        kept.push(child);
      }
      node.children = kept;
    };

    tree.children = tree.children.map((block) => {
      const notes = [];
      collect({ children: [block] }, notes);
      if (!notes.length) return block;
      // The aside goes first so it can float beside the block on wide screens;
      // on narrow screens CSS moves it under the block.
      return el('div', { class: 'blk' }, [el('aside', { class: 'notes' }, notes), block]);
    });
  };
}
