#include "document.h"
#include "import.h"
QByteArray Script::json() const {
  QJsonArray rows;
  for (const auto &b : blocks) {
    QJsonArray parts;
    for (auto &r : b.runs) {
      QJsonArray run{r.text, r.bold, r.italic};
      if (r.underline)
        run.append(true);
      parts.append(run);
    }
    QJsonObject row = b.extras;
    row["id"] = b.id;
    row["kind"] = int(b.kind);
    row["runs"] = parts;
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
  for (const auto &b : blocks)
    for (const auto &r : b.runs)
      if (r.underline)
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
    b.extras = row;
    for (auto field : {"id", "kind", "role", "runs"})
      b.extras.remove(field);
    for (auto part : row["runs"].toArray()) {
      auto a = part.toArray();
      if ((a.size() != 3 && a.size() != 4) || !a[0].isString() ||
          !a[1].isBool() || !a[2].isBool() || (a.size() == 4 && !a[3].isBool()))
        return bad;
      QString s = a[0].toString();
      if (s.contains('\n') || s.contains('\r') ||
          s.contains(QChar::ParagraphSeparator))
        return bad;
      b.runs.append(
          Run{s, a[1].toBool(), a[2].toBool(), a.size() == 4 && a[3].toBool()});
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
  auto plain = [](const Paragraph &b) {
    QString text = b.text();
    text.replace(QChar::LineSeparator, '\n');
    return text;
  };
  auto direction = [&](const Paragraph &b) {
    QString text = plain(b);
    if (!text.startsWith('('))
      text.prepend('(');
    if (!text.endsWith(')'))
      text.append(')');
    return text;
  };
  QStringList parts;
  for (int i = 0; i < script.blocks.size(); ++i) {
    const auto &b = script.blocks[i];
    QString text = plain(b);
    if (b.kind == Role) {
      // Rolle, Spielanweisungen und Dialog bilden einen zusammenhängenden
      // Fountain-Dialogblock ohne Leerzeilen.
      QStringList block{"@" + text};
      Kind previous = Role;
      while (i + 1 < script.blocks.size() &&
             (script.blocks[i + 1].kind == Dialogue ||
              script.blocks[i + 1].kind == Direction)) {
        const auto &n = script.blocks[++i];
        if (n.kind == Dialogue && n.text().isEmpty())
          continue;
        if (n.kind == Dialogue && previous == Dialogue)
          block << "  ";
        block << (n.kind == Direction ? direction(n) : plain(n));
        previous = n.kind;
      }
      parts << block.join('\n');
      continue;
    }
    switch (b.kind) {
    case Scene:
      text = "." + text;
      break;
    case Direction:
      text = direction(b);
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
      // Dialog ohne vorausgehende Rolle kann Fountain nicht ausdrücken.
      break;
    default:
      text = "!" + text;
    }
    parts << text;
  }
  return parts.join("\n\n") + "\n";
}
Script readFountain(QString source) {
  return readText(source, Action, {}, true);
}
