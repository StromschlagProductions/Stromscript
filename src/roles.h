#pragma once
#include "contracts.h"

// Sprechzusätze wie (TELEFON), (V.O.) oder (CONT'D) gehören zum Auftritt,
// nicht zur Rollenidentität. Nur bekannte Zusätze werden abgetrennt; andere
// Klammern wie (JUNG) oder (ALT) bleiben Teil des Rollennamens.
inline QString extensionKey(QString s) {
  s = s.normalized(QString::NormalizationForm_C);
  if (s.startsWith('('))
    s.remove(0, 1);
  if (s.endsWith(')'))
    s.chop(1);
  return s.toUpper().remove(QRegularExpression("[\\s.'’`´]"));
}
inline QSet<QString> roleExtensionSet(const QStringList &extra = {}) {
  static const QSet<QString> defaults = [] {
    QSet<QString> out;
    for (auto v : studioContract()["roleExtensions"].toArray())
      if (!extensionKey(v.toString()).isEmpty())
        out.insert(extensionKey(v.toString()));
    return out;
  }();
  if (extra.isEmpty())
    return defaults;
  auto out = defaults;
  for (const auto &e : extra)
    if (!extensionKey(e).isEmpty())
      out.insert(extensionKey(e));
  return out;
}
inline QStringList projectRoleExtensions(const QJsonObject &extras) {
  QStringList out;
  for (auto v : extras.value("project").toObject().value("roleExtensions").toArray())
    if (v.isString())
      out << v.toString();
  return out;
}
struct RoleParts {
  QString base, extension;
};
/** Trennt bekannte Sprechzusätze am Ende eines Rollennamens ab. */
inline RoleParts splitRole(const QString &name, const QSet<QString> &known) {
  static const QRegularExpression caret("\\s*\\^\\s*$"),
      tail("^(.*\\S)\\s*(\\([^()]*\\))\\s*$");
  QString base = name;
  base.remove(caret);
  QString extension = name.mid(base.size());
  for (;;) {
    auto m = tail.match(base);
    if (!m.hasMatch() || !known.contains(extensionKey(m.captured(2))))
      break;
    extension = base.mid(m.captured(1).size()) + extension;
    base = m.captured(1);
  }
  return {base, extension};
}
inline RoleParts splitRole(const QString &name, const QStringList &extra = {}) {
  return splitRole(name, roleExtensionSet(extra));
}
inline QString roleBaseKey(const QString &name, const QStringList &extra = {}) {
  return key(splitRole(name, extra).base);
}
/**
 * Liefert die Rollen-UUID für einen Namen. Bekannte Namen behalten ihre ID.
 * Ein neuer Name mit Sprechzusatz übernimmt die ID seiner Grundrolle; ein
 * neuer Grundname übernimmt die ID bereits vorhandener Zusatzvarianten, wenn
 * diese eindeutig ist. Mehrdeutige Altbestände erhalten keine Zuordnung.
 */
template <typename Roles>
QString assignRole(Roles &roles, const QString &name,
                   const QStringList &extra = {}) {
  const auto k = key(name);
  if (roles.contains(k))
    return roles[k];
  const auto base = roleBaseKey(name, extra);
  QString id = base != k ? roles.value(base) : QString();
  if (id.isEmpty() && !base.isEmpty()) {
    QSet<QString> found;
    for (auto it = roles.begin(); it != roles.end(); ++it)
      if (roleBaseKey(it.key(), extra) == base)
        found.insert(it.value());
    if (found.size() == 1)
      id = *found.begin();
  }
  if (id.isEmpty())
    id = uid();
  roles[k] = id;
  return id;
}
/** Registername je Rollen-UUID: erster Auftritt ohne Sprechzusatz, sonst erster Auftritt. */
inline QMap<QString, QString> roleNames(const Script &s) {
  const auto extra = roleExtensionSet(projectRoleExtensions(s.extras));
  QMap<QString, QString> out;
  QSet<QString> plain;
  for (const auto &b : s.blocks)
    if (b.kind == Role && !key(b.text()).isEmpty()) {
      auto id = s.roles.value(key(b.text()));
      if (id.isEmpty() || plain.contains(id))
        continue;
      const bool bare = splitRole(b.text(), extra).extension.isEmpty();
      if (!out.contains(id) || bare)
        out[id] = b.text();
      if (bare)
        plain.insert(id);
    }
  return out;
}
