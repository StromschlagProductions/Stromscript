#pragma once
#include "document.h"
struct Imported {
  Script script;
  QString error;
  QStringList warnings;
};
Imported importScript(const QByteArray &bytes, const QString &extension);
Imported importXml(const QByteArray &xml, bool fadein,
                   const QMap<QString, QByteArray> &media = {});
Script readText(QString source, Kind current = Action, QStringList known = {},
                bool fountain = false, bool *structured = nullptr);
Script readHtml(QString html, Kind current, QStringList known);
QString richFountain(const Script &script);
bool fountainCharacter(const QString &line);
bool legacyStromscriptFountain(QString source);
bool looksLikeFountain(QString text);
QStringList sceneSuggestions(QString prefix, QStringList scenes);

QStringList roleSuggestions(QString prefix, QStringList recent,
                            QStringList known);
