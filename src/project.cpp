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
void castingDialog(Editor *e, QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Rollen, Casting & Koordination");
  d.resize(1050, 650);
  auto layout = new QVBoxLayout(&d);
  auto tabs = new QTabWidget;
  layout->addWidget(tabs);
  auto registry = roles(e);
  auto rolePage = new QWidget;
  auto roleLayout = new QVBoxLayout(rolePage);
  auto filter = new QLineEdit;
  filter->setPlaceholderText("Rollen filtern");
  filter->setAccessibleName("Rollen filtern");
  roleLayout->addWidget(filter);
  auto rt =
      table(rolePage, {"Rolle", "Farbe", "Beschreibung", "Alter", "Stimme",
                       "Direkter Sprecher / Alias", "Takes", "Szenen"});
  rt->setObjectName("role-table");
  roleLayout->addWidget(rt);
  auto addRole = new QPushButton("Rolle anlegen …");
  roleLayout->addWidget(addRole);
  tabs->addTab(rolePage, "Rollen");
  std::function<void()> fillRoles = [&] {
    QSignalBlocker block(rt);
    rt->setSortingEnabled(false);
    rt->setRowCount(0);
    auto registry = roles(e);
    auto s = e->snapshot();
    Analysis a(s);
    for (auto id : registry.keys()) {
      int row = rt->rowCount();
      rt->insertRow(row);
      auto r = registry[id].toObject();
      int takes = 0;
      QSet<int> scenes;
      for (auto take : a.takes)
        if (s.roles.value(key(take.role)) == id) {
          takes++;
          scenes.insert(take.scene);
        }
      for (int col = 0; col < 6; col++)
        cell(rt, row, col,
             col == 5 ? e->speakers.value(id)
                      : r.value(QStringList{"name", "color", "description",
                                            "age", "voice"}[col])
                            .toString(),
             id);
      cell(rt, row, 6, QString::number(takes))
          ->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable);
      cell(rt, row, 7, QString::number(scenes.size()))
          ->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable);
    }
    rt->setSortingEnabled(true);
    rt->sortItems(0);
  };
  fillRoles();
  QObject::connect(filter, &QLineEdit::textChanged, &d, [&](QString text) {
    for (int row = 0; row < rt->rowCount(); row++)
      rt->setRowHidden(
          row, !rt->item(row, 0)->text().contains(text, Qt::CaseInsensitive));
  });
  QObject::connect(addRole, &QPushButton::clicked, &d, [&] {
    bool ok;
    auto name = QInputDialog::getText(&d, "Neue Rolle", "Rollenname",
                                      QLineEdit::Normal, {}, &ok)
                    .simplified();
    if (!ok || name.isEmpty())
      return;
    auto p = project(e), registry = roles(e);
    for (auto value : registry)
      if (key(value.toObject()["name"].toString()) == key(name)) {
        QMessageBox::warning(&d, "Rolle", "Rollenname bereits vorhanden.");
        return;
      }
    registry[uid()] = QJsonObject{{"name", name}};
    p["roles"] = registry;
    store(e, p);
    fillRoles();
  });
  QObject::connect(rt, &QTableWidget::cellChanged, &d, [&](int row, int col) {
    if (col > 5)
      return;
    auto id = rt->item(row, 0)->data(Qt::UserRole).toString();
    auto value = rt->item(row, col)->text();
    auto p = project(e), registry = p["roles"].toObject(),
         r = registry[id].toObject();
    if (col == 0) {
      auto name = value.simplified();
      bool duplicate = name.isEmpty();
      for (auto other : registry.keys())
        if (other != id &&
            key(registry[other].toObject()["name"].toString()) == key(name))
          duplicate = true;
      if (duplicate) {
        QMessageBox::warning(&d, "Rolle",
                             "Rollenname ist leer oder bereits vergeben.");
        fillRoles();
        return;
      }
      e->renameRole(id, name);
      p = project(e);
      registry = p["roles"].toObject();
      r = registry[id].toObject();
      r["name"] = name;
    } else if (col == 5) {
      e->speakers[id] = value.simplified();
      auto final = p["final"].toObject();
      final.remove(id);
      p["final"] = final;
    } else {
      auto field =
          QStringList{"name", "color", "description", "age", "voice"}[col];
      if (col == 1 && !value.isEmpty() && !QColor(value).isValid()) {
        fillRoles();
        return;
      }
      r[field] = value;
    }
    registry[id] = r;
    p["roles"] = registry;
    store(e, p);
  });
  auto castPage = new QWidget;
  auto castLayout = new QVBoxLayout(castPage);
  auto ct =
      table(castPage, {"Rolle", "Forum-Alias", "Realname", "Hörproben / Links",
                       "Private Notizen", "Favorit", "Final"});
  ct->setObjectName("casting-table");
  castLayout->addWidget(ct);
  auto castButtons = new QHBoxLayout;
  auto addCast = new QPushButton("Bewerbung hinzufügen …"),
       removeCast = new QPushButton("Bewerbung entfernen");
  castButtons->addWidget(addCast);
  castButtons->addWidget(removeCast);
  castLayout->addLayout(castButtons);
  tabs->addTab(castPage, "Casting");
  std::function<void()> fillCast = [&] {
    QSignalBlocker block(ct);
    ct->setRowCount(0);
    auto p = project(e), registry = roles(e), people = p["people"].toObject(),
         final = p["final"].toObject();
    for (auto value : p["applications"].toArray()) {
      auto app = value.toObject();
      auto person = people[app["person"].toString()].toObject();
      int row = ct->rowCount();
      ct->insertRow(row);
      cell(ct, row, 0,
           registry[app["role"].toString()].toObject()["name"].toString(),
           app["id"].toString())
          ->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable);
      cell(ct, row, 1, person["alias"].toString());
      cell(ct, row, 2, person["realName"].toString());
      cell(ct, row, 3, person["samples"].toString());
      cell(ct, row, 4, app["notes"].toString());
      check(ct, row, 5, app["favorite"].toBool());
      check(ct, row, 6, final[app["role"].toString()] == app["person"]);
    }
  };
  fillCast();
  QObject::connect(addCast, &QPushButton::clicked, &d, [&] {
    auto p = project(e), registry = roles(e), people = p["people"].toObject();
    QStringList names, ids;
    for (auto id : registry.keys()) {
      ids << id;
      names << registry[id].toObject()["name"].toString();
    }
    if (names.isEmpty()) {
      QMessageBox::information(&d, "Casting", "Zuerst eine Rolle anlegen.");
      return;
    }
    bool ok;
    auto name =
        QInputDialog::getItem(&d, "Bewerbung", "Rolle", names, 0, false, &ok);
    if (!ok)
      return;
    QStringList aliases;
    for (auto value : people)
      aliases << value.toObject()["alias"].toString();
    auto alias = QInputDialog::getItem(&d, "Bewerbung", "Forum-Alias", aliases,
                                       0, true, &ok)
                     .simplified();
    if (!ok || alias.isEmpty())
      return;
    QString person;
    for (auto id : people.keys())
      if (key(people[id].toObject()["alias"].toString()) == key(alias))
        person = id;
    if (person.isEmpty()) {
      person = uid();
      people[person] = QJsonObject{{"alias", alias}};
    }
    auto apps = p["applications"].toArray();
    apps.append(QJsonObject{{"id", uid()},
                            {"role", ids.value(names.indexOf(name))},
                            {"person", person}});
    p["people"] = people;
    p["applications"] = apps;
    store(e, p);
    fillCast();
  });
  QObject::connect(removeCast, &QPushButton::clicked, &d, [&] {
    int row = ct->currentRow();
    if (row < 0)
      return;
    auto id = ct->item(row, 0)->data(Qt::UserRole).toString();
    auto p = project(e);
    auto apps = p["applications"].toArray();
    for (int i = apps.size() - 1; i >= 0; i--)
      if (apps[i].toObject()["id"] == id)
        apps.removeAt(i);
    p["applications"] = apps;
    store(e, p);
    fillCast();
  });
  QObject::connect(ct, &QTableWidget::cellChanged, &d, [&](int row, int col) {
    if (col == 0)
      return;
    auto id = ct->item(row, 0)->data(Qt::UserRole).toString();
    auto p = project(e), people = p["people"].toObject(),
         final = p["final"].toObject();
    auto apps = p["applications"].toArray();
    for (int i = 0; i < apps.size(); i++) {
      auto app = apps[i].toObject();
      if (app["id"] != id)
        continue;
      auto rid = app["role"].toString(), pid = app["person"].toString();
      auto person = people[pid].toObject();
      auto value = ct->item(row, col)->text();
      if (col < 4) {
        if (col == 1 && value.trimmed().isEmpty()) {
          fillCast();
          return;
        }
        person[QStringList{"", "alias", "realName", "samples"}[col]] = value;
        people[pid] = person;
        if (col == 1)
          for (auto role : final.keys())
            if (final[role] == pid)
              e->speakers[role] = value;
      } else if (col == 4)
        app["notes"] = value;
      else if (col == 5)
        app["favorite"] = ct->item(row, col)->checkState() == Qt::Checked;
      else if (col == 6) {
        if (ct->item(row, col)->checkState() == Qt::Checked) {
          final[rid] = pid;
          e->speakers[rid] = person["alias"].toString();
        } else if (final[rid] == pid) {
          final.remove(rid);
          e->speakers.remove(rid);
        }
      }
      apps[i] = app;
      break;
    }
    p["people"] = people;
    p["final"] = final;
    p["applications"] = apps;
    store(e, p);
    if (col == 6)
      fillCast();
  });
  auto coordPage = new QWidget;
  auto coordLayout = new QVBoxLayout(coordPage);
  auto status = new QComboBox;
  status->addItems({"Alle", "Takes offen", "Takes abgegeben"});
  coordLayout->addWidget(status);
  auto st = table(coordPage, {"Rolle / Aufgabe", "Sprecher", "Kontaktiert",
                              "Zugesagt", "Skript gesendet", "Takes abgegeben",
                              "Frist", "Retakes", "Private Notizen"});
  st->setObjectName("coordination-table");
  coordLayout->addWidget(st);
  auto addCredit = new QPushButton("Aufgabe ohne Dialogrolle …");
  coordLayout->addWidget(addCredit);
  tabs->addTab(coordPage, "Koordination");
  std::function<void()> fillState = [&] {
    QSignalBlocker block(st);
    st->setRowCount(0);
    auto p = project(e), registry = roles(e);
    auto insert = [&](QString id, QString role, QString person,
                      QJsonObject state, bool credit) {
      if (status->currentIndex() == 1 && state["submitted"].toBool() ||
          status->currentIndex() == 2 && !state["submitted"].toBool())
        return;
      int row = st->rowCount();
      st->insertRow(row);
      auto name = cell(st, row, 0, role, id);
      name->setData(Qt::UserRole + 1, credit);
      name->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable);
      cell(st, row, 1, person)
          ->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable);
      for (int col = 2; col < 6; col++)
        check(st, row, col,
              state[QStringList{"contacted", "confirmed", "sent",
                                "submitted"}[col - 2]]
                  .toBool());
      for (int col = 6; col < 9; col++)
        cell(st, row, col,
             state[QStringList{"deadline", "retakes", "notes"}[col - 6]]
                 .toString());
    };
    for (auto id : registry.keys())
      if (!e->speakers.value(id).isEmpty())
        insert(id, registry[id].toObject()["name"].toString(), e->speakers[id],
               p["coordination"].toObject()[id].toObject(), false);
    for (auto value : p["credits"].toArray()) {
      auto credit = value.toObject();
      insert(credit["id"].toString(), credit["task"].toString(),
             credit["person"].toString(), credit["state"].toObject(), true);
    }
  };
  QObject::connect(status, &QComboBox::currentIndexChanged, &d,
                   [&] { fillState(); });
  QObject::connect(tabs, &QTabWidget::currentChanged, &d, [&](int tab) {
    if (tab == 0)
      fillRoles();
    if (tab == 1)
      fillCast();
    if (tab == 2)
      fillState();
  });
  QObject::connect(st, &QTableWidget::cellChanged, &d, [&](int row, int col) {
    if (col < 2)
      return;
    auto id = st->item(row, 0)->data(Qt::UserRole).toString();
    bool credit = st->item(row, 0)->data(Qt::UserRole + 1).toBool();
    auto p = project(e);
    auto states = p["coordination"].toObject();
    auto credits = p["credits"].toArray();
    QJsonObject state = states[id].toObject();
    int creditIndex = -1;
    if (credit)
      for (int i = 0; i < credits.size(); i++)
        if (credits[i].toObject()["id"] == id) {
          creditIndex = i;
          state = credits[i].toObject()["state"].toObject();
          break;
        }
    if (col < 6)
      state[QStringList{"contacted", "confirmed", "sent",
                        "submitted"}[col - 2]] =
          st->item(row, col)->checkState() == Qt::Checked;
    else
      state[QStringList{"deadline", "retakes", "notes"}[col - 6]] =
          st->item(row, col)->text();
    if (creditIndex >= 0) {
      auto object = credits[creditIndex].toObject();
      object["state"] = state;
      credits[creditIndex] = object;
      p["credits"] = credits;
    } else {
      states[id] = state;
      p["coordination"] = states;
    }
    store(e, p);
  });
  QObject::connect(addCredit, &QPushButton::clicked, &d, [&] {
    bool ok;
    auto task = QInputDialog::getText(&d, "Aufgabe", "Aufgabe, z. B. Credits",
                                      QLineEdit::Normal, {}, &ok)
                    .simplified();
    if (!ok || task.isEmpty())
      return;
    auto person = QInputDialog::getText(&d, "Aufgabe", "Mitwirkende Person",
                                        QLineEdit::Normal, {}, &ok)
                      .simplified();
    if (!ok)
      return;
    auto p = project(e);
    auto credits = p["credits"].toArray();
    credits.append(QJsonObject{{"id", uid()},
                               {"task", task},
                               {"person", person},
                               {"state", QJsonObject{}}});
    p["credits"] = credits;
    store(e, p);
    fillState();
  });
  fillState();
  auto close = new QDialogButtonBox(QDialogButtonBox::Close);
  layout->addWidget(close);
  QObject::connect(close, &QDialogButtonBox::rejected, &d, &QDialog::reject);
  d.exec();
  e->suggest();
}
void colorDialog(Editor *e, QWidget *parent) {
  QDialog d(parent);
  d.setWindowTitle("Formatfarben");
  auto form = new QFormLayout(&d);
  auto colors = studioContract()["elementColors"].toArray();
  for (auto kind : writingKinds()) {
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
