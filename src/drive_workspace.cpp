#include "drive_workspace.h"
#include "window.h"
namespace {
QByteArray bytes(const QJsonObject &o) {
  return QJsonDocument(o).toJson(QJsonDocument::Compact);
}
Script script(const QJsonObject &o) {
  Script s;
  const auto error = s.parse(bytes(o));
  if (!error.isEmpty())
    throw DriveFailure("invalid", "Die gespeicherte Projektfassung ist "
                                  "ungültig. Original bleibt erhalten.");
  return s;
}
QString fingerprint(const QJsonObject &r) {
  return QString::fromLatin1(
      QCryptographicHash::hash(driveSignature(script(r["document"].toObject()),
                                              r["name"].toString()),
                               QCryptographicHash::Sha256)
          .toHex());
}
QJsonObject binding(const QJsonObject &r) { return r["binding"].toObject(); }
void setBinding(QJsonObject &r, QJsonObject b) { r["binding"] = b; }
QLabel *label(QString text) {
  auto l = new QLabel(text);
  l->setTextFormat(Qt::PlainText);
  l->setWordWrap(true);
  return l;
}
QDialog *dialog(QWidget *parent, QString title) {
  auto d = new QDialog(parent);
  d->setAttribute(Qt::WA_DeleteOnClose);
  d->setWindowTitle(title);
  d->resize(760, 560);
  auto layout = new QVBoxLayout(d);
  layout->setSpacing(6);
  return d;
}
QPushButton *button(QDialog *d, QString text, std::function<void()> fn) {
  auto b = new QPushButton(text, d);
  d->layout()->addWidget(b);
  QObject::connect(b, &QPushButton::clicked, d, std::move(fn));
  return b;
}
} // namespace
QString DriveController::directory() const {
  return QStandardPaths::writableLocation(
             QStandardPaths::AppLocalDataLocation) +
         "/Drive05";
}
DriveController::DriveController(Window *w, DriveHttp testTransport)
    : QObject(w), window(w), transport(std::move(testTransport)),
      credentials(loadDriveCredentials()), authorization(this),
      folderPicker(this) {
  account = credentials["account"].toObject();
  lastAccount = QSettings().value("drive061LastAccount").toJsonObject();
  if (!account.isEmpty())
    lastAccount = account;
  delayed.setSingleShot(true);
  connect(&delayed, &QTimer::timeout, this, [this] { sync(); });
  poll.setInterval(30000);
  connect(&poll, &QTimer::timeout, this, [this] { sync(); });
  poll.start();
  connect(&authorization, &DriveAuthorization::failed, this, [this](QString s) {
    authRequired = authRequired || connected;
    connected = false;
    report(s);
  });
  connect(&authorization, &DriveAuthorization::codeReady, this,
          [this](QString code, QString verifier, QString redirect) {
            task(
                [=](GoogleDriveClient &api) {
                  api.exchange(code, verifier, redirect);
                  return QJsonObject{{"account", api.account()}};
                },
                [this](QJsonObject result) {
                  account = result["account"].toObject();
                  credentials["account"] = account;
                  authRequired = false;
                  connected = true;
                  rememberAccount();
                  errors.clear();
                  globalError.clear();
                  blocked.clear();
                  retryAt.clear();
                  storageLocation = {};
                  if (driveCredentialStoreAvailable())
                    report(saveDriveCredentials(credentials));
                  for (auto d :
                       window->findChildren<QDialog *>("drive-connect-dialog"))
                    d->close();
                  emit statusChanged(status());
                  task(
                      [](GoogleDriveClient &api) {
                        return QJsonObject{{"storage", api.storage()}};
                      },
                      [this](QJsonObject result) {
                        storageLocation = result["storage"].toObject();
                        if (storageLocation.isEmpty())
                          storageDialog();
                        else
                          sync();
                      });
                });
          });
}
DriveController::~DriveController() {
  authorization.cancel();
  folderPicker.cancel();
  const auto active = workers;
  for (auto w : active)
    w->requestInterruption();
  for (auto w : active) {
    w->wait();
    delete w;
  }
}
QString DriveController::store(QString id) {
  if (!records.contains(id))
    return "Lokales Drive-Dokument fehlt.";
  return window->saveWorkspace();
}
void DriveController::restoreRecords(QJsonObject value) {
  QMap<QString, QJsonObject> checked;
  for (auto it = value.begin(); it != value.end(); ++it) {
    const auto r = it.value().toObject();
    if (QUuid(it.key()).isNull() || r["documentId"] != it.key() ||
        binding(r)["documentId"] != it.key() || r["schema"].toInt() != 1)
      throw DriveFailure(
          "invalid",
          "Lokale Drive-Ablage ist beschädigt. Original bleibt erhalten.");
    script(r["document"].toObject());
    const auto pending = binding(r)["pending"].toObject();
    if (!pending.isEmpty())
      decodeDriveRevision(bytes(pending["revision"].toObject()));
    checked[it.key()] = r;
  }
  records = checked;
}
QJsonObject DriveController::savedRecords() const {
  QJsonObject out;
  for (auto it = records.begin(); it != records.end(); ++it)
    out[it.key()] = it.value();
  return out;
}
void DriveController::committed() {
  schedule();
  emit statusChanged(status());
}
QString DriveController::backup(QString id, QString reason, bool pinned) {
  if (!records.contains(id))
    return "Zu sichernde Fassung fehlt.";
  const auto dir = directory() + "/Sicherungen/" + id;
  QDir().mkpath(dir);
  const auto fileName =
      dir + "/" + (pinned ? "Konflikt-" : "Stand-") +
      QDateTime::currentDateTimeUtc().toString("yyyyMMdd-HHmmsszzz") + "-" +
      uid() + ".stromscript";
  QSaveFile file(fileName);
  const auto data = bytes(records[id]["document"].toObject());
  if (!file.open(QIODevice::WriteOnly) || file.write(data) != data.size() ||
      !file.commit())
    return "Unabhängige lokale Sicherung fehlgeschlagen. Keine Fassung wird "
           "ersetzt.";
  Q_UNUSED(reason);
  auto ordinary =
      QDir(dir).entryList({"Stand-*.stromscript"}, QDir::Files, QDir::Name);
  while (ordinary.size() > 20)
    QFile::remove(dir + "/" + ordinary.takeFirst());
  return {};
}
bool DriveController::dirty(const QString &id) const {
  return records.contains(id) &&
         fingerprint(records[id]) !=
             binding(records[id])["acknowledged"].toString();
}
bool DriveController::tracks(Editor *editor) const {
  return editor && editor->property("drive05Bound").toBool() &&
         records.contains(editor->extras["documentId"].toString());
}
void DriveController::restoreBinding(Editor *editor, QString id) {
  if (!id.isEmpty() &&
      (!records.contains(id) || editor->extras["documentId"] != id))
    throw DriveFailure(
        "invalid",
        "Die gespeicherte Drive-Zuordnung passt nicht zum lokalen Dokument.");
  editor->setProperty("drive05Bound", !id.isEmpty());
}
QString DriveController::onLocalSaved() {
  for (const auto &session : window->sessions) {
    if (!tracks(session.editor))
      continue;
    auto s = session.editor->snapshot();
    auto project = s.extras["project"].toObject();
    project["layout"] =
        layoutForProfile(session.editor->profile, project["layout"].toObject());
    s.extras["project"] = project;
    const auto id = s.extras["documentId"].toString();
    if (!records.contains(id))
      continue;
    auto &r = records[id];
    r["document"] = QJsonDocument::fromJson(s.json()).object();
    const auto c = session.editor->textCursor();
    r["selection"] = QJsonObject{
        {"blockId",
         c.blockFormat().stringProperty(QTextFormat::UserProperty + 2)},
        {"offset", c.positionInBlock()}};
  }
  return {};
}
QString DriveController::name(QString id) const {
  return records.value(id)["name"].toString();
}
bool DriveController::closing(const QString &id) const {
  for (const auto &session : window->sessions)
    if (tracks(session.editor) && session.editor->extras["documentId"] == id &&
        session.editor->property("closing06").toBool())
      return true;
  return false;
}
QString DriveController::status() const {
  const auto id = window->edit->extras["documentId"].toString();
  if (!globalError.isEmpty())
    return globalError;
  if (!tracks(window->edit))
    return {};
  const auto b = binding(records[id]);
  if (!b["conflict"].toArray().isEmpty())
    return "⚠ Konflikt";
  if (b["archived"].toBool())
    return "Auf Drive archiviert – lokale Fassung erhalten";
  if (errors.contains(id))
    return errors[id];
  if (authRequired || (credentials["accessToken"].toString().isEmpty() &&
                       credentials["refreshToken"].toString().isEmpty()))
    return "◷ Lokal gesichert · Drive ausstehend";
  if (!current.isEmpty() && current == id)
    return "↑ Wird auf Drive gespeichert …";
  if (window->edit->property("localPending06").toBool())
    return "○ Noch nicht gespeichert";
  if (!b["pending"].toObject().isEmpty() ||
      window->edit->document()->isModified() || dirty(id))
    return "◷ Lokal gesichert · Drive ausstehend";
  return verified.contains(id)
             ? "✓ Auf Drive gespeichert · " +
                   QDateTime::fromString(b["savedAt"].toString(),
                                         Qt::ISODateWithMs)
                       .toLocalTime()
                       .toString("HH:mm")
             : "◷ Drive-Stand wird geprüft";
}
void DriveController::report(QString message) {
  if (!message.isEmpty()) {
    const auto id = current.isEmpty()
                        ? window->edit->extras["documentId"].toString()
                        : current;
    if (records.contains(id))
      errors[id] = message;
    else
      globalError = message;
  }
  emit statusChanged(status());
}
void DriveController::schedule() {
  if ((credentials["accessToken"].toString().isEmpty() &&
       credentials["refreshToken"].toString().isEmpty()) ||
      !QSettings().value("drive05AutoSync", true).toBool() || authRequired ||
      syncing)
    return;
  for (auto it = records.begin(); it != records.end(); ++it)
    if (!blocked.contains(it.key()) && !closing(it.key()) &&
        !binding(it.value())["archived"].toBool() &&
        binding(it.value())["conflict"].toArray().isEmpty() &&
        dirty(it.key())) {
      delayed.start(8000);
      break;
    }
}
void DriveController::task(
    std::function<QJsonObject(GoogleDriveClient &)> operation,
    std::function<void(QJsonObject)> success,
    std::function<void(QString)> failure) {
  auto worker = new DriveWorker;
  worker->credentials = credentials;
  worker->transport = transport;
  worker->task = std::move(operation);
  workers.insert(worker);
  const auto g = generation;
  connect(worker, &QThread::finished, this, [this, worker] {
    workers.remove(worker);
    worker->deleteLater();
  });
  connect(worker, &DriveWorker::done, this,
          [this, g, success](QJsonObject result, QJsonObject updated) {
            if (g != generation)
              return;
            credentials = updated;
            if (!account.isEmpty())
              credentials["account"] = account;
            if (driveCredentialStoreAvailable()) {
              const auto error = saveDriveCredentials(credentials);
              if (!error.isEmpty())
                report(error);
            }
            try {
              success(result);
            } catch (const std::exception &e) {
              report(QString::fromUtf8(e.what()));
              if (syncing)
                next();
            }
          });
  connect(worker, &DriveWorker::failed, this,
          [this, g, failure](QString message, QString kind, int, int retry) {
            if (g != generation)
              return;
            if (kind == "auth") {
              authRequired = true;
              connected = false;
            }
            if (!current.isEmpty()) {
              errors[current] = message;
              if (kind == "invalid" || kind == "permission")
                blocked.insert(current);
              else
                retryAt[current] = QDateTime::currentMSecsSinceEpoch() +
                                   qMax(30000, retry * 1000);
            }
            report(message);
            if (failure)
              failure(message);
            else if (syncing)
              next();
          });
  worker->start();
}
void DriveController::sync(bool manual) {
  if (records.isEmpty() ||
      (!manual && !QSettings().value("drive05AutoSync", true).toBool()) ||
      syncing || authRequired ||
      (credentials["accessToken"].toString().isEmpty() &&
       credentials["refreshToken"].toString().isEmpty())) {
    emit statusChanged(status());
    return;
  }
  if (manual) {
    blocked.clear();
    retryAt.clear();
  }
  const auto error = window->saveWorkspace();
  if (!error.isEmpty()) {
    report(error);
    return;
  }
  syncing = true;
  task(
      [](GoogleDriveClient &api) {
        return QJsonObject{{"account", api.account()}};
      },
      [this](QJsonObject result) {
        account = result["account"].toObject();
        connected = true;
        rememberAccount();
        credentials["account"] = account;
        queue = records.keys();
        next();
      },
      [this](QString) {
        syncing = false;
        current.clear();
        emit statusChanged(status());
      });
}
void DriveController::next() {
  current.clear();
  while (!queue.isEmpty()) {
    auto id = queue.takeFirst();
    const auto b = binding(records.value(id));
    if (blocked.contains(id) || closing(id) || b["archived"].toBool() ||
        retryAt.value(id) > QDateTime::currentMSecsSinceEpoch())
      continue;
    if (b["accountId"] != account["permissionId"]) {
      errors[id] = "Dieses Dokument gehört zu einem anderen Google-Konto. "
                   "Keine automatische Übertragung.";
      continue;
    }
    current = id;
    process(id);
    return;
  }
  syncing = false;
  emit statusChanged(status());
  schedule();
}
void DriveController::process(QString id) {
  if (!records.contains(id)) {
    next();
    return;
  }
  if (!binding(records[id])["pending"].toObject().isEmpty()) {
    upload(id);
    return;
  }
  const auto b = binding(records[id]);
  const bool changed = dirty(id);
  emit statusChanged(status());
  task(
      [=](GoogleDriveClient &api) {
        const auto tips = driveHeads(api.revisions(id), id);
        const auto decision =
            driveDecision(b["base"].toString(), changed, tips);
        QJsonObject result{{"heads", tips}, {"decision", decision}};
        if (decision == "download")
          result["revision"] = api.download(tips.first().toObject());
        return result;
      },
      [this, id](QJsonObject result) {
        if (closing(id)) {
          next();
          return;
        }
        const auto error = window->saveWorkspace();
        if (!error.isEmpty()) {
          report(error);
          next();
          return;
        }
        auto &r = records[id];
        auto b = binding(r);
        const auto tips = result["heads"].toArray();
        const auto decision = result["decision"].toString();
        if (decision == "missing") {
          errors[id] = "Die Drive-Historie fehlt. Keine automatische "
                       "Neuerstellung; lokale Fassung bleibt erhalten.";
          blocked.insert(id);
          next();
          return;
        }
        if (decision == "conflict" || (decision == "download" && dirty(id))) {
          const auto error = backup(id, "Synchronisationskonflikt", true);
          if (!error.isEmpty()) {
            report(error);
            next();
            return;
          }
          b["conflict"] = tips;
          setBinding(r, b);
          report(store(id));
          next();
          return;
        }
        if (decision == "download") {
          const auto revision = result["revision"].toObject();
          const auto error = backup(id, "Vor Drive-Übernahme", true);
          if (!error.isEmpty()) {
            report(error);
            next();
            return;
          }
          if (!revision["deleted"].toBool())
            apply(id, revision);
          b["base"] = revision["revisionId"];
          b["archived"] = revision["deleted"];
          b["acknowledged"] = QString::fromLatin1(
              QCryptographicHash::hash(
                  driveSignature(script(revision["document"].toObject()),
                                 revision["name"].toString()),
                  QCryptographicHash::Sha256)
                  .toHex());
          b.remove("conflict");
          setBinding(records[id], b);
          errors.remove(id);
          verified.remove(id);
          report(store(id));
          publish(id, revision);
          return;
        }
        if (decision == "create" || decision == "upload") {
          if (!b["conflict"].toArray().isEmpty()) {
            next();
            return;
          }
          QJsonArray parents;
          for (auto h : tips)
            parents.append(h.toObject()["revisionId"]);
          const auto revision = makeDriveRevision(
              id, script(r["document"].toObject()), r["name"].toString(),
              parents, false, r["selection"].toObject());
          b["pending"] = QJsonObject{{"revision", revision}};
          setBinding(r, b);
          const auto error = store(id);
          if (!error.isEmpty()) {
            report(error);
            next();
            return;
          }
          upload(id);
          return;
        }
        errors.remove(id);
        publish(id);
      });
}
void DriveController::upload(QString id) {
  if (closing(id)) {
    next();
    return;
  }
  auto pending = binding(records[id])["pending"].toObject();
  const auto b = binding(records[id]);
  if (pending["fileId"].toString().isEmpty() ||
      pending["folderId"].toString().isEmpty()) {
    task(
        [=](GoogleDriveClient &api) {
          auto prepared = pending;
          if (prepared["fileId"].toString().isEmpty())
            prepared["fileId"] = api.generateId();
          auto binding = b;
          if (binding["folderId"].toString().isEmpty()) {
            if (!binding["base"].toString().isEmpty())
              binding["folderId"] =
                  api.revisionFolder(id, binding["base"].toString());
            else if (binding["folderPlan"].toObject().isEmpty()) {
              const auto location = api.storage();
              if (location.isEmpty())
                throw DriveFailure(
                    "invalid", "Bitte den Google-Drive-Speicherort einrichten. "
                               "Lokale Änderungen bleiben erhalten.");
              binding["folderPlan"] = QJsonObject{
                  {"root", location["id"]},
                  {"ids", QJsonArray{api.generateId(), api.generateId(),
                                     api.generateId()}}};
            }
          }
          return QJsonObject{{"pending", prepared}, {"binding", binding}};
        },
        [this, id](QJsonObject prepared) {
          auto b = prepared["binding"].toObject();
          b["pending"] = prepared["pending"];
          setBinding(records[id], b);
          const auto error = store(id);
          if (!error.isEmpty()) {
            report(error);
            next();
            return;
          }
          const auto plan = b["folderPlan"].toObject();
          task(
              [=](GoogleDriveClient &api) {
                return QJsonObject{
                    {"folderId",
                     b["folderId"].toString().isEmpty()
                         ? api.projectFolder(plan["root"].toString(), id,
                                             plan["ids"].toArray())
                         : b["folderId"]}};
              },
              [this, id](QJsonObject result) {
                auto b = binding(records[id]);
                auto pending = b["pending"].toObject();
                b["folderId"] = result["folderId"];
                pending["folderId"] = result["folderId"];
                b["pending"] = pending;
                setBinding(records[id], b);
                const auto error = store(id);
                if (!error.isEmpty()) {
                  report(error);
                  next();
                  return;
                }
                upload(id);
              });
        });
    return;
  }
  task(
      [=](GoogleDriveClient &api) {
        const auto r = api.putNew(pending["fileId"].toString(),
                                  pending["folderId"].toString(),
                                  pending["revision"].toObject());
        return QJsonObject{{"revision", r},
                           {"heads", driveHeads(api.revisions(id), id)}};
      },
      [this, id](QJsonObject result) {
        auto &r = records[id];
        auto b = binding(r);
        const auto confirmed = result["revision"].toObject();
        b["base"] = confirmed["revisionId"];
        b["acknowledged"] = QString::fromLatin1(
            QCryptographicHash::hash(
                driveSignature(script(confirmed["document"].toObject()),
                               confirmed["name"].toString()),
                QCryptographicHash::Sha256)
                .toHex());
        b["archived"] = confirmed["deleted"];
        b.remove("pending");
        b.remove("conflict");
        const auto tips = result["heads"].toArray();
        if (tips.size() != 1 ||
            tips.first().toObject()["revisionId"] != b["base"])
          b["conflict"] = tips;
        setBinding(r, b);
        verified.remove(id);
        report(store(id));
        if (!b["conflict"].toArray().isEmpty() || confirmed["deleted"].toBool())
          next();
        else
          publish(id, confirmed);
      });
}
void DriveController::publish(QString id, QJsonObject revision) {
  if (closing(id)) {
    next();
    return;
  }
  auto b = binding(records[id]);
  if (b["layout06"].toObject().isEmpty()) {
    task(
        [](GoogleDriveClient &api) {
          return QJsonObject{
              {"ids", QJsonArray{api.generateId(), api.generateId(),
                                 api.generateId()}}};
        },
        [this, id, revision](QJsonObject plan) {
          auto b = binding(records[id]);
          b["layout06"] = plan;
          setBinding(records[id], b);
          const auto error = store(id);
          if (!error.isEmpty()) {
            report(error);
            next();
            return;
          }
          publish(id, revision);
        });
    return;
  }
  task(
      [=](GoogleDriveClient &api) {
        auto r = revision;
        if (r.isEmpty()) {
          const auto tips = driveHeads(api.revisions(id), id);
          if (tips.size() != 1 ||
              tips.first().toObject()["revisionId"] != b["base"])
            throw DriveFailure("invalid",
                               "Konflikt – bitte die Fassungen prüfen.");
          r = api.download(tips.first().toObject());
        }
        if (r["deleted"].toBool())
          return QJsonObject{{"revision", r}};
        auto folder = b["folderId"].toString();
        if (folder.isEmpty())
          folder = api.revisionFolder(id, r["revisionId"].toString());
        return QJsonObject{
            {"revision", r},
            {"layout",
             api.publishCurrent(r, folder,
                                b["layout06"].toObject()["ids"].toArray())}};
      },
      [this, id](QJsonObject result) {
        auto b = binding(records[id]);
        auto plan = b["layout06"].toObject();
        const auto layout = result["layout"].toObject(),
                   revision = result["revision"].toObject();
        for (auto it = layout.begin(); it != layout.end(); ++it)
          plan[it.key()] = it.value();
        b["layout06"] = plan;
        if (layout.contains("folderId"))
          b["folderId"] = layout["folderId"];
        b["savedAt"] =
            QDateTime::currentDateTimeUtc().toString(Qt::ISODateWithMs);
        setBinding(records[id], b);
        records[id]["savedDocument"] = revision["document"];
        records[id]["savedName"] = revision["name"];
        errors.remove(id);
        globalError.clear();
        verified.insert(id);
        window->saveWorkspace();
        for (auto &session : window->sessions)
          if (tracks(session.editor) &&
              session.editor->extras["documentId"] == id)
            session.editor->document()->setModified(dirty(id));
        window->title();
        report(store(id));
        next();
      });
}
QString DriveController::accountStatus() const {
  return authRequired ? "◷ Anmeldung abgelaufen"
         : connected  ? "✓ Drive verbunden"
                      : "○ Nicht verbunden";
}
bool DriveController::needsSave(Editor *editor) const {
  if (!tracks(editor))
    return editor->document()->isModified();
  const auto id = editor->extras["documentId"].toString();
  const auto b = binding(records.value(id));
  return dirty(id) || !b["pending"].toObject().isEmpty() ||
         !b["conflict"].toArray().isEmpty();
}
bool DriveController::saveCurrent(QString name) {
  // Wait for explicit account/storage dialogs without blocking their event
  // processing.
  auto wait = [this](std::function<bool()> done, std::function<bool()> canceled,
                     int timeout) {
    QEventLoop loop;
    QTimer tick, deadline;
    tick.setInterval(40);
    deadline.setSingleShot(true);
    connect(&tick, &QTimer::timeout, &loop, [&] {
      if (done() || canceled())
        loop.quit();
    });
    connect(&deadline, &QTimer::timeout, &loop, &QEventLoop::quit);
    tick.start();
    deadline.start(timeout);
    if (!done() && !canceled())
      loop.exec();
    return done();
  };
  if (!connected || authRequired) {
    if (!authRequired && (!credentials["accessToken"].toString().isEmpty() ||
                          !credentials["refreshToken"].toString().isEmpty())) {
      task(
          [](GoogleDriveClient &api) {
            return QJsonObject{{"account", api.account()},
                               {"storage", api.storage()}};
          },
          [this](QJsonObject r) {
            account = r["account"].toObject();
            storageLocation = r["storage"].toObject();
            connected = true;
            rememberAccount();
            authRequired = false;
            globalError.clear();
            emit statusChanged(status());
          },
          [](QString) {});
      wait([this] { return workers.isEmpty(); }, [] { return false; }, 120000);
    }
    if (!connected || authRequired) {
      connectDialog();
      QPointer<QDialog> d =
          window->findChild<QDialog *>("drive-connect-dialog");
      if (!wait([this] { return connected && !authRequired; },
                [d] { return !d || !d->isVisible(); }, 300000))
        return false;
    }
  }
  if (storageLocation.isEmpty()) {
    // The authentication callback may already be fetching the remembered
    // location.
    wait([this] { return workers.isEmpty(); }, [] { return false; }, 120000);
    if (storageLocation.isEmpty() &&
        !window->findChild<QDialog *>("drive-storage-dialog"))
      storageDialog();
    QPointer<QDialog> d = window->findChild<QDialog *>("drive-storage-dialog");
    if (!wait([this] { return !storageLocation.isEmpty(); },
              [d] { return !d || !d->isVisible(); }, 300000))
      return false;
  }
  if (!tracks(window->edit)) {
    const auto original = window->edit->extras["documentId"].toString();
    if (!QUuid(original).isNull() && !records.contains(original)) {
      auto checked = std::make_shared<QJsonObject>();
      task(
          [=](GoogleDriveClient &api) {
            return QJsonObject{{"exists", !api.revisions(original).isEmpty()}};
          },
          [checked](QJsonObject result) { *checked = result; }, [](QString) {});
      if (!wait([this] { return workers.isEmpty(); }, [] { return false; },
                120000) ||
          checked->isEmpty())
        return false;
      if ((*checked)["exists"].toBool())
        window->edit->extras["documentId"] = uid();
    }
    bindActive(name);
  } else {
    const auto id = window->edit->extras["documentId"].toString();
    records[id]["name"] = name;
    window->saveWorkspace();
  }
  if (!tracks(window->edit))
    return false;
  const auto id = window->edit->extras["documentId"].toString();
  blocked.remove(id);
  retryAt.remove(id);
  errors.remove(id);
  globalError.clear();
  if (syncing)
    wait([this] { return !syncing; }, [] { return false; }, 120000);
  sync(true);
  QProgressDialog progress("Wird auf Drive gespeichert …", "Abbrechen", 0, 0,
                           window);
  progress.setWindowModality(Qt::WindowModal);
  progress.setMinimumDuration(350);
  bool finished = wait([this] { return !syncing && workers.isEmpty(); },
                       [&progress] { return progress.wasCanceled(); }, 120000);
  for (int attempt = 0;
       attempt < 2 && finished && dirty(id) && !errors.contains(id) &&
       binding(records[id])["conflict"].toArray().isEmpty();
       ++attempt) {
    sync(true);
    finished = wait([this] { return !syncing && workers.isEmpty(); },
                    [&progress] { return progress.wasCanceled(); }, 120000);
  }
  if (!finished) {
    generation++;
    for (auto worker : workers)
      worker->requestInterruption();
    queue.clear();
    current.clear();
    syncing = false;
    report("Lokal gesichert · Drive ausstehend");
    return false;
  }
  return verified.contains(id) && !dirty(id) &&
         binding(records[id])["pending"].toObject().isEmpty() &&
         binding(records[id])["conflict"].toArray().isEmpty() &&
         !errors.contains(id);
}
bool DriveController::discardCurrent() {
  if (!tracks(window->edit))
    return true;
  const auto id = window->edit->extras["documentId"].toString();
  const auto error = backup(id, "Vor bewusstem Verwerfen", true);
  if (!error.isEmpty()) {
    report(error);
    return false;
  }
  generation++;
  for (auto worker : workers)
    worker->requestInterruption();
  queue.clear();
  current.clear();
  syncing = false;
  records.remove(id);
  window->edit->setProperty("drive05Bound", false);
  window->saveWorkspace();
  return true;
}
void DriveController::openProject(QString id) {
  task(
      [=](GoogleDriveClient &api) {
        return QJsonObject{{"heads", driveHeads(api.revisions(id), id)}};
      },
      [this](QJsonObject result) {
        const auto tips = result["heads"].toArray();
        if (tips.isEmpty()) {
          report("Drive-Projekt nicht erreichbar. Bitte anmelden und erneut "
                 "öffnen.");
          return;
        }
        open(tips.first().toObject(), tips.size() > 1 ? tips : QJsonArray{});
      });
}

void DriveController::apply(QString id, const QJsonObject &revision) {
  records[id]["document"] = revision["document"];
  records[id]["name"] = revision["name"];
  for (auto &session : window->sessions) {
    auto e = session.editor;
    if (!tracks(e) || e->extras["documentId"] != id)
      continue;
    auto p = e->profile;
    const auto s = script(revision["document"].toObject());
    const auto layout = s.extras["project"].toObject()["layout"].toObject();
    p = profileForProject(layout, p);
    e->restore(s);
    e->applyProfile(p);
    session.view->refreshCover();
    const auto selection = revision["selection"].toObject();
    for (auto b = e->document()->begin(); b.isValid(); b = b.next())
      if (b.blockFormat().stringProperty(QTextFormat::UserProperty + 2) ==
          selection["blockId"].toString()) {
        QTextCursor c(b);
        c.setPosition(b.position() +
                      qBound(0, selection["offset"].toInt(), b.length() - 1));
        e->setTextCursor(c);
        break;
      }
    e->document()->setModified(!session.file.isEmpty());
  }
  window->title();
  window->indexScenes();
}
void DriveController::installMenu(QMenu *menu) {
  menu->addSeparator();
  auto add = [&](QString text, auto fn) {
    auto a = menu->addAction(text);
    connect(a, &QAction::triggered, this, fn);
  };
  auto connection = menu->addAction("Mit Google Drive verbinden …");
  connect(connection, &QAction::triggered, this, [this] { connectDialog(); });
  auto update = [this, connection] {
    connection->setText(connected && !authRequired
                            ? "Google Drive – Konto verwalten …"
                        : authRequired ? "Google Drive erneut verbinden …"
                                       : "Mit Google Drive verbinden …");
  };
  connect(this, &DriveController::statusChanged, connection, update);
  update();
  add("Google Drive – Dokumente und Einstellungen …", [this] { manager(); });
  add("Jetzt synchronisieren", [this] { sync(true); });
  add("Lokale Sicherungen …", [this] { backupsDialog(); });
}
void DriveController::rememberAccount() {
  if (!account.isEmpty() && lastAccount != account) {
    lastAccount = account;
    QSettings().setValue("drive061LastAccount", account);
  }
}
void DriveController::disconnectAccount() {
  rememberAccount();
  generation++;
  authorization.cancel();
  folderPicker.cancel();
  for (auto worker : workers)
    worker->requestInterruption();
  credentials = {};
  connected = false;
  account = {};
  authRequired = false;
  storageLocation = {};
  syncing = false;
  queue.clear();
  current.clear();
  errors.clear();
  globalError.clear();
  verified.clear();
  clearDriveCredentials();
  emit statusChanged(status());
}
void DriveController::connectionSummary(QDialog *d) {
  auto info = label({});
  info->setObjectName("drive-connection-state");
  auto history = label({});
  history->setObjectName("drive-account-history");
  d->layout()->addWidget(info);
  d->layout()->addWidget(history);
  auto update = [this, info, history] {
    const bool active = connected && !authRequired;
    const auto identity = [](QJsonObject a) {
      return a["displayName"].toString() +
             (a["emailAddress"].toString().isEmpty()
                  ? QString()
                  : " · " + a["emailAddress"].toString());
    };
    info->setText(active ? "✓ Mit Google Drive verbunden · " + identity(account)
                  : authRequired ? "Anmeldung abgelaufen"
                                 : "Nicht mit Google Drive verbunden");
    info->setStyleSheet(active ? "color:#166534;font-weight:600"
                               : "color:#20262c;font-weight:600");
    auto previous = account.isEmpty() ? lastAccount : account;
    history->setText(
        !active && !previous.isEmpty()
            ? "Zuletzt verwendetes Konto (keine aktive Verbindung): " +
                  identity(previous)
            : QString());
    history->setVisible(!history->text().isEmpty());
  };
  connect(this, &DriveController::statusChanged, d, update);
  update();
}
void DriveController::connectDialog() {
  auto d = dialog(window, "Google Drive verbinden");
  d->setObjectName("drive-connect-dialog");
  connectionSummary(d);
  d->layout()->addWidget(label(
      "STROMSCRIPT erhält Zugriff auf seine eigenen Google-Drive-Dateien. "
      "Lokales Schreiben funktioniert ohne Google-Konto. Die Anmeldung "
      "bestätigt keine Speicherung des aktuellen Skripts."));
  d->layout()->addWidget(
      label("Die Anmeldung öffnet den Systembrowser. Zugangsdaten werden unter "
            "Windows benutzergebunden verschlüsselt gespeichert."));
  auto info = label({});
  d->layout()->addWidget(info);
  const QPointer<QLabel> guard(info);
  auto authorize = [this, guard] {
    generation++;
    authorization.cancel();
    for (auto worker : workers)
      worker->requestInterruption();
    syncing = false;
    current.clear();
    queue.clear();
    try {
      const auto url = authorization.begin();
      if (!QDesktopServices::openUrl(url)) {
        authorization.cancel();
        if (guard)
          guard->setText("Der Systembrowser konnte nicht geöffnet werden.");
      } else if (guard)
        guard->setText("Bitte die Anmeldung im Systembrowser abschließen.");
    } catch (const std::exception &e) {
      if (guard)
        guard->setText(QString::fromUtf8(e.what()));
    }
  };
  auto sign = button(d, "Im Systembrowser mit Google anmelden", authorize);
  auto change = button(d, "Konto wechseln", [this, authorize] {
    disconnectAccount();
    authorize();
  });
  auto disconnect =
      button(d, "Verbindung trennen", [this] { disconnectAccount(); });
  auto update = [this, sign, change, disconnect] {
    const bool active = connected && !authRequired;
    sign->setVisible(!active);
    change->setVisible(active);
    disconnect->setVisible(active);
  };
  connect(this, &DriveController::statusChanged, d, update);
  update();
  button(d, "Schließen", [d] { d->close(); });
  d->show();
}

void DriveController::bindActive(QString proposed) {
  if (account["permissionId"].toString().isEmpty() || authRequired) {
    connectDialog();
    return;
  }
  const auto error = window->saveWorkspace();
  if (!error.isEmpty()) {
    report(error);
    return;
  }
  auto source = window->edit->snapshot();
  auto id = source.extras["documentId"].toString();
  if (tracks(window->edit)) {
    report("Dieses Dokument besitzt bereits eine Drive-Zuordnung.");
    return;
  }
  if (QUuid(id).isNull() || records.contains(id))
    id = uid();
  QString name = proposed;
  if (name.isEmpty()) {
    name = window->edit->property("projectName06").toString();
    if (name.isEmpty())
      name = "Unbenanntes Hörspiel";
    bool ok = false;
    name = QInputDialog::getText(window, "Nach Google Drive übernehmen",
                                 "Projektname", QLineEdit::Normal, name, &ok)
               .trimmed();
    if (!ok || name.isEmpty())
      return;
  }
  source.extras["documentId"] = id;
  window->edit->extras["documentId"] = id;
  window->edit->setProperty("drive05Bound", true);
  records[id] = QJsonObject{
      {"schema", 1},
      {"documentId", id},
      {"name", name},
      {"document", QJsonDocument::fromJson(source.json()).object()},
      {"binding", QJsonObject{{"documentId", id},
                              {"accountId", account["permissionId"]},
                              {"acknowledged", ""}}}};
  const auto saved = store(id);
  if (!saved.isEmpty()) {
    report(saved);
    return;
  }
  const auto secured = backup(id, "Vor Übernahme nach Drive", true);
  if (!secured.isEmpty()) {
    report(secured);
    return;
  }
  window->title();
  sync(true);
}
void DriveController::open(QJsonObject info, QJsonArray conflicts) {
  if (window->property("saving06").toBool())
    return;
  const auto id = info["documentId"].toString();
  for (int n = 0; n < window->sessions.size(); ++n)
    if (tracks(window->sessions[n].editor) &&
        window->sessions[n].editor->extras["documentId"] == id) {
      window->switchDocument(n);
      if (!conflicts.isEmpty()) {
        auto b = binding(records[id]);
        b["conflict"] = conflicts;
        setBinding(records[id], b);
        store(id);
        conflict(id);
      } else
        sync();
      return;
    }
  task(
      [=](GoogleDriveClient &api) {
        return QJsonObject{{"revision", api.download(info)}};
      },
      [this, id, info, conflicts](QJsonObject result) {
        if (window->property("saving06").toBool())
          return;
        const auto revision = result["revision"].toObject();
        if (revision["deleted"].toBool()) {
          copy(revision);
          return;
        }
        if (records.contains(id) && dirty(id)) {
          report("Eine abweichende lokale Drive-Fassung ist vorhanden. Bitte "
                 "die Konfliktfassungen prüfen.");
          auto b = binding(records[id]);
          b["conflict"] = QJsonArray{info};
          setBinding(records[id], b);
          store(id);
          conflict(id);
          return;
        }
        QJsonObject r{
            {"schema", 1},
            {"documentId", id},
            {"name", revision["name"]},
            {"document", revision["document"]},
            {"binding", QJsonObject{{"documentId", id},
                                    {"accountId", account["permissionId"]},
                                    {"base", revision["revisionId"]}}}};
        auto b = binding(r);
        b["acknowledged"] = fingerprint(r);
        if (!conflicts.isEmpty())
          b["conflict"] = conflicts;
        setBinding(r, b);
        records[id] = r;
        const auto error = store(id);
        if (!error.isEmpty()) {
          report(error);
          return;
        }
        window->newDocument(script(revision["document"].toObject()));
        window->edit->setProperty("drive05Bound", true);
        apply(id, revision);
        window->rememberRecent();
        store(id);
        if (conflicts.isEmpty())
          sync(true);
        if (!conflicts.isEmpty())
          conflict(id);
      });
}
void DriveController::copy(const QJsonObject &revision) {
  if (window->property("saving06").toBool())
    return;
  auto source = script(revision["document"].toObject());
  source.extras["documentId"] = uid();
  window->newDocument(source);
  window->edit->document()->setModified(true);
  report(window->saveWorkspace());
}
void DriveController::resolve(QString id, QJsonObject chosen) {
  if (syncing) {
    report("Bitte den laufenden Datenaustausch abwarten.");
    return;
  }
  const auto error = window->saveWorkspace();
  if (!error.isEmpty()) {
    report(error);
    return;
  }
  task(
      [=](GoogleDriveClient &api) {
        QJsonObject r{{"heads", driveHeads(api.revisions(id), id)}};
        if (!chosen.isEmpty())
          r["revision"] = api.download(chosen);
        return r;
      },
      [this, id, chosen](QJsonObject result) {
        const auto error = window->saveWorkspace();
        if (!error.isEmpty()) {
          report(error);
          return;
        }
        auto selected = result["revision"].toObject();
        const auto name = selected.isEmpty() ? records[id]["name"].toString()
                                             : selected["name"].toString();
        QMessageBox confirm(
            QMessageBox::Question, "Konflikt bewusst auflösen",
            "„" + name +
                "“ als gemeinsamen Stand übernehmen? Alle bisherigen Fassungen "
                "bleiben als Revisionen und lokale Sicherungen erhalten.",
            QMessageBox::Yes | QMessageBox::Cancel, window);
        confirm.setTextFormat(Qt::PlainText);
        if (confirm.exec() != QMessageBox::Yes)
          return;
        const auto secured = backup(id, "Vor Konfliktauflösung", true);
        if (!secured.isEmpty()) {
          report(secured);
          return;
        }
        QJsonArray parents;
        for (auto h : result["heads"].toArray())
          parents.append(h.toObject()["revisionId"]);
        if (selected.isEmpty())
          selected = makeDriveRevision(
              id, script(records[id]["document"].toObject()), name, parents);
        else
          apply(id, selected);
        auto &r = records[id];
        auto b = binding(r);
        b["archived"] = false;
        b["pending"] = QJsonObject{
            {"revision",
             makeDriveRevision(id, script(selected["document"].toObject()),
                               name, parents)}};
        setBinding(r, b);
        const auto saved = store(id);
        if (!saved.isEmpty()) {
          report(saved);
          return;
        }
        syncing = true;
        current = id;
        queue.clear();
        upload(id);
      });
}
void DriveController::conflict(QString id) {
  auto d =
      dialog(window, "Synchronisationskonflikt – Fassungen bleiben erhalten");
  d->layout()->addWidget(
      label(records[id]["name"].toString() +
            ". Keine Fassung wurde automatisch überschrieben."));
  button(d, "Lokale Fassung als gemeinsamer Stand", [this, id, d] {
    d->close();
    resolve(id);
  });
  button(d, "Lokale Fassung als separates Dokument öffnen", [this, id, d] {
    QJsonObject revision{{"document", records[id]["document"]}};
    copy(revision);
    d->close();
  });
  for (auto value : binding(records[id])["conflict"].toArray()) {
    const auto info = value.toObject();
    d->layout()->addWidget(label(info["name"].toString() + " · " +
                                 info["createdAt"].toString() + " · " +
                                 info["revisionId"].toString()));
    button(d, "Diese Drive-Fassung als lokale Kopie ansehen", [this, info, d] {
      d->close();
      task([=](GoogleDriveClient &api) { return api.download(info); },
           [this](QJsonObject r) { copy(r); });
    });
    button(d, "Diese Fassung als gemeinsamer Stand", [this, id, info, d] {
      d->close();
      resolve(id, info);
    });
  }
  button(d, "Schließen", [d] { d->close(); });
  d->show();
}
void DriveController::archive(QString id) {
  if (syncing) {
    report("Bitte die laufende Synchronisation abwarten.");
    return;
  }
  QMessageBox confirm(QMessageBox::Question, "Auf Drive archivieren",
                      "„" + records[id]["name"].toString() +
                          "“ auf Drive archivieren? Die lokale Fassung und "
                          "alle bisherigen Drive-Revisionen bleiben erhalten.",
                      QMessageBox::Yes | QMessageBox::Cancel, window);
  confirm.setTextFormat(Qt::PlainText);
  if (confirm.exec() != QMessageBox::Yes)
    return;
  const auto error = window->saveWorkspace();
  if (!error.isEmpty()) {
    report(error);
    return;
  }
  const auto base = binding(records[id])["base"];
  task(
      [=](GoogleDriveClient &api) {
        return QJsonObject{{"heads", driveHeads(api.revisions(id), id)}};
      },
      [this, id, base](QJsonObject result) {
        const auto tips = result["heads"].toArray();
        auto &r = records[id];
        auto b = binding(r);
        if (tips.size() != 1 || tips.first().toObject()["revisionId"] != base) {
          b["conflict"] = tips;
          setBinding(r, b);
          store(id);
          conflict(id);
          return;
        }
        const auto secured = backup(id, "Vor Archivierung", true);
        if (!secured.isEmpty()) {
          report(secured);
          return;
        }
        b["pending"] = QJsonObject{
            {"revision",
             makeDriveRevision(id, script(r["document"].toObject()),
                               r["name"].toString(), QJsonArray{base}, true)}};
        setBinding(r, b);
        const auto error = store(id);
        if (!error.isEmpty()) {
          report(error);
          return;
        }
        syncing = true;
        current = id;
        queue.clear();
        upload(id);
      });
}
void DriveController::backupsDialog() {
  auto d = dialog(window, "Lokale Sicherungen");
  auto list = new QListWidget;
  d->layout()->addWidget(list);
  QDir root(directory() + "/Sicherungen");
  for (const auto &id : root.entryList(QDir::Dirs | QDir::NoDotAndDotDot)) {
    QDir dir(root.filePath(id));
    for (const auto &file :
         dir.entryList({"*.stromscript"}, QDir::Files, QDir::Name)) {
      auto item = new QListWidgetItem(
          (records.contains(id) ? name(id) : id) + " · " + file, list);
      item->setData(Qt::UserRole, dir.filePath(file));
    }
  }
  button(d, "Gewählte Sicherung als lokale Kopie öffnen", [this, list, d] {
    auto item = list->currentItem();
    if (!item)
      return;
    Script s;
    const auto error = s.load(item->data(Qt::UserRole).toString());
    if (!error.isEmpty()) {
      report(
          "Sicherung konnte nicht geöffnet werden. Original bleibt erhalten.");
      return;
    }
    s.extras["documentId"] = uid();
    window->newDocument(s);
    window->edit->document()->setModified(true);
    d->close();
  });
  button(d, "Schließen", [d] { d->close(); });
  d->show();
}
void DriveController::storageDialog() {
  if (account.isEmpty()) {
    connectDialog();
    return;
  }
  if (auto existing = window->findChild<QDialog *>("drive-storage-dialog")) {
    existing->raise();
    existing->activateWindow();
    return;
  }
  auto d = dialog(window, "Google-Drive-Speicherort");
  d->setObjectName("drive-storage-dialog");
  QPointer<QDialog> guard(d);
  d->resize(780, 600);
  auto current =
      label("Eine Änderung gilt für neue Projekte. Bestehende Projekte und "
            "ihre Versionen bleiben am bisherigen Ort.");
  d->layout()->addWidget(current);
  task(
      [](GoogleDriveClient &api) {
        return QJsonObject{{"storage", api.storage()}};
      },
      [this, guard, current](QJsonObject result) {
        if (!guard)
          return;
        storageLocation = result["storage"].toObject();
        current->setText(
            (storageLocation.isEmpty()
                 ? "Noch kein Speicherort eingerichtet. "
                 : "Aktuell: " + storageLocation["name"].toString() + ". ") +
            "Eine Änderung gilt für neue Projekte. Bestehende Projekte und "
            "ihre Versionen bleiben am bisherigen Ort.");
      });
  auto mode = new QComboBox(d);
  mode->setObjectName("drive-storage-mode");
  mode->setMinimumContentsLength(12);
  mode->setSizeAdjustPolicy(QComboBox::AdjustToMinimumContentsLengthWithIcon);
  mode->setSizePolicy(QSizePolicy::Ignored, QSizePolicy::Fixed);
  mode->addItem("STROMSCRIPT-Ordner automatisch erstellen / wiederverwenden",
                "auto");
  mode->addItem("Vorhandenen Google-Drive-Ordner auswählen", "existing");
  mode->addItem("STROMSCRIPT-Unterordner im ausgewählten Ordner", "child");
  d->layout()->addWidget(mode);
  auto chosen = label("Noch kein Ordner ausgewählt.");
  d->layout()->addWidget(chosen);
  auto parent = std::make_shared<QString>();
  const auto pendingKey =
      "drive05StoragePlan/" + account["permissionId"].toString();
  const auto remembered =
      QJsonDocument::fromJson(QSettings().value(pendingKey).toByteArray())
          .object();
  if (!remembered.isEmpty()) {
    mode->setCurrentIndex(
        qMax(0, mode->findData(remembered["mode"].toString())));
    *parent = remembered["parent"].toString();
    chosen->setText("Eine unterbrochene Einrichtung kann mit Speichern "
                    "fortgesetzt werden.");
  }
  auto info = label({});
  d->layout()->addWidget(info);
  auto choose = button(d, "Ordner mit Google Picker auswählen", [=] {
    try {
      const auto url = folderPicker.begin(account["permissionId"].toString());
      if (!QDesktopServices::openUrl(url)) {
        folderPicker.cancel();
        info->setText("Der Systembrowser konnte nicht geöffnet werden.");
      } else
        info->setText("Bitte im Systembrowser denselben Google-Account "
                      "verwenden und einen Ordner auswählen.");
    } catch (const std::exception &e) {
      info->setText(QString::fromUtf8(e.what()));
    }
  });
  choose->setVisible(mode->currentData() != "auto");
  connect(mode, &QComboBox::currentIndexChanged, d, [=] {
    parent->clear();
    chosen->setText("Noch kein Ordner ausgewählt.");
    choose->setVisible(mode->currentData() != "auto");
    folderPicker.cancel();
  });
  connect(&folderPicker, &DriveFolderPicker::failed, d,
          [=](QString message) { info->setText(message); });
  connect(&folderPicker, &DriveFolderPicker::selected, d, [=](QString id) {
    task([=](GoogleDriveClient &api) { return api.checkFolder(id); },
         [=](QJsonObject f) {
           if (!guard)
             return;
           *parent = f["id"].toString();
           chosen->setText("Ausgewählt: " + f["name"].toString());
           info->clear();
         },
         [=](QString message) {
           if (guard)
             info->setText(message);
         });
  });
  auto save = button(d, "Speicherort speichern", [] {});
  save->setObjectName("drive-storage-save");
  connect(save, &QPushButton::clicked, d, [=] {
    if (mode->currentData() != "auto" && parent->isEmpty()) {
      info->setText("Bitte zuerst einen Ordner mit Google Picker auswählen.");
      return;
    }
    mode->setEnabled(false);
    save->setEnabled(false);
    choose->setEnabled(false);
    folderPicker.cancel();
    const auto selectedMode = mode->currentData().toString(),
               selectedParent = *parent;
    auto plan =
        QJsonDocument::fromJson(QSettings().value(pendingKey).toByteArray())
            .object();
    auto failure = [=](QString message) {
      if (!guard)
        return;
      info->setText(message);
      mode->setEnabled(true);
      save->setEnabled(true);
      choose->setEnabled(true);
    };
    auto commit = [=](QJsonObject plan) {
      QSettings settings;
      settings.setValue(pendingKey, bytes(plan));
      settings.sync();
      if (settings.status() != QSettings::NoError) {
        failure("Die Einrichtung konnte nicht lokal gesichert werden. Keine "
                "Drive-Änderung.");
        return;
      }
      task([=](GoogleDriveClient &api) { return api.configureStorage(plan); },
           [=](QJsonObject result) {
             storageLocation = result;
             QSettings().setValue("drive05Storage/" +
                                      account["permissionId"].toString(),
                                  bytes(result));
             QSettings().remove(pendingKey);
             if (guard)
               guard->close();
             sync(true);
           },
           failure);
    };
    if (!plan.isEmpty() && plan["mode"] == selectedMode &&
        plan["parent"] == selectedParent)
      commit(plan);
    else
      task(
          [=](GoogleDriveClient &api) {
            return QJsonObject{
                {"mode", selectedMode},
                {"parent", selectedParent},
                {"ids", QJsonArray{api.generateId(), api.generateId()}}};
          },
          commit, failure);
  });
  button(d, "Abbrechen", [d] { d->close(); });
  connect(d, &QDialog::finished, this, [this] { folderPicker.cancel(); });
  d->show();
}

void DriveController::manager() {
  auto d = dialog(window, "Google Drive – Dokumente und Einstellungen");
  QPointer<QDialog> guard(d);
  d->resize(1000, 780);
  connectionSummary(d);
  auto statusLabel = label(status());
  d->layout()->addWidget(statusLabel);
  connect(this, &DriveController::statusChanged, d,
          [statusLabel](QString s) { statusLabel->setText(s); });
  button(d, "Google-Konto verwalten …", [this] { connectDialog(); });
  button(d, "Speicherort einrichten / ändern …", [this] { storageDialog(); });
  button(d, "Jetzt synchronisieren", [this] { sync(true); });
  button(d, "Aktuelles lokales Dokument nach Drive übernehmen",
         [this] { bindActive(); });
  button(d, "Neues Drive-Dokument", [this] {
    window->newDocument();
    bindActive();
  });
  const auto active = window->edit->extras["documentId"].toString();
  if (tracks(window->edit)) {
    button(d, "Aktuelles Drive-Dokument umbenennen", [this, active] {
      bool ok = false;
      auto n = QInputDialog::getText(window, "Drive-Dokument umbenennen",
                                     "Neuer Name", QLineEdit::Normal,
                                     name(active), &ok)
                   .trimmed();
      if (ok && !n.isEmpty()) {
        records[active]["name"] = n;
        report(store(active));
        window->title();
        sync(true);
      }
    });
    button(d, "Aktuelles Drive-Dokument archivieren",
           [this, active] { archive(active); });
    if (!binding(records[active])["conflict"].toArray().isEmpty())
      button(d, "Konfliktfassungen prüfen",
             [this, active] { conflict(active); });
  }
  auto automatic =
      new QCheckBox("Automatisch nach lokalem Speichern synchronisieren");
  automatic->setChecked(QSettings().value("drive05AutoSync", true).toBool());
  d->layout()->addWidget(automatic);
  connect(automatic, &QCheckBox::toggled, this, [this](bool on) {
    QSettings().setValue("drive05AutoSync", on);
    if (on)
      schedule();
    else
      delayed.stop();
  });
  button(d, "Verbindung auf diesem Gerät trennen", [this, d] {
    disconnectAccount();
    d->close();
    emit statusChanged(status());
  });
  d->layout()->addWidget(
      label("Lokale Projekte und Warteschlangen bleiben beim Abmelden "
            "erhalten. Den vollständigen Berechtigungswiderruf führst du bei "
            "Bedarf in deinem Google-Konto aus."));
  auto table = new QTableWidget(0, 3);
  table->setHorizontalHeaderLabels({"Dokument", "Stand", "Dokument-ID"});
  table->horizontalHeader()->setSectionResizeMode(QHeaderView::Stretch);
  table->setSelectionBehavior(QAbstractItemView::SelectRows);
  table->setEditTriggers(QAbstractItemView::NoEditTriggers);
  d->layout()->addWidget(table);
  auto history = new QComboBox;
  d->layout()->addWidget(history);
  connect(table, &QTableWidget::itemSelectionChanged, d, [table, history] {
    history->clear();
    const int row = table->currentRow();
    if (row < 0)
      return;
    const auto versions =
        table->item(row, 0)->data(Qt::UserRole + 1).toJsonArray();
    for (auto v : versions) {
      const auto r = v.toObject();
      history->addItem(
          r["createdAt"].toString() + " · " + r["revisionId"].toString(), r);
    }
  });
  button(d, "Gewähltes gemeinsames Dokument öffnen", [this, table, d] {
    const auto item = table->item(table->currentRow(), 0);
    if (!item)
      return;
    const auto tips = item->data(Qt::UserRole).toJsonArray();
    if (tips.isEmpty())
      return;
    d->close();
    open(tips.first().toObject(), tips.size() > 1 ? tips : QJsonArray{});
  });
  button(d, "Gewählte ältere Fassung als lokale Kopie öffnen",
         [this, history, d] {
           if (history->currentIndex() < 0)
             return;
           const auto info = history->currentData().toJsonObject();
           d->close();
           task([=](GoogleDriveClient &api) { return api.download(info); },
                [this](QJsonObject r) { copy(r); });
         });
  button(d, "Schließen", [d] { d->close(); });
  d->show();
  if (authRequired || (credentials["accessToken"].toString().isEmpty() &&
                       credentials["refreshToken"].toString().isEmpty()))
    return;
  if (syncing) {
    statusLabel->setText("Synchronisation läuft. Die Dokumentliste nach "
                         "Abschluss erneut öffnen.");
    return;
  }
  task(
      [](GoogleDriveClient &api) {
        return QJsonObject{{"account", api.account()},
                           {"revisions", api.revisions()}};
      },
      [this, guard, table](QJsonObject result) {
        if (!guard)
          return;
        account = result["account"].toObject();
        connected = true;
        rememberAccount();
        credentials["account"] = account;
        const auto all = result["revisions"].toArray();
        QSet<QString> ids;
        for (auto r : all)
          ids.insert(r.toObject()["documentId"].toString());
        for (const auto &id : ids) {
          const auto tips = driveHeads(all, id);
          if (tips.isEmpty())
            continue;
          const auto info = tips.first().toObject();
          const int row = table->rowCount();
          table->insertRow(row);
          auto title = new QTableWidgetItem(info["name"].toString());
          title->setData(Qt::UserRole, tips);
          QJsonArray versions;
          for (auto r : all)
            if (r.toObject()["documentId"] == id)
              versions.append(r);
          title->setData(Qt::UserRole + 1, versions);
          table->setItem(row, 0, title);
          table->setItem(row, 1,
                         new QTableWidgetItem(tips.size() > 1 ? "Konflikt"
                                              : info["deleted"].toBool()
                                                  ? "Archiviert"
                                                  : "Gemeinsames Dokument"));
          table->setItem(row, 2, new QTableWidgetItem(id));
        }
      });
}
