// All names, identities, text and optional metadata are synthetic.
export const syntheticId = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const syntheticBlock = (n, kind, text = '', extra = {}) => ({
  id: syntheticId(n), kind, runs: [[text, false, false]], ...extra,
});

export function shortDocument() {
  return {format: 'stromscript', version: 2, documentId: syntheticId(999999),
    sourceImport: {original: 'SYNTHETIC-PRIVATE-DO-NOT-TRANSFER'},
    project: {people: {synthetic: {alias: 'SYNTHETIC-PRIVATE-DO-NOT-TRANSFER'}}},
    blocks: [
      syntheticBlock(1, 0, 'SYNTHETISCHE SZENE'),
      syntheticBlock(2, 5, 'Wind'),
      syntheticBlock(3, 2, 'Ada', {role: syntheticId(900000)}),
      {...syntheticBlock(4, 3), runs: [['Hallo ', true, false], ['Welt!', false, true, true]],
        alignment: 'center', futureField: {keep: true}},
      syntheticBlock(5, 6, 'Klang [parallel] [Dauer: 4 s]'),
      syntheticBlock(6, 3, 'Ja [Pause: 2 s] [schnell] weiter.'),
      syntheticBlock(7, 0, 'ZWEITE SZENE'),
      syntheticBlock(8, 1, 'Tür öffnet sich'),
      syntheticBlock(9, 2, 'Ada', {role: syntheticId(900000)}),
      syntheticBlock(10, 3, 'Öl e\u0301 😀 Ende.'),
    ]};
}

export function longDocument(takes = 5000) {
  const blocks = [syntheticBlock(1, 0, 'LANGE SYNTHETISCHE SZENE')];
  for (let i = 0; i < takes; i++) {
    const n = i * 3 + 2;
    blocks.push(syntheticBlock(n, 2, 'Ada', {role: syntheticId(900000)}),
      syntheticBlock(n + 1, 3, 'Eins zwei drei vier fünf sechs sieben acht neun zehn.'),
      syntheticBlock(n + 2, 6, 'Klang [parallel] [Dauer: 1 s]'));
  }
  return {format: 'stromscript', version: 2, blocks};
}
