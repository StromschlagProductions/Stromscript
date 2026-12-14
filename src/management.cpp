#include "project.h"
#include "reorder.h"
namespace {
QTableWidgetItem *item(QTableWidget *t, int row, int col, QString text,
                       QString id = {}) {
  auto i = new QTableWidgetItem(text);
  i->setData(Qt::UserRole, id);
  i->setToolTip(text);
  t->setItem(row, col, i);
  return i;
}
QTableWidget *table(QWidget *parent, QStringList headers) {
  auto t = new QTableWidget(0, headers.size(), parent);
  t->setHorizontalHeaderLabels(headers);
  t->horizontalHeader()->setSectionResizeMode(QHeaderView::ResizeToContents);
  t->horizontalHeader()->setStretchLastSection(true);
  t->verticalHeader()->hide();
  t->verticalHeader()->setDefaultSectionSize(27);
  t->setShowGrid(false);
  t->setSelectionBehavior(QAbstractItemView::SelectRows);
  t->setSelectionMode(QAbstractItemView::SingleSelection);
  return t;
}
void checked(QTableWidget *t, int row, int col, bool checked) {
  auto i = item(t, row, col, {});
  i->setFlags(Qt::ItemIsEnabled | Qt::ItemIsSelectable |
              Qt::ItemIsUserCheckable);
  i->setCheckState(checked ? Qt::Checked : Qt::Unchecked);
}
class Management final : public QDialog {
  Editor *e;
  QScrollArea *detailScroll;
  QTabWidget *tabs;
  RoleTable *rt;
  QTableWidget *overview, *applications, *coord;
  QLineEdit *roleSearch, *castingSearch, *coordSearch, *age, *voice, *newAlias;
  QPlainTextEdit *description;
  QComboBox *castStatus, *coordStatus, *direct;
  QLabel *summary, *detailTitle, *statistics;
  QListWidget *appearances;
  QWidget *detailPanel, *coordDetails;
  QVBoxLayout *coordDetailLayout;
  QString selected, selectedCoord;
  bool filling = false;
  QJsonObject data() const { return e->extras.value("project").toObject(); }
  void store(QJsonObject p) {
    if (!p.contains("id"))
      p["id"] = uid();
    p["revision"] = p["revision"].toInt() + 1;
    e->extras["project"] = p;
    e->document()->setModified(true);
  }
  QJsonObject roles() {
    auto p = data(), registry = p["roles"].toObject();
    auto source = e->snapshot();
    QSet<QString> seen;
    for (const auto &b : source.blocks)
      if (b.kind == Role && !key(b.text()).isEmpty()) {
        auto id = source.roles.value(key(b.text()));
        if (seen.contains(id))
          continue;
        auto r = registry[id].toObject();
        r["name"] = b.text();
        registry[id] = r;
        seen.insert(id);
      }
    p["roles"] = registry;
    e->extras["project"] = p;
    return registry;
  }
  QStringList order() {
    auto registry = roles();
    QStringList out;
    for (auto id : data()["roleOrder"].toArray())
      if (registry.contains(id.toString()) && !out.contains(id.toString()))
        out << id.toString();
    auto remaining = registry.keys();
    std::sort(remaining.begin(), remaining.end(), [&](QString a, QString b) {
      return QString::localeAwareCompare(
                 registry[a].toObject()["name"].toString(),
                 registry[b].toObject()["name"].toString()) < 0;
    });
    for (auto id : remaining)
      if (!out.contains(id))
        out << id;
    return out;
  }
  QString speaker(QString rid) {
    auto p = data(), people = p["people"].toObject();
    auto alias = people[p["final"].toObject()[rid].toString()]
                     .toObject()["alias"]
                     .toString();
    return alias.isEmpty() ? e->speakers.value(rid) : alias;
  }
  QString person(QJsonObject &p, QString alias) {
    auto people = p["people"].toObject();
    for (auto id : people.keys())
      if (key(people[id].toObject()["alias"].toString()) == key(alias))
        return id;
    auto id = uid();
    people[id] = QJsonObject{{"alias", alias.simplified()}};
    p["people"] = people;
    return id;
  }
  void migrate() {
    roles();
    auto p = data(), final = p["final"].toObject();
    for (auto rid : e->speakers.keys())
      if (!e->speakers[rid].isEmpty() && final[rid].toString().isEmpty())
        final[rid] = person(p, e->speakers[rid]);
    p["final"] = final;
    auto credits = p["credits"].toArray();
    for (int i = 0; i < credits.size(); ++i) {
      auto c = credits[i].toObject();
      if (c["personId"].toString().isEmpty() &&
          !c["person"].toString().isEmpty())
        c["personId"] = person(p, c["person"].toString());
      credits[i] = c;
    }
    p["credits"] = credits;
    store(p);
  }
  struct Stats {
    int takes = 0, words = 0;
    QSet<int> scenes;
    bool used = false;
  };
  QHash<QString, Stats> stats() {
    auto s = e->snapshot();
    Analysis a(s);
    QHash<QString, Stats> out;
    for (const auto &b : s.blocks)
      if (b.kind == Role)
        out[s.roles.value(key(b.text()))].used = true;
    for (const auto &take : a.takes) {
      auto &v = out[s.roles.value(key(take.role))];
      v.takes++;
      v.words += take.words;
      v.scenes.insert(take.scene);
    }
    return out;
  }
  void reorder(QString id, QString before) {
    auto ids = order();
    if (id == before || !ids.contains(id))
      return;
    ids.removeAll(id);
    int index = before.isEmpty() ? ids.size() : ids.indexOf(before);
    ids.insert(index < 0 ? ids.size() : index, id);
    auto p = data();
    p["roleOrder"] = QJsonArray::fromStringList(ids);
    store(p);
    fillRoles();
    for (int row = 0; row < rt->rowCount(); ++row)
      if (rt->item(row, 0)->data(Qt::UserRole).toString() == id) {
        rt->setCurrentCell(row, 0);
        rt->scrollToItem(rt->item(row, 0));
      }
  }
  void rename(QString id) {
    auto registry = roles();
    bool ok;
    auto name =
        QInputDialog::getText(this, "Rolle global umbenennen", "Rollenname",
                              QLineEdit::Normal,
                              registry[id].toObject()["name"].toString(), &ok)
            .simplified();
    if (!ok || name.isEmpty())
      return;
    for (auto other : registry.keys())
      if (other != id &&
          key(registry[other].toObject()["name"].toString()) == key(name)) {
        QMessageBox::warning(this, "Rolle", "Rollenname bereits vergeben.");
        return;
      }
    e->renameRole(id, name);
    auto p = data();
    registry = p["roles"].toObject();
    auto r = registry[id].toObject();
    r["name"] = name;
    registry[id] = r;
    p["roles"] = registry;
    store(p);
    fillRoles();
  }
  void remove(QString id) {
    if (stats()[id].used)
      return;
    auto p = data(), registry = roles();
    auto apps = p["applications"].toArray();
    bool linked =
        !speaker(id).isEmpty() || p["coordination"].toObject().contains(id);
    for (auto a : apps)
      linked |= a.toObject()["role"] == id;
    if (linked &&
        QMessageBox::question(
            this, "Rolle löschen",
            "Die unbenutzte Rolle mit ihren Casting- und Koordinationsdaten "
            "löschen? Gemeinsame Personen bleiben erhalten.") !=
            QMessageBox::Yes)
      return;
    registry.remove(id);
    p["roles"] = registry;
    for (auto field : {"final", "coordination"}) {
      auto o = p[field].toObject();
      o.remove(id);
      p[field] = o;
    }
    for (int i = apps.size() - 1; i >= 0; --i)
      if (apps[i].toObject()["role"] == id)
        apps.removeAt(i);
    p["applications"] = apps;
    auto ids = order();
    ids.removeAll(id);
    p["roleOrder"] = QJsonArray::fromStringList(ids);
    e->speakers.remove(id);
    store(p);
    fillRoles();
  }
  void fillRoles() {
    QSignalBlocker block(rt);
    rt->setRowCount(0);
    auto registry = roles();
    auto metrics = stats();
    for (auto id : order()) {
      auto name = registry[id].toObject()["name"].toString();
      if (!name.contains(roleSearch->text(), Qt::CaseInsensitive))
        continue;
      int row = rt->rowCount();
      rt->insertRow(row);
      item(rt, row, 0, name, id);
      auto renameButton = new QPushButton("Umbenennen"),
           removeButton = new QPushButton("Löschen");
      renameButton->setAccessibleName("Umbenennen: " + name);
      removeButton->setAccessibleName("Löschen: " + name);
      removeButton->setEnabled(!metrics[id].used);
      if (metrics[id].used)
        removeButton->setToolTip(
            "Im Skript verwendet – Inhalte bleiben geschützt");
      rt->setCellWidget(row, 1, renameButton);
      rt->setCellWidget(row, 2, removeButton);
      connect(renameButton, &QPushButton::clicked, this,
              [this, id] { rename(id); });
      connect(removeButton, &QPushButton::clicked, this,
              [this, id] { remove(id); });
    }
  }
  void fillOverview() {
    QSignalBlocker block(overview);
    overview->setRowCount(0);
    auto registry = roles(), p = data();
    auto metrics = stats();
    int filled = 0;
    for (auto id : order())
      if (!speaker(id).isEmpty())
        ++filled;
    summary->setText(QString("%1 Rollen · %2 besetzt · %3 offen")
                         .arg(registry.size())
                         .arg(filled)
                         .arg(registry.size() - filled));
    for (auto id : order()) {
      auto name = registry[id].toObject()["name"].toString(),
           alias = speaker(id);
      if (!(name + " " + alias)
               .contains(castingSearch->text(), Qt::CaseInsensitive) ||
          castStatus->currentIndex() == 1 && !alias.isEmpty() ||
          castStatus->currentIndex() == 2 && alias.isEmpty())
        continue;
      int count = 0;
      for (auto app : p["applications"].toArray())
        if (app.toObject()["role"] == id)
          count++;
      int row = overview->rowCount();
      overview->insertRow(row);
      QStringList values{name,
                         QString::number(metrics[id].takes),
                         QString::number(metrics[id].scenes.size()),
                         QString::number(count),
                         alias,
                         alias.isEmpty() ? "Offen" : "Besetzt"};
      for (int col = 0; col < values.size(); ++col)
        item(overview, row, col, values[col], id);
      if (id == selected)
        overview->setCurrentCell(row, 0);
    }
    if (overview->currentRow() < 0) {
      detailScroll->hide();
      detailPanel->setEnabled(false);
      detailTitle->setText("Rolle auswählen");
    } else {
      detailScroll->show();
      fillDetails();
    }
  }
  void roleField(QString field, QString value) {
    if (filling || selected.isEmpty())
      return;
    auto p = data(), registry = p["roles"].toObject(),
         r = registry[selected].toObject();
    r[field] = value;
    registry[selected] = r;
    p["roles"] = registry;
    store(p);
  }
  void assign(bool clear = false) {
    if (selected.isEmpty())
      return;
    auto alias = direct->currentText().simplified();
    if (!clear && alias.isEmpty())
      return;
    auto p = data(), final = p["final"].toObject();
    if (clear) {
      final.remove(selected);
      e->speakers.remove(selected);
    } else {
      final[selected] = person(p, alias);
      e->speakers[selected] = alias;
    }
    p["final"] = final;
    store(p);
    fillOverview();
  }
  void fillDetails() {
    detailScroll->show();
    filling = true;
    auto p = data(), registry = roles(), r = registry[selected].toObject();
    detailPanel->setEnabled(!selected.isEmpty());
    detailTitle->setText(r["name"].toString());
    description->setPlainText(r["description"].toString());
    age->setText(r["age"].toString());
    voice->setText(r["voice"].toString());
    auto s = stats()[selected];
    statistics->setText(QString("%1 Takes · %2 Wörter · %3 Szenen")
                            .arg(s.takes)
                            .arg(s.words)
                            .arg(s.scenes.size()));
    direct->clear();
    auto people = p["people"].toObject();
    QStringList aliases;
    for (auto v : people)
      aliases << v.toObject()["alias"].toString();
    aliases.removeDuplicates();
    aliases.sort(Qt::CaseInsensitive);
    direct->addItems(aliases);
    direct->setCurrentText(speaker(selected));
    appearances->clear();
    auto script = e->snapshot();
    Analysis analysis(script);
    for (int i = 0; i < script.blocks.size(); ++i)
      if (script.blocks[i].kind == Scene &&
          s.scenes.contains(analysis.sceneNumber[i])) {
        auto row =
            new QListWidgetItem(QString::number(analysis.sceneNumber[i]) +
                                    ". " + script.blocks[i].text(),
                                appearances);
        row->setData(Qt::UserRole, i);
      }
    QSignalBlocker block(applications);
    applications->setRowCount(0);
    for (auto value : p["applications"].toArray()) {
      auto a = value.toObject();
      if (a["role"] != selected)
        continue;
      auto who = people[a["person"].toString()].toObject();
      int row = applications->rowCount();
      applications->insertRow(row);
      item(applications, row, 0, who["alias"].toString(), a["id"].toString());
      item(applications, row, 1, who["realName"].toString());
      item(applications, row, 2, who["samples"].toString());
      item(applications, row, 3, a["notes"].toString());
      checked(applications, row, 4, a["favorite"].toBool());
      checked(applications, row, 5,
              p["final"].toObject()[selected] == a["person"]);
    }
    filling = false;
  }
  void applicationChanged(int row, int col) {
    if (filling || row < 0)
      return;
    auto id = applications->item(row, 0)->data(Qt::UserRole).toString();
    auto p = data(), people = p["people"].toObject(),
         final = p["final"].toObject();
    auto apps = p["applications"].toArray();
    for (int i = 0; i < apps.size(); ++i) {
      auto app = apps[i].toObject();
      if (app["id"] != id)
        continue;
      auto pid = app["person"].toString();
      auto who = people[pid].toObject();
      auto value = applications->item(row, col)->text();
      if (col < 3) {
        if (col == 0) {
          if (value.simplified().isEmpty()) {
            fillDetails();
            return;
          }
          for (auto other : people.keys())
            if (other != pid &&
                key(people[other].toObject()["alias"].toString()) ==
                    key(value)) {
              fillDetails();
              return;
            }
          for (auto rid : final.keys())
            if (final[rid] == pid)
              e->speakers[rid] = value;
          auto credits = p["credits"].toArray();
          for (int c = 0; c < credits.size(); ++c) {
            auto credit = credits[c].toObject();
            if (credit["personId"] == pid) {
              credit["person"] = value;
              credits[c] = credit;
            }
          }
          p["credits"] = credits;
        }
        who[QStringList{"alias", "realName", "samples"}[col]] = value;
        people[pid] = who;
      } else if (col == 3)
        app["notes"] = value;
      else if (col == 4)
        app["favorite"] =
            applications->item(row, col)->checkState() == Qt::Checked;
      else if (col == 5) {
        if (applications->item(row, col)->checkState() == Qt::Checked) {
          final[selected] = pid;
          e->speakers[selected] = who["alias"].toString();
        } else if (final[selected] == pid) {
          final.remove(selected);
          e->speakers.remove(selected);
        }
      }
      apps[i] = app;
      break;
    }
    p["people"] = people;
    p["applications"] = apps;
    p["final"] = final;
    store(p);
    if (col == 0 || col == 5)
      fillOverview();
  }
  void applicationDetails() {
    int row = applications->currentRow();
    if (row < 0)
      return;
    QDialog dialog(this);
    dialog.setWindowTitle("Bewerberdetails");
    dialog.resize(540, 420);
    auto form = new QFormLayout(&dialog);
    auto real = new QLineEdit(applications->item(row, 1)->text());
    auto samples = new QPlainTextEdit(applications->item(row, 2)->text());
    auto notes = new QPlainTextEdit(applications->item(row, 3)->text());
    real->setAccessibleName("Tatsächlicher Name");
    samples->setAccessibleName("Hörproben / Links");
    notes->setAccessibleName("Persönliche Notizen");
    form->addRow("Forum-Alias", new QLabel(applications->item(row, 0)->text()));
    form->addRow("Name (optional)", real);
    form->addRow("Hörproben / Links", samples);
    form->addRow("Persönliche Notizen", notes);
    auto buttons =
        new QDialogButtonBox(QDialogButtonBox::Ok | QDialogButtonBox::Cancel);
    form->addRow(buttons);
    connect(buttons, &QDialogButtonBox::accepted, &dialog, &QDialog::accept);
    connect(buttons, &QDialogButtonBox::rejected, &dialog, &QDialog::reject);
    if (dialog.exec() != QDialog::Accepted)
      return;
    applications->item(row, 1)->setText(real->text());
    applications->item(row, 2)->setText(samples->toPlainText());
    applications->item(row, 3)->setText(notes->toPlainText());
    for (int col = 1; col <= 3; ++col)
      applications->item(row, col)->setToolTip(
          applications->item(row, col)->text());
  }
  void addApplication() {
    if (selected.isEmpty() || newAlias->text().simplified().isEmpty())
      return;
    auto p = data();
    auto pid = person(p, newAlias->text());
    auto apps = p["applications"].toArray();
    for (auto app : apps)
      if (app.toObject()["role"] == selected && app.toObject()["person"] == pid)
        return;
    apps.append(
        QJsonObject{{"id", uid()}, {"role", selected}, {"person", pid}});
    p["applications"] = apps;
    store(p);
    newAlias->clear();
    fillOverview();
  }
  void removeApplication() {
    int row = applications->currentRow();
    if (row < 0)
      return;
    auto id = applications->item(row, 0)->data(Qt::UserRole).toString();
    auto p = data();
    auto apps = p["applications"].toArray();
    for (int i = apps.size() - 1; i >= 0; --i)
      if (apps[i].toObject()["id"] == id)
        apps.removeAt(i);
    p["applications"] = apps;
    store(p);
    fillOverview();
  }
  void setState(QString id, bool credit, QString key, QJsonValue value) {
    auto p = data();
    if (credit) {
      auto rows = p["credits"].toArray();
      for (int i = 0; i < rows.size(); ++i) {
        auto row = rows[i].toObject();
        if (row["id"] != id)
          continue;
        auto state = row["state"].toObject();
        state[key] = value;
        row["state"] = state;
        rows[i] = row;
      }
      p["credits"] = rows;
    } else {
      auto states = p["coordination"].toObject(), state = states[id].toObject();
      state[key] = value;
      states[id] = state;
      p["coordination"] = states;
    }
    store(p);
  }
  void coordinationDetails(QString id, QString name, QJsonObject state,
                           bool credit) {
    selectedCoord = id;
    while (auto item = coordDetailLayout->takeAt(0)) {
      if (auto w = item->widget())
        w->deleteLater();
      delete item;
    }
    auto title = new QLabel(name);
    coordDetailLayout->addWidget(title);
    auto form = new QWidget;
    auto fields = new QFormLayout(form);
    auto deadline = new QLineEdit(state["deadline"].toString());
    deadline->setAccessibleName("Termin");
    deadline->setPlaceholderText("JJJJ-MM-TT");
    fields->addRow("Termin", deadline);
    connect(deadline, &QLineEdit::editingFinished, this,
            [=] { setState(id, credit, "deadline", deadline->text()); });
    for (auto pair : QList<QPair<QString, QString>>{
             {"retakes", "Retakes"}, {"notes", "Koordinationsnotizen"}}) {
      auto text = new QPlainTextEdit(state[pair.first].toString());
      text->setAccessibleName(pair.second);
      text->setMaximumHeight(55);
      fields->addRow(pair.second, text);
      connect(text, &QPlainTextEdit::textChanged, this,
              [=] { setState(id, credit, pair.first, text->toPlainText()); });
    }
    coordDetailLayout->addWidget(form);
    coordDetails->show();
  }
  void fillCoordination() {
    QSignalBlocker block(coord);
    coord->setRowCount(0);
    auto p = data(), registry = roles();
    auto add = [&](QString id, QString name, QString alias, QJsonObject state,
                   bool credit) {
      if (!(name + " " + alias)
               .contains(coordSearch->text(), Qt::CaseInsensitive) ||
          coordStatus->currentIndex() == 1 && state["submitted"].toBool() ||
          coordStatus->currentIndex() == 2 && !state["submitted"].toBool())
        return;
      int row = coord->rowCount();
      coord->insertRow(row);
      auto title = item(coord, row, 0, name, id);
      title->setData(Qt::UserRole + 1, credit);
      item(coord, row, 1, alias);
      for (int col = 2; col < 6; ++col)
        checked(coord, row, col,
                state[QStringList{"contacted", "confirmed", "sent",
                                  "submitted"}[col - 2]]
                    .toBool());
      auto details = new QPushButton("Details");
      coord->setCellWidget(row, 6, details);
      connect(details, &QPushButton::clicked, this,
              [=] { coordinationDetails(id, name, state, credit); });
    };
    for (auto id : order())
      if (!speaker(id).isEmpty())
        add(id, registry[id].toObject()["name"].toString(), speaker(id),
            p["coordination"].toObject()[id].toObject(), false);
    for (auto value : p["credits"].toArray()) {
      auto c = value.toObject();
      add(c["id"].toString(), c["task"].toString(), c["person"].toString(),
          c["state"].toObject(), true);
    }
  }
  void addCredit() {
    QDialog dialog(this);
    dialog.setWindowTitle("Sprechaufgabe hinzufügen");
    auto form = new QFormLayout(&dialog);
    auto task = new QLineEdit, alias = new QLineEdit;
    form->addRow("Aufgabe ohne Skriptrolle", task);
    form->addRow("Sprecher / Forum-Alias", alias);
    auto buttons =
        new QDialogButtonBox(QDialogButtonBox::Ok | QDialogButtonBox::Cancel);
    form->addRow(buttons);
    connect(buttons, &QDialogButtonBox::accepted, &dialog, &QDialog::accept);
    connect(buttons, &QDialogButtonBox::rejected, &dialog, &QDialog::reject);
    if (dialog.exec() != QDialog::Accepted ||
        task->text().simplified().isEmpty())
      return;
    auto p = data();
    auto credits = p["credits"].toArray();
    auto value = alias->text().simplified();
    QJsonObject credit{{"id", uid()},
                       {"task", task->text().simplified()},
                       {"person", value},
                       {"state", QJsonObject{}}};
    if (!value.isEmpty())
      credit["personId"] = person(p, value);
    credits.append(credit);
    p["credits"] = credits;
    store(p);
    fillCoordination();
  }

public:
  Management(Editor *editor, QWidget *parent) : QDialog(parent), e(editor) {
    setWindowTitle("Rollen, Casting & Koordination");
    resize(1180, 730);
    setStyleSheet(
        "QDialog{background:#FAFBFC;color:#14272D} QTabWidget::pane{border:1px "
        "solid #CDD2D6} QTabBar::tab{background:#EEF0F2;padding:8px "
        "18px;border:0} "
        "QTabBar::tab:selected{background:white;border-bottom:2px solid "
        "#46545A} "
        "QTableWidget{background:white;alternate-background-color:#F7F8F9;"
        "border:0;outline:0} QTableWidget::item{border-bottom:1px solid "
        "#DEE2E5;padding:3px} "
        "QTableWidget::item:selected{background:#E0E2E4;color:#14272D} "
        "QHeaderView::section{background:#F1F3F4;border:0;border-bottom:1px "
        "solid #CBD1D5;padding:5px;text-align:left} QPushButton{padding:4px "
        "8px} QLineEdit,QComboBox{padding:3px} ");
    auto layout = new QVBoxLayout(this);
    tabs = new QTabWidget;
    tabs->setObjectName("management-tabs");
    layout->addWidget(tabs);
    migrate();
    auto rolesPage = new QWidget;
    auto rl = new QVBoxLayout(rolesPage);
    auto roleTools = new QHBoxLayout;
    roleSearch = new QLineEdit;
    roleSearch->setAccessibleName("Rollen filtern");
    roleSearch->setPlaceholderText("Rollen filtern");
    roleTools->addWidget(roleSearch);
    auto add = new QPushButton("Rolle hinzufügen …"),
         sort = new QPushButton("Alphabetisch sortieren");
    roleTools->addWidget(add);
    roleTools->addWidget(sort);
    rl->addLayout(roleTools);
    rt = new RoleTable;
    rt->setColumnCount(3);
    rt->setHorizontalHeaderLabels({"Rollenname", "Umbenennen", "Löschen"});
    rt->setObjectName("role-table");
    rt->horizontalHeader()->setSectionResizeMode(0, QHeaderView::Stretch);
    rt->horizontalHeader()->setSectionResizeMode(1,
                                                 QHeaderView::ResizeToContents);
    rt->horizontalHeader()->setSectionResizeMode(2,
                                                 QHeaderView::ResizeToContents);
    rt->verticalHeader()->hide();
    rt->verticalHeader()->setDefaultSectionSize(29);
    rt->setShowGrid(false);
    rt->moved = [this](QString id, QString before) { reorder(id, before); };
    rl->addWidget(rt);
    tabs->addTab(rolesPage, "Rollen");
    connect(roleSearch, &QLineEdit::textChanged, this, [this] { fillRoles(); });
    connect(sort, &QPushButton::clicked, this, [this] {
      auto ids = roles().keys();
      auto registry = roles();
      std::sort(ids.begin(), ids.end(), [&](QString a, QString b) {
        return QString::localeAwareCompare(
                   registry[a].toObject()["name"].toString(),
                   registry[b].toObject()["name"].toString()) < 0;
      });
      auto p = data();
      p["roleOrder"] = QJsonArray::fromStringList(ids);
      store(p);
      fillRoles();
    });
    connect(add, &QPushButton::clicked, this, [this] {
      bool ok;
      auto name = QInputDialog::getText(this, "Rolle hinzufügen", "Rollenname",
                                        QLineEdit::Normal, {}, &ok)
                      .simplified();
      if (!ok || name.isEmpty())
        return;
      auto registry = roles();
      for (auto r : registry)
        if (key(r.toObject()["name"].toString()) == key(name))
          return;
      auto p = data();
      const auto id = uid();
      registry[id] = QJsonObject{{"name", name}};
      auto ids = order();
      ids << id;
      p["roleOrder"] = QJsonArray::fromStringList(ids);
      p["roles"] = registry;
      store(p);
      fillRoles();
    });
    auto castingPage = new QWidget;
    auto cl = new QVBoxLayout(castingPage);
    auto castTools = new QHBoxLayout;
    castingSearch = new QLineEdit;
    castingSearch->setAccessibleName("Casting filtern");
    castingSearch->setPlaceholderText("Rolle oder Sprecher suchen");
    castTools->addWidget(castingSearch);
    summary = new QLabel;
    castTools->addWidget(summary);
    castStatus = new QComboBox;
    castStatus->addItems({"Alle", "Offen", "Besetzt"});
    castStatus->setAccessibleName("Besetzung");
    castTools->addWidget(castStatus);
    cl->addLayout(castTools);
    auto split = new QSplitter;
    overview = table(
        split, {"Rolle", "Takes", "Szenen", "Bewerber", "Sprecher", "Status"});
    overview->setObjectName("casting-overview");
    overview->setEditTriggers(QAbstractItemView::NoEditTriggers);
    auto scroller = new QScrollArea;
    detailScroll = scroller;
    scroller->setWidgetResizable(true);
    scroller->setFrameShape(QFrame::NoFrame);
    detailPanel = new QWidget;
    auto dl = new QVBoxLayout(detailPanel);
    detailTitle = new QLabel("Rolle auswählen");
    detailTitle->setStyleSheet("font-weight:bold;font-size:16px");
    dl->addWidget(detailTitle);
    auto form = new QFormLayout;
    description = new QPlainTextEdit;
    description->setAccessibleName("Rollenbeschreibung");
    description->setMaximumHeight(65);
    age = new QLineEdit;
    age->setAccessibleName("Spielalter");
    voice = new QLineEdit;
    voice->setAccessibleName("Stimmprofil");
    form->addRow("Beschreibung", description);
    form->addRow("Spielalter", age);
    form->addRow("Stimmprofil", voice);
    dl->addLayout(form);
    statistics = new QLabel;
    dl->addWidget(statistics);
    appearances = new QListWidget;
    appearances->setObjectName("role-appearances");
    appearances->setMaximumHeight(90);
    dl->addWidget(appearances);
    auto assignment = new QHBoxLayout;
    direct = new QComboBox;
    direct->setEditable(true);
    direct->setAccessibleName("Zugewiesener Sprecher / Forum-Alias");
    assignment->addWidget(direct);
    auto set = new QPushButton("Direkt zuweisen"),
         clear = new QPushButton("Aufheben");
    assignment->addWidget(set);
    assignment->addWidget(clear);
    dl->addLayout(assignment);
    dl->addWidget(new QLabel("Bewerbungen für die ausgewählte Rolle"));
    applications = table(detailPanel, {"Forum-Alias", "Realname", "Hörproben",
                                       "Notizen", "Favorit", "Final"});
    applications->setObjectName("casting-table");
    applications->setMinimumHeight(140);
    auto appHeader = applications->horizontalHeader();
    appHeader->setStretchLastSection(false);
    const int widths[] = {110, 100, 90, 100, 60, 50};
    for (int col = 0; col < 6; ++col) {
      appHeader->setSectionResizeMode(col, col == 3 ? QHeaderView::Stretch
                                                    : QHeaderView::Fixed);
      applications->setColumnWidth(col, widths[col]);
    }
    dl->addWidget(applications);
    auto addTools = new QHBoxLayout;
    newAlias = new QLineEdit;
    newAlias->setPlaceholderText("Forum-Alias");
    newAlias->setAccessibleName("Bewerber-Alias");
    auto apply = new QPushButton("Bewerbung hinzufügen"),
         remove = new QPushButton("Bewerbung entfernen");
    auto appDetails = new QPushButton("Bewerberdetails …");
    appDetails->setEnabled(false);
    dl->addWidget(appDetails);
    addTools->addWidget(newAlias);
    addTools->addWidget(apply);
    addTools->addWidget(remove);
    dl->addLayout(addTools);
    scroller->setWidget(detailPanel);
    split->addWidget(overview);
    split->addWidget(scroller);
    split->setSizes({530, 600});
    cl->addWidget(split);
    tabs->addTab(castingPage, "Casting");
    connect(castingSearch, &QLineEdit::textChanged, this,
            [this] { fillOverview(); });
    connect(castStatus, &QComboBox::currentIndexChanged, this,
            [this] { fillOverview(); });
    connect(overview, &QTableWidget::currentCellChanged, this,
            [this](int row, int, int, int) {
              if (row < 0)
                return;
              selected = overview->item(row, 0)->data(Qt::UserRole).toString();
              fillDetails();
            });
    connect(description, &QPlainTextEdit::textChanged, this,
            [this] { roleField("description", description->toPlainText()); });
    connect(age, &QLineEdit::editingFinished, this,
            [this] { roleField("age", age->text()); });
    connect(voice, &QLineEdit::editingFinished, this,
            [this] { roleField("voice", voice->text()); });
    connect(set, &QPushButton::clicked, this, [this] { assign(); });
    connect(clear, &QPushButton::clicked, this, [this] { assign(true); });
    connect(apply, &QPushButton::clicked, this, [this] { addApplication(); });
    connect(remove, &QPushButton::clicked, this,
            [this] { removeApplication(); });
    connect(appDetails, &QPushButton::clicked, this,
            [this] { applicationDetails(); });
    connect(applications, &QTableWidget::currentCellChanged, this,
            [appDetails](int row, int, int, int) {
              appDetails->setEnabled(row >= 0);
            });
    connect(applications, &QTableWidget::cellChanged, this,
            [this](int row, int col) { applicationChanged(row, col); });
    connect(appearances, &QListWidget::itemActivated, this,
            [this](QListWidgetItem *item) {
              auto b = e->document()->findBlockByNumber(
                  item->data(Qt::UserRole).toInt());
              e->setTextCursor(QTextCursor(b));
              e->ensureCursorVisible();
              accept();
              e->setFocus();
            });
    auto coordPage = new QWidget;
    auto sl = new QVBoxLayout(coordPage);
    auto tools = new QHBoxLayout;
    coordSearch = new QLineEdit;
    coordSearch->setAccessibleName("Koordination filtern");
    coordSearch->setPlaceholderText("Rolle, Aufgabe oder Sprecher");
    tools->addWidget(coordSearch);
    coordStatus = new QComboBox;
    coordStatus->addItems({"Alle", "Takes offen", "Takes eingereicht"});
    tools->addWidget(coordStatus);
    auto credit = new QPushButton("Sprechaufgabe hinzufügen …");
    tools->addWidget(credit);
    sl->addLayout(tools);
    coord =
        table(coordPage, {"Rolle / Aufgabe", "Sprecher / Forum-Alias",
                          "Angeschrieben", "Zusage", "Skript & Info verschickt",
                          "Takes eingereicht", "Details"});
    coord->setObjectName("coordination-table");
    coord->setEditTriggers(QAbstractItemView::NoEditTriggers);
    sl->addWidget(coord);
    coordDetails = new QWidget;
    coordDetailLayout = new QVBoxLayout(coordDetails);
    coordDetails->setMaximumHeight(230);
    sl->addWidget(coordDetails);
    coordDetails->hide();
    tabs->addTab(coordPage, "Koordination");
    connect(coordSearch, &QLineEdit::textChanged, this,
            [this] { fillCoordination(); });
    connect(coordStatus, &QComboBox::currentIndexChanged, this,
            [this] { fillCoordination(); });
    connect(credit, &QPushButton::clicked, this, [this] { addCredit(); });
    connect(coord, &QTableWidget::cellChanged, this, [this](int row, int col) {
      if (col < 2 || col > 5)
        return;
      auto first = coord->item(row, 0);
      setState(
          first->data(Qt::UserRole).toString(),
          first->data(Qt::UserRole + 1).toBool(),
          QStringList{"contacted", "confirmed", "sent", "submitted"}[col - 2],
          coord->item(row, col)->checkState() == Qt::Checked);
    });
    connect(tabs, &QTabWidget::currentChanged, this, [this](int index) {
      if (index == 0)
        fillRoles();
      if (index == 1)
        fillOverview();
      if (index == 2)
        fillCoordination();
    });
    auto buttons = new QDialogButtonBox(QDialogButtonBox::Close);
    layout->addWidget(buttons);
    connect(buttons, &QDialogButtonBox::rejected, this, &QDialog::reject);
    fillRoles();
  }
};
} // namespace
void castingDialog(Editor *e, QWidget *parent) {
  Management dialog(e, parent);
  dialog.exec();
  e->suggest();
}
