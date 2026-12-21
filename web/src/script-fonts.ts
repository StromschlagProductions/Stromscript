/** Load the four bundled originals once, before restoring editable documents.
 * A first bold/italic paragraph or caret focus must not trigger a late font
 * replacement and repagination. This changes neither font bytes nor metrics. */
let ready: Promise<void> | undefined;
// Retain the four loaded CSS faces for the page lifetime, including unused
// styles. There are exactly four originals, never one cache per document.
let originals: FontFace[] = [];
export function scriptFontsReady(): Promise<void> {
  return ready ??= (async () => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      // WebKit can expose an empty FontFaceSet before the initial style pass,
      // even with the stylesheet downloaded. Resolve the cascade before
      // validating its four original faces; never substitute a fallback.
      getComputedStyle(document.body).getPropertyValue('font-family');
      const variants = [
        {style:'normal',weight:'400'}, {style:'normal',weight:'700'},
        {style:'italic',weight:'400'}, {style:'italic',weight:'700'},
      ];
      originals = [...document.fonts].filter(face => face.family.replace(/["']/g,'') === 'Courier Prime');
      if (originals.length !== 4 || variants.some(variant => !originals.some(face =>
        face.style === variant.style && [variant.weight, variant.weight === '400' ? 'normal' : 'bold'].includes(face.weight))))
        throw Error('Die vier originalen Courier-Prime-Schriftschnitte fehlen.');
      const faces = await Promise.race([
        // Address each declared original directly. FontFaceSet.load with a
        // shorthand can resolve a fallback/matched face rather than all styles.
        Promise.all(originals.map(face => face.load())),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(Error('Zeitüberschreitung beim Laden der Originalschrift.')), 15000);
        }),
      ]);
      if (faces.some(face => face.status !== 'loaded'))
        throw Error('Die originale Courier Prime ist nicht vollständig verfügbar.');
    } finally { clearTimeout(timer); }
  })();
}
