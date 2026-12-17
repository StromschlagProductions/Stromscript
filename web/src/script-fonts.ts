/** Load the four bundled originals once, before restoring editable documents.
 * A first bold/italic paragraph or caret focus must not trigger a late font
 * replacement and repagination. This changes neither font bytes nor metrics. */
let ready: Promise<void> | undefined;
export function scriptFontsReady(): Promise<void> {
  return ready ??= (async () => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const faces = await Promise.race([
        Promise.all(['normal', 'bold', 'italic', 'bold italic'].map(style =>
          document.fonts.load(`${style} 12pt "Courier Prime"`))),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(Error('Zeitüberschreitung beim Laden der Originalschrift.')), 15000);
        }),
      ]);
      if (faces.some(group => !group.length || group.some(face => face.status !== 'loaded')))
        throw Error('Die originale Courier Prime ist nicht vollständig verfügbar.');
    } finally { clearTimeout(timer); }
  })();
}
