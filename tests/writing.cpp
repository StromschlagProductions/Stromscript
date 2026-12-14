#include "appearance.h"
#include "contracts.h"
#include "import.h"
#include "project.h"
#include "window.h"
#include <QtTest>
class Writing : public QObject {
  Q_OBJECT
  void press(Editor &e, Qt::Key k = Qt::Key_Return) { QTest::keyClick(&e, k); }
  void line(Editor &e, QString text) {
    e.insertPlainText(text);
    press(e);
  }
private slots:
  void titleImport043() {
    QFile f(":/shared/fixtures/import043/title-image.fadein");
    QVERIFY(f.open(QIODevice::ReadOnly));
    auto bytes = f.readAll();
    auto result = importScript(bytes, "fadein");
    QVERIFY2(result.error.isEmpty(), qPrintable(result.error));
    auto cover = result.script.extras["project"].toObject()["cover"].toObject();
    auto items = cover["items"].toArray();
    QCOMPARE(items.size(), 2);
    QCOMPARE(items[0].toObject()["text"].toString(),
             QString("SYNTHETISCHER TITEL\nZWEITE ZEILE"));
    QVERIFY(items[0].toObject()["bold"].toBool());
    QVERIFY(items[0].toObject()["italic"].toBool());
    QVERIFY(items[0].toObject()["underline"].toBool());
    auto image = items[1].toObject();
    QCOMPARE(image["type"].toString(), QString("image"));
    QCOMPARE(image["x"].toDouble(), 25.);
    QCOMPARE(image["width"].toDouble(), 160.);
    QCOMPARE(image["height"].toDouble(), 48.);
    QVERIFY(image["src"].toString().startsWith("data:image/png;base64,"));
    QVERIFY(result.warnings.join(" ").contains("Grafik", Qt::CaseInsensitive));
    QCOMPARE(QByteArray::fromBase64(result.script.extras["sourceImport"]
                                        .toObject()["archiveBase64"]
                                        .toString()
                                        .toLatin1()),
             bytes);
  }
  void visualCover043() {
    QFile f(":/shared/fixtures/cover-043.json");
    QVERIFY(f.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(f.readAll()).isEmpty());
    Editor e;
    e.restore(source);
    auto initial = source.extras["project"].toObject()["cover"].toObject();
    QString imageId;
    double width = 0, height = 0;
    for (auto value : initial["items"].toArray()) {
      auto item = value.toObject();
      if (item["name"] == "Covergrafik") {
        imageId = item["id"].toString();
        width = item["width"].toDouble();
        height = item["height"].toDouble();
      }
    }
    bool visited = false;
    QTimer::singleShot(200, &e, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (!d)
        return;
      auto finish = qScopeGuard([&] { d->reject(); });
      d->resize(1500, 980);
      QTest::qWait(100);
      auto view = d->findChild<QGraphicsView *>("cover-view");
      QVERIFY(view);
      QGraphicsItem *image = nullptr;
      for (auto item : view->scene()->items())
        if (item->data(Qt::UserRole).toString() == imageId)
          image = item;
      QVERIFY(image);
      view->ensureVisible(image);
      QTest::qWait(50);
      auto center = view->mapFromScene(image->mapToScene(
          QPointF(width * unitsPerMm / 2, height * unitsPerMm / 2)));
      QTest::mouseClick(view->viewport(), Qt::LeftButton, Qt::NoModifier,
                        center);
      QVERIFY(image->isSelected());
      auto corner = view->mapFromScene(
          image->mapToScene(QPointF(width * unitsPerMm, height * unitsPerMm)));
      QTest::mousePress(view->viewport(), Qt::LeftButton, Qt::NoModifier,
                        corner);
      QTest::mouseMove(view->viewport(), corner + QPoint(28, 9), 50);
      QTest::mouseRelease(view->viewport(), Qt::LeftButton, Qt::NoModifier,
                          corner + QPoint(28, 9));
      auto click = [&](QString label) {
        for (auto b : d->findChildren<QPushButton *>())
          if (b->text() == label) {
            b->click();
            return true;
          }
        return false;
      };
      QVERIFY(click("Horizontal auf Seite zentrieren"));
      QVERIFY(click("Vertikal auf Seite zentrieren"));
      auto list = d->findChild<QListWidget *>("cover-elements");
      QVERIFY(list);
      int count = list->count();
      QVERIFY(click("Duplizieren"));
      QCOMPARE(list->count(), count + 1);
      QVERIFY(click("Löschen"));
      QCOMPARE(list->count(), count);
      QVERIFY(click("Rückgängig"));
      QCOMPARE(list->count(), count + 1);
      QVERIFY(click("Wiederholen"));
      QCOMPARE(list->count(), count);
      // Choose a text object and exercise the real double-click editor.
      QGraphicsItem *title = nullptr;
      for (auto item : view->scene()->items())
        if (item->data(Qt::UserRole + 1).toString() == "text") {
          title = item;
          break;
        }
      QVERIFY(title);
      view->ensureVisible(title);
      QTest::qWait(50);
      auto point = view->mapFromScene(title->sceneBoundingRect().center());
      QTest::mouseDClick(view->viewport(), Qt::LeftButton, Qt::NoModifier,
                         point);
      QTest::qWait(50);
      auto editing =
          qgraphicsitem_cast<QGraphicsTextItem *>(view->scene()->focusItem());
      QVERIFY(editing);
      QVERIFY(editing->textInteractionFlags() & Qt::TextEditable);
      QTest::keyClick(view->viewport(), Qt::Key_A, Qt::ControlModifier);
      QTest::keyClicks(view->viewport(), "SYNTHETISCH NEU");
      auto text = d->findChild<QPlainTextEdit *>();
      QVERIFY(text);
      text->setFocus();
      QTest::qWait(50);
      text->setPlainText("SYNTHETISCH NEU");
      for (auto c : d->findChildren<QCheckBox *>())
        if (c->text() == "Fett" || c->text() == "Kursiv" ||
            c->text() == "Unterstrichen")
          c->setChecked(true);
      QLineEdit *name = nullptr;
      for (auto input : d->findChildren<QLineEdit *>())
        if (input->accessibleName() == "Vorlagenname")
          name = input;
      QVERIFY(name);
      name->setText("Synthetische Qt-Vorlage");
      QVERIFY(click("Vorlage speichern"));
      auto templates = d->findChild<QComboBox *>();
      for (auto combo : d->findChildren<QComboBox *>())
        if (combo->accessibleName() == "Titelblattvorlagen")
          templates = combo;
      QVERIFY(templates->findText("Synthetische Qt-Vorlage") >= 0);
      int savedCount = list->count();
      for (auto action : d->findChildren<QAction *>())
        if (action->text() == "Textfeld hinzufügen")
          action->trigger();
      QCOMPARE(list->count(), savedCount + 1);
      templates->setCurrentText("Synthetische Qt-Vorlage");
      QVERIFY(click("Vorlage laden"));
      QCOMPARE(list->count(), savedCount);
      visited = true;
      finish.dismiss();
      d->accept();
    });
    QTimer watchdog;
    watchdog.setSingleShot(true);
    connect(&watchdog, &QTimer::timeout, &e, [] {
      if (auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget()))
        d->reject();
    });
    watchdog.start(15000);
    coverDialog(&e, nullptr);
    watchdog.stop();
    QVERIFY(visited);
    auto cover = e.extras["project"].toObject()["cover"].toObject();
    QCOMPARE(cover["testMeta"], initial["testMeta"]);
    QCOMPARE(cover["items"].toArray().size(),
             initial["items"].toArray().size());
    bool style = false;
    for (auto value : cover["items"].toArray()) {
      auto item = value.toObject();
      if (item["name"] == "Covergrafik") {
        QVERIFY(item["width"].toDouble() > width);
        QVERIFY(qAbs(item["width"].toDouble() / item["height"].toDouble() -
                     width / height) < .00001);
        QVERIFY(qAbs(item["x"].toDouble() + item["width"].toDouble() / 2 -
                     105) < .1);
        QVERIFY(qAbs(item["y"].toDouble() + item["height"].toDouble() / 2 -
                     148.5) < .1);
      }
      if (item["text"] == "SYNTHETISCH NEU")
        style = item["bold"].toBool() && item["italic"].toBool() &&
                item["underline"].toBool();
    }
    QVERIFY(style);
    QTemporaryDir tmp;
    QVERIFY(exportPdf(e.snapshot(), e.profile, tmp.filePath("cover.pdf")));
    auto shots = qEnvironmentVariable("STROM_SHOTS");
    if (!shots.isEmpty())
      QFile::copy(tmp.filePath("cover.pdf"),
                  shots + "/Titelblatt-Beispiel.pdf");
  }
  void immediateTake043() {
    Editor e;
    e.change(Role);
    e.insertPlainText("LARS");
    Analysis before(e.snapshot());
    QCOMPARE(before.takes.size(), 1);
    QCOMPARE(before.takeNumber[0], 1);
    QCOMPARE(before.takes[0].words, 0);
    QTest::keyClick(&e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Direction);
    QCOMPARE(e.textCursor().block().text(), QString());
    auto d = outputDocument(e.snapshot(), e.profile);
    auto b = d->findBlockByNumber(1);
    QCOMPARE(b.layout()->lineCount(), 1);
    QTest::keyClick(&e, Qt::Key_Return);
    QCOMPARE(Editor::kind(e.textCursor().block()), Dialogue);
    e.change(Direction);
    QTest::keyClicks(&e, "leise");
    QTest::keyClick(&e, Qt::Key_Return);
    QCOMPARE(Editor::kind(e.textCursor().block()), Dialogue);
    QTest::keyClicks(&e, "Hallo.");
    QTest::keyClick(&e, Qt::Key_Return);
    QTest::keyClicks(&e, "MARA");
    Analysis current(e.snapshot());
    QCOMPARE(current.takes.size(), 2);
    QCOMPARE(current.takes.last().number, 2);
    QCOMPARE(current.takes.last().words, 0);
    auto c = e.textCursor();
    c.movePosition(QTextCursor::StartOfBlock, QTextCursor::KeepAnchor);
    c.removeSelectedText();
    QCOMPARE(Analysis(e.snapshot()).takes.size(), 1);
  }
  void contrastAndScale043() {
    QPalette hostile;
    hostile.setColor(QPalette::Window, Qt::black);
    hostile.setColor(QPalette::Text, Qt::white);
    QApplication::setPalette(hostile);
    installAppearance();
    QCOMPARE(qApp->property("controlledStyle").toString(), QString("fusion"));
    for (auto g : {QPalette::Active, QPalette::Inactive}) {
      QCOMPARE(QApplication::palette().color(g, QPalette::Base),
               QColor(Qt::white));
      QCOMPARE(QApplication::palette().color(g, QPalette::Text),
               QColor("#20262C"));
    }
    QVERIFY(!QApplication::windowIcon().isNull());
    Window w;
    QFile fixture(":/shared/fixtures/studio-v1.json");
    QVERIFY(fixture.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(fixture.readAll()).isEmpty());
    w.edit->restore(source);
    auto printBefore = outputDocument(w.edit->snapshot(), w.edit->profile);
    auto printSize = printBefore->documentLayout()->documentSize();
    auto before = w.edit->snapshot().json();
    auto profile = w.edit->profile.json();
    auto zoom = w.findChild<QSpinBox *>();
    QVERIFY(zoom);
    zoom->setValue(125);
    setUiScale(175);
    QCOMPARE(QSettings().value("uiScale").toInt(), 175);
    QCOMPARE(zoom->value(), 125);
    QCOMPARE(w.edit->snapshot().json(), before);
    QCOMPARE(w.edit->profile.json(), profile);
    auto printAfter = outputDocument(w.edit->snapshot(), w.edit->profile);
    QCOMPARE(printAfter->documentLayout()->documentSize(), printSize);
    QCOMPARE(printAfter->toPlainText(), printBefore->toPlainText());
    QCOMPARE(printAfter->defaultFont(), printBefore->defaultFont());
    QCOMPARE(zoom->singleStep(), 5);
    setUiScale(100);
    zoom->setValue(150);
  }
  void multilineFadeIn043() {
    QFile f(":/shared/fixtures/import043/multiline.fadein");
    QVERIFY(f.open(QIODevice::ReadOnly));
    auto result = importScript(f.readAll(), "fadein");
    QVERIFY2(result.error.isEmpty(), qPrintable(result.error));
    auto s = result.script;
    QCOMPARE(s.blocks.size(), 5);
    QCOMPARE(s.blocks[0].kind, Atmosphere);
    QCOMPARE(s.blocks[1].kind, Sound);
    QCOMPARE(s.blocks[2].kind, Music);
    QCOMPARE(s.blocks[3].kind, GeneralDirection);
    QCOMPARE(s.blocks[4].kind, Dialogue);
    QCOMPARE(s.blocks[1].text(),
             QString("SFX: Klopfen an der Tür\u2028Leise, dann Stille."));
    QCOMPARE(s.blocks[1].runs[0].text, QString("SF"));
    QVERIFY(s.blocks[1].runs[0].bold);
    QVERIFY(s.blocks[1].runs[1].italic);
    QVERIFY(s.blocks[2].runs[0].underline);
    QStringList text;
    for (int n = 0; n < 4; ++n)
      text << s.blocks[n].text();
    QCOMPARE(text.join(QChar::LineSeparator),
             QString("ATMO: Wind\u2028SFX: Klopfen an der Tür\u2028Leise, dann "
                     "Stille.\u2028MUSIK: Schluss\u2028REGIE: Pause."));
    QCOMPARE(s.blocks[4].text(), QString("SFX: Das sage ich nur."));
  }
  void imports041() {
    QStringList identities;
    for (int version : {41, 42, 50}) {
      QFile file(
          QString(":/shared/fixtures/import041/v%1.fadein").arg(version));
      QVERIFY(file.open(QIODevice::ReadOnly));
      auto bytes = file.readAll();
      auto imported = importScript(bytes, "fadein");
      QVERIFY2(imported.error.isEmpty(), qPrintable(imported.error));
      auto s = imported.script;
      QCOMPARE(s.blocks.size(), 8);
      QCOMPARE(s.blocks[1].kind, version == 50 ? Atmosphere : Transition);
      QCOMPARE(s.blocks[2].kind, version == 50 ? Music : Action);
      QCOMPARE(s.blocks[3].kind, Sound);
      QCOMPARE(s.blocks[6].text(), QString("ÄÖÜ äöü ß unterstrichen."));
      bool b = false, i = false, u = false;
      for (auto r : s.blocks[6].runs) {
        b |= r.bold;
        i |= r.italic;
        u |= r.underline;
      }
      QVERIFY(b && i && u);
      auto source = s.extras["sourceImport"].toObject();
      QCOMPARE(
          QByteArray::fromBase64(source["archiveBase64"].toString().toLatin1()),
          bytes);
      identities << s.extras["project"].toObject()["id"].toString();
      Script restored;
      QVERIFY(restored.parse(s.json()).isEmpty());
      QCOMPARE(restored.blocks[6].text(), s.blocks[6].text());
      QVERIFY(std::any_of(restored.blocks[6].runs.begin(),
                          restored.blocks[6].runs.end(),
                          [](auto r) { return r.underline; }));
    }
    QCOMPARE(QSet<QString>(identities.begin(), identities.end()).size(), 3);
    QFile f(":/shared/fixtures/import041/sample.fdx");
    QVERIFY(f.open(QIODevice::ReadOnly));
    auto imported = importScript(f.readAll(), "fdx");
    QVERIFY(imported.error.isEmpty());
    auto r = imported.script.blocks[3].runs[0];
    QVERIFY(r.bold && r.italic && r.underline);
    QVERIFY(!importScript("PK kaputt", "fadein").error.isEmpty());
  }
  void clipboard041() {
    Editor e;
    e.restore(readText(
        "INT. STUDIO – TAG\nAtmo: Wind\nIDA\n(leise)\nHallo.\nSFX: Klick"));
    QCOMPARE(e.snapshot().blocks[4].kind, Dialogue);
    auto before = e.snapshot().json();
    e.selectAll();
    e.copy();
    Editor target;
    target.show();
    target.setFocus();
    target.paste();
    QCOMPARE(target.snapshot().blocks.size(), 6);
    QCOMPARE(target.snapshot().blocks[4].kind, Dialogue);
    target.undo();
    QCOMPARE(target.toPlainText(), QString());
    QApplication::clipboard()->setText("INT. HOF – TAG\nIDA\nGrüße.");
    target.paste();
    QCOMPARE(target.snapshot().blocks[2].kind, Dialogue);
    target.undo();
    QCOMPARE(target.toPlainText(), QString());
    QApplication::clipboard()->setText("INT. HOF – TAG\nIDA\nGrüße.");
    target.pasteMode(false);
    for (auto p : target.snapshot().blocks)
      QCOMPARE(p.kind, Scene);
    Script styled =
        readText("@IDA\n\n**Fett** *kursiv* _unterstrichen_", Action, {}, true);
    auto round = readText(richFountain(styled), Action, {}, true);
    QCOMPARE(round.blocks[1].text(), QString("Fett kursiv unterstrichen"));
    QVERIFY(std::any_of(round.blocks[1].runs.begin(),
                        round.blocks[1].runs.end(),
                        [](auto r) { return r.underline; }));
    auto document = outputDocument(round, Profile::preset(0));
    bool found = false;
    for (auto b = document->begin(); b.isValid(); b = b.next())
      for (auto it = b.begin(); !it.atEnd(); ++it)
        if (it.fragment().text().contains("unterstrichen"))
          found = it.fragment().charFormat().fontUnderline();
    QVERIFY(found);
  }
  void roleMarks041() {
    auto source = readFountain("@**IDA**\n\nHallo.\n\n@IDA\n\nNoch.");
    Script read;
    QVERIFY(read.parse(source.json()).isEmpty());
    QCOMPARE(read.roles.size(), 1);
    QCOMPARE(read.blocks[0].text(), QString("IDA"));
    QVERIFY(read.blocks[0].runs[0].bold);
  }
  void suggestions041() {
    Editor e;
    e.show();
    e.setFocus();
    e.insertPlainText("I");
    e.suggest();
    QVERIFY(!e.choices->isHidden());
    QCOMPARE(e.choices->item(0)->text(), QString("INT. "));
    press(e, Qt::Key_Tab);
    QCOMPARE(e.toPlainText(), QString("INT. "));
    e.insertPlainText("STUDIO – N");
    e.suggest();
    QCOMPARE(e.choices->item(0)->text(), QString("INT. STUDIO – NACHT"));
    press(e, Qt::Key_Tab);
    QCOMPARE(e.toPlainText(), QString("INT. STUDIO – NACHT"));
    e.suggest();
    press(e, Qt::Key_Escape);
    QVERIFY(e.choices->isHidden());
  }
  void sceneWorkflow042() {
    QFile file(":/shared/fixtures/studio-042.json");
    QVERIFY(file.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(file.readAll()).isEmpty());
    Editor e;
    e.restore(source);
    auto before = e.snapshot();
    Analysis first(before);
    QCOMPARE(first.takes.size(), 800);
    QCOMPARE(first.cast.size(), 1959);
    auto id = before.blocks.first().id;
    QElapsedTimer timer;
    timer.start();
    QVERIFY(e.moveScene(id));
    qInfo() << "800-take scene move ms" << timer.elapsed();
    auto after = e.snapshot();
    QCOMPARE(after.blocks.size(), before.blocks.size());
    QCOMPARE(after.extras, before.extras);
    QCOMPARE(Analysis(after).takes.size(), 800);
    QMap<QString, QJsonObject> original;
    for (auto v :
         QJsonDocument::fromJson(before.json()).object()["blocks"].toArray())
      original[v.toObject()["id"].toString()] = v.toObject();
    for (auto v :
         QJsonDocument::fromJson(after.json()).object()["blocks"].toArray())
      QCOMPARE(v.toObject(), original.value(v.toObject()["id"].toString()));
    QVERIFY(after.blocks.first().id != id);
    e.undo();
    QCOMPARE(e.snapshot().json(), before.json());
    e.redo();
    QCOMPARE(e.snapshot().json(), after.json());
    QVERIFY(e.moveScene(id, after.blocks.first().id));
    QCOMPARE(e.snapshot().json(), before.json());
  }
  void manualIdentity042() {
    Editor e;
    const auto id = uid();
    auto p = QJsonObject{
        {"roles", QJsonObject{{id, QJsonObject{{"name", "MANUELLE TESTROLLE"},
                                               {"color", "#ff0000"}}}}}};
    e.extras["project"] = p;
    e.change(Role);
    e.insertPlainText("MANUELLE TESTROLLE");
    auto s = e.snapshot();
    QCOMPARE(s.roles.value(key("MANUELLE TESTROLLE")), id);
    for (int profile : {0, 1}) {
      auto d = outputDocument(s, Profile::preset(profile));
      auto f = d->begin().begin().fragment().charFormat();
      QCOMPARE(f.fontWeight(), int(QFont::Bold));
      QCOMPARE(f.foreground().color(), QColor(Qt::black));
    }
    QCOMPARE(e.extras["project"]
                 .toObject()["roles"]
                 .toObject()[id]
                 .toObject()["color"]
                 .toString(),
             QString("#ff0000"));
  }
  void management042() {
    QFile file(":/shared/fixtures/studio-042.json");
    QVERIFY(file.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(file.readAll()).isEmpty());
    Editor e;
    e.restore(source);
    auto sourceBytes = e.snapshot().json();
    const auto rid = source.extras["project"]
                         .toObject()["roleOrder"]
                         .toArray()[12]
                         .toString();
    bool visited = false;
    QTimer deadline;
    deadline.setSingleShot(true);
    connect(&deadline, &QTimer::timeout, &e, [] {
      if (auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget()))
        d->reject();
    });
    deadline.start(15000);
    QTimer::singleShot(0, &e, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (!d)
        return;
      auto finish = qScopeGuard([&] { d->reject(); });
      auto tabs = d->findChild<QTabWidget *>("management-tabs");
      QVERIFY(tabs);
      auto roles = d->findChild<QTableWidget *>("role-table");
      QVERIFY(roles);
      QCOMPARE(roles->columnCount(), 3);
      QCOMPARE(roles->rowCount(), 30);
      tabs->setCurrentIndex(1);
      auto overview = d->findChild<QTableWidget *>("casting-overview");
      QVERIFY(overview);
      QCOMPARE(overview->rowCount(), 30);
      for (int row = 0; row < overview->rowCount(); ++row)
        if (overview->item(row, 0)->data(Qt::UserRole) == rid)
          overview->setCurrentCell(row, 0);
      auto apps = d->findChild<QTableWidget *>("casting-table");
      QVERIFY(apps);
      QCOMPARE(apps->rowCount(), 3);
      QLineEdit *alias = nullptr;
      for (auto f : d->findChildren<QLineEdit *>())
        if (f->accessibleName() == "Bewerber-Alias")
          alias = f;
      QVERIFY(alias);
      alias->setText("SynthetischerNeuerAlias");
      for (auto b : d->findChildren<QPushButton *>())
        if (b->text() == "Bewerbung hinzufügen")
          b->click();
      QCOMPARE(apps->rowCount(), 4);
      apps->setCurrentCell(3, 0);
      bool detailsEdited = false;
      QTimer::singleShot(0, d, [&] {
        auto detail =
            qobject_cast<QDialog *>(QApplication::activeModalWidget());
        if (!detail || detail == d)
          return;
        for (auto edit : detail->findChildren<QPlainTextEdit *>())
          if (edit->accessibleName() == "Persönliche Notizen") {
            edit->setPlainText("NEUE SYNTHETISCHE NOTIZ\nZWEITE ZEILE");
            detailsEdited = true;
          }
        detail->accept();
      });
      for (auto b : d->findChildren<QPushButton *>())
        if (b->text() == "Bewerberdetails …")
          b->click();
      QVERIFY(detailsEdited);
      QCOMPARE(apps->item(3, 3)->text(),
               QString("NEUE SYNTHETISCHE NOTIZ\nZWEITE ZEILE"));
      apps->item(3, 4)->setCheckState(Qt::Checked);
      apps->item(3, 5)->setCheckState(Qt::Checked);
      tabs->setCurrentIndex(2);
      auto coord = d->findChild<QTableWidget *>("coordination-table");
      QVERIFY(coord);
      QCOMPARE(coord->columnCount(), 7);
      bool found = false;
      for (int row = 0; row < coord->rowCount(); ++row)
        if (coord->item(row, 0)->data(Qt::UserRole) == rid) {
          QCOMPARE(coord->item(row, 1)->text(),
                   QString("SynthetischerNeuerAlias"));
          coord->item(row, 5)->setCheckState(Qt::Checked);
          found = true;
        }
      QVERIFY(found);
      visited = true;
    });
    castingDialog(&e, nullptr);
    deadline.stop();
    QVERIFY(visited);
    auto current = e.snapshot();
    QCOMPARE(current.blocks.size(), source.blocks.size());
    QCOMPARE(e.speakers.value(rid), QString("SynthetischerNeuerAlias"));
    QVERIFY(current.extras["project"]
                .toObject()["coordination"]
                .toObject()[rid]
                .toObject()["submitted"]
                .toBool());
    Script restored;
    QVERIFY(restored.parse(current.json()).isEmpty());
    QCOMPARE(restored.extras, current.extras);
  }
  void screenshots042() {
    const auto dir = qEnvironmentVariable("STROM_SHOTS");
    if (dir.isEmpty())
      return;
    QDir().mkpath(dir);
    Window window;
    window.setMinimumSize(1600, 1000);
    window.resize(1600, 1000);
    window.show();
    QFile file(":/shared/fixtures/studio-042.json");
    QVERIFY(file.open(QIODevice::ReadOnly));
    Script s;
    QVERIFY(s.parse(file.readAll()).isEmpty());
    window.edit->restore(s);
    window.edit->applyProfile(Profile::preset(0));
    auto zoom = window.findChild<QSpinBox *>();
    QVERIFY(zoom);
    zoom->setValue(150);
    window.indexScenes();
    window.edit->setTextCursor(QTextCursor(window.edit->document()->begin()));
    window.edit->verticalScrollBar()->setValue(0);
    QTest::qWait(250);
    QVERIFY(window.grab().save(dir + "/Editor-Grossprojekt-Windows.png"));
    QVERIFY(window.scenes->grab().save(dir + "/Szenennavigator-Windows.png"));
    bool captured = false;
    QTimer deadline;
    deadline.setSingleShot(true);
    connect(&deadline, &QTimer::timeout, &window, [] {
      if (auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget()))
        d->reject();
    });
    deadline.start(15000);
    QTimer::singleShot(0, &window, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (!d)
        return;
      auto finish = qScopeGuard([&] { d->reject(); });
      d->resize(1200, 760);
      auto tabs = d->findChild<QTabWidget *>("management-tabs");
      QVERIFY(tabs);
      QTest::qWait(100);
      QVERIFY(d->grab().save(dir + "/Rollen-Windows.png"));
      tabs->setCurrentIndex(1);
      QTest::qWait(100);
      QVERIFY(d->grab().save(dir + "/Casting-Uebersicht-Windows.png"));
      auto overview = d->findChild<QTableWidget *>("casting-overview");
      QVERIFY(overview);
      for (int row = 0; row < overview->rowCount(); ++row)
        if (overview->item(row, 0)->text() == "ROLLE 13")
          overview->setCurrentCell(row, 0);
      QTest::qWait(100);
      QVERIFY(d->grab().save(dir + "/Casting-Details-Windows.png"));
      tabs->setCurrentIndex(2);
      QTest::qWait(100);
      QVERIFY(d->grab().save(dir + "/Koordination-Windows.png"));
      captured = true;
    });
    castingDialog(window.edit, &window);
    deadline.stop();
    QVERIFY(captured);
  }
  void initTestCase() {
#ifdef Q_OS_UNIX
    qputenv("XDG_DATA_HOME", "/tmp/stromscript-tests-data");
    qputenv("XDG_CONFIG_HOME", "/tmp/stromscript-tests-config");
    qputenv("XDG_CACHE_HOME", "/tmp/stromscript-tests-cache");
    QStandardPaths::setTestModeEnabled(false);
#else
    QStandardPaths::setTestModeEnabled(true);
#endif
    QCoreApplication::setOrganizationName("StromscriptTests");
    QCoreApplication::setApplicationName("Writing");
    installAppearance();
    loadFonts();
    QCOMPARE(QFontInfo(QFont("Courier Prime")).family(),
             QString("Courier Prime"));
  }
  void flow() {
    Editor e;
    line(e, "NACHT");
    QCOMPARE(Editor::kind(e.textCursor().block()), Atmosphere);
    line(e, "Wind");
    QCOMPARE(Editor::kind(e.textCursor().block()), Role);
    line(e, "DARIUS");
    QCOMPARE(Editor::kind(e.textCursor().block()), Dialogue);
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Sound);
    e.change(Direction);
    line(e, "(leise)");
    QCOMPARE(Editor::kind(e.textCursor().block()), Dialogue);
    line(e, "Was?");
    line(e, "IRMGARD");
    line(e, "Nichts.");
    QCOMPARE(e.choices->currentItem()->text(), QString("DARIUS"));
    QVERIFY(e.textCursor().block().text().isEmpty());
    press(e);
    QCOMPARE(e.textCursor().block().previous().text(), QString("DARIUS"));
    line(e, "Doch.");
    QCOMPARE(e.choices->currentItem()->text(), QString("IRMGARD"));
    QTest::keyClicks(&e, "IDA");
    press(e);
    QCOMPARE(e.textCursor().block().previous().text(), QString("IDA"));
    line(e, "Ja.");
    QTest::keyClicks(&e, "IR");
    press(e, Qt::Key_Tab);
    QCOMPARE(e.textCursor().block().text(), QString("IRMGARD"));
    e.undo();
    QCOMPARE(e.textCursor().block().text(), QString("IR"));
    e.redo();
    QCOMPARE(e.textCursor().block().text(), QString("IRMGARD"));
    QCOMPARE(e.snapshot().roles.size(), 3);
  }
  void editing() {
    Editor e;
    press(e);
    QCOMPARE(Editor::kind(e.textCursor().block()), Atmosphere);
    e.insertPlainText("abcdef");
    auto c = e.textCursor();
    c.setPosition(2);
    c.setPosition(4, QTextCursor::KeepAnchor);
    e.setTextCursor(c);
    press(e);
    QCOMPARE(e.toPlainText(), QString("ab\nef"));
    e.undo();
    QCOMPARE(e.toPlainText(), QString("abcdef"));
    e.selectAll();
    e.copy();
    e.cut();
    e.paste();
    QCOMPARE(e.toPlainText(), QString("abcdef"));
    QTest::keyClick(&e, Qt::Key_Return, Qt::ShiftModifier);
    QCOMPARE(e.document()->blockCount(), 1);
  }
  void structuredPaste() {
    Editor e;
    line(e, "Abend");
    line(e, "Schritte");
    line(e, "RUTH");
    e.emphasis(true);
    e.insertPlainText("Öffne!");
    auto original = e.snapshot();
    e.selectAll();
    e.cut();
    e.paste();
    auto pasted = e.snapshot();
    QCOMPARE(pasted.blocks.size(), original.blocks.size());
    for (int i = 0; i < 4; i++) {
      QCOMPARE(pasted.blocks[i].text(), original.blocks[i].text());
      QCOMPARE(pasted.blocks[i].kind, original.blocks[i].kind);
    }
    QVERIFY(pasted.blocks.last().runs.first().bold);
    Script parsed;
    QVERIFY(parsed.parse(pasted.json()).isEmpty());
    e.selectAll();
    QApplication::clipboard()->setText("A\r\nB\nC");
    e.paste();
    QCOMPARE(e.toPlainText(), QString("A\nB\nC"));
    QVERIFY(parsed.parse(e.snapshot().json()).isEmpty());
  }
  void keyboard() {
    Window w;
    w.show();
    QTest::qWait(50);
    auto &e = *w.edit;
    QTest::keyClicks(&e, "Nacht");
    press(e);
    QTest::keyClicks(&e, "Wind");
    press(e);
    QTest::keyClicks(&e, "MARA");
    press(e);
    line(e, "Hallo");
    line(e, "LARS");
    line(e, "Guten Tag");
    press(e, Qt::Key_Down);
    QCOMPARE(e.choices->currentItem()->text(), QString("LARS"));
    press(e, Qt::Key_Escape);
    QVERIFY(e.choices->isHidden());
    int pos = e.textCursor().position();
    press(e, Qt::Key_F11);
    QVERIFY(w.menuBar()->isHidden());
    press(e, Qt::Key_F11);
    QVERIFY(!w.menuBar()->isHidden());
    QCOMPARE(e.textCursor().position(), pos);
    QTest::keyClick(&e, Qt::Key_1, Qt::ControlModifier);
    QCOMPARE(Editor::kind(e.textCursor().block()), Scene);
    QTest::keyClicks(&e, "Morgen");
    QTRY_COMPARE(w.scenes->count(), 2);
  }
  void persistence() {
    QTemporaryDir tmp;
    auto file = tmp.filePath("test.stromscript");
    Editor e;
    line(e, "STRASSE – „Öl“");
    line(e, "Grüße ß 😀");
    line(e, "LÜ");
    e.emphasis(true);
    e.emphasis(false);
    e.insertPlainText("ÄÖÜ");
    auto s = e.snapshot();
    QVERIFY(s.blocks.last().runs.first().bold);
    QVERIFY(s.blocks.last().runs.first().italic);
    QVERIFY(s.save(file).isEmpty());
    Script read;
    QVERIFY(read.load(file).isEmpty());
    e.restore(read);
    QCOMPARE(e.snapshot().json(), s.json());
    e.scale(120);
    QCOMPARE(e.snapshot().json(), s.json());
    QVERIFY(!e.document()->isModified());
    for (auto data :
         {QByteArray("{"), s.json().replace("\"version\":1", "\"version\":99"),
          s.json().replace("\"kind\":0", "\"kind\":99")}) {
      QFile f(file);
      QVERIFY(f.open(QIODevice::WriteOnly));
      f.write(data);
      f.close();
      QVERIFY(!read.load(file).isEmpty());
      QCOMPARE(read.json(), s.json());
    }
    QVERIFY(!s.save(tmp.path()).isEmpty());
  }
  void navigation() {
    Window w;
    auto &e = *w.edit;
    line(e, "A");
    e.change(Scene);
    line(e, "B");
    w.indexScenes();
    QCOMPARE(w.scenes->count(), 2);
    w.navigate(0);
    QCOMPARE(e.textCursor().position(), 0);
    w.navigate(1);
    QCOMPARE(e.textCursor().block().text(), QString("B"));
    auto pos = e.textCursor().position();
    w.focusMode();
    w.focusMode();
    QCOMPARE(e.textCursor().position(), pos);
    auto error = w.backup();
    QVERIFY2(error.isEmpty(), qPrintable(w.recovery + error));
    Script copy;
    QVERIFY(copy.load(w.recovery).isEmpty());
    QCOMPARE(copy.json(), e.snapshot().json());
    QFile::remove(w.recovery);
  }
  void production() {
    Script s;
    auto add = [&](Kind k, QString text) {
      s.blocks.append(Paragraph{k, uid(), {{text}}});
    };
    add(Scene, "int. labor – nacht");
    add(Action, "Mara erwähnt Jonas.");
    add(Role, "Mara");
    add(Direction, "(leise)");
    add(Dialogue, "Eins zwei drei.");
    add(Dialogue, "Vier fünf");
    add(Role, "Jonas");
    add(Dialogue, "Sechs sieben.");
    add(Scene, "morgen");
    add(Role, "Mara");
    add(Dialogue, "Acht.");
    add(Role, "");
    Analysis a(s);
    QCOMPARE(a.takes.size(), 3);
    QCOMPARE(a.takes[0].words, 5);
    QCOMPARE(a.takeNumber[9], 3);
    QCOMPARE(a.cast[0], QStringList({"MARA", "JONAS"}));
    QCOMPARE(a.cast[8], QStringList({"MARA"}));
    QVERIFY(a.at(s, 4, 4) > a.start[4]);
    QVERIFY(a.at(s, 4, 4) < a.start[4] + a.duration[4]);
    QVERIFY(qAbs(a.speech - 4.25) < .00001);
    QVERIFY(qAbs(a.total - 6.15) < .00001);
    auto parallel = s;
    parallel.blocks.insert(
        4, Paragraph{Atmosphere, uid(), {{"Wind läuft parallel."}}});
    QCOMPARE(Analysis(parallel).total, a.total);
    auto moved = s;
    auto takeName = moved.blocks.takeAt(9), takeText = moved.blocks.takeAt(9);
    moved.blocks.insert(2, takeText);
    moved.blocks.insert(2, takeName);
    Analysis reordered(moved);
    QCOMPARE(reordered.takes.size(), 3);
    QCOMPARE(reordered.takeNumber[2], 1);
    auto inserted = s;
    inserted.blocks.insert(0, Paragraph{Scene, uid(), {{"Prolog"}}});
    QCOMPARE(Analysis(inserted).sceneNumber[1], 2);

    double duration = a.total;
    auto p = Profile::preset(0);
    auto d = outputDocument(s, p);
    QCOMPARE(d->pageSize(), QSizeF(210 * unitsPerMm, 297 * unitsPerMm));
    auto role = d->findBlockByNumber(2);
    QCOMPARE(role.blockFormat().leftMargin(), 63.5 * unitsPerMm);
    QCOMPARE(role.blockFormat().alignment(), Qt::AlignLeft);
    QCOMPARE(d->findBlockByNumber(4).blockFormat().leftMargin(),
             33 * unitsPerMm);
    QVERIFY(d->begin().begin().fragment().charFormat().fontUnderline());
    QCOMPARE(role.begin().fragment().charFormat().fontCapitalization(),
             QFont::AllUppercase);
    Editor e;
    e.restore(s);
    auto bytes = e.snapshot().json();
    int pages = e.document()->pageCount();
    for (int n : {0, 1, 2}) {
      e.applyProfile(Profile::preset(n));
      QCOMPARE(e.snapshot().json(), bytes);
      QCOMPARE(Analysis(e.snapshot()).total, duration);
    }
    e.applyProfile(p);
    ZoomView view(&e); // proxy owns the editor, detach before stack destruction
    for (int zoom : {50, 100, 150, 300}) {
      view.scaleTo(zoom);
      QCOMPARE(e.document()->pageCount(), pages);
      QCOMPARE(e.snapshot().json(), bytes);
    }

    auto proxy = e.graphicsProxyWidget();
    proxy->setWidget(nullptr);
    delete proxy;
    auto changed = s;
    changed.blocks.removeAt(6);
    changed.blocks.removeAt(6);
    Analysis removed(changed);
    QCOMPARE(removed.takes.size(), 2);
    QCOMPARE(removed.takes.last().number, 2);
    QTemporaryDir tmp;
    QVERIFY(exportPdf(s, p, tmp.filePath("test.pdf")));
    QFile pdf(tmp.filePath("test.pdf"));
    QVERIFY(pdf.open(QIODevice::ReadOnly));
    auto pdfBytes = pdf.readAll();
    QVERIFY(pdfBytes.startsWith("%PDF-"));
    QVERIFY2(
        pdfBytes.contains("/FontFile2") && pdfBytes.contains("/ToUnicode"),
        "PDF muss eingebetteten TrueType-Text mit Unicode-Zuordnung enthalten");
    auto exported = outputDocument(s, p);
    e.reflow();
    QCOMPARE(exported->pageCount(), e.document()->pageCount());
    for (int i = 0; i < s.blocks.size(); ++i) {
      auto one = exported->findBlockByNumber(i),
           two = e.document()->findBlockByNumber(i);
      QCOMPARE(one.layout()->lineCount(), two.layout()->lineCount());
    }
    auto before = e.snapshot().json();
    e.moveCursor(QTextCursor::End);
    e.insertPlainText("Z");
    e.reflow();
    e.undo();
    QCOMPARE(e.snapshot().json(), before);
    e.redo();
    QVERIFY(e.toPlainText().endsWith("Z"));
    auto compact = outputDocument(s, Profile::preset(1));
    QVERIFY(compact->pageCount() >= 2);
    QVERIFY(compact->begin().layout()->position().y() +
                compact->begin().layout()->lineAt(0).y() <
            compact->pageSize().height());
    s.blocks.append(Paragraph{Note, uid(), {{"Alte Notiz"}}});
    s.blocks.append(Paragraph{Transition, uid(), {{"Alter Übergang"}}});
    Script read;
    Editor old;
    old.restore(s);
    auto encoded = old.snapshot();
    encoded.speakers[encoded.roles.value(key("Mara"))] = "Testsprecher";
    QVERIFY(read.parse(encoded.json()).isEmpty());
    QCOMPARE(read.blocks.last().kind, Transition);
    QCOMPARE(read.blocks[read.blocks.size() - 2].text(), QString("Alte Notiz"));
    QCOMPARE(read.speakers, encoded.speakers);
  }
  void unifiedContract() {
    QCOMPARE(key(" Straße "), QString("straße"));
#ifdef Q_OS_WIN
    Window appearance;
    QCOMPARE(appearance.edit->document()->defaultFont().family(),
             QString("Courier Prime"));
    QVERIFY(
        QFontInfo(appearance.QWidget::font()).family().startsWith("Segoe UI"));
#endif
    QFile compatibility(":/shared/fixtures/legacy-roles-v1.json");
    QVERIFY(compatibility.open(QIODevice::ReadOnly));
    Script compatible;
    QVERIFY(compatible.parse(compatibility.readAll()).isEmpty());
    Editor compatibilityEditor;
    compatibilityEditor.restore(compatible);
    QCOMPARE(compatibilityEditor.snapshot().json(), compatible.json());
    Window legacyWindow;
    Script legacyAction;
    legacyAction.blocks = {Paragraph{Action, uid(), {{"Alte Handlung"}}}};
    legacyWindow.edit->restore(legacyAction);
    legacyWindow.indexScenes();
    QCOMPARE(legacyWindow.findChildren<QComboBox *>().first()->currentText(),
             QString("Handlung (Altbestand)"));
    Script legacyAliases;
    legacyAliases.blocks = {Paragraph{Role, uid(), {{"Straße"}}},
                            Paragraph{Dialogue, uid(), {{"Ja."}}},
                            Paragraph{Role, uid(), {{"STRASSE"}}},
                            Paragraph{Dialogue, uid(), {{"Nein."}}}};
    legacyAliases.roles[key("Straße")] = uid();
    legacyAliases.roles[key("STRASSE")] = legacyAliases.roles[key("Straße")];
    Script aliasRead;
    QVERIFY(aliasRead.parse(legacyAliases.json()).isEmpty());
    Editor aliasEditor;
    aliasEditor.restore(aliasRead);
    QCOMPARE(aliasEditor.snapshot().json(), legacyAliases.json());
    legacyAliases.roles[key("STRASSE")] = uid();
    QVERIFY(aliasRead.parse(legacyAliases.json()).isEmpty());
    auto spec = studioContract();
    auto labels = spec["labels"].toArray(), enter = spec["enter"].toArray(),
         tab = spec["tab"].toArray();
    for (int k = 0; k < Count; k++) {
      QCOMPARE(rules[k].label, labels[k].toString());
      QCOMPARE(int(rules[k].enter), enter[k].toInt());
      QCOMPARE(int(rules[k].tab), tab[k].toInt());
    }
    QCOMPARE(writingKinds(),
             QList<Kind>({Scene, Atmosphere, Sound, Music, GeneralDirection,
                          Role, Direction, Dialogue}));
    Script s;
    QFile golden(":/shared/fixtures/timeline-v1.json");
    QVERIFY(golden.open(QIODevice::ReadOnly));
    QVERIFY(s.parse(golden.readAll()).isEmpty());
    Analysis a(s);
    QVERIFY(qAbs(a.total - 6.15) < 1e-10);
    QFile visual(":/shared/fixtures/studio-v1.json");
    QVERIFY(visual.open(QIODevice::ReadOnly));
    QVERIFY(s.parse(visual.readAll()).isEmpty());
    auto p = Profile::preset(0);
    QCOMPARE(p.takePosition, QString("both"));
    QCOMPARE(Profile::preset(1).takePosition, QString("left"));
    QString castText = "ALEXANDER, BARBARA, CAROLINE, DANIEL, ELISABETH, "
                       "FRIEDRICH, GABRIELE, HEINRICH, ISABELLA, JOHANNES";
    QVERIFY(castLines(castText, 150 * unitsPerMm, QFont("Courier Prime", 12))
                .size() > 1);
    Script many;
    many.blocks.append(Paragraph{Scene, uid(), {{"BESETZUNG"}}});
    for (auto name : QStringList({"ALEXANDER", "BARBARA", "CAROLINE", "DANIEL",
                                  "ELISABETH", "FRIEDRICH", "GABRIELE",
                                  "HEINRICH", "ISABELLA", "JOHANNES"})) {
      many.blocks.append(Paragraph{Role, uid(), {{name}}});
      many.blocks.append(Paragraph{Dialogue, uid(), {{"Ja."}}});
    }
    auto projected = outputDocument(many, p);
    QVERIFY(projected->begin().blockFormat().bottomMargin() > 16);
    Editor multiline;
    multiline.restore(many);
    multiline.applyProfile(p);
    QCOMPARE(multiline.document()->begin().blockFormat().bottomMargin(),
             projected->begin().blockFormat().bottomMargin());
    auto shotDir = qEnvironmentVariable("STROM_SHOTS");
    if (!shotDir.isEmpty())
      QVERIFY(exportPdf(many, p, shotDir + "/Besetzung.pdf"));
    Editor e;
    e.restore(s);
    auto bytes = e.snapshot().json();
    for (auto position : {"left", "right", "both", "hidden"}) {
      p.takePosition = position;
      e.applyProfile(p);
      QCOMPARE(e.snapshot().json(), bytes);
    }
  }
  void pageChains() {
    Script s;
    for (int i = 0; i < 100; i++) {
      s.blocks.append(Paragraph{Role, uid(), {{"MARA"}}});
      s.blocks.append(Paragraph{Direction, uid(), {{"(leise)"}}});
      s.blocks.append(Paragraph{Dialogue, uid(), {{"Eine kurze Zeile."}}});
    }
    auto d = outputDocument(s, Profile{});
    double h = d->pageSize().height();
    for (int i = 0; i < 300; i += 3) {
      auto first = d->findBlockByNumber(i), last = d->findBlockByNumber(i + 2);
      double y = first.layout()->position().y() + first.layout()->lineAt(0).y(),
             end = last.layout()->position().y() + last.layout()->lineAt(0).y();
      QCOMPARE(int(y / h), int(end / h));
    }
  }
  void longScript() {
    Editor e;
    e.resize(820, 700);
    e.show();
    Script s;
    for (int i = 0; i < 4600; i++)
      s.blocks.append(
          Paragraph{i % 20 ? Dialogue : Scene,
                    uid(),
                    {{"Hinter der schweren Tür verstummt das Summen. Woher kam "
                      "das Licht? Der Wind dreht sich."}}});
    QElapsedTimer t;
    t.start();
    e.restore(s);
    QApplication::processEvents();
    int pages = e.document()->pageCount();
    qInfo() << "pages" << pages << "load ms" << t.restart()
            << e.document()->pageSize();
    QVERIFY(pages >= 150);
    for (int i = 0; i <= 100; i++) {
      e.verticalScrollBar()->setValue(e.verticalScrollBar()->maximum() * i /
                                      100);
      QApplication::processEvents();
    }
    qInfo() << "101 scrolls ms" << t.restart();
    e.moveCursor(QTextCursor::End);
    for (int i = 0; i < 100; i++) {
      QTest::keyClicks(&e, "a");
      QApplication::processEvents();
    }
    qInfo() << "100 keys ms" << t.elapsed();
    QVERIFY(e.toPlainText().endsWith(QString(100, 'a')));
  }
  Profile editProfile() {
    auto p = Profile{};
    p.cast = true;
    return p;
  }
  void workflow04() {
    Editor e;
    line(e, "NACHT");
    press(e);
    QCOMPARE(e.document()->blockCount(), 2);
    QCOMPARE(Editor::kind(e.textCursor().block()), Role);
    e.insertPlainText("IDA");
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Direction);
    e.insertPlainText("leise");
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Dialogue);
    e.insertPlainText("Heute Nacht.");
    auto id = e.snapshot().blocks.last().id;
    auto cursor = e.textCursor();
    cursor.movePosition(QTextCursor::StartOfBlock);
    cursor.movePosition(QTextCursor::NextCharacter);
    e.setTextCursor(cursor);
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Sound);
    QCOMPARE(e.snapshot().blocks[e.document()->blockCount() - 2].text(),
             QString("Heute Nacht."));
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Atmosphere);
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Music);
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), GeneralDirection);
    QCOMPARE(e.snapshot().blocks[e.document()->blockCount() - 2].id, id);
    for (auto block = e.document()->begin(); block.isValid();
         block = block.next())
      if (Editor::kind(block) == Dialogue) {
        e.setTextCursor(QTextCursor(block));
        break;
      }
    press(e, Qt::Key_Backtab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Role);
    QCOMPARE(e.snapshot().blocks[3].kind, Dialogue);
    QCOMPARE(e.snapshot().blocks[3].text(), QString("Heute Nacht."));
    auto before = e.snapshot().json();
    auto pos = e.textCursor().position();
    e.setContinuous(true);
    QCOMPARE(e.snapshot().json(), before);
    QCOMPARE(e.textCursor().position(), pos);
    e.setContinuous(false);
    QCOMPARE(e.snapshot().json(), before);
  }
  void workspace04() {
    Window w;
    auto first = w.edit;
    first->insertPlainText("ERSTES");
    w.newDocument();
    auto second = w.edit;
    second->insertPlainText("ZWEITES");
    QCOMPARE(w.tabs->count(), 2);
    w.switchDocument(0);
    QCOMPARE(w.edit, first);
    QCOMPARE(w.edit->toPlainText(), QString("ERSTES"));
    w.switchDocument(1);
    QCOMPARE(w.edit, second);
    w.edit->undo();
    QCOMPARE(w.edit->toPlainText(), QString());
    w.edit->redo();
    QVERIFY(w.saveWorkspace().isEmpty());
    Window restored;
    restored.recover();
    QCOMPARE(restored.tabs->count(), 2);
    QCOMPARE(restored.edit->toPlainText(), QString("ZWEITES"));
    restored.switchDocument(0);
    QCOMPARE(restored.edit->toPlainText(), QString("ERSTES"));
    w.tabs->moveTab(0, 1);
    w.switchDocument(1);
    QCOMPARE(w.edit, first);
  }
  void project04() {
    Script source;
    QFile fixture(":/shared/fixtures/studio-v1.json");
    QVERIFY(fixture.open(QIODevice::ReadOnly));
    QVERIFY(source.parse(fixture.readAll()).isEmpty());
    QJsonObject item{{"id", uid()},
                     {"type", "text"},
                     {"x", 30},
                     {"y", 70},
                     {"width", 150},
                     {"height", 30},
                     {"text", "SYNTHETISCHER TITEL"},
                     {"size", 24}};
    QJsonObject cover{{"enabled", true}, {"items", QJsonArray{item}}};
    QJsonObject project{{"privateNote", "SYNTHETISCH PRIVAT"},
                        {"cover", cover}};
    source.extras = {{"extension", QJsonObject{{"future", true}}},
                     {"project", project}};
    Editor e;
    e.restore(source);
    QCOMPARE(e.snapshot().json(), source.json());
    Script read;
    QVERIFY(read.parse(source.json()).isEmpty());
    QCOMPARE(read.extras, source.extras);
    auto exported = fountain(source);
    QVERIFY(!exported.contains("SYNTHETISCH PRIVAT"));
    auto parsed = readFountain(exported);
    QCOMPARE(parsed.blocks.size(), source.blocks.size());
    for (int i = 0; i < source.blocks.size(); i++)
      QCOMPARE(parsed.blocks[i].kind, source.blocks[i].kind);
    QTemporaryDir dir;
    QVERIFY(exportPdf(source, Profile::preset(0), dir.filePath("cover.pdf")));
    QFile pdf(dir.filePath("cover.pdf"));
    QVERIFY(pdf.open(QIODevice::ReadOnly));
    QVERIFY(pdf.readAll().contains("/Count 2"));
  }
  void dialogs04() {
    Script source;
    QFile fixture(":/shared/fixtures/studio-v1.json");
    QVERIFY(fixture.open(QIODevice::ReadOnly));
    QVERIFY(source.parse(fixture.readAll()).isEmpty());
    const auto rid = source.roles.value(key("MARA")), person = uid(),
               application = uid();
    QJsonObject registry{{rid, QJsonObject{{"name", "MARA"}}}},
        people{{person, QJsonObject{{"alias", "SynthetischerAlias"}}}};
    QJsonObject project{
        {"roles", registry},
        {"people", people},
        {"applications",
         QJsonArray{QJsonObject{
             {"id", application}, {"role", rid}, {"person", person}}}}};
    source.extras["project"] = project;
    Editor e;
    e.restore(source);
    e.show();
    QTimer deadline;
    deadline.setSingleShot(true);
    connect(&deadline, &QTimer::timeout, &e, [] {
      if (auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget()))
        d->reject();
    });
    bool visited = false;
    deadline.start(4000);
    QTimer::singleShot(0, &e, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (!d)
        return;
      auto finish = qScopeGuard([&] { d->reject(); });
      auto tabs = d->findChild<QTabWidget *>();
      QVERIFY(tabs);
      tabs->setCurrentIndex(1);
      auto overview = d->findChild<QTableWidget *>("casting-overview");
      QVERIFY(overview);
      for (int row = 0; row < overview->rowCount(); ++row)
        if (overview->item(row, 0)->text() == "MARA")
          overview->setCurrentCell(row, 0);
      auto casting = d->findChild<QTableWidget *>("casting-table");
      QVERIFY(casting);
      QCOMPARE(casting->rowCount(), 1);
      casting->item(0, 3)->setText("SYNTHETISCH PRIVAT");
      casting->item(0, 4)->setCheckState(Qt::Checked);
      casting->item(0, 5)->setCheckState(Qt::Checked);
      tabs->setCurrentIndex(2);
      auto coordination = d->findChild<QTableWidget *>("coordination-table");
      QVERIFY(coordination);
      QCOMPARE(coordination->rowCount(), 1);
      coordination->item(0, 2)->setCheckState(Qt::Checked);
      visited = true;
    });
    castingDialog(&e, nullptr);
    deadline.stop();
    QVERIFY(visited);
    QCOMPARE(e.speakers.value(rid), QString("SynthetischerAlias"));
    auto saved = e.extras.value("project").toObject();
    QCOMPARE(saved["applications"].toArray()[0].toObject()["notes"].toString(),
             QString("SYNTHETISCH PRIVAT"));
    QVERIFY(
        saved["coordination"].toObject()[rid].toObject()["contacted"].toBool());
    bool titleVisited = false;
    deadline.start(4000);
    QTimer::singleShot(0, &e, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (!d)
        return;
      auto finish = qScopeGuard([&] { d->reject(); });
      for (auto a : d->findChildren<QAction *>())
        if (a->text() == "Textfeld hinzufügen")
          a->trigger();
      auto text = d->findChild<QPlainTextEdit *>();
      QVERIFY(text);
      text->setPlainText("SYNTHETISCHER TITEL");
      QCheckBox *check = nullptr;
      for (auto c : d->findChildren<QCheckBox *>())
        if (c->text() == "Titelblatt im PDF")
          check = c;
      QVERIFY(check);
      check->setChecked(true);
      auto box = d->findChild<QDialogButtonBox *>();
      QVERIFY(box);
      titleVisited = true;
      finish.dismiss();
      box->button(QDialogButtonBox::Save)->click();
    });
    coverDialog(&e, nullptr);
    deadline.stop();
    QVERIFY(titleVisited);
    auto cover = e.extras.value("project").toObject()["cover"].toObject();
    QVERIFY(cover["enabled"].toBool());
    bool titleFound = false;
    for (auto v : cover["items"].toArray())
      titleFound |= v.toObject()["text"].toString() == "SYNTHETISCHER TITEL";
    QVERIFY(titleFound);
    QCOMPARE(e.snapshot().blocks.size(), source.blocks.size());
    bool reportVisited = false;
    deadline.start(4000);
    QTimer::singleShot(0, &e, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (!d)
        return;
      auto finish = qScopeGuard([&] { d->reject(); });
      auto combo = d->findChild<QComboBox *>();
      auto table = d->findChild<QTableWidget *>();
      QVERIFY(combo);
      QVERIFY(table);
      QCOMPARE(combo->count(), 12);
      for (int i = 0; i < combo->count(); i++) {
        combo->setCurrentIndex(i);
        for (int row = 0; row < table->rowCount(); row++)
          for (int col = 0; col < table->columnCount(); col++)
            QVERIFY(
                !table->item(row, col)->text().contains("SYNTHETISCH PRIVAT"));
      }
      reportVisited = true;
    });
    reportDialog(&e, nullptr);
    deadline.stop();
    QVERIFY(reportVisited);
    e.renameRole(rid, "NEUE ROLLE");
    auto renamed = e.snapshot();
    for (int i = 0; i < source.blocks.size(); i++) {
      QCOMPARE(renamed.blocks[i].id, source.blocks[i].id);
      if (source.blocks[i].kind == Role &&
          source.roles.value(key(source.blocks[i].text())) == rid) {
        QCOMPARE(renamed.blocks[i].text(), QString("NEUE ROLLE"));
        QCOMPARE(renamed.roles.value(key("NEUE ROLLE")), rid);
      }
    }
    e.undo();
    QCOMPARE(e.snapshot().blocks[3].text(), QString("MARA"));
    QCOMPARE(e.snapshot()
                 .extras.value("project")
                 .toObject()["roles"]
                 .toObject()[rid]
                 .toObject()["name"]
                 .toString(),
             QString("MARA"));
    e.applyProfile(Profile::preset(1));
    QVERIFY(e.missingFont);
    auto original = e.snapshot().json();
    press(e, Qt::Key_A);
    QCOMPARE(e.snapshot().json(), original);
    QTemporaryDir dir;
    QVERIFY(
        !exportPdf(e.snapshot(), e.profile, dir.filePath("missing-font.pdf")));
  }
  void screenshots() {
    auto dir = qEnvironmentVariable("STROM_SHOTS");
    if (dir.isEmpty())
      return;
    Window w;
    w.setMinimumSize(1600, 1000);
    w.resize(1600, 1000);
    w.show();
    QTest::qWait(100);
    w.resize(1600, 1000);
    auto &e = *w.edit;
    Script s;
    QFile fixture(":/shared/fixtures/studio-v1.json");
    QVERIFY(fixture.open(QIODevice::ReadOnly));
    QVERIFY(s.parse(fixture.readAll()).isEmpty());
    e.restore(s);
    auto profile = editProfile();
    e.applyProfile(profile);
    QVERIFY(exportPdf(s, profile, dir + "/Beispiel.pdf"));
    e.setTextCursor(QTextCursor(e.document()->findBlockByNumber(0)));
    w.indexScenes();
    QTest::qWait(200);
    auto shot = [&](QString name) {
      QApplication::processEvents();
      auto captured = w.grab();
      if (name == "Desktop")
        QCOMPARE(captured.size(), QSize(1600, 1000));
      QVERIFY(captured.save(dir + "/" + name + ".png"));
    };
    auto zoom03 = w.findChild<QSpinBox *>();
    QVERIFY(zoom03);
    zoom03->setValue(150);
    e.verticalScrollBar()->setValue(0);
    shot("Desktop");
    e.suggest();
    shot("Rollen");
    e.dismiss();
    w.navigate(1);
    shot("Navigator");
    w.navigate(0);
    w.focusMode();
    shot("Fokus");
    auto input = w.findChild<QSpinBox *>();
    QVERIFY(input);
    input->setValue(100);
    w.setMinimumSize(0, 0);
    w.resize(1100, 1300);
    QTest::qWait(100);
    e.verticalScrollBar()->setValue(0);
    shot("Layout");
    e.applyProfile(profile);
  }
};
QTEST_MAIN(Writing)
#include "writing.moc"
