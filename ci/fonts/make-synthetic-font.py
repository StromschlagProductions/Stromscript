"""Generate ONLY synthetic acceptance fonts, never a private original.
Requires fonttools 4.61.1. These simple polygon glyphs are original test data;
the family deliberately exercises the existing Bohemian name/glyph validator.
The resulting fonts are test fixtures and never enter the application bundle.
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import sys
out=Path(sys.argv[1] if len(sys.argv)>1 else 'web/tests/fixtures');out.mkdir(parents=True,exist_ok=True)
for variant,width in [('A',600),('B',780)]:
 chars=sorted(set(range(32,127))|{ord(c) for c in 'ÄÖÜäöüß–'})
 names=['.notdef']+[f'uni{code:04X}' for code in chars]
 builder=FontBuilder(1000,isTTF=True);builder.setupGlyphOrder(names)
 builder.setupCharacterMap({code:f'uni{code:04X}' for code in chars})
 glyphs={}
 for i,name in enumerate(names):
  pen=TTGlyphPen(None)
  if name!='uni0020':
   pen.moveTo((60,0));pen.lineTo((width-60,0));pen.lineTo((width-60,650+(i%3)*20));pen.lineTo((60,650+(i%3)*20));pen.closePath()
  glyphs[name]=pen.glyph()
 builder.setupGlyf(glyphs);builder.setupHorizontalMetrics({name:(width,0) for name in names})
 builder.setupHorizontalHeader(ascent=800,descent=-200)
 builder.setupNameTable({'familyName':'Bohemian typewriter SYNTHETIC '+variant,'styleName':'Regular','uniqueFontIdentifier':'STROMSCRIPT-SYNTHETIC-ONLY-'+variant,'fullName':'Bohemian typewriter SYNTHETIC ACCEPTANCE '+variant,'psName':'SyntheticBohemianAcceptance'+variant,'version':'Version 1.0','copyright':'Original generated synthetic test data; not the private Bohemian Typewriter.'})
 builder.setupOS2(sTypoAscender=800,sTypoDescender=-200,usWinAscent=800,usWinDescent=200)
 builder.setupPost();builder.setupMaxp();builder.save(out/('synthetic-bohemian-'+variant.lower()+'.ttf'))
