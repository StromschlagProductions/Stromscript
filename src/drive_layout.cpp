#include "drive_client.h"
namespace {
QByteArray data(const QJsonObject &o) {
  return QJsonDocument(o).toJson(QJsonDocument::Compact);
}
const QString fields06 =
    "id,name,mimeType,description,appProperties,createdTime,parents,trashed,"
    "capabilities(canAddChildren)";
const QString own06 = "trashed=false and appProperties has { key='ssApp' and "
                      "value='stromscript' }";
QUrl endpoint06(QString path, QUrlQuery query = {}) {
  QUrl u("https://www.googleapis.com/drive/v3/" + path);
  u.setQuery(query);
  return u;
}
QJsonObject native06(QByteArray bytes) {
  Script s;
  if (!s.parse(bytes).isEmpty())
    throw DriveFailure(
        "invalid",
        "Die aktuelle Drive-Datei ist ungültig. Original bleibt erhalten.");
  return QJsonDocument::fromJson(bytes).object();
}
} // namespace
QString driveProjectFilename(QString name) {
  name = name.trimmed();
  name.remove(QRegularExpression("\\.stromscript$",
                                 QRegularExpression::CaseInsensitiveOption));
  name.replace(QRegularExpression("[<>:\"/\\\\|?*\\x00-\\x1f]"), "_");
  name.remove(QRegularExpression("[. ]+$"));
  name = name.left(150);
  if (name.isEmpty())
    throw DriveFailure("invalid", "Bitte einen Projektnamen angeben.");
  return name + ".stromscript";
}
void GoogleDriveClient::moveOwned(QString id, QString parent, QString name) {
  const auto f = file(id);
  if (f["appProperties"].toObject()["ssApp"] != "stromscript" ||
      f["trashed"].toBool())
    throw DriveFailure("invalid", "Fremde Datei wird nicht verschoben.");
  const auto parents = f["parents"].toArray();
  const bool same = parents.contains(parent);
  if (same && (name.isEmpty() || f["name"] == name))
    return;
  QStringList old;
  for (auto p : parents)
    old << p.toString();
  QUrlQuery query{{"supportsAllDrives", "true"}, {"fields", fields06}};
  if (!same) {
    query.addQueryItem("addParents", parent);
    query.addQueryItem("removeParents", old.join(','));
  }
  request("PATCH", endpoint06("files/" + id, query),
          data(name.isEmpty() ? QJsonObject{} : QJsonObject{{"name", name}}),
          {{"Content-Type", "application/json"}});
  const auto confirmed = file(id);
  if (!confirmed["parents"].toArray().contains(parent) ||
      (!name.isEmpty() && confirmed["name"] != name))
    throw DriveFailure(
        "invalid",
        "Ablageumstellung noch nicht bestätigt. Sie wird erneut fortgesetzt.");
}
void GoogleDriveClient::writeCurrent(QString id, QString parent,
                                     QJsonObject revision, QString name,
                                     QByteArray body, QByteArray etag,
                                     QJsonArray guardProperties) {
  QJsonObject meta{
      {"name", name},
      {"mimeType", "application/json"},
      {"appProperties", QJsonObject{{"ssApp", "stromscript"},
                                    {"ssRole", "current"},
                                    {"ssDocument", revision["documentId"]},
                                    {"ssRevision", revision["revisionId"]}}}};
  if (!etag.isEmpty()) {
    QJsonArray properties;
    for (auto value : guardProperties) {
      auto p = value.toObject();
      properties.append(QJsonObject{
          {"key", p["key"]},
          {"value", p["value"]},
          {"visibility", p.value("visibility").toString("PRIVATE")}});
    }
    const auto own = meta["appProperties"].toObject();
    for (auto it = own.begin(); it != own.end(); ++it) {
      bool found = false;
      for (qsizetype i = 0; i < properties.size(); ++i) {
        auto p = properties[i].toObject();
        if (p["key"] == it.key() && p["visibility"] == "PRIVATE") {
          p["value"] = it.value();
          properties[i] = p;
          found = true;
          break;
        }
      }
      if (!found)
        properties.append(QJsonObject{{"key", it.key()},
                                      {"value", it.value()},
                                      {"visibility", "PRIVATE"}});
    }
    const auto boundary =
        "stromscript_" + QUuid::createUuid().toString(QUuid::Id128).toUtf8();
    auto payload = "--" + boundary +
                   "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" +
                   data({{"title", name},
                         {"mimeType", "application/json"},
                         {"properties", properties}}) +
                   "\r\n--" + boundary +
                   "\r\nContent-Type: application/json\r\n\r\n" + body +
                   "\r\n--" + boundary + "--\r\n";
    QUrl target("https://www.googleapis.com/upload/drive/v2/files/" + id);
    target.setQuery(QUrlQuery{{"uploadType", "multipart"},
                              {"supportsAllDrives", "true"},
                              {"fields", "id,etag"}});
    request("PUT", target, payload,
            {{"Content-Type", "multipart/related; boundary=" + boundary},
             {"If-Match", etag}});
    return;
  }
  meta["id"] = id;
  meta["parents"] = QJsonArray{parent};
  QUrl url("https://www.googleapis.com/upload/drive/v3/files");
  url.setQuery(QUrlQuery{{"uploadType", "resumable"},
                         {"supportsAllDrives", "true"},
                         {"fields", fields06}});
  QMap<QByteArray, QByteArray> headers{
      {"Content-Type", "application/json; charset=UTF-8"},
      {"X-Upload-Content-Type", "application/json"},
      {"X-Upload-Content-Length", QByteArray::number(body.size())}};
  auto init = request("POST", url, data(meta), headers);
  QUrl location(QString::fromUtf8(init.headers.value("location")));
  if (location.scheme() != "https" || location.host() != "www.googleapis.com" ||
      !location.path().startsWith("/upload/drive/v3/files"))
    throw DriveFailure("invalid", "Ungültiges Drive-Uploadziel.");
  QMap<QByteArray, QByteArray> uploadHeaders{
      {"Content-Type", "application/json"}};
  request("PUT", location, body, uploadHeaders);
}
QJsonObject GoogleDriveClient::publishCurrent(QJsonObject revision,
                                              QString folderId,
                                              QJsonArray ids) {
  const auto id = revision["documentId"].toString();
  auto tips = driveHeads(revisions(id), id);
  if (tips.size() != 1 ||
      tips.first().toObject()["revisionId"] != revision["revisionId"])
    throw DriveFailure(
        "invalid",
        "Konflikt – die aktuelle Drive-Datei wurde nicht überschrieben.");
  auto folder = checkFolder(folderId);
  QJsonObject legacy;
  QString root;
  QSet<QString> seen;
  for (int n = 0; n < 10; ++n) {
    const auto fid = folder["id"].toString();
    if (seen.contains(fid))
      throw DriveFailure("invalid", "Zyklische Drive-Ablage.");
    seen.insert(fid);
    const auto role = folder["appProperties"].toObject()["ssRole"].toString();
    if (role == "project")
      legacy = folder;
    if (role == "history" || role == "projects") {
      root = folder["parents"].toArray().first().toString();
      break;
    }
    if (role == "workspace" || (role != "project" && role != "revisions")) {
      root = fid;
      break;
    }
    if (folder["parents"].toArray().size() != 1)
      break;
    folder = checkFolder(folder["parents"].toArray().first().toString());
  }
  if (root.isEmpty() || ids.size() != 3)
    throw DriveFailure("invalid",
                       "Der bisherige Speicherort ist nicht eindeutig.");
  checkFolder(root);
  const auto projects =
      ownFolder("projects", root, "Projekte", ids.at(0).toString());
  const auto history =
      ownFolder("history", root, "Frühere Fassungen", ids.at(1).toString());
  const auto query =
      own06 +
      " and appProperties has { key='ssRole' and value='current' } and "
      "appProperties has { key='ssDocument' and value='" +
      id + "' }";
  const auto own = list(query);
  if (own.size() > 1)
    throw DriveFailure(
        "invalid", "Mehrere aktuelle Drive-Dateien erkannt. Keine automatische "
                   "Überschreibung; alle Fassungen bleiben erhalten.");
  const auto previous = own.isEmpty() ? QJsonObject{} : own.first().toObject();
  const auto name = driveProjectFilename(revision["name"].toString());
  auto escaped = name;
  escaped.replace("\\", "\\\\").replace("'", "\\'");
  const auto collisions =
      list("trashed=false and '" + projects["id"].toString() +
           "' in parents and name='" + escaped + "'");
  for (auto f : collisions)
    if (f.toObject()["id"] != previous["id"])
      throw DriveFailure(
          "invalid",
          "Namenskollision auf Drive. Bitte das Projekt unter einem anderen "
          "Namen speichern. Keine fremde Datei wurde verändert.");
  const auto fileId =
      previous.isEmpty() ? ids.at(2).toString() : previous["id"].toString();
  const auto document = revision["document"].toObject();
  if (!previous.isEmpty()) {
    QUrl guardUrl("https://www.googleapis.com/drive/v2/files/" + fileId);
    guardUrl.setQuery(
        QUrlQuery{{"supportsAllDrives", "true"},
                  {"fields", "id,etag,properties(key,value,visibility)"}});
    const auto guard =
        QJsonDocument::fromJson(request("GET", guardUrl).body).object();
    if (guard["id"] != fileId)
      throw DriveFailure("invalid",
                         "Drive hat die Dateiidentität nicht bestätigt.");
    const auto response = request(
        "GET", endpoint06("files/" + fileId, {{"supportsAllDrives", "true"},
                                              {"fields", fields06}}));
    const auto fresh = QJsonDocument::fromJson(response.body).object(),
               props = fresh["appProperties"].toObject();
    if (props["ssApp"] != "stromscript" || props["ssRole"] != "current" ||
        props["ssDocument"] != id || fresh["trashed"].toBool())
      throw DriveFailure(
          "invalid",
          "Die aktuelle Drive-Datei wurde verändert. Keine Überschreibung.");
    const auto content = native06(
        request("GET",
                endpoint06("files/" + fileId,
                           {{"alt", "media"}, {"supportsAllDrives", "true"}}))
            .body);
    if (content != document || fresh["name"] != name ||
        props["ssRevision"] != revision["revisionId"]) {
      QJsonObject source;
      for (auto v : revisions(id))
        if (v.toObject()["revisionId"] == props["ssRevision"])
          source = v.toObject();
      if (source.isEmpty() ||
          download(source)["document"].toObject() != content)
        throw DriveFailure(
            "invalid",
            "Konflikt – die aktuelle Datei wurde außerhalb von STROMSCRIPT "
            "geändert. Original und Historie bleiben erhalten.");
      const auto etag = guard["etag"].toString().toUtf8();
      if (!QRegularExpression("^\\x22[\\x21\\x23-\\x7e]+\\x22$")
               .match(QString::fromLatin1(etag))
               .hasMatch())
        throw DriveFailure("invalid", "Drive hat keinen sicheren Dateistand "
                                      "bestätigt. Keine Überschreibung.");
      writeCurrent(fileId, projects["id"].toString(), revision, name,
                   data(document), etag, guard["properties"].toArray());
    }
  } else
    writeCurrent(fileId, projects["id"].toString(), revision, name,
                 data(document));
  const auto confirmed = file(fileId);
  const auto content = native06(
      request("GET",
              endpoint06("files/" + fileId,
                         {{"alt", "media"}, {"supportsAllDrives", "true"}}))
          .body);
  if (confirmed["name"] != name ||
      confirmed["appProperties"].toObject()["ssRevision"] !=
          revision["revisionId"] ||
      content != document)
    throw DriveFailure(
        "invalid", "Drive hat die aktuelle Projektdatei noch nicht bestätigt.");
  if (!legacy.isEmpty() && legacy["parents"].toArray().contains(projects["id"]))
    moveOwned(legacy["id"].toString(), history["id"].toString(),
              revision["name"].toString() + " – frühere Ablage");
  for (auto v : revisions(id)) {
    const auto info = v.toObject(), meta = file(info["fileId"].toString());
    const auto parents = meta["parents"].toArray();
    if (parents.size() == 1)
      moveOwned(meta["id"].toString(),
                parents.contains(root) ? history["id"].toString()
                                       : parents.first().toString(),
                driveMetadata(info)["name"].toString());
  }
  tips = driveHeads(revisions(id), id);
  if (tips.size() != 1 ||
      tips.first().toObject()["revisionId"] != revision["revisionId"])
    throw DriveFailure("invalid",
                       "Konflikt – eine weitere Fassung wurde gleichzeitig "
                       "gespeichert. Alle Fassungen bleiben erhalten.");
  if (list(query).size() != 1)
    throw DriveFailure(
        "invalid",
        "Mehrere aktuelle Dateien erkannt. Bitte die Fassungen prüfen.");
  return {{"fileId", fileId},
          {"folderId", history["id"]},
          {"projectsId", projects["id"]},
          {"root", root},
          {"name", name}};
}
