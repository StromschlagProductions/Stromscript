#pragma once
#include "document.h"
inline QJsonObject studioContract() {
  static const QJsonObject contract = [] {
    QFile f(":/shared/studio.json");
    if (!f.open(QIODevice::ReadOnly))
      qFatal("Gemeinsamer Vertrag fehlt");
    return QJsonDocument::fromJson(f.readAll()).object();
  }();
  return contract;
}
inline QList<Kind> writingKinds() {
  QList<Kind> out;
  for (auto v : studioContract()["uiKinds"].toArray())
    out << Kind(v.toInt());
  return out;
}

inline QList<int> scriptZoomValues() {
  QList<int> values;
  for (auto v : studioContract()["scriptZoom"].toObject()["values"].toArray())
    values << v.toInt();
  return values;
}
inline int nearestScriptZoom(int value) {
  if (value <= 0)
    return 150;
  int best = 150;
  for (auto v : scriptZoomValues())
    if (qAbs(v - value) <= qAbs(best - value))
      best = v;
  return best;
}
inline int adjacentScriptZoom(int value, int direction) {
  const auto values = scriptZoomValues();
  return values[qBound(
      0, int(values.indexOf(nearestScriptZoom(value))) + direction,
      int(values.size()) - 1)];
}
