#pragma once
#include <QtCore>

enum Kind {
  Scene,
  Action,
  Role,
  Dialogue,
  Direction,
  Atmosphere,
  Sound,
  Music,
  Transition,
  Note,
  Count
};
struct Rule {
  QString label;
  Kind enter, tab;
};
inline const Rule rules[Count] = {{"Szenenüberschrift", Action, Action},
                                  {"Handlung", Role, Role},
                                  {"Rollenname", Dialogue, Dialogue},
                                  {"Dialog", Role, Direction},
                                  {"Sprecher-Regie", Dialogue, Atmosphere},
                                  {"Atmosphäre", Action, Sound},
                                  {"Geräusch", Action, Music},
                                  {"Musik", Action, Scene},
                                  {"Übergang", Scene, Note},
                                  {"Notiz", Action, Scene}};
inline QString uid() {
  return QUuid::createUuid().toString(QUuid::WithoutBraces);
}
inline QString key(QString s) {
  return s.simplified().normalized(QString::NormalizationForm_C).toCaseFolded();
}
struct Run {
  QString text;
  bool bold = false, italic = false;
};
struct Paragraph {
  Kind kind = Scene;
  QString id = uid();
  QList<Run> runs;
  QString text() const {
    QString t;
    for (auto &r : runs)
      t += r.text;
    return t;
  }
};
struct Script {
  QList<Paragraph> blocks;
  QHash<QString, QString> roles;
  QHash<QString, QString> speakers;
  QByteArray json() const;
  QString save(const QString &path) const;
  QString parse(const QByteArray &bytes);
  QString load(const QString &path);
};
