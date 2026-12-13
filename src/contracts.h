#pragma once
#include "document.h"
inline QJsonObject studioContract() {
  QFile f(":/shared/studio.json");
  if (!f.open(QIODevice::ReadOnly))
    qFatal("Gemeinsamer Vertrag fehlt");
  return QJsonDocument::fromJson(f.readAll()).object();
}
inline QList<Kind> writingKinds() {
  QList<Kind> out;
  for (auto v : studioContract()["uiKinds"].toArray())
    out << Kind(v.toInt());
  return out;
}
