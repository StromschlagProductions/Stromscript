#include "drive_client.h"
#ifdef Q_OS_WIN
#include <windows.h>

#include <wincrypt.h>
#endif
namespace {
const QString api = "https://www.googleapis.com/drive/v3/";
const QString fields = "id,name,mimeType,description,appProperties,createdTime,"
                       "parents,size,trashed,capabilities(canAddChildren)";
const QString rootQuery = "trashed = false and appProperties has { key='ssApp' "
                          "and value='stromscript' }";
QByteArray json(const QJsonObject &o) {
  return QJsonDocument(o).toJson(QJsonDocument::Compact);
}
QJsonObject object(const DriveHttpResult &r) {
  QJsonParseError e;
  const auto d = QJsonDocument::fromJson(r.body, &e);
  if (e.error != QJsonParseError::NoError || !d.isObject())
    throw DriveFailure("invalid",
                       "Google hat keine gültigen Projektdaten geliefert.");
  return d.object();
}
QUrl endpoint(QString path, QUrlQuery query = {}) {
  QUrl url(api + path);
  url.setQuery(query);
  return url;
}
QByteArray formBody(const QUrlQuery &query) {
  QByteArray out;
  for (const auto &item : query.queryItems(QUrl::FullyDecoded)) {
    if (!out.isEmpty())
      out += '&';
    out += QUrl::toPercentEncoding(item.first) + '=' +
           QUrl::toPercentEncoding(item.second);
  }
  return out;
}
QString credentialPath() {
  return QStandardPaths::writableLocation(
             QStandardPaths::AppLocalDataLocation) +
         "/drive05.credentials";
}
QString randomToken() {
  QByteArray bytes(32, Qt::Uninitialized);
  for (int i = 0; i < 32; i += 4) {
    auto n = QRandomGenerator::system()->generate();
    memcpy(bytes.data() + i, &n, 4);
  }
  return QString::fromLatin1(bytes.toBase64(QByteArray::Base64UrlEncoding |
                                            QByteArray::OmitTrailingEquals));
}
} // namespace
DriveHttpResult GoogleDriveClient::request(QByteArray method, QUrl url,
                                           QByteArray body,
                                           QMap<QByteArray, QByteArray> headers,
                                           bool authorize) {
  if (url.scheme() != "https" ||
      !QStringList{"www.googleapis.com", "oauth2.googleapis.com"}.contains(
          url.host()))
    throw DriveFailure("invalid", "Ungültiges Google-Ziel.");
  if (authorize) {
    const auto expires = credentials["expiresAt"].toDouble();
    if (expires < QDateTime::currentMSecsSinceEpoch() + 30000 ||
        credentials["accessToken"].toString().isEmpty())
      refresh();
    headers["Authorization"] =
        "Bearer " + credentials["accessToken"].toString().toUtf8();
  }
  DriveHttpResult result;
  if (injected)
    result = injected(method, url, body, headers);
  else {
    QNetworkRequest req(url);
    req.setAttribute(QNetworkRequest::RedirectPolicyAttribute,
                     QNetworkRequest::ManualRedirectPolicy);
    req.setTransferTimeout(120000);
    for (auto it = headers.begin(); it != headers.end(); ++it)
      req.setRawHeader(it.key(), it.value());
    auto reply = network.sendCustomRequest(req, method, body);
    QEventLoop loop;
    QTimer abort;
    bool tooLarge = false;
    QObject::connect(reply, &QIODevice::readyRead, &loop, [&] {
      result.body += reply->readAll();
      if (result.body.size() > 80 * 1024 * 1024) {
        tooLarge = true;
        reply->abort();
      }
    });
    QObject::connect(reply, &QNetworkReply::finished, &loop, &QEventLoop::quit);
    QObject::connect(&abort, &QTimer::timeout, &loop, [&] {
      if (QThread::currentThread()->isInterruptionRequested())
        reply->abort();
    });
    abort.start(100);
    loop.exec();
    abort.stop();
    result.body += reply->readAll();
    result.status =
        reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
    for (auto header : reply->rawHeaderPairs())
      result.headers[header.first.toLower()] = header.second;
    reply->deleteLater();
    if (tooLarge)
      throw DriveFailure(
          "invalid",
          "Drive-Projekt ist zu groß. Die lokale Fassung bleibt erhalten.");
  }
  if (result.status < 200 || result.status >= 300) {
    int retry = result.headers.value("retry-after").toInt();
    if (!authorize && (result.status == 400 || result.status == 401))
      throw DriveFailure("auth",
                         "Google-Anmeldung oder Desktop-OAuth-Konfiguration "
                         "ist nicht mehr gültig. Bitte erneut verbinden "
                         "beziehungsweise die private Konfiguration laden.",
                         result.status);
    if (result.status == 401)
      throw DriveFailure(
          "auth",
          "Google-Anmeldung erforderlich. Lokale Änderungen bleiben erhalten.",
          401);
    if (result.status == 403)
      throw DriveFailure("permission",
                         "Google Drive verweigert den Zugriff. Berechtigung "
                         "und verfügbaren Speicher prüfen.",
                         403, retry);
    if (result.status == 429 || result.status >= 500)
      throw DriveFailure("quota",
                         "Google Drive ist vorübergehend ausgelastet. "
                         "Änderungen warten lokal.",
                         result.status, retry);
    throw DriveFailure("network",
                       "Google Drive ist momentan nicht erreichbar. Die lokale "
                       "Fassung bleibt erhalten.",
                       result.status, retry);
  }
  return result;
}
QJsonObject GoogleDriveClient::exchange(const QString &code,
                                        const QString &verifier,
                                        const QString &redirect) {
  QUrlQuery form{{"client_id", driveContract()["desktopClientId"].toString()},
                 {"grant_type", "authorization_code"},
                 {"code", code},
                 {"code_verifier", verifier},
                 {"redirect_uri", redirect}};
  if (!credentials["clientSecret"].toString().isEmpty())
    form.addQueryItem("client_secret", credentials["clientSecret"].toString());
  const auto token = object(request(
      "POST", QUrl("https://oauth2.googleapis.com/token"), formBody(form),
      {{"Content-Type", "application/x-www-form-urlencoded"}}, false));
  if (token["access_token"].toString().isEmpty() ||
      token["expires_in"].toDouble() <= 0)
    throw DriveFailure(
        "auth",
        "Google-Anmeldung wurde nicht vollständig bestätigt. Gegebenenfalls "
        "die private Desktop-OAuth-Konfiguration laden.");
  if (token.contains("scope") && !token["scope"].toString().split(' ').contains(
                                     driveContract()["scope"].toString()))
    throw DriveFailure(
        "auth", "Die notwendige Drive-Dateiberechtigung wurde nicht erteilt.");
  credentials["accessToken"] = token["access_token"];
  credentials["expiresAt"] = double(QDateTime::currentMSecsSinceEpoch()) +
                             token["expires_in"].toDouble() * 1000;
  if (token.contains("refresh_token"))
    credentials["refreshToken"] = token["refresh_token"];
  return credentials;
}
void GoogleDriveClient::refresh() {
  if (credentials["refreshToken"].toString().isEmpty())
    throw DriveFailure("auth", "Google-Anmeldung erforderlich.");
  QUrlQuery form{{"client_id", driveContract()["desktopClientId"].toString()},
                 {"grant_type", "refresh_token"},
                 {"refresh_token", credentials["refreshToken"].toString()}};
  if (!credentials["clientSecret"].toString().isEmpty())
    form.addQueryItem("client_secret", credentials["clientSecret"].toString());
  auto token = object(request(
      "POST", QUrl("https://oauth2.googleapis.com/token"), formBody(form),
      {{"Content-Type", "application/x-www-form-urlencoded"}}, false));
  if (token["access_token"].toString().isEmpty() ||
      token["expires_in"].toDouble() <= 0)
    throw DriveFailure(
        "auth", "Google-Anmeldung ist abgelaufen. Bitte erneut verbinden.");
  credentials["accessToken"] = token["access_token"];
  credentials["expiresAt"] = double(QDateTime::currentMSecsSinceEpoch()) +
                             token["expires_in"].toDouble() * 1000;
  if (token.contains("refresh_token"))
    credentials["refreshToken"] = token["refresh_token"];
}
QJsonObject GoogleDriveClient::account() {
  const auto user = object(request(
      "GET",
      endpoint(
          "about",
          QUrlQuery{{"fields",
                     "user(permissionId,displayName,emailAddress)"}})))["user"]
                        .toObject();
  if (user["permissionId"].toString().isEmpty())
    throw DriveFailure(
        "invalid", "Google-Konto konnte nicht eindeutig zugeordnet werden.");
  return user;
}
QJsonArray GoogleDriveClient::list(QString query) {
  QJsonArray all;
  QString page;
  QSet<QString> seen;
  do {
    QUrlQuery args{{"q", query},
                   {"spaces", "drive"},
                   {"includeItemsFromAllDrives", "true"},
                   {"supportsAllDrives", "true"},
                   {"pageSize", "1000"},
                   {"fields", "nextPageToken,files(" + fields + ")"}};
    if (!page.isEmpty())
      args.addQueryItem("pageToken", page);
    const auto response = object(request("GET", endpoint("files", args)));
    if (!response["files"].isArray())
      throw DriveFailure("invalid", "Ungültige Drive-Dokumentliste.");
    for (auto f : response["files"].toArray())
      all.append(f);
    page = response["nextPageToken"].toString();
    if (all.size() > 50000 || (!page.isEmpty() && seen.contains(page)))
      throw DriveFailure("invalid", "Drive-Dokumentliste ist unvollständig. "
                                    "Keine automatische Änderung.");
    seen.insert(page);
  } while (!page.isEmpty());
  return all;
}
QJsonArray GoogleDriveClient::revisions(QString documentId) {
  QString q = rootQuery + " and mimeType='" +
              driveContract()["mimeType"].toString() + "'";
  if (!documentId.isEmpty()) {
    if (QUuid(documentId).isNull())
      throw DriveFailure("invalid", "Ungültige Dokument-ID.");
    q += " and appProperties has { key='ssDocument' and value='" + documentId +
         "' }";
  }
  QJsonArray result;
  for (auto f : list(q))
    result.append(driveFileInfo(f.toObject()));
  return result;
}
QJsonObject GoogleDriveClient::file(QString id) {
  if (!QRegularExpression("^[a-zA-Z0-9_-]+$").match(id).hasMatch())
    throw DriveFailure("invalid", "Ungültige Drive-ID.");
  try {
    return object(
        request("GET", endpoint("files/" + id,
                                QUrlQuery{{"fields", fields},
                                          {"supportsAllDrives", "true"}})));
  } catch (const DriveFailure &e) {
    if (e.status == 404)
      return {};
    throw;
  }
}
QJsonObject GoogleDriveClient::checkFolder(QString id) {
  const auto f = file(id);
  if (f.isEmpty() || f["trashed"].toBool() ||
      f["mimeType"] != "application/vnd.google-apps.folder" ||
      !f["capabilities"].toObject()["canAddChildren"].toBool())
    throw DriveFailure("permission", "Der gewählte Ordner ist nicht verfügbar "
                                     "oder erlaubt keine neuen Dateien.");
  return f;
}
QJsonObject GoogleDriveClient::storage() {
  const auto values =
      list(rootQuery + " and mimeType='" +
           driveContract()["storageMimeType"].toString() +
           "' and appProperties has { key='ssRole' and value='storage' }");
  QList<QJsonObject> files;
  for (const auto v : values)
    files.append(v.toObject());
  std::sort(files.begin(), files.end(), [](auto a, auto b) {
    return a["createdTime"] == b["createdTime"]
               ? a["id"].toString() > b["id"].toString()
               : a["createdTime"].toString() > b["createdTime"].toString();
  });
  if (files.isEmpty())
    return {};
  const auto value =
      QJsonDocument::fromJson(files.first()["description"].toString().toUtf8())
          .object();
  const auto f = checkFolder(value["rootId"].toString());
  return {{"id", f["id"]}, {"name", f["name"]}};
}
QJsonObject GoogleDriveClient::createMetadata(QJsonObject meta) {
  const auto present = file(meta["id"].toString());
  if (!present.isEmpty()) {
    if (present["appProperties"].toObject()["ssApp"] != "stromscript" ||
        present["appProperties"].toObject()["ssRole"] !=
            meta["appProperties"].toObject()["ssRole"] ||
        present["mimeType"] != meta["mimeType"] ||
        (meta.contains("description") &&
         present["description"] != meta["description"]) ||
        present["parents"].toArray() != meta["parents"].toArray())
      throw DriveFailure(
          "invalid", "Die vorgesehene Drive-ID wird bereits anders verwendet.");
    return present;
  }
  const auto result = object(
      request("POST",
              endpoint("files", QUrlQuery{{"fields", fields},
                                          {"supportsAllDrives", "true"},
                                          {"ignoreDefaultVisibility", "true"}}),
              json(meta), {{"Content-Type", "application/json"}}));
  if (result["id"] != meta["id"])
    throw DriveFailure("invalid",
                       "Drive hat die angeforderte Datei-ID nicht bestätigt.");
  return result;
}
QJsonObject GoogleDriveClient::ownFolder(QString role, QString parent,
                                         QString name, QString id,
                                         QString documentId) {
  if (!parent.isEmpty() &&
      !QRegularExpression("^[a-zA-Z0-9_-]+$").match(parent).hasMatch())
    throw DriveFailure("invalid", "Ungültige Drive-ID.");
  auto q = rootQuery +
           " and mimeType='application/vnd.google-apps.folder' and "
           "appProperties has { key='ssRole' and value='" +
           role + "' }" +
           (parent.isEmpty() ? " and 'root' in parents"
                             : " and '" + parent + "' in parents");
  if (!documentId.isEmpty())
    q += " and appProperties has { key='ssDocument' and value='" + documentId +
         "' }";
  QList<QJsonObject> folders;
  for (const auto f : list(q))
    folders.append(f.toObject());
  std::sort(folders.begin(), folders.end(), [](auto a, auto b) {
    return a["createdTime"] == b["createdTime"]
               ? a["id"].toString() < b["id"].toString()
               : a["createdTime"].toString() < b["createdTime"].toString();
  });
  if (!folders.isEmpty())
    return folders.first();
  QJsonObject props{{"ssApp", "stromscript"}, {"ssRole", role}};
  if (!documentId.isEmpty())
    props["ssDocument"] = documentId;
  QJsonObject meta{{"id", id},
                   {"name", name},
                   {"mimeType", "application/vnd.google-apps.folder"},
                   {"appProperties", props}};
  if (!parent.isEmpty())
    meta["parents"] = QJsonArray{parent};
  return createMetadata(meta);
}
QJsonObject GoogleDriveClient::configureStorage(QJsonObject plan) {
  const auto mode = plan["mode"].toString();
  const auto ids = plan["ids"].toArray();
  QJsonObject f;
  if (mode == "auto")
    f = ownFolder("workspace", {}, driveContract()["folderName"].toString(),
                  ids.at(0).toString());
  else {
    f = checkFolder(plan["parent"].toString());
    if (mode == "child")
      f = ownFolder("workspace", f["id"].toString(),
                    driveContract()["folderName"].toString(),
                    ids.at(0).toString());
    else if (mode != "existing")
      throw DriveFailure("invalid", "Unbekannter Speicherortmodus.");
  }
  f = checkFolder(f["id"].toString());
  try {
    const auto current = storage();
    if (current["id"] == f["id"])
      return current;
  } catch (const DriveFailure &e) {
    if (e.kind != "invalid" && e.kind != "permission" && e.status != 404)
      throw;
  }
  createMetadata(
      {{"id", ids.at(1)},
       {"name", "STROMSCRIPT-Speicherort.json"},
       {"mimeType", driveContract()["storageMimeType"]},
       {"parents", QJsonArray{f["id"]}},
       {"description",
        QString::fromUtf8(json({{"schema", 1}, {"rootId", f["id"]}}))},
       {"appProperties",
        QJsonObject{{"ssApp", "stromscript"}, {"ssRole", "storage"}}}});
  return {{"id", f["id"]}, {"name", f["name"]}};
}
QString GoogleDriveClient::revisionFolder(QString documentId, QString base) {
  if (QUuid(documentId).isNull() || QUuid(base).isNull())
    throw DriveFailure("invalid", "Ungültige Projekt- oder Revisions-ID.");
  const auto files = list(
      rootQuery + " and mimeType='" + driveContract()["mimeType"].toString() +
      "' and appProperties has { key='ssDocument' and value='" + documentId +
      "' } and appProperties has { key='ssRevision' and value='" + base +
      "' }");
  if (files.isEmpty() ||
      files.first().toObject()["parents"].toArray().size() != 1)
    throw DriveFailure("invalid",
                       "Der bisherige Projektordner konnte nicht eindeutig "
                       "bestimmt werden. Keine automatische Verschiebung.");
  const auto id =
      files.first().toObject()["parents"].toArray().first().toString();
  checkFolder(id);
  return id;
}
QString GoogleDriveClient::projectFolder(QString root, QString documentId,
                                         QJsonArray ids) {
  if (QUuid(documentId).isNull())
    throw DriveFailure("invalid", "Ungültige Projekt-ID.");
  checkFolder(root);
  const auto projects =
      ownFolder("projects", root, "Projekte", ids.at(0).toString());
  const auto project = ownFolder("project", projects["id"].toString(),
                                 documentId, ids.at(1).toString(), documentId);
  return ownFolder("revisions", project["id"].toString(), "Versionen",
                   ids.at(2).toString(), documentId)["id"]
      .toString();
}
QString GoogleDriveClient::generateId() {
  const auto ids =
      object(request("GET", endpoint("files/generateIds",
                                     QUrlQuery{{"count", "1"},
                                               {"space", "drive"},
                                               {"type", "files"}})))["ids"]
          .toArray();
  if (ids.isEmpty() || !QRegularExpression("^[a-zA-Z0-9_-]+$")
                            .match(ids.first().toString())
                            .hasMatch())
    throw DriveFailure("invalid", "Drive-Datei-ID fehlt.");
  return ids.first().toString();
}
QJsonObject GoogleDriveClient::download(const QJsonObject &info) {
  return decodeDriveRevision(
      request("GET", endpoint("files/" + info["fileId"].toString(),
                              QUrlQuery{{"alt", "media"},
                                        {"supportsAllDrives", "true"}}))
          .body,
      info);
}
QJsonObject GoogleDriveClient::existing(QString fileId) {
  try {
    const auto info = driveFileInfo(object(
        request("GET", endpoint("files/" + fileId,
                                QUrlQuery{{"fields", fields},
                                          {"supportsAllDrives", "true"}}))));
    return download(info);
  } catch (const DriveFailure &e) {
    if (e.status == 404)
      return {};
    throw;
  }
}
QJsonObject GoogleDriveClient::putNew(QString fileId, QString folderId,
                                      const QJsonObject &revision) {
  const auto checked = decodeDriveRevision(json(revision));
  const auto present = existing(fileId);
  if (!present.isEmpty()) {
    if (present != checked)
      throw DriveFailure("invalid",
                         "Drive-Datei-ID enthält eine andere Revision.");
    return present;
  }
  auto metadata = driveMetadata(checked);
  metadata["id"] = fileId;
  metadata["parents"] = QJsonArray{folderId};
  const auto body = json(checked);
  QUrl url("https://www.googleapis.com/upload/drive/v3/files");
  url.setQuery(QUrlQuery{{"uploadType", "resumable"},
                         {"supportsAllDrives", "true"},
                         {"ignoreDefaultVisibility", "true"},
                         {"fields", fields}});
  auto init =
      request("POST", url, json(metadata),
              {{"Content-Type", "application/json; charset=UTF-8"},
               {"X-Upload-Content-Type",
                driveContract()["mimeType"].toString().toUtf8()},
               {"X-Upload-Content-Length", QByteArray::number(body.size())}});
  QUrl location(QString::fromUtf8(init.headers.value("location")));
  if (location.scheme() != "https" || location.host() != "www.googleapis.com" ||
      !location.path().startsWith("/upload/drive/v3/files"))
    throw DriveFailure("invalid",
                       "Google hat kein gültiges Uploadziel bestätigt.");
  request("PUT", location, body,
          {{"Content-Type", driveContract()["mimeType"].toString().toUtf8()}});
  const auto confirmed = existing(fileId);
  if (confirmed != checked)
    throw DriveFailure("invalid", "Drive hat die gespeicherte Revision noch "
                                  "nicht vollständig bestätigt.");
  return confirmed;
}
DriveAuthorization::DriveAuthorization(QObject *parent) : QObject(parent) {
  connect(&server, &QTcpServer::newConnection, this,
          &DriveAuthorization::connection);
  expiry.setSingleShot(true);
  connect(&expiry, &QTimer::timeout, this, [this] {
    cancel();
    emit failed(
        "Google-Anmeldung wurde nicht abgeschlossen. Bitte erneut versuchen.");
  });
}
QUrl DriveAuthorization::begin() {
  cancel();
  if (!server.listen(QHostAddress::LocalHost, 0))
    throw DriveFailure(
        "auth", "Lokaler Anmelderückkanal konnte nicht geöffnet werden.");
  state = randomToken();
  verifier = randomToken();
  redirect = "http://127.0.0.1:" + QString::number(server.serverPort()) +
             "/oauth2/callback";
  const auto challenge =
      QCryptographicHash::hash(verifier.toLatin1(), QCryptographicHash::Sha256)
          .toBase64(QByteArray::Base64UrlEncoding |
                    QByteArray::OmitTrailingEquals);
  QUrl url("https://accounts.google.com/o/oauth2/v2/auth");
  url.setQuery(
      QUrlQuery{{"client_id", driveContract()["desktopClientId"].toString()},
                {"redirect_uri", redirect},
                {"response_type", "code"},
                {"scope", driveContract()["scope"].toString()},
                {"access_type", "offline"},
                {"prompt", "consent select_account"},
                {"state", state},
                {"code_challenge", QString::fromLatin1(challenge)},
                {"code_challenge_method", "S256"},
                {"include_granted_scopes", "false"}});
  expiry.start(180000);
  return url;
}
void DriveAuthorization::cancel() {
  server.close();
  expiry.stop();
  state.clear();
  verifier.clear();
  redirect.clear();
}
void DriveAuthorization::connection() {
  while (server.hasPendingConnections()) {
    auto socket = server.nextPendingConnection();
    connect(socket, &QTcpSocket::disconnected, socket, &QObject::deleteLater);
    connect(socket, &QIODevice::readyRead, this, [this, socket] {
      auto bytes =
          socket->property("request").toByteArray() + socket->readAll();
      if (bytes.size() > 8192) {
        socket->disconnectFromHost();
        return;
      }
      socket->setProperty("request", bytes);
      if (!bytes.contains("\r\n\r\n"))
        return;
      const auto first = bytes.left(bytes.indexOf("\r\n")).split(' ');
      bool ok = first.size() == 3 && first[0] == "GET";
      QUrl url;
      if (ok)
        url = QUrl::fromEncoded(first[1]);
      QUrlQuery q(url);
      ok = ok && url.path() == "/oauth2/callback" &&
           q.allQueryItemValues("state").size() == 1 &&
           q.queryItemValue("state", QUrl::FullyDecoded) == state &&
           !state.isEmpty();
      const bool error = ok && q.hasQueryItem("error");
      ok = ok && q.allQueryItemValues("code").size() == 1 &&
           !q.queryItemValue("code").isEmpty();
      const QByteArray text =
          ok ? "Google-Anmeldung empfangen. Bitte zu STROMSCRIPT zurueckkehren."
             : "Ungueltige oder abgebrochene Anmeldung. Bitte in STROMSCRIPT "
               "erneut versuchen.";
      socket->write(
          QByteArray("HTTP/1.1 ") + (ok ? "200 OK" : "400 Bad Request") +
          "\r\nContent-Type: text/plain; charset=utf-8\r\nCache-Control: "
          "no-store\r\nConnection: close\r\nContent-Length: " +
          QByteArray::number(text.size()) + "\r\n\r\n" + text);
      socket->disconnectFromHost();
      if (ok) {
        const auto code = q.queryItemValue("code", QUrl::FullyDecoded),
                   v = verifier, r = redirect;
        cancel();
        emit codeReady(code, v, r);
      } else if (error) {
        cancel();
        emit failed("Google-Anmeldung wurde abgebrochen.");
      }
    });
  }
}
DriveFolderPicker::DriveFolderPicker(QObject *parent) : QObject(parent) {
  expiry.setSingleShot(true);
  connect(&expiry, &QTimer::timeout, this, [this] {
    cancel();
    emit failed("Die Ordnerauswahl ist abgelaufen. Bitte erneut öffnen.");
  });
  connect(&server, &QTcpServer::newConnection, this, [this] {
    while (server.hasPendingConnections()) {
      auto socket = server.nextPendingConnection();
      connect(socket, &QTcpSocket::disconnected, socket, &QObject::deleteLater);
      connect(socket, &QIODevice::readyRead, this, [this, socket] {
        const auto data =
            socket->property("request").toByteArray() + socket->readAll();
        if (data.size() > 8192) {
          socket->disconnectFromHost();
          return;
        }
        socket->setProperty("request", data);
        if (!data.contains("\r\n\r\n"))
          return;
        const auto line = data.left(data.indexOf("\r\n")).split(' ');
        const auto url =
            line.size() == 3 ? QUrl::fromEncoded(line.at(1)) : QUrl();
        const QUrlQuery q(url);
        const bool valid = line.size() == 3 && line.at(0) == "GET" &&
                           url.path() == "/drive-folder/callback" &&
                           !state.isEmpty() &&
                           q.allQueryItemValues("state").size() == 1 &&
                           q.queryItemValue("state") == state;
        const bool cancelled = valid && q.queryItemValue("cancel") == "1";
        const auto folder = q.queryItemValue("folder");
        const bool accepted =
            valid && q.allQueryItemValues("account").size() == 1 &&
            q.queryItemValue("account") == expectedAccount &&
            q.allQueryItemValues("folder").size() == 1 &&
            QRegularExpression("^[A-Za-z0-9_-]+$").match(folder).hasMatch();
        const QByteArray text = accepted
                                    ? "Ordnerauswahl uebergeben. Bitte zu "
                                      "STROMSCRIPT zurueckkehren."
                                    : "Ungueltige oder abgebrochene Auswahl. "
                                      "Bitte zu STROMSCRIPT zurueckkehren.";
        socket->write(
            QByteArray("HTTP/1.1 ") +
            ((accepted || cancelled) ? "200 OK" : "400 Bad Request") +
            "\r\nContent-Type: text/plain; charset=utf-8\r\nCache-Control: "
            "no-store\r\nConnection: close\r\nContent-Length: " +
            QByteArray::number(text.size()) + "\r\n\r\n" + text);
        socket->disconnectFromHost();
        if (accepted) {
          cancel();
          emit selected(folder);
        } else if (cancelled) {
          cancel();
          emit failed("Ordnerauswahl abgebrochen.");
        }
      });
    }
  });
}
QUrl DriveFolderPicker::begin(QString accountId, QString browserKey) {
  cancel();
  if (accountId.isEmpty() || browserKey.isEmpty())
    throw DriveFailure(
        "invalid",
        "Für die Ordnerauswahl bitte den eingeschränkten Browser-API-Schlüssel "
        "in der Picker-Konfiguration hinterlegen.");
  if (!server.listen(QHostAddress::LocalHost, 0))
    throw DriveFailure("network", "Der lokale Rückkanal für die Ordnerauswahl "
                                  "konnte nicht geöffnet werden.");
  state = randomToken();
  expectedAccount = accountId;
  QUrl url(driveContract()["pickerPage"].toString());
  url.setFragment(QUrlQuery{
      {"callback", "http://127.0.0.1:" + QString::number(server.serverPort()) +
                       "/drive-folder/callback"},
      {"state", state},
      {"account", accountId},
      {"key",
       browserKey}}.query(QUrl::FullyEncoded));
  expiry.start(300000);
  return url;
}
void DriveFolderPicker::cancel() {
  server.close();
  expiry.stop();
  state.clear();
  expectedAccount.clear();
}
bool driveCredentialStoreAvailable() {
#ifdef Q_OS_WIN
  return true;
#else
  return false;
#endif
}
QString saveDriveCredentials(const QJsonObject &credentials) {
#ifdef Q_OS_WIN
  const auto bytes = json(credentials);
  DATA_BLOB in{DWORD(bytes.size()),
               reinterpret_cast<BYTE *>(const_cast<char *>(bytes.constData()))},
      out{};
  if (!CryptProtectData(&in, L"STROMSCRIPT Drive", nullptr, nullptr, nullptr,
                        CRYPTPROTECT_UI_FORBIDDEN, &out))
    return "Google-Zugangsdaten konnten nicht benutzergebunden verschlüsselt "
           "werden.";
  const QByteArray encrypted(reinterpret_cast<char *>(out.pbData), out.cbData);
  LocalFree(out.pbData);
  QDir().mkpath(QFileInfo(credentialPath()).absolutePath());
  QSaveFile file(credentialPath());
  if (!file.open(QIODevice::WriteOnly) ||
      file.write(encrypted) != encrypted.size() || !file.commit())
    return "Verschlüsselte Google-Zugangsdaten konnten nicht gespeichert "
           "werden.";
  QFile::setPermissions(credentialPath(),
                        QFileDevice::ReadOwner | QFileDevice::WriteOwner);
  return {};
#else
  Q_UNUSED(credentials);
  return "Zugangsdaten werden auf dieser Entwicklungsplattform nur für die "
         "Sitzung gehalten.";
#endif
}
QJsonObject loadDriveCredentials() {
#ifdef Q_OS_WIN
  QFile file(credentialPath());
  if (!file.open(QIODevice::ReadOnly) || file.size() > 1024 * 1024)
    return {};
  auto bytes = file.readAll();
  DATA_BLOB in{DWORD(bytes.size()), reinterpret_cast<BYTE *>(bytes.data())},
      out{};
  if (!CryptUnprotectData(&in, nullptr, nullptr, nullptr, nullptr,
                          CRYPTPROTECT_UI_FORBIDDEN, &out))
    return {};
  const QByteArray plain(reinterpret_cast<char *>(out.pbData), out.cbData);
  LocalFree(out.pbData);
  return QJsonDocument::fromJson(plain).object();
#else
  return {};
#endif
}
void clearDriveCredentials() { QFile::remove(credentialPath()); }
void DriveWorker::run() {
  try {
    GoogleDriveClient client(credentials, transport);
    auto result = task(client);
    emit done(result, client.credentials);
  } catch (const DriveFailure &e) {
    emit failed(QString::fromUtf8(e.what()), e.kind, e.status, e.retryAfter);
  } catch (const std::exception &e) {
    emit failed(QString::fromUtf8(e.what()), "invalid", 0, 0);
  }
}
