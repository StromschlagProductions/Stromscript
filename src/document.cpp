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
  auto root = extras;
  root["format"] = "stromscript";
  int outputVersion = version;
  for (const auto &b : blocks)
    if (b.kind == GeneralDirection)
      outputVersion = 2;
  if (root.contains("project"))
    outputVersion = 2;
  root["version"] = outputVersion;
  root["blocks"] = rows;
  root["speakers"] = speakersObject;
  return QJsonDocument(root).toJson(QJsonDocument::Compact);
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
  if (obj["format"] != "stromscript" ||
      (obj["version"].toInt() != 1 && obj["version"].toInt() != 2))
    return "Unbekanntes Dateiformat oder inkompatible Version.";
  Script next;
  next.version = obj["version"].toInt();
  next.extras = obj;
  for (auto field : {"format", "version", "blocks", "speakers"})
    next.extras.remove(field);
  if (obj.contains("project") && !obj["project"].isObject())
    return "Ungültige Projektdaten.";
  QSet<QString> ids;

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
      if (QUuid(rid).isNull() || next.roles.value(name, rid) != rid)
        return bad;
      next.roles[name] = rid;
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

QString fountain(const Script &script) {
  QStringList parts;
  for (const auto &b : script.blocks) {
    QString text = b.text();
    text.replace(QChar::LineSeparator, '\n');
    switch (b.kind) {
    case Scene:
      text = "." + text;
      break;
    case Role:
      text = "@" + text;
      break;
    case Direction:
      if (!text.startsWith('('))
        text.prepend('(');
      if (!text.endsWith(')'))
        text.append(')');
      break;
    case Atmosphere:
    case Sound:
    case Music: {
      QString prefix = b.kind == Atmosphere ? "Atmo:"
                       : b.kind == Sound    ? "SFX:"
                                            : "Musik:";
      text.remove(
          QRegularExpression("^(?:" + prefix + "\\s*)+",
                             QRegularExpression::CaseInsensitiveOption));
      text = "!" + prefix + " " + text.trimmed();
      break;
    }
    case GeneralDirection:
      text = "!REGIE: " + text;
      break;
    case Transition:
      text = ">" + text;
      break;
    case Note:
      text = "[[" + text + "]]";
      break;
    case Dialogue:
      break;
    default:
      text = "!" + text;
    }
    parts << text;
  }
  return parts.join("\n\n") + "\n";
}
Script readFountain(QString source) {
  source.replace("\r\n", "\n");
  source.replace('\r', '\n');
  source.remove(QChar(0xfeff));
  Script script;
  bool dialogue = false;
  for (QString text : source.trimmed().split(QRegularExpression("\n\\s*\n"))) {
    Kind kind = Action;
    if (text.startsWith('.') && !text.startsWith("..")) {
      kind = Scene;
      text.remove(0, 1);
      dialogue = false;
    } else if (text.contains(QRegularExpression(
                   "^(INT\\.?|EXT\\.?|INT\\.?/EXT\\.?)\\s",
                   QRegularExpression::CaseInsensitiveOption))) {
      kind = Scene;
      dialogue = false;
    } else if (text.startsWith('@')) {
      kind = Role;
      text.remove(0, 1);
      dialogue = true;
    } else if (text.startsWith('!')) {
      text.remove(0, 1);
      dialogue = false;
      for (const auto &entry :
           QList<QPair<QString, Kind>>{{"ATMO:", Atmosphere},
                                       {"SFX:", Sound},
                                       {"MUSIK:", Music},
                                       {"MUSIC:", Music},
                                       {"REGIE:", GeneralDirection}})
        if (text.startsWith(entry.first, Qt::CaseInsensitive)) {
          kind = entry.second;
          text.remove(0, entry.first.size());
          text = text.trimmed();
          break;
        }
    } else if (text.startsWith('>')) {
      kind = Transition;
      text.remove(0, 1);
      dialogue = false;
    } else if (text.startsWith("[[") && text.endsWith("]]")) {
      kind = Note;
      text = text.mid(2, text.size() - 4);
    } else if (text.startsWith('(') && text.endsWith(')')) {
      kind = Direction;
      text = text.mid(1, text.size() - 2);
    } else if (dialogue)
      kind = Dialogue;
    else if (!text.trimmed().isEmpty() &&
             text.contains(QRegularExpression("^[\\p{Lu}\\p{N} ._'’\\-]+$"))) {
      kind = Role;
      dialogue = true;
    }
    text.replace('\n', QChar::LineSeparator);
    script.blocks.append({kind, uid(), {{text}}});
    if (kind == Role && !key(text).isEmpty() &&
        !script.roles.contains(key(text)))
      script.roles[key(text)] = uid();
    if (kind == GeneralDirection)
      script.version = 2;
  }
  if (script.blocks.isEmpty())
    script.blocks.append(Paragraph{});
  return script;
}
