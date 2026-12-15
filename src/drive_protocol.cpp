#include "drive_protocol.h"
#include <stdexcept>
namespace {
void require(bool ok, const char *message) {
  if (!ok)
    throw std::runtime_error(message);
}
bool uuid(const QJsonValue &v) {
  static const QRegularExpression pattern(
      "^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$",
      QRegularExpression::CaseInsensitiveOption);
  return v.isString() && pattern.match(v.toString()).hasMatch();
}
} // namespace
QJsonObject driveContract() {
  QFile f(":/shared/drive-v1.json");
  require(f.open(QIODevice::ReadOnly), "Drive-Vertrag fehlt");
  return QJsonDocument::fromJson(f.readAll()).object();
}
QJsonObject driveRevisionInfo(const QJsonObject &r) {
  require(
      uuid(r["documentId"]) && uuid(r["revisionId"]) &&
          r["parents"].isArray() && r["parents"].toArray().size() <= 1000 &&
          r["name"].isString() && !r["name"].toString().trimmed().isEmpty() &&
          r["name"].toString().size() <= 1000 && r["deleted"].isBool() &&
          r["createdAt"].isString() &&
          QDateTime::fromString(r["createdAt"].toString(), Qt::ISODateWithMs)
              .isValid(),
      "Ungültige Synchronisationsrevision. Lokale Daten bleiben erhalten.");
  QSet<QString> seen;
  for (auto p : r["parents"].toArray()) {
    require(uuid(p) && p != r["revisionId"] && !seen.contains(p.toString()),
            "Ungültige Revisionseltern.");
    seen.insert(p.toString());
  }
  QJsonObject out;
  for (auto key :
       {"documentId", "revisionId", "parents", "name", "deleted", "createdAt"})
    out[key] = r[key];
  return out;
}
QJsonObject driveFileInfo(const QJsonObject &file) {
  const auto props = file["appProperties"].toObject();
  auto info = driveRevisionInfo(
      QJsonDocument::fromJson(file["description"].toString().toUtf8())
          .object());
  require(file["id"].isString() &&
              QRegularExpression("^[a-zA-Z0-9_-]+$")
                  .match(file["id"].toString())
                  .hasMatch() &&
              props["ssApp"] == "stromscript" && props["ssSchema"] == "1" &&
              props["ssDocument"] == info["documentId"] &&
              props["ssRevision"] == info["revisionId"] &&
              file["mimeType"] == driveContract()["mimeType"],
          "Drive-Revisionsverzeichnis ist beschädigt.");
  info["fileId"] = file["id"];
  return info;
}
QJsonObject decodeDriveRevision(const QByteArray &bytes,
                                const QJsonObject &expected) {
  require(bytes.size() <= 80 * 1024 * 1024, "Drive-Projekt ist zu groß.");
  QJsonParseError parse;
  auto doc = QJsonDocument::fromJson(bytes, &parse);
  require(parse.error == QJsonParseError::NoError && doc.isObject(),
          "Drive-Projekt ist kein gültiges JSON.");
  const auto r = doc.object();
  require(r["application"] == "stromscript-sync" && r["schema"].toInt() == 1,
          "Unbekanntes Drive-Projektformat.");
  const auto info = driveRevisionInfo(r);
  require(r["document"].isObject(), "Drive-Projektdaten fehlen.");
  Script script;
  require(script
              .parse(QJsonDocument(r["document"].toObject())
                         .toJson(QJsonDocument::Compact))
              .isEmpty(),
          "Drive-Projektdaten sind ungültig.");
  require(!script.extras.contains("documentId") ||
              script.extras["documentId"] == r["documentId"],
          "Dokumentidentität stimmt nicht überein.");
  if (!expected.isEmpty()) {
    auto metadata = expected;
    metadata.remove("fileId");
    require(info == metadata,
            "Drive-Inhalt und Revisionsangaben stimmen nicht überein.");
  }
  if (r.contains("selection")) {
    const auto selection = r["selection"].toObject();
    const auto offset = selection["offset"];
    require(uuid(selection["blockId"]) && offset.isDouble() &&
                offset.toInt(-1) >= 0 && offset.toDouble() == offset.toInt(),
            "Ungültige Schreibposition.");
  }
  return r;
}
QJsonArray driveHeads(const QJsonArray &revisions, const QString &documentId) {
  QMap<QString, QJsonObject> nodes;
  for (auto value : revisions) {
    auto r = value.toObject();
    if (r["documentId"] != documentId)
      continue;
    driveRevisionInfo(r);
    const auto id = r["revisionId"].toString();
    if (nodes.contains(id)) {
      auto a = nodes[id], b = r;
      a.remove("fileId");
      b.remove("fileId");
      require(a == b, "Doppelte widersprüchliche Revisions-ID.");
      if (r["fileId"].toString() < nodes[id]["fileId"].toString())
        nodes[id] = r;
    } else
      nodes[id] = r;
  }
  QMap<QString, int> degree;
  QMap<QString, QStringList> children;
  QSet<QString> parents;
  for (auto it = nodes.begin(); it != nodes.end(); ++it) {
    degree[it.key()] = it.value()["parents"].toArray().size();
    for (auto p : it.value()["parents"].toArray()) {
      require(nodes.contains(p.toString()),
              "Drive-Versionshistorie ist unvollständig. Keine automatische "
              "Änderung.");
      parents.insert(p.toString());
      children[p.toString()].append(it.key());
    }
  }
  QStringList ready;
  for (auto it = degree.begin(); it != degree.end(); ++it)
    if (!it.value())
      ready.append(it.key());
  int visited = 0;
  for (int i = 0; i < ready.size(); ++i) {
    visited++;
    for (const auto &child : children[ready[i]])
      if (!--degree[child])
        ready.append(child);
  }
  require(visited == nodes.size(), "Zyklische Drive-Versionshistorie.");
  QJsonArray out;
  for (auto it = nodes.begin(); it != nodes.end(); ++it)
    if (!parents.contains(it.key()))
      out.append(it.value());
  return out;
}
QString driveDecision(const QString &base, bool dirty,
                      const QJsonArray &heads) {
  if (heads.isEmpty())
    return base.isEmpty() ? "create" : "missing";
  if (heads.size() != 1)
    return "conflict";
  if (heads.first().toObject()["revisionId"] == base)
    return dirty ? "upload" : "unchanged";
  return dirty ? "conflict" : "download";
}
QJsonObject makeDriveRevision(const QString &documentId, const Script &script,
                              QString name, QJsonArray parents, bool deleted,
                              QJsonObject selection) {
  Script copy = script;
  copy.extras["documentId"] = documentId;
  QSet<QString> unique;
  for (auto p : parents)
    unique.insert(p.toString());
  auto sorted = unique.values();
  std::sort(sorted.begin(), sorted.end());
  parents = {};
  for (const auto &id : sorted)
    parents.append(id);
  QJsonObject r{{"application", "stromscript-sync"},
                {"schema", 1},
                {"documentId", documentId},
                {"revisionId", uid()},
                {"parents", parents},
                {"name", name.trimmed()},
                {"deleted", deleted},
                {"createdAt",
                 QDateTime::currentDateTimeUtc().toString(Qt::ISODateWithMs)},
                {"document", QJsonDocument::fromJson(copy.json()).object()}};
  if (!selection.isEmpty())
    r["selection"] = selection;
  return decodeDriveRevision(QJsonDocument(r).toJson(QJsonDocument::Compact));
}
QJsonObject driveMetadata(const QJsonObject &r) {
  return {
      {"name", driveProjectFilename(r["name"].toString()).chopped(12) + " – " +
                   QString(r["createdAt"].toString())
                       .replace(QRegularExpression("[:.]"), "-") +
                   ".stromscript-version.json"},
      {"mimeType", driveContract()["mimeType"]},
      {"description",
       QString::fromUtf8(
           QJsonDocument(driveRevisionInfo(r)).toJson(QJsonDocument::Compact))},
      {"appProperties", QJsonObject{{"ssApp", "stromscript"},
                                    {"ssSchema", "1"},
                                    {"ssDocument", r["documentId"]},
                                    {"ssRevision", r["revisionId"]}}}};
}
QByteArray driveSignature(const Script &script, const QString &name) {
  return QJsonDocument(
             QJsonObject{
                 {"document", QJsonDocument::fromJson(script.json()).object()},
                 {"name", name}})
      .toJson(QJsonDocument::Compact);
}
