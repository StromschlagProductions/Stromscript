// Bounded native line painter. No document, history, file or network ownership.
#include <QtGui>
#include "metrics.h"
#include "wire.h"
#include "reference.h"
#include "fonts.h"
#include <QtGui/private/qfont_p.h>
#include <QtGui/private/qfontengine_p.h>
#include <iostream>
#include <typeinfo>
#ifdef Q_OS_WIN
#include <fcntl.h>
#include <io.h>
#endif
static QString engineName(const QFont &font) {
  auto engine = QFontPrivate::get(font)->engineForScript(QChar::Script_Latin);
  if (engine->type() == QFontEngine::Multi) {
    auto multi = static_cast<QFontEngineMulti *>(engine); multi->ensureEngineAt(0); engine = multi->engine(0);
  }
  return QString::fromLatin1(typeid(*engine).name());
}
static void header(const QJsonObject &meta) {
  const auto json = QJsonDocument(meta).toJson(QJsonDocument::Compact); const quint32 n = quint32(json.size());
  const char size[] = {char(n), char(n >> 8), char(n >> 16), char(n >> 24)};
  std::cout.write(size, 4); std::cout.write(json.constData(), json.size());
}
int main(int argc, char **argv) {
#ifdef Q_OS_WIN
  _setmode(_fileno(stdin), _O_BINARY); _setmode(_fileno(stdout), _O_BINARY);
#endif
  qputenv("QT_QPA_PLATFORM", "windows:fontengine=gdi"); QApplication app(argc, argv);
  for (const auto name : {"Regular", "Bold", "Italic", "BoldItalic"})
    if (QFontDatabase::addApplicationFont(QString(":/fonts/CourierPrime-%1.ttf").arg(name)) < 0) return 2;
  QFont original("Courier Prime"); original.setPointSizeF(12);
  const auto engine = engineName(original);
  if (!engine.contains("QWindowsFontEngine") || engine.contains("DirectWrite") || engine.contains("FT")) return 3;
  if (app.arguments().contains("--reference-probe")) return referenceProbe(app,app.arguments().value(app.arguments().indexOf("--reference-probe")+1));
  if (app.arguments().contains("--compare-images")) {const auto i=app.arguments().indexOf("--compare-images");return compareImages(app.arguments().value(i+1),app.arguments().value(i+2));}
  QCache<QByteArray, QImage> cache(24 * 1024 * 1024);
  QString epoch; std::string input;
  struct LoadedFont{int id;QString family;int bytes;};QHash<QString,LoadedFont> loaded;
  auto meta=[&](int bytes){return QJsonObject{{"engine",engine},{"family","Courier Prime"},{"points",12},{"bytes",bytes},{"tiles",QJsonArray{}},{"cacheHits",0},{"parseMs",0},{"rasterMs",0},{"encodeMs",0},{"paintMs",0}};};
  while (std::getline(std::cin, input)) {
    if(input.empty())continue;
    QElapsedTimer clock; clock.start();
    const auto request = QJsonDocument::fromJson(QByteArray::fromStdString(input)).object();
    const double parseMs = clock.nsecsElapsed() / 1000000.;
    if(request.contains("forgetFonts")){
      const auto aliases=request["forgetFonts"].toArray();if(aliases.size()>8)return 5;
      for(const auto &value:aliases){const auto alias=value.toString();if(loaded.contains(alias)){QFontDatabase::removeApplicationFont(loaded.take(alias).id);}}
      cache.clear();header(meta(0));std::cout.flush();continue;
    }
    if(request.contains("font")){
      const auto spec=request["font"].toObject();const auto alias=spec["alias"].toString();const int size=spec["bytes"].toInt();
      int total=size;for(auto i=loaded.cbegin();i!=loaded.cend();++i)if(i.key()!=alias)total+=i->bytes;
      if(size<1||size>15000000||alias.isEmpty()||alias=="Courier Prime"||alias.size()>80||total>32000000||(!loaded.contains(alias)&&loaded.size()>=8))return 5;
      QByteArray bytes(size,Qt::Uninitialized);std::cin.read(bytes.data(),size);if(std::cin.gcount()!=size)return 5;
      const int id=QFontDatabase::addApplicationFontFromData(bytes);const auto families=QFontDatabase::applicationFontFamilies(id);
      if(id<0||families.isEmpty()){header({{"error","Originalschrift nicht lesbar"},{"bytes",0}});std::cout.flush();return 7;}
      if(loaded.contains(alias))QFontDatabase::removeApplicationFont(loaded[alias].id);
      loaded.insert(alias,{id,families.first(),size});cache.clear();auto reply=meta(0);reply["fontLoaded"]=true;header(reply);std::cout.flush();continue;
    }
    if(request.contains("systemFont")){
      const auto spec=request["systemFont"].toObject();const auto family=spec["family"].toString();QByteArray bytes;
#ifdef Q_OS_WIN
      bytes=installedFont(family,spec["bold"].toBool(),spec["italic"].toBool());
#endif
      if(bytes.isEmpty()){header({{"error","Originalschrift nicht verfuegbar"},{"bytes",0}});std::cout.flush();return 7;}
      auto reply=meta(bytes.size());reply["fontFamily"]=family;header(reply);std::cout.write(bytes.constData(),bytes.size());std::cout.flush();continue;
    }
    const auto tiles = request["tiles"].toArray();
    if (input.size() > 2000000 || tiles.size() > 256) return 4;
    if (request["epoch"].toString() != epoch) { epoch = request["epoch"].toString(); cache.clear(); }
    QJsonArray reply; QList<QImage> images; QList<QByteArray> wire; int rawBytes=0; int bytes = 0, hits = 0; double rasterMs = 0, encodeMs = 0;int edgeInkTiles=0;double maxAdvanceOverflow=0;
    for (const auto value : tiles) {
      const auto tile = value.toObject(); const int width = tile["width"].toInt(), height = tile["height"].toInt();
      const double scale = tile["scale"].toDouble(); const auto runs = tile["runs"].toArray();
      if (width < 1 || height < 1 || qint64(width) * height > 4000000 || scale < .5 || scale > 12 || runs.size() > 512) return 4;
      if (rawBytes + qint64(width) * height * 4 > 32000000) return 4;
      auto identity = tile; identity.remove("id"); identity.remove("key");
      const auto hash = QCryptographicHash::hash(QJsonDocument(identity).toJson(QJsonDocument::Compact), QCryptographicHash::Sha256);
      QImage image;
      if (auto saved = cache.object(hash)) { image = *saved; hits++; }
      else {
        QElapsedTimer work; work.start();
        // Same opaque white raster target as the accepted native GDI reference.
        QImage opaque(width, height, QImage::Format_RGB32); opaque.setDotsPerMeterX(qRound(96 / .0254)); opaque.setDotsPerMeterY(qRound(96 / .0254)); opaque.fill(Qt::white);
        { QPainter painter(&opaque); painter.scale(scale, scale);
          if(tile.contains("clip")){const auto clip=tile["clip"].toObject();painter.setClipRect(QRectF(clip["x"].toDouble(),clip["y"].toDouble(),clip["width"].toDouble(),clip["height"].toDouble()));}
          for (const auto v : runs) {
            const auto run = v.toObject(); const auto text = run["text"].toString(); const double points = run["points"].toDouble(12);
            if (text.size() > 8192 || points < 6 || points > 72) return 5;
            const auto alias = run["family"].toString("Courier Prime");
            const auto family=loaded.contains(alias)?loaded[alias].family:alias;
            if ((family!="Courier Prime"&&family!="Arial"&&family!="Times New Roman"&&!loaded.contains(alias))||!hasOriginalStyle(family,run["bold"].toBool(),run["italic"].toBool())) { header({{"error", "Gewaehlter Originalschriftschnitt nicht verfuegbar"}, {"bytes", 0}}); std::cout.flush(); return 7; }
            QFont font(family); font.setPointSizeF(points); font.setBold(run["bold"].toBool()); font.setItalic(run["italic"].toBool()); font.setUnderline(run["underline"].toBool());
            font=originalLayoutFont(font);
            if(family=="Courier Prime"&&font.family()!="Courier Prime"){header({{"error","GDI hat nicht den gebuendelten Originalschriftschnitt gewaehlt"},{"bytes",0}});std::cout.flush();return 7;}
            painter.setFont(font); painter.setPen(QColor(run["color"].toString()));
            // Original font design advances preserve 12-pt document geometry.
            // Glyph hinting/raster remains GDI; there is no horizontal scaling.
            QTextLayout layout(text,font,painter.device());QTextOption option;option.setUseDesignMetrics(true);layout.setTextOption(option);layout.beginLayout();auto line=layout.createLine();line.setLineWidth(100000);layout.endLayout();
            maxAdvanceOverflow=qMax(maxAdvanceOverflow,run["x"].toDouble()+line.horizontalAdvance()-width/scale);
            layout.draw(&painter,QPointF(run["x"].toDouble(),run["y"].toDouble()-line.ascent()));
          }
        }
        rasterMs += work.nsecsElapsed() / 1000000.; work.restart();
        // Keep every nonwhite GDI pixel opaque and byte-identical. Only
        // untouched paper-white becomes transparent, exposing selection/caret
        // and preventing neighboring line tiles from erasing one another.
        // No inferred glyph alpha, RGB change, blur, PNG or resampling.
        image = opaque.convertToFormat(QImage::Format_RGBA8888);
        for(int y=0;y<image.height();y++){auto row=reinterpret_cast<quint32*>(image.scanLine(y));for(int x=0;x<image.width();x++)if(row[x]==0xffffffffu)row[x]=0x00ffffffu;}
        encodeMs += work.nsecsElapsed() / 1000000.;
        cache.insert(hash, new QImage(image), image.sizeInBytes());
      }
      if(!tile.contains("clip")){
        bool edge=false;auto ink=[&](int x,int y){const auto p=image.pixelColor(x,y);return p.alpha()&&(p.red()<255||p.green()<255||p.blue()<255);};
        for(int x=0;x<width;x++)if(ink(x,0)||ink(x,height-1)){edge=true;break;}
        if(!edge)for(int y=0;y<height;y++)if(ink(0,y)||ink(width-1,y)){edge=true;break;}
        if(edge)edgeInkTiles++;
      }
      const int size = image.sizeInBytes();
      QElapsedTimer packing;packing.start();
      const auto packed=request["wire"].toString()=="white-runs"?whiteRuns(image.constBits(),size):std::vector<unsigned char>{};
      const auto data=packed.empty()?QByteArray::fromRawData(reinterpret_cast<const char*>(image.constBits()),size):QByteArray(reinterpret_cast<const char*>(packed.data()),int(packed.size()));
      auto entry=QJsonObject{{"id", tile["id"]}, {"key", tile["key"]}, {"width", width}, {"height", height}, {"offset", bytes}, {"bytes",int(data.size())}};
      if(!packed.empty())entry["encoding"]="white-runs";
      reply.append(entry);wire.append(data);images.append(image);bytes+=data.size();rawBytes+=size;
      encodeMs+=packing.nsecsElapsed()/1000000.;
    }
    header({{"engine", engine}, {"family", "Courier Prime"}, {"points", 12}, {"edgeInkTiles",edgeInkTiles},{"maxAdvanceOverflow",maxAdvanceOverflow},{"bytes", bytes}, {"rawBytes",rawBytes}, {"tiles", reply}, {"cacheHits", hits}, {"parseMs", parseMs}, {"rasterMs", rasterMs}, {"encodeMs", encodeMs}, {"paintMs", clock.nsecsElapsed() / 1000000.}});
    for (const auto &data : wire) std::cout.write(data.constData(),data.size());
    std::cout.flush();
  }
}
