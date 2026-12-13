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
  void initTestCase() {
    QStandardPaths::setTestModeEnabled(true);
    QCoreApplication::setOrganizationName("StromscriptTests");
    QCoreApplication::setApplicationName("Writing");
    loadFonts();
    QCOMPARE(QFontInfo(QFont("Courier Prime")).family(),
             QString("Courier Prime"));
  }
  void flow() {
    Editor e;
    line(e, "NACHT");
    QCOMPARE(Editor::kind(e.textCursor().block()), Action);
    line(e, "Wind");
    QCOMPARE(Editor::kind(e.textCursor().block()), Role);
    line(e, "DARIUS");
    QCOMPARE(Editor::kind(e.textCursor().block()), Dialogue);
    press(e, Qt::Key_Tab);
    QCOMPARE(Editor::kind(e.textCursor().block()), Direction);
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
    QCOMPARE(Editor::kind(e.textCursor().block()), Action);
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
         {QByteArray("{"), s.json().replace("\"version\":1", "\"version\":2"),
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
  void screenshots() {
    auto dir = qEnvironmentVariable("STROM_SHOTS");
    if (dir.isEmpty())
      return;
    Window w;
    w.resize(1200, 900);
    w.show();
    auto &e = *w.edit;
    Script s;
    auto add = [&](Kind k, QString text) {
      s.blocks.append(Paragraph{k, uid(), {{text}}});
    };
    add(Scene, "LEUCHTTURM – NACHT");
    add(Action, "Regen schlägt gegen das Glas. In der Ferne ein einzelner "
                "Glockenschlag.");
    add(Atmosphere, "ATMO: Brandung, Wind im Treppenhaus.");
    add(Role, "MARA");
    add(Direction, "(flüsternd)");
    add(Dialogue, "Hörst du das?");
    add(Role, "JONAS");
    add(Dialogue, "Die Glocke. Sie schlägt jede Nacht um drei.");
    add(Role, "MARA");
    add(Dialogue, "Aber heute kommt der Klang von unten.");
    add(Sound, "GERÄUSCH: Ein Schlüssel dreht sich im Schloss.");
    add(Role, "JONAS");
    add(Dialogue, "Da ist seit Jahren niemand mehr gewesen.");
    add(Role, "");
    add(Scene, "TREPPENHAUS");
    add(Action, "Zwei Paar Schritte auf den Stufen. Mara bleibt stehen.");
    add(Role, "MARA");
    add(Dialogue, "Die Tür steht offen.");
    add(Role, "JONAS");
    add(Direction, "(außer Atem)");
    add(Dialogue, "Warte. Lass mich vorgehen.");
    add(Sound, "GERÄUSCH: Das Knarren der Tür wird vom Sturm verschluckt.");
    add(Scene, "AN DER MOLE");
    add(Action, "Die See schlägt über die Kaimauer.");
    add(Role, "MARA");
    add(Dialogue, "Siehst du das Boot?");
    add(Scene, "FUNKRAUM");
    add(Atmosphere, "ATMO: Statisches Rauschen.");
    add(Scene, "MORGENGRAUEN");
    e.restore(s);
    e.setTextCursor(QTextCursor(e.document()->findBlockByNumber(13)));
    w.indexScenes();
    QTest::qWait(200);
    auto shot = [&](QString name) {
      QApplication::processEvents();
      QVERIFY(w.grab().save(dir + "/" + name + ".png"));
    };
    shot("Schreibansicht");
    e.suggest();
    shot("Rollen");
    e.dismiss();
    w.navigate(1);
    shot("Navigator");
    w.navigate(0);
    w.focusMode();
    shot("Fokus");
    w.resize(980, 1180);
    QTest::qWait(100);
    shot("Layout");
  }
};
QTEST_MAIN(Writing)
#include "writing.moc"
