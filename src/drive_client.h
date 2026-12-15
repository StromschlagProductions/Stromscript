#pragma once
#include "drive_protocol.h"
#include <QtNetwork>
#include <functional>
#include <stdexcept>
struct DriveFailure : std::runtime_error {
  QString kind;
  int status = 0, retryAfter = 0;
  DriveFailure(QString kind, QString message, int status = 0, int retry = 0)
      : std::runtime_error(message.toUtf8().constData()), kind(kind),
        status(status), retryAfter(retry) {}
};
struct DriveHttpResult {
  int status = 0;
  QByteArray body;
  QMap<QByteArray, QByteArray> headers;
};
using DriveHttp = std::function<DriveHttpResult(QByteArray, QUrl, QByteArray,
                                                QMap<QByteArray, QByteArray>)>;
QString driveProjectFilename(QString name);
class GoogleDriveClient {
  QNetworkAccessManager network;
  DriveHttp injected;
  DriveHttpResult request(QByteArray method, QUrl url, QByteArray body = {},
                          QMap<QByteArray, QByteArray> headers = {},
                          bool authorize = true);
  QJsonArray list(QString query);
  QJsonObject createMetadata(QJsonObject metadata);
  void moveOwned(QString id, QString parent, QString name = {});
  void writeCurrent(QString id, QString parent, QJsonObject revision,
                    QString name, QByteArray body, QByteArray etag = {},
                    QJsonArray guardProperties = {});
  QJsonObject ownFolder(QString role, QString parent, QString name, QString id,
                        QString documentId = {});

public:
  QJsonObject credentials;
  explicit GoogleDriveClient(QJsonObject credentials = {},
                             DriveHttp testTransport = {})
      : injected(std::move(testTransport)), credentials(credentials) {}
  QJsonObject exchange(const QString &code, const QString &verifier,
                       const QString &redirect);
  void refresh();
  QJsonObject account();
  QJsonArray revisions(QString documentId = {});
  QJsonObject file(QString id);
  QJsonObject checkFolder(QString id);
  QJsonObject storage();
  QJsonObject configureStorage(QJsonObject plan);
  QString revisionFolder(QString documentId, QString base);
  QString projectFolder(QString root, QString documentId, QJsonArray ids);
  QJsonObject publishCurrent(QJsonObject revision, QString folderId,
                             QJsonArray ids);
  QString generateId();
  QJsonObject download(const QJsonObject &info);
  QJsonObject existing(QString fileId);
  QJsonObject putNew(QString fileId, QString folderId,
                     const QJsonObject &revision);
};
class DriveAuthorization : public QObject {
  Q_OBJECT
  QTcpServer server;
  QTimer expiry;
  QString state, verifier, redirect;
  void connection();

public:
  explicit DriveAuthorization(QObject *parent = nullptr);
  QUrl begin();
  void cancel();
signals:
  void codeReady(QString code, QString verifier, QString redirect);
  void failed(QString message);
};
class DriveFolderPicker : public QObject {
  Q_OBJECT
  QTcpServer server;
  QTimer expiry;
  QString state, expectedAccount;

public:
  explicit DriveFolderPicker(QObject *parent = nullptr);
  QUrl begin(QString accountId);
  void cancel();
signals:
  void selected(QString folderId);
  void failed(QString message);
};
bool driveCredentialStoreAvailable();
QString saveDriveCredentials(const QJsonObject &credentials);
QJsonObject loadDriveCredentials();
void clearDriveCredentials();
class DriveWorker : public QThread {
  Q_OBJECT
public:
  QJsonObject credentials;
  DriveHttp transport;
  std::function<QJsonObject(GoogleDriveClient &)> task;
  void run() override;
signals:
  void done(QJsonObject result, QJsonObject credentials);
  void failed(QString message, QString kind, int status, int retryAfter);
};
