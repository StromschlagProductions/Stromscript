#include "project.h"
#include "appearance.h"
#include "contracts.h"
namespace {
class CoverView : public QGraphicsView {
public:
  using QGraphicsView::QGraphicsView;
  void resizeEvent(QResizeEvent *event) override {
    QGraphicsView::resizeEvent(event);
    if (scene())
      fitInView(scene()->sceneRect(), Qt::KeepAspectRatio);
  }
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
    QPixmap swatch(20, 20);
    swatch.fill(QColor(current));
    button->setIcon(QIcon(swatch));
    form->addRow(rules[kind].label, button);
    QObject::connect(button, &QPushButton::clicked, &d, [&, button, kind] {
      auto color =
          QColorDialog::getColor(QColor(button->text()), &d, "Formatfarbe");
      if (!color.isValid())
        return;
      button->setText(color.name());
      QPixmap swatch(20, 20);
      swatch.fill(color);
      button->setIcon(QIcon(swatch));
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
  t->horizontalHeader()->setMaximumSectionSize(400 * uiScale() / 100);
  t->setWordWrap(false);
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
          auto last = first;
          for (int j = i + 1;
               j < source.blocks.size() && source.blocks[j].kind != Scene; ++j)
            last = output->findBlockByNumber(j);
          const int end =
              int((output->documentLayout()->blockBoundingRect(last).bottom() -
                   1) /
                  (297 * unitsPerMm)) +
              1;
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
    for (int row = 0; row < t->rowCount(); ++row)
      for (int col = 0; col < t->columnCount(); ++col)
        if (auto item = t->item(row, col))
          item->setToolTip(item->text());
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
