#include "ui_proof.h"
#include "appearance.h"
#include "drive_workspace.h"
#include "project.h"
#include <stdexcept>
#ifdef Q_OS_WIN
#include <windows.h>
#endif
namespace {
void pause(int ms = 180) {
  QEventLoop loop;
  QTimer::singleShot(ms, &loop, &QEventLoop::quit);
  loop.exec();
}
void demand(bool ok, const char *message) {
  if (!ok)
    throw std::runtime_error(message);
}
} // namespace
void runUiProof(Window &w, const QString &dir) {
  try {
    demand(QDir().mkpath(dir), "proof directory");
    QApplication::setCursorFlashTime(0);
    QCursor::setPos(w.screen()->geometry().topLeft() + QPoint(2, 2));
    auto capture = [&](QString name, QWidget *widget) {
      pause();
      demand(widget && widget->grab().save(dir + "/" + name + ".png"),
             "window capture failed");
    };
    auto fixture = [&](QString path) {
      QFile f(path);
      demand(f.open(QIODevice::ReadOnly), "fixture missing");
      Script s;
      demand(s.parse(f.readAll()).isEmpty(), "fixture invalid");
      return s;
    };
    auto focusEditor = [&] {
      w.raise();
      w.activateWindow();
#ifdef Q_OS_WIN
      // The isolated Actions desktop can deny foreground activation from a
      // background runner. Establish the synthetic test window explicitly.
      auto hwnd = reinterpret_cast<HWND>(w.winId());
      SetForegroundWindow(hwnd);
      SetActiveWindow(hwnd);
      SetFocus(hwnd);
#endif
      QApplication::setActiveWindow(&w);
      for (auto view : w.findChildren<QGraphicsView *>())
        if (auto pane = dynamic_cast<ZoomView *>(view)) {
          pane->setFocus();
          pane->scene()->setFocus();
          if (auto proxy = w.edit->graphicsProxyWidget())
            proxy->setFocus();
        }
      w.edit->setFocus(Qt::OtherFocusReason);
      pause();
      demand(w.edit->hasFocus(), "empty direction editor has no focus");
      demand(Editor::kind(w.edit->textCursor().block()) == Direction &&
                 w.edit->textCursor().block().text().isEmpty(),
             "caret proof is not an empty direction");
      const auto image = w.edit->viewport()->grab().toImage();
      const auto caret = w.edit->cursorRect();
      const auto ratio = image.devicePixelRatio();
      int darkRows = 0;
      for (int y = qRound(caret.top() * ratio);
           y < qRound((caret.bottom() + 1) * ratio); ++y) {
        bool dark = false;
        for (int x = qRound(caret.left() * ratio);
             x < qRound((caret.right() + 1) * ratio); ++x) {
          if (!image.rect().contains(x, y))
            continue;
          const auto pixel = image.pixelColor(x, y);
          dark |= pixel.red() < 80 && pixel.green() < 80 && pixel.blue() < 80;
        }
        darkRows += dark;
      }
      demand(darkRows >= caret.height() * ratio / 2,
             "empty direction caret is not visibly painted before typing");
    };
    auto original = fixture(":/shared/fixtures/studio-v1.json");
    w.resize(
        QSize(1600, 1000)
            .boundedTo(w.screen()->availableGeometry().size() - QSize(20, 40)));
    w.move(w.screen()->availableGeometry().topLeft() + QPoint(10, 10));
    w.edit->restore(original);
    demand(w.saveWorkspace().isEmpty(), "proof local autosave failed");
    w.indexScenes();
    auto zoom = w.findChild<QComboBox *>("script-zoom");
    demand(zoom, "zoom missing");
    zoom->setCurrentIndex(zoom->findData(150));
    for (auto view : w.findChildren<QGraphicsView *>()) {
      if (auto pane = dynamic_cast<ZoomView *>(view)) {
        pane->followCursor = false;
        pane->scrollTo(0);
      } else
        view->verticalScrollBar()->setValue(0);
      view->horizontalScrollBar()->setValue(0);
    }
    capture("Editor", &w);
    auto brandTitle = w.findChild<QLabel *>("brand-title");
    auto brandMark = w.findChild<QLabel *>("brand-mark");
    auto brandBar = w.findChild<QToolBar *>();
    demand(brandTitle && brandMark && brandBar, "branding missing");
    demand(QFontInfo(brandTitle->font()).family() == "Selawik" &&
               brandTitle->font().bold(),
           "Selawik Bold not loaded");
    const int toolbarHeight = brandBar->height();
    auto brandHost = brandBar->parentWidget();
    const int brandingRightGap =
        brandHost->width() -
        brandMark->mapTo(brandHost, QPoint(brandMark->width(), 0)).x();
    demand(brandingRightGap >= 0 && brandingRightGap <= 20,
           "branding is not aligned right");
    auto desktop = w.screen()->grabWindow(0);
    if (!desktop.isNull())
      desktop.save(dir + "/Bildschirm.png");
    auto s = fixture(":/shared/fixtures/studio-042.json");
    auto project = s.extras["project"].toObject();
    auto example = fixture(":/shared/fixtures/cover-043.json");
    auto cover = example.extras["project"].toObject()["cover"].toObject();
    cover["enabled"] = false;
    project["cover"] = cover;
    s.extras["project"] = project;
    w.edit->restore(s);
    w.indexScenes();
    capture("Grossprojekt", &w);
    for (int preset : {0, 1})
      for (auto mode : {QString("both"), QString("left")}) {
        auto p = Profile::preset(preset);
        p.takePosition = mode;
        demand(
            exportPdf(
                s, p,
                dir + QString("/Take-Seiten-%1-%2.pdf").arg(preset).arg(mode)),
            "multipage PDF failed");
      }
    auto chooseProfile = [&](int index) {
      for (auto combo : w.findChildren<QComboBox *>())
        if (combo->findText("KADAITCHA Compact") >= 0) {
          combo->setCurrentIndex(index);
          QMetaObject::invokeMethod(combo, "activated", Qt::DirectConnection,
                                    Q_ARG(int, index));
          break;
        }
      w.indexScenes();
      for (auto view : w.findChildren<QGraphicsView *>())
        if (auto pane = dynamic_cast<ZoomView *>(view)) {
          pane->followCursor = false;
          pane->scrollTo(0);
        } else
          view->verticalScrollBar()->setValue(0);
    };
    const auto pages061 = fixture(":/shared/fixtures/pages-061.json");
    for (int preset : {0, 1}) {
      w.edit->restore(pages061);
      chooseProfile(preset);
      // Profile changes queue the normal editor reflow; measure settled pages.
      pause();
      w.edit->reflow();
      for (auto candidate : w.findChildren<QGraphicsView *>())
        if (auto pane = dynamic_cast<ZoomView *>(candidate))
          pane->fitEditor();
      pause();
      const auto count = w.edit->document()->pageCount();
      demand(count > 5, "multipage correction fixture too short");
      const auto height = w.edit->document()->pageSize().height();
      for (int scale : scriptZoomValues()) {
        zoom->setCurrentIndex(zoom->findData(scale));
        for (auto candidate : w.findChildren<QGraphicsView *>()) {
          auto pane = dynamic_cast<ZoomView *>(candidate);
          if (!pane)
            continue;
          pane->followCursor = false;
          for (int y = 0; y <= pane->verticalScrollBar()->maximum();
               y += qMax(1, int(pane->viewport()->height() * 80. / scale))) {
            pane->scrollTo(y);
            pause(1);
          }
          pane->scrollTo(pane->verticalScrollBar()->maximum());
          pause(1);
          for (int page : {1, 3, count - 1}) {
            pane->scrollTo(qRound(page * height - 90));
            capture(QString("Seitenuebergang-%1-Zoom%2-Seite%3")
                        .arg(preset)
                        .arg(scale)
                        .arg(page + 1),
                    &w);
          }
        }
        if (w.edit->document()->pageCount() != count)
          throw std::runtime_error(
              QString("Native page count %1 -> %2 at zoom %3 profile %4")
                  .arg(count)
                  .arg(w.edit->document()->pageCount())
                  .arg(scale)
                  .arg(preset)
                  .toStdString());
      }
    }
    zoom->setCurrentIndex(zoom->findData(150));
    w.edit->restore(s);
    chooseProfile(1);
    capture("Editor-Kadaitcha", &w);
    Script compactDraft;
    compactDraft.blocks.append({Role, uid(), {{"SYNTHETISCHE ROLLE"}}});
    w.edit->restore(compactDraft);
    QKeyEvent compactTab(QEvent::KeyPress, Qt::Key_Tab, Qt::NoModifier);
    QApplication::sendEvent(w.edit, &compactTab);
    w.indexScenes();
    demand(Analysis(w.edit->snapshot()).takes.size() == 1 &&
               Editor::kind(w.edit->textCursor().block()) == Direction,
           "compact immediate take flow failed");
    focusEditor();
    capture("Leerer-Take-Kadaitcha", &w);
    w.edit->restore(s);
    chooseProfile(0);
    capture("Navigator", w.scenes);
    auto dialog = [&](const std::function<void()> &open,
                      const std::function<void(QDialog *)> &inspect) {
      bool seen = false;
      QTimer timer;
      timer.setSingleShot(true);
      QObject::connect(&timer, &QTimer::timeout, &w, [&] {
        auto d = qobject_cast<QDialog *>(QApplication::activeModalWidget());
        if (!d)
          return;
        if (!d->property("compactUi").toBool())
          d->resize(QSize(1400, 900).boundedTo(
              d->screen()->availableGeometry().size() - QSize(40, 60)));
        pause();
        inspect(d);
        seen = true;
        d->reject();
      });
      timer.start(200);
      open();
      timer.stop();
      demand(seen, "modal window missing");
    };
    auto manager = [&](QString suffix) {
      dialog([&] { castingDialog(w.edit, &w); },
             [&](QDialog *d) {
               auto tabs = d->findChild<QTabWidget *>("management-tabs");
               demand(tabs, "tabs missing");
               capture("Rollen" + suffix, d);
               tabs->setCurrentIndex(1);
               capture("Casting-Uebersicht" + suffix, d);
               auto table = d->findChild<QTableWidget *>("casting-overview");
               demand(table, "casting table missing");
               for (int r = 0; r < table->rowCount(); ++r)
                 if (table->item(r, 0)->text() == "ROLLE 13")
                   table->setCurrentCell(r, 0);
               auto apps = d->findChild<QTableWidget *>("casting-table");
               if (apps && apps->rowCount())
                 apps->setCurrentCell(0, 0);
               capture("Casting-Details" + suffix, d);
               tabs->setCurrentIndex(2);
               capture("Koordination" + suffix, d);
             });
    };
    manager("");
    dialog([&] { coverDialog(w.edit, &w); },
           [&](QDialog *d) {
             auto list = d->findChild<QListWidget *>("cover-elements");
             if (list && list->count())
               list->setCurrentRow(1);
             for (auto b : d->findChildren<QPushButton *>())
               if (b->text() == "Seite einpassen")
                 b->click();
             capture("Titelblatt", d);
           });
    dialog([&] { locationDialog(w.edit, &w); },
           [&](QDialog *d) { capture("Schauplaetze", d); });
    dialog([&] { reportDialog(w.edit, &w); },
           [&](QDialog *d) { capture("Berichte", d); });
    dialog([&] { colorDialog(w.edit, &w); },
           [&](QDialog *d) { capture("Formatfarben", d); });
    QAction *options = nullptr;
    for (auto action : w.findChildren<QAction *>())
      if (action->text().startsWith("Layoutprofil bearbeiten"))
        options = action;
    demand(options, "settings action missing");
    dialog([&] { options->trigger(); },
           [&](QDialog *d) { capture("Einstellungen", d); });
    dialog([&] { uiScaleDialog(&w); },
           [&](QDialog *d) { capture("UI-Skalierung", d); });
    for (const auto &spec : QList<QPair<QString, QString>>{
             {"Speichern", "Speichern-unter"},
             {"Öffnen", "Oeffnen"},
             {"Seitenumbrüche …", "Seitenumbrueche"}}) {
      QAction *chosen = nullptr;
      for (auto a : w.findChildren<QAction *>())
        if (a->text() == spec.first)
          chosen = a;
      demand(chosen, "file workflow action missing");
      dialog([&] { chosen->trigger(); },
             [&](QDialog *d) { capture(spec.second, d); });
    }
    if (auto drive = w.findChild<DriveController *>()) {
      auto captureDrive = [&](QString prefix) {
        pause();
        for (auto dialog : w.findChildren<QDialog *>())
          if (dialog->isVisible() &&
              dialog->windowTitle().startsWith("Google")) {
            capture(prefix, dialog);
            dialog->close();
          }
      };
      drive->manager();
      captureDrive("Google-Drive");
      drive->connectDialog();
      captureDrive("Google-Anmeldung");
    }
    {
      DriveController setup(&w, [](QByteArray, QUrl url, QByteArray,
                                   QMap<QByteArray, QByteArray>) {
        QJsonObject response;
        if (url.host() == "oauth2.googleapis.com")
          response = {{"access_token", "SYNTHETIC-PROOF"},
                      {"expires_in", 3600},
                      {"refresh_token", "SYNTHETIC-PROOF"}};
        else if (url.path().endsWith("/about"))
          response = {
              {"user",
               QJsonObject{{"permissionId", "synthetic-proof-account"},
                           {"displayName", "Synthetisches Testkonto"}}}};
        else
          response = {{"files", QJsonArray{}}};
        return DriveHttpResult{
            200, QJsonDocument(response).toJson(QJsonDocument::Compact), {}};
      });
      setup.findChild<DriveAuthorization *>()->codeReady(
          "SYNTHETIC-CODE", "SYNTHETIC-VERIFIER",
          "http://127.0.0.1:12345/oauth2/callback");
      QDialog *storage = nullptr;
      for (int wait = 0; wait < 50 && !storage; ++wait) {
        pause(50);
        storage = w.findChild<QDialog *>("drive-storage-dialog");
      }
      demand(storage, "storage setup dialog missing");
      capture("Google-Speicherort", storage);
      setUiScale(200);
      pause();
      for (auto scroll : storage->findChildren<QScrollArea *>())
        demand(scroll->horizontalScrollBar()->maximum() == 0,
               "storage setup overflows horizontally");
      capture("Google-Speicherort-UI200", storage);
      setUiScale(100);
      storage->close();
      pause();
      setup.connectDialog();
      pause();
      for (auto dialog : w.findChildren<QDialog *>("drive-connect-dialog")) {
        if (!dialog->isVisible())
          continue;
        auto state = dialog->findChild<QLabel *>("drive-connection-state");
        demand(state &&
                   state->text().startsWith("✓ Mit Google Drive verbunden"),
               "connected account summary missing");
        capture("Google-Verbunden", dialog);
        for (auto b : dialog->findChildren<QPushButton *>())
          if (b->text() == "Verbindung trennen") {
            b->click();
            break;
          }
        pause();
        demand(state->text() == "Nicht mit Google Drive verbunden",
               "disconnect summary missing");
        capture("Google-Getrennt", dialog);
        dialog->close();
      }
      clearDriveCredentials();
    }
    auto menu = w.menuBar()->actions().first()->menu();
    menu->popup(w.mapToGlobal(QPoint(15, 100)));
    capture("Menue", menu);
    menu->hide();
    auto contextProof = [&](const QString &name) {
      QSize result;
      QTimer context;
      context.setSingleShot(true);
      QObject::connect(&context, &QTimer::timeout, &w, [&] {
        if (auto popup = QApplication::activePopupWidget()) {
          capture(name, popup);
          result = popup->size();
          popup->close();
        }
      });
      context.start(200);
      auto point = w.edit->cursorRect().center();
      QContextMenuEvent event(QContextMenuEvent::Mouse, point,
                              w.edit->viewport()->mapToGlobal(point));
      QApplication::sendEvent(w.edit->viewport(), &event);
      context.stop();
      demand(!result.isEmpty() && QFile::exists(dir + "/" + name + ".png"),
             "context menu capture missing");
      return result;
    };
    const auto contextSize = contextProof("Kontextmenue");
    zoom->setCurrentIndex(zoom->findData(100));
    const auto context100 = contextProof("Kontextmenue-Skript100");
    zoom->setCurrentIndex(zoom->findData(200));
    const auto context200 = contextProof("Kontextmenue-Skript200");
    demand(context100 == contextSize && context200 == contextSize,
           "script zoom changed context menu size");
    zoom->setCurrentIndex(zoom->findData(150));
    auto beforeSuggestions = w.edit->snapshot();
    Script draft;
    draft.blocks.append({Role, uid(), {{"LARS"}}});
    draft.roles["LARS"] = uid();
    w.edit->restore(draft);
    QKeyEvent tab(QEvent::KeyPress, Qt::Key_Tab, Qt::NoModifier);
    QApplication::sendEvent(w.edit, &tab);
    w.indexScenes();
    focusEditor();
    capture("Leerer-Take", &w);
    w.edit->restore(beforeSuggestions);
    w.indexScenes();
    QTextCursor c(w.edit->document()->findBlockByNumber(3));
    w.edit->setTextCursor(c);
    w.edit->change(Role);
    c = w.edit->textCursor();
    c.movePosition(QTextCursor::StartOfBlock);
    c.movePosition(QTextCursor::EndOfBlock, QTextCursor::KeepAnchor);
    c.insertText("R");
    w.edit->setTextCursor(c);
    w.edit->setFocus();
    w.edit->suggest();
    demand(w.edit->choices->isVisible(), "autocomplete missing");
    capture("Autovervollstaendigung", w.edit->choices);
    w.edit->dismiss();
    Script heading;
    heading.blocks = {{Scene, uid(), {{"EXT. STRASSE MELBOURNE-"}}}};
    w.edit->restore(heading);
    auto sceneCursor = w.edit->textCursor();
    sceneCursor.movePosition(QTextCursor::End);
    w.edit->setTextCursor(sceneCursor);
    w.edit->suggest();
    demand(w.edit->choices->count() == 10, "scene time suggestions missing");
    demand(w.edit->choices->width() >= w.edit->choices->sizeHintForColumn(0),
           "scene suggestions clipped");
    capture("Szenenvorschlaege", w.edit->choices);
    w.edit->dismiss();
    w.edit->restore(beforeSuggestions);
    w.indexScenes();
    const auto semantic = w.edit->snapshot().json();
    const auto profile = w.edit->profile.json();
    demand(exportPdf(example, Profile::preset(0),
                     dir + "/Titelblatt-Referenz.pdf"),
           "reference PDF failed");
    setUiScale(150);
    const auto contextUi150 = contextProof("Kontextmenue-UI150");
    demand(contextUi150.width() > contextSize.width() &&
               contextUi150.height() > contextSize.height(),
           "UI scale did not change context menu size");
    manager("-UI150");
    setUiScale(200);
    dialog([&] { coverDialog(w.edit, &w); },
           [&](QDialog *d) { capture("Titelblatt-UI200", d); });
    demand(w.edit->snapshot().json() == semantic &&
               w.edit->profile.json() == profile,
           "UI scale changed script");
    demand(zoom->currentData().toInt() == 150, "UI scale changed script zoom");
    demand(exportPdf(example, Profile::preset(0),
                     dir + "/Titelblatt-Referenz-UI200.pdf"),
           "scaled UI reference PDF failed");
    setUiScale(100);
    for (int scale : {100, 125, 150, 200}) {
      setUiScale(scale);
      capture(QString("Editor-UI%1").arg(scale), &w);
      dialog([&] { uiScaleDialog(&w); },
             [&](QDialog *d) {
               demand(d->findChildren<QScrollArea *>().isEmpty(),
                      "Scale dialog must not contain a scroll frame");
               demand(d->width() <= w.screen()->availableGeometry().width() &&
                          d->height() <=
                              w.screen()->availableGeometry().height(),
                      "Scale dialog does not fit desktop");
               capture(QString("Skalierung-UI%1").arg(scale), d);
             });
    }
    setUiScale(100);
    auto splitter = w.findChild<QSplitter *>("workspace-splitter");
    demand(splitter, "workspace splitter missing");
    const auto oldSplit = splitter->sizes();
    splitter->setSizes({0, w.width()});
    pause();
    demand(splitter->sizes()[0] == 0, "script cannot fully collapse");
    capture("Navigator-voll", &w);
    splitter->setSizes({w.width(), 0});
    pause();
    demand(splitter->sizes()[1] == 0, "navigator cannot fully collapse");
    capture("Navigator-aus", &w);
    splitter->setSizes(oldSplit);
    auto evidence = appearanceEvidence();
    evidence["navigatorBothPanesCollapsible"] = true;
    evidence["saveOpenAndPageDialogsCaptured"] = true;
    evidence["multipageCorrection061"] = true;
    evidence["emptyParentheticalEditorFocusVerified"] = true;
    evidence["emptyParentheticalCaretPixelsVerified"] = true;
    evidence["pageZoomSweep"] = QJsonArray{100, 125, 150, 200};
    evidence["brandingFont"] = QFontInfo(brandTitle->font()).family();
    evidence["brandingBold"] = brandTitle->font().bold();
    evidence["brandingRightGap"] = brandingRightGap;
    evidence["menuHeight"] = w.menuBar()->height();
    evidence["menuHintHeight"] = w.menuBar()->sizeHint().height();
    evidence["menuFontHeight"] = w.menuBar()->fontMetrics().height();
    evidence["documentTabHeight"] = w.tabs->height();
    evidence["workspaceTop"] =
        w.findChild<QWidget *>("writing-toolbar")->height() +
        w.menuBar()->height() + w.tabs->height();
    evidence["toolbarHeight"] = toolbarHeight;
    evidence["screenDevicePixelRatio"] = w.screen()->devicePixelRatio();
    evidence["screenWidth"] = w.screen()->geometry().width();
    evidence["screenHeight"] = w.screen()->geometry().height();
    evidence["contextMenuIndependentOfScriptZoom"] = true;
    evidence["contextMenuFollowsUiScale"] = true;
    evidence["scriptZoom"] = zoom->currentData().toInt();
    evidence["scriptUnchangedByUiScale"] = true;
    evidence["capturedAt"] =
        QDateTime::currentDateTimeUtc().toString(Qt::ISODate);
#ifdef Q_OS_WIN
    auto hwnd = reinterpret_cast<HWND>(w.winId());
    evidence["nativeWindowIcon"] =
        bool(SendMessage(hwnd, WM_GETICON, ICON_BIG, 0) ||
             SendMessage(hwnd, WM_GETICON, ICON_SMALL, 0));
#endif
    QFile out(dir + "/evidence.json");
    demand(out.open(QIODevice::WriteOnly), "proof write failed");
    out.write(QJsonDocument(evidence).toJson());
    out.close();
    w.edit->document()->setModified(false);
    qApp->exit(0);
  } catch (const std::exception &e) {
    QFile failure(dir + "/failure.txt");
    if (failure.open(QIODevice::WriteOnly))
      failure.write(QByteArray(e.what()));
    qCritical("UI proof: %s", e.what());
    qApp->exit(1);
  }
}
