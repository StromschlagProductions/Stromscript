import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Schema } from '@tiptap/pm/model';
import { Transform } from '@tiptap/pm/transform';
import * as esm from '@tiptap/pm/view';
const require = createRequire(import.meta.url), cjs = require('@tiptap/pm/view');
const schema = new Schema({ nodes: { doc: { content: 'paragraph+' }, paragraph: { content: 'text*' }, text: {} } });
const document = size => schema.node('doc', null, Array.from({ length: size }, () => schema.node('paragraph', null, schema.text('abcd'))));
function values(source) {
  const result = [];
  source.forEachSet(set => result.push(...set.find().map(decoration => [decoration.spec.tag, decoration.from, decoration.to])));
  return result.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
}
for (const [module, { Decoration, DecorationSet }] of [['ESM', esm], ['CommonJS', cjs]]) {
  test(`${module}: root node attributes and boundary widgets never leak inside paragraph content; cross-paragraph inline spans clip correctly`, () => {
    const doc = document(2), source = DecorationSet.create(doc, [
      Decoration.node(0, 6, { 'data-take': '1' }, { tag: 'node' }),
      Decoration.widget(6, () => null, { side: -1, tag: 'boundary' }),
      Decoration.widget(4, () => null, { side: -1, tag: 'inside' }),
      Decoration.inline(1, 3, { class: 'inner' }, { tag: 'inline' }),
      Decoration.inline(3, 9, { class: 'cross' }, { tag: 'cross' }),
    ]);
    assert.deepEqual(values(source.forChild(0, doc.child(0))), [['cross', 2, 4], ['inline', 0, 2], ['inside', 3, 3]]);
    assert.deepEqual(values(source.forChild(6, doc.child(1))), [['cross', 0, 2]]);
    assert.deepEqual(values(source).filter(([tag]) => tag === 'node' || tag === 'boundary'), [['boundary', 6, 6], ['node', 0, 6]]);
    const change = new Transform(doc).insert(2, schema.text('Z'));
    const mapped = source.map(change.mapping, change.doc);
    assert.deepEqual(values(mapped.forChild(0, change.doc.child(0))), [['cross', 3, 5], ['inline', 0, 3], ['inside', 4, 4]]);
    assert.deepEqual(values(mapped.forChild(7, change.doc.child(1))), [['cross', 0, 2]]);
    const removed = mapped.remove(mapped.find(undefined, undefined, spec => spec.tag === 'cross'));
    assert.deepEqual(values(removed.forChild(0, change.doc.child(0))), [['inline', 0, 3], ['inside', 4, 4]]);
    assert.deepEqual(values(removed.forChild(7, change.doc.child(1))), []);
    const added = removed.add(change.doc, [Decoration.inline(3, 10, { class: 'again' }, { tag: 'added' })]);
    assert.deepEqual(values(added.forChild(7, change.doc.child(1))), [['added', 0, 2]]);
    // Persistent instances retain their own prior inline semantics.
    assert.deepEqual(values(source.forChild(6, doc.child(1))), [['cross', 0, 2]]);
    assert.deepEqual(values(removed.forChild(7, change.doc.child(1))), []);
  });
  test(`${module}: full per-paragraph child lookup avoids quadratic root-attribute visits`, () => {
    const rows = [];
    for (const size of [256, 512, 1024, 2052]) {
      const doc = document(size), decorations = [];
      doc.forEach((node, pos) => decorations.push(Decoration.node(pos, pos + node.nodeSize, { 'data-take': '1' }, { tag: 'node' })));
      const source = DecorationSet.create(doc, decorations);
      let visits = 0;
      source.local = new Proxy(source.local, { get(target, property, receiver) {
        if (typeof property === 'string' && /^\d+$/.test(property)) visits++;
        return Reflect.get(target, property, receiver);
      } });
      doc.forEach((node, pos) => assert.equal(source.forChild(pos, node), DecorationSet.empty));
      rows.push({ paragraphs: size, rootDecorations: size, visitedRootDecorations: visits });
      assert.equal(visits, 0, 'No root inline ranges exist; root node attributes must not be rescanned for each child.');
      assert.equal(source.find().length, size, 'Outer node attributes are still present.');
    }
    console.log('DECORATION_CHILD_LOOKUPS', JSON.stringify({ module, rows }));
  });
}
