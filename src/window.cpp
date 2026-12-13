#include "window.h"
namespace {
QString folder() {
  auto path =
      QStandardPaths::writableLocation(QStandardPaths::AppLocalDataLocation) +
      "/Sicherungen";
  QDir().mkpath(path);
  return path;
}
const QString filter = "Stromscript (*.stromscript)";
} // namespace
Window::Window() {
  resize(1190, 850);
  setStyleSheet(R"(
 QMainWindow, #desk {background:#dfe3e6}
 QMenuBar,QMenu,QToolBar,QStatusBar {background:#fafbfc;color:#28343a}
 QMenuBar {padding:3px}
 QMenuBar::item {padding:4px 9px}
 QMenuBar::item:selected,QMenu::item:selected,QToolButton:hover {background:#dfeeed;color:#164e50}
 QToolBar {spacing:5px;padding:5px 12px;border-top:1px solid #e1e4e6;border-bottom:1px solid #c9cfd2}
 QToolButton {padding:5px 9px;border:0;border-radius:3px;color:#25333a}
 QToolBar::separator {background:#d7dcde;width:1px;margin:4px 6px}
 QComboBox {background:white;color:#24343a;padding:4px 9px;border:1px solid #d5dadc;border-radius:3px}
 QStatusBar {padding:2px 14px;font-size:12px}
 QStatusBar::item {border:0}
 #scenes {background:#f7f8f9;border:none;color:#414c53;outline:none;font-size:13px}
 #scenes::item {padding:12px 8px;border-left:3px solid transparent}
 #scenes::item:selected {background:#dcebea;color:#125a57;border-left:3px solid #327871}
 #navigator {background:#f7f8f9}
 #heading {padding:19px 13px;color:#536266;font-size:11px;font-weight:bold;letter-spacing:2px}
 )");
  auto desk = new QWidget;
  desk->setObjectName("desk");
  setCentralWidget(desk);
  auto layout = new QHBoxLayout(desk);
  layout->setContentsMargins(0, 0, 0, 0);
  layout->setSpacing(0);
  edit = new Editor;
  auto page = new QHBoxLayout;
  page->setContentsMargins(14, 18, 14, 0);
  page->addWidget(edit);
  layout->addLayout(page, 1);
  auto panel = new QWidget;
  panel->setObjectName("navigator");
  panel->setFixedWidth(235);
  auto column = new QVBoxLayout(panel);
  column->setContentsMargins(0, 0, 0, 0);
  column->setSpacing(0);
  auto label = new QLabel("SZENEN");
  label->setObjectName("heading");
  column->addWidget(label);
  scenes = new QListWidget;
  scenes->setObjectName("scenes");
  scenes->setHorizontalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
  column->addWidget(scenes);
  layout->addWidget(panel);
  connect(scenes, &QListWidget::itemClicked, this,
          [this] { navigate(scenes->currentRow()); });
  connect(scenes, &QListWidget::itemActivated, this,
          [this] { navigate(scenes->currentRow()); });
  bar = addToolBar("Schreiben");
  bar->setMovable(false);
  bar->setFloatable(false);
  auto menu = [this](QString s) { return menuBar()->addMenu(s); };
  auto action = [this](QMenu *m, QString s, QKeySequence seq, auto fn) {
    auto a = m->addAction(s);
    a->setShortcut(seq);
    addAction(a);
    connect(a, &QAction::triggered, this, fn);
    return a;
  };
  auto file = menu("&Datei");
  bar->addAction(action(file, "Neu", QKeySequence::New, [this] {
    if (leave()) {
      path.clear();
      edit->restore({});
      title();
    }
  }));
  bar->addAction(action(file, "Öffnen", QKeySequence::Open, [this] {
    load(QFileDialog::getOpenFileName(this, "Öffnen", {}, filter));
  }));
  bar->addAction(
      action(file, "Speichern", QKeySequence::Save, [this] { save(); }));
  action(file, "Speichern unter …", QKeySequence::SaveAs,
         [this] { save(true); });
  action(file, "Sicherung öffnen …", {}, [this] {
    load(QFileDialog::getOpenFileName(this, "Sicherung", folder(), filter),
         true);
  });
  file->addSeparator();
  action(file, "Beenden", QKeySequence("Ctrl+Q"), [this] { close(); });
  auto modify = menu("&Bearbeiten");
  action(modify, "Rückgängig", QKeySequence::Undo, [this] { edit->undo(); });
  action(modify, "Wiederholen", QKeySequence::Redo, [this] { edit->redo(); });
  modify->addSeparator();
  action(modify, "Ausschneiden", QKeySequence::Cut, [this] { edit->cut(); });
  action(modify, "Kopieren", QKeySequence::Copy, [this] { edit->copy(); });
  action(modify, "Einfügen", QKeySequence::Paste, [this] { edit->paste(); });
  action(modify, "Alles auswählen", QKeySequence::SelectAll,
         [this] { edit->selectAll(); });
  action(modify, "Suchen …", QKeySequence::Find, [this] {
    query = QInputDialog::getText(this, "Suchen", "Suchtext", QLineEdit::Normal,
                                  query);
    search();
  });
  action(modify, "Weitersuchen", QKeySequence("F3"), [this] { search(); });
  auto doc = menu("&Dokument");
  bar->addSeparator();
  element = new QComboBox;
  for (int i = 0; i < Count; i++) {
    element->addItem(rules[i].label);
    action(doc, rules[i].label, QString("Ctrl+%1").arg((i + 1) % 10),
           [this, i] { edit->change(Kind(i)); });
  }
  bar->addWidget(element);
  connect(element, &QComboBox::activated, this,
          [this](int i) { edit->change(Kind(i)); });
  auto format = menu("&Format");
  for (bool b : {true, false}) {
    auto a = action(format, b ? "Fett" : "Kursiv",
                    b ? QKeySequence("Ctrl+B") : QKeySequence("Ctrl+I"),
                    [this, b] { edit->emphasis(b); });
    a->setIconText(b ? "F" : "K");
    bar->addAction(a);
    QFont f = bar->font();
    f.setBold(b);
    f.setItalic(!b);
    bar->widgetForAction(a)->setFont(f);
  }
  auto tools = menu("&Werkzeuge");
  action(tools, "Lokale Überschriftenschrift …", {}, [this] {
    auto f = QFileDialog::getOpenFileName(this, "Schrift wählen", {},
                                          "Schriftarten (*.ttf *.otf)");
    if (!f.isEmpty())
      font(f);
  });
  action(tools, "Courier Prime für Überschriften", {}, [this] { font({}); });
  auto view = menu("&Ansicht");
  nav = action(view, "Szenen", QKeySequence("F6"), [this, panel] {
    panel->setVisible(nav->isChecked() && !focused);
  });
  nav->setCheckable(true);
  nav->setChecked(settings.value("navigator", true).toBool());
  panel->setVisible(nav->isChecked());
  action(view, "Vergrößern", QKeySequence("Ctrl++"),
         [this] { setZoom(zoom + 10); });
  action(view, "Verkleinern", QKeySequence("Ctrl+-"),
         [this] { setZoom(zoom - 10); });
  bar->addSeparator();
  bar->addAction(
      action(view, "Fokus", QKeySequence("F11"), [this] { focusMode(); }));
  action(menu("&Hilfe"), "Über STROMSCRIPT", {}, [this] {
    QMessageBox::about(
        this, "STROMSCRIPT",
        "Audio Drama Writing Studio · 0.1 DEV\nStromschlag "
        "Productions\n\nEnter folgt dem Kontext. Tab wechselt das Element oder "
        "übernimmt eine Rolle. Umschalt+Enter fügt einen Zeilenwechsel ein. "
        "F11 schaltet den Fokusmodus um.\n\nQt 6 (LGPLv3) · Courier Prime (SIL "
        "OFL 1.1)");
  });
  position = new QLabel;
  statusBar()->addWidget(position);
  statusBar()->addPermanentWidget(new QLabel("CALVARIA Classic     "));
  magnification = new QLabel;
  statusBar()->addPermanentWidget(magnification);
  connect(edit->document(), &QTextDocument::modificationChanged, this,
          &QWidget::setWindowModified);
  refresh.setSingleShot(true);
  connect(edit, &QTextEdit::textChanged, this, [this] { refresh.start(100); });
  connect(&refresh, &QTimer::timeout, this, &Window::indexScenes);
  connect(edit, &QTextEdit::cursorPositionChanged, this, &Window::updateState);
  auto timer = new QTimer(this);
  connect(timer, &QTimer::timeout, this, [this] {
    auto error = backup();
    if (!error.isEmpty())
      statusBar()->showMessage("Sicherung fehlgeschlagen: " + error, 20000);
  });
  timer->start(30000);
  restoreGeometry(settings.value("geometry").toByteArray());
  font(settings.value("heading").toString());
  setZoom(settings.value("zoom", 100).toInt());
  title();
  indexScenes();
  edit->setFocus();
}
void Window::title() {
  setWindowTitle(
      (path.isEmpty() ? QString("Unbenannt") : QFileInfo(path).fileName()) +
      "[*] — STROMSCRIPT 0.1 DEV");
  setWindowModified(edit->document()->isModified());
}
void Window::search() {
  if (query.isEmpty() || edit->find(query))
    return;
  auto c = edit->textCursor();
  edit->moveCursor(QTextCursor::Start);
  if (!edit->find(query)) {
    edit->setTextCursor(c);
    statusBar()->showMessage("Kein Treffer", 3000);
  }
}
void Window::font(QString file) {
  QString family;
  if (!file.isEmpty()) {
    auto list = QFontDatabase::applicationFontFamilies(
        QFontDatabase::addApplicationFont(file));
    if (list.isEmpty()) {
      statusBar()->showMessage(
          "Schrift nicht verfügbar. Courier Prime wird verwendet.", 5000);
      file.clear();
    } else
      family = list.first();
  }
  settings.setValue("heading", file);
  edit->setHeading(family);
}
void Window::setZoom(int v) {
  zoom = qBound(70, v, 180);
  edit->scale(zoom);
  edit->setMaximumWidth(edit->lineWrapColumnOrWidth() +
                        edit->verticalScrollBar()->sizeHint().width());
  magnification->setText(QString::number(zoom) + " %");
  updateState();
}
void Window::updateState() {
  auto c = edit->textCursor();
  element->setCurrentIndex(Editor::kind(c.block()));
  int i = scenes->count() - 1;
  while (i >= 0 && scenes->item(i)->data(Qt::UserRole).toInt() > c.position())
    --i;
  scenes->setCurrentRow(i);
  auto h = edit->document()->pageSize().height();
  int y = edit->cursorRect().top() + edit->verticalScrollBar()->value();
  position->setText(QString("Seite %1     ·     %2")
                        .arg(h > 0 ? 1 + int(y / h) : 1)
                        .arg(element->currentText()));
}
void Window::indexScenes() {
  scenes->clear();
  for (auto b = edit->document()->begin(); b.isValid(); b = b.next())
    if (Editor::kind(b) == Scene) {
      auto name = b.text().simplified();
      if (name.isEmpty())
        name = "Neue Szene";
      auto item =
          new QListWidgetItem(QString("%1    %2")
                                  .arg(scenes->count() + 1, 2, 10, QChar('0'))
                                  .arg(name),
                              scenes);
      item->setData(Qt::UserRole, b.position());
      item->setToolTip(name);
    }
  updateState();
}
void Window::navigate(int row) {
  if (refresh.isActive())
    indexScenes();
  if (auto item = scenes->item(row)) {
    auto c = edit->textCursor();
    c.setPosition(item->data(Qt::UserRole).toInt());
    edit->setTextCursor(c);
    edit->ensureCursorVisible();
    edit->setFocus();
  }
}
void Window::focusMode() {
  focused = !focused;
  bar->setVisible(!focused);
  menuBar()->setVisible(!focused);
  statusBar()->setVisible(!focused);
  scenes->parentWidget()->setVisible(!focused && nav->isChecked());
  edit->setFocus();
  edit->ensureCursorVisible();
}
QString Window::backup() {
  if (!edit->document()->isModified())
    return {};
  if (recovery.isEmpty())
    recovery = folder() + "/" + uid() + ".stromscript";
  return edit->snapshot().save(recovery);
}
void Window::recover() {
  QDir dir(folder());
  auto files = dir.entryInfoList({"*.stromscript"}, QDir::Files, QDir::Time);
  if (!files.isEmpty() &&
      QMessageBox::question(this, "Wiederherstellung",
                            "Letzte lokale Sicherung öffnen?\n" +
                                files.first().lastModified().toString()) ==
          QMessageBox::Yes)
    load(files.first().absoluteFilePath(), true);
}
bool Window::save(bool as) {
  QString dest = path;
  if (as || path.isEmpty()) {
    dest = QFileDialog::getSaveFileName(this, "Speichern unter", path, filter);
    if (dest.isEmpty())
      return false;
    if (!dest.endsWith(".stromscript", Qt::CaseInsensitive)) {
      dest += ".stromscript";
      if (QFile::exists(dest) &&
          QMessageBox::question(this, "Speichern", dest + " ersetzen?") !=
              QMessageBox::Yes)
        return false;
    }
  }
  auto error = edit->snapshot().save(dest);
  if (!error.isEmpty()) {
    QMessageBox::critical(this, "Speichern fehlgeschlagen", error);
    return false;
  }
  path = dest;
  edit->document()->setModified(false);
  title();
  if (!recovery.isEmpty() && recovery != dest)
    QFile::remove(recovery);
  recovery.clear();
  return true;
}
bool Window::leave() {
  if (edit->document()->isModified()) {
    auto answer = QMessageBox::warning(
        this, "Änderungen", "Änderungen speichern?",
        QMessageBox::Save | QMessageBox::Discard | QMessageBox::Cancel,
        QMessageBox::Save);
    if (answer == QMessageBox::Cancel)
      return false;
    if (answer == QMessageBox::Save)
      return save();
  }
  if (!recovery.isEmpty())
    QFile::remove(recovery);
  recovery.clear();
  return true;
}
void Window::load(QString file, bool recovered) {
  if (file.isEmpty())
    return;
  Script s;
  auto error = s.load(file);
  if (!error.isEmpty()) {
    QMessageBox::critical(this, "Öffnen fehlgeschlagen", error);
    return;
  }
  if (!leave())
    return;
  path = recovered ? QString() : file;
  edit->restore(s);
  edit->document()->setModified(recovered);
  title();
  indexScenes();
}
void Window::closeEvent(QCloseEvent *e) {
  if (!leave()) {
    e->ignore();
    return;
  }
  settings.setValue("geometry", saveGeometry());
  settings.setValue("zoom", zoom);
  settings.setValue("navigator", nav->isChecked());
  e->accept();
}
