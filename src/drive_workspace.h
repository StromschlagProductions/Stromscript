#pragma once
#include "drive_client.h"
#include <QtWidgets>
class Window;
class Editor;
class DriveController : public QObject {
  Q_OBJECT
  Window *window;
  DriveHttp transport;
  QString globalError;
  QMap<QString, QJsonObject> records;
  QJsonObject credentials, account, lastAccount;
  void disconnectAccount();
  void connectionSummary(QDialog *dialog);
  void rememberAccount();
  QSet<DriveWorker *> workers;
  QMap<QString, QString> errors;
  QMap<QString, qint64> retryAt;
  QSet<QString> blocked, verified;
  QTimer delayed, poll;
  DriveAuthorization authorization;
  DriveFolderPicker folderPicker;
  void storageDialog();
  QJsonObject storageLocation;
  QString current;
  QStringList queue;
  bool syncing = false, authRequired = false;
  quint64 generation = 0;
  QString directory() const;
  QString store(QString id);
  QString backup(QString id, QString reason, bool pinned = false);
  bool dirty(const QString &id) const;
  bool closing(const QString &id) const;
  void schedule();
  void next();
  void process(QString id);
  void upload(QString id);
  void publish(QString id, QJsonObject revision = {});
  bool connected = false;
  void apply(QString id, const QJsonObject &revision);
  void task(std::function<QJsonObject(GoogleDriveClient &)> operation,
            std::function<void(QJsonObject)> success,
            std::function<void(QString)> failure = {});
  void report(QString message);
  void bindActive(QString proposed = {});
  void open(QJsonObject info, QJsonArray conflicts = {});
  void conflict(QString id);
  void resolve(QString id, QJsonObject chosen = {});
  void copy(const QJsonObject &revision);
  void archive(QString id);

public:
  explicit DriveController(Window *window, DriveHttp testTransport = {});
  ~DriveController() override;
  QString onLocalSaved();
  void committed();
  void restoreRecords(QJsonObject value);
  QJsonObject savedRecords() const;
  QString status() const;
  QString accountStatus() const;
  bool needsSave(Editor *editor) const;
  bool saveCurrent(QString name);
  bool discardCurrent();
  void openProject(QString id);
  QString name(QString documentId) const;
  bool tracks(Editor *editor) const;
  void restoreBinding(Editor *editor, QString id);
  void sync(bool manual = false);
  void installMenu(QMenu *menu);
  void connectDialog();
  void manager();
  void backupsDialog();
signals:
  void statusChanged(QString status);
};
