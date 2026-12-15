#include "window.h"
#include "appearance.h"
#include "contracts.h"
#include "drive_workspace.h"
#include "import.h"
#include "project.h"
#include "reorder.h"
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
    meta.setPixelSize(qRound(14 * uiScale() / 100.));
    auto detail = layout(index.data(Qt::UserRole + 2).toString(), meta,
                         list->viewport()->width() - 44);
    return {list->viewport()->width(), qCeil(title->boundingRect().height() +
                                             detail->boundingRect().height()) +
                                           15};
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
    painter->setPen(QColor("#171B1D"));
    title->draw(painter, {double(option.rect.left() + 34),
                          double(option.rect.top() + 6)});
    auto meta = styled.font;
    meta.setBold(false);
    meta.setPixelSize(qRound(14 * uiScale() / 100.));
    painter->setFont(meta);
    painter->setPen(QColor("#666666"));
    painter->drawText(option.rect.adjusted(8, 6, -8, -6),
                      Qt::AlignLeft | Qt::AlignTop,
                      index.data(Qt::UserRole + 3).toString());
    auto detail = layout(index.data(Qt::UserRole + 2).toString(), meta,
                         option.rect.width() - 44);
    detail->draw(painter,
                 {double(option.rect.left() + 34),
                  option.rect.top() + 10 + title->boundingRect().height()});
    painter->setPen(QColor("#D9DCDE"));
    painter->drawLine(option.rect.bottomLeft(), option.rect.bottomRight());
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
Window::Window(DriveHttp testTransport) {
  fallbackStatus = localStatus = syncLabel = storageSummary = nullptr;
  workspaceFileName =
      settings
          .value("workspaceFile04",
                 QFileInfo(folder()).dir().filePath("workspace04.json"))
          .toString();
  resize(1190, 850);
  auto desk = new QWidget;
  desk->setObjectName("desk");
  setCentralWidget(desk);
  auto layout = new QVBoxLayout(desk);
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
  tabs->setObjectName("document-tabs");
  pageHost->setMinimumWidth(0);
  pages = nullptr;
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
  panel->setMinimumWidth(0);
  splitter->setChildrenCollapsible(true);
  splitter->setHandleWidth(6);
  auto column = new QVBoxLayout(panel);
  column->setContentsMargins(0, 0, 0, 0);
  column->setSpacing(0);
  column->setSizeConstraint(QLayout::SetNoConstraint);
  auto sceneColumn = column;
  auto label = new QLabel("SZENEN");
  label->setObjectName("heading");
  sceneColumn->addWidget(label);
  auto sceneList = new SceneList;
  scenes = sceneList;
  scenes->setDragEnabled(true);
  scenes->setAcceptDrops(true);
  scenes->setDragDropMode(QAbstractItemView::InternalMove);
  scenes->setDefaultDropAction(Qt::MoveAction);
  scenes->setDropIndicatorShown(false);
  scenes->setDragDropOverwriteMode(false);
  scenes->setAutoScroll(true);
  scenes->setAutoScrollMargin(32);
  sceneList->moved = [this](QString id, QString before) {
    if (edit->moveScene(id, before))
      indexScenes();
  };
  scenes->setObjectName("scenes");
  scenes->setItemDelegate(new SceneDelegate(scenes));
  scenes->setResizeMode(QListView::Adjust);
  scenes->setUniformItemSizes(false);
  scenes->setWordWrap(true);
  scenes->setTextElideMode(Qt::ElideNone);
  scenes->setHorizontalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
  sceneColumn->addWidget(scenes, 1);
  splitter->addWidget(panel);
  splitter->setStretchFactor(0, 1);
  splitter->setStretchFactor(1, 0);
  splitter->setSizes({1100, 224});
  splitter->restoreState(settings.value("splitter03").toByteArray());
  connect(splitter, &QSplitter::splitterMoved, this, [this] {
    settings.setValue("splitter03", splitter->saveState());
    updateStorageStatus();
  });
  connect(scenes, &QListWidget::itemClicked, this,
          [this] { navigate(scenes->currentRow()); });
  connect(scenes, &QListWidget::itemActivated, this,
          [this] { navigate(scenes->currentRow()); });
  bar = addToolBar("Schreiben");
  bar->setIconSize(QSize(20, 20));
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
  bar->addAction(
      action(file, "Öffnen", QKeySequence::Open, [this] { openDialog(); }));
  action(file, "Letzte Projekte", {}, [this] { recentDialog(); });
  bar->addAction(
      action(file, "Speichern", QKeySequence::Save, [this] { save(); }));
  action(file, "Speichern unter …", QKeySequence::SaveAs,
         [this] { save(true); });
  action(file, "Kopie herunterladen …", {}, [this] { downloadCopy(); });
  auto exports = file->addMenu("Exportieren …");
  action(exports, "PDF exportieren …", {}, [this] { output(2); });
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
  action(exports, "Fountain exportieren …", {}, [this] {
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
  bar->addAction(
      action(file, "Drucken …", QKeySequence::Print, [this] { output(0); }));
  action(file, "Druckvorschau …", {}, [this] { output(1); });
  bar->addAction(action(file, "PDF exportieren …", {}, [this] { output(2); }));
  bar->addSeparator();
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
  bar->addWidget(element)->setObjectName("kind");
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
  for (auto pair : QList<QPair<QString, QString>>{
           {"left", "Linksbündig"},
           {"center", "Zentriert"},
           {"right", "Rechtsbündig"},
           {"justify", "Blocksatz"},
           {"default", "Profilausrichtung wiederherstellen"}}) {
    auto item = action(format, pair.second, {},
                       [this, key = pair.first] { edit->align(key); });
    auto pix = QPixmap(24, 24);
    pix.fill(Qt::transparent);
    QPainter painter(&pix);
    painter.setPen(QPen(QColor("#20262c"), 1.6));
    for (int row = 0; row < 4; ++row) {
      const int length = (pair.first == "justify" || row % 2 == 0) ? 18 : 11;
      const int x = pair.first == "right"    ? 21 - length
                    : pair.first == "center" ? (24 - length) / 2
                                             : 3;
      painter.drawLine(x, 5 + row * 5, x + length, 5 + row * 5);
    }
    painter.end();
    item->setIcon(QIcon(pix));
    item->setCheckable(true);
    item->setObjectName("align-" + pair.first);
    item->setData(pair.first);
    bar->addAction(item);
  }
  auto profiles = new QComboBox;
  profileSelector = profiles;
  profiles->addItems({"CALVARIA Classic", "KADAITCHA Compact"});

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
  action(tools, "Schauplätze …", {}, [this] { locationDialog(edit, this); });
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
       QList<QPair<QAction *, QString>>{{coverAction, "cover"},
                                        {castingAction, "casting"},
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
  action(view, "Oberflächenskalierung …", {}, [this] { uiScaleDialog(this); });
  action(view, "Titelblatt im Editor ein-/ausblenden", {}, [this] {
    canvas->coverVisible = !canvas->coverVisible;
    canvas->refreshCover();
  });
  nav = action(view, "Szenen", QKeySequence("F6"), [this, panel] {
    panel->setVisible(nav->isChecked() && !focused);
    if (nav->isChecked() && splitter->sizes().value(1) == 0)
      splitter->setSizes({qMax(0, width() - 266), 260});
    updateStorageStatus();
  });
  nav->setCheckable(true);
  nav->setChecked(settings.value("navigator", true).toBool());
  panel->setVisible(nav->isChecked());
  action(view, "Vergrößern", QKeySequence("Ctrl++"),
         [this] { setZoom(zoom + 5); });
  action(view, "Verkleinern", QKeySequence("Ctrl+-"),
         [this] { setZoom(zoom - 5); });
  bar->addSeparator();
  bar->addWidget(profiles)->setObjectName("profile");
  auto pageAction = action(view, "Seitenansicht / fortlaufend", {}, [this] {
    edit->setContinuous(!edit->continuous);
    saveWorkspace();
  });
  QPixmap pageIcon(24, 24);
  pageIcon.fill(Qt::transparent);
  {
    QPainter painter(&pageIcon);
    painter.setPen(QPen(QColor("#20262c"), 1.6));
    painter.drawRect(5, 2, 14, 20);
    painter.drawLine(8, 7, 16, 7);
    painter.drawLine(8, 11, 16, 11);
  }
  pageAction->setIcon(QIcon(pageIcon));
  pageAction->setObjectName("view-mode");
  bar->addAction(pageAction);
  auto focusAction =
      action(view, "Fokus", QKeySequence("F11"), [this] { focusMode(); });
  bar->addAction(focusAction);
  auto branding = new QWidget;
  branding->setObjectName("toolbar-brand");
  branding->setToolTip("Stromschlag Audio · STROMSCRIPT");
  auto brandLayout = new QHBoxLayout(branding);
  brandLayout->setContentsMargins(0, 0, 4, 0);
  brandLayout->setSpacing(8);
  auto brandTitle = new QLabel("STROMSCRIPT");
  brandTitle->setObjectName("brand-title");
  brandLayout->addWidget(brandTitle);
  auto brand = new QLabel;
  brand->setObjectName("brand-mark");
  const int markSize = 40;
  brand->setPixmap(QPixmap(":/assets/stromschlag-audio-logo-white.png")
                       .scaled(markSize, markSize, Qt::KeepAspectRatio,
                               Qt::SmoothTransformation));
  brandLayout->addWidget(brand);
  removeToolBar(bar);
  toolbarHost = new QWidget;
  toolbarHost->setObjectName("writing-toolbar");
  toolbarHost->setSizePolicy(QSizePolicy::Expanding, QSizePolicy::Fixed);
  auto toolbarLayout = new QHBoxLayout(toolbarHost);
  toolbarLayout->setContentsMargins(0, 0, 6, 0);
  toolbarLayout->setSpacing(4);
  toolbarLayout->addWidget(bar, 1);
  toolbarLayout->addWidget(branding);
  layout->insertWidget(0, toolbarHost);
  bar->setSizePolicy(QSizePolicy::Ignored, QSizePolicy::Preferred);
  branding->setSizePolicy(QSizePolicy::Fixed, QSizePolicy::Fixed);
  bar->show();
  action(menu("&Hilfe"), "Über STROMSCRIPT", {}, [this] {
    QMessageBox::about(
        this, "STROMSCRIPT",
        "Audio Drama Writing Studio · 0.6.3 DEV\nStromschlag "
        "Productions\n\nEnter folgt dem Kontext. Tab wechselt das Element oder "
        "übernimmt eine Rolle. Umschalt+Enter fügt einen Zeilenwechsel ein. "
        "F11 schaltet den Fokusmodus um.\n\nQt 6 (LGPLv3) · Courier Prime und "
        "Selawik (SIL "
        "OFL 1.1)");
  });
  auto status = new QWidget;
  status->setObjectName("navigator-status");
  auto statusLayout = new QVBoxLayout(status);
  statusLayout->setContentsMargins(5, 3, 5, 3);
  statusLayout->setSpacing(2);
  auto statusRow = new QHBoxLayout;
  statusRow->setContentsMargins(0, 0, 0, 0);
  statusRow->setSpacing(4);
  localStatus = new QLabel("Lokal bereit", status);
  localStatus->hide();
  storageSummary = new QLabel;
  storageSummary->setWordWrap(false);
  storageSummary->setMinimumWidth(0);
  storageSummary->setSizePolicy(QSizePolicy::Ignored, QSizePolicy::Preferred);
  localStatus->setWordWrap(true);
  syncLabel = new QLabel;
  syncLabel->setObjectName("sync-status");
  syncLabel->setWordWrap(true);
  syncLabel->hide();
  auto display = new QToolButton;
  display->setText("Anzeige");
  display->setPopupMode(QToolButton::InstantPopup);
  auto displayMenu = new QMenu(display);
  display->setMenu(displayMenu);
  for (auto pair :
       QList<QPair<QString, QString>>{{"page", "Seite und Seitenzahl"},
                                      {"scene", "Szene und Szenenzahl"},
                                      {"take", "Take und Takezahl"},
                                      {"words", "Wortanzahl"}}) {
    auto option = displayMenu->addAction(pair.second);
    option->setCheckable(true);
    option->setChecked(
        settings.value("status05/" + pair.first, false).toBool());
    connect(option, &QAction::toggled, this,
            [this, key = pair.first](bool checked) {
              settings.setValue("status05/" + key, checked);
              updateState();
            });
  }
  accountLabel06 = new QLabel;
  accountLabel06->setMinimumWidth(0);
  accountLabel06->setSizePolicy(QSizePolicy::Ignored, QSizePolicy::Preferred);
  statusRow->addWidget(accountLabel06, 1);
  statusRow->addWidget(display);
  statusLayout->addLayout(statusRow);
  statusLayout->addWidget(storageSummary);
  projectLocation06 = new QLabel;
  projectLocation06->setMinimumWidth(0);
  projectLocation06->setSizePolicy(QSizePolicy::Ignored,
                                   QSizePolicy::Preferred);
  statusLayout->addWidget(projectLocation06);
  syncLabel->setParent(status);
  syncLabel->hide();
  position = new QLabel;
  position->setObjectName("navigator-statistics");
  position->setWordWrap(true);
  statusLayout->addWidget(position);
  sceneColumn->addWidget(status);
  fallbackStatus = new QLabel;
  fallbackStatus->setObjectName("workspace-status");
  fallbackStatus->setMaximumWidth(650);
  menuBar()->setCornerWidget(fallbackStatus, Qt::TopRightCorner);
  statusBar()->hide();

  magnification = new QLabel;
  zoomInput = new QSpinBox;
  zoomInput->setRange(50, 300);
  zoomInput->setSuffix(" %");
  zoomInput->setSingleStep(5);
  zoomInput->setAccessibleName("Zoom");
  auto minus = new QToolButton;
  minus->setText("−");
  minus->setToolTip("Verkleinern");
  connect(minus, &QToolButton::clicked, this, [this] { setZoom(zoom - 5); });
  auto plus = new QToolButton;
  plus->setText("+");
  plus->setToolTip("Vergrößern");
  connect(plus, &QToolButton::clicked, this, [this] { setZoom(zoom + 5); });
  bar->insertWidget(focusAction, minus);
  bar->insertWidget(focusAction, zoomInput)->setObjectName("zoom");
  bar->insertWidget(focusAction, plus);
  auto zoomPresets = new QToolButton;
  zoomPresets->setText("% ▾");
  zoomPresets->setAccessibleName("Skriptzoom-Prozentvorgaben");
  auto zoomMenu = new QMenu(zoomPresets);
  for (int n : {100, 110, 125, 150, 175, 200}) {
    auto item = zoomMenu->addAction(QString::number(n) + " %");
    connect(item, &QAction::triggered, this, [this, n] { setZoom(n); });
  }
  zoomPresets->setMenu(zoomMenu);
  zoomPresets->setPopupMode(QToolButton::InstantPopup);
  bar->insertWidget(focusAction, zoomPresets);
  connect(zoomInput, &QSpinBox::valueChanged, this,
          [this](int v) { setZoom(v); });

  drive = new DriveController(this, std::move(testTransport));
  drive->installMenu(file);
  connect(drive, &DriveController::statusChanged, this, [this](QString text) {
    syncLabel->setText(text);

    updateStorageStatus();
  });
  localSave.setSingleShot(true);
  connect(&localSave, &QTimer::timeout, this, [this] {
    auto error = saveWorkspace();
    if (error.isEmpty())
      for (auto &session : sessions) {
        auto e = session.editor;
        if (e->property("saveTarget06") != "local" ||
            e->property("closing06").toBool() || session.file.isEmpty() ||
            !e->document()->isModified() || (drive && drive->tracks(e)))
          continue;
        auto source = e->snapshot();
        auto project = source.extras["project"].toObject();
        project["layout"] =
            layoutForProfile(e->profile, project["layout"].toObject());
        source.extras["project"] = project;
        const auto failure = source.save(session.file);
        e->setProperty("saveError06", failure);
        if (failure.isEmpty())
          e->document()->setModified(false);
        else if (e == edit)
          message("Speichern fehlgeschlagen: " + failure);
      }
    title();
    updateStorageStatus();
    if (!error.isEmpty())
      message("Lokale Sicherung fehlgeschlagen: " + error);
  });
  refresh.setSingleShot(true);

  connect(&refresh, &QTimer::timeout, this, &Window::refreshScenes);

  auto timer = new QTimer(this);
  connect(timer, &QTimer::timeout, this, [this] {
    auto error = saveWorkspace();
    if (!error.isEmpty())
      message("Sicherung fehlgeschlagen: " + error, 20000);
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
  const QMap<QString, QString> commandIds = {
      {"Neu", "new"},
      {"Öffnen", "open"},
      {"Speichern", "save"},
      {"Drucken …", "print"},
      {"PDF exportieren …", "pdf"},
      {"Rückgängig", "undo"},
      {"Wiederholen", "redo"},
      {"Suchen …", "search"},
      {"Fett", "bold"},
      {"Kursiv", "italic"},
      {"Unterstreichen", "underline"},
      {"Titelblatt gestalten …", "cover"},
      {"Rollen & Casting …", "casting"},
      {"Berichte …", "reports"},
      {"Fokus", "focus"}};
  for (auto a : bar->actions())
    if (commandIds.contains(a->text()))
      a->setObjectName(commandIds[a->text()]);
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
  action(doc, "Seitenumbrüche …", {}, [this] { pageOptions(); });
  scenes->setContextMenuPolicy(Qt::CustomContextMenu);
  connect(scenes, &QListWidget::customContextMenuRequested, this,
          [this](QPoint point) {
            auto item = scenes->itemAt(point);
            if (!item)
              return;
            scenes->setCurrentItem(item);
            navigate(scenes->row(item));
            QMenu menu(this);
            auto choice = menu.addAction("Seitenumbruch vor dieser Szene …");
            if (menu.exec(scenes->mapToGlobal(point)) == choice)
              pageOptions();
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
  // Initial formatting is not a user edit of the empty start document.
  edit->document()->setModified(false);
  title();
  indexScenes();
  edit->setFocus();
}
void Window::title() {
  setWindowTitle(
      (!drive || !drive->tracks(edit) ||
               drive->name(edit->extras["documentId"].toString()).isEmpty()
           ? (path.isEmpty()
                  ? edit->property("projectName06").toString().isEmpty()
                        ? QString("Unbenannt")
                        : edit->property("projectName06").toString()
                  : QFileInfo(path).fileName())
           : drive->name(edit->extras["documentId"].toString())) +
      "[*] — STROMSCRIPT 0.6.3 DEV");
  setWindowModified(edit->document()->isModified());
  if (tabs->count() && currentSession >= 0)
    tabs->setTabText(
        currentSession,
        (!drive || !drive->tracks(edit) ||
                 drive->name(edit->extras["documentId"].toString()).isEmpty()
             ? (path.isEmpty()
                    ? edit->property("projectName06").toString().isEmpty()
                          ? QString("Unbenannt")
                          : edit->property("projectName06").toString()
                    : QFileInfo(path).fileName())
             : drive->name(edit->extras["documentId"].toString())) +
            (edit->document()->isModified() ? " •" : ""));
}
void Window::search() {
  if (query.isEmpty() || edit->find(query))
    return;
  auto c = edit->textCursor();
  edit->moveCursor(QTextCursor::Start);
  if (!edit->find(query)) {
    edit->setTextCursor(c);
    message("Kein Treffer", 3000);
  }
}
void Window::font(QString file) {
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
      message("Bohemian Typewriter mit deutschen Umlauten erforderlich.",
              12000);
      return;
    } else
      family = list.first();
  }
  settings.setValue("heading", file);
  edit->setHeading(family);
}
void Window::setZoom(int v) {
  zoom = qBound(50, v, 300);
  settings.setValue("zoom02", zoom);
  canvas->scaleTo(zoom);
  QSignalBlocker block(zoomInput);
  zoomInput->setValue(zoom);
  updateState();
}

void Window::updateState() {
  auto c = edit->textCursor();
  const auto alignment = c.blockFormat()
                             .property(QTextFormat::UserProperty + 40)
                             .value<QJsonObject>()
                             .value("alignment")
                             .toString("default");
  for (auto action : bar->actions())
    if (QStringList{"left", "center", "right", "justify", "default"}.contains(
            action->data().toString()))
      action->setChecked(action->data().toString() == alignment);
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
  auto h = edit->document()->pageSize().height();
  int y = edit->cursorRect().top() + edit->verticalScrollBar()->value();
  const auto &a = edit->contentAnalysis();
  const int words = edit->wordCount();
  int take = 0;
  for (const auto &t : a.takes)
    if (t.block <= c.blockNumber())
      take = t.number;
  int pageCount = edit->document()->pageCount(),
      currentPage = h > 0 ? 1 + int(y / h) : 1;
  if (edit->continuous && sceneProjection) {
    pageCount = sceneProjection->pages;
    if (c.blockNumber() < sceneProjection->lines.size())
      for (const auto &line : sceneProjection->lines[c.blockNumber()]) {
        if (line.first > c.positionInBlock())
          break;
        currentPage = line.second;
      }
  } else if (edit->continuous && statusProjection) {
    pageCount = statusProjection->pageCount();
    auto b = statusProjection->findBlockByNumber(c.blockNumber());
    if (b.isValid()) {
      auto line = b.layout()->lineForTextPosition(
          qMin(c.positionInBlock(), b.length() - 1));
      currentPage =
          int((b.layout()->position().y() + line.y()) / (297 * unitsPerMm)) + 1;
    }
  }
  QStringList metrics;
  if (settings.value("status05/page", false).toBool())
    metrics << QString("Seite %1 / %2").arg(currentPage).arg(pageCount);
  if (settings.value("status05/scene", false).toBool())
    metrics << QString("Szene %1 / %2")
                   .arg(a.sceneNumber.value(c.blockNumber()))
                   .arg(scenes->count());
  if (settings.value("status05/take", false).toBool())
    metrics << QString("Take %1 / %2").arg(take).arg(a.takes.size());
  if (settings.value("status05/words", false).toBool())
    metrics << QString("%1 Wörter").arg(words);
  position->setText(metrics.join(" · "));
  position->setVisible(!metrics.isEmpty());
  updateStorageStatus();
}
Window::~Window() {
  if (sceneWorker) {
    auto worker = sceneWorker;
    sceneWorker = nullptr;
    worker->requestInterruption();
    worker->wait();
    delete worker;
  }
}
void Window::refreshScenes() {
  if (!edit->continuous) {
    indexScenes();
    return;
  }
  if (sceneWorker)
    return; // A stale completion schedules the latest snapshot.
  const auto generation = sceneGeneration;
  const auto revision = edit->document()->revision();
  const QPointer<Editor> editor = edit;
  const auto script = edit->snapshot();
  const auto profile = edit->profile;
  const auto layout = edit->extras.value("project").toObject().value("layout");
  auto result = std::make_shared<SceneProjection>();
  auto worker = QThread::create([script, profile, result] {
    // QTextDocument and its layout live and die entirely on this worker.
    // Only immutable page/line values return to the GUI thread.
    auto projection = outputDocument(script, profile);
    const auto h = 297 * unitsPerMm;
    result->pages = projection->pageCount();
    for (auto b = projection->begin(); b.isValid(); b = b.next()) {
      if (QThread::currentThread()->isInterruptionRequested())
        return;
      const auto rect = projection->documentLayout()->blockBoundingRect(b);
      result->ranges.append(
          {1 + int(rect.top() / h), 1 + int((rect.bottom() - 1) / h)});
      QVector<QPair<int, int>> lines;
      for (int i = 0; i < b.layout()->lineCount(); i++) {
        const auto line = b.layout()->lineAt(i);
        lines.append({line.textStart(),
                      1 + int((b.layout()->position().y() + line.y()) / h)});
      }
      if (lines.isEmpty())
        lines.append({0, result->ranges.last().first});
      result->lines.append(lines);
    }
  });
  sceneWorker = worker;
  worker->setParent(this);
  worker->setObjectName("scene-page-projection");
  connect(
      worker, &QThread::finished, this,
      [this, worker, result, editor, generation, revision, profile, layout] {
        if (sceneWorker != worker)
          return;
        sceneWorker = nullptr;
        worker->deleteLater();
        const bool current =
            editor && editor == edit && edit->continuous &&
            generation == sceneGeneration &&
            revision == edit->document()->revision() &&
            profile.json() == edit->profile.json() &&
            layout == edit->extras.value("project").toObject().value("layout");
        if (current) {
          refresh.stop();
          sceneProjection = result;
          statusProjection.reset();
          drawScenes(edit->snapshot());
        } else if (edit->continuous)
          refresh.start(120);
      });
  worker->start();
}
void Window::indexScenes() {
  ++sceneGeneration;
  sceneProjection.reset();
  auto script = edit->snapshot();
  if (edit->continuous)
    statusProjection = outputDocument(script, edit->profile);
  else
    statusProjection.reset();
  drawScenes(script);
}
void Window::drawScenes(const Script &script) {
  QStringList identities;
  for (const auto &b : script.blocks)
    if (b.kind == Scene)
      identities.append(b.id);
  const auto scroll = scenes->verticalScrollBar()->value();
  const QSignalBlocker block(scenes);
  if (identities != sceneIdentities) {
    scenes->clear();
    sceneIdentities = identities;
  }
  int row = 0;
  auto projection =
      edit->continuous ? statusProjection.get() : edit->document();
  const auto pageHeight = edit->continuous
                              ? 297 * unitsPerMm
                              : edit->document()->pageSize().height();
  for (auto b = edit->document()->begin(); b.isValid(); b = b.next())
    if (Editor::kind(b) == Scene) {
      auto name = b.text().simplified().toUpper();
      if (name.isEmpty())
        name = "Neue Szene";
      auto item = row < scenes->count() ? scenes->item(row)
                                        : new QListWidgetItem(scenes);
      ++row;
      item->setText(QString("%1    %2").arg(row, 2, 10, QChar('0')).arg(name));
      item->setData(Qt::UserRole, b.position());
      auto last = b;
      for (auto next = b.next(); next.isValid() && Editor::kind(next) != Scene;
           next = next.next())
        last = next;
      int firstPage = 1, endPage = 1;
      if (edit->continuous && sceneProjection &&
          last.blockNumber() < sceneProjection->ranges.size()) {
        firstPage = sceneProjection->ranges[b.blockNumber()].first;
        endPage = sceneProjection->ranges[last.blockNumber()].second;
      } else if (projection) {
        const auto start = projection->findBlockByNumber(b.blockNumber());
        const auto end = projection->findBlockByNumber(last.blockNumber());
        firstPage =
            1 +
            int(projection->documentLayout()->blockBoundingRect(start).top() /
                pageHeight);
        endPage =
            1 +
            int((projection->documentLayout()->blockBoundingRect(end).bottom() -
                 1) /
                pageHeight);
      }
      const auto pageLabel =
          (firstPage == endPage ? QString("Seite %1 · 1 Seite").arg(firstPage)
                                : QString("Seite %1–%2 · %3 Seiten")
                                      .arg(firstPage)
                                      .arg(endPage)
                                      .arg(endPage - firstPage + 1));
      item->setText(item->text() + "\n       " + pageLabel);
      item->setData(Qt::UserRole + 1, name.toUpper());
      item->setData(Qt::UserRole + 2, pageLabel);
      item->setData(Qt::UserRole + 3,
                    QString::number(row).rightJustified(2, '0'));
      auto font = item->font();
      font.setBold(true);
      item->setFont(font);
      item->setData(Qt::UserRole + 4, script.blocks[b.blockNumber()].id);
      item->setToolTip(name);
    }
  scenes->verticalScrollBar()->setValue(scroll);
  updateState();
}
void Window::navigate(int row) {
  if (auto item = scenes->item(row)) {
    const auto identity = item->data(Qt::UserRole + 4).toString();
    auto target = edit->document()->begin();
    while (target.isValid() && target.blockFormat().stringProperty(
                                   QTextFormat::UserProperty + 2) != identity)
      target = target.next();
    if (!target.isValid())
      return;
    auto c = edit->textCursor();
    c.setPosition(target.position());
    edit->setTextCursor(c);
    edit->ensureCursorVisible();
    edit->setFocus();
  }
}
void Window::focusMode() {
  focused = !focused;
  toolbarHost->setVisible(!focused);
  menuBar()->setVisible(!focused);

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
    if (drive) {
      try {
        drive->restoreRecords(root["drive05"].toObject());
      } catch (const std::exception &e) {
        preserve();
        QMessageBox::warning(this, "Lokale Drive-Ablage",
                             QString::fromUtf8(e.what()));
        return;
      }
    }
    workspace05 = root.contains("drive05");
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
      const auto bindingId = entry.toObject()["driveDocumentId"].toString();
      if (!bindingId.isEmpty() &&
          (source.extras["documentId"] != bindingId ||
           !root["drive05"].toObject().contains(bindingId))) {
        preserve();
        QMessageBox::warning(this, "Ablage",
                             "Drive-Zuordnung beschädigt. Die ursprüngliche "
                             "Ablage bleibt erhalten.");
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
      edit->setProperty("projectName06", entry["projectName06"].toString());
      edit->setProperty("saveTarget06", entry["saveTarget06"].toString());
      if (drive)
        drive->restoreBinding(edit, entry["driveDocumentId"].toString());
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
      canvas->scrollTo(entry["scroll"].toInt() +
                       (entry["scrollSpace"] == "workspace-logical05"
                            ? 0
                            : qRound(canvas->documentOffset())));
      canvas->followCursor = false;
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
  if (property("saving06").toBool())
    return false;
  setProperty("saving06", true);
  tabs->setEnabled(false);
  menuBar()->setEnabled(false);
  struct Reset {
    Window *w;
    ~Reset() {
      w->setProperty("saving06", false);
      w->tabs->setEnabled(true);
      w->menuBar()->setEnabled(true);
    }
  } reset{this};
  auto name = drive && drive->tracks(edit)
                  ? drive->name(edit->extras["documentId"].toString())
                  : edit->property("projectName06").toString();
  if (name.isEmpty())
    name = path.isEmpty() ? "Unbenannt" : QFileInfo(path).completeBaseName();
  auto target = drive && drive->tracks(edit)
                    ? QString("drive")
                    : edit->property("saveTarget06").toString();
  if (target.isEmpty() && !path.isEmpty())
    target = "local";
  if (as || target.isEmpty()) {
    QDialog d(this);
    d.setProperty("compactUi", true);
    d.setObjectName("save-dialog");
    d.setWindowTitle("Speichern unter");
    QFormLayout form(&d);
    QLineEdit title(name);
    title.setObjectName("project-name");
    QComboBox storage;
    storage.setObjectName("save-target");
    storage.addItem("Google Drive", "drive");
    storage.addItem("Lokale Datei", "local");
    storage.setCurrentIndex(storage.findData(
        target.isEmpty() ? settings.value("saveTarget06", "drive") : target));
    form.addRow("Projektname", &title);
    form.addRow("Speicherziel", &storage);
    QLabel help("Lokale Wiederherstellung bleibt aktiv. Eine Downloadkopie "
                "verändert die Zuordnung nicht.");
    help.setWordWrap(true);
    form.addRow(&help);
    QDialogButtonBox buttons(QDialogButtonBox::Save | QDialogButtonBox::Cancel);
    form.addRow(&buttons);
    connect(&buttons, &QDialogButtonBox::accepted, &d, [&] {
      if (!title.text().trimmed().isEmpty())
        d.accept();
    });
    connect(&buttons, &QDialogButtonBox::rejected, &d, &QDialog::reject);
    title.selectAll();
    if (d.exec() != QDialog::Accepted)
      return false;
    name = title.text().trimmed();
    target = storage.currentData().toString();
    settings.setValue("saveTarget06", target);
    if (target == "local" && drive && drive->tracks(edit)) {
      setProperty("saving06", false);
      newDocument(edit->snapshot());
      setProperty("saving06", true);
      path.clear();
    }
    edit->setProperty("projectName06", name);
    edit->setProperty("saveTarget06", target);
  }
  auto project = edit->extras["project"].toObject();
  project["layout"] =
      layoutForProfile(edit->profile, project["layout"].toObject());
  edit->extras["project"] = project;
  if (target == "drive") {
    if (!drive->saveCurrent(name)) {
      message("Speichern fehlgeschlagen · lokal gesichert, Drive ausstehend");
      return false;
    }
    path.clear();
    edit->setProperty("saveError06", QVariant());
    edit->setProperty("saveTarget06", "drive");
    edit->document()->setModified(false);
    title();
    rememberRecent();
    saveWorkspace();
    return true;
  }
  QString dest = path;
  if (as || dest.isEmpty()) {
    dest = QFileDialog::getSaveFileName(
        this, "Lokale Datei speichern",
        QFileInfo(path).dir().filePath(driveProjectFilename(name)), filter);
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
    edit->setProperty("saveError06", error);
    message("Speichern fehlgeschlagen: " + error);
    QMessageBox::critical(this, "Speichern fehlgeschlagen", error);
    return false;
  }
  edit->setProperty("saveError06", QVariant());
  path = dest;
  edit->setProperty("projectName06", QFileInfo(dest).completeBaseName());
  edit->setProperty("saveTarget06", "local");
  edit->document()->setModified(false);
  title();
  rememberRecent();
  if (!recovery.isEmpty() && recovery != dest)
    QFile::remove(recovery);
  recovery.clear();
  saveWorkspace();
  return true;
}
void Window::downloadCopy() {
  const auto name = drive && drive->tracks(edit)
                        ? drive->name(edit->extras["documentId"].toString())
                        : edit->property("projectName06").toString();
  auto dest = QFileDialog::getSaveFileName(
      this, "Kopie herunterladen",
      driveProjectFilename(name.isEmpty() ? "Unbenannt" : name), filter);
  if (dest.isEmpty())
    return;
  if (!dest.endsWith(".stromscript", Qt::CaseInsensitive)) {
    dest += ".stromscript";
    if (QFile::exists(dest) &&
        QMessageBox::question(this, "Kopie herunterladen",
                              dest + " ersetzen?") != QMessageBox::Yes)
      return;
  }
  const auto error = copyTo(dest);
  if (!error.isEmpty())
    QMessageBox::critical(this, "Kopie fehlgeschlagen", error);
}
QString Window::copyTo(QString file) { return edit->snapshot().save(file); }
void Window::openDialog() {
  QDialog d(this);
  d.setProperty("compactUi", true);
  d.setWindowTitle("Öffnen");
  QVBoxLayout layout(&d);
  QPushButton cloud("Google-Drive-Projekt öffnen"),
      local("Lokale Datei öffnen / importieren"), cancel("Abbrechen");
  layout.addWidget(&cloud);
  layout.addWidget(&local);
  layout.addWidget(&cancel);
  connect(&cloud, &QPushButton::clicked, &d, [&] { d.done(2); });
  connect(&local, &QPushButton::clicked, &d, [&] { d.done(3); });
  connect(&cancel, &QPushButton::clicked, &d, &QDialog::reject);
  const auto result = d.exec();
  if (result == 2)
    drive->manager();
  else if (result == 3)
    load(QFileDialog::getOpenFileName(
        this, "Öffnen", {},
        filter + ";;Fade In (*.fadein);;Fountain (*.fountain);;Final Draft "
                 "(*.fdx);;Klartext (*.txt)"));
}
void Window::rememberRecent() {
  auto list = settings.value("recentProjects06").toJsonArray();
  const auto cloud = drive && drive->tracks(edit);
  const auto id = cloud ? edit->extras["documentId"].toString() : path;
  if (id.isEmpty())
    return;
  QJsonArray next;
  next.append(QJsonObject{
      {"id", id},
      {"target", cloud ? "drive" : "local"},
      {"name", cloud ? drive->name(id) : QFileInfo(path).completeBaseName()}});
  for (auto v : list)
    if (v.toObject()["id"] != id && next.size() < 30)
      next.append(v);
  settings.setValue("recentProjects06", next);
}
void Window::recentDialog() {
  QDialog d(this);
  d.setWindowTitle("Letzte Projekte");
  QVBoxLayout layout(&d);
  QListWidget list;
  layout.addWidget(&list);
  const auto recent = settings.value("recentProjects06").toJsonArray();
  for (auto v : recent) {
    const auto r = v.toObject();
    list.addItem(r["name"].toString() + " · " +
                 (r["target"] == "drive" ? "Google Drive / Projekte"
                                         : r["id"].toString()));
  }
  QDialogButtonBox buttons(QDialogButtonBox::Open | QDialogButtonBox::Cancel);
  layout.addWidget(&buttons);
  connect(&buttons, &QDialogButtonBox::accepted, &d, &QDialog::accept);
  connect(&buttons, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  connect(&list, &QListWidget::itemDoubleClicked, &d, [&] { d.accept(); });
  if (d.exec() != QDialog::Accepted || list.currentRow() < 0)
    return;
  const auto r = recent.at(list.currentRow()).toObject();
  if (r["target"] == "drive")
    drive->openProject(r["id"].toString());
  else
    load(r["id"].toString());
}

bool Window::leave() {
  if (edit->document()->isModified() || (drive && drive->needsSave(edit))) {
    auto closing = edit;
    closing->setProperty("closing06", true);
    auto resume = qScopeGuard([this, closing] {
      closing->setProperty("closing06", false);
      if (closing->document()->isModified())
        localSave.start(400);
      if (drive)
        QTimer::singleShot(0, drive, [this] { drive->sync(); });
    });
    auto answer = QMessageBox::warning(
        this, "Änderungen", "Änderungen speichern?",
        QMessageBox::Save | QMessageBox::Discard | QMessageBox::Cancel,
        QMessageBox::Save);
    if (answer == QMessageBox::Cancel)
      return false;
    if (answer == QMessageBox::Save) {
      edit->setProperty("closing06", false);
      return save();
    }
    if (drive && drive->tracks(edit) && !drive->discardCurrent())
      return false;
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
  edit->setProperty("projectName06", QFileInfo(file).completeBaseName());
  if (!foreign && !recovered) {
    edit->setProperty("saveTarget06", "local");
    rememberRecent();
  }
  edit->document()->setModified(recovered || foreign);
  if (!imported.warnings.isEmpty())
    message(imported.warnings.join(" "), 35000);
  title();
  indexScenes();
}
void Window::closeEvent(QCloseEvent *e) {
  const auto previous = currentSession;
  for (int i = 0; i < sessions.size(); ++i) {
    switchDocument(i);
    if (!leave()) {
      switchDocument(previous);
      e->ignore();
      return;
    }
  }
  switchDocument(previous);
  auto error = saveWorkspace();
  if (!error.isEmpty()) {
    QMessageBox::warning(this, "Lokale Ablage", error);
    e->ignore();
    return;
  }
  settings.setValue("geometry", saveGeometry());
  settings.setValue("zoom02", zoom);
  settings.setValue("splitter03", splitter->saveState());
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
void Window::pageOptions() {
  QDialog d(this);
  d.setProperty("compactUi", true);
  d.setWindowTitle("Seitenumbrüche");
  QVBoxLayout layout(&d);
  auto project = edit->extras["project"].toObject(),
       options = project["layout"].toObject();
  QCheckBox all("Jede Szene auf einer neuen Seite beginnen");
  all.setChecked(options["sceneStartNewPage"].toBool());
  layout.addWidget(&all);
  auto scene = edit->textCursor().block();
  while (scene.isValid() && Editor::kind(scene) != Scene)
    scene = scene.previous();
  QCheckBox single("Seitenumbruch vor dieser Szene");
  single.setEnabled(scene.isValid());
  if (scene.isValid())
    single.setChecked(scene.blockFormat()
                          .property(QTextFormat::UserProperty + 40)
                          .value<QJsonObject>()["pageBreakBefore"]
                          .toBool());
  layout.addWidget(&single);
  QDialogButtonBox buttons(QDialogButtonBox::Apply | QDialogButtonBox::Cancel);
  layout.addWidget(&buttons);
  connect(buttons.button(QDialogButtonBox::Apply), &QPushButton::clicked, &d,
          &QDialog::accept);
  connect(&buttons, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  if (d.exec() != QDialog::Accepted)
    return;
  options["sceneStartNewPage"] = all.isChecked();
  project["layout"] = options;
  edit->extras["project"] = project;
  if (scene.isValid()) {
    auto f = scene.blockFormat();
    auto extra =
        f.property(QTextFormat::UserProperty + 40).value<QJsonObject>();
    if (single.isChecked())
      extra["pageBreakBefore"] = true;
    else
      extra.remove("pageBreakBefore");
    f.setProperty(QTextFormat::UserProperty + 40, extra);
    QTextCursor(scene).setBlockFormat(f);
  }
  edit->document()->setModified(true);
  edit->reflow();
  indexScenes();
  saveWorkspace();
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
    ++sceneGeneration;
    editor->setProperty("localPending06", true);
    if (editor == edit)
      updateStorageStatus();
    localSave.start(1000);
    if (edit == editor)
      refresh.start(100);
  });
  connect(editor->document()->documentLayout(),
          &QAbstractTextDocumentLayout::documentSizeChanged, this,
          [this, editor] {
            if (edit == editor)
              refresh.start(160);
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
  if (property("saving06").toBool() && index != currentSession)
    return;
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
  if (drive && syncLabel)
    syncLabel->setText(drive->status());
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
  if (property("saving06").toBool())
    return;
  captureSession();
  auto editor = new Editor;
  editor->restore(script);
  editor->setProperty(
      "projectName06",
      file.isEmpty() ? script.extras["project"].toObject()["name"].toString()
                     : QFileInfo(file).completeBaseName());
  if (!file.isEmpty())
    editor->setProperty("saveTarget06", "local");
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
  useProfile(profileForProject(layout, edit->profile));
  edit->document()->setModified(file.isEmpty() && !script.blocks.isEmpty());
  canvas->refreshCover();
}
QString Window::saveWorkspace() {
  captureSession();
  if (drive) {
    const auto error = drive->onLocalSaved();
    if (!error.isEmpty())
      return error;
  }
  QJsonArray entries;
  for (const auto &session : sessions) {
    auto editor = session.editor;
    entries.append(QJsonObject{
        {"document",
         QJsonDocument::fromJson(editor->snapshot().json()).object()},
        {"file", session.file},
        {"projectName06", editor->property("projectName06").toString()},
        {"saveTarget06", editor->property("saveTarget06").toString()},
        {"driveDocumentId", drive && drive->tracks(editor)
                                ? editor->extras["documentId"].toString()
                                : QString()},
        {"zoom", session.zoom},
        {"profile", editor->profile.json()},
        {"continuous", editor->continuous},
        {"coverVisible", session.view->coverVisible},
        {"cursor", editor->textCursor().position()},
        {"scroll", session.view->verticalScrollBar()->value()},
        {"scrollSpace", "workspace-logical05"},
        {"changed", editor->document()->isModified()}});
  }
  if (!workspace05 && QFile::exists(workspaceFileName)) {
    const auto copy = folder() + "/workspace-vor-05-" + uid() + ".json";
    if (!QFile::copy(workspaceFileName, copy))
      return "Die bestehende Ablage konnte vor der Erweiterung nicht "
             "unabhängig gesichert werden.";
  }
  QSaveFile file(workspaceFileName);
  if (!file.open(QIODevice::WriteOnly))
    return file.errorString();
  auto bytes =
      QJsonDocument(QJsonObject{{"version", 4},
                                {"active", currentSession},
                                {"drive05",
                                 drive ? drive->savedRecords() : QJsonObject{}},
                                {"documents", entries}})
          .toJson();
  if (file.write(bytes) != bytes.size() || !file.commit())
    return file.errorString();
  for (auto &session : sessions)
    session.editor->setProperty("localPending06", false);
  workspace05 = true;
  settings.setValue("workspaceFile04", workspaceFileName);
  if (localStatus)
    localStatus->setText("Lokal gespeichert");
  if (drive)
    drive->committed();
  updateStorageStatus();
  return {};
}

void Window::message(QString text, int timeout) {
  localStatus->setText(text);
  updateStorageStatus();
  if (timeout > 0)
    QTimer::singleShot(timeout, this, [this, text] {
      if (localStatus->text() == text) {
        localStatus->setText("Lokal bereit");
        updateStorageStatus();
      }
    });
}
void Window::updateStorageStatus() {
  if (!fallbackStatus || !localStatus)
    return;
  const auto projectName =
      drive && drive->tracks(edit)
          ? drive->name(edit->extras["documentId"].toString())
          : edit->property("projectName06").toString();
  const auto docStatus =
      !edit->property("saveError06").toString().isEmpty()
          ? QString("⚠ Speichern fehlgeschlagen · ") +
                edit->property("saveError06").toString()
      : drive && drive->tracks(edit) ? drive->status()
      : edit->document()->isModified() ||
              edit->property("saveTarget06").toString().isEmpty()
          ? QString("○ Noch nicht gespeichert")
          : QString("✓ Lokal gesichert");
  const auto text =
      (drive ? drive->accountStatus() + " · " : QString()) + docStatus + "\n" +
      (projectName.isEmpty() ? "Unbenannt" : projectName) + " · " +
      (drive && drive->tracks(edit) ? "Google Drive / Projekte"
       : path.isEmpty()             ? "Speicherziel noch nicht gewählt"
                                    : path);
  const bool important = text.contains(QRegularExpression(
      "fehl|fehler|konflikt|nicht gesichert|abgelehnt|verweigert",
      QRegularExpression::CaseInsensitiveOption));
  accountLabel06->setText(drive ? drive->accountStatus() : "○ Nicht verbunden");
  accountLabel06->setToolTip(accountLabel06->text());
  projectLocation06->setText(
      (projectName.isEmpty() ? "Unbenannt" : projectName) + " · " +
      (drive && drive->tracks(edit) ? "Drive / Projekte"
       : path.isEmpty()             ? "Ziel offen"
                                    : path));
  projectLocation06->setToolTip(text);
  storageSummary->setText(docStatus);
  storageSummary->setToolTip(text);
  storageSummary->setWordWrap(true);
  storageSummary->setStyleSheet(important ? "color:#8e1515;font-weight:bold"
                                          : "color:#20262c");
  fallbackStatus->setText(text);
  fallbackStatus->setToolTip(text);
  fallbackStatus->setVisible(important ||
                             (splitter && (!splitter->widget(1)->isVisible() ||
                                           splitter->sizes().value(1) < 40)));
  fallbackStatus->setStyleSheet(important ? "color:#8e1515;font-weight:bold"
                                          : "color:#20262c");
}
