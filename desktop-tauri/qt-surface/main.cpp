// Experimental paint projection only. No document, history, file or network owner.
#include <QtGui>
#include <QtGui/private/qfont_p.h>
#include <QtGui/private/qfontengine_p.h>
#include <iostream>
#include <typeinfo>
static QString engineName(const QFont &font) {
  auto engine = QFontPrivate::get(font)->engineForScript(QChar::Script_Latin);
  if (engine->type() == QFontEngine::Multi) {
    auto multi = static_cast<QFontEngineMulti *>(engine);
    multi->ensureEngineAt(0); engine = multi->engine(0);
  }
  return QString::fromLatin1(typeid(*engine).name());
}
int main(int argc, char **argv) {
  qputenv("QT_QPA_PLATFORM", "windows:fontengine=gdi");
  QGuiApplication app(argc, argv);
  for (const auto name : {"Regular", "Bold", "Italic", "BoldItalic"}) {
    if (QFontDatabase::addApplicationFont(QString(":/fonts/CourierPrime-%1.ttf").arg(name)) < 0) return 2;
  }
  QFont original("Courier Prime"); original.setPointSizeF(12);
  const auto engine = engineName(original);
  if (!engine.contains("QWindowsFontEngine") || engine.contains("DirectWrite") || engine.contains("FT")) return 3;
  std::string line;
  while (std::getline(std::cin, line)) {
    QElapsedTimer clock; clock.start();
    const auto request = QJsonDocument::fromJson(QByteArray::fromStdString(line)).object();
    const int width = request["width"].toInt(), height = request["height"].toInt();
    const double scale = request["scale"].toDouble();
    const auto runs = request["runs"].toArray();
    if (line.size() > 2000000 || width < 1 || height < 1 || qint64(width) * height > 12000000 || scale < .5 || scale > 8 || runs.size() > 4096) return 4;
    QImage image(width, height, QImage::Format_ARGB32_Premultiplied);
    image.setDotsPerMeterX(qRound(96 / .0254)); image.setDotsPerMeterY(qRound(96 / .0254)); image.fill(Qt::transparent);
    { QPainter painter(&image); painter.scale(scale, scale);
      for (const auto value : runs) {
        const auto run = value.toObject(); const auto text = run["text"].toString();
        const auto points = run["points"].toDouble(12);
        if (text.size() > 8192 || points < 6 || points > 36) return 5;
        QFont font(original); font.setPointSizeF(points); font.setBold(run["bold"].toBool()); font.setItalic(run["italic"].toBool()); font.setUnderline(run["underline"].toBool());
        painter.setFont(font); painter.setPen(QColor(run["color"].toString()));
        painter.drawText(QPointF(run["x"].toDouble(), run["y"].toDouble()), text);
      }
    }
    QByteArray png; QBuffer buffer(&png); buffer.open(QIODevice::WriteOnly); if (!image.save(&buffer, "PNG")) return 6;
    const QJsonObject reply{{"png", QString::fromLatin1(png.toBase64())}, {"engine", engine}, {"family", QFontInfo(original).family()}, {"points", 12}, {"paintMs", double(clock.nsecsElapsed()) / 1000000.}};
    std::cout << QJsonDocument(reply).toJson(QJsonDocument::Compact).constData() << std::endl;
  }
}
