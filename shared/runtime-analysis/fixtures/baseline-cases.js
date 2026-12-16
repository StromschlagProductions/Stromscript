import {shortDocument, longDocument, syntheticId as id} from './editor-synthetic.js';

export function baselineCases() {
  const inline = shortDocument();
  inline.blocks[3].runs = [['Öl [langsam] e\u0301 [Pause: 2-4 s] [flüstert] Ende.', false, false]];
  const legacy = shortDocument();
  legacy.version = 1;
  legacy.blocks.forEach(b => { b.runs = b.runs.map(r => r.slice(0, 3)); });
  const anchored = shortDocument();
  const annotated = {annotations: {version: 1, blocks: {
    [id(4)]: {duration: {low: 2, estimate: 3, high: null}},
    [id(5)]: {duration: 8, placement: {mode: 'parallel', anchorId: `${id(4)}:0`, edge: 'start', offset: 1}},
  }}};
  return [
    {name: 'native-styled-v2', document: shortDocument()},
    {name: 'legacy-v1', document: legacy},
    {name: 'inline-tempo-pause-unknown', document: inline},
    {name: 'annotations-parallel-open', document: anchored, options: annotated},
    {name: 'different-parameters', document: shortDocument(), options: {config: {wordsPerMinute: 110,
      speechUncertainty: .4, roleGap: 1, sceneGap: 3}}},
    {name: 'long-5000-takes', document: longDocument()},
  ];
}
