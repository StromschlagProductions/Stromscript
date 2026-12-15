#pragma once
#include "document.h"
QJsonObject driveContract();
QJsonObject driveRevisionInfo(const QJsonObject &revision);
QJsonObject driveFileInfo(const QJsonObject &file);
QJsonObject decodeDriveRevision(const QByteArray &bytes,
                                const QJsonObject &expected = {});
QJsonArray driveHeads(const QJsonArray &revisions, const QString &documentId);
QString driveDecision(const QString &base, bool dirty, const QJsonArray &heads);
QJsonObject makeDriveRevision(const QString &documentId, const Script &script,
                              QString name, QJsonArray parents = {},
                              bool deleted = false, QJsonObject selection = {});
QJsonObject driveMetadata(const QJsonObject &revision);
QByteArray driveSignature(const Script &script, const QString &name);

QString driveProjectFilename(QString name);
