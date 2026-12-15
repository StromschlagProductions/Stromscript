#include "import.h"
#include "roles.h"
#include "../third_party/miniz/miniz_tinfl.h"
#include <QtEndian>
#include <QtWidgets>
#include <QtXml>
namespace {
using E = QDomElement;
QString text(const QList<Run> &runs) {
  QString s;
  for (const auto &r : runs)
    s += r.text;
  return s;
}
int named(QString n) {
  n = key(n);
  n.replace(QRegularExpression("[._-]"), " ");
  const QList<QStringList> names = {
      {"scene heading", "scene", "szene", "szenenüberschrift"},
      {"action", "handlung"},
      {"character", "role", "rolle", "sprecher"},
      {"dialogue", "dialog", "dialogue text"},
      {"parenthetical", "direction", "spielanweisung", "sprecher regie"},
      {"atmo", "atmosphere", "atmosphäre", "ambience"},
      {"sfx", "sound", "sound effect", "geräusch"},
      {"music", "musik", "score"},
      {"transition", "übergang"},
      {"note", "notiz"},
      {"regie", "regiehinweis", "general direction"}};
  for (int i = 0; i < names.size(); ++i)
    if (names[i].contains(n))
      return i;
  return -1;
}
int explicitKind(QString t) {
  if (t.contains(QRegularExpression(
          "^(?:\\d+[.)]?\\s+)?(?:INT\\.?\\s*/\\s*EXT\\.?|INT\\.?|EXT\\.?|I/"
          "E\\.?)\\s|^SZENE\\s+\\d",
          QRegularExpression::CaseInsensitiveOption)))
    return Scene;
  for (const auto &[prefix, k] :
       QList<QPair<QString, Kind>>{{"ATMO", Atmosphere},
                                   {"SFX", Sound},
                                   {"GERÄUSCH", Sound},
                                   {"MUSIK", Music},
                                   {"MUSIC", Music},
                                   {"SCORE", Music},
                                   {"REGIE", GeneralDirection},
                                   {"REGIEHINWEIS", GeneralDirection}})
    if (t.contains(QRegularExpression(
            "^" + prefix + "\\s*:", QRegularExpression::CaseInsensitiveOption)))
      return k;
  if (t.startsWith('(') && t.endsWith(')'))
    return Direction;
  return -1;
}
QList<Run> inlineRuns(QString s, bool markup) {
  QList<Run> out;
  bool b = false, i = false, u = false;
  auto add = [&](QChar c) {
    if (!out.isEmpty() && out.last().bold == b && out.last().italic == i &&
        out.last().underline == u)
      out.last().text += c;
    else
      out.append({QString(c), b, i, u});
  };
  for (int p = 0; p < s.size();) {
    if (s[p] == '\\' && p + 1 < s.size() &&
        QString("\\*_").contains(s[p + 1])) {
      add(s[p + 1]);
      p += 2;
      continue;
    }
    QString tok = s.mid(p, 3) == "***"  ? "***"
                  : s.mid(p, 2) == "**" ? "**"
                  : s[p] == '*'         ? "*"
                  : s[p] == '_'         ? "_"
                                        : "";
    bool active = tok == "***" ? b && i : tok == "**" ? b : tok == "*" ? i : u;
    if (markup && !tok.isEmpty() &&
        (active || s.indexOf(tok, p + tok.size()) >= 0)) {
      if (tok.contains('*')) {
        if (tok.size() >= 2)
          b = !b;
        if (tok.size() != 2)
          i = !i;
      } else
        u = !u;
      p += tok.size();
    } else
      add(s[p++]);
  }
  return out;
}
QString attr(E e, QString name) {
  auto a = e.attributes();
  for (int i = 0; i < a.size(); ++i)
    if (a.item(i).nodeName().compare(name, Qt::CaseInsensitive) == 0)
      return a.item(i).nodeValue();
  return {};
}
E child(E e, QString n) {
  for (auto c = e.firstChildElement(); !c.isNull(); c = c.nextSiblingElement())
    if (c.tagName().compare(n, Qt::CaseInsensitive) == 0)
      return c;
  return {};
}
bool flag(E e, QString n, bool old = false) {
  auto v = attr(e, n);
  if (!v.isNull())
    return !QStringList{"0", "false", "no"}.contains(v.toLower());
  return attr(e, "style").contains(n, Qt::CaseInsensitive) || old;
}
QList<Run> xmlRuns(E e, Run state = {}) {
  state.bold = flag(
      e, "bold",
      state.bold || QStringList{"b", "strong"}.contains(e.tagName().toLower()));
  state.italic = flag(
      e, "italic",
      state.italic || QStringList{"i", "em"}.contains(e.tagName().toLower()));
  state.underline = flag(
      e, "underline",
      state.underline || e.tagName().compare("u", Qt::CaseInsensitive) == 0);
  QList<Run> out;
  for (auto n = e.firstChild(); !n.isNull(); n = n.nextSibling()) {
    if (n.isText() || n.isCDATASection()) {
      auto r = state;
      r.text = n.nodeValue();
      r.text.replace("\r\n", "\n");
      r.text.replace(QRegularExpression("[\r\n]"),
                     QString(QChar::LineSeparator));
      if (!r.text.isEmpty())
        out << r;
    } else if (n.isElement()) {
      auto c = n.toElement();
      if (c.tagName().compare("br", Qt::CaseInsensitive) == 0 ||
          c.tagName().compare("linebreak", Qt::CaseInsensitive) == 0) {
        auto r = state;
        r.text = QChar::LineSeparator;
        out << r;
      } else
        out.append(xmlRuns(c, state));
    }
  }
  return out;
}
// Keep soft lines and their run marks; turn only explicit effect starts into
// paragraphs.
QList<Paragraph> fadeInEffects(const QList<Run> &runs, Kind fallback) {
  const auto full = text(runs);
  QList<QPair<int, Kind>> starts{{0, fallback}};
  auto effect = [](QString line) {
    int k = explicitKind(line.trimmed());
    return k == Atmosphere || k == Sound || k == Music || k == GeneralDirection
               ? k
               : -1;
  };
  int lineStart = 0;
  while (lineStart <= full.size()) {
    int end = full.indexOf(QChar::LineSeparator, lineStart);
    if (end < 0)
      end = full.size();
    int k = effect(full.mid(lineStart, end - lineStart));
    if (k >= 0) {
      if (!lineStart)
        starts[0].second = Kind(k);
      else
        starts.append({lineStart, Kind(k)});
    }
    if (end == full.size())
      break;
    lineStart = end + 1;
  }
  QList<Paragraph> parts;
  for (int n = 0; n < starts.size(); ++n) {
    int begin = starts[n].first,
        end = n + 1 < starts.size() ? starts[n + 1].first - 1 : full.size();
    QList<Run> slice;
    int offset = 0;
    for (auto run : runs) {
      int lo = qMax(begin, offset),
          hi = qMin(end, offset + int(run.text.size()));
      if (hi > lo) {
        auto copy = run;
        copy.text = run.text.mid(lo - offset, hi - lo);
        slice.append(copy);
      }
      offset += run.text.size();
    }
    parts.append({starts[n].second, uid(), slice});
  }
  return parts;
}
QByteArray unzip(const QByteArray &b, QString &error,
                 QByteArray member = "document.xml") {
  auto fail = [&](QString why) {
    error = why;
    return QByteArray{};
  };
  auto u16 = [&](qsizetype p) {
    return qFromLittleEndian<quint16>(b.constData() + p);
  };
  auto u32 = [&](qsizetype p) {
    return qFromLittleEndian<quint32>(b.constData() + p);
  };
  qsizetype end = -1;
  for (qsizetype p = b.size() - 22; p >= qMax(qsizetype(0), b.size() - 65557);
       --p)
    if (u32(p) == 0x06054b50 && p + 22 + u16(p + 20) == b.size()) {
      end = p;
      break;
    }
  if (end < 0)
    return fail("Ungültiger Fade-In-ZIP-Container.");
  if (u16(end + 4) || u16(end + 6))
    return fail("Mehrteilige ZIP-Container werden nicht unterstützt.");
  qsizetype pos = u32(end + 16);
  int found = 0;
  QByteArray out;
  for (int n = 0; n < u16(end + 10); ++n) {
    if (pos + 46 > b.size() || u32(pos) != 0x02014b50)
      return fail("Beschädigtes ZIP-Verzeichnis.");
    auto size = u32(pos + 24), packed = u32(pos + 20), offset = u32(pos + 42);
    auto nameLen = u16(pos + 28);
    if (pos + 46 + nameLen > b.size())
      return fail("Beschädigter ZIP-Dateiname.");
    if (b.mid(pos + 46, nameLen) == member) {
      if (++found > 1 ||
          size > (member == "document.xml" ? 20000000u : 5000000u) ||
          size == 0 || offset + 30ULL > quint64(b.size()) ||
          u32(offset) != 0x04034b50)
        return fail("Ungültige oder zu große document.xml.");
      if (u16(pos + 8) & 1)
        return fail("Verschlüsselte Fade-In-Dateien werden nicht unterstützt.");
      auto start = quint64(offset) + 30 + u16(offset + 26) + u16(offset + 28);
      if (start + packed > quint64(b.size()))
        return fail("Unvollständige ZIP-Daten.");
      out.resize(size);
      if (u16(pos + 10) == 0) {
        if (packed != size)
          return fail("Ungültige ZIP-Größe.");
        out = b.mid(start, size);
      } else if (u16(pos + 10) == 8) {
        if (tinfl_decompress_mem_to_mem(out.data(), out.size(),
                                        b.constData() + start, packed,
                                        0) != size)
          return fail("document.xml kann nicht entpackt werden.");
      } else
        return fail("Nicht unterstützte ZIP-Kompression.");
      quint32 crc = 0xffffffff;
      for (unsigned char c : out) {
        crc ^= c;
        for (int bit = 0; bit < 8; ++bit)
          crc = (crc >> 1) ^ (0xedb88320u & quint32(-int(crc & 1)));
      }
      if ((crc ^ 0xffffffff) != u32(pos + 16))
        return fail("ZIP-Prüfsumme der document.xml stimmt nicht.");
    }
    pos += 46 + nameLen + u16(pos + 30) + u16(pos + 32);
  }
  if (!found)
    return fail("Der Fade-In-Container enthält keine document.xml.");
  return out;
}
bool fountainEffect(const QString &line, int *kind = nullptr) {
  QString t = line.trimmed();
  if (t.startsWith('!'))
    t = t.mid(1).trimmed();
  int k = explicitKind(t);
  if (kind)
    *kind = k;
  return k == Atmosphere || k == Sound || k == Music || k == GeneralDirection;
}
bool sceneStart(const QString &t) {
  static const QRegularExpression heading(
      "^(?:INT|EXT|EST|INT\\.?/EXT|I/E)[.\\s]",
      QRegularExpression::CaseInsensitiveOption);
  return heading.match(t).hasMatch() || explicitKind(t) == Scene;
}
} // namespace
// Fountain-Rolle: vollständig großgeschriebener Name, optional mit Zusatz in
// Klammern und Doppeldialogmarke.
bool fountainCharacter(const QString &line) {
  QString t = line.trimmed();
  t.remove(QRegularExpression("\\s*\\^$"));
  QString name = t;
  name.remove(QRegularExpression("\\s*\\(.*\\)\\s*$"));
  static const QRegularExpression allowed(
      "^[\\p{Lu}\\p{N}][\\p{Lu}\\p{N} ._'’&–-]*$"),
      letter("\\p{Lu}"), to("(?:^|\\s)TO:$");
  return allowed.match(name).hasMatch() && letter.match(name).hasMatch() &&
         !to.match(t).hasMatch();
}
// Bis 0.6.2 trennte STROMSCRIPT Rolle, Spielanweisung und Dialog durch
// Leerzeilen. Solche Dateien erkennt man an einer erzwungenen Rolle, auf die
// nach einer Leerzeile unmarkierter Text folgt.
bool legacyStromscriptFountain(QString source) {
  source.replace("\r\n", "\n");
  source.replace('\r', '\n');
  const auto l = source.split('\n');
  static const QRegularExpression role("^\\s*@\\S"),
      marked("^\\s*(?:[@!>]|\\.(?!\\.)|\\[\\[)");
  for (int i = 0; i + 2 < l.size(); ++i)
    if (role.match(l[i]).hasMatch() && l[i + 1].trimmed().isEmpty() &&
        !l[i + 2].trimmed().isEmpty() && !marked.match(l[i + 2]).hasMatch() &&
        !sceneStart(l[i + 2].trimmed()))
      return true;
  return false;
}
// Fountain beim Einfügen: erzwungene Elemente oder ein normgerechter
// Dialogblock (Leerzeile, Rolle, direkt folgender Text) in Text mit Leerzeilen.
bool looksLikeFountain(QString text) {
  if (text.contains(QRegularExpression(
          "^(?:\\.(?!\\.)\\S|@\\S|!(?:Atmo|SFX|Musik|REGIE):)",
          QRegularExpression::MultilineOption |
              QRegularExpression::CaseInsensitiveOption)))
    return true;
  text.replace("\r\n", "\n");
  text.replace('\r', '\n');
  const auto l = text.split('\n');
  bool blankSeen = false;
  for (const auto &line : l)
    blankSeen |= line.trimmed().isEmpty();
  if (!blankSeen)
    return false;
  for (int i = 0; i + 1 < l.size(); ++i)
    if ((i == 0 || l[i - 1].trimmed().isEmpty()) &&
        !l[i + 1].trimmed().isEmpty() && fountainCharacter(l[i]) &&
        !sceneStart(l[i].trimmed()))
      return true;
  return false;
}
namespace {
Script standardFountain(const QStringList &l) {
  Script s;
  s.version = 2;
  s.extras["project"] = QJsonObject{{"id", uid()}};
  auto push = [&](Kind k, const QString &t) {
    auto runs = inlineRuns(t, true);
    s.blocks.append({k, uid(), runs});
    if (k == Role && !key(text(runs)).isEmpty())
      assignRole(s.roles, text(runs));
  };
  auto append = [&](const QString &t) {
    auto &b = s.blocks.last();
    b.runs.append(Run{QString(QChar::LineSeparator)});
    b.runs.append(inlineRuns(t, true));
  };
  // Mehrzeilige Klammern bzw. Notizen bis zur schließenden Zeile sammeln.
  auto until = [&](int i, const QString &open, const QString &close) {
    if (!l[i].trimmed().startsWith(open) || l[i].contains(close))
      return i;
    for (int j = i + 1; j < l.size() && !l[j].trimmed().isEmpty(); ++j) {
      if (l[j].contains(open))
        return i;
      if (l[j].trimmed().endsWith(close))
        return j;
    }
    return i;
  };
  auto parenthetical = [&](int i) {
    auto t = l[i].trimmed();
    if (!t.startsWith('('))
      return -1;
    if (t.endsWith(')'))
      return i;
    int end = until(i, "(", ")");
    return end > i ? end : -1;
  };
  auto joined = [&](int i, int j) {
    QStringList out;
    for (int n = i; n <= j; ++n)
      out << l[n].trimmed();
    return out.join(QChar::LineSeparator);
  };
  auto strip = [](QString t, int front, int back) {
    return t.mid(front, t.size() - front - back);
  };
  static const QRegularExpression spaces("^ {2,}$"), lower("\\p{Ll}"),
      to("(?:^|\\s)TO:$"), prefix("^[^:]+:\\s*");
  bool dialogue = false, breakNext = false, blank = true;
  for (int i = 0; i < l.size(); ++i) {
    const QString raw = l[i], t = raw.trimmed();
    if (dialogue && spaces.match(raw).hasMatch()) {
      breakNext = true;
      continue;
    }
    if (t.isEmpty()) {
      dialogue = false;
      blank = true;
      continue;
    }
    if (dialogue && !fountainEffect(t)) {
      int end = parenthetical(i);
      if (end >= 0) {
        push(Direction, strip(joined(i, end), 1, 1));
        i = end;
      } else if (!s.blocks.isEmpty() && s.blocks.last().kind == Dialogue &&
                 !breakNext)
        append(t);
      else
        push(Dialogue, t);
      breakNext = false;
      continue;
    }
    dialogue = breakNext = false;
    const QString next = i + 1 < l.size() ? l[i + 1].trimmed() : QString();
    const int previous = s.blocks.isEmpty() ? -1 : int(s.blocks.last().kind);
    const bool wasBlank = blank;
    blank = false;
    int k = -1;
    if (t.startsWith('!')) {
      auto rest = t.mid(1);
      if (fountainEffect(rest, &k))
        push(Kind(k), rest.remove(prefix));
      else
        push(Action, rest);
    } else if (t.startsWith('@')) {
      push(Role, t.mid(1).trimmed());
      dialogue = true;
    } else if (t.startsWith('.') && !t.startsWith(".."))
      push(Scene, t.mid(1).trimmed());
    else if (t.startsWith('>') && !t.endsWith('<'))
      push(Transition, t.mid(1).trimmed());
    else if (t.startsWith('>') && t.endsWith('<'))
      push(Action, strip(t, 1, 1).trimmed());
    else if (t.startsWith("[[")) {
      int end = until(i, "[[", "]]");
      auto whole = joined(i, end);
      if (whole.endsWith("]]")) {
        push(Note, strip(whole, 2, 2));
        i = end;
      } else
        push(Action, t);
    } else if (wasBlank && sceneStart(t))
      push(Scene, t);
    else if (wasBlank && !lower.match(t).hasMatch() && to.match(t).hasMatch() &&
             next.isEmpty())
      push(Transition, t);
    else if (wasBlank && !next.isEmpty() && fountainCharacter(t)) {
      push(Role, t);
      dialogue = true;
    } else if (fountainEffect(t, &k))
      push(Kind(k), QString(t).remove(prefix));
    else if (wasBlank && parenthetical(i) >= 0) {
      int end = parenthetical(i);
      push(Direction, strip(joined(i, end), 1, 1));
      i = end;
    } else if (!wasBlank && (previous == Action || previous == Atmosphere ||
                             previous == Sound || previous == Music ||
                             previous == GeneralDirection))
      append(t);
    else
      push(Action, t);
  }
  if (s.blocks.isEmpty())
    s.blocks.append(Paragraph{Action});
  return s;
}
} // namespace
Script readText(QString source, Kind current, QStringList known, bool fountain,
                bool *structured) {
  source.replace("\r\n", "\n");
  source.replace('\r', '\n');
  if (source.startsWith(QChar(0xfeff)))
    source.remove(0, 1);
  const auto lines = source.split('\n');
  if (fountain && !legacyStromscriptFountain(source)) {
    if (structured)
      *structured = true;
    return standardFountain(lines);
  }
  Script s;
  s.version = 2;
  s.extras["project"] = QJsonObject{{"id", uid()}};
  bool dialogue = false, detected = false;
  QSet<QString> names;
  for (const auto &n : known)
    names.insert(key(n));
  for (int index = 0; index < lines.size(); ++index) {
    QString t = lines[index], probe = t.trimmed();
    int k = -1;
    if (fountain && probe.isEmpty())
      continue;
    if (fountain && probe.startsWith('.') && !probe.startsWith("..")) {
      k = Scene;
      t = probe.mid(1);
    } else if (fountain && probe.startsWith('@')) {
      k = Role;
      t = probe.mid(1);
    } else if (fountain && probe.startsWith('!')) {
      t = probe.mid(1);
      k = explicitKind(t);
      if (k < 0)
        k = Action;
      if (k == Atmosphere || k == Sound || k == Music || k == GeneralDirection)
        t.remove(QRegularExpression("^[^:]+:\\s*"));
    } else if (fountain && probe.startsWith('>')) {
      k = Transition;
      t = probe.mid(1);
    } else if (fountain && probe.startsWith("[[") && probe.endsWith("]]")) {
      k = Note;
      t = probe.mid(2, probe.size() - 4);
    } else
      k = explicitKind(probe);
    auto role = text(inlineRuns(probe, true));
    if (role.endsWith(':'))
      role.chop(1);
    QString next;
    for (int j = index + 1; j < lines.size(); ++j)
      if (!lines[j].trimmed().isEmpty()) {
        next = lines[j].trimmed();
        break;
      }
    if (k < 0 && !role.isEmpty() &&
        (names.contains(key(role)) ||
         (role.contains(
              QRegularExpression("^[\\p{Lu}\\p{N} ._'’–-]{1,60}:?$")) &&
          !next.isEmpty() &&
          (explicitKind(next) < 0 || explicitKind(next) == Direction) &&
          !QString("@!>.").contains(next[0])))) {
      k = Role;
      t = probe;
    }
    if (k >= 0) {
      detected = true;
      if (k == Role) {
        dialogue = true;
      } else if (k != Direction)
        dialogue = false;
    } else
      k = dialogue ? Dialogue : detected ? Action : current;
    if (k == Direction && fountain)
      t = probe.mid(1, probe.size() - 2);
    auto runs = inlineRuns(
        t, fountain || t.contains(QRegularExpression("\\*\\*[^*]+\\*\\*")));
    if (k == Role && !runs.isEmpty() && runs.last().text.endsWith(':'))
      runs.last().text.chop(1);
    auto name = key(text(runs));
    s.blocks.append({Kind(k), uid(), runs});
    if (k == Role && !name.isEmpty()) {
      names.insert(name);
      assignRole(s.roles, text(runs));
    }
  }
  if (s.blocks.isEmpty())
    s.blocks.append(Paragraph{current});
  if (structured)
    *structured = detected;
  return s;
}
QString richFountain(const Script &s) {
  Script marked = s;
  for (auto &p : marked.blocks) {
    QString all;
    for (auto r : p.runs) {
      QString a = (r.bold ? QString("**") : QString()) + (r.italic ? "*" : "") +
                  (r.underline ? "_" : ""),
              z = a;
      std::reverse(z.begin(), z.end());
      // Auszeichnungen dürfen in Fountain keine Zeilen überspannen.
      QStringList pieces;
      for (const auto &line : r.text.split(QChar::LineSeparator)) {
        QString escaped;
        for (auto c : line) {
          if (QString("\\*_").contains(c))
            escaped += '\\';
          escaped += c;
        }
        pieces << (escaped.isEmpty() ? escaped : a + escaped + z);
      }
      all += pieces.join(QChar::LineSeparator);
    }
    p.runs = {{all}};
  }
  return fountain(marked);
}
Imported importXml(const QByteArray &xml, bool fadein,
                   const QMap<QString, QByteArray> &media) {
  Imported result;
  auto &s = result.script;
  s.version = 2;
  if (xml.contains("<!DOCTYPE") || xml.contains("<!ENTITY")) {
    result.error =
        "XML-Dokumenttypen und Entity-Deklarationen werden nicht importiert.";
    return result;
  }
  QDomDocument dom;
  auto parsed =
      dom.setContent(xml, QDomDocument::ParseOption::PreserveSpacingOnlyNodes);
  if (!parsed) {
    result.error = "Beschädigtes Skript-XML.";
    return result;
  }
  auto root = dom.documentElement();
  if (root.tagName().compare(fadein ? "document" : "FinalDraft",
                             Qt::CaseInsensitive) != 0) {
    result.error = "Unbekannte Skriptstruktur.";
    return result;
  }
  QHash<QString, E> styles;
  QList<E> definitions;
  for (auto e = child(root, "styles").firstChildElement(); !e.isNull();
       e = e.nextSiblingElement())
    if (e.tagName().compare("style", Qt::CaseInsensitive) == 0)
      definitions << e;
  for (int i = 0; i < definitions.size(); ++i)
    styles[QString::number(i)] = definitions[i];
  for (auto e : definitions)
    for (auto a : {"id", "index", "builtin_index", "name"})
      if (!attr(e, a).isNull())
        styles[attr(e, a)] = e;
  auto body = child(root, fadein ? "paragraphs" : "Content");
  QJsonArray unmapped;
  // Ausdrücklich definierte Sprechzusätze der Quelle (FDX SmartType,
  // Fade-In-Listen) gelten zusätzlich zu den Standardzusätzen.
  QStringList extensions;
  std::function<void(E)> collect = [&](E node) {
    for (auto e = node.firstChildElement(); !e.isNull();
         e = e.nextSiblingElement()) {
      if (e.tagName().compare("extension", Qt::CaseInsensitive) == 0 &&
          e.firstChildElement().isNull()) {
        auto value = e.text().trimmed();
        for (auto a : {"text", "name", "value"})
          if (value.isEmpty())
            value = attr(e, a).trimmed();
        if (!value.isEmpty() && value.size() <= 40 &&
            !extensions.contains(value))
          extensions << value;
      }
      collect(e);
    }
  };
  collect(root);
  for (auto p = body.firstChildElement(); !p.isNull();
       p = p.nextSiblingElement())
    if (p.tagName().compare(fadein ? "para" : "Paragraph",
                            Qt::CaseInsensitive) == 0) {
      auto local = child(p, "style");
      auto ref = attr(local.isNull() ? p : local, "basestyle");
      if (ref.isNull())
        ref = attr(p, fadein ? "style" : "Type");
      auto def = styles.value(ref);
      auto name = def.isNull() ? ref : attr(def, "name");
      int k = named(name);
      Run state;
      state.bold = flag(local.isNull() ? p : local, "bold", flag(def, "bold"));
      state.italic =
          flag(local.isNull() ? p : local, "italic", flag(def, "italic"));
      state.underline =
          flag(local.isNull() ? p : local, "underline", flag(def, "underline"));
      QList<Run> runs;
      for (auto t = p.firstChildElement(); !t.isNull();
           t = t.nextSiblingElement())
        if (t.tagName().compare("text", Qt::CaseInsensitive) == 0)
          runs.append(xmlRuns(t, state));
      auto value = text(runs);
      if (k == Action || k == Transition || k < 0) {
        auto explicitType = explicitKind(value.trimmed());
        if (explicitType == Atmosphere || explicitType == Sound ||
            explicitType == Music || explicitType == GeneralDirection)
          k = explicitType;
      }
      auto id = uid();
      if (k < 0) {
        k = Action;
        unmapped.append(QJsonObject{{"id", id}, {"style", name}});
      }
      if (fadein && (k == Action || k == Transition || k == Atmosphere ||
                     k == Sound || k == Music || k == GeneralDirection)) {
        auto parts = fadeInEffects(runs, Kind(k));
        parts[0].id = id;
        s.blocks.append(parts);
      } else
        s.blocks.append({Kind(k), id, runs});
      if (k == Role && !key(value).isEmpty())
        assignRole(s.roles, value, extensions);
    }
  if (s.blocks.isEmpty()) {
    result.error = "Keine Skriptabsätze gefunden.";
    return result;
  }
  QJsonObject project{{"id", uid()}};
  if (!extensions.isEmpty())
    project["roleExtensions"] = QJsonArray::fromStringList(extensions);
  auto title = child(root, "titlepage");
  if (title.isNull())
    title = child(root, "title_page");
  if (title.isNull())
    title = child(root, "title-page");
  QJsonArray items;
  std::function<void(E)> titleRows = [&](E node) {
    for (auto p = node.firstChildElement(); !p.isNull();
         p = p.nextSiblingElement()) {
      if (p.tagName().compare("para", Qt::CaseInsensitive) == 0 ||
          p.tagName().compare("paragraph", Qt::CaseInsensitive) == 0) {
        auto style = child(p, "style");
        auto def = styles.value(attr(style, "basestyle"));
        Run flags;
        flags.bold = flag(style, "bold", flag(def, "bold"));
        flags.italic = flag(style, "italic", flag(def, "italic"));
        flags.underline = flag(style, "underline", flag(def, "underline"));
        QString value;
        for (auto t = p.firstChildElement(); !t.isNull();
             t = t.nextSiblingElement())
          if (t.tagName().compare("text", Qt::CaseInsensitive) == 0)
            value += text(xmlRuns(t, flags));
        value.replace(QChar::LineSeparator, '\n');
        if (!value.isEmpty())
          items.append(
              QJsonObject{{"id", uid()},
                          {"type", "text"},
                          {"x", 30},
                          {"y", 45 + items.size() * 12},
                          {"width", 150},
                          {"height", qMax(12, 12 * (value.count('\n') + 1))},
                          {"text", value},
                          {"size", 12},
                          {"font", "Courier Prime"},
                          {"align", "center"},
                          {"bold", flags.bold},
                          {"italic", flags.italic},
                          {"underline", flags.underline}});

      } else
        titleRows(p);
    }
  };
  titleRows(title);
  std::function<void(E)> images = [&](E node) {
    for (auto element = node.firstChildElement(); !element.isNull();
         element = element.nextSiblingElement()) {
      if (QStringList{"image", "picture"}.contains(
              element.tagName().toLower())) {
        auto source = attr(element, "src");
        if (source.isEmpty())
          source = attr(element, "filename");
        QByteArray bytes;
        if (source.startsWith("data:image/png;base64,") ||
            source.startsWith("data:image/jpeg;base64,"))
          bytes = QByteArray::fromBase64(
              source.mid(source.indexOf(',') + 1).toLatin1());
        else
          bytes = media.value(source);
        auto image = QImage::fromData(bytes);
        if (image.isNull()) {
          result.warnings << "Eine Titelblattgrafik konnte nicht übernommen "
                             "werden; die Importquelle bleibt erhalten.";
        } else {
          double x = 30, y = 25, width = 150,
                 height = 150. * image.height() / image.width();
          auto units = attr(element, "units").toLower();
          double factor = units == "mm"   ? 1.
                          : units == "pt" ? 25.4 / 72
                          : units == "in" ? 25.4
                                          : 0.;
          if (factor) {
            auto read = [&](QString key, double old) {
              bool ok;
              double n = attr(element, key).toDouble(&ok);
              return ok ? n * factor : old;
            };
            x = read("x", x);
            y = read("y", y);
            width = read("width", width);
            height = read("height", width * image.height() / image.width());
          }
          QByteArray png;
          QBuffer buffer(&png);
          buffer.open(QIODevice::WriteOnly);
          image.save(&buffer, "PNG");
          items.append(QJsonObject{
              {"id", uid()},
              {"type", "image"},
              {"name", "Importierte Titelblattgrafik"},
              {"x", x},
              {"y", y},
              {"width", width},
              {"height", height},
              {"aspectRatio", double(image.width()) / image.height()},
              {"src", "data:image/png;base64," +
                          QString::fromLatin1(png.toBase64())}});
        }
      }
      images(element);
    }
  };
  images(title);

  if (!items.isEmpty()) {
    project["cover"] = QJsonObject{{"enabled", true}, {"items", items}};
    result.warnings << "Titelblatttext übernommen; die Originalgestaltung "
                       "bleibt in den Importquelldaten erhalten.";
  }
  if (!unmapped.isEmpty())
    result.warnings << QString("%1 unbekannte Stile als Handlung erhalten.")
                           .arg(unmapped.size());
  s.extras["project"] = project;
  s.extras["sourceImport"] =
      QJsonObject{{"format", fadein ? "fadein" : "fdx"},
                  {"xml", QString::fromUtf8(xml)},
                  {"unmapped", unmapped},
                  {"warnings", QJsonArray::fromStringList(result.warnings)}};
  return result;
}
Imported importScript(const QByteArray &bytes, const QString &extension) {
  Imported result;
  if (bytes.size() > (extension.compare("stromscript", Qt::CaseInsensitive) == 0
                          ? 80000000
                          : 20000000)) {
    result.error = "Importdatei ist größer als 20 MB.";
    return result;
  }
  auto ext = extension.toLower();
  if (ext == "stromscript") {
    result.error = result.script.parse(bytes);
    return result;
  }
  if (ext == "fountain" || ext == "txt") {
    result.script =
        readText(QString::fromUtf8(bytes), Action, {}, ext == "fountain");
    return result;
  }
  if (ext == "fdx")
    return importXml(bytes, false);
  if (ext == "fadein") {
    QString error;
    auto xml = unzip(bytes, error);
    if (!error.isEmpty()) {
      result.error = error;
      return result;
    }
    QMap<QString, QByteArray> media;
    if (!QString::fromUtf8(xml).contains(QRegularExpression(
            "<!DOCTYPE|<!ENTITY", QRegularExpression::CaseInsensitiveOption))) {
      QDomDocument source;
      if (source.setContent(xml)) {
        int count = 0, total = 0;
        std::function<void(E)> collect = [&](E node) {
          for (auto p = node.firstChildElement(); !p.isNull();
               p = p.nextSiblingElement()) {
            if (QStringList{"image", "picture"}.contains(
                    p.tagName().toLower()) &&
                ++count <= 32) {
              auto name = attr(p, "src");
              if (name.isEmpty())
                name = attr(p, "filename");
              if (name.endsWith(".png", Qt::CaseInsensitive) ||
                  name.endsWith(".jpg", Qt::CaseInsensitive) ||
                  name.endsWith(".jpeg", Qt::CaseInsensitive)) {
                QString error;
                auto data = unzip(bytes, error, name.toUtf8());
                if (error.isEmpty() && total + data.size() <= 20000000) {
                  media[name] = data;
                  total += data.size();
                }
              }
            }
            collect(p);
          }
        };
        collect(source.documentElement());
      }
    }
    result = importXml(xml, true, media);
    if (result.error.isEmpty()) {
      auto source = result.script.extras["sourceImport"].toObject();
      source["archiveBase64"] = QString::fromLatin1(bytes.toBase64());
      result.script.extras["sourceImport"] = source;
    }
    return result;
  }
  result.error = "Dieses Dateiformat wird nicht unterstützt.";
  return result;
}
Script readHtml(QString html, Kind current, QStringList known) {
  const auto match =
      QRegularExpression("data-stromscript=[\"']([^\"']+)[\"']").match(html);
  Script native;
  if (match.hasMatch() &&
      native.parse(QByteArray::fromBase64(match.captured(1).toLatin1()))
          .isEmpty())
    return native;
  QTextDocument document;
  document.setHtml(html);
  const auto plain = document.toPlainText();
  const bool fountainMode = looksLikeFountain(plain);
  auto parsed = readText(plain, current, known, fountainMode);
  // Fountain-Auszeichnungen tragen die Hervorhebungen selbst; Fountain-Absätze
  // entsprechen nicht einzelnen HTML-Zeilen.
  if (fountainMode)
    return parsed;
  int i = 0;
  for (auto b = document.begin(); b.isValid() && i < parsed.blocks.size();
       b = b.next(), ++i) {
    parsed.blocks[i].runs.clear();
    for (auto it = b.begin(); !it.atEnd(); ++it) {
      auto fragment = it.fragment();
      auto f = fragment.charFormat();
      parsed.blocks[i].runs.append({fragment.text(),
                                    f.fontWeight() >= QFont::Bold,
                                    f.fontItalic(), f.fontUnderline()});
    }
  }
  return parsed;
}
QStringList sceneSuggestions(QString prefix, QStringList scenes) {
  QStringList pool;
  auto match = QRegularExpression("^(.*?[-–—]\\s*)([^–—-]*)$").match(prefix);
  if (match.hasMatch())
    for (auto time : {"TAG", "NACHT", "MORGEN", "ABEND", "SPÄTER", "DARAUF",
                      "KONTINUIERLICH"})
      pool << match.captured(1) + time;
  else {
    pool << "INT. " << "EXT. " << "INT./EXT. ";
    auto start = QRegularExpression("^(INT\\./EXT\\.|INT\\.|EXT\\.)\\s+",
                                    QRegularExpression::CaseInsensitiveOption)
                     .match(prefix);
    if (start.hasMatch())
      for (auto s : scenes) {
        s.remove(QRegularExpression("^(INT\\./EXT\\.|INT\\.|EXT\\.)\\s+",
                                    QRegularExpression::CaseInsensitiveOption));
        s.remove(QRegularExpression("\\s+[-–—]\\s+.*$"));
        if (!s.isEmpty())
          pool << start.captured() + s;
      }
    pool += scenes;
  }
  QStringList out;
  QSet<QString> seen;
  for (auto s : pool)
    if (key(s).startsWith(key(prefix)) && key(s) != key(prefix) &&
        !seen.contains(key(s))) {
      seen.insert(key(s));
      out << s;
      if (out.size() == 12)
        break;
    }
  return out;
}

QStringList roleSuggestions(QString prefix, QStringList recent,
                            QStringList known) {
  auto unique = [](QStringList names) {
    QStringList out;
    QSet<QString> seen;
    for (auto name : names) {
      name = name.simplified();
      auto k = key(name);
      if (!k.isEmpty() && !seen.contains(k)) {
        seen.insert(k);
        out << name;
      }
    }
    return out;
  };
  std::reverse(recent.begin(), recent.end());
  auto local = unique(recent);
  if (local.size() > 1)
    local.append(local.takeFirst());
  known = unique(known);
  std::sort(known.begin(), known.end(),
            [](const QString &a, const QString &b) { return key(a) < key(b); });
  if (!key(prefix).isEmpty())
    for (auto name : local + known)
      if (key(name) == key(prefix))
        return {};
  QStringList out;
  for (auto name : unique(local + known))
    if (key(name).startsWith(key(prefix)) && key(name) != key(prefix))
      out << name;
  return out;
}
