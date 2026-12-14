#include "cover.h"
#include "appearance.h"
#include "project.h"
namespace {
constexpr double mm = 96. / 25.4;
QJsonObject classic() {
  QFile f(":/shared/cover-classic.json");
  f.open(QIODevice::ReadOnly);
  return QJsonDocument::fromJson(f.readAll()).object();
}
QImage imageOf(QJsonObject value) {
  auto src = value["src"].toString();
  return QImage::fromData(
      QByteArray::fromBase64(src.mid(src.indexOf(',') + 1).toLatin1()));
}
class TextEdit : public QGraphicsTextItem {
public:
  using QGraphicsTextItem::QGraphicsTextItem;
  std::function<void()> finished;
  void focusOutEvent(QFocusEvent *e) override {
    QGraphicsTextItem::focusOutEvent(e);
    if (finished)
      finished();
  }
};
class Node : public QGraphicsObject {
public:
  QJsonObject value;
  QImage bitmap;
  TextEdit *textEditor;
  bool editing = false, snap = true;
  int corner = -1;
  QPointF anchor;
  double ratio = 1;
  std::function<void()> changed;
  std::function<void(QPointF)> guides;
  explicit Node(QJsonObject v) : value(v) {
    if (value["type"] == "image")
      bitmap = imageOf(value);
    setData(Qt::UserRole, value["id"].toString());
    setData(Qt::UserRole + 1, value["type"].toString());
    setFlags(ItemIsSelectable | ItemIsMovable | ItemSendsGeometryChanges);
    setAcceptHoverEvents(true);
    setPos(value["x"].toDouble() * mm, value["y"].toDouble() * mm);
    textEditor = new TextEdit(this);
    textEditor->hide();
    textEditor->setTextInteractionFlags(Qt::TextEditorInteraction);
    textEditor->finished = [this] {
      if (!editing)
        return;
      value["text"] = textEditor->toPlainText();
      editing = false;
      textEditor->hide();
      update();
      if (changed)
        changed();
    };
  }
  void prepareResize() { prepareGeometryChange(); }
  QRectF box() const {
    return {0, 0, value["width"].toDouble(100) * mm,
            value["height"].toDouble(20) * mm};
  }
  QRectF boundingRect() const override { return box().adjusted(-8, -8, 8, 8); }
  QList<QPointF> corners() const {
    auto r = box();
    return {r.topLeft(), r.topRight(), r.bottomLeft(), r.bottomRight()};
  }
  void paint(QPainter *p, const QStyleOptionGraphicsItem *,
             QWidget *) override {
    auto r = box();
    p->save();
    p->setClipRect(r);
    if (value["type"] == "image") {
      const auto &image = bitmap;
      auto size = image.size().scaled(r.size().toSize(), Qt::KeepAspectRatio);
      p->drawImage(
          QRectF(r.center() - QPointF(size.width() / 2., size.height() / 2.),
                 size),
          image);
    } else if (!editing) {
      QTextDocument doc;
      formatCoverText(&doc, value);
      doc.setTextWidth(r.width());
      doc.drawContents(p, r);
    }
    p->restore();
    if (isSelected()) {
      QPen pen(QColor("#245C83"), 1.5);
      pen.setCosmetic(true);
      p->setPen(pen);
      p->setBrush(Qt::NoBrush);
      p->drawRect(r);
      p->setBrush(Qt::white);
      for (auto pt : corners())
        p->drawRect(QRectF(pt - QPointF(5, 5), QSizeF(10, 10)));
    }
  }
  QVariant itemChange(GraphicsItemChange change,
                      const QVariant &candidate) override {
    if (change == ItemPositionChange && scene()) {
      auto p = candidate.toPointF();
      auto r = box();
      p.setX(qBound(0., p.x(), qMax(0., 210 * mm - r.width())));
      p.setY(qBound(0., p.y(), qMax(0., 297 * mm - r.height())));
      double cx = p.x() + r.width() / 2, cy = p.y() + r.height() / 2;
      if (snap && corner < 0) {
        if (qAbs(cx - 105 * mm) < 2 * mm)
          p.setX(105 * mm - r.width() / 2);
        if (qAbs(cy - 148.5 * mm) < 2 * mm)
          p.setY(148.5 * mm - r.height() / 2);
      }
      if (guides)
        guides(p + QPointF(r.width() / 2, r.height() / 2));
      return p;
    }
    return QGraphicsObject::itemChange(change, candidate);
  }
  void mousePressEvent(QGraphicsSceneMouseEvent *e) override {
    corner = -1;
    if (isSelected())
      for (int i = 0; i < 4; ++i)
        if (QLineF(e->pos(), corners()[i]).length() < 12)
          corner = i;
    if (corner >= 0) {
      anchor = mapToScene(corners()[3 - corner]);
      const auto &image = bitmap;
      ratio = value["type"] == "image" && !image.isNull()
                  ? double(image.width()) / image.height()
                  : box().width() / box().height();
      e->accept();
      return;
    }
    QGraphicsObject::mousePressEvent(e);
  }
  void mouseMoveEvent(QGraphicsSceneMouseEvent *e) override {
    if (corner < 0) {
      QGraphicsObject::mouseMoveEvent(e);
      return;
    }
    auto delta = e->scenePos() - anchor;
    double width = qMax(5 * mm, qAbs(delta.x())),
           height = qMax(5 * mm, qAbs(delta.y()));
    bool left = corner == 0 || corner == 2, top = corner == 0 || corner == 1;
    double maxW = left ? anchor.x() : 210 * mm - anchor.x(),
           maxH = top ? anchor.y() : 297 * mm - anchor.y();
    if (value["type"] == "image") {
      width = qMin(qMax(width, height * ratio), qMin(maxW, maxH * ratio));
      height = width / ratio;
    } else {
      width = qMin(width, maxW);
      height = qMin(height, maxH);
    }
    prepareGeometryChange();
    value["width"] = width / mm;
    value["height"] = height / mm;
    setPos(anchor.x() - (left ? width : 0), anchor.y() - (top ? height : 0));
    update();
    e->accept();
  }
  void mouseReleaseEvent(QGraphicsSceneMouseEvent *e) override {
    if (corner < 0)
      QGraphicsObject::mouseReleaseEvent(e);
    corner = -1;
    if (changed)
      changed();
    if (guides)
      guides(QPointF(-100, -100));
  }
  void mouseDoubleClickEvent(QGraphicsSceneMouseEvent *e) override {
    if (value["type"] == "text") {
      if (scene())
        scene()->clearSelection();
      setSelected(true);
      editing = true;
      formatCoverText(textEditor->document(), value);
      textEditor->setTextWidth(box().width());
      textEditor->show();
      textEditor->setFocus();
      update();
      e->accept();
    } else
      QGraphicsObject::mouseDoubleClickEvent(e);
  }
  void hoverMoveEvent(QGraphicsSceneHoverEvent *e) override {
    bool resize = false;
    for (auto p : corners())
      resize |= isSelected() && QLineF(e->pos(), p).length() < 12;
    setCursor(resize ? Qt::SizeFDiagCursor : Qt::SizeAllCursor);
  }
};
class CoverDialog : public QDialog {
  Editor *editor;
  QGraphicsScene *scene;
  QGraphicsView *view;
  QJsonObject state;
  QVector<QJsonObject> history;
  int historyAt = 0;
  bool filling = false, rendering = false;
  QString selected;
  QListWidget *elements;
  QComboBox *fonts, *align, *templates, *blocks;
  QDoubleSpinBox *size;
  QPlainTextEdit *text;
  QCheckBox *bold, *italic, *underline, *enabled, *snap;
  QLineEdit *templateName;
  QSpinBox *zoom;
  QPushButton *undo, *redo, *color;
  QList<QDoubleSpinBox *> measures;
  QGraphicsLineItem *gx = nullptr, *gy = nullptr;
  QJsonObject savedTemplates() {
    auto saved = QJsonDocument::fromJson(
                     QSettings().value("coverTemplates043").toByteArray())
                     .object();
    auto old = QJsonDocument::fromJson(
        QSettings().value("coverTemplate04").toByteArray());
    if (old.isArray() && !old.array().isEmpty() &&
        !saved.contains("Altvorlage 0.4"))
      saved["Altvorlage 0.4"] =
          QJsonObject{{"enabled", false}, {"items", old.array()}};
    return saved;
  }
  Node *node() {
    for (auto item : scene->selectedItems())
      if (auto n = dynamic_cast<Node *>(item))
        return n;
    return nullptr;
  }
  QJsonArray collect() {
    QJsonArray out;
    QList<Node *> nodes;
    for (auto item : scene->items())
      if (auto n = dynamic_cast<Node *>(item))
        nodes << n;
    std::sort(nodes.begin(), nodes.end(),
              [](Node *a, Node *b) { return a->zValue() < b->zValue(); });
    for (auto n : nodes) {
      auto v = n->value;
      v["x"] = n->pos().x() / mm;
      v["y"] = n->pos().y() / mm;
      out << v;
    }
    return out;
  }
  void commit() {
    if (rendering)
      return;
    state["items"] = collect();
    state["enabled"] = enabled->isChecked();
    if (state != history[historyAt]) {
      history.resize(historyAt + 1);
      history << state;
      ++historyAt;
    }
    undo->setEnabled(historyAt > 0);
    redo->setEnabled(historyAt + 1 < history.size());
    refreshList();
  }
  void refreshList() {
    QSignalBlocker b(elements);
    elements->clear();
    for (auto v : state["items"].toArray()) {
      auto item = v.toObject();
      auto label = item["name"].toString(
          item["type"] == "image"
              ? "Grafik"
              : item["text"].toString().section('\n', 0, 0));
      auto row = new QListWidgetItem(label.left(70), elements);
      row->setData(Qt::UserRole, item["id"].toString());
      if (item["id"].toString() == selected)
        row->setSelected(true);
    }
  }
  void render() {
    rendering = true;
    {
      QSignalBlocker b(enabled);
      enabled->setChecked(state["enabled"].toBool());
    }
    scene->clear();
    gx = gy = nullptr;
    scene->setSceneRect(0, 0, 210 * mm, 297 * mm);
    auto page = scene->addRect(scene->sceneRect(), QPen(Qt::NoPen), Qt::white);
    page->setZValue(-10000);
    int z = 0;
    for (auto value : state["items"].toArray()) {
      auto n = new Node(value.toObject());
      n->snap = snap->isChecked();
      scene->addItem(n);
      n->setZValue(z++);
      n->changed = [this] {
        commit();
        inspect();
      };
      n->guides = [this](QPointF center) {
        if (!gx || !gy)
          return;
        gx->setVisible(qAbs(center.x() - 105 * mm) < 2 * mm);
        gy->setVisible(qAbs(center.y() - 148.5 * mm) < 2 * mm);
      };
      n->setSelected(n->value["id"].toString() == selected);
    }
    QPen pen(QColor("#245C83"), 1, Qt::DashLine);
    pen.setCosmetic(true);
    gx = scene->addLine(105 * mm, 0, 105 * mm, 297 * mm, pen);
    gy = scene->addLine(0, 148.5 * mm, 210 * mm, 148.5 * mm, pen);
    gx->setZValue(100000);
    gy->setZValue(100000);
    gx->hide();
    gy->hide();
    rendering = false;
    refreshList();
    inspect();
  }
  void inspect() {
    if (rendering)
      return;
    auto n = node();
    filling = true;
    if (n) {
      selected = n->value["id"].toString();
      auto v = n->value;
      text->setPlainText(v["text"].toString());
      fonts->setCurrentText(v["font"].toString("Courier Prime"));
      size->setValue(v["size"].toDouble(12));
      bold->setChecked(v["bold"].toBool());
      italic->setChecked(v["italic"].toBool());
      underline->setChecked(v["underline"].toBool());
      align->setCurrentIndex(
          qMax(0, align->findData(v["align"].toString("left"))));
      for (int i = 0; i < 4; ++i)
        measures[i]->setValue(i == 0 ? n->x() / mm
                              : i == 1
                                  ? n->y() / mm
                                  : v[i == 2 ? "width" : "height"].toDouble());
      color->setText(v["color"].toString("#000000"));
    }
    for (auto w : QList<QWidget *>{text, fonts, size, bold, italic, underline,
                                   align, color})
      w->setEnabled(n && n->value["type"] == "text");
    filling = false;
    refreshList();
  }
  void property(QString key, QJsonValue value) {
    if (filling)
      return;
    if (auto n = node()) {
      n->value[key] = value;
      n->update();
      commit();
    }
  }
  void addText(QString name = "Textfeld", QString text = "Neuer Text") {
    commit();
    auto v = QJsonObject{{"id", uid()},    {"name", name},
                         {"type", "text"}, {"text", text},
                         {"x", 30},        {"y", 55},
                         {"width", 150},   {"height", 25},
                         {"size", 18},     {"font", "Courier Prime"},
                         {"align", "left"}};
    auto items = state["items"].toArray();
    items << v;
    state["items"] = items;
    selected = v["id"].toString();
    render();
    commit();
  }
  void addImage(QString name = "Grafik") {
    auto file = QFileDialog::getOpenFileName(this, "Grafik hinzufügen", {},
                                             "Bilder (*.png *.jpg *.jpeg)");
    if (file.isEmpty())
      return;
    if (QFileInfo(file).size() > 5000000) {
      QMessageBox::warning(this, "Grafik", "Bild maximal 5 MB.");
      return;
    }
    QImage image(file);
    if (image.isNull())
      return;
    image =
        image.scaled(2000, 2000, Qt::KeepAspectRatio, Qt::SmoothTransformation);
    QByteArray data;
    QBuffer buffer(&data);
    buffer.open(QIODevice::WriteOnly);
    image.save(&buffer, "PNG");
    auto v = QJsonObject{
        {"id", uid()},
        {"name", name},
        {"type", "image"},
        {"x", (210 - qMin(120., 180. * image.width() / image.height())) / 2},
        {"y", 55},
        {"width", qMin(120., 180. * image.width() / image.height())},
        {"height", qMin(180., 120. * image.height() / image.width())},
        {"src",
         "data:image/png;base64," + QString::fromLatin1(data.toBase64())}};
    auto items = collect();
    items << v;
    state["items"] = items;
    selected = v["id"].toString();
    render();
    commit();
  }
  void changeLayer(int delta) {
    commit();
    auto items = state["items"].toArray();
    for (int i = 0; i < items.size(); ++i)
      if (items[i].toObject()["id"].toString() == selected) {
        int target = qBound(0, i + delta, int(items.size()) - 1);
        auto v = items.takeAt(i);
        items.insert(target, v);
        break;
      }
    state["items"] = items;
    render();
    commit();
  }
  void position(int operation) {
    if (auto n = node()) {
      auto r = n->box();
      auto p = n->pos();
      if (operation == 0)
        p.setX((210 * mm - r.width()) / 2);
      if (operation == 1)
        p.setY((297 * mm - r.height()) / 2);
      if (operation == 2)
        p.setX(0);
      if (operation == 3)
        p.setX(210 * mm - r.width());
      n->setPos(p);
      commit();
      inspect();
    }
  }

public:
  CoverDialog(Editor *e, QWidget *p) : QDialog(p), editor(e) {
    setWindowTitle("Titelblatt gestalten");
    resize(1500, 980);
    state = e->extras["project"].toObject()["cover"].toObject();
    if (!state.contains("items"))
      state = classic();
    history << state;
    auto layout = new QVBoxLayout(this);
    auto tools = new QToolBar;
    layout->addWidget(tools);
    enabled = new QCheckBox("Titelblatt im PDF");
    enabled->setChecked(state["enabled"].toBool());
    tools->addWidget(enabled);
    auto action = [&](QString label, auto fn) {
      auto a = tools->addAction(label);
      connect(a, &QAction::triggered, this, fn);
      return a;
    };
    action("Textfeld hinzufügen", [this] { addText(); });
    action("Grafik hinzufügen …", [this] { addImage(); });
    blocks = new QComboBox;
    blocks->addItems({"Titel", "Untertitel", "Autor", "Buch und Regie",
                      "Lektorat", "Produktion", "Copyright", "Versionsstand",
                      "Datum", "Adresse", "Kontaktinformationen", "Website",
                      "Logo", "Covergrafik"});
    tools->addWidget(blocks);
    action("Baustein hinzufügen", [this] {
      auto name = blocks->currentText();
      if (name == "Logo" || name == "Covergrafik")
        addImage(name);
      else
        addText(name, name == "Datum"
                          ? QDate::currentDate().toString("dd.MM.yyyy")
                          : name);
    });
    auto historyBar = new QHBoxLayout;
    layout->addLayout(historyBar);
    undo = new QPushButton("Rückgängig");
    redo = new QPushButton("Wiederholen");
    historyBar->addWidget(undo);
    historyBar->addWidget(redo);
    undo->setEnabled(false);
    redo->setEnabled(false);
    connect(undo, &QPushButton::clicked, this, [this] {
      if (historyAt > 0) {
        state = history[--historyAt];
        render();
        undo->setEnabled(historyAt > 0);
        redo->setEnabled(true);
      }
    });
    connect(redo, &QPushButton::clicked, this, [this] {
      if (historyAt + 1 < history.size()) {
        state = history[++historyAt];
        render();
        redo->setEnabled(historyAt + 1 < history.size());
        undo->setEnabled(true);
      }
    });
    auto shortcutUndo = new QShortcut(QKeySequence::Undo, this);
    connect(shortcutUndo, &QShortcut::activated, undo, &QPushButton::click);
    auto shortcutRedo = new QShortcut(QKeySequence("Ctrl+Shift+Z"), this);
    connect(shortcutRedo, &QShortcut::activated, redo, &QPushButton::click);
    snap = new QCheckBox("An Hilfslinien einrasten");
    snap->setChecked(true);
    historyBar->addWidget(snap);
    connect(snap, &QCheckBox::toggled, this, [this](bool on) {
      for (auto i : scene->items())
        if (auto n = dynamic_cast<Node *>(i))
          n->snap = on;
    });
    historyBar->addStretch();
    historyBar->addWidget(new QLabel("Titelblattzoom"));
    zoom = new QSpinBox;
    zoom->setAccessibleName("Titelblattzoom");
    zoom->setRange(20, 250);
    zoom->setSingleStep(5);
    zoom->setSuffix(" %");
    zoom->setValue(65);
    historyBar->addWidget(zoom);
    auto fit = new QPushButton("Seite einpassen");
    historyBar->addWidget(fit);
    auto body = new QHBoxLayout;
    layout->addLayout(body, 1);
    scene = new QGraphicsScene(this);
    view = new QGraphicsView(scene);
    view->setObjectName("cover-view");
    view->setBackgroundBrush(QColor("#E8EAEC"));
    view->setRenderHint(QPainter::Antialiasing);
    view->setDragMode(QGraphicsView::RubberBandDrag);
    body->addWidget(view, 1);
    connect(zoom, &QSpinBox::valueChanged, this, [this](int n) {
      view->setTransform(QTransform::fromScale(n / 100., n / 100.));
    });
    connect(fit, &QPushButton::clicked, this, [this] {
      view->fitInView(scene->sceneRect(), Qt::KeepAspectRatio);
      QSignalBlocker b(zoom);
      zoom->setValue(qRound(view->transform().m11() * 100));
    });
    auto panel = new QWidget;
    panel->setFixedWidth(qRound(350 * uiScale() / 100.));
    auto props = new QVBoxLayout(panel);
    body->addWidget(panel);
    elements = new QListWidget;
    elements->setObjectName("cover-elements");
    elements->setMaximumHeight(qRound(160 * uiScale() / 100.));
    props->addWidget(elements);
    connect(elements, &QListWidget::currentRowChanged, this, [this](int row) {
      if (row < 0)
        return;
      selected = elements->item(row)->data(Qt::UserRole).toString();
      rendering = true;
      for (auto i : scene->items())
        if (auto n = dynamic_cast<Node *>(i))
          n->setSelected(n->value["id"].toString() == selected);
      rendering = false;
      inspect();
    });
    auto addButton = [&](QString label, auto fn) {
      auto b = new QPushButton(label);
      props->addWidget(b);
      connect(b, &QPushButton::clicked, this, fn);
      return b;
    };
    addButton("Horizontal auf Seite zentrieren", [this] { position(0); });
    addButton("Vertikal auf Seite zentrieren", [this] { position(1); });
    auto alignRow = new QHBoxLayout;
    props->addLayout(alignRow);
    for (int op : {2, 3}) {
      auto b = new QPushButton(op == 2 ? "Element links" : "Element rechts");
      alignRow->addWidget(b);
      connect(b, &QPushButton::clicked, this, [this, op] { position(op); });
    }
    auto form = new QFormLayout;
    props->addLayout(form);
    text = new QPlainTextEdit;
    text->setAccessibleName("Titelblatttext");
    text->setMaximumHeight(qRound(90 * uiScale() / 100.));
    form->addRow("Text", text);
    connect(text, &QPlainTextEdit::textChanged, this, [this] {
      if (!filling)
        property("text", text->toPlainText());
    });
    fonts = new QComboBox;
    fonts->addItems({"Courier Prime", "Arial", "Times New Roman"});
    form->addRow("Schriftart", fonts);
    size = new QDoubleSpinBox;
    size->setAccessibleName("Titelblatt-Schriftgröße");
    size->setRange(6, 96);
    size->setSuffix(" pt");
    form->addRow("Schriftgröße", size);
    auto flags = new QHBoxLayout;
    bold = new QCheckBox("Fett");
    italic = new QCheckBox("Kursiv");
    underline = new QCheckBox("Unterstrichen");
    flags->addWidget(bold);
    flags->addWidget(italic);
    flags->addWidget(underline);
    props->addLayout(flags);
    color = new QPushButton("#000000");
    form->addRow("Schriftfarbe", color);
    align = new QComboBox;
    align->addItem("Links", "left");
    align->addItem("Zentriert", "center");
    align->addItem("Rechts", "right");
    form->addRow("Text im Feld", align);
    connect(fonts, &QComboBox::currentTextChanged, this,
            [this](QString s) { property("font", s); });
    connect(size, &QDoubleSpinBox::valueChanged, this,
            [this](double n) { property("size", n); });
    for (auto pair : QList<QPair<QCheckBox *, QString>>{
             {bold, "bold"}, {italic, "italic"}, {underline, "underline"}})
      connect(pair.first, &QCheckBox::toggled, this,
              [this, pair](bool v) { property(pair.second, v); });
    connect(align, &QComboBox::currentIndexChanged, this, [this](int) {
      property("align", align->currentData().toString());
    });
    connect(color, &QPushButton::clicked, this, [this] {
      auto c =
          QColorDialog::getColor(QColor(color->text()), this, "Schriftfarbe");
      if (c.isValid()) {
        property("color", c.name());
        inspect();
      }
    });
    auto precision = new QWidget;
    auto precisionForm = new QFormLayout(precision);
    for (auto field : {"X (mm)", "Y (mm)", "Breite (mm)", "Höhe (mm)"}) {
      auto spin = new QDoubleSpinBox;
      spin->setRange(0, 297);
      spin->setDecimals(1);
      measures << spin;
      precisionForm->addRow(field, spin);
      connect(spin, &QDoubleSpinBox::editingFinished, this, [this, spin] {
        if (filling)
          return;
        if (auto n = node()) {
          n->prepareResize();
          auto old = n->box();
          n->value["width"] = qMax(1., measures[2]->value());
          n->value["height"] = qMax(1., measures[3]->value());
          if (n->value["type"] == "image") {
            auto im = imageOf(n->value);
            if (!im.isNull() && measures.indexOf(spin) >= 2) {
              if (measures.indexOf(spin) == 3)
                n->value["width"] =
                    measures[3]->value() * im.width() / im.height();
              else
                n->value["height"] =
                    measures[2]->value() * im.height() / im.width();
            }
          }
          n->setPos(measures[0]->value() * mm, measures[1]->value() * mm);
          n->update();
          commit();
          inspect();
        }
      });
    }
    auto precisionToggle = addButton("Maße als Präzisionsoption", [precision] {
      precision->setVisible(!precision->isVisible());
    });
    props->addWidget(precision);
    precision->hide();
    Q_UNUSED(precisionToggle);
    auto operations = new QHBoxLayout;
    props->addLayout(operations);
    auto duplicate = new QPushButton("Duplizieren"),
         remove = new QPushButton("Löschen");
    operations->addWidget(duplicate);
    operations->addWidget(remove);
    connect(duplicate, &QPushButton::clicked, this, [this] {
      if (auto n = node()) {
        auto v = n->value;
        v["id"] = uid();
        v["x"] = qMin(190., n->x() / mm + 5);
        v["y"] = qMin(277., n->y() / mm + 5);
        auto items = collect();
        items << v;
        state["items"] = items;
        selected = v["id"].toString();
        render();
        commit();
      }
    });
    connect(remove, &QPushButton::clicked, this, [this] {
      auto items = collect();
      for (int i = items.size() - 1; i >= 0; --i)
        if (items[i].toObject()["id"].toString() == selected)
          items.removeAt(i);
      state["items"] = items;
      selected.clear();
      render();
      commit();
    });
    addButton("In den Vordergrund", [this] { changeLayer(10000); });
    addButton("In den Hintergrund", [this] { changeLayer(-10000); });
    props->addStretch();
    auto templateRow = new QHBoxLayout;
    layout->addLayout(templateRow);
    templates = new QComboBox;
    templates->setAccessibleName("Titelblattvorlagen");
    templates->addItem("Fade-In Classic");
    auto saved = savedTemplates();
    for (auto name : saved.keys())
      templates->addItem(name);
    templateRow->addWidget(templates);
    templateName = new QLineEdit;
    templateName->setPlaceholderText("Vorlagenname");
    templateName->setAccessibleName("Vorlagenname");
    templateRow->addWidget(templateName);
    auto save = new QPushButton("Vorlage speichern"),
         load = new QPushButton("Vorlage laden");
    templateRow->addWidget(save);
    templateRow->addWidget(load);
    connect(save, &QPushButton::clicked, this, [this] {
      auto name = templateName->text().simplified();
      if (name.isEmpty())
        return;
      commit();
      auto saved = savedTemplates();
      saved[name] = state;
      QSettings().setValue("coverTemplates043",
                           QJsonDocument(saved).toJson(QJsonDocument::Compact));
      if (templates->findText(name) < 0)
        templates->addItem(name);
      templates->setCurrentText(name);
    });
    connect(load, &QPushButton::clicked, this, [this] {
      auto name = templates->currentText();
      state = name == "Fade-In Classic" ? classic()
                                        : savedTemplates()[name].toObject();
      auto items = state["items"].toArray();
      for (int i = 0; i < items.size(); ++i) {
        auto v = items[i].toObject();
        v["id"] = uid();
        items[i] = v;
      }
      state["items"] = items;
      selected.clear();
      render();
      commit();
    });
    auto buttons =
        new QDialogButtonBox(QDialogButtonBox::Save | QDialogButtonBox::Cancel);
    layout->addWidget(buttons);
    connect(buttons, &QDialogButtonBox::accepted, this, &QDialog::accept);
    connect(buttons, &QDialogButtonBox::rejected, this, &QDialog::reject);
    connect(enabled, &QCheckBox::toggled, this, [this] { commit(); });
    connect(scene, &QGraphicsScene::selectionChanged, this,
            [this] { inspect(); });
    render();
    view->setTransform(QTransform::fromScale(.65, .65));
    QTimer::singleShot(0, this, [fit] { fit->click(); });
  }
  void save() {
    commit();
    auto p = editor->extras["project"].toObject();
    if (!p.contains("id"))
      p["id"] = uid();
    p["cover"] = state;
    p["revision"] = p["revision"].toInt() + 1;
    editor->extras["project"] = p;
    editor->document()->setModified(true);
  }
  ~CoverDialog() { rendering = true; }
};
} // namespace
void formatCoverText(QTextDocument *d, const QJsonObject &v) {
  auto family = v["font"].toString("Courier Prime");
  if (family == "Helvetica" || family == "Sans Serif")
    family = "Arial";
  if (family == "Times Roman" || family == "Serif")
    family = "Times New Roman";
  QFont f(family);
  f.setPixelSize(qRound(v["size"].toDouble(12) * 96. / 72));
  f.setBold(v["bold"].toBool());
  f.setItalic(v["italic"].toBool());
  f.setUnderline(v["underline"].toBool());
  d->setDefaultFont(f);
  d->setDocumentMargin(0);
  d->setPlainText(v["text"].toString());
  auto option = d->defaultTextOption();
  auto align = v["align"].toString();
  option.setAlignment(align == "center"  ? Qt::AlignHCenter
                      : align == "right" ? Qt::AlignRight
                                         : Qt::AlignLeft);
  option.setWrapMode(QTextOption::WrapAtWordBoundaryOrAnywhere);
  d->setDefaultTextOption(option);
  QTextCursor c(d);
  c.select(QTextCursor::Document);
  QTextCharFormat ink;
  ink.setForeground(QColor(v["color"].toString("#000000")));
  c.mergeCharFormat(ink);
}
void coverDialog(Editor *e, QWidget *parent) {
  CoverDialog d(e, parent);
  if (d.exec() == QDialog::Accepted)
    d.save();
}
