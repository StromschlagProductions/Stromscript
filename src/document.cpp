#include "document.h"
QByteArray Script::json() const {
  QJsonArray rows;
  for (const auto &b : blocks) {
    QJsonArray parts;
    for (auto &r : b.runs)
      parts.append(QJsonArray{r.text, r.bold, r.italic});
    QJsonObject row{{"id", b.id}, {"kind", int(b.kind)}, {"runs", parts}};
    if (b.kind == Role && !key(b.text()).isEmpty())
      row["role"] = roles.value(key(b.text()));
    rows.append(row);
  }
  QJsonObject speakersObject;
  for (auto it = speakers.begin(); it != speakers.end(); ++it)
    speakersObject[it.key()] = it.value();
  return QJsonDocument(QJsonObject{{"format", "stromscript"},
                                   {"version", 1},
                                   {"blocks", rows},
                                   {"speakers", speakersObject}})
      .toJson(QJsonDocument::Compact);
}
QString Script::save(const QString &path) const {
  QSaveFile file(path);
  if (!file.open(QIODevice::WriteOnly))
    return file.errorString();
  auto bytes = json();
  if (file.write(bytes) != bytes.size() || !file.commit())
    return file.errorString();
  return {};
}
QString Script::load(const QString &path) {
  QFile f(path);
  if (!f.open(QIODevice::ReadOnly))
    return f.errorString();
  return parse(f.readAll());
}
QString Script::parse(const QByteArray &bytes) {
  auto obj = QJsonDocument::fromJson(bytes).object();
  if (obj["format"] != "stromscript" || obj["version"].toInt() != 1)
    return "Unbekanntes Dateiformat oder inkompatible Version.";
  Script next;
  QSet<QString> ids;
  QHash<QString, QString> names;
  const QString bad = "Beschädigte Skriptstruktur.";
  for (auto v : obj["blocks"].toArray()) {
    auto row = v.toObject();
    int k = row["kind"].toInt(-1);
    QString id = row["id"].toString();
    if (k < 0 || k >= Count || QUuid(id).isNull() || ids.contains(id) ||
        !row["runs"].isArray())
      return bad;
    ids.insert(id);
    Paragraph b{Kind(k), id, {}};
    for (auto part : row["runs"].toArray()) {
      auto a = part.toArray();
      if (a.size() != 3 || !a[0].isString() || !a[1].isBool() || !a[2].isBool())
        return bad;
      QString s = a[0].toString();
      if (s.contains('\n') || s.contains('\r') ||
          s.contains(QChar::ParagraphSeparator))
        return bad;
      b.runs.append(Run{s, a[1].toBool(), a[2].toBool()});
    }
    auto name = key(b.text());
    if (k == Role && !name.isEmpty()) {
      auto rid = row["role"].toString();
      if (QUuid(rid).isNull() || next.roles.value(name, rid) != rid ||
          names.value(rid, name) != name)
        return bad;
      next.roles[name] = rid;
      names[rid] = name;
    }
    next.blocks.append(b);
  }
  if (next.blocks.isEmpty())
    return bad;
  if (obj.contains("speakers") && !obj["speakers"].isObject())
    return bad;
  auto speakersObject = obj["speakers"].toObject();
  for (auto it = speakersObject.begin(); it != speakersObject.end(); ++it) {
    if (QUuid(it.key()).isNull() || !it.value().isString())
      return bad;
    next.speakers[it.key()] = it.value().toString();
  }
  *this = std::move(next);
  return {};
}
