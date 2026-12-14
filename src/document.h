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
  GeneralDirection,
  Count
};
struct Rule {
  QString label;
  Kind enter, tab;
};
inline const Rule rules[Count] = {{"Szene", Atmosphere, Atmosphere},
                                  {"Handlung", Role, Role},
                                  {"Rolle", Dialogue, Direction},
                                  {"Dialog", Role, Sound},
                                  {"Spielanweisung", Dialogue, Dialogue},
                                  {"Atmo", Role, Sound},
                                  {"SFX", Role, Music},
                                  {"Musik", Role, GeneralDirection},
                                  {"Übergang", Scene, Scene},
                                  {"Notiz", Role, Scene},
                                  {"Regiehinweis", Role, Scene}};
inline Kind cycleKind(Kind kind, Kind previous, bool backwards = false) {
  QList<Kind> order =
      previous == Scene
          ? QList<Kind>{Atmosphere, Sound, Music, GeneralDirection, Role}
      : previous == Dialogue
          ? QList<Kind>{Sound, Atmosphere, Music, GeneralDirection, Scene, Role}
          : QList<Kind>{Scene, Atmosphere, Sound,   Music, GeneralDirection,
                        Role,  Direction,  Dialogue};
  if (previous != Scene && previous != Dialogue && !backwards)
    return rules[kind].tab;
  return order[(order.indexOf(kind) + (backwards ? -1 : 1) + order.size()) %
               order.size()];
}
inline QString uid() {
  return QUuid::createUuid().toString(QUuid::WithoutBraces);
}
inline QString key(QString s) {
  return s.simplified().normalized(QString::NormalizationForm_C).toCaseFolded();
}
struct Run {
  QString text;
  bool bold = false, italic = false, underline = false;
};
struct Paragraph {
  Kind kind = Scene;
  QString id = uid();
  QList<Run> runs;
  QJsonObject extras;
  QString text() const {
    QString t;
    for (auto &r : runs)
      t += r.text;
    return t;
  }
};
struct Script {
  int version = 1;
  QJsonObject extras;
  QList<Paragraph> blocks;
  QHash<QString, QString> roles;
  QHash<QString, QString> speakers;
  QByteArray json() const;
  QString save(const QString &path) const;
  QString parse(const QByteArray &bytes);
  QString load(const QString &path);
};
QString fountain(const Script &script);
Script readFountain(QString source);
