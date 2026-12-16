// Bounded native line painter. No document, history, file or network ownership.
#include <QtGui>
#include "reference.h"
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
  while (std::getline(std::cin, input)) {
    QElapsedTimer clock; clock.start();
    const auto request = QJsonDocument::fromJson(QByteArray::fromStdString(input)).object();
    const double parseMs = clock.nsecsElapsed() / 1000000.;
    const auto tiles = request["tiles"].toArray();
    if (input.size() > 2000000 || tiles.size() > 256) return 4;
    if (request["epoch"].toString() != epoch) { epoch = request["epoch"].toString(); cache.clear(); }
    QJsonArray reply; QList<QImage> images; int bytes = 0, hits = 0; double rasterMs = 0, encodeMs = 0;
    for (const auto value : tiles) {
      const auto tile = value.toObject(); const int width = tile["width"].toInt(), height = tile["height"].toInt();
      const double scale = tile["scale"].toDouble(); const auto runs = tile["runs"].toArray();
      if (width < 1 || height < 1 || qint64(width) * height > 4000000 || scale < .5 || scale > 12 || runs.size() > 512) return 4;
      if (bytes + qint64(width) * height * 4 > 32000000) return 4;
      auto identity = tile; identity.remove("id"); identity.remove("key");
      const auto hash = QCryptographicHash::hash(QJsonDocument(identity).toJson(QJsonDocument::Compact), QCryptographicHash::Sha256);
      QImage image;
      if (auto saved = cache.object(hash)) { image = *saved; hits++; }
      else {
        QElapsedTimer work; work.start();
        // Same opaque white raster target as the accepted native GDI reference.
        QImage opaque(width, height, QImage::Format_RGB32); opaque.setDotsPerMeterX(qRound(96 / .0254)); opaque.setDotsPerMeterY(qRound(96 / .0254)); opaque.fill(Qt::white);
        { QPainter painter(&opaque); painter.scale(scale, scale);
          for (const auto v : runs) {
            const auto run = v.toObject(); const auto text = run["text"].toString(); const double points = run["points"].toDouble(12);
            if (text.size() > 8192 || points < 6 || points > 72) return 5;
            const auto family = run["family"].toString("Courier Prime");
            if (family != "Courier Prime") { header({{"error", "Originalschrift nicht im Zeichendienst geladen"}, {"bytes", 0}}); std::cout.flush(); return 7; }
            QFont font(family); font.setPointSizeF(points); font.setBold(run["bold"].toBool()); font.setItalic(run["italic"].toBool()); font.setUnderline(run["underline"].toBool());
            painter.setFont(font); painter.setPen(QColor(run["color"].toString()));
            // Original font design advances preserve 12-pt document geometry.
            // Glyph hinting/raster remains GDI; there is no horizontal scaling.
            QTextLayout layout(text,font,painter.device());QTextOption option;option.setUseDesignMetrics(true);layout.setTextOption(option);layout.beginLayout();auto line=layout.createLine();line.setLineWidth(100000);layout.endLayout();
            layout.draw(&painter,QPointF(run["x"].toDouble(),run["y"].toDouble()-line.ascent()));
          }
        }
        rasterMs += work.nsecsElapsed() / 1000000.; work.restart();
        // Lossless channel reordering only; no alpha extraction, PNG or scaling.
        image = opaque.convertToFormat(QImage::Format_RGBA8888); encodeMs += work.nsecsElapsed() / 1000000.;
        cache.insert(hash, new QImage(image), image.sizeInBytes());
      }
      const int size = image.sizeInBytes();
      reply.append(QJsonObject{{"id", tile["id"]}, {"key", tile["key"]}, {"width", width}, {"height", height}, {"offset", bytes}, {"bytes", size}});
      images.append(image); bytes += size;
    }
    header({{"engine", engine}, {"family", "Courier Prime"}, {"points", 12}, {"bytes", bytes}, {"tiles", reply}, {"cacheHits", hits}, {"parseMs", parseMs}, {"rasterMs", rasterMs}, {"encodeMs", encodeMs}, {"paintMs", clock.nsecsElapsed() / 1000000.}});
    for (const auto &image : images) std::cout.write(reinterpret_cast<const char *>(image.constBits()), image.sizeInBytes());
    std::cout.flush();
  }
}
