#include "project.h"
#include "contracts.h"
namespace {
class CoverView : public QGraphicsView {
public:
  using QGraphicsView::QGraphicsView;
  std::function<void()> released;

protected:
  void mouseReleaseEvent(QMouseEvent *event) override {
    QGraphicsView::mouseReleaseEvent(event);
    if (released)
      released();
  }
};
QJsonObject project(Editor *e) { return e->extras.value("project").toObject(); }
void store(Editor *e, QJsonObject value) {
  if (!value.contains("id"))
    value["id"] = uid();
  value["revision"] = value.value("revision").toInt() + 1;
  e->extras["project"] = value;
  e->document()->setModified(true);
}
QJsonObject roles(Editor *e) {
  auto p = project(e), registry = p.value("roles").toObject();
  auto source = e->snapshot();
  QSet<QString> seen;
  for (const auto &b : source.blocks)
    if (b.kind == Role && !key(b.text()).isEmpty()) {
      auto id = source.roles.value(key(b.text()));
      if (!seen.contains(id)) {
        auto role = registry.value(id).toObject();
        role["name"] = b.text();
        registry[id] = role;
        seen.insert(id);
      }
    }
  p["roles"] = registry;
  e->extras["project"] = p;
  return registry;
}
QTableWidgetItem *cell(QTableWidget *t, int row, int column, QString text,
                       QString id = {}) {
  auto item = new QTableWidgetItem(text);
  item->setData(Qt::UserRole, id);
  t->setItem(row, column, item);
  return item;
}
QTableWidgetItem *check(QTableWidget *t, int row, int column, bool checked) {
  auto item = cell(t, row, column, {});
  item->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable |
                 Qt::ItemIsUserCheckable);
  item->setCheckState(checked ? Qt::Checked : Qt::Unchecked);
  return item;
}
QTableWidget *table(QWidget *parent, QStringList headers) {
  auto t = new QTableWidget(0, headers.size(), parent);
  t->setHorizontalHeaderLabels(headers);
  t->horizontalHeader()->setSectionResizeMode(QHeaderView::ResizeToContents);
  t->horizontalHeader()->setStretchLastSection(true);
  t->verticalHeader()->hide();
  t->setAlternatingRowColors(true);
  return t;
}
void csvSave(QWidget *parent, const QStringList &headers, QTableWidget *t) {
  auto dest = QFileDialog::getSaveFileName(parent, "Bericht speichern", {},
                                           "CSV (*.csv)");
  if (dest.isEmpty())
    return;
  QStringList lines;
  auto encode = [](QString text) {
    text.replace('"', "\"\"");
    return '"' + text + '"';
  };
  QStringList first;
  for (auto h : headers)
    first << encode(h);
  lines << first;
  for (int row = 0; row < t->rowCount(); row++) {
    QStringList values;
    for (int col = 0; col < t->columnCount(); col++)
      values << encode(t->item(row, col) ? t->item(row, col)->text()
                                         : QString());
    lines << values.join(';');
  }
  QSaveFile file(dest);
  auto bytes = QString(QChar(0xfeff)).toUtf8() + lines.join("\r\n").toUtf8();
  if (!file.open(QIODevice::WriteOnly) || file.write(bytes) != bytes.size() ||
      !file.commit())
    QMessageBox::warning(parent, "CSV", "Speichern fehlgeschlagen.");
}
} // namespace
void colorDialog(Editor *e, QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Formatfarben");
  auto form = new QFormLayout(&d);
  auto colors = studioContract()["elementColors"].toArray();
  for (auto kind : writingKinds()) {
    if (kind == Role)
      continue;
    auto button = new QPushButton;
    auto current = project(e)
                       .value("layout")
                       .toObject()
                       .value("colors")
                       .toObject()
                       .value(QString::number(kind))
                       .toString(colors[int(kind)].toString());
    button->setText(current);
    button->setStyleSheet("color:" + current);
    form->addRow(rules[kind].label, button);
    QObject::connect(button, &QPushButton::clicked, &d, [&, button, kind] {
      auto color =
          QColorDialog::getColor(QColor(button->text()), &d, "Formatfarbe");
      if (!color.isValid())
        return;
      button->setText(color.name());
      button->setStyleSheet("color:" + color.name());
      auto p = project(e), layout = p.value("layout").toObject(),
           custom = layout.value("colors").toObject();
      custom[QString::number(kind)] = color.name();
      layout["colors"] = custom;
      p["layout"] = layout;
      store(e, p);
      e->refreshStyles();
    });
  }
  auto close = new QDialogButtonBox(QDialogButtonBox::Close);
  form->addRow(close);
  QObject::connect(close, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  d.exec();
}

void coverDialog(Editor *e, QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Titelblatt gestalten");
  d.resize(950, 800);
  auto layout = new QVBoxLayout(&d);
  auto controls = new QHBoxLayout;
  layout->addLayout(controls);
  auto cover = project(e).value("cover").toObject();
  auto items = cover.value("items").toArray();
  auto enabled = new QCheckBox("Titelblatt im PDF");
  enabled->setChecked(cover.value("enabled").toBool());
  controls->addWidget(enabled);
  auto textButton = new QPushButton("Textfeld"),
       imageButton = new QPushButton("Bild …"),
       saveTemplate = new QPushButton("Vorlage speichern"),
       loadTemplate = new QPushButton("Vorlage laden");
  for (auto b : {textButton, imageButton, saveTemplate, loadTemplate})
    controls->addWidget(b);
  auto body = new QHBoxLayout;
  layout->addLayout(body, 1);
  QGraphicsScene scene;
  scene.setSceneRect(0, 0, 210 * unitsPerMm, 297 * unitsPerMm);
  scene.setBackgroundBrush(Qt::white);
  auto view = new CoverView(&scene);
  view->setBackgroundBrush(QColor("#E8EAEC"));
  view->setRenderHint(QPainter::Antialiasing);
  body->addWidget(view, 1);
  auto inspector = new QWidget;
  inspector->setFixedWidth(240);
  auto form = new QFormLayout(inspector);
  body->addWidget(inspector);
  auto text = new QPlainTextEdit;
  text->setAccessibleName("Titelblatttext");
  text->setMaximumHeight(150);
  form->addRow("Text", text);
  auto font = new QComboBox;
  font->addItems({"Courier Prime", "Sans Serif", "Serif"});
  form->addRow("Schrift", font);
  auto size = new QDoubleSpinBox;
  size->setRange(6, 96);
  size->setValue(24);
  form->addRow("Schriftgröße", size);
  auto align = new QComboBox;
  align->addItems({"Links", "Zentriert", "Rechts"});
  form->addRow("Ausrichtung", align);
  QList<QDoubleSpinBox *> measures;
  for (auto label : {"X (mm)", "Y (mm)", "Breite (mm)", "Höhe (mm)"}) {
    auto spin = new QDoubleSpinBox;
    spin->setRange(0, 297);
    spin->setDecimals(1);
    form->addRow(label, spin);
    measures << spin;
  }
  auto remove = new QPushButton("Feld entfernen");
  form->addRow(remove);
  int selected = -1;
  bool filling = false;
  auto collect = [&] {
    for (auto item : scene.items()) {
      if (!item->data(0).isValid())
        continue;
      int index = item->data(0).toInt();
      if (index < 0 || index >= items.size())
        continue;
      auto object = items[index].toObject();
      object["x"] = qBound(0., item->pos().x() / unitsPerMm, 210.);
      object["y"] = qBound(0., item->pos().y() / unitsPerMm, 297.);
      items[index] = object;
    }
  };
  std::function<void()> render = [&] {
    QSignalBlocker block(&scene);
    scene.clear();
    for (int i = 0; i < items.size(); i++) {
      auto object = items[i].toObject();
      QGraphicsItem *item = nullptr;
      double width = object["width"].toDouble(150) * unitsPerMm,
             height = object["height"].toDouble(20) * unitsPerMm;
      if (object["type"] == "image") {
        auto src = object["src"].toString();
        auto pix = QPixmap::fromImage(QImage::fromData(
            QByteArray::fromBase64(src.mid(src.indexOf(',') + 1).toLatin1())));
        auto scaled = pix.scaled(qRound(width), qRound(height),
                                 Qt::KeepAspectRatio, Qt::SmoothTransformation);
        auto box = scene.addRect(QRectF(0, 0, width, height), QPen(Qt::NoPen),
                                 QBrush(Qt::NoBrush));
        auto image = new QGraphicsPixmapItem(scaled, box);
        image->setPos((width - scaled.width()) / 2,
                      (height - scaled.height()) / 2);
        item = box;
      } else {
        auto label = scene.addText(object["text"].toString());
        auto family = object["font"].toString("Courier Prime");
        QFont f(family == "Helvetica"     ? "Arial"
                : family == "Times Roman" ? "Times New Roman"
                                          : family);
        f.setPixelSize(qRound(object["size"].toDouble(12) * 96. / 72));
        label->setFont(f);
        label->setTextWidth(width);
        label->document()->setDocumentMargin(0);
        auto option = label->document()->defaultTextOption();
        auto alignment = object["align"].toString();
        option.setAlignment(alignment == "center"  ? Qt::AlignHCenter
                            : alignment == "right" ? Qt::AlignRight
                                                   : Qt::AlignLeft);
        label->document()->setDefaultTextOption(option);
        item = label;
      }
      item->setPos(object["x"].toDouble() * unitsPerMm,
                   object["y"].toDouble() * unitsPerMm);
      item->setData(0, i);
      item->setFlags(QGraphicsItem::ItemIsMovable |
                     QGraphicsItem::ItemIsSelectable);
      if (i == selected)
        item->setSelected(true);
    }
  };
  auto loadInspector = [&] {
    filling = true;
    inspector->setEnabled(selected >= 0);
    if (selected >= 0 && selected < items.size()) {
      auto object = items[selected].toObject();
      text->setPlainText(object["text"].toString());
      size->setValue(object["size"].toDouble(12));
      font->setCurrentIndex(object["font"] == "Helvetica"     ? 1
                            : object["font"] == "Times Roman" ? 2
                                                              : 0);
      align->setCurrentIndex(object["align"] == "center"  ? 1
                             : object["align"] == "right" ? 2
                                                          : 0);
      for (int i = 0; i < 4; i++)
        measures[i]->setValue(
            object[QStringList{"x", "y", "width", "height"}[i]].toDouble());
      text->setEnabled(object["type"] == "text");
      font->setEnabled(object["type"] == "text");
      size->setEnabled(object["type"] == "text");
      align->setEnabled(object["type"] == "text");
    }
    filling = false;
  };
  view->released = [&] {
    collect();
    loadInspector();
  };
  QObject::connect(&scene, &QGraphicsScene::selectionChanged, &d, [&] {
    collect();
    auto selection = scene.selectedItems();
    selected = selection.isEmpty() ? -1 : selection.first()->data(0).toInt();
    loadInspector();
  });
  auto update = [&] {
    if (filling || selected < 0)
      return;
    collect();
    auto object = items[selected].toObject();
    object["text"] = text->toPlainText();
    object["size"] = size->value();
    object["font"] = QStringList{"Courier Prime", "Helvetica",
                                 "Times Roman"}[font->currentIndex()];
    object["align"] =
        QStringList{"left", "center", "right"}[align->currentIndex()];
    for (int i = 0; i < 4; i++)
      object[QStringList{"x", "y", "width", "height"}[i]] =
          qBound(i < 2 ? 0. : 1., measures[i]->value(),
                 i == 0 || i == 2 ? 210. : 297.);
    items[selected] = object;
    render();
  };
  QObject::connect(text, &QPlainTextEdit::textChanged, &d, update);
  QObject::connect(font, &QComboBox::activated, &d, update);
  QObject::connect(align, &QComboBox::activated, &d, update);
  QObject::connect(size, &QDoubleSpinBox::valueChanged, &d, update);
  for (auto spin : measures)
    QObject::connect(spin, &QDoubleSpinBox::valueChanged, &d, update);
  QObject::connect(textButton, &QPushButton::clicked, &d, [&] {
    collect();
    items.append(QJsonObject{{"id", uid()},
                             {"type", "text"},
                             {"x", 30},
                             {"y", 60},
                             {"width", 150},
                             {"height", 25},
                             {"text", "Titel"},
                             {"size", 24},
                             {"font", "Courier Prime"},
                             {"align", "center"}});
    selected = items.size() - 1;
    render();
    loadInspector();
  });
  QObject::connect(imageButton, &QPushButton::clicked, &d, [&] {
    auto filename = QFileDialog::getOpenFileName(&d, "Titelbild", {},
                                                 "Bilder (*.png *.jpg *.jpeg)");
    if (filename.isEmpty())
      return;
    QFile file(filename);
    if (!file.open(QIODevice::ReadOnly) || file.size() > 5000000) {
      QMessageBox::warning(&d, "Bild",
                           "Bild nicht lesbar oder größer als 5 MB.");
      return;
    }
    auto bytes = file.readAll();
    QImage image = QImage::fromData(bytes);
    if (image.isNull())
      return;
    QByteArray png;
    QBuffer buffer(&png);
    buffer.open(QIODevice::WriteOnly);
    image.save(&buffer, "PNG");
    collect();
    items.append(QJsonObject{{"id", uid()},
                             {"type", "image"},
                             {"x", 40},
                             {"y", 100},
                             {"width", 130},
                             {"height", 90},
                             {"src", "data:image/png;base64," +
                                         QString::fromLatin1(png.toBase64())}});
    selected = items.size() - 1;
    render();
    loadInspector();
  });
  QObject::connect(remove, &QPushButton::clicked, &d, [&] {
    if (selected < 0)
      return;
    collect();
    items.removeAt(selected);
    selected = -1;
    render();
    loadInspector();
  });
  QObject::connect(saveTemplate, &QPushButton::clicked, &d, [&] {
    collect();
    QSettings().setValue("coverTemplate04",
                         QJsonDocument(items).toJson(QJsonDocument::Compact));
  });
  QObject::connect(loadTemplate, &QPushButton::clicked, &d, [&] {
    auto saved = QJsonDocument::fromJson(
        QSettings().value("coverTemplate04").toByteArray());
    if (!saved.isArray())
      return;
    items = saved.array();
    selected = -1;
    render();
    loadInspector();
  });
  auto buttons =
      new QDialogButtonBox(QDialogButtonBox::Save | QDialogButtonBox::Cancel);
  layout->addWidget(buttons);
  QObject::connect(buttons, &QDialogButtonBox::accepted, &d, &QDialog::accept);
  QObject::connect(buttons, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  render();
  loadInspector();
  QTimer::singleShot(
      0, &d, [&] { view->fitInView(scene.sceneRect(), Qt::KeepAspectRatio); });
  if (d.exec() != QDialog::Accepted)
    return;
  collect();
  cover["enabled"] = enabled->isChecked();
  cover["items"] = items;
  auto p = project(e);
  p["cover"] = cover;
  store(e, p);
}
void reportDialog(Editor *e, QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Berichte");
  d.resize(1000, 650);
  auto layout = new QVBoxLayout(&d);
  auto choose = new QComboBox;
  choose->addItems({"Szenen", "Rollen", "Sprecher", "Takes",
                    "Rollen-Szenen-Matrix", "Finale Credits", "Schauplätze",
                    "Atmo", "SFX", "Musik", "Sounddesign", "Dialoge"});
  layout->addWidget(choose);
  auto t = table(&d, {});
  t->setEditTriggers(QAbstractItemView::NoEditTriggers);
  layout->addWidget(t);
  auto source = e->snapshot();
  Analysis a(source);
  auto p = project(e);
  auto registry = roles(e);
  auto output = outputDocument(source, e->profile);
  QStringList headers;
  auto add = [&](QStringList values, int block) {
    int row = t->rowCount();
    t->insertRow(row);
    for (int col = 0; col < values.size(); col++) {
      auto item = cell(t, row, col, values[col]);
      item->setData(Qt::UserRole, block);
    }
  };
  auto populate = [&] {
    t->setRowCount(0);
    int type = choose->currentIndex();
    if (type == 0 || type == 6) {
      headers = {"Szene",  "Überschrift", "Startseite",
                 "Umfang", "Rollen",      "Takes"};
      t->setColumnCount(headers.size());
      for (int i = 0; i < source.blocks.size(); i++)
        if (source.blocks[i].kind == Scene) {
          auto first = output->findBlockByNumber(i);
          int start =
              int(output->documentLayout()->blockBoundingRect(first).top() /
                  (297 * unitsPerMm)) +
              1;
          int end = output->pageCount();
          for (int j = i + 1; j < source.blocks.size(); j++)
            if (source.blocks[j].kind == Scene) {
              end = int(output->documentLayout()
                            ->blockBoundingRect(output->findBlockByNumber(j))
                            .top() /
                        (297 * unitsPerMm)) +
                    1;
              break;
            }
          int takes = 0;
          for (auto take : a.takes)
            if (take.scene == a.sceneNumber[i])
              takes++;
          add({QString::number(a.sceneNumber[i]), source.blocks[i].text(),
               QString::number(start), QString::number(end - start + 1),
               a.cast[i].join(", "), QString::number(takes)},
              i);
        }
    } else if (type == 1 || type == 4) {
      headers = type == 1 ? QStringList{"Rolle", "Takes", "Wörter", "Szenen"}
                          : QStringList{"Rolle"};
      QList<int> sceneNumbers;
      if (type == 4)
        for (int n : a.sceneNumber)
          if (n > 0 && !sceneNumbers.contains(n)) {
            sceneNumbers << n;
            headers << QString::number(n);
          }
      t->setColumnCount(headers.size());
      for (auto id : registry.keys()) {
        auto role = registry[id].toObject()["name"].toString();
        int takes = 0, words = 0, block = -1;
        QMap<int, int> scenes;
        for (auto take : a.takes)
          if (source.roles.value(key(take.role)) == id) {
            takes++;
            words += take.words;
            scenes[take.scene]++;
            if (block < 0)
              block = take.block;
          }
        QStringList row{role};
        if (type == 1) {
          QStringList numbers;
          for (auto n : scenes.keys())
            numbers << QString::number(n);
          row << QString::number(takes) << QString::number(words)
              << numbers.join(", ");
        } else
          for (int n : sceneNumbers)
            row << QString::number(scenes.value(n));
        add(row, block);
      }
    } else if (type == 2 || type == 5) {
      headers = {"Rolle / Aufgabe", "Sprecher / Forum-Alias"};
      t->setColumnCount(2);
      for (auto id : registry.keys())
        if (!e->speakers.value(id).isEmpty())
          add({registry[id].toObject()["name"].toString(), e->speakers[id]},
              -1);
      for (auto value : p["credits"].toArray()) {
        auto c = value.toObject();
        add({c["task"].toString(), c["person"].toString()}, -1);
      }
    } else if (type == 3) {
      headers = {"Take", "Szene", "Rolle", "Wörter"};
      t->setColumnCount(4);
      for (auto take : a.takes)
        add({QString::number(take.number), QString::number(take.scene),
             take.role, QString::number(take.words)},
            take.block);
    } else {
      headers = {"Szene", "Rolle / Typ", "Text"};
      t->setColumnCount(3);
      QString role;
      for (int i = 0; i < source.blocks.size(); i++) {
        auto b = source.blocks[i];
        if (b.kind == Scene)
          role.clear();
        if (b.kind == Role)
          role = b.text();
        if (type == 7 && b.kind == Atmosphere || type == 8 && b.kind == Sound ||
            type == 9 && b.kind == Music ||
            type == 10 &&
                (b.kind == Atmosphere || b.kind == Sound || b.kind == Music) ||
            type == 11 && b.kind == Dialogue)
          add({QString::number(a.sceneNumber[i]),
               b.kind == Dialogue ? role : rules[b.kind].label, b.text()},
              i);
      }
    }
    t->setHorizontalHeaderLabels(headers);
  };
  QObject::connect(choose, &QComboBox::currentIndexChanged, &d,
                   [&] { populate(); });
  QObject::connect(
      t, &QTableWidget::cellDoubleClicked, &d, [&](int row, int col) {
        int index = t->item(row, col)->data(Qt::UserRole).toInt();
        if (index < 0)
          return;
        d.accept();
        auto cursor = e->textCursor();
        cursor.setPosition(e->document()->findBlockByNumber(index).position());
        e->setTextCursor(cursor);
        e->ensureCursorVisible();
      });
  auto buttons = new QHBoxLayout;
  layout->addLayout(buttons);
  auto csv = new QPushButton("CSV …"), copy = new QPushButton("Kopieren"),
       pdf = new QPushButton("PDF …"), close = new QPushButton("Schließen");
  for (auto b : {csv, copy, pdf, close})
    buttons->addWidget(b);
  auto lines = [&] {
    QStringList out{headers.join(" · ")};
    for (int row = 0; row < t->rowCount(); row++) {
      QStringList values;
      for (int col = 0; col < t->columnCount(); col++)
        values << t->item(row, col)->text();
      out << values.join(" · ");
    }
    return out;
  };
  QObject::connect(csv, &QPushButton::clicked, &d,
                   [&] { csvSave(&d, headers, t); });
  QObject::connect(copy, &QPushButton::clicked, &d, [&] {
    QApplication::clipboard()->setText(lines().join('\n'));
  });
  QObject::connect(pdf, &QPushButton::clicked, &d, [&] {
    auto filename =
        QFileDialog::getSaveFileName(&d, "PDF-Bericht", {}, "PDF (*.pdf)");
    if (filename.isEmpty())
      return;
    Script report;
    for (auto line : lines()) {
      line.replace('\n', QChar::LineSeparator);
      line.replace('\r', QChar::LineSeparator);
      report.blocks.append({Action, uid(), {{line}}});
    }
    if (!exportPdf(report, Profile::preset(0), filename))
      QMessageBox::warning(&d, "PDF", "Ausgabe fehlgeschlagen.");
  });
  QObject::connect(close, &QPushButton::clicked, &d, &QDialog::reject);
  populate();
  d.exec();
}

void locationDialog(Editor *editor, QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Schauplätze");
  d.resize(650, 450);
  auto layout = new QVBoxLayout(&d);
  auto search = new QLineEdit;
  search->setPlaceholderText("Schauplätze filtern");
  search->setAccessibleName("Schauplätze filtern");
  layout->addWidget(search);
  auto list = new QListWidget;
  layout->addWidget(list);
  for (auto b = editor->document()->begin(); b.isValid(); b = b.next())
    if (Editor::kind(b) == Scene) {
      auto item = new QListWidgetItem(b.text().toUpper(), list);
      item->setData(Qt::UserRole, b.position());
    }
  QObject::connect(search, &QLineEdit::textChanged, &d, [&](QString text) {
    for (int i = 0; i < list->count(); ++i)
      list->item(i)->setHidden(
          !list->item(i)->text().contains(text, Qt::CaseInsensitive));
  });
  QObject::connect(list, &QListWidget::itemActivated, &d,
                   [&](QListWidgetItem *item) {
                     auto c = editor->textCursor();
                     c.setPosition(item->data(Qt::UserRole).toInt());
                     editor->setTextCursor(c);
                     editor->ensureCursorVisible();
                     d.accept();
                     editor->setFocus();
                   });
  auto buttons = new QDialogButtonBox(QDialogButtonBox::Close);
  layout->addWidget(buttons);
  QObject::connect(buttons, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  d.exec();
}
