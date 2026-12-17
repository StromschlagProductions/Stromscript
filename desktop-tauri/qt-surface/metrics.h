#pragma once
#include <QtGui>
// Read the original bundled SFNT table, independent from Windows' rounded
// advance API. This never changes the font size or glyph raster.
static quint16 be16(const QByteArray &b,int at){return at>=0&&at+2<=b.size()?(quint16(quint8(b[at]))<<8)|quint8(b[at+1]):0;}
static quint32 be32(const QByteArray &b,int at){return at>=0&&at+4<=b.size()?(quint32(be16(b,at))<<16)|be16(b,at+2):0;}
static QByteArray originalTable(bool bold,bool italic,const char *tag){
  static QHash<QByteArray,QByteArray> tables;
  const QByteArray key=QByteArray::number(bold)+QByteArray::number(italic)+tag;
  if(tables.contains(key))return tables[key];
  QFile file(QString(":/fonts/CourierPrime-%1.ttf").arg(bold?(italic?"BoldItalic":"Bold"):(italic?"Italic":"Regular")));
  if(!file.open(QIODevice::ReadOnly))return {};const auto bytes=file.readAll();
  for(int i=0;i<be16(bytes,4);i++){const int p=12+i*16;if(bytes.mid(p,4)==QByteArray(tag,4)){const auto offset=be32(bytes,p+8),size=be32(bytes,p+12);if(quint64(offset)+size<=quint64(bytes.size()))return tables.insert(key,bytes.mid(offset,size)).value();}}
  return {};
}
static QFont originalLayoutFont(QFont font){
  if(font.family()!="Courier Prime")return font;
  const auto raw=QRawFont::fromFont(font);const auto hmtx=originalTable(font.bold(),font.italic(),"hmtx"),head=originalTable(font.bold(),font.italic(),"head");
  // A family label is not sufficient proof that GDI selected our original face.
  if(!raw.isValid()||raw.familyName()!="Courier Prime"||raw.fontTable("hmtx")!=hmtx||raw.fontTable("glyf")!=originalTable(font.bold(),font.italic(),"glyf")||raw.fontTable("cmap")!=originalTable(font.bold(),font.italic(),"cmap")||hmtx.isEmpty()){
    qCritical()<<"ORIGINAL_FONT_SOURCE_MISMATCH"<<raw.familyName()<<"native-table-bytes"<<raw.fontTable("hmtx").size()<<"original-table-bytes"<<hmtx.size();return {};
  }
  const auto glyphs=raw.glyphIndexesForString("M");if(glyphs.isEmpty())return {};
  const double advance=double(be16(hmtx,glyphs[0]*4))/be16(head,18)*(font.pointSizeF()*96./72.);
  // GDI's integral screen advances differ from the original hmtx. Restore the
  // actual monospaced advance through Qt's layout API. Each glyph still uses
  // the original GDI face/size/hinting; no bitmap or outline is squeezed.
  font.setLetterSpacing(QFont::AbsoluteSpacing,advance-QFontMetricsF(font).horizontalAdvance("M"));
  return font;
}
