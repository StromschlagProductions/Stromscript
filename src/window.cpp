#include "window.h"
#include "contracts.h"
#include "import.h"
#include "project.h"
#include <QtPrintSupport>
namespace {
class SceneDelegate final : public QStyledItemDelegate {
  QListWidget *list;
  static std::unique_ptr<QTextLayout> layout(QString text, QFont font,
                                             double width) {
    auto result = std::make_unique<QTextLayout>(text, font);
    QTextOption option;
    option.setWrapMode(QTextOption::WrapAtWordBoundaryOrAnywhere);
    result->setTextOption(option);
    result->beginLayout();
    double y = 0;
    for (;;) {
      auto line = result->createLine();
      if (!line.isValid())
        break;
      line.setLineWidth(qMax(30., width));
      line.setPosition({0, y});
      y += line.height();
    }
    result->endLayout();
    return result;
  }

public:
  explicit SceneDelegate(QListWidget *view)
      : QStyledItemDelegate(view), list(view) {}
  QSize sizeHint(const QStyleOptionViewItem &option,
                 const QModelIndex &index) const override {
    QStyleOptionViewItem styled(option);
    initStyleOption(&styled, index);
    auto font = styled.font;
    font.setBold(true);
    auto title = layout(index.data(Qt::UserRole + 1).toString(), font,
                        list->viewport()->width() - 44);
    auto meta = styled.font;
    meta.setBold(false);
    meta.setPixelSize(11);
    return {list->viewport()->width(), qCeil(title->boundingRect().height()) +
                                           QFontMetrics(meta).height() + 15};
  }
  void paint(QPainter *painter, const QStyleOptionViewItem &option,
             const QModelIndex &index) const override {
    QStyleOptionViewItem styled(option);
    initStyleOption(&styled, index);
    styled.text.clear();
    auto style = styled.widget ? styled.widget->style() : QApplication::style();
    style->drawControl(QStyle::CE_ItemViewItem, &styled, painter,
                       styled.widget);
    painter->save();
    painter->setClipRect(option.rect);
    auto font = styled.font;
    font.setBold(true);
    auto title = layout(index.data(Qt::UserRole + 1).toString(), font,
                        option.rect.width() - 44);
    painter->setPen(option.state & QStyle::State_Selected ? QColor("#206957")
                                                          : QColor("#14272D"));
    title->draw(painter, {double(option.rect.left() + 34),
                          double(option.rect.top() + 6)});
    auto meta = styled.font;
    meta.setBold(false);
    meta.setPixelSize(11);
    painter->setFont(meta);
    painter->setPen(QColor("#666666"));
    painter->drawText(option.rect.adjusted(8, 6, -8, -6),
                      Qt::AlignLeft | Qt::AlignTop,
                      index.data(Qt::UserRole + 3).toString());
    painter->drawText(
        QRectF(option.rect.left() + 34,
               option.rect.top() + 10 + title->boundingRect().height(),
               option.rect.width() - 44, QFontMetrics(meta).height() + 2),
        Qt::AlignLeft | Qt::AlignTop, index.data(Qt::UserRole + 2).toString());
    painter->restore();
  }
};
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
  workspaceFileName =
      settings
          .value("workspaceFile04",
                 QFileInfo(folder()).dir().filePath("workspace04.json"))
          .toString();
  resize(1190, 850);
  QFont ui(QApplication::font());
#ifndef Q_OS_WIN
  ui.setFamily("sans-serif");
#endif
  ui.setPixelSize(14);
  setFont(ui);
  setStyleSheet(R"(
 QMainWindow,#desk {background:#E8EAEC;color:#14272D}
 QMenuBar,QMenu,QToolBar,QStatusBar {background:#F5F7F6;color:#14272D}
 QMenuBar {padding:4px 12px}
 QMenuBar::item {padding:5px 11px}
 QMenuBar::item:selected,QMenu::item:selected,QToolButton:hover {background:#D4E5DF}
 QToolBar {spacing:4px;padding:3px 10px;border:0}
 QToolButton {padding:4px;border:0;border-radius:4px;min-width:20px;min-height:20px}
 QToolBar::separator {width:12px}
 QComboBox {background:#fafafa;color:#14272D;padding:3px 8px;border:1px solid #d2d3d5;border-radius:4px;min-height:18px}
 QStatusBar {padding:3px 14px;font-size:12px} QStatusBar::item {border:0}
 #scenes {background:#F2F4F3;border:0;color:#44464b;outline:none}
 #scenes::item {padding:8px 10px}
 #scenes::item:selected {background:#D4E5DF;color:#14272D}
 #navigator {background:#F2F4F3}
 #heading {padding:10px 12px;color:#66686d;font-size:12px;font-weight:600;letter-spacing:2px}
 QSplitter::handle {background:#E8EAEC;width:5px}
 )");
  auto desk = new QWidget;
  desk->setObjectName("desk");
  setCentralWidget(desk);
  auto layout = new QHBoxLayout(desk);
  layout->setContentsMargins(0, 0, 0, 0);
  layout->setSpacing(0);
  splitter = new QSplitter;
  splitter->setObjectName("workspace-splitter");
  layout->addWidget(splitter);
  edit = new Editor;
  auto pageHost = new QWidget;
  auto page = new QVBoxLayout(pageHost);
  page->setContentsMargins(0, 0, 0, 0);
  page->setSpacing(0);
  tabs = new QTabBar;
  tabs->setMovable(true);
  tabs->setTabsClosable(true);
  tabs->setExpanding(false);
  page->addWidget(tabs);
  pages = new QStackedWidget;
  page->addWidget(pages);
  canvas = new ZoomView(edit);
  canvas->zoomChanged = [this](int v) { setZoom(v); };
  edit->zoomHandler = canvas->zoomChanged;
  pages->addWidget(canvas);
  splitter->addWidget(pageHost);
  auto panel = new QWidget;
  panel->setObjectName("navigator");
  panel->setMinimumWidth(160);
  panel->setMaximumWidth(420);
  auto column = new QVBoxLayout(panel);
  column->setContentsMargins(0, 0, 0, 0);
  column->setSpacing(0);
  sidebarSplitter = new QSplitter(Qt::Vertical);
  column->addWidget(sidebarSplitter);
  auto upper = new QWidget;
  auto upperLayout = new QVBoxLayout(upper);
  upperLayout->setContentsMargins(5, 2, 5, 2);
  upperLayout->setSpacing(1);
  auto upperToggle = new QToolButton;
  upperToggle->setText("Format · Rollen · Schauplätze");
  upperToggle->setCheckable(true);
  upperToggle->setChecked(settings.value("sidebarTools04", true).toBool());
  upperLayout->addWidget(upperToggle);
  auto helpers = new QTabWidget;
  upperLayout->addWidget(helpers);
  helpers->setVisible(upperToggle->isChecked());
  sideKinds = new QListWidget;
  roleIndex = new QListWidget;
  locations = new QListWidget;
  helpers->addTab(sideKinds, "Format");
  helpers->addTab(roleIndex, "Rollen");
  helpers->addTab(locations, "Orte");
  for (auto kind : writingKinds()) {
    auto item = new QListWidgetItem(rules[kind].label, sideKinds);
    item->setData(Qt::UserRole, int(kind));
  }
  connect(sideKinds, &QListWidget::itemClicked, this,
          [this](QListWidgetItem *item) {
            edit->change(Kind(item->data(Qt::UserRole).toInt()));
          });
  connect(upperToggle, &QToolButton::toggled, this,
          [this, helpers, upper](bool visible) {
            helpers->setVisible(visible);
            upper->setMaximumHeight(visible ? QWIDGETSIZE_MAX : 28);
            settings.setValue("sidebarTools04", visible);
            if (!visible)
              sidebarSplitter->setSizes({28, 700});
            else
              sidebarSplitter->setSizes({120, 600});
          });
  if (!upperToggle->isChecked())
    upper->setMaximumHeight(28);
  auto scenePane = new QWidget;
  auto sceneColumn = new QVBoxLayout(scenePane);
  sceneColumn->setContentsMargins(0, 0, 0, 0);
  sceneColumn->setSpacing(0);
  sidebarSplitter->addWidget(upper);
  sidebarSplitter->addWidget(scenePane);
  sidebarSplitter->setSizes({120, 700});
  sidebarSplitter->restoreState(settings.value("sidebarSplit04").toByteArray());
  auto label = new QLabel("SZENEN");
  label->setObjectName("heading");
  sceneColumn->addWidget(label);
  scenes = new QListWidget;
  scenes->setObjectName("scenes");
  scenes->setItemDelegate(new SceneDelegate(scenes));
  scenes->setResizeMode(QListView::Adjust);
  scenes->setUniformItemSizes(false);
  scenes->setWordWrap(true);
  scenes->setTextElideMode(Qt::ElideNone);
  scenes->setHorizontalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
  sceneColumn->addWidget(scenes);
  splitter->addWidget(panel);
  splitter->setStretchFactor(0, 1);
  splitter->setStretchFactor(1, 0);
  splitter->setSizes({1100, 224});
  splitter->restoreState(settings.value("splitter03").toByteArray());
  connect(scenes, &QListWidget::itemClicked, this,
          [this] { navigate(scenes->currentRow()); });
  connect(scenes, &QListWidget::itemActivated, this,
          [this] { navigate(scenes->currentRow()); });
  connect(locations, &QListWidget::itemClicked, this,
          [this](QListWidgetItem *item) {
            auto c = edit->textCursor();
            c.setPosition(item->data(Qt::UserRole).toInt());
            edit->setTextCursor(c);
            edit->ensureCursorVisible();
            edit->setFocus();
          });
  connect(roleIndex, &QListWidget::itemActivated, this,
          [this](QListWidgetItem *item) {
            for (auto b = edit->document()->begin(); b.isValid(); b = b.next())
              if (Editor::kind(b) == Role &&
                  key(b.text()) == key(item->text())) {
                auto c = edit->textCursor();
                c.setPosition(b.position());
                edit->setTextCursor(c);
                edit->ensureCursorVisible();
                edit->setFocus();
                break;
              }
          });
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
  bar->setToolButtonStyle(Qt::ToolButtonIconOnly);
  auto file = menu("&Datei");
  bar->addAction(
      action(file, "Neu", QKeySequence::New, [this] { newDocument(); }));
  bar->addAction(action(file, "Öffnen", QKeySequence::Open, [this] {
    load(QFileDialog::getOpenFileName(
        this, "Öffnen", {},
        filter + ";;Fade In (*.fadein);;Fountain (*.fountain);;Final Draft "
                 "(*.fdx);;Klartext (*.txt)"));
  }));
  bar->addAction(
      action(file, "Speichern", QKeySequence::Save, [this] { save(); }));
  action(file, "Speichern unter …", QKeySequence::SaveAs,
         [this] { save(true); });
  auto imports = file->addMenu("Importieren");
  for (const auto &[label, extension] :
       QList<QPair<QString, QString>>{{"Fade In", "fadein"},
                                      {"Fountain", "fountain"},
                                      {"Final Draft", "fdx"},
                                      {"Klartext", "txt"}})
    action(
        imports, label + " (." + extension + ") …", {},
        [this, label, extension] {
          load(QFileDialog::getOpenFileName(this, "Importieren: " + label, {},
                                            label + " (*." + extension + ")"));
        });
  action(file, "Sicherung öffnen …", {}, [this] {
    load(QFileDialog::getOpenFileName(this, "Sicherung", folder(), filter),
         true);
  });
  action(file, "Fountain exportieren …", {}, [this] {
    auto dest = QFileDialog::getSaveFileName(this, "Fountain exportieren", {},
                                             "Fountain (*.fountain)");
    if (dest.isEmpty())
      return;
    if (!dest.endsWith(".fountain", Qt::CaseInsensitive))
      dest += ".fountain";
    QSaveFile file(dest);
    auto bytes = richFountain(edit->snapshot()).toUtf8();
    if (!file.open(QIODevice::WriteOnly) || file.write(bytes) != bytes.size() ||
        !file.commit())
      QMessageBox::warning(this, "Fountain", "Export fehlgeschlagen.");
  });
  file->addSeparator();
  action(file, "Beenden", QKeySequence("Ctrl+Q"), [this] { close(); });
  bar->addSeparator();
  bar->addAction(
      action(file, "Drucken …", QKeySequence::Print, [this] { output(0); }));
  action(file, "Druckvorschau …", {}, [this] { output(1); });
  bar->addAction(action(file, "PDF exportieren …", {}, [this] { output(2); }));
  auto modify = menu("&Bearbeiten");
  bar->addAction(action(modify, "Rückgängig", QKeySequence::Undo,
                        [this] { edit->undo(); }));
  bar->addAction(action(modify, "Wiederholen", QKeySequence::Redo,
                        [this] { edit->redo(); }));
  modify->addSeparator();
  action(modify, "Ausschneiden", QKeySequence::Cut, [this] { edit->cut(); });
  action(modify, "Kopieren", QKeySequence::Copy, [this] { edit->copy(); });
  action(modify, "Einfügen", QKeySequence::Paste, [this] { edit->paste(); });
  action(modify, "Alles auswählen", QKeySequence::SelectAll,
         [this] { edit->selectAll(); });
  bar->addAction(action(modify, "Suchen …", QKeySequence::Find, [this] {
    query = QInputDialog::getText(this, "Suchen", "Suchtext", QLineEdit::Normal,
                                  query);
    search();
  }));
  action(modify, "Weitersuchen", QKeySequence("F3"), [this] { search(); });
  action(modify, "Im aktuellen Format einfügen", QKeySequence("Ctrl+Alt+V"),
         [this] { edit->pasteMode(false); });
  auto fountainMenu = modify->addMenu("Fountain");
  action(fountainMenu, "Als Fountain kopieren", QKeySequence("Ctrl+Shift+C"),
         [this] { edit->copyFountain(); });
  action(fountainMenu, "Als Fountain einfügen", QKeySequence("Ctrl+Shift+V"),
         [this] { edit->pasteMode(true); });
  auto doc = menu("&Dokument");
  bar->addSeparator();
  element = new QComboBox;
  element->setMinimumWidth(140);
  auto kinds = writingKinds();
  for (int n = 0; n < kinds.size(); ++n) {
    auto k = kinds[n];
    element->addItem(rules[k].label, int(k));
    action(doc, rules[k].label, QString("Ctrl+%1").arg(n + 1),
           [this, k] { edit->change(k); });
  }
  bar->addWidget(element);
  connect(element, &QComboBox::activated, this,
          [this](int i) { edit->change(Kind(element->itemData(i).toInt())); });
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
  auto under = action(format, "Unterstreichen", QKeySequence("Ctrl+U"),
                      [this] { edit->underline(); });
  bar->addAction(under);
  auto profiles = new QComboBox;
  profileSelector = profiles;
  profiles->addItems({"CALVARIA Classic", "KADAITCHA Compact"});
  bar->addWidget(profiles);
  connect(profiles, &QComboBox::activated, this, [this](int n) {
    auto p =
        n < 3
            ? Profile::preset(n)
            : Profile::fromJson(settings.value("customProfile").toJsonObject());
    p.heading = edit->profile.heading;
    p.cast = edit->profile.cast;
    useProfile(p);
    settings.setValue("profile", p.json());
  });
  action(format, "Layoutprofil bearbeiten …", {}, [this] { profileOptions(); });
  action(format, "Gespeichertes eigenes Profil laden", {}, [this] {
    auto o = settings.value("customProfile").toJsonObject();
    if (!o.isEmpty())
      useProfile(Profile::fromJson(o));
  });
  auto cast = action(format, "Szenenbesetzung anzeigen", {}, [this] {
    auto p = edit->profile;
    p.cast = !p.cast;
    useProfile(p);
    settings.setValue("profile", p.json());
  });
  cast->setCheckable(true);
  auto tools = menu("&Werkzeuge");
  action(format, "Formatfarben …", {}, [this] { colorDialog(edit, this); });
  auto castingAction = action(tools, "Rollen & Casting …", {}, [this] {
    castingDialog(edit, this);
    indexScenes();
  });
  auto coverAction = action(tools, "Titelblatt gestalten …", {}, [this] {
    coverDialog(edit, this);
    canvas->refreshCover();
  });
  auto reportAction =
      action(tools, "Berichte …", {}, [this] { reportDialog(edit, this); });
  bar->addSeparator();
  for (auto pair :
       QList<QPair<QAction *, QString>>{{castingAction, "casting"},
                                        {coverAction, "cover"},
                                        {reportAction, "reports"}}) {
    QIcon icon(":/shared/icons/" + pair.second + ".svg");
    if (icon.isNull()) {
      QPixmap image(24, 24);
      image.fill(Qt::transparent);
      QPainter painter(&image);
      painter.setRenderHint(QPainter::Antialiasing);
      painter.setPen(
          QPen(QColor(pair.second == "casting" ? "#206957" : "#14272D"), 1.5));
      if (pair.second == "casting") {
        painter.drawEllipse(QRectF(5, 3, 7, 7));
        painter.drawArc(QRectF(2, 12, 14, 14), 0, 180 * 16);
        painter.drawArc(QRectF(13, 3, 7, 7), -90 * 16, 180 * 16);
        painter.drawArc(QRectF(14, 13, 9, 10), 0, 90 * 16);
      } else {
        painter.drawRect(4, 3, 16, 18);
        if (pair.second == "cover") {
          painter.drawLine(8, 8, 16, 8);
          painter.drawLine(8, 12, 13, 12);
          painter.drawLine(8, 17, 16, 17);
        } else {
          painter.drawLine(8, 17, 8, 13);
          painter.drawLine(12, 17, 12, 7);
          painter.drawLine(16, 17, 16, 10);
        }
      }
      painter.end();
      icon = QIcon(image);
    }
    pair.first->setIcon(icon);
    pair.first->setToolTip(pair.first->text());
    bar->addAction(pair.first);
  }

  auto reportMenu = menu("&Berichte");
  action(reportMenu, "Rollen, Takes und Szenen …", {},
         [this] { reportDialog(edit, this); });
  action(reportMenu, "Rollenskript als PDF …", {}, [this] { output(3); });
  action(reportMenu, "Sprecherskript als PDF …", {}, [this] { output(5); });
  action(reportMenu, "Ausgewählte Szenen als PDF …", {}, [this] { output(4); });
  action(tools, "Lokale Überschriftenschrift …", {}, [this] {
    auto f = QFileDialog::getOpenFileName(this, "Schrift wählen", {},
                                          "Schriftarten (*.ttf *.otf)");
    if (!f.isEmpty())
      font(f);
  });
  action(tools, "Courier Prime für Überschriften", {}, [this] { font({}); });
  auto view = menu("&Ansicht");
  action(view, "Titelblatt im Editor ein-/ausblenden", {}, [this] {
    canvas->coverVisible = !canvas->coverVisible;
    canvas->refreshCover();
  });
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
        "Audio Drama Writing Studio · 0.4.1 DEV\nStromschlag "
        "Productions\n\nEnter folgt dem Kontext. Tab wechselt das Element oder "
        "übernimmt eine Rolle. Umschalt+Enter fügt einen Zeilenwechsel ein. "
        "F11 schaltet den Fokusmodus um.\n\nQt 6 (LGPLv3) · Courier Prime (SIL "
        "OFL 1.1)");
  });
  position = new QLabel;
  position->setToolTip("Vorläufiges, nicht kalibriertes Spielzeitmodell. Siehe "
                       "Berichte und Dokumentation.");
  statusBar()->addWidget(position);

  magnification = new QLabel;
  zoomInput = new QSpinBox;
  zoomInput->setRange(50, 300);
  zoomInput->setSuffix(" %");
  zoomInput->setSingleStep(10);
  zoomInput->setAccessibleName("Zoom");
  auto minus = new QToolButton;
  minus->setText("−");
  minus->setToolTip("Verkleinern");
  connect(minus, &QToolButton::clicked, this, [this] { setZoom(zoom - 10); });
  auto plus = new QToolButton;
  plus->setText("+");
  plus->setToolTip("Vergrößern");
  connect(plus, &QToolButton::clicked, this, [this] { setZoom(zoom + 10); });
  statusBar()->addPermanentWidget(minus);
  statusBar()->addPermanentWidget(zoomInput);
  statusBar()->addPermanentWidget(plus);
  connect(zoomInput, &QSpinBox::valueChanged, this,
          [this](int v) { setZoom(v); });

  refresh.setSingleShot(true);

  connect(&refresh, &QTimer::timeout, this, &Window::indexScenes);

  auto timer = new QTimer(this);
  connect(timer, &QTimer::timeout, this, [this] {
    auto error = saveWorkspace();
    if (!error.isEmpty())
      statusBar()->showMessage("Sicherung fehlgeschlagen: " + error, 20000);
  });
  timer->start(30000);
  restoreGeometry(settings.value("geometry").toByteArray());
  auto saved = settings.value("profile").toJsonObject();
  if (!saved.isEmpty())
    useProfile(Profile::fromJson(saved));
  cast->setChecked(edit->profile.cast);
  font(settings.value("heading").toString());
  setZoom(settings.value("zoom02", 150).toInt());
  int index = edit->profile.compact            ? 1
              : edit->profile.name == "Hybrid" ? 2
                                               : 0;
  profiles->setCurrentIndex(index);
  const QMap<QString, QString> icons = {
      {"Neu", "document-new"},
      {"Öffnen", "document-open"},
      {"Speichern", "document-save"},
      {"Drucken …", "document-print"},
      {"PDF exportieren …", "PDF"},
      {"Rückgängig", "edit-undo"},
      {"Wiederholen", "edit-redo"},
      {"Fett", "format-text-bold"},
      {"Kursiv", "format-text-italic"},
      {"Unterstreichen", "format-text-underline"},
      {"Fokus", "view-fullscreen"},
      {"Suchen …", "edit-find"}};
  for (auto a : bar->actions())
    if (icons.contains(a->text())) {
      QString symbol = icons[a->text()];
      const QMap<QString, QString> files = {{"Neu", "new"},
                                            {"Öffnen", "open"},
                                            {"Speichern", "save"},
                                            {"Rückgängig", "undo"},
                                            {"Wiederholen", "redo"},
                                            {"Drucken …", "print"},
                                            {"PDF exportieren …", "pdf"},
                                            {"Fokus", "focus"},
                                            {"Fett", "bold"},
                                            {"Kursiv", "italic"},
                                            {"Unterstreichen", "underline"},
                                            {"Suchen …", "search"}};
      QIcon icon(":/shared/icons/" + files.value(a->text()) + ".svg");
      if (icon.isNull()) {
        QPixmap pix(24, 24);
        pix.fill(Qt::transparent);
        QPainter painter(&pix);
        painter.setRenderHint(QPainter::Antialiasing);
        painter.setPen(QPen(QColor("#36363a"), 1.5, Qt::SolidLine, Qt::RoundCap,
                            Qt::RoundJoin));
        auto line = [&](int a, int b, int c, int d) {
          painter.drawLine(a, b, c, d);
        };
        if (a->text() == "Neu") {
          painter.drawRect(5, 3, 14, 18);
          line(9, 12, 15, 12);
          line(12, 9, 12, 15);
        } else if (a->text() == "Öffnen") {
          painter.drawRoundedRect(3, 8, 18, 12, 1, 1);
          line(3, 8, 3, 5);
          line(3, 5, 10, 5);
          line(10, 5, 13, 8);
        } else if (a->text() == "Speichern") {
          painter.drawRect(4, 3, 16, 18);
          painter.drawRect(8, 3, 8, 6);
          painter.drawRect(8, 14, 8, 7);
        } else if (a->text() == "Drucken …") {
          painter.drawRect(3, 8, 18, 10);
          painter.drawRect(7, 3, 10, 5);
          painter.drawRect(7, 14, 10, 7);
        } else if (a->text() == "Suchen …") {
          painter.drawEllipse(4, 3, 12, 12);
          line(14, 14, 21, 21);
        } else if (a->text() == "Fokus") {
          line(3, 9, 3, 3);
          line(3, 3, 9, 3);
          line(15, 3, 21, 3);
          line(21, 3, 21, 9);
          line(21, 15, 21, 21);
          line(21, 21, 15, 21);
          line(9, 21, 3, 21);
          line(3, 21, 3, 15);
        } else if (a->text() == "Rückgängig" || a->text() == "Wiederholen") {
          bool redo = a->text() == "Wiederholen";
          if (redo) {
            painter.translate(24, 0);
            painter.scale(-1, 1);
          }
          painter.drawArc(5, 6, 15, 14, 0, 180 * 16);
          line(5, 13, 5, 5);
          line(5, 13, 12, 13);
        } else {
          QFont font("sans-serif");
          font.setPixelSize(a->text() == "PDF exportieren …" ? 9 : 18);
          font.setBold(a->text() == "Fett");
          font.setItalic(a->text() == "Kursiv");
          font.setUnderline(a->text() == "Unterstreichen");
          painter.setFont(font);
          painter.drawText(pix.rect(), Qt::AlignCenter,
                           a->text() == "PDF exportieren …" ? "PDF"
                           : a->text() == "Fett"            ? "B"
                           : a->text() == "Kursiv"          ? "I"
                                                            : "U");
        }
        icon = QIcon(pix);
      }
      a->setIcon(icon);
      a->setToolTip(a->text() + " " + a->shortcut().toString());
    }
  sessions.append({edit, canvas, {}, {}, zoom});
  connectEditor(edit);
  tabs->addTab("Unbenannt");
  connect(tabs, &QTabBar::currentChanged, this, &Window::switchDocument);
  connect(tabs, &QTabBar::tabMoved, this, [this](int from, int to) {
    captureSession();
    sessions.move(from, to);
    currentSession = tabs->currentIndex();
    saveWorkspace();
  });
  connect(tabs, &QTabBar::tabCloseRequested, this, [this](int index) {
    switchDocument(index);
    if (!leave())
      return;
    if (sessions.size() == 1)
      newDocument();
    auto closed = sessions.takeAt(index);
    {
      QSignalBlocker block(tabs);
      tabs->removeTab(index);
    }
    pages->removeWidget(closed.view);
    closed.view->deleteLater();
    currentSession = -1;
    switchDocument(qMin(index, int(sessions.size() - 1)));
    saveWorkspace();
  });
  action(doc, "Nächstes Dokument", QKeySequence("Ctrl+Tab"), [this] {
    tabs->setCurrentIndex((tabs->currentIndex() + 1) % tabs->count());
  });
  action(doc, "Vorheriges Dokument", QKeySequence("Ctrl+Shift+Tab"), [this] {
    tabs->setCurrentIndex((tabs->currentIndex() + tabs->count() - 1) %
                          tabs->count());
  });
  auto continuous =
      action(view, "Fortlaufende Ansicht", QKeySequence("Ctrl+Alt+A"), [this] {
        edit->setContinuous(!edit->continuous);
        saveWorkspace();
      });
  continuous->setCheckable(true);
  continuousAction = continuous;
  title();
  indexScenes();
  edit->setFocus();
}
void Window::title() {
  setWindowTitle(
      (path.isEmpty() ? QString("Unbenannt") : QFileInfo(path).fileName()) +
      "[*] — STROMSCRIPT 0.4.1 DEV");
  setWindowModified(edit->document()->isModified());
  if (tabs->count() && currentSession >= 0)
    tabs->setTabText(
        currentSession,
        (path.isEmpty() ? QString("Unbenannt") : QFileInfo(path).fileName()) +
            (edit->document()->isModified() ? " •" : ""));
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
  if (file.isEmpty() && edit->profile.compact) {
    statusBar()->showMessage("KADAITCHA benötigt Bohemian Typewriter.", 12000);
    return;
  }
  QString family;
  if (!file.isEmpty()) {
    auto list = QFontDatabase::applicationFontFamilies(
        QFontDatabase::addApplicationFont(file));
    QRawFont raw(file, 16);
    bool valid =
        !list.isEmpty() &&
        (edit->profile.name == "Hybrid" ||
         list.first().contains("Bohemian Typewriter", Qt::CaseInsensitive));
    for (QChar c : QString("ÄÖÜäöüß"))
      valid = valid && raw.supportsCharacter(c);
    if (!valid) {
      statusBar()->showMessage(
          "Bohemian Typewriter mit deutschen Umlauten erforderlich.", 12000);
      return;
    } else
      family = list.first();
  }
  settings.setValue("heading", file);
  edit->setHeading(family);
}
void Window::setZoom(int v) {
  zoom = qBound(50, v, 300);
  canvas->scaleTo(zoom);
  QSignalBlocker block(zoomInput);
  zoomInput->setValue(zoom);
  updateState();
}

void Window::updateState() {
  auto c = edit->textCursor();
  while (element->count() > writingKinds().size())
    element->removeItem(element->count() - 1);
  auto currentKind = Editor::kind(c.block());
  int currentTypeIndex = element->findData(int(currentKind));
  if (currentTypeIndex < 0) {
    element->addItem(rules[currentKind].label + " (Altbestand)",
                     int(currentKind));
    currentTypeIndex = element->count() - 1;
    if (auto model = qobject_cast<QStandardItemModel *>(element->model()))
      model->item(currentTypeIndex)->setEnabled(false);
  }
  element->setCurrentIndex(currentTypeIndex);
  int i = scenes->count() - 1;
  while (i >= 0 && scenes->item(i)->data(Qt::UserRole).toInt() > c.position())
    --i;
  scenes->setCurrentRow(i);
  if (edit->missingFont) {
    position->setText("Bohemian Typewriter fehlt");
    return;
  }
  auto h = edit->document()->pageSize().height();
  int y = edit->cursorRect().top() + edit->verticalScrollBar()->value();
  position->setText(QString("Seite %1     ·     %2")
                        .arg(h > 0 ? 1 + int(y / h) : 1)
                        .arg(element->currentText()));
  auto source = edit->snapshot();
  Analysis a(source);
  int words = 0;
  QRegularExpression token("[\\p{L}\\p{N}]+");
  for (const auto &b : source.blocks) {
    auto matches = token.globalMatch(b.text());
    while (matches.hasNext()) {
      matches.next();
      words++;
    }
  }
  int take = 0;
  for (const auto &t : a.takes)
    if (t.block <= c.blockNumber())
      take = t.number;
  int pageCount = edit->document()->pageCount(),
      currentPage = h > 0 ? 1 + int(y / h) : 1;
  if (edit->continuous && statusProjection) {
    pageCount = statusProjection->pageCount();
    auto b = statusProjection->findBlockByNumber(c.blockNumber());
    if (b.isValid()) {
      auto line = b.layout()->lineForTextPosition(
          qMin(c.positionInBlock(), b.length() - 1));
      currentPage =
          int((b.layout()->position().y() + line.y()) / (297 * unitsPerMm)) + 1;
    }
  }
  position->setText(
      QString("Seite %1/%2 · Szene %3/%4 · Take %5/%6 · %7 Wörter · %8")
          .arg(currentPage)
          .arg(pageCount)
          .arg(a.sceneNumber.value(c.blockNumber()))
          .arg(scenes->count())
          .arg(take)
          .arg(a.takes.size())
          .arg(words)
          .arg(edit->document()->isModified() ? "Geändert" : "Gespeichert"));
}
void Window::indexScenes() {
  scenes->clear();
  roleIndex->clear();
  locations->clear();
  auto script = edit->snapshot();
  Analysis analysis(script);
  statusProjection = outputDocument(script, edit->profile);
  auto registry =
      script.extras.value("project").toObject().value("roles").toObject();
  QSet<QString> ids;
  for (const auto &b : script.blocks)
    if (b.kind == Role && !key(b.text()).isEmpty()) {
      auto id = script.roles.value(key(b.text()));
      if (!ids.contains(id)) {
        roleIndex->addItem(b.text());
        ids.insert(id);
      }
    }
  for (auto id : registry.keys())
    if (!ids.contains(id))
      roleIndex->addItem(registry[id].toObject()["name"].toString());
  for (auto b = edit->document()->begin(); b.isValid(); b = b.next())
    if (Editor::kind(b) == Scene) {
      auto name = b.text().simplified().toUpper();
      if (name.isEmpty())
        name = "Neue Szene";
      auto item =
          new QListWidgetItem(QString("%1    %2")
                                  .arg(scenes->count() + 1, 2, 10, QChar('0'))
                                  .arg(name),
                              scenes);
      item->setData(Qt::UserRole, b.position());
      auto start = statusProjection->findBlockByNumber(b.blockNumber());
      auto last = start;
      for (auto next = start.next();
           next.isValid() && Editor::kind(next) != Scene; next = next.next())
        last = next;
      int firstPage = int(statusProjection->documentLayout()
                              ->blockBoundingRect(start)
                              .top() /
                          (297 * unitsPerMm)) +
                      1;
      int endPage = int((statusProjection->documentLayout()
                             ->blockBoundingRect(last)
                             .bottom() -
                         1) /
                        (297 * unitsPerMm)) +
                    1;
      item->setText(item->text() + QString("\n       S. %1–%2 · %3 S.")
                                       .arg(firstPage)
                                       .arg(endPage)
                                       .arg(endPage - firstPage + 1));
      item->setData(Qt::UserRole + 1, name.toUpper());
      item->setData(Qt::UserRole + 2, QString("S. %1–%2 · %3 S.")
                                          .arg(firstPage)
                                          .arg(endPage)
                                          .arg(endPage - firstPage + 1));
      item->setData(Qt::UserRole + 3,
                    QString::number(scenes->count()).rightJustified(2, '0'));
      auto font = item->font();
      font.setBold(true);
      item->setFont(font);
      auto location = new QListWidgetItem(name, locations);
      location->setData(Qt::UserRole, b.position());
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
  splitter->widget(1)->setVisible(!focused && nav->isChecked());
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
  QFile workspaceFile(workspaceFileName);
  if (workspaceFile.exists()) {
    auto preserve = [this] {
      workspaceFileName = QFileInfo(folder()).dir().filePath(
          "workspace-recovery-" + uid() + ".json");
    };
    if (!workspaceFile.open(QIODevice::ReadOnly)) {
      preserve();
      QMessageBox::warning(this, "Ablage", workspaceFile.errorString());
      return;
    }
    auto root = QJsonDocument::fromJson(workspaceFile.readAll()).object();
    auto entries = root["documents"].toArray();
    QList<Script> sources;
    for (auto entry : entries) {
      Script source;
      auto error = source.parse(
          QJsonDocument(entry.toObject()["document"].toObject()).toJson());
      if (!error.isEmpty()) {
        preserve();
        QMessageBox::warning(
            this, "Ablage",
            "Lokale Ablage beschädigt. Original bleibt erhalten.");
        return;
      }
      sources << source;
    }
    if (root["version"].toInt() != 4 || sources.isEmpty()) {
      preserve();
      QMessageBox::warning(this, "Ablage", "Unbekannte lokale Ablage.");
      return;
    }
    for (int i = 0; i < sources.size(); i++) {
      auto entry = entries[i].toObject();
      if (i == 0) {
        edit->restore(sources[i]);
        path = entry["file"].toString();
      } else
        newDocument(sources[i], entry["file"].toString());
      auto profile = Profile::fromJson(entry["profile"].toObject());

      useProfile(profile);
      setZoom(entry["zoom"].toInt(150));
      edit->setContinuous(entry["continuous"].toBool());
      canvas->coverVisible = entry.value("coverVisible").toBool(true);
      canvas->refreshCover();
      auto c = edit->textCursor();
      c.setPosition(qBound(0, entry["cursor"].toInt(),
                           edit->document()->characterCount() - 1));
      edit->setTextCursor(c);
      edit->verticalScrollBar()->setValue(entry["scroll"].toInt());
      edit->document()->setModified(entry["changed"].toBool());
      captureSession();
    }
    switchDocument(qBound(0, root["active"].toInt(), int(sessions.size() - 1)));
    title();
    indexScenes();
    return;
  }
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
  auto project = edit->extras.value("project").toObject();
  auto layout = project.value("layout").toObject();
  layout["nativeProfile"] = edit->profile.json();
  layout["profile"] = edit->profile.compact            ? "compact"
                      : edit->profile.name == "Hybrid" ? "hybrid"
                                                       : "classic";
  project["layout"] = layout;
  edit->extras["project"] = project;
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
  QFile input(file);
  if (!input.open(QIODevice::ReadOnly)) {
    QMessageBox::critical(this, "Öffnen fehlgeschlagen", input.errorString());
    return;
  }
  auto imported = importScript(input.readAll(), QFileInfo(file).suffix());
  if (!imported.error.isEmpty()) {
    QMessageBox::critical(this, "Öffnen fehlgeschlagen", imported.error);
    return;
  }
  const bool foreign =
      QFileInfo(file).suffix().compare("stromscript", Qt::CaseInsensitive) != 0;
  newDocument(imported.script, recovered || foreign ? QString() : file);
  edit->document()->setModified(recovered || foreign);
  if (!imported.warnings.isEmpty())
    statusBar()->showMessage(imported.warnings.join(" "), 35000);
  title();
  indexScenes();
}
void Window::closeEvent(QCloseEvent *e) {
  auto error = saveWorkspace();
  if (!error.isEmpty()) {
    QMessageBox::warning(this, "Lokale Ablage", error);
    e->ignore();
    return;
  }
  settings.setValue("geometry", saveGeometry());
  settings.setValue("zoom02", zoom);
  settings.setValue("splitter03", splitter->saveState());
  settings.setValue("sidebarSplit04", sidebarSplitter->saveState());
  settings.setValue("profile", edit->profile.json());
  settings.setValue("navigator", nav->isChecked());
  e->accept();
}

void Window::output(int mode) {
  if (edit->missingFont) {
    QMessageBox::warning(this, "Schrift fehlt",
                         "Bitte zuerst Bohemian Typewriter lokal laden.");
    return;
  }
  auto s = edit->snapshot();
  QString role;
  QSet<int> selected;
  if (mode == 3) {
    QStringList roles;
    Analysis a(s);
    for (auto &t : a.takes)
      if (!roles.contains(t.role))
        roles << t.role;
    bool ok;
    role = QInputDialog::getItem(this, "Rollenskript", "Dialoge hervorheben",
                                 roles, 0, false, &ok);
    if (!ok || role.isEmpty())
      return;
  }
  if (mode == 5) {
    QStringList people = s.speakers.values();
    people.removeDuplicates();
    people.removeAll("");
    people.sort();
    bool ok;
    auto person = QInputDialog::getItem(this, "Sprecherskript", "Sprecher",
                                        people, 0, false, &ok);
    if (!ok || person.isEmpty())
      return;
    QStringList names;
    for (auto it = s.roles.begin(); it != s.roles.end(); ++it)
      if (s.speakers.value(it.value()) == person)
        names << it.key();
    role = names.join('\n');
  }
  if (mode == 4) {
    bool ok;
    auto text = QInputDialog::getText(this, "Szenenauswahl",
                                      "Szenennummern, durch Komma getrennt",
                                      QLineEdit::Normal, {}, &ok);
    if (!ok)
      return;
    Analysis a(s);
    QSet<int> available;
    for (int n : a.sceneNumber)
      available.insert(n);
    for (auto n : text.split(',')) {
      bool valid;
      int id = n.trimmed().toInt(&valid);
      if (!valid || !available.contains(id) || id == 0) {
        QMessageBox::warning(this, "Szenenauswahl", "Ungültige Szenennummer.");
        return;
      }
      selected.insert(id);
    }
  }
  if (mode >= 2) {
    auto file = QFileDialog::getSaveFileName(this, "PDF exportieren", {},
                                             "PDF (*.pdf)");
    if (file.isEmpty())
      return;
    if (!file.endsWith(".pdf", Qt::CaseInsensitive))
      file += ".pdf";
    if (!exportPdf(s, edit->profile, file, role, selected))
      QMessageBox::critical(this, "PDF",
                            "Die PDF-Datei konnte nicht geschrieben werden.");
    return;
  }
  QPrinter printer(QPrinter::HighResolution);
  printer.setPageSize(QPageSize(QPageSize::A4));
  printer.setPageMargins(QMarginsF(0, 0, 0, 0), QPageLayout::Millimeter);
  auto render = [&](QPrinter *device) {
    auto d = outputDocument(s, edit->profile);
    Analysis a(s);
    QPainter p(device);
    p.scale(device->resolution() / 96., device->resolution() / 96.);
    for (int page = 0; page < d->pageCount(); ++page) {
      if (page)
        device->newPage();
      p.save();
      p.translate(0, -page * d->pageSize().height());
      p.setClipRect(QRectF(0, page * d->pageSize().height(),
                           d->pageSize().width(), d->pageSize().height()));
      QAbstractTextDocumentLayout::PaintContext ctx;
      ctx.clip = QRectF(0, page * d->pageSize().height(), d->pageSize().width(),
                        d->pageSize().height());
      d->documentLayout()->draw(&p, ctx);
      decorate(p, d.get(), s, edit->profile, a, page);
      p.restore();
    }
  };
  if (mode == 1) {
    QPrintPreviewDialog dialog(&printer, this);
    connect(&dialog, &QPrintPreviewDialog::paintRequested, this, render);
    dialog.exec();
  } else {
    QPrintDialog dialog(&printer, this);
    if (dialog.exec() == QDialog::Accepted)
      render(&printer);
  }
}
void Window::reports() {
  QDialog d(this);
  d.setWindowTitle("Berichte · Rollen / Takes / Live-Spielzeit");
  d.resize(750, 600);
  auto l = new QVBoxLayout(&d);
  auto text = new QPlainTextEdit;
  text->setReadOnly(true);
  auto s = edit->snapshot();
  text->setPlainText(Analysis(s).report(s));
  l->addWidget(text);
  auto assign = new QPushButton("Sprecher zuordnen …");
  l->addWidget(assign);
  connect(assign, &QPushButton::clicked, &d, [&] {
    auto source = edit->snapshot();
    QStringList names = source.roles.keys();
    names.sort();
    bool ok;
    auto name =
        QInputDialog::getItem(&d, "Besetzung", "Rolle", names, 0, false, &ok);
    if (!ok || name.isEmpty())
      return;
    auto id = source.roles.value(name);
    auto speaker = QInputDialog::getText(
        &d, "Besetzung", "Sprecher (leer hebt Zuordnung auf)",
        QLineEdit::Normal, edit->speakers.value(id), &ok);
    if (!ok)
      return;
    edit->speakers[id] = speaker;
    edit->document()->setModified(true);
    auto updated = edit->snapshot();
    text->setPlainText(Analysis(updated).report(updated));
  });
  auto save = new QPushButton("Bericht speichern …");
  l->addWidget(save);
  connect(save, &QPushButton::clicked, &d, [&] {
    auto file = QFileDialog::getSaveFileName(&d, "Bericht speichern", {},
                                             "Text (*.txt)");
    if (file.isEmpty())
      return;
    QSaveFile f(file);
    if (!f.open(QIODevice::WriteOnly) ||
        f.write(text->toPlainText().toUtf8()) < 0 || !f.commit())
      QMessageBox::warning(&d, "Bericht", "Speichern fehlgeschlagen.");
  });
  d.exec();
}
void Window::profileOptions() {
  auto p = edit->profile;
  QDialog d(this);
  d.setWindowTitle("Layoutprofil · Millimeter");
  auto l = new QFormLayout(&d);
  auto name = new QLineEdit(p.name);
  l->addRow("Name", name);
  QList<QPair<QString, double *>> fields = {
      {"Oben", &p.top},
      {"Unten", &p.bottom},
      {"Links", &p.left},
      {"Rechts", &p.right},
      {"Rolle links", &p.role},
      {"Dialog links", &p.dialogLeft},
      {"Dialog rechts", &p.dialogRight},
      {"Sprecher-Regie links", &p.directionLeft},
      {"Sprecher-Regie rechts", &p.directionRight}};
  QList<QDoubleSpinBox *> inputs;
  for (auto field : fields) {
    auto input = new QDoubleSpinBox;
    input->setRange(0, 80);
    input->setDecimals(1);
    input->setSuffix(" mm");
    input->setValue(*field.second);
    inputs << input;
    l->addRow(field.first, input);
  }
  auto positions = new QComboBox;
  positions->addItems({"Beidseitig", "Links", "Rechts", "Ausgeblendet"});
  QStringList values = {"both", "left", "right", "hidden"};
  positions->setCurrentIndex(values.indexOf(p.takePosition));
  l->addRow("Take-Nummern", positions);
  auto buttons =
      new QDialogButtonBox(QDialogButtonBox::Save | QDialogButtonBox::Cancel);
  l->addRow(buttons);
  connect(buttons, &QDialogButtonBox::accepted, &d, &QDialog::accept);
  connect(buttons, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  if (d.exec() != QDialog::Accepted)
    return;
  for (int i = 0; i < fields.size(); ++i)
    *fields[i].second = inputs[i]->value();
  p.name = name->text();
  p.takePosition = values[positions->currentIndex()];
  if (p.left + p.right +
          qMax(p.role, qMax(p.dialogLeft + p.dialogRight,
                            p.directionLeft + p.directionRight)) >
      190) {
    QMessageBox::warning(this, "Layout",
                         "Die Einzüge lassen zu wenig Platz für Text.");
    return;
  }
  useProfile(p);
  settings.setValue("customProfile", p.json());
  settings.setValue("profile", p.json());
}

void Window::useProfile(Profile p) {
  if (p.compact && !bohemianAvailable(p.heading))
    statusBar()->showMessage(
        "KADAITCHA benötigt lokal geprüfte Bohemian Typewriter.", 12000);
  edit->applyProfile(p);
  refresh.start(100);
  if (profileSelector) {
    int index = profileSelector->findText(p.name);
    if (index < 0) {
      profileSelector->addItem(p.name);
      index = profileSelector->count() - 1;
    }
    profileSelector->setCurrentIndex(index);
  }
}

void Window::connectEditor(Editor *editor) {
  connect(editor->document(), &QTextDocument::modificationChanged, this,
          [this, editor] {
            if (edit == editor)
              title();
          });
  connect(editor, &QTextEdit::textChanged, this, [this, editor] {
    if (edit == editor)
      refresh.start(100);
  });
  connect(editor, &QTextEdit::cursorPositionChanged, this, [this, editor] {
    if (edit == editor)
      updateState();
  });
}
void Window::captureSession() {
  if (currentSession >= 0 && currentSession < sessions.size()) {
    auto &session = sessions[currentSession];
    session.file = path;
    session.backup = recovery;
    session.zoom = zoom;
  }
}
void Window::switchDocument(int index) {
  if (index < 0 || index >= sessions.size())
    return;
  captureSession();
  currentSession = index;
  auto &session = sessions[index];
  edit = session.editor;
  canvas = session.view;
  path = session.file;
  recovery = session.backup;
  pages->setCurrentWidget(canvas);
  if (continuousAction) {
    QSignalBlocker block(continuousAction);
    continuousAction->setChecked(edit->continuous);
  }
  {
    QSignalBlocker block(tabs);
    tabs->setCurrentIndex(index);
  }
  setZoom(session.zoom);
  {
    QSignalBlocker block(profileSelector);
    int n = profileSelector->findText(edit->profile.name);
    if (n < 0) {
      profileSelector->addItem(edit->profile.name);
      n = profileSelector->count() - 1;
    }
    profileSelector->setCurrentIndex(n);
  }
  title();
  indexScenes();
  edit->setFocus();
}
void Window::newDocument(const Script &script, QString file) {
  captureSession();
  auto editor = new Editor;
  editor->restore(script);
  auto view = new ZoomView(editor);
  view->zoomChanged = [this](int v) { setZoom(v); };
  editor->zoomHandler = view->zoomChanged;
  pages->addWidget(view);
  connectEditor(editor);
  sessions.append({editor, view, file, {}, 150});
  {
    QSignalBlocker block(tabs);
    tabs->addTab(file.isEmpty() ? "Unbenannt" : QFileInfo(file).fileName());
  }
  switchDocument(sessions.size() - 1);
  auto layout =
      script.extras.value("project").toObject().value("layout").toObject();
  if (layout.value("nativeProfile").isObject())
    useProfile(Profile::fromJson(layout.value("nativeProfile").toObject()));
  else if (layout.value("profile").isString()) {
    auto name = layout.value("profile").toString();
    auto profile = Profile::preset(name == "compact"  ? 1
                                   : name == "hybrid" ? 2
                                                      : 0);
    if (name == "compact" &&
        QFontDatabase::families().contains("Bohemian Typewriter"))
      profile.heading = "Bohemian Typewriter";
    useProfile(profile);
  }
  canvas->refreshCover();
}
QString Window::saveWorkspace() {
  captureSession();
  QJsonArray entries;
  for (const auto &session : sessions) {
    auto editor = session.editor;
    entries.append(QJsonObject{
        {"document",
         QJsonDocument::fromJson(editor->snapshot().json()).object()},
        {"file", session.file},
        {"zoom", session.zoom},
        {"profile", editor->profile.json()},
        {"continuous", editor->continuous},
        {"coverVisible", session.view->coverVisible},
        {"cursor", editor->textCursor().position()},
        {"scroll", editor->verticalScrollBar()->value()},
        {"changed", editor->document()->isModified()}});
  }
  QSaveFile file(workspaceFileName);
  if (!file.open(QIODevice::WriteOnly))
    return file.errorString();
  auto bytes = QJsonDocument(QJsonObject{{"version", 4},
                                         {"active", currentSession},
                                         {"documents", entries}})
                   .toJson();
  if (file.write(bytes) != bytes.size() || !file.commit())
    return file.errorString();
  settings.setValue("workspaceFile04", workspaceFileName);
  return {};
}
