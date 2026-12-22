# Synthetic font protocol fixtures

`synthetic-bohemian-a.ttf` and `synthetic-bohemian-b.ttf` contain newly generated polygon glyphs and synthetic names. They exercise the existing family-name, German-glyph, FontFace, IndexedDB, private-resource and PDF-embedding paths. They contain no bytes or outlines from the private original font and are never application assets. They do not prove the real font's appearance or metrics.

Reproduce from the repository root with `python ci/fonts/make-synthetic-font.py` (fonttools 4.61.1). Test data and generator written for this project; no third-party font material.
