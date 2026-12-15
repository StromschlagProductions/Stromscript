#include "appearance.h"
#ifdef Q_OS_WIN
#include <dwmapi.h>
#include <shobjidl.h>
#include <windows.h>
#endif
namespace {
int percent = 100;
int px(int n) { return qRound(n * percent / 100.); }
class RoleDelegate : public QStyledItemDelegate {
public:
  using QStyledItemDelegate::QStyledItemDelegate;
  void initStyleOption(QStyleOptionViewItem *o,
                       const QModelIndex &i) const override {
    QStyledItemDelegate::initStyleOption(o, i);
    if (i.column() == 0) {
      o->font.setPixelSize(px(17));
      o->font.setBold(true);
      o->text = o->text.toUpper();
    }
  }
};
class AppearanceFilter : public QObject {
public:
  bool eventFilter(QObject *object, QEvent *event) override {
    auto w = qobject_cast<QWidget *>(object);
    if (!w)
      return false;
    if (event->type() == QEvent::Polish || event->type() == QEvent::Show) {
      if (auto t = qobject_cast<QTableWidget *>(w)) {
        t->verticalHeader()->setMinimumSectionSize(px(36));
        t->verticalHeader()->setDefaultSectionSize(px(46));
        if (QStringList{"role-table", "casting-overview", "coordination-table"}
                .contains(t->objectName()) &&
            !t->property("readableDelegate").toBool()) {
          t->setProperty("readableDelegate", true);
          t->setItemDelegate(new RoleDelegate(t));
        }
      }
    }
    if (event->type() == QEvent::Show && w->isWindow()) {
#ifdef Q_OS_WIN
      if (w->windowType() != Qt::Popup && w->windowType() != Qt::ToolTip) {
        BOOL dark = FALSE;
        DwmSetWindowAttribute(reinterpret_cast<HWND>(w->winId()), 20, &dark,
                              sizeof(dark));
      }
#endif
      if (auto d = qobject_cast<QDialog *>(w)) {
        if (!d->property("compactUi").toBool() &&
            !d->property("scrollableUi").toBool() && d->layout() &&
            !qobject_cast<QFileDialog *>(d) &&
            !qobject_cast<QMessageBox *>(d)) {
          d->setProperty("scrollableUi", true);
          auto content = new QWidget;
          content->setLayout(d->layout());
          auto scroll = new QScrollArea(d);
          scroll->setWidgetResizable(true);
          scroll->setFrameShape(QFrame::NoFrame);
          scroll->setWidget(content);
          auto layout = new QVBoxLayout(d);
          layout->setContentsMargins(0, 0, 0, 0);
          auto heading = new QLabel(d->windowTitle(), d);
          heading->setObjectName("dialog-title");
          heading->setContentsMargins(px(14), px(10), px(14), px(6));
          layout->addWidget(heading);
          layout->addWidget(scroll);
          d->setMinimumSize(0, 0);
          const auto available =
              d->screen()->availableGeometry().size() - QSize(40, 60);
          d->resize(d->size().boundedTo(available));
        }
      }
    }
    return false;
  }
};
QString sheet() {
  QString s = R"(
QWidget {color:#20262C;selection-color:#172027;selection-background-color:#CCD9E2;}
QMainWindow,QDialog,QWidget#desk {background:#E8EAEC;}
QDialog,QMenu,QMenuBar,QToolBar,QStatusBar,QTabWidget,QScrollArea {background:#F5F6F7;}
QLabel,QGroupBox,QCheckBox,QRadioButton {background:transparent;}
QMenu,QMenuBar,QAbstractButton,QLabel,QGroupBox,QLineEdit,QComboBox,QAbstractSpinBox,QPlainTextEdit,QTextBrowser,QAbstractItemView {font-size:@16@px;}
QToolTip {color:#20262C;background:#FFF;border:1px solid #6B7680;padding:5px;font-size:@14@px;}
QPushButton,QToolButton {background:#F4F6F8;color:#20262C;border:1px solid #8B959E;border-radius:3px;padding:@6@px @10@px;font-size:@16@px;}
QPushButton:hover,QToolButton:hover {background:#DFE7ED;border-color:#536C7D;}
QPushButton:pressed,QToolButton:pressed,QToolButton:checked {background:#CBD8E2;color:#172027;}
QPushButton:focus,QToolButton:focus,QLineEdit:focus,QComboBox:focus,QAbstractSpinBox:focus,QPlainTextEdit:focus {border:2px solid #245C83;}
QWidget:disabled {color:#5C6268;}
QPushButton:disabled,QToolButton:disabled,QLineEdit:disabled,QComboBox:disabled,QAbstractSpinBox:disabled {color:#5C6268;background:#E9EDF0;border-color:#B1B8BF;}
QLineEdit,QComboBox,QAbstractSpinBox,QPlainTextEdit,QTextEdit,QTextBrowser,QAbstractItemView {background:#FFF;color:#20262C;border:1px solid #919BA4;padding:@4@px;selection-background-color:#CCD9E2;selection-color:#172027;}
QComboBox QAbstractItemView {background:#FFF;color:#20262C;selection-background-color:#CCD9E2;selection-color:#172027;}
QTableView {alternate-background-color:#F4F6F8;gridline-color:#A7B0B8;}
QTableView::item {border-bottom:1px solid #A7B0B8;padding:0px @6@px;}
QAbstractItemView::item:selected {background:#CCD9E2;color:#172027;}
QAbstractItemView::item:hover {background:#E7EDF2;color:#172027;}
QHeaderView,QHeaderView::section,QTableCornerButton::section {background:#E9EDF0;color:#20262C;}
QHeaderView::section {font-size:@15@px;font-weight:bold;border:0;border-bottom:1px solid #919BA4;padding:@7@px;}
QTabWidget::pane {background:#F5F6F7;border:1px solid #A7B0B8;}
QTabBar::tab {background:#E3E7EB;color:#28333B;font-size:@16@px;padding:@10@px @16@px;border-bottom:3px solid transparent;}
QTabBar::tab:selected {background:#FFF;color:#142C3C;font-weight:bold;border-bottom:3px solid #245C83;}
QTabBar::tab:hover {background:#DCE6ED;color:#142C3C;}
QMenu {border:1px solid #919BA4;padding:4px;}
QMenu::item {padding:@8@px @26@px;}
QMenu::item:selected,QMenuBar::item:selected {background:#CCD9E2;color:#172027;}
QMenu::item:disabled {color:#5C6268;}
QMenu::separator {height:1px;background:#A7B0B8;margin:4px;}
QMenuBar::item {padding:@8@px @10@px;}
QToolBar {spacing:4px;padding:4px;border:0;}
QStatusBar {font-size:@14@px;padding:3px;}
QStatusBar QLabel {font-size:@14@px;}
QSplitter::handle {background:#C4CBD1;width:5px;}
QScrollBar {background:#E9EDF0;}
QScrollBar::handle {background:#919BA4;min-height:24px;min-width:24px;border:2px solid #E9EDF0;border-radius:3px;}
QScrollBar::handle:hover {background:#536C7D;}
QCheckBox,QRadioButton {color:#20262C;spacing:@8@px;}
QCheckBox::indicator,QAbstractItemView::indicator,QGroupBox::indicator {width:@20@px;height:@20@px;background:#FFFFFF;border:1px solid #536C7D;border-radius:2px;}
QCheckBox::indicator:checked,QAbstractItemView::indicator:checked,QGroupBox::indicator:checked {background:#245C83;border-color:#245C83;image:url(:/shared/icons/check.png);}
QCheckBox::indicator:disabled,QAbstractItemView::indicator:disabled {background:#E9EDF0;border-color:#919BA4;}
QCheckBox::indicator:checked:disabled,QAbstractItemView::indicator:checked:disabled {background:#5C6268;image:url(:/shared/icons/check.png);}
QRadioButton::indicator {width:@20@px;height:@20@px;background:#FFFFFF;border:1px solid #536C7D;border-radius:@10@px;}
QRadioButton::indicator:checked {background:#245C83;image:url(:/shared/icons/radio.png);}
QGroupBox {border:1px solid #A7B0B8;margin-top:12px;padding:12px;}
QGroupBox::title {subcontrol-origin:margin;padding:0 5px;color:#20262C;}
QLabel#dialog-title {font-size:@22@px;font-weight:bold;}
QWidget#toolbar-brand {background:transparent;}
QLabel#brand-title {font-family:"Selawik";font-weight:700;font-size:20px;background:transparent;}
QLabel#brand-mark {background:transparent;padding:0;}
QWidget#navigator,QListWidget#scenes {background:#F4F5F6;color:#20262C;border:0;}
QListWidget#scenes::item:selected {background:#DCE1E6;color:#172027;}
QLabel#heading {font-size:@14@px;font-weight:bold;padding:@10@px;}
QListWidget#suggestions {font-size:@16@px;background:#FFF;color:#20262C;border:1px solid #536C7D;}
)";
  s += R"(
QMenuBar::item {padding:1px 8px;}
QToolBar {padding:0px;spacing:2px;}
QToolBar QToolButton {padding:2px 4px;}
QToolBar QComboBox {padding:2px 5px;}
QTabBar#document-tabs::tab {padding:1px 7px;}
QWidget#writing-toolbar {background:#F5F6F7;}
QWidget#navigator-status QLabel,QLabel#workspace-status {font-size:@14@px;}
QWidget#navigator-status QToolButton {padding:1px 3px;font-size:@14@px;}
)";
  for (int n : {4, 6, 7, 8, 10, 14, 15, 16, 20, 22, 26})
    s.replace(QString("@%1@").arg(n), QString::number(px(n)));
  return s;
}
} // namespace
int uiScale() { return percent; }
void setUiScale(int value) {
  percent = qBound(75, value, 250);
  QSettings().setValue("uiScale", percent);
  QFont font(QApplication::font());
#ifdef Q_OS_WIN
  font.setFamily("Segoe UI");
#else
  font.setFamily("sans-serif");
#endif
  font.setPointSizeF(12. * percent / 100.);
  QApplication::setFont(font);
  qApp->setStyleSheet(sheet());
  for (auto w : QApplication::allWidgets()) {
    if (auto t = qobject_cast<QTableWidget *>(w)) {
      t->verticalHeader()->setMinimumSectionSize(px(36));
      t->verticalHeader()->setDefaultSectionSize(px(46));
    }
    if (w->objectName() == "brand-mark")
      if (auto mark = qobject_cast<QLabel *>(w))
        mark->setPixmap(
            QPixmap(":/assets/stromschlag-audio-logo-white.png")
                .scaled(40, 40, Qt::KeepAspectRatio, Qt::SmoothTransformation));
    if (auto bar = qobject_cast<QToolBar *>(w))
      bar->setIconSize(QSize(20, 20));
  }
}
void installAppearance() {
  static bool installed = false;
  if (!installed) {
    QApplication::setAttribute(Qt::AA_DontUseNativeDialogs);
    QApplication::setStyle("Fusion");
    qApp->setProperty("controlledStyle", QApplication::style()->objectName());
#if QT_VERSION >= QT_VERSION_CHECK(6, 8, 0)
    QGuiApplication::styleHints()->setColorScheme(Qt::ColorScheme::Light);
#endif
    qApp->installEventFilter(new AppearanceFilter);
#ifdef Q_OS_WIN
    SetCurrentProcessExplicitAppUserModelID(
        L"StromschlagProductions.Stromscript");
#endif
    installed = true;
  }
  QPalette p;
  const QList<QPair<QPalette::ColorRole, QColor>> colors = {
      {QPalette::Window, "#F5F6F7"},
      {QPalette::WindowText, "#20262C"},
      {QPalette::Base, "#FFFFFF"},
      {QPalette::AlternateBase, "#F4F6F8"},
      {QPalette::Text, "#20262C"},
      {QPalette::Button, "#F4F6F8"},
      {QPalette::ButtonText, "#20262C"},
      {QPalette::Highlight, "#CCD9E2"},
      {QPalette::HighlightedText, "#172027"},
      {QPalette::ToolTipBase, "#FFFFFF"},
      {QPalette::ToolTipText, "#20262C"},
      {QPalette::PlaceholderText, "#5C6268"},
      {QPalette::Link, "#1B5687"},
      {QPalette::LinkVisited, "#594480"},
      {QPalette::Light, "#FFFFFF"},
      {QPalette::Midlight, "#E9EDF0"},
      {QPalette::Mid, "#A7B0B8"},
      {QPalette::Dark, "#6B7680"},
      {QPalette::Shadow, "#28333B"},
      {QPalette::BrightText, "#20262C"}};
  for (auto group : {QPalette::Active, QPalette::Inactive, QPalette::Disabled})
    for (auto color : colors)
      p.setColor(group, color.first, color.second);
  for (auto role : {QPalette::WindowText, QPalette::Text, QPalette::ButtonText})
    p.setColor(QPalette::Disabled, role, QColor("#5C6268"));
  QApplication::setPalette(p);
  QApplication::setWindowIcon(QIcon(":/assets/stromscript-icon.png"));
  setUiScale(QSettings().value("uiScale", 100).toInt());
}
void uiScaleDialog(QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Oberflächenskalierung");
  d.setProperty("compactUi", true);
  auto layout = new QVBoxLayout(&d);
  auto description =
      new QLabel("Menüs und Verwaltung skalieren unabhängig vom Skriptzoom. "
                 "Seitengröße, Druck und PDF bleiben unverändert.");
  description->setWordWrap(true);
  description->setMaximumWidth(
      qMin(640, d.screen()->availableGeometry().width() - 80));
  description->setMinimumWidth(240);
  layout->addWidget(description);
  auto row = new QHBoxLayout;
  auto minus = new QPushButton("−"), plus = new QPushButton("+");
  auto input = new QSpinBox;
  input->setRange(75, 250);
  input->setSuffix(" %");
  input->setSingleStep(5);
  input->setValue(uiScale());
  input->setAccessibleName("Oberflächenskalierung in Prozent");
  auto presets = new QComboBox;
  presets->setAccessibleName("UI-Prozentvorgaben");
  for (int n : {100, 110, 125, 150, 175, 200})
    presets->addItem(QString::number(n) + " %", n);
  presets->setCurrentIndex(presets->findData(uiScale()));
  row->addWidget(minus);
  row->addWidget(input);
  row->addWidget(plus);
  row->addWidget(presets);
  layout->addLayout(row);
  QObject::connect(minus, &QPushButton::clicked, &d,
                   [=] { input->setValue(input->value() - 5); });
  QObject::connect(plus, &QPushButton::clicked, &d,
                   [=] { input->setValue(input->value() + 5); });
  QObject::connect(presets, &QComboBox::activated, &d, [=](int i) {
    input->setValue(presets->itemData(i).toInt());
  });
  QObject::connect(input, &QSpinBox::valueChanged, &d, [&d, presets](int n) {
    setUiScale(n);
    presets->setCurrentIndex(presets->findData(n));
    d.adjustSize();
  });
  auto close = new QDialogButtonBox(QDialogButtonBox::Close);
  layout->addWidget(close);
  QObject::connect(close, &QDialogButtonBox::rejected, &d, &QDialog::accept);
  d.exec();
}
QJsonObject appearanceEvidence() {
  QJsonObject out{
      {"uiScale", uiScale()},
      {"style", qApp->property("controlledStyle").toString()},
      {"window", QApplication::palette().color(QPalette::Window).name()},
      {"text", QApplication::palette().color(QPalette::Text).name()},
      {"base", QApplication::palette().color(QPalette::Base).name()},
      {"icon", !QApplication::windowIcon().isNull()}};
#ifdef Q_OS_WIN
  QSettings system(
      "HKEY_CURRENT_"
      "USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
      QSettings::NativeFormat);
  out["appsUseLightTheme"] = system.value("AppsUseLightTheme").toInt();
  out["systemUsesLightTheme"] = system.value("SystemUsesLightTheme").toInt();
#endif
  return out;
}
