export const reorderId = n => `99000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** Synthetic scene-local time relationships; no private production text. */
export function reorderDocument(end = false, counts = [122, 61, 244]) {
  let serial = 0;
  const block = (kind, text, extra = {}) => ({ id: reorderId(++serial), kind, runs: [[text, false, false]], ...extra });
  const groups = counts.map((words, index) => [
    block(0, `SYNTHETISCHE SZENE ${index + 1}`),
    block(5, 'Atmo: Wind'), block(2, 'MARA', { role: reorderId(900) }),
    block(3, Array.from({ length: words }, () => 'Probe').join(' ') + '.'),
    block(6, 'SFX: Tür [Dauer: 20 Sek.] [solo]'),
    block(7, 'Musik: Fläche [Dauer: 30 Sek.] [parallel]'),
    block(4, '(Pause: 5 Sek.)'),
    ...(end && index === counts.length - 2 ? [block(10, 'THE END')] : []),
  ]);
  return { document: { format: 'stromscript', version: 2, blocks: groups.flat() }, groups };
}
