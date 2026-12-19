import { test, expect } from '@playwright/test';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument } from 'pdf-lib';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { roleAdvancePoints, roleFontMetrics } from '../src/role-format';
test('continuation metrics equal the actual original Bold binary and independent PDF font advances',async()=>{
 const bytes=readFileSync('public/fonts/CourierPrime-Bold.ttf'),font=(fontkit as any).create(bytes);
 expect(createHash('sha256').update(bytes).digest('hex')).toBe(roleFontMetrics.sha256);
 expect(font.unitsPerEm).toBe(roleFontMetrics.unitsPerEm);
 for(const cp of font.characterSet)expect(roleAdvancePoints(String.fromCodePoint(cp))).toBeCloseTo(font.glyphForCodePoint(cp).advanceWidth*12/font.unitsPerEm,12);
 const pdf=await PDFDocument.create();pdf.registerFontkit(fontkit);const embedded=await pdf.embedFont(bytes,{subset:true});
 for(const text of ['MIRA (FORTS.)','RADIOSPRECHERIN AUS DEM NÖRDLICHEN STUDIO','Grüße Straße ÄÖÜ fi fl','\u0326'])
  expect(roleAdvancePoints(text)).toBeCloseTo(embedded.widthOfTextAtSize(text,12),10);
});
