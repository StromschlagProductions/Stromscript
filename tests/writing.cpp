#include "appearance.h"
#include "contracts.h"
#include "drive_client.h"
#include "drive_fake.h"
#include "drive_workspace.h"
#include "import.h"
#include "project.h"
#include "window.h"
#include <QtTest>
#include <cmath>
class Writing : public QObject {
  Q_OBJECT
  void press(Editor &e, Qt::Key k = Qt::Key_Return) { QTest::keyClick(&e, k); }
  void line(Editor &e, QString text) {
    e.insertPlainText(text);
    press(e);
  }
private slots:
  void controls064() {
    QCOMPARE(scriptZoomValues(), QList<int>({50, 75, 100, 125, 150, 200}));
    for (auto pair :
         {qMakePair(110, 100), qMakePair(137, 125), qMakePair(175, 200),
          qMakePair(300, 200), qMakePair(0, 150), qMakePair(125, 125)})
      QCOMPARE(nearestScriptZoom(pair.first), pair.second);
    QTemporaryDir directory;
    auto oldZoom = QSettings().value("zoom02"),
         oldWorkspace = QSettings().value("workspaceFile04");
    auto reset = qScopeGuard([&] {
      QSettings().setValue("zoom02", oldZoom);
      QSettings().setValue("workspaceFile04", oldWorkspace);
      setUiScale(100);
    });
    QSettings().setValue("zoom02", 137);
    QSettings().setValue("workspaceFile04",
                         directory.filePath("workspace.json"));
    Window w;
    w.resize(1600, 1000);
    w.show();
    auto zoom = w.findChild<QComboBox *>("script-zoom");
    QVERIFY(zoom && !zoom->isEditable());
    QCOMPARE(zoom->currentData().toInt(), 125);
    QCOMPARE(QSettings().value("zoom02").toInt(), 125);
    Script source;
    source.blocks = {{Scene, uid(), {{"EXT. SYNTHETISCHES STUDIO - TAG"}}},
                     {Role, uid(), {{"MARA"}}},
                     {Dialogue, uid(), {{"Synthetischer Text."}}}};
    source.extras["documentId"] = uid();
    w.edit->restore(source);
    const auto json = w.edit->snapshot().json();
    const auto print = outputDocument(w.edit->snapshot(), w.edit->profile);
    for (int i = 0; i < zoom->count(); i++) {
      zoom->setCurrentIndex(i);
      QCOMPARE(zoom->currentData().toInt(), scriptZoomValues()[i]);
      QCOMPARE(w.edit->snapshot().json(), json);
      auto after = outputDocument(w.edit->snapshot(), w.edit->profile);
      QCOMPARE(after->toPlainText(), print->toPlainText());
      QCOMPARE(after->documentLayout()->documentSize(),
               print->documentLayout()->documentSize());
    }
    zoom->setCurrentIndex(zoom->findData(125));
    w.newDocument();
    w.switchDocument(0);
    QCOMPARE(zoom->currentData().toInt(), 125);
    setUiScale(150);
    QCOMPARE(zoom->currentData().toInt(), 125);
    QCOMPARE(w.edit->snapshot().json(), json);
    for (int scale : {100, 150, 200}) {
      setUiScale(scale);
      QCoreApplication::processEvents();
      auto menu = w.menuBar();
      auto item = menu->actionGeometry(menu->actions().first());
      QVERIFY(item.height() >= menu->fontMetrics().height());
      QVERIFY2(item.height() <= menu->fontMetrics().height() + 6,
               "Menu item retains excess vertical padding");
      QVERIFY2(menu->height() <= menu->fontMetrics().height() + 8,
               "Menu bar retains blank space above the toolbar");
    }
    setUiScale(100);
    QStringList expected;
    for (auto t : studioContract()["sceneTimes"].toArray())
      expected << "EXT. STRASSE MELBOURNE - " + t.toString();
    for (auto prefix :
         {"EXT. STRASSE MELBOURNE-", "EXT. STRASSE MELBOURNE - ",
          "EXT. STRASSE MELBOURNE  –  ", "EXT. STRASSE MELBOURNE - - "})
      QCOMPARE(sceneSuggestions(prefix, {}), expected);
    QCOMPARE(sceneSuggestions("EXT. STRASSE MELBOURNE- N", {}),
             QStringList({"EXT. STRASSE MELBOURNE - NACHT",
                          "EXT. STRASSE MELBOURNE - NACHMITTAG"}));
    QCOMPARE(sceneSuggestions("EXT. STRASSE MELBOURNE - NÄ",
                              {"INT. STUDIO - NÄCHSTER MORGEN"}),
             QStringList({"EXT. STRASSE MELBOURNE - NÄCHSTER MORGEN"}));
    auto c = w.edit->textCursor();
    c.movePosition(QTextCursor::Start);
    c.select(QTextCursor::BlockUnderCursor);
    c.insertText("EXT. STRASSE MELBOURNE-");
    w.edit->setTextCursor(c);
    w.edit->suggest();
    auto suggestions = w.edit->choices;
    QCOMPARE(suggestions->count(), 10);
    QVERIFY(suggestions->width() >= suggestions->sizeHintForColumn(0));
    QCOMPARE(w.edit->textCursor().block().text(),
             QString("EXT. STRASSE MELBOURNE-"));
    suggestions->setCurrentRow(9);
    QTest::keyClick(w.edit, Qt::Key_Tab);
    QCOMPARE(w.edit->textCursor().block().text(),
             QString("EXT. STRASSE MELBOURNE - KONTINUIERLICH"));
    w.edit->undo();
    QCOMPARE(w.edit->textCursor().block().text(),
             QString("EXT. STRASSE MELBOURNE-"));
  }
  void writingFlow063() {
    QTemporaryDir directory;
    const auto old = QSettings().value("workspaceFile04"),
               oldAuto = QSettings().value("drive05AutoSync"),
               oldStorage =
                   QSettings().value("drive05Storage/synthetic-account");
    auto reset = qScopeGuard([&] {
      QSettings().setValue("workspaceFile04", old);
      QSettings().setValue("drive05AutoSync", oldAuto);
      if (oldStorage.isValid())
        QSettings().setValue("drive05Storage/synthetic-account", oldStorage);
      else
        QSettings().remove("drive05Storage/synthetic-account");
      clearDriveCredentials();
    });
    QSettings().setValue("workspaceFile04",
                         directory.filePath("workspace.json"));
    QSettings().setValue("drive05AutoSync", false);
    QSettings().remove("drive05Storage/synthetic-account");
    clearDriveCredentials();
    QFile input(":/shared/fixtures/pages-061.json");
    QVERIFY(input.open(QIODevice::ReadOnly));
    Script base, source;
    QVERIFY(base.parse(input.readAll()).isEmpty());
    source = base;
    source.blocks.clear();
    for (int copy = 0; copy < 12; copy++)
      for (auto b : base.blocks) {
        b.id = uid();
        source.blocks.append(b);
      }
    source.extras["sourceImport"] = QJsonObject{
        {"format", "synthetic-import"}, {"xml", QString(1024 * 1024, 'x')}};
    DriveFake06 fake;
    Window window(fake.transport());
    window.resize(1600, 1000);
    window.show();
    window.activateWindow();
    QApplication::setActiveWindow(&window);
    window.newDocument(source);
    QTest::qWait(300);
    QVERIFY(window.edit->document()->pageCount() >= 200);
    ZoomView *pane = nullptr;
    for (auto v : window.findChildren<QGraphicsView *>())
      if (auto p = dynamic_cast<ZoomView *>(v))
        if (p->editor == window.edit)
          pane = p;
    QVERIFY(pane);
    for (bool continuous : {false, true}) {
      window.edit->setContinuous(continuous);
      QTest::qWait(200);
      QList<QTextBlock> targets;
      for (auto b = window.edit->document()->begin(); b.isValid(); b = b.next())
        if (Editor::kind(b) == Dialogue)
          targets << b;
      for (double fraction : {.25, .5, .75}) {
        const auto block = targets[int(targets.size() * fraction)];
        const auto y = window.edit->document()
                           ->documentLayout()
                           ->blockBoundingRect(block)
                           .top();
        pane->followCursor = false;
        pane->scrollTo(qMax(0, int(y) - 130));
        QTest::qWait(50);
        QTextCursor target(block);
        target.setPosition(block.position() + 8);
        const auto click = window.edit->cursorRect(target).center();
        QVERIFY(window.edit->viewport()->rect().contains(click));
        window.edit->setFocus();
        QTest::mouseClick(window.edit->viewport(), Qt::LeftButton,
                          Qt::NoModifier, click);
        const auto before = window.edit->toPlainText();
        const auto pos = window.edit->textCursor().position();
        const auto original = window.edit->snapshot().json();
        bool savedDuringTyping = false;
        QTimer::singleShot(65, &window, [&] {
          savedDuringTyping = window.saveWorkspace().isEmpty();
        });
        QTest::keyClicks(window.edit, " Bogen", Qt::NoModifier, 25);
        QTest::qWait(650);
        QVERIFY(savedDuringTyping);
        QCOMPARE(window.edit->toPlainText(),
                 before.left(pos) + " Bogen" + before.mid(pos));
        QCOMPARE(window.edit->textCursor().position(), pos + 6);
        QVERIFY(window.edit->hasFocus());
        QVERIFY(window.edit->viewport()->rect().contains(
            window.edit->cursorRect().center()));
        QTest::keyClick(window.edit, Qt::Key_Left);
        QTest::keyClick(window.edit, Qt::Key_Right);
        QCOMPARE(window.edit->textCursor().position(), pos + 6);
        QTest::keyClick(window.edit, Qt::Key_Backspace);
        QTest::qWait(150);
        QTest::keyClick(window.edit, Qt::Key_Z, Qt::ControlModifier);
        QTest::qWait(150);
        QCOMPARE(window.edit->toPlainText(),
                 before.left(pos) + " Bogen" + before.mid(pos));
        QTest::keyClick(window.edit, Qt::Key_Z, Qt::ControlModifier);
        QTest::qWait(180);
        if (window.edit->snapshot().json() != original) {
          qInfo() << "undo mismatch mode/location/text delta" << continuous
                  << fraction
                  << window.edit->toPlainText().size() - before.size();
          const auto a = QJsonDocument::fromJson(window.edit->snapshot().json())
                             .object(),
                     b = QJsonDocument::fromJson(original).object();
          for (auto k : a.keys())
            if (a[k] != b[k])
              qInfo() << "different top field" << k;
          const auto aa = a["blocks"].toArray(), bb = b["blocks"].toArray();
          for (int i = 0; i < qMin(aa.size(), bb.size()); i++)
            if (aa[i] != bb[i]) {
              qInfo() << "first different block" << i
                      << aa[i].toObject()["runs"].toArray().size()
                      << bb[i].toObject()["runs"].toArray().size();
              break;
            }
        }
        QCOMPARE(window.edit->snapshot().json(), original);
        QCOMPARE(window.edit->textCursor().position(), pos);
        QVERIFY(window.edit->viewport()->rect().contains(
            window.edit->cursorRect().center()));
        window.edit->redo();
        QTest::qWait(160);
        QCOMPARE(window.edit->toPlainText(),
                 before.left(pos) + " Bogen" + before.mid(pos));
        window.edit->redo();
        QTest::qWait(160);
        QCOMPARE(window.edit->toPlainText(),
                 before.left(pos) + " Boge" + before.mid(pos));
        window.edit->undo();
        window.edit->undo();
        QTest::qWait(160);
        QCOMPARE(window.edit->snapshot().json(), original);
        QVERIFY(window.saveWorkspace().isEmpty());
      }
    }
    // Edit again while a continuous-view page projection is still running.
    QTRY_VERIFY_WITH_TIMEOUT(
        !window.findChild<QThread *>("scene-page-projection"), 5000);
    auto firstScene = window.scenes->item(0);
    QTest::keyClicks(window.edit, " Anfang", Qt::NoModifier, 20);
    QTRY_VERIFY_WITH_TIMEOUT(
        window.findChild<QThread *>("scene-page-projection"), 5000);
    const auto prior = window.edit->toPlainText();
    const auto where = window.edit->textCursor().position();
    QTest::keyClicks(window.edit, " NEUER STAND", Qt::NoModifier, 20);
    QTest::qWait(1500);
    QCOMPARE(window.edit->toPlainText(),
             prior.left(where) + " NEUER STAND" + prior.mid(where));
    QCOMPARE(window.edit->textCursor().position(), where + 12);
    QCOMPARE(window.scenes->item(0), firstScene);
    auto reference =
        outputDocument(window.edit->snapshot(), window.edit->profile);
    QTextBlock lastScene;
    for (auto b = reference->begin(); b.isValid(); b = b.next())
      if (Editor::kind(b) == Scene)
        lastScene = b;
    const int firstPage =
        1 +
        int(reference->documentLayout()->blockBoundingRect(lastScene).top() /
            (297 * unitsPerMm));
    const int endPage = 1 + int((reference->documentLayout()
                                     ->blockBoundingRect(reference->lastBlock())
                                     .bottom() -
                                 1) /
                                (297 * unitsPerMm));
    const auto expectedRange =
        firstPage == endPage ? QString("Seite %1 · 1 Seite").arg(firstPage)
                             : QString("Seite %1–%2 · %3 Seiten")
                                   .arg(firstPage)
                                   .arg(endPage)
                                   .arg(endPage - firstPage + 1);
    QTRY_COMPARE_WITH_TIMEOUT(window.scenes->item(window.scenes->count() - 1)
                                  ->data(Qt::UserRole + 2)
                                  .toString(),
                              expectedRange, 5000);
    // Same production worker protocol with a held synthetic network response.
    clearDriveCredentials();
    auto credentialsReset = qScopeGuard([&] { clearDriveCredentials(); });
    auto drive = window.findChild<DriveController *>();
    window.findChild<DriveAuthorization *>()->codeReady(
        "SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
        "http://127.0.0.1:12345/oauth2/callback");
    QTRY_VERIFY(window.findChild<QDialog *>("drive-storage-dialog"));
    window.findChild<QDialog *>("drive-storage-dialog")
        ->findChild<QPushButton *>("drive-storage-save")
        ->click();
    QTRY_VERIFY(!window.findChild<QDialog *>("drive-storage-dialog"));
    QVERIFY(drive->saveCurrent("SYNTHETISCH-LANG"));
    const auto identity = window.edit->extras["documentId"];
    window.activateWindow();
    QApplication::setActiveWindow(&window);
    window.edit->setFocus();
    QTest::mouseClick(window.edit->viewport(), Qt::LeftButton, Qt::NoModifier,
                      window.edit->cursorRect().center());
    {
      QMutexLocker lock(&fake.mutex);
      fake.holdUpload = true;
    }
    auto release = qScopeGuard([&] { fake.releaseUpload(); });
    QTest::keyClicks(window.edit, " X");
    QVERIFY(window.saveWorkspace().isEmpty());
    drive->sync(true);
    QTRY_VERIFY_WITH_TIMEOUT(fake.uploadHeld.load(), 15000);
    const auto before = window.edit->toPlainText();
    const auto pos = window.edit->textCursor().position();
    QTest::keyClicks(window.edit, " Bogen", Qt::NoModifier, 40);
    QTest::qWait(500);
    QCOMPARE(window.edit->toPlainText(),
             before.left(pos) + " Bogen" + before.mid(pos));
    QCOMPARE(window.edit->textCursor().position(), pos + 6);
    QVERIFY(window.edit->hasFocus());
    QVERIFY(window.edit->viewport()->rect().contains(
        window.edit->cursorRect().center()));
    QVERIFY(window.saveWorkspace().isEmpty());
    fake.releaseUpload();
    QTRY_VERIFY_WITH_TIMEOUT(!fake.uploadHeld.load(), 15000);
    QVERIFY(drive->saveCurrent("SYNTHETISCH-LANG"));
    QCOMPARE(window.edit->extras["documentId"], identity);
    {
      QMutexLocker lock(&fake.mutex);
      int current = 0;
      for (auto meta : fake.metadata)
        if (meta["appProperties"].toObject()["ssRole"] == "current") {
          current++;
          auto source = window.edit->snapshot();
          auto project = source.extras["project"].toObject();
          project["layout"] = layoutForProfile(window.edit->profile,
                                               project["layout"].toObject());
          source.extras["project"] = project;
          const auto expected = QJsonDocument::fromJson(source.json()).object();
          QVERIFY(fake.body[meta["id"].toString()] == expected);
        }
      QCOMPARE(current, 1);
    }
    QVERIFY(window.edit->extras["sourceImport"]
                .toObject()["xml"]
                .toString()
                .size() >= 1024 * 1024);
    window.edit->document()->setModified(false);
  }
  void conditionalDrive062() {
    DriveFake06 fake;
    GoogleDriveClient api(fake.credentials(), fake.transport());
    fake.folder("root062", "workspace", "root");
    Script document;
    document.blocks = {{Role, uid(), {{"SYNTHETISCHE ROLLE"}}},
                       {Dialogue, uid(), {{"Synthetischer Text."}}}};
    document.roles[key("SYNTHETISCHE ROLLE")] = uid();
    const auto id = "62000000-0000-4000-8000-000000000001";
    const QJsonArray plan{"projects062", "history062", "current062"};
    const auto folder = api.projectFolder("root062", id, plan);
    auto revision = makeDriveRevision(id, document, "SYNTHETISCH");
    api.putNew("revision062-a", folder, revision);
    QCOMPARE(api.publishCurrent(revision, folder, plan)["fileId"],
             QJsonValue("current062"));
    auto previous = fake.body["current062"];
    document.blocks.last().runs.append({" Neuer Text."});
    revision = makeDriveRevision(id, document, "SYNTHETISCH",
                                 {revision["revisionId"]});
    api.putNew("revision062-b", folder, revision);
    fake.omitGuard = true;
    QVERIFY_EXCEPTION_THROWN(api.publishCurrent(revision, folder, plan),
                             DriveFailure);
    QCOMPARE(fake.body["current062"], previous);
    QCOMPARE(fake.currentWrites, 0);
    fake.omitGuard = false;
    for (auto value : {QString("*"), QString("W/\"weak\""), QString("\"\""),
                       QString("unquoted"), QString("\"bad\nvalue\"")}) {
      fake.guardOverride = value;
      QVERIFY_EXCEPTION_THROWN(api.publishCurrent(revision, folder, plan),
                               DriveFailure);
      QCOMPARE(fake.currentWrites, 0);
    }
    fake.guardOverride = QString();
    fake.raceCurrent = true;
    try {
      api.publishCurrent(revision, folder, plan);
      QFAIL("Unprotected write");
    } catch (const DriveFailure &e) {
      QCOMPARE(e.status, 412);
    }
    QCOMPARE(fake.body["current062"], previous);
    QCOMPARE(fake.currentWrites, 0);
    QCOMPARE(api.publishCurrent(revision, folder, plan)["fileId"],
             QJsonValue("current062"));
    QCOMPARE(fake.currentWrites, 1);
    document.blocks.last().runs.append({" Noch ein Text."});
    revision =
        makeDriveRevision(id, document, "NEUER NAME", {revision["revisionId"]});
    api.putNew("revision062-c", folder, revision);
    fake.failCurrent = true;
    QVERIFY_EXCEPTION_THROWN(api.publishCurrent(revision, folder, plan),
                             DriveFailure);
    QCOMPARE(fake.currentWrites, 2);
    fake.omitGuard = true;
    QCOMPARE(api.publishCurrent(revision, folder, plan)["fileId"],
             QJsonValue("current062"));
    QCOMPARE(fake.currentWrites, 2);
    QCOMPARE(fake.uploads, 3);
    QCOMPARE(fake.metadata["current062"]["name"],
             QJsonValue("NEUER NAME.stromscript"));
    auto external = document;
    external.blocks.last().runs.append({" Externe Änderung."});
    fake.body["current062"] = QJsonDocument::fromJson(external.json()).object();
    auto changed =
        makeDriveRevision(id, document, "NEUER NAME", {revision["revisionId"]});
    api.putNew("revision062-d", folder, changed);
    fake.omitGuard = false;
    QVERIFY_EXCEPTION_THROWN(api.publishCurrent(changed, folder, plan),
                             DriveFailure);
    QCOMPARE(fake.currentWrites, 2);
    QCOMPARE(fake.body["current062"],
             QJsonDocument::fromJson(external.json()).object());
    auto branch =
        makeDriveRevision(id, document, "NEUER NAME", {revision["revisionId"]});
    api.putNew("revision062-branch", folder, branch);
    QVERIFY_EXCEPTION_THROWN(api.publishCurrent(changed, folder, plan),
                             DriveFailure);
    QCOMPARE(driveHeads(api.revisions(id), id).size(), 2);
  }
  void currentRecovery062() {
    QTemporaryDir directory;
    const auto previous = QSettings().value("workspaceFile04"),
               automatic = QSettings().value("drive05AutoSync"),
               history = QSettings().value("drive061LastAccount");
    auto restore = qScopeGuard([&] {
      for (auto p :
           QList<QPair<QString, QVariant>>{{"workspaceFile04", previous},
                                           {"drive05AutoSync", automatic},
                                           {"drive061LastAccount", history}}) {
        if (p.second.isValid())
          QSettings().setValue(p.first, p.second);
        else
          QSettings().remove(p.first);
      }
      clearDriveCredentials();
    });
    QSettings().setValue("workspaceFile04",
                         directory.filePath("workspace.json"));
    QSettings().setValue("drive05AutoSync", false);
    clearDriveCredentials();
    auto fake = std::make_shared<DriveFake06>();
    QString documentId, fileId;
    {
      Window window(fake->transport());
      window.show();
      auto drive = window.findChild<DriveController *>();
      window.findChild<DriveAuthorization *>()->codeReady(
          "SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
          "http://127.0.0.1:12345/oauth2/callback");
      QTRY_VERIFY(window.findChild<QDialog *>("drive-storage-dialog"));
      window.findChild<QDialog *>("drive-storage-dialog")
          ->findChild<QPushButton *>("drive-storage-save")
          ->click();
      QTRY_VERIFY(!window.findChild<QDialog *>("drive-storage-dialog"));
      Script doc;
      doc.blocks = {{Dialogue, uid(), {{"Synthetischer Text."}}}};
      window.newDocument(doc);
      QVERIFY(drive->saveCurrent("WIEDERAUFNAHME"));
      documentId = window.edit->extras["documentId"].toString();
      {
        QMutexLocker lock(&fake->mutex);
        for (auto f : fake->metadata)
          if (f["appProperties"].toObject()["ssRole"] == "current")
            fileId = f["id"].toString();
        fake->omitGuard = true;
      }
      window.edit->moveCursor(QTextCursor::End);
      window.edit->insertPlainText(" LOKALE FORTSETZUNG");
      QVERIFY(!drive->saveCurrent("WIEDERAUFNAHME"));
      QVERIFY(drive->status().contains("keinen sicheren Dateistand"));
      QVERIFY(window.saveWorkspace().isEmpty());
      QVERIFY(drive->savedRecords().contains(documentId));
    }
    {
      QMutexLocker lock(&fake->mutex);
      fake->omitGuard = false;
    }
    clearDriveCredentials();
    Window resumed(fake->transport());
    resumed.show();
    resumed.recover();
    QVERIFY(resumed.edit->toPlainText().contains("LOKALE FORTSETZUNG"));
    QCOMPARE(resumed.edit->extras["documentId"].toString(), documentId);
    auto drive = resumed.findChild<DriveController *>();
    resumed.findChild<DriveAuthorization *>()->codeReady(
        "SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
        "http://127.0.0.1:12345/oauth2/callback");
    QTRY_COMPARE(drive->accountStatus(), QString("✓ Drive verbunden"));
    QVERIFY(drive->saveCurrent("WIEDERAUFNAHME"));
    QMutexLocker lock(&fake->mutex);
    int count = 0;
    for (auto f : fake->metadata)
      if (f["appProperties"].toObject()["ssRole"] == "current") {
        count++;
        QCOMPARE(f["id"].toString(), fileId);
      }
    QCOMPARE(count, 1);
    QCOMPARE(fake->uploads, 2);
    QCOMPARE(fake->currentWrites, 1);
  }
  void keyboard061() {
    QFile common(":/shared/fixtures/writing-061.json");
    QVERIFY(common.open(QIODevice::ReadOnly));
    const auto cases = QJsonDocument::fromJson(common.readAll())
                           .object()["suggestions"]
                           .toArray();
    auto strings = [](QJsonValue v) {
      QStringList out;
      for (auto x : v.toArray())
        out << x.toString();
      return out;
    };
    for (auto c : cases) {
      auto o = c.toObject();
      QCOMPARE(roleSuggestions(o["prefix"].toString(), strings(o["recent"]),
                               strings(o["known"])),
               strings(o["expected"]));
    }
    for (int preset : {0, 1}) {
      Editor editor;
      Script doc;
      doc.blocks = {{Scene, uid(), {{"INT. SYNTHETISCHES STUDIO - TAG"}}},
                    {Role, uid(), {{"DARIUS"}}},
                    {Dialogue, uid(), {{"Synthetischer Text."}}},
                    {Role, uid(), {{"IRMGARD"}}},
                    {Dialogue, uid(), {{"Synthetischer Text."}}},
                    {Role, uid(), {{"DARIUS"}}},
                    {Dialogue, uid(), {{"Synthetischer Text."}}},
                    {Role, uid(), {}}};
      editor.restore(doc);
      editor.applyProfile(Profile::preset(preset));
      editor.show();
      editor.setFocus();
      editor.moveCursor(QTextCursor::End);
      editor.suggest();
      QVERIFY(!editor.choices->isHidden());
      QCOMPARE(editor.choices->item(0)->text(), QString("IRMGARD"));
      QTest::keyClick(&editor, Qt::Key_Tab);
      QCOMPARE(Editor::kind(editor.textCursor().block()), Role);
      QCOMPARE(editor.textCursor().block().text(), QString("IRMGARD"));
      QVERIFY(editor.choices->isHidden());
      QTest::keyClick(&editor, Qt::Key_Tab);
      QCOMPARE(Editor::kind(editor.textCursor().block()), Direction);
      QVERIFY(editor.textCursor().block().text().isEmpty());
      QCOMPARE(editor.textCursor().positionInBlock(), 0);
      editor.reflow();
      const auto b = editor.textCursor().block();
      const auto x = b.layout()->position().x() +
                     b.layout()->lineAt(0).cursorToX(0) -
                     editor.horizontalScrollBar()->value();
      QVERIFY(qAbs(editor.cursorRect().left() - x) < 2);
      QTest::keyClick(&editor, Qt::Key_Return);
      QCOMPARE(Editor::kind(editor.textCursor().block()), Dialogue);
      QVERIFY(editor.snapshot().blocks.last().text().isEmpty());
      editor.change(Role);
      QTest::keyClicks(&editor, "Da");
      editor.suggest();
      QCOMPARE(editor.choices->item(0)->text(), QString("DARIUS"));
      QTest::keyClick(&editor, Qt::Key_Return);
      QCOMPARE(Editor::kind(editor.textCursor().block()), Dialogue);
      QCOMPARE(
          editor.snapshot().blocks[editor.snapshot().blocks.size() - 2].text(),
          QString("Da"));
      editor.change(Role);
      editor.suggest();
      QTest::keyClick(&editor, Qt::Key_Escape);
      QVERIFY(editor.choices->isHidden());
      QTest::keyClick(&editor, Qt::Key_Space, Qt::ControlModifier);
      QVERIFY(!editor.choices->isHidden());
      QTest::keyClick(&editor, Qt::Key_Tab, Qt::ShiftModifier);
      QVERIFY(editor.textCursor().block().text().isEmpty());
      editor.change(Role);
      editor.insertPlainText("Da");
      auto c = editor.textCursor();
      c.select(QTextCursor::BlockUnderCursor);
      editor.setTextCursor(c);
      auto before = editor.snapshot().json();
      QTest::keyClick(&editor, Qt::Key_Tab);
      QCOMPARE(editor.snapshot().json(), before);
    }
  }
  void connectionStorage061() {
    QTemporaryDir directory;
    QVERIFY(directory.isValid());
    const auto previous = QSettings().value("workspaceFile04"),
               automatic = QSettings().value("drive05AutoSync"),
               history = QSettings().value("drive061LastAccount");
    auto restore = qScopeGuard([&] {
      for (auto p :
           QList<QPair<QString, QVariant>>{{"workspaceFile04", previous},
                                           {"drive05AutoSync", automatic},
                                           {"drive061LastAccount", history}}) {
        if (p.second.isValid())
          QSettings().setValue(p.first, p.second);
        else
          QSettings().remove(p.first);
      }
      clearDriveCredentials();
    });
    QSettings().setValue("workspaceFile04",
                         directory.filePath("workspace.json"));
    QSettings().setValue("drive05AutoSync", false);
    clearDriveCredentials();
    auto fake = std::make_shared<DriveFake06>();
    Window window(fake->transport());
    window.show();
    auto drive = window.findChild<DriveController *>();
    auto auth = window.findChild<DriveAuthorization *>();
    QVERIFY(drive && auth);
    drive->connectDialog();
    auto d = window.findChild<QDialog *>("drive-connect-dialog");
    QVERIFY(d);
    QVERIFY(d->findChild<QLabel *>("drive-connection-state")
                ->text()
                .contains("Nicht mit Google Drive verbunden"));
    d->close();
    auth->codeReady("SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
                    "http://127.0.0.1:12345/oauth2/callback");
    QTRY_VERIFY(window.findChild<QDialog *>("drive-storage-dialog"));
    auto setup = window.findChild<QDialog *>("drive-storage-dialog");
    setup->findChild<QPushButton *>("drive-storage-save")->click();
    QTRY_VERIFY(!window.findChild<QDialog *>("drive-storage-dialog"));
    Script source;
    source.blocks = {{Role, uid(), {{"DARIUS"}}},
                     {Dialogue, uid(), {{"Synthetischer Text."}}}};
    window.newDocument(source);
    QVERIFY(drive->saveCurrent("SPEICHERREGRESSION"));
    const auto id = window.edit->extras["documentId"].toString();
    const auto old = drive->savedRecords();
    drive->connectDialog();
    d = nullptr;
    for (auto candidate :
         window.findChildren<QDialog *>("drive-connect-dialog"))
      if (candidate->isVisible())
        d = candidate;
    QVERIFY(d);
    QVERIFY(d->findChild<QLabel *>("drive-connection-state")
                ->text()
                .startsWith("✓ Mit Google Drive verbunden"));
    QPushButton *disconnect = nullptr;
    for (auto b : d->findChildren<QPushButton *>())
      if (b->text() == "Verbindung trennen")
        disconnect = b;
    QVERIFY(disconnect);
    disconnect->click();
    QVERIFY(d->findChild<QLabel *>("drive-connection-state")
                ->text()
                .contains("Nicht mit Google Drive verbunden"));
    auto historyLabel = d->findChild<QLabel *>("drive-account-history");
    QTRY_VERIFY(historyLabel->isVisible());
    QCOMPARE(drive->savedRecords(), old);
    QVERIFY(drive->tracks(window.edit));
    window.edit->moveCursor(QTextCursor::End);
    window.edit->insertPlainText(" OFFLINE BLEIBT");
    QVERIFY(window.saveWorkspace().isEmpty());
    d->close();
    auth->codeReady("SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
                    "http://127.0.0.1:12345/oauth2/callback");
    QTRY_COMPARE(drive->accountStatus(), QString("✓ Drive verbunden"));
    QVERIFY(drive->saveCurrent("SPEICHERREGRESSION"));
    QCOMPARE(window.edit->extras["documentId"].toString(), id);
    {
      QMutexLocker lock(&fake->mutex);
      QCOMPARE(fake->uploads, 2);
      fake->rejectAuth = true;
    }
    drive->sync(true);
    QTRY_VERIFY(drive->accountStatus().contains("abgelaufen"));
    QVERIFY(drive->tracks(window.edit));
    QVERIFY(drive->savedRecords().contains(id));
    {
      QMutexLocker lock(&fake->mutex);
      fake->rejectAuth = false;
      fake->accountId = "synthetic-other-account";
    }
    auth->codeReady("SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
                    "http://127.0.0.1:12345/oauth2/callback");
    QTRY_COMPARE(drive->accountStatus(), QString("✓ Drive verbunden"));
    if (auto setup = window.findChild<QDialog *>("drive-storage-dialog"))
      setup->reject();
    drive->sync(true);
    QTRY_VERIFY(drive->status().contains("anderen Google-Konto"));
    {
      QMutexLocker lock(&fake->mutex);
      QCOMPARE(fake->uploads, 2);
    }
    QCOMPARE(window.edit->extras["documentId"].toString(), id);
  }
  void saveFlow06() {
    QTemporaryDir dir;
    QVERIFY(dir.isValid());
    const auto oldWorkspace = QSettings().value("workspaceFile04"),
               oldAuto = QSettings().value("drive05AutoSync"),
               oldTarget = QSettings().value("saveTarget06"),
               oldStorage =
                   QSettings().value("drive05Storage/synthetic-account");
    auto restore = qScopeGuard([&] {
      for (const auto &pair : QList<QPair<QString, QVariant>>{
               {"workspaceFile04", oldWorkspace},
               {"drive05AutoSync", oldAuto},
               {"saveTarget06", oldTarget},
               {"drive05Storage/synthetic-account", oldStorage}}) {
        if (pair.second.isValid())
          QSettings().setValue(pair.first, pair.second);
        else
          QSettings().remove(pair.first);
      }
      clearDriveCredentials();
    });
    QSettings().setValue("workspaceFile04", dir.filePath("workspace.json"));
    QSettings().setValue("drive05AutoSync", false);
    QSettings().remove("saveTarget06");
    QSettings().remove("drive05Storage/synthetic-account");
    clearDriveCredentials();
    auto fake = std::make_shared<DriveFake06>();
    Window window([fake](QByteArray m, QUrl u, QByteArray b,
                         QMap<QByteArray, QByteArray> h) {
      return fake->request(m, u, b, h);
    });
    window.show();
    QTest::qWait(400);
    QVERIFY(!window.edit->document()->isModified());
    const auto source = dir.filePath("SYNTHETISCHES HOERSPIEL.fountain");
    QFile input(source);
    QVERIFY(input.open(QIODevice::WriteOnly));
    input.write(".INT. SYNTHETISCHER TES RAUM - NACHT\n\n@MARA\n\nNur "
                "synthetischer Text.\n");
    input.close();
    QAction *save = nullptr;
    for (auto a : window.findChildren<QAction *>())
      if (a->text() == "Speichern")
        save = a;
    QVERIFY(save);
    window.load(source);
    QVERIFY(window.windowTitle().contains("SYNTHETISCHES HOERSPIEL"));
    QVERIFY(window.edit->toPlainText().contains("Nur synthetischer Text."));
    auto controller = window.findChild<DriveController *>();
    auto auth = window.findChild<DriveAuthorization *>();
    QVERIFY(controller && auth);
    auth->codeReady("SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
                    "http://127.0.0.1:12345/oauth2/callback");
    QTRY_VERIFY(window.findChild<QDialog *>("drive-storage-dialog"));
    auto setup = window.findChild<QDialog *>("drive-storage-dialog");
    setup->findChild<QPushButton *>("drive-storage-save")->click();
    QTRY_VERIFY(!window.findChild<QDialog *>("drive-storage-dialog"));
    bool defaults = false;
    QTimer::singleShot(60, &window, [&] {
      auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      if (d) {
        auto target = d->findChild<QComboBox *>("save-target");
        auto name = d->findChild<QLineEdit *>("project-name");
        defaults = target && target->currentData() == "drive" && name &&
                   name->text() == "SYNTHETISCHES HOERSPIEL";
        d->accept();
      }
    });
    save->trigger();
    QVERIFY(defaults);
    QTRY_VERIFY(controller->status().contains("Auf Drive gespeichert"));
    QVERIFY(controller->tracks(window.edit));
    QVERIFY(!window.edit->document()->isModified());
    const auto id = window.edit->extras["documentId"].toString();
    QString current;
    {
      QMutexLocker lock(&fake->mutex);
      for (auto it = fake->metadata.begin(); it != fake->metadata.end(); ++it)
        if (it.value()["appProperties"].toObject()["ssRole"] == "current")
          current = it.key();
      QVERIFY(!current.isEmpty());
      QCOMPARE(fake->metadata[current]["name"],
               QJsonValue("SYNTHETISCHES HOERSPIEL.stromscript"));
    }
    const auto duplicate = dir.filePath("KOPIE.stromscript");
    QVERIFY(window.copyTo(duplicate).isEmpty());
    QVERIFY(QFile::exists(duplicate));
    QVERIFY(controller->tracks(window.edit));
    QCOMPARE(window.edit->extras["documentId"].toString(), id);
    window.edit->moveCursor(QTextCursor::End);
    window.edit->insertPlainText(" BLEIBT ERHALTEN");
    QVERIFY(!controller->status().contains("Auf Drive gespeichert"));
    window.saveWorkspace();
    const auto count = window.tabs->count();
    QTimer::singleShot(60, &window, [&] {
      auto d = qobject_cast<QMessageBox *>(QApplication::activeModalWidget());
      if (d)
        d->button(QMessageBox::Cancel)->click();
    });
    window.tabs->tabCloseRequested(window.tabs->currentIndex());
    QCOMPARE(window.tabs->count(), count);
    {
      QMutexLocker lock(&fake->mutex);
      fake->denyWrite = true;
    }
    QTimer::singleShot(60, &window, [&] {
      auto d = qobject_cast<QMessageBox *>(QApplication::activeModalWidget());
      if (d)
        d->button(QMessageBox::Save)->click();
    });
    window.tabs->tabCloseRequested(window.tabs->currentIndex());
    QCOMPARE(window.tabs->count(), count);
    QVERIFY(window.edit->toPlainText().contains("BLEIBT ERHALTEN"));
    QVERIFY(!controller->status().contains("Auf Drive gespeichert"));
    {
      QMutexLocker lock(&fake->mutex);
      fake->denyWrite = false;
    }
    QTimer::singleShot(60, &window, [&] {
      auto d = qobject_cast<QMessageBox *>(QApplication::activeModalWidget());
      if (d)
        d->button(QMessageBox::Save)->click();
    });
    window.tabs->tabCloseRequested(window.tabs->currentIndex());
    QCOMPARE(window.tabs->count(), count - 1);
    {
      QMutexLocker lock(&fake->mutex);
      QVERIFY(QJsonDocument(fake->body[current])
                  .toJson()
                  .contains("BLEIBT ERHALTEN"));
      QCOMPARE(fake->uploads, 2);
    }
  }
  void readableDriveLayout06() {
    DriveFake06 fake;
    GoogleDriveClient api(fake.credentials(), fake.transport());
    const QString id = "60000000-0000-4000-8000-000000000001";
    fake.folder("old-root", "workspace", "root", "STROMSCRIPT");
    fake.folder("old-projects", "projects", "old-root", "Projekte");
    fake.folder("old-project", "project", "old-projects", id);
    fake.folder("old-versions", "revisions", "old-project", "Versionen");
    Script source;
    source.blocks = {
        Paragraph{Scene, uid(), {{"INT. SYNTHETISCHER TES RAUM – NACHT"}}},
        Paragraph{Role, uid(), {{"MARA"}}},
        Paragraph{Dialogue, uid(), {{"Synthetischer Text."}}}};
    source.roles[key("MARA")] = uid();
    const auto a = makeDriveRevision(id, source, "ALTES HÖRSPIEL"),
               b = makeDriveRevision(id, source, "ALTES HÖRSPIEL",
                                     {a["revisionId"]});
    api.putNew("old-a", "old-versions", a);
    api.putNew("old-b", "old-versions", b);
    auto old = fake.metadata["old-a"];
    old["name"] =
        "ALTES HÖRSPIEL – " + a["revisionId"].toString() + ".stromscript";
    fake.metadata["old-a"] = old;
    const QJsonArray plan{"new-projects", "new-history", "current-file"};
    fake.failMove = true;
    QVERIFY_EXCEPTION_THROWN(api.publishCurrent(b, "old-versions", plan),
                             DriveFailure);
    auto layout = api.publishCurrent(b, "old-versions", plan);
    QCOMPARE(layout["fileId"], QJsonValue("current-file"));
    QCOMPARE(fake.body["old-a"], a);
    QCOMPARE(fake.body["old-b"], b);
    QCOMPARE(fake.body["current-file"], b["document"].toObject());
    Script downloaded;
    QVERIFY(downloaded.parse(QJsonDocument(fake.body["current-file"]).toJson())
                .isEmpty());
    QCOMPARE(fake.metadata["current-file"]["name"],
             QJsonValue("ALTES HÖRSPIEL.stromscript"));
    QCOMPARE(fake.metadata["current-file"]["parents"].toArray(),
             QJsonArray{"old-projects"});
    QVERIFY(!fake.metadata["old-project"]["parents"].toArray().contains(
        "old-projects"));
    QVERIFY(!fake.metadata["old-a"]["name"].toString().contains(
        a["revisionId"].toString()));
    source.blocks.last().runs.append({" Neuer Stand."});
    const auto c =
        makeDriveRevision(id, source, "NEUER NAME", {b["revisionId"]});
    api.putNew("revision-c", layout["folderId"].toString(), c);
    QCOMPARE(
        api.publishCurrent(c, layout["folderId"].toString(), plan)["fileId"],
        QJsonValue("current-file"));
    QCOMPARE(fake.metadata["current-file"]["name"],
             QJsonValue("NEUER NAME.stromscript"));
    const QJsonObject foreign{{"id", "foreign-file"},
                              {"name", "BELEGT.stromscript"},
                              {"mimeType", "application/json"},
                              {"parents", QJsonArray{"old-projects"}}};
    fake.metadata["foreign-file"] = foreign;
    fake.body["foreign-file"] = {{"unrelated", true}};
    const auto d = makeDriveRevision(id, source, "BELEGT", {c["revisionId"]});
    api.putNew("revision-d", layout["folderId"].toString(), d);
    QVERIFY_EXCEPTION_THROWN(
        api.publishCurrent(d, layout["folderId"].toString(), plan),
        DriveFailure);
    QCOMPARE(fake.metadata["foreign-file"], foreign);
    QCOMPARE(fake.body["current-file"], c["document"].toObject());
    QCOMPARE(driveHeads(api.revisions(id), id).size(), 1);
  }
  void pageRules06() {
    QFile common(":/shared/fixtures/workflow-06.json");
    QVERIFY(common.open(QIODevice::ReadOnly));
    Script shared;
    QVERIFY(shared.parse(common.readAll()).isEmpty());
    QVERIFY(shared.blocks[4].extras["pageBreakBefore"].toBool());
    QVERIFY(!shared.extras["project"]
                 .toObject()["layout"]
                 .toObject()["sceneStartNewPage"]
                 .toBool());
    for (int n = 0; n < 2; ++n) {
      auto output = outputDocument(shared, Profile::preset(n));
      QCOMPARE(output->pageCount(), 2);
    }
    Script roundTrip;
    QVERIFY(roundTrip.parse(shared.json()).isEmpty());
    QCOMPARE(roundTrip.extras["project"], shared.extras["project"]);

    for (int profile = 0; profile < 2; ++profile) {
      Script shortScript;
      shortScript.blocks = {
          Paragraph{Scene, uid(), {{"INT. SYNTHETISCHER TES RAUM – TAG"}}},
          Paragraph{Role, uid(), {{"MARA"}}},
          Paragraph{Dialogue, uid(), {{"Synthetischer Text."}}},
          Paragraph{Scene, uid(), {{"EXT. SYNTHETISCHER HOF – TAG"}}},
          Paragraph{Role, uid(), {{"MARA"}}},
          Paragraph{Dialogue, uid(), {{"Zweite synthetische Szene."}}}};
      shortScript.roles[key("MARA")] = uid();
      const auto p = Profile::preset(profile);
      auto regular = outputDocument(shortScript, p);
      QCOMPARE(regular->pageCount(), 1);
      shortScript.blocks[3].extras["pageBreakBefore"] = true;
      auto single = outputDocument(shortScript, p);
      QCOMPARE(single->pageCount(), 2);
      shortScript.blocks[3].extras.remove("pageBreakBefore");
      shortScript.extras["project"] =
          QJsonObject{{"layout", QJsonObject{{"sceneStartNewPage", true}}}};
      auto all = outputDocument(shortScript, p);
      QCOMPARE(all->pageCount(), 2);
      Script longScript;
      longScript.roles[key("MARA")] = uid();
      longScript.blocks = {
          Paragraph{Scene, uid(), {{"INT. SYNTHETISCHER TES RAUM – NACHT"}}}};
      for (int n = 0; n < 70; ++n) {
        longScript.blocks.append(Paragraph{Role, uid(), {{"MARA"}}});
        longScript.blocks.append(
            Paragraph{Direction,
                      uid(),
                      {{QString("(ruhig und deutlich") +
                        QChar(QChar::LineSeparator) + "ohne reale Inhalte)"}}});
        if (n % 2 == 0) {
          longScript.blocks.append(
              Paragraph{Dialogue, uid(), {{"Erste Zeile."}}});
          longScript.blocks.append(
              Paragraph{Dialogue, uid(), {{"Zweite Zeile."}}});
        } else {
          longScript.blocks.append(
              Paragraph{Dialogue,
                        uid(),
                        {{QString("Nur synthetischer Text. ").repeated(9)}}});
        }
      }
      longScript.blocks.append(
          Paragraph{Direction, uid(), {{"(synthetischer Schluss)"}}});
      auto output = outputDocument(longScript, p);
      QVERIFY(output->pageCount() > 5);
      const auto height = output->pageSize().height();
      auto page = [&](QTextBlock block, int line) {
        return int((block.layout()->position().y() +
                    block.layout()->lineAt(line).y()) /
                   height);
      };
      for (auto block = output->begin(); block.isValid();
           block = block.next()) {
        if (Editor::kind(block) == Role) {
          const auto direction = block.next(), dialogue = direction.next();
          if (dialogue.layout()->lineCount() >= 2)
            QCOMPARE(page(block, 0), page(dialogue, 1));
          else {
            QCOMPARE(Editor::kind(dialogue.next()), Dialogue);
            QCOMPARE(page(block, 0), page(dialogue.next(), 0));
          }
          QCOMPARE(page(direction, 0),
                   page(direction, direction.layout()->lineCount() - 1));
        }
      }
      longScript.blocks.append(Paragraph{
          Direction,
          uid(),
          {{QString("Synthetische lange Spielanweisung ").repeated(300)}}});
      auto oversized = outputDocument(longScript, p);
      QVERIFY(oversized->pageCount() > output->pageCount());
      auto last = oversized->lastBlock();
      QVERIFY(!last.blockFormat().nonBreakableLines());
      QVERIFY(last.layout()->lineCount() > 100);
      Editor editor;
      editor.restore(longScript);
      editor.applyProfile(p);
      auto before = editor.snapshot().json();
      editor.reflow();
      QCOMPARE(editor.snapshot().json(), before);
    }
  }
  void writingWorkspace05() {
    Script script;
    for (int i = 0; i < 100; ++i) {
      script.blocks.append(Paragraph{Role, uid(), {{"SYNTHETISCHE ROLLE"}}});
      script.blocks.append(Paragraph{
          Dialogue,
          uid(),
          {{QString("Dies ist ausschließlich synthetischer Prüftext. ")
                .repeated(15)}}});
    }
    Editor *editor = new Editor;
    editor->restore(script);
    ZoomView view(editor);
    view.resize(1000, 700);
    view.show();
    view.scaleTo(100);
    editor->reflow();
    view.fitEditor();
    QTest::qWait(160);
    QTRY_VERIFY(view.verticalScrollBar()->maximum() > 0);
    QCOMPARE(editor->verticalScrollBarPolicy(), Qt::ScrollBarAlwaysOff);
    QVERIFY(editor->height() <=
            int(view.viewport()->height() * 100. / view.percent) + 1);
    auto print = outputDocument(editor->snapshot(), editor->profile);
    auto d = editor->document();
    QCOMPARE(d->pageCount(), print->pageCount());
    QVERIFY(d->pageCount() > 10);
    QCOMPARE(editor->verticalScrollBarPolicy(), Qt::ScrollBarAlwaysOff);
    QVERIFY(view.verticalScrollBar()->maximum() > 0);
    QCOMPARE(d->pageSize().height(), 297 * unitsPerMm + 22.);
    for (auto b = d->begin(); b.isValid(); b = b.next()) {
      auto output = print->findBlockByNumber(b.blockNumber());
      auto y = b.layout()->position().y() + b.layout()->lineAt(0).y();
      auto py =
          output.layout()->position().y() + output.layout()->lineAt(0).y();
      QCOMPARE(int(y / d->pageSize().height()),
               int(py / print->pageSize().height()));
      QVERIFY2(
          qAbs(std::fmod(y, d->pageSize().height()) -
               std::fmod(py, print->pageSize().height())) < 1.,
          "View gap must preserve print line positions within every A4 page");
    }
    editor->moveCursor(QTextCursor::Start);
    editor->align("center");
    QCOMPARE(editor->snapshot().blocks[0].extras["alignment"].toString(),
             QString("center"));
    auto centered = outputDocument(editor->snapshot(), editor->profile);
    QCOMPARE(centered->begin().blockFormat().alignment(), Qt::AlignHCenter);
    editor->undo();
    QVERIFY(!editor->snapshot().blocks[0].extras.contains("alignment"));
    editor->redo();
    editor->moveCursor(QTextCursor::Start);
    editor->align("default");
    QVERIFY(!editor->snapshot().blocks[0].extras.contains("alignment"));
    editor->moveCursor(QTextCursor::End);
    view.activateWindow();
    editor->setFocus();
    QTRY_VERIFY(editor->hasFocus());
    editor->insertPlainText(
        QString(" Neuer synthetischer Prüftext.").repeated(200));
    editor->reflow();
    QTRY_VERIFY(view.verticalScrollBar()->value() ==
                editor->verticalScrollBar()->value());
    QTRY_VERIFY(view.viewport()->rect().contains(
        view.mapFromScene(editor->graphicsProxyWidget()->mapToScene(
            editor->cursorRect().center() + editor->viewport()->pos()))));
    const auto atEnd = editor->textCursor().position();
    const auto yBefore = editor->cursorRect().center().y() +
                         editor->verticalScrollBar()->value();
    QTest::keyClick(editor, Qt::Key_PageUp);
    QVERIFY(editor->textCursor().position() < atEnd);
    const auto yAfter = editor->cursorRect().center().y() +
                        editor->verticalScrollBar()->value();
    QVERIFY(qAbs(yBefore - yAfter) < editor->viewport()->height() * 2);
    QFile coverFile(":/shared/fixtures/cover-043.json");
    QVERIFY(coverFile.open(QIODevice::ReadOnly));
    Script covered;
    QVERIFY(covered.parse(coverFile.readAll()).isEmpty());
    editor->restore(covered);
    view.refreshCover();
    view.fitEditor();
    QVERIFY(view.documentOffset() > 1000);
    view.verticalScrollBar()->triggerAction(QAbstractSlider::SliderToMinimum);
    view.verticalScrollBar()->setValue(qRound(view.documentOffset()));
    QCOMPARE(editor->verticalScrollBar()->value(), 0);
    QTRY_VERIFY(
        qAbs(view.mapFromScene(QPointF(0, view.documentOffset())).y()) <= 2);
    editor->verticalScrollBar()->setValue(100);
    QCOMPARE(view.verticalScrollBar()->value(),
             qRound(view.documentOffset()) + 100);
  }
  void takePages05() {
    Script script;
    for (int i = 0; i < 100; ++i) {
      script.blocks.append(Paragraph{Role, uid(), {{"SYNTHETISCHE ROLLE"}}});
      script.blocks.append(
          Paragraph{Dialogue,
                    uid(),
                    {{QString("Synthetischer Dialog über mehrere Zeilen. ")
                          .repeated(i % 9 == 0 ? 100 : 10)}}});
    }
    auto ink = [](const QImage &image, QRect area) {
      int n = 0;
      area = area.intersected(image.rect());
      for (int y = area.top(); y <= area.bottom(); ++y)
        for (int x = area.left(); x <= area.right(); ++x)
          if (qGray(image.pixel(x, y)) < 100)
            ++n;
      return n;
    };
    for (int preset : {0, 1})
      for (auto mode : {QString("both"), QString("left")}) {
        auto profile = Profile::preset(preset);
        profile.takePosition = mode;
        auto d = outputDocument(script, profile);
        Analysis a(script);
        QMap<int, QTextBlock> first;
        for (auto b = d->begin(); b.isValid(); b = b.next())
          if (Editor::kind(b) == Role) {
            const auto y =
                b.layout()->position().y() + b.layout()->lineAt(0).y();
            const int page = int(y / d->pageSize().height());
            if (!first.contains(page))
              first[page] = b;
          }
        QVERIFY(first.size() > 10);
        QCOMPARE(a.takes.size(), 100);
        for (auto it = first.begin(); it != first.end(); ++it) {
          QImage image(qCeil(210 * unitsPerMm), qCeil(297 * unitsPerMm),
                       QImage::Format_RGB32);
          image.fill(Qt::white);
          QPainter painter(&image);
          painter.translate(0, -it.key() * d->pageSize().height());
          decorate(painter, d.get(), script, profile, a, it.key());
          painter.end();
          const int y = qFloor(it.value().layout()->position().y() +
                               it.value().layout()->lineAt(0).y() -
                               it.key() * d->pageSize().height());
          const int left = qFloor((profile.left - 12) * unitsPerMm),
                    right = qFloor((210 - profile.right + 3) * unitsPerMm);
          QVERIFY2(ink(image, {left, y, 40, 22}) > 4,
                   "Left take number missing on first new take of a page");
          if (mode == "both")
            QVERIFY2(ink(image, {right, y, 40, 22}) > 4,
                     "Right take number missing");
          else
            QCOMPARE(ink(image, {right, y, 40, 22}), 0);
        }
      }
    Window window;
    auto bar = window.findChild<QToolBar *>();
    QVERIFY(bar);
    QFile common(":/shared/toolbar.json");
    QVERIFY(common.open(QIODevice::ReadOnly));
    QStringList expected, actual;
    for (auto group :
         QJsonDocument::fromJson(common.readAll()).object()["groups"].toArray())
      for (auto id : group.toArray())
        expected << id.toString();
    for (auto action : bar->actions())
      if (!action->objectName().isEmpty())
        actual << action->objectName();
    QCOMPARE(actual, expected);
  }
  void explicitDriveBinding05() {
    QTemporaryDir directory;
    QVERIFY(directory.isValid());
    const auto previous = QSettings().value("workspaceFile04");
    const auto restore = qScopeGuard([&] {
      if (previous.isValid())
        QSettings().setValue("workspaceFile04", previous);
      else
        QSettings().remove("workspaceFile04");
    });
    QSettings().setValue("workspaceFile04",
                         directory.filePath("workspace.json"));
    {
      Window window;
      auto controller = window.findChild<DriveController *>();
      QVERIFY(controller);
      Script source;
      source.blocks.append(
          Paragraph{Scene, uid(), {{"SYNTHETISCHES ORIGINAL"}}});
      const auto id = uid();
      source.extras["documentId"] = id;
      auto project = source.extras["project"].toObject();
      project["layout"] =
          layoutForProfile(Profile::preset(0), project["layout"].toObject());
      source.extras["project"] = project;
      const auto document = QJsonDocument::fromJson(source.json()).object();
      controller->restoreRecords(QJsonObject{
          {id,
           QJsonObject{{"schema", 1},
                       {"documentId", id},
                       {"name", "Gemeinsames Original"},
                       {"document", document},
                       {"binding", QJsonObject{{"documentId", id},
                                               {"accountId", "synthetic"}}}}}});
      window.newDocument(source);
      QVERIFY(!controller->tracks(window.edit));
      window.edit->insertPlainText("LOKALE KOPIE ");
      QVERIFY(window.saveWorkspace().isEmpty());
      QCOMPARE(controller->savedRecords()[id].toObject()["document"].toObject(),
               document);
      controller->restoreBinding(window.edit, id);
      QVERIFY(controller->tracks(window.edit));
      QVERIFY(window.saveWorkspace().isEmpty());
      const auto bound =
          controller->savedRecords()[id].toObject()["document"].toObject();
      QVERIFY(bound != document);
      window.newDocument(source);
      QVERIFY(!controller->tracks(window.edit));
      window.edit->insertPlainText("ZWEITE LOKALE KOPIE ");
      QVERIFY(window.saveWorkspace().isEmpty());
      QCOMPARE(controller->savedRecords()[id].toObject()["document"].toObject(),
               bound);
    }
  }
  void driveProtocol05() {
    QFile common(":/shared/fixtures/sync-v1.json");
    QVERIFY(common.open(QIODevice::ReadOnly));
    const auto fixture = QJsonDocument::fromJson(common.readAll()).object();
    for (auto c : fixture["cases"].toArray()) {
      const auto item = c.toObject();
      if (item["error"].toBool()) {
        QVERIFY_EXCEPTION_THROWN(driveHeads(item["revisions"].toArray(),
                                            fixture["documentId"].toString()),
                                 std::runtime_error);
      } else {
        const auto tips = driveHeads(item["revisions"].toArray(),
                                     fixture["documentId"].toString());
        QJsonArray ids;
        for (auto tip : tips)
          ids.append(tip.toObject()["revisionId"]);
        QCOMPARE(ids, item["heads"].toArray());
        QCOMPARE(driveDecision(item["base"].toString(), item["dirty"].toBool(),
                               tips),
                 item["decision"].toString());
      }
    }
    QFile file(":/shared/fixtures/cover-043.json");
    QVERIFY(file.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(file.readAll()).isEmpty());
    auto revision = makeDriveRevision(fixture["documentId"].toString(), source,
                                      "SYNTHETISCHES PROJEKT");
    auto metadata = driveMetadata(revision);
    metadata["id"] = "synthetic-file";
    auto info = driveFileInfo(metadata);
    auto decoded = decodeDriveRevision(
        QJsonDocument(revision).toJson(QJsonDocument::Compact), info);
    QCOMPARE(decoded["document"].toObject()["project"],
             source.extras["project"]);
    QCOMPARE(decoded["document"].toObject()["blocks"],
             QJsonDocument::fromJson(source.json()).object()["blocks"]);
    auto invalid = revision;
    invalid["parents"] = QJsonArray{revision["revisionId"]};
    QVERIFY_EXCEPTION_THROWN(
        decodeDriveRevision(QJsonDocument(invalid).toJson()),
        std::runtime_error);
  }
  void driveOAuth05() {
    DriveAuthorization auth;
    QSignalSpy ready(&auth, &DriveAuthorization::codeReady);
    const auto url = auth.begin();
    QUrlQuery options(url);
    QCOMPARE(url.host(), QString("accounts.google.com"));
    QCOMPARE(options.queryItemValue("scope"),
             QString("https://www.googleapis.com/auth/drive.file"));
    QCOMPARE(options.queryItemValue("code_challenge_method"), QString("S256"));
    const QUrl redirect(options.queryItemValue("redirect_uri"));
    QCOMPARE(redirect.host(), QString("127.0.0.1"));
    QVERIFY(redirect.port() > 0);
    auto send = [&](QString state) {
      QTcpSocket socket;
      socket.connectToHost(QHostAddress::LocalHost, redirect.port());
      QTRY_VERIFY(socket.state() == QTcpSocket::ConnectedState);
      QUrlQuery query{{"state", state}, {"code", "SYNTHETIC+AUTH/CODE"}};
      const auto path =
          redirect.path() + "?" + query.toString(QUrl::FullyEncoded);
      socket.write("GET " + path.toUtf8() + " HTTP/1.1\r\nHost: 127.0.0.1:" +
                   QByteArray::number(redirect.port()) +
                   "\r\nConnection: close\r\n\r\n");
      QTRY_VERIFY(socket.bytesAvailable() > 0);
      return;
    };
    send("SYNTHETIC-WRONG-STATE");
    QCOMPARE(ready.count(), 0);
    send(options.queryItemValue("state"));
    QTRY_COMPARE(ready.count(), 1);
    QCOMPARE(ready.first()[0].toString(), QString("SYNTHETIC+AUTH/CODE"));
    const auto verifier = ready.first()[1].toString();
    QCOMPARE(
        QString::fromLatin1(QCryptographicHash::hash(verifier.toLatin1(),
                                                     QCryptographicHash::Sha256)
                                .toBase64(QByteArray::Base64UrlEncoding |
                                          QByteArray::OmitTrailingEquals)),
        options.queryItemValue("code_challenge"));
    QJsonObject synthetic{{"accessToken", "SYNTHETIC-ACCESS"},
                          {"refreshToken", "SYNTHETIC-REFRESH"}};
#ifdef Q_OS_WIN
    QVERIFY(saveDriveCredentials(synthetic).isEmpty());
    QCOMPARE(loadDriveCredentials(), synthetic);
    QFile encrypted(
        QStandardPaths::writableLocation(QStandardPaths::AppLocalDataLocation) +
        "/drive05.credentials");
    QVERIFY(encrypted.open(QIODevice::ReadOnly));
    QVERIFY(!encrypted.readAll().contains("SYNTHETIC-ACCESS"));
    encrypted.close();
    clearDriveCredentials();
    QVERIFY(loadDriveCredentials().isEmpty());
#else
    QVERIFY(!driveCredentialStoreAvailable());
#endif
  }
  void driveHttp05() {
    int requests = 0;
    bool correct = true;
    GoogleDriveClient client({}, [&](QByteArray method, QUrl url,
                                     QByteArray body,
                                     QMap<QByteArray, QByteArray> headers) {
      requests++;
      if (url.host() == "oauth2.googleapis.com") {
        correct = correct && method == QByteArray("POST");
        const QUrlQuery form(QString::fromUtf8(body));
        correct = correct && form.queryItemValue("code", QUrl::FullyDecoded) ==
                                 QString("SYNTHETIC+AUTH/CODE");
        return DriveHttpResult{
            200,
            R"({"access_token":"SYNTHETIC-ACCESS","expires_in":3600,"refresh_token":"SYNTHETIC-REFRESH"})",
            {}};
      }
      correct = correct && headers.value("Authorization") ==
                               QByteArray("Bearer SYNTHETIC-ACCESS");
      return DriveHttpResult{
          200,
          R"({"user":{"permissionId":"synthetic-account","displayName":"Synthetisches Testkonto"}})",
          {}};
    });
    client.exchange("SYNTHETIC+AUTH/CODE", "SYNTHETIC-VERIFIER",
                    "http://127.0.0.1:12345/oauth2/callback");
    QCOMPARE(client.account()["permissionId"].toString(),
             QString("synthetic-account"));
    QCOMPARE(requests, 2);
    QVERIFY(correct);
  }
  void reportPages05() {
    QFile file(":/shared/fixtures/studio-042.json");
    QVERIFY(file.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(file.readAll()).isEmpty());
    Editor editor;
    editor.applyProfile(Profile::preset(0));
    editor.restore(source);
    bool checked = false;
    QTimer::singleShot(0, &editor, [&] {
      auto dialog = qobject_cast<QDialog *>(QApplication::activeModalWidget());
      QVERIFY(dialog);
      auto close = qScopeGuard([&] { dialog->reject(); });
      auto table = dialog->findChild<QTableWidget *>();
      QVERIFY(table);
      QCOMPARE(table->rowCount(), 25);
      QCOMPARE(table->item(0, 2)->text(), QString("1"));
      QCOMPARE(table->item(0, 3)->text(), QString("4"));
      QCOMPARE(table->item(1, 2)->text(), QString("5"));
      QCOMPARE(table->item(1, 3)->text(), QString("4"));
      QVERIFY(table->columnWidth(4) <= 400 * uiScale() / 100);
      QCOMPARE(table->item(0, 4)->toolTip(), table->item(0, 4)->text());
      checked = true;
    });
    reportDialog(&editor, nullptr);
    QVERIFY(checked);
  }
  void projectLayout05() {
    auto native = Profile::preset(0).json();
    native["futureNative"] = 42;
    QJsonObject layout{{"profile", "compact"},
                       {"nativeProfile", native},
                       {"cast", false},
                       {"takePosition", "left"},
                       {"futureLayout", "preserve"}};
    const auto p = profileForProject(layout);
    QVERIFY(p.compact);
    QVERIFY(!p.cast);
    QCOMPARE(p.takePosition, QString("left"));
    const auto saved = layoutForProfile(p, layout);
    QCOMPARE(saved["futureLayout"], QJsonValue("preserve"));
    QCOMPARE(saved["nativeProfile"].toObject()["futureNative"], QJsonValue(42));
    QCOMPARE(saved["profile"], QJsonValue("compact"));
  }
  void driveStorage05() {
    QMap<QString, QJsonObject> files;
    const QJsonObject foreign{
        {"id", "foreign-folder"},
        {"name", "EIGENER TESTORDNER"},
        {"mimeType", "application/vnd.google-apps.folder"},
        {"parents", QJsonArray{"root"}},
        {"capabilities", QJsonObject{{"canAddChildren", true}}}};
    files["foreign-folder"] = foreign;
    int creates = 0;
    bool loseReply = false;
    GoogleDriveClient api(
        {{"accessToken", "SYNTHETIC"},
         {"expiresAt", double(QDateTime::currentMSecsSinceEpoch() + 3600000)}},
        [&](QByteArray method, QUrl url, QByteArray bytes,
            QMap<QByteArray, QByteArray>) {
          auto response = [](QJsonObject value, int status = 200) {
            return DriveHttpResult{
                status,
                QJsonDocument(value).toJson(QJsonDocument::Compact),
                {}};
          };
          const QUrlQuery args(url);
          const auto path = url.path();
          if (method == "GET" && path == "/drive/v3/files") {
            const auto query = args.queryItemValue("q");
            QJsonArray result;
            const auto
                mime = QRegularExpression("mimeType='([^']+)'").match(query),
                parent =
                    QRegularExpression("'([^']+)' in parents").match(query);
            for (auto f : files) {
              bool match =
                  !mime.hasMatch() || f["mimeType"] == mime.captured(1);
              if (parent.hasMatch())
                match = match && (f.contains("parents") ? f["parents"].toArray()
                                                        : QJsonArray{"root"})
                                     .contains(parent.captured(1));
              auto props =
                  QRegularExpression("key='([^']+)' and value='([^']+)'")
                      .globalMatch(query);
              while (props.hasNext()) {
                auto m = props.next();
                match = match && f["appProperties"].toObject()[m.captured(1)] ==
                                     m.captured(2);
              }
              if (match)
                result.append(f);
            }
            return response({{"files", result}});
          }
          if (method == "GET")
            return files.contains(path.section('/', -1))
                       ? response(files[path.section('/', -1)])
                       : response({}, 404);
          if (method == "POST" && path == "/drive/v3/files") {
            auto value = QJsonDocument::fromJson(bytes).object();
            if (files.contains(value["id"].toString()))
              return response({}, 409);
            creates++;
            value["createdTime"] =
                QDateTime(QDate(2026, 1, 1), QTime(0, 0), QTimeZone::UTC)
                    .addSecs(creates)
                    .toString(Qt::ISODate);
            if (value["mimeType"] == "application/vnd.google-apps.folder")
              value["capabilities"] = QJsonObject{{"canAddChildren", true}};
            files[value["id"].toString()] = value;
            if (loseReply) {
              loseReply = false;
              throw DriveFailure("network", "Synthetisch verlorene Antwort");
            }
            return response(value);
          }
          throw DriveFailure("invalid", "Keine fremden Dateien verändern");
        });
    QVERIFY(api.storage().isEmpty());
    QJsonObject autoPlan{{"mode", "auto"},
                         {"parent", ""},
                         {"ids", QJsonArray{"root-a", "marker-a"}}};
    loseReply = true;
    QVERIFY_EXCEPTION_THROWN(api.configureStorage(autoPlan), DriveFailure);
    QCOMPARE(api.configureStorage(autoPlan)["id"], QJsonValue("root-a"));
    QCOMPARE(creates, 2);
    QCOMPARE(api.storage()["id"], QJsonValue("root-a"));
    QCOMPARE(
        api.projectFolder("root-a", "50000000-0000-4000-8000-000000000001",
                          QJsonArray{"projects-a", "project-a", "versions-a"}),
        QString("project-a"));
    QCOMPARE(api.projectFolder("root-a", "50000000-0000-4000-8000-000000000001",
                               QJsonArray{"unused-1", "unused-2", "unused-3"}),
             QString("project-a"));
    QCOMPARE(creates, 4);
    QJsonObject existing{{"mode", "existing"},
                         {"parent", "foreign-folder"},
                         {"ids", QJsonArray{"unused-root", "marker-b"}}};
    QCOMPARE(api.configureStorage(existing)["id"],
             QJsonValue("foreign-folder"));
    QCOMPARE(api.storage()["id"], QJsonValue("foreign-folder"));
    QCOMPARE(files["foreign-folder"], foreign);
    // Existing histories retain their parent even after changing the default
    // location.
    files["old-revision"] = {
        {"id", "old-revision"},
        {"mimeType", driveContract()["mimeType"]},
        {"parents", QJsonArray{"project-a"}},
        {"appProperties",
         QJsonObject{{"ssApp", "stromscript"},
                     {"ssDocument", "50000000-0000-4000-8000-000000000001"},
                     {"ssRevision", "50000000-0000-4000-8000-000000000002"}}}};
    QCOMPARE(api.revisionFolder("50000000-0000-4000-8000-000000000001",
                                "50000000-0000-4000-8000-000000000002"),
             QString("project-a"));
    QJsonObject child{{"mode", "child"},
                      {"parent", "foreign-folder"},
                      {"ids", QJsonArray{"child-a", "marker-c"}}};
    QCOMPARE(api.configureStorage(child)["id"], QJsonValue("child-a"));
    child["ids"] = QJsonArray{"unused-child", "marker-d"};
    QCOMPARE(api.configureStorage(child)["id"], QJsonValue("child-a"));
    QVERIFY(!files.contains("unused-child"));
    QCOMPARE(files["foreign-folder"], foreign);
    files["foreign-folder"]["capabilities"] =
        QJsonObject{{"canAddChildren", false}};
    const auto count = creates;
    QVERIFY_EXCEPTION_THROWN(api.configureStorage(existing), DriveFailure);
    QCOMPARE(creates, count);
  }
  void packagedDrive051() {
    if (qEnvironmentVariableIsSet("STROM_EXPECT_CONFIGURED_PICKER"))
      QVERIFY(QRegularExpression("^AIza[A-Za-z0-9_-]{35}$")
                  .match(driveContract()["pickerApiKey"].toString())
                  .hasMatch());
    QCOMPARE(driveContract()["scope"].toString(),
             QString("https://www.googleapis.com/auth/drive.file"));
  }
  void folderPicker05() {
    DriveFolderPicker picker;
    QSignalSpy selected(&picker, &DriveFolderPicker::selected);
    const auto url = picker.begin("synthetic-account");
    QVERIFY(!url.toString().contains("access_token"));
    QCOMPARE(url.scheme(), QString("https"));
    const QUrlQuery fragment(url.fragment());
    QVERIFY(!fragment.hasQueryItem("key"));
    const QUrl callback(fragment.queryItemValue("callback"));
    QCOMPARE(callback.path(), QString("/drive-folder/callback"));
    QCOMPARE(callback.host(), QString("127.0.0.1"));
    auto send = [&](QString account, QString state) {
      QTcpSocket socket;
      socket.connectToHost(QHostAddress::LocalHost, callback.port());
      QTRY_VERIFY(socket.state() == QTcpSocket::ConnectedState);
      QUrlQuery q{{"account", account},
                  {"state", state},
                  {"folder", "synthetic-folder"}};
      socket.write(
          "GET " +
          (callback.path() + "?" + q.query(QUrl::FullyEncoded)).toUtf8() +
          " HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n");
      QTRY_VERIFY(socket.bytesAvailable() > 0);
      socket.readAll();
    };
    send("synthetic-account", "wrong-state");
    QCOMPARE(selected.count(), 0);
    send("wrong-account", fragment.queryItemValue("state"));
    QCOMPARE(selected.count(), 0);
    send("synthetic-account", fragment.queryItemValue("state"));
    QCOMPARE(selected.count(), 1);
    QCOMPARE(selected.first().first().toString(), QString("synthetic-folder"));
  }
  void driveWorkspace05() {
    QTemporaryDir dir;
    QVERIFY(dir.isValid());
    const auto oldPath = QSettings().value("workspaceFile04"),
               oldAuto = QSettings().value("drive05AutoSync"),
               oldStorage = QSettings().value("drive05Storage/synthetic-account"),
               oldPlan = QSettings().value("drive05StoragePlan/synthetic-account");
    const auto restore = qScopeGuard([&] {
      clearDriveCredentials();
      if (oldPath.isValid())
        QSettings().setValue("workspaceFile04", oldPath);
      else
        QSettings().remove("workspaceFile04");
      if (oldAuto.isValid())
        QSettings().setValue("drive05AutoSync", oldAuto);
      else
        QSettings().remove("drive05AutoSync");
      for (const auto &item : {qMakePair(QString("drive05Storage/synthetic-account"), oldStorage),
                               qMakePair(QString("drive05StoragePlan/synthetic-account"), oldPlan)}) {
        if (item.second.isValid()) QSettings().setValue(item.first, item.second);
        else QSettings().remove(item.first);
      }
    });
    QSettings().setValue("workspaceFile04", dir.filePath("workspace.json"));
    QSettings().setValue("drive05AutoSync", false);
    QSettings().remove("drive05Storage/synthetic-account");
    QSettings().remove("drive05StoragePlan/synthetic-account");
    clearDriveCredentials();
    const QString id = "50000000-0000-4000-8000-000000000001";
    QFile fixture(":/shared/fixtures/cover-043.json");
    QVERIFY(fixture.open(QIODevice::ReadOnly));
    Script source;
    QVERIFY(source.parse(fixture.readAll()).isEmpty());
    source.extras["documentId"] = id;
    auto project = source.extras["project"].toObject();
    project["layout"] =
        layoutForProfile(Profile::preset(0), project["layout"].toObject());
    source.extras["project"] = project;
    const auto document = QJsonDocument::fromJson(source.json()).object();
    QJsonObject record{
        {"schema", 1},
        {"documentId", id},
        {"name", "SYNTHETISCHES SYNC-PROJEKT"},
        {"document", document},
        {"binding", QJsonObject{{"documentId", id},
                                {"accountId", "synthetic-account"},
                                {"acknowledged", ""}}}};
    QJsonObject root{{"version", 4},
                     {"active", 0},
                     {"drive05", QJsonObject{{id, record}}},
                     {"documents", QJsonArray{QJsonObject{
                                       {"document", document},
                                       {"driveDocumentId", id},
                                       {"file", ""},
                                       {"zoom", 150},
                                       {"profile", Profile::preset(0).json()},
                                       {"cursor", 0}}}}};
    QFile local(dir.filePath("workspace.json"));
    QVERIFY(local.open(QIODevice::WriteOnly));
    local.write(QJsonDocument(root).toJson());
    local.close();
    auto state = std::make_shared<DriveFake06>();
    state->interrupt = true;
    DriveHttp transport = [state](QByteArray method, QUrl url, QByteArray bytes,
                                  QMap<QByteArray, QByteArray> headers) {
      return state->request(method, url, bytes, headers);
    };
    bool loginStartedSync = false;
    auto login = [&](Window &window) {
      loginStartedSync = false;
      auto controller = window.findChild<DriveController *>();
      QVERIFY(controller);
      auto auth = window.findChild<DriveAuthorization *>();
      QVERIFY(auth);
      QSignalSpy status(controller, &DriveController::statusChanged);
      const QUrlQuery query(auth->begin());
      const QUrl callback(query.queryItemValue("redirect_uri"));
      QTcpSocket socket;
      socket.connectToHost(QHostAddress::LocalHost, callback.port());
      QTRY_VERIFY(socket.state() == QTcpSocket::ConnectedState);
      QUrlQuery args{{"state", query.queryItemValue("state")},
                     {"code", "SYNTHETIC-CODE"}};
      socket.write(
          "GET " +
          (callback.path() + "?" + args.toString(QUrl::FullyEncoded)).toUtf8() +
          " HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n");
      QTRY_VERIFY(status.count() > 0 &&
                  controller->status().contains("Drive ausstehend"));
      QTRY_VERIFY(window.findChild<QDialog *>("drive-storage-dialog") ||
                  !QSettings()
                       .value("drive05Storage/synthetic-account")
                       .toByteArray()
                       .isEmpty());
      if (auto d = window.findChild<QDialog *>("drive-storage-dialog")) {
        // Saving the initial storage already starts sync(true). A second
        // manual sync can acknowledge the deliberately lost response before
        // this test observes the required error/pending state.
        loginStartedSync = true;
        d->findChild<QPushButton *>("drive-storage-save")->click();
        QTRY_VERIFY(!window.findChild<QDialog *>("drive-storage-dialog"));
      }
    };
    {
      Window window(transport);
      window.recover();
      window.show();
      login(window);
      auto controller = window.findChild<DriveController *>();
      if (!loginStartedSync) controller->sync(true);
      QTRY_VERIFY_WITH_TIMEOUT(
          controller->status().contains("nicht erreichbar"), 10000);
      QFile saved(dir.filePath("workspace.json"));
      QVERIFY(saved.open(QIODevice::ReadOnly));
      const auto onDisk = QJsonDocument::fromJson(saved.readAll()).object();
      const auto pending = onDisk["drive05"]
                               .toObject()[id]
                               .toObject()["binding"]
                               .toObject()["pending"]
                               .toObject();
      QVERIFY(!pending["fileId"].toString().isEmpty());
      QCOMPARE(pending["revision"].toObject()["document"].toObject()["project"],
               source.extras["project"]);
    }
    clearDriveCredentials();
    {
      Window window(transport);
      window.recover();
      window.show();
      login(window);
      auto controller = window.findChild<DriveController *>();
      if (!loginStartedSync) controller->sync(true);
      QTRY_VERIFY_WITH_TIMEOUT(
          controller->status().contains("Auf Drive gespeichert"), 10000);
      QCOMPARE(window.edit->snapshot().extras["project"],
               source.extras["project"]);
      QFile saved(dir.filePath("workspace.json"));
      QVERIFY(saved.open(QIODevice::ReadOnly));
      const auto b = QJsonDocument::fromJson(saved.readAll())
                         .object()["drive05"]
                         .toObject()[id]
                         .toObject()["binding"]
                         .toObject();
      QVERIFY(b["pending"].toObject().isEmpty());
      QVERIFY(!b["base"].toString().isEmpty());
    }
    {
      QMutexLocker lock(&state->mutex);
      QCOMPARE(state->uploads, 1);
      QCOMPARE(state->folders, 3);
    }
  }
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
    for (int preset : {0, 1}) {
      Editor e;
      e.applyProfile(Profile::preset(preset));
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
    auto zoom = w.findChild<QComboBox *>("script-zoom");
    QVERIFY(zoom);
    zoom->setCurrentIndex(zoom->findData(125));
    setUiScale(175);
    QCOMPARE(QSettings().value("uiScale").toInt(), 175);
    QCOMPARE(zoom->currentData().toInt(), 125);
    QCOMPARE(w.edit->snapshot().json(), before);
    QCOMPARE(w.edit->profile.json(), profile);
    auto printAfter = outputDocument(w.edit->snapshot(), w.edit->profile);
    QCOMPARE(printAfter->documentLayout()->documentSize(), printSize);
    QCOMPARE(printAfter->toPlainText(), printBefore->toPlainText());
    QCOMPARE(printAfter->defaultFont(), printBefore->defaultFont());
    QVERIFY(!zoom->isEditable());
    QCOMPARE(zoom->count(), 6);
    setUiScale(100);
    zoom->setCurrentIndex(zoom->findData(150));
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
    QCOMPARE(e.choices->item(0)->text(), QString("INT. STUDIO - NACHT"));
    press(e, Qt::Key_Tab);
    QCOMPARE(e.toPlainText(), QString("INT. STUDIO - NACHT"));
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
    auto zoom = window.findChild<QComboBox *>("script-zoom");
    QVERIFY(zoom);
    zoom->setCurrentIndex(zoom->findData(150));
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
    QSettings().clear();
    clearDriveCredentials();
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
    QVERIFY(compact->pageCount() >= 1);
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
    QVERIFY(!e.missingFont);
    auto original = e.snapshot().json();
    press(e, Qt::Key_A);
    QVERIFY(e.snapshot().json() != original);
    QTemporaryDir dir;
    QVERIFY(exportPdf(e.snapshot(), e.profile,
                      dir.filePath("bundled-compact.pdf")));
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
    auto zoom03 = w.findChild<QComboBox *>("script-zoom");
    QVERIFY(zoom03);
    zoom03->setCurrentIndex(zoom03->findData(150));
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
    auto input = w.findChild<QComboBox *>("script-zoom");
    QVERIFY(input);
    input->setCurrentIndex(input->findData(100));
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
