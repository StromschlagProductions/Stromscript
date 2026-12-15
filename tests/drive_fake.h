#pragma once
#include "drive_client.h"
#include <atomic>
// Only synthetic account, data and tokens. No request leaves this test
// transport.
struct DriveFake06 {
  QMutex mutex;
  QWaitCondition uploadGate;
  bool holdUpload = false;
  std::atomic_bool uploadHeld{false};
  void releaseUpload() {
    QMutexLocker lock(&mutex);
    holdUpload = false;
    uploadGate.wakeAll();
  }
  QMap<QString, QJsonObject> metadata, body;
  QMap<QString, int> versions;
  int ids = 0, uploads = 0, folders = 0;
  bool interrupt = false, failMove = false, denyWrite = false,
       rejectAuth = false;
  bool omitGuard = false, raceCurrent = false, failCurrent = false;
  int currentWrites = 0;
  QString guardOverride;
  QString accountId = "synthetic-account";
  DriveHttpResult request(QByteArray method, QUrl url, QByteArray bytes,
                          QMap<QByteArray, QByteArray> headers) {
    QMutexLocker lock(&mutex);
    auto response = [](QJsonObject object, int status = 200,
                       QMap<QByteArray, QByteArray> h = {}) {
      return DriveHttpResult{
          status, QJsonDocument(object).toJson(QJsonDocument::Compact), h};
    };
    const QUrlQuery args(url);
    const auto path = url.path();
    if (url.host() == "oauth2.googleapis.com")
      return response({{"access_token", "SYNTHETIC-ACCESS"},
                       {"expires_in", 3600},
                       {"refresh_token", "SYNTHETIC-REFRESH"}});
    if (headers.value("Authorization") != "Bearer SYNTHETIC-ACCESS")
      throw DriveFailure("invalid", "Synthetischer Token fehlt");
    if (rejectAuth)
      return response({}, 401);
    if (denyWrite && method != "GET")
      return response({}, 403);
    if (path.endsWith("/about"))
      return response(
          {{"user", QJsonObject{{"permissionId", accountId},
                                {"displayName", "Synthetisches Testkonto"}}}});
    if (path.endsWith("/generateIds"))
      return response(
          {{"ids", QJsonArray{"generated-" + QString::number(++ids)}}});
    if (path == "/drive/v3/files" && method == "GET") {
      const auto q = args.queryItemValue("q");
      QJsonArray found;
      const auto mime = QRegularExpression("mimeType='([^']+)'").match(q),
                 parent = QRegularExpression("'([^']+)' in parents").match(q),
                 name = QRegularExpression("name='((?:\\\\.|[^'])+)'").match(q);
      for (auto f : metadata) {
        bool match = !mime.hasMatch() || f["mimeType"] == mime.captured(1);
        if (parent.hasMatch())
          match = match && (f.contains("parents") ? f["parents"].toArray()
                                                  : QJsonArray{"root"})
                               .contains(parent.captured(1));
        if (name.hasMatch()) {
          auto n = name.captured(1);
          n.replace("\\'", "'").replace("\\\\", "\\");
          match = match && f["name"] == n;
        }
        auto props = QRegularExpression("key='([^']+)' and value='([^']+)'")
                         .globalMatch(q);
        while (props.hasNext()) {
          auto m = props.next();
          match = match &&
                  f["appProperties"].toObject()[m.captured(1)] == m.captured(2);
        }
        if (match && !f["trashed"].toBool())
          found.append(f);
      }
      return response({{"files", found}});
    }
    if (path == "/drive/v3/files" && method == "POST") {
      auto f = QJsonDocument::fromJson(bytes).object();
      const auto id = f["id"].toString();
      if (metadata.contains(id))
        return response({}, 409);
      if (f["mimeType"] == "application/vnd.google-apps.folder") {
        folders++;
        f["capabilities"] = QJsonObject{{"canAddChildren", true}};
      }
      f["createdTime"] = QString("2026-01-01T00:00:%1Z")
                             .arg(metadata.size(), 2, 10, QChar('0'));
      metadata[id] = f;
      return response(f);
    }
    if (path.startsWith("/upload/drive/v2/files/") && method == "PUT") {
      const auto id = path.section('/', -1);
      if (args.queryItemValue("uploadType") != "multipart")
        throw DriveFailure("invalid",
                           "Synthetischer bedingter Upload erwartet");
      if (raceCurrent) {
        raceCurrent = false;
        versions[id]++;
      }
      if (headers.value("If-Match") !=
          '\"' + QByteArray::number(versions[id]) + '\"')
        return response({}, 412);
      const auto boundary = headers.value("Content-Type").split('=').last();
      const auto marker = "--" + boundary;
      const auto first = bytes.indexOf("\r\n\r\n") + 4;
      const auto second = bytes.indexOf(marker, first);
      const auto third = bytes.indexOf("\r\n\r\n", second) + 4;
      const auto last = bytes.indexOf("\r\n" + marker, third);
      const auto meta =
          QJsonDocument::fromJson(bytes.mid(first, second - first).trimmed())
              .object();
      const auto content =
          QJsonDocument::fromJson(bytes.mid(third, last - third)).object();
      metadata[id]["name"] = meta["title"];
      auto props = metadata[id]["appProperties"].toObject();
      for (auto v : meta["properties"].toArray()) {
        auto p = v.toObject();
        if (p["visibility"] == "PRIVATE")
          props[p["key"].toString()] = p["value"];
      }
      metadata[id]["appProperties"] = props;
      body[id] = content;
      versions[id]++;
      currentWrites++;
      if (failCurrent) {
        failCurrent = false;
        throw DriveFailure("network",
                           "Synthetisch verlorene Aktualisierungsantwort");
      }
      return response(
          {{"id", id}, {"etag", "\"" + QString::number(versions[id]) + "\""}});
    }
    if (path.startsWith("/upload/drive/v3/files") &&
        (method == "POST" || method == "PATCH")) {
      auto f = QJsonDocument::fromJson(bytes).object();
      const auto id =
          method == "PATCH" ? path.section('/', -1) : f["id"].toString();
      if (method == "PATCH") {
        if (headers.value("If-Match") !=
            '"' + QByteArray::number(versions[id]) + '"')
          return response({}, 412);
        for (auto it = f.begin(); it != f.end(); ++it)
          metadata[id][it.key()] = it.value();
      } else {
        if (metadata.contains(id))
          return response({}, 409);
        metadata[id] = f;
      }
      return response(
          {}, 200,
          {{"location",
            "https://www.googleapis.com/upload/drive/v3/files?upload_id=" +
                id.toUtf8()}});
    }
    if (path == "/upload/drive/v3/files" && method == "PUT") {
      while (holdUpload) {
        uploadHeld = true;
        uploadGate.wait(&mutex);
      }
      uploadHeld = false;
      const auto id = args.queryItemValue("upload_id");
      body[id] = QJsonDocument::fromJson(bytes).object();
      versions[id]++;
      if (body[id].contains("application")) {
        uploads++;
        if (interrupt) {
          interrupt = false;
          throw DriveFailure("network",
                             "Google Drive ist momentan nicht erreichbar. Die "
                             "lokale Fassung bleibt erhalten.");
        }
      }
      return response(metadata[id]);
    }
    const auto id = path.section('/', -1);
    if (method == "PATCH" && metadata.contains(id)) {
      auto f = metadata[id];
      auto parents = f["parents"].toArray();
      const auto remove = args.queryItemValue("removeParents").split(',');
      for (const auto &p : remove) {
        for (qsizetype j = parents.size(); j > 0; --j)
          if (parents.at(j - 1) == p)
            parents.removeAt(j - 1);
      }
      const auto add = args.queryItemValue("addParents");
      if (!add.isEmpty() && !parents.contains(add))
        parents.append(add);
      f["parents"] = parents;
      auto value = QJsonDocument::fromJson(bytes).object();
      for (auto it = value.begin(); it != value.end(); ++it)
        f[it.key()] = it.value();
      metadata[id] = f;
      if (failMove) {
        failMove = false;
        throw DriveFailure("network",
                           "Synthetisch verlorene Umstellungsantwort");
      }
      return response(f);
    }
    if (method == "GET" && path.startsWith("/drive/v2/files/")) {
      if (!metadata.contains(id))
        return response({}, 404);
      QJsonArray properties;
      const auto props = metadata[id]["appProperties"].toObject();
      for (auto it = props.begin(); it != props.end(); ++it)
        properties.append(QJsonObject{{"key", it.key()},
                                      {"value", it.value()},
                                      {"visibility", "PRIVATE"}});
      QJsonObject result{{"id", id}, {"properties", properties}};
      if (!omitGuard)
        result["etag"] = guardOverride.isNull()
                             ? "\"" + QString::number(versions[id]) + "\""
                             : guardOverride;
      return response(result);
    }
    if (method == "GET") {
      if (!metadata.contains(id) ||
          (args.queryItemValue("alt") == "media" && !body.contains(id)))
        return response({}, 404);
      return response(args.queryItemValue("alt") == "media" ? body[id]
                                                            : metadata[id],
                      200, {});
    }
    throw DriveFailure("invalid", "Unerwartete synthetische Drive-Anfrage");
  }
  DriveHttp transport() {
    return
        [this](QByteArray m, QUrl u, QByteArray b,
               QMap<QByteArray, QByteArray> h) { return request(m, u, b, h); };
  }
  QJsonObject credentials() const {
    return {
        {"accessToken", "SYNTHETIC-ACCESS"},
        {"expiresAt", double(QDateTime::currentMSecsSinceEpoch() + 3600000)}};
  }
  void folder(QString id, QString role, QString parent, QString name = {}) {
    metadata[id] = {{"id", id},
                    {"name", name.isEmpty() ? role : name},
                    {"mimeType", "application/vnd.google-apps.folder"},
                    {"parents", QJsonArray{parent}},
                    {"appProperties",
                     QJsonObject{{"ssApp", "stromscript"}, {"ssRole", role}}},
                    {"capabilities", QJsonObject{{"canAddChildren", true}}}};
  }
};
