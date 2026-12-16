#include "appearance.h"
#include "drive_fake.h"
#include "drive_workspace.h"
#include "window.h"
#include <QtTest>
#include <typeinfo>
#ifdef STROM_ENGINE_PROBE
#include <QtGui/private/qfont_p.h>
#include <QtGui/private/qfontengine_p.h>
#endif
// B17-Vergleich: tatsächlich verwendete Schriftausgabe und eine Rasterprobe
// derselben Schrift festhalten (nur Protokoll, keine Bewertung).
static QJsonObject fontProbe() {
  QFont font("Courier Prime");
  font.setPointSizeF(12);
  QJsonObject probe{{"family", QFontInfo(font).family()},
                    {"pointSize", QFontInfo(font).pointSizeF()},
                    {"platform", QGuiApplication::platformName()},
                    {"qpa", qEnvironmentVariable("QT_QPA_PLATFORM")},
                    {"arguments", QCoreApplication::arguments().mid(1).join(' ')}};
#ifdef STROM_ENGINE_PROBE
  if (auto engine = QFontPrivate::get(font)->engineForScript(QChar::Script_Latin)) {
    // Der Fallback-Verbund (QFontEngineMulti) enthält an Position 0 die eigentliche Schriftausgabe.
    if (engine->type() == QFontEngine::Multi) {
      auto multi = static_cast<QFontEngineMulti *>(engine);
      multi->ensureEngineAt(0);
      probe["wrapper"] = QString::fromLatin1(typeid(*engine).name());
      engine = multi->engine(0);
    }
    probe["engineClass"] = QString::fromLatin1(typeid(*engine).name());
    probe["engineType"] = int(engine->type());
  }
#else
  probe["engineClass"] = "nicht ermittelbar (private Qt-Kopfdateien fehlen)";
#endif
  // Rasterprobe: 24 px Schriftgrad (12 pt bei 150 %), schwarz auf weiss.
  QFont px("Courier Prime");
  px.setPixelSize(24);
  QImage image(560, 60, QImage::Format_RGB32);
  image.fill(Qt::white);
  {
    QPainter painter(&image);
    painter.setFont(px);
    painter.setPen(Qt::black);
    painter.drawText(4, 40, "Hamburgefonstiv xxxxxxxx");
  }
  double ink = 0, chroma = 0;
  int count = 0, top = 1000, bottom = -1, xTop = 1000;
  for (int y = 0; y < image.height(); ++y)
    for (int x = 0; x < image.width(); ++x) {
      const QRgb c = image.pixel(x, y);
      const double dark = (255 - (0.3 * qRed(c) + 0.59 * qGreen(c) + 0.11 * qBlue(c))) / 255;
      if (dark > 0.02) {
        ink += dark; chroma += qAbs(qRed(c) - qBlue(c)); ++count;
        top = qMin(top, y); bottom = qMax(bottom, y);
        if (x > 240 && x < 345) xTop = qMin(xTop, y); // nur die acht x
      }
    }
  probe["rasterInk"] = qRound(ink * 10) / 10.;
  probe["rasterChroma"] = count ? qRound(chroma / count * 100) / 100. : 0;
  probe["rasterHeight"] = bottom - top + 1;
  probe["rasterXHeight"] = bottom >= xTop ? 40 - xTop : -1;
  return probe;
}
#ifndef Q_OS_WIN
#include <execinfo.h>
#include <signal.h>
#endif
int main(int argc, char **argv) {
#ifndef Q_OS_WIN
  signal(SIGSEGV, [](int) {
    void *trace[50];
    const int n = backtrace(trace, 50);
    backtrace_symbols_fd(trace, n, 2);
    _Exit(139);
  });
#endif
  QApplication app(argc, argv);
  QStandardPaths::setTestModeEnabled(true);
  app.setOrganizationName("Stromschlag Productions");
  app.setApplicationName("StromscriptWritingProof");
  QTemporaryDir directory;
  QSettings::setDefaultFormat(QSettings::IniFormat);
  QSettings::setPath(QSettings::IniFormat, QSettings::UserScope,
                     directory.path());
  QSettings().setValue("workspaceFile04", directory.filePath("workspace.json"));
  QSettings().setValue("drive05AutoSync", false);
  // B17-Vergleich: Skriptzoom vor dem Aufbau des Fensters setzen (Gerätevorgabe zoom02).
  if (qEnvironmentVariableIsSet("STROM_PERF_ZOOM"))
    QSettings().setValue("zoom02", qEnvironmentVariableIntValue("STROM_PERF_ZOOM"));
  installAppearance();
  loadFonts();
  QApplication::setCursorFlashTime(0);
  if (argc < 3)
    return 2;
  QFile input(QString::fromLocal8Bit(argv[1]));
  if (!input.open(QIODevice::ReadOnly))
    return 2;
  Script source;
  if (!source.parse(input.readAll()).isEmpty())
    return 3;
  DriveFake06 fake;
  Window window(fake.transport());
  window.resize(1600, 1000);
  window.show();
  window.activateWindow();
  QApplication::setActiveWindow(&window);
  qInfo("long document loading");
  window.newDocument(source);
  qInfo("long document loaded");
  const int canonicalPages = window.edit->document()->pageCount();
  const QJsonObject probe = fontProbe();
  int zoomPercent = -1;
  double viewScale = -1;
  for (auto view : window.findChildren<QGraphicsView *>())
    if (auto pane = dynamic_cast<ZoomView *>(view)) {
      zoomPercent = pane->percent;
      viewScale = pane->transform().m11();
    }
  qInfo("B17PROBE %s zoomPercent=%d viewScale=%.4f",
        QJsonDocument(probe).toJson(QJsonDocument::Compact).constData(),
        zoomPercent, viewScale);
  bool valid = true;
  if (qEnvironmentVariableIsSet("STROM_PERF_ONLY_CONTINUOUS"))
    window.edit->setContinuous(true);
  QTest::qWait(500);
  QJsonArray results;
  const int expectedCases =
      qEnvironmentVariableIsSet("STROM_PERF_ONLY_CONTINUOUS") ? 3 : 6;
  const auto sourceCommit = qEnvironmentVariableIsSet("STROM_PERF_SOURCE")
                                ? qEnvironmentVariable("STROM_PERF_SOURCE")
                                : qEnvironmentVariable("GITHUB_SHA");
  auto save = [&](bool complete) {
    QFile out(QString::fromLocal8Bit(argv[2]));
    if (!out.open(QIODevice::WriteOnly))
      return false;
    out.write(QJsonDocument(
                  QJsonObject{{"schema", 1},
                              {"sourceCommit", sourceCommit},
                              {"protocol", QJsonObject{{"typedKeys", 8},
                                                       {"keyIntervalMs", 80}}},
                              {"expectedCases", expectedCases},
                              {"complete", complete},
                              {"functionalValid", valid},
                              {"platform", QSysInfo::prettyProductName()},
                              {"qt", QT_VERSION_STR},
                              {"syntheticOnly", true},
                              {"fontProbe", probe},
                              {"zoomPercent", zoomPercent},
                              {"viewScale", viewScale},
                              {"results", results}})
                  .toJson());
    return true;
  };
  if (!save(false))
    return 4;
  for (bool continuous : {true, false}) {
    if (qEnvironmentVariableIsSet("STROM_PERF_ONLY_CONTINUOUS") && !continuous)
      continue;
    qInfo("mode %d", continuous);
    window.edit->setContinuous(continuous);
    QElapsedTimer indexClock;
    indexClock.start();
    window.indexScenes();
    const auto indexMs = indexClock.elapsed();
    QTest::qWait(300);
    QList<QTextBlock> dialogue;
    for (auto b = window.edit->document()->begin(); b.isValid(); b = b.next())
      if (Editor::kind(b) == Dialogue)
        dialogue << b;
    for (int location : {0, 1, 2}) {
      qInfo("location %d", location);
      auto block = dialogue[location == 0   ? 0
                            : location == 1 ? dialogue.size() / 2
                                            : dialogue.size() - 1];
      QTextCursor c(block);
      c.setPosition(block.position() + qMin(8, block.length() - 1));
      window.edit->setTextCursor(c);
      window.edit->setFocus();
      for (auto view : window.findChildren<QGraphicsView *>())
        if (auto pane = dynamic_cast<ZoomView *>(view)) {
          pane->followCursor = true;
          pane->fitEditor();
        }
      window.edit->ensureCursorVisible();
      QTest::qWait(40);
      QTest::mouseClick(window.edit->viewport(), Qt::LeftButton, Qt::NoModifier,
                        window.edit->cursorRect().center());
      const auto before = window.edit->toPlainText();
      const auto original = window.edit->snapshot().json();
      const auto beforePosition = window.edit->textCursor().position();
      const auto undoBaseline = window.edit->document()->availableUndoSteps();
      QJsonArray timings;
      QElapsedTimer total;
      total.start();
      auto key = [&](Qt::Key key,
                     Qt::KeyboardModifiers modifiers = Qt::NoModifier) {
        QElapsedTimer clock;
        clock.start();
        QTest::keyClick(window.edit, key, modifiers);
        app.processEvents();
        window.grab();
        timings.append(QJsonObject{
            {"key", int(key)}, {"paintMs", clock.nsecsElapsed() / 1000000.}});
        QTest::qWait(80);
      };
      for (auto keyCode : {Qt::Key_Space, Qt::Key_M, Qt::Key_E, Qt::Key_S,
                           Qt::Key_S, Qt::Key_B, Qt::Key_A, Qt::Key_R})
        key(keyCode);
      const auto typeMs = total.elapsed();
      const bool typedExact =
          window.edit->toPlainText() == before.left(beforePosition) +
                                            " messbar" +
                                            before.mid(beforePosition) &&
          window.edit->textCursor().position() == beforePosition + 8;
      valid = valid && typedExact;
      QTest::qWait(600);
      key(Qt::Key_Backspace);
      key(Qt::Key_Z, Qt::ControlModifier);
      key(Qt::Key_Left);
      key(Qt::Key_Right);
      key(Qt::Key_Return);
      key(Qt::Key_Tab);
      QTest::qWait(300);
      const bool visible =
          window.edit->viewport()->rect().intersects(window.edit->cursorRect());
      results.append(QJsonObject{
          {"continuous", continuous},
          {"location", location},
          {"pages", window.edit->document()->pageCount()},
          {"blocks", window.edit->document()->blockCount()},
          {"typeMs", double(typeMs)},
          {"typedExact", typedExact},
          {"canonicalPages", canonicalPages},
          {"sceneIndexMs", double(indexMs)},
          {"keys", timings},
          {"visible", visible},
          {"focused", window.edit->hasFocus()},
          {"textDelta", window.edit->toPlainText().size() - before.size()}});
      if (!save(false))
        return 4;
      window.grab().save(QString::fromLocal8Bit(argv[2]) +
                         QString("-%1-%2.png").arg(continuous).arg(location));
      bool restored = false;
      bool undoCursorExact = false;
      const auto undoLimit =
          qMax(0, window.edit->document()->availableUndoSteps() - undoBaseline);
      int undoSteps = 0;
      for (; undoSteps < undoLimit && !restored;) {
        const auto previousSteps =
            window.edit->document()->availableUndoSteps();
        if (previousSteps <= undoBaseline)
          break;
        QTest::keyClick(window.edit, Qt::Key_Z, Qt::ControlModifier);
        app.processEvents();
        ++undoSteps;
        const auto remainingSteps =
            window.edit->document()->availableUndoSteps();
        if (remainingSteps >= previousSteps || remainingSteps < undoBaseline)
          break;
        if (window.edit->snapshot().json() == original) {
          restored = true;
          undoCursorExact =
              window.edit->textCursor().position() == beforePosition;
        }
      }
      valid = valid && restored && undoCursorExact && visible &&
              window.edit->hasFocus();
      auto record = results.last().toObject();
      record["undoExact"] = restored;
      record["undoCursorExact"] = undoCursorExact;
      record["undoSteps"] = undoSteps;
      record["undoBaselineSteps"] = undoBaseline;
      record["undoLimit"] = undoLimit;
      results.replace(results.size() - 1, record);
      if (!save(false))
        return 4;
      QTest::qWait(200);
    }
  }
  if (!save(true))
    return 4;
  window.edit->document()->setModified(false);
  // Measurement completes even when a value or functional invariant is bad.
  // budget.mjs evaluates the complete file separately and blocks publication.
  return 0;
}
