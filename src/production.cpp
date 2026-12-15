#include "production.h"
#include "contracts.h"
#include "cover.h"
#include <QPdfWriter>
#include <cmath>
namespace {
struct TextMetrics {
  int words;
  double seconds;
};
const TextMetrics &textMetrics(const QString &s) {
  thread_local QCache<QString, TextMetrics> cache(4096);
  if (auto found = cache.object(s))
    return *found;
  static const QRegularExpression token("[^\\p{L}\\p{N}]+"), stops("[.!?…]+"),
      commas("[,;:]");
  const int count = s.split(token, Qt::SkipEmptyParts).size();
  auto value = new TextMetrics{
      count, count * 60. / 150. + s.count(stops) * .35 + s.count(commas) * .15};
  cache.insert(s, value);
  return *value;
}
int wordCount(QString s) { return textMetrics(s).words; }
double speechTime(QString s) { return textMetrics(s).seconds; }
} // namespace
QJsonObject Profile::json() const {
  return {{"name", name},
          {"top", top},
          {"bottom", bottom},
          {"left", left},
          {"right", right},
          {"role", role},
          {"dialogLeft", dialogLeft},
          {"dialogRight", dialogRight},
          {"directionLeft", directionLeft},
          {"directionRight", directionRight},
          {"compact", compact},
          {"cast", cast},
          {"takesLeft", takesLeft},
          {"takePosition", takePosition},
          {"heading", heading}};
}
Profile Profile::fromJson(QJsonObject o) {
  Profile p;
  p.name = o["name"].toString(p.name);
  p.heading = o["heading"].toString();
  auto get = [&](const char *k, double v) {
    return qBound(0., o[k].toDouble(v), 80.);
  };
  p.top = get("top", p.top);
  p.bottom = get("bottom", p.bottom);
  p.left = get("left", p.left);
  p.right = get("right", p.right);
  p.role = get("role", p.role);
  p.dialogLeft = get("dialogLeft", p.dialogLeft);
  p.dialogRight = get("dialogRight", p.dialogRight);
  p.directionLeft = get("directionLeft", p.directionLeft);
  p.directionRight = get("directionRight", p.directionRight);
  p.compact = o["compact"].toBool();
  p.cast = o["cast"].toBool();
  p.takesLeft = o["takesLeft"].toBool();
  p.takePosition = o["takePosition"].toString(
      o.contains("takesLeft") ? (p.takesLeft ? "left" : "right") : "both");
  if (!o.contains("takePosition") &&
      (p.name == "CALVARIA Classic" || p.name == "Hybrid"))
    p.takePosition = "both";
  if (!QStringList({"left", "right", "both", "hidden"})
           .contains(p.takePosition))
    p.takePosition = "both";

  return p;
}
Profile Profile::preset(int n) {
  return Profile::fromJson(
      studioContract()["profiles"].toArray().at(qBound(0, n, 2)).toObject());
}

QJsonObject layoutForProfile(const Profile &p, QJsonObject layout) {
  auto native = layout["nativeProfile"].toObject();
  const auto current = p.json();
  for (auto it = current.begin(); it != current.end(); ++it)
    native[it.key()] = it.value();
  layout["nativeProfile"] = native;
  layout["profile"] = p.compact            ? "compact"
                      : p.name == "Hybrid" ? "hybrid"
                                           : "classic";
  layout["cast"] = p.cast;
  layout["takePosition"] = p.takePosition;
  return layout;
}
Profile profileForProject(QJsonObject layout, Profile fallback) {
  const auto name = layout["profile"].toString();
  auto p = fallback;
  if (layout["nativeProfile"].isObject())
    p = Profile::fromJson(layout["nativeProfile"].toObject());
  const auto nativeName = p.compact            ? "compact"
                          : p.name == "Hybrid" ? "hybrid"
                                               : "classic";
  if (QStringList({"classic", "compact", "hybrid"}).contains(name) &&
      name != nativeName)
    p = Profile::preset(name == "compact" ? 1 : name == "hybrid" ? 2 : 0);
  if (layout["cast"].isBool())
    p.cast = layout["cast"].toBool();
  const auto position = layout["takePosition"].toString();
  if (QStringList({"left", "right", "both", "hidden"}).contains(position))
    p.takePosition = position;
  return p;
}

int countScriptWords(const Script &s) {
  int n = 0;
  for (const auto &b : s.blocks)
    n += wordCount(b.text());
  return n;
}
QString clockText(double x) {
  int s = qMax(0, int(std::floor(x + .5)));
  return QString("%1:%2").arg(s / 60).arg(s % 60, 2, 10, QChar('0'));
}
Analysis::Analysis(const Script &s) {
  int n = s.blocks.size(), scene = 0, active = -1;
  QString last;
  sceneNumber.fill(0, n);
  takeNumber.fill(0, n);
  cast.resize(n);
  start.fill(0, n);
  duration.fill(0, n);

  int head = -1;
  for (int i = 0; i < n; ++i) {
    auto &b = s.blocks[i];
    start[i] = total;
    if (b.kind == Scene) {
      scene++;
      head = i;

      active = -1;
      last.clear();
      duration[i] = scene > 1 ? 1.5 : 0;
    }
    sceneNumber[i] = scene;
    if (b.kind == Role) {
      active = -1;
      if (!key(b.text()).isEmpty()) {
        Take t{i, scene, int(takes.size()) + 1,
               b.text().simplified().toUpper()};
        takes.append(t);
        active = takes.size() - 1;
        takeNumber[i] = t.number;
        if (head >= 0 && !cast[head].contains(t.role))
          cast[head].append(t.role);
        if (!last.isEmpty() && last != key(t.role))
          duration[i] = .4;
        last = key(t.role);
      }
    } else if (b.kind == Dialogue && active >= 0) {
      double seconds = speechTime(b.text());
      speech += seconds;
      duration[i] += seconds;
      takes[active].words += wordCount(b.text());
      takes[active].speech += seconds;
    }
    total += duration[i];
  }
}
double Analysis::at(const Script &s, int block, int offset) const {
  if (block < 0 || block >= start.size())
    return 0;
  auto text = s.blocks[block].text();
  if (s.blocks[block].kind == Dialogue && duration[block] > 0)
    return start[block] + qMin(duration[block], speechTime(text.left(offset)));
  return start[block];
}
QString Analysis::report(const Script &s) const {
  QString out = "Vorläufiges, nicht kalibriertes Modell\nSprechzeit ≈ " +
                clockText(speech) + " · Gesamt ≈ " + clockText(total) + "\n\n";
  QMap<QString, QList<Take>> roles;
  for (auto &t : takes)
    roles[t.role].append(t);
  for (auto it = roles.begin(); it != roles.end(); ++it) {
    int words = 0;
    double seconds = 0;
    QSet<int> scenes;
    for (auto &t : it.value()) {
      words += t.words;
      seconds += t.speech;
      scenes.insert(t.scene);
    }
    QList<int> ids = scenes.values();
    std::sort(ids.begin(), ids.end());
    QStringList list;
    for (auto id : ids)
      list << QString::number(id);
    out += QString("%1 · %2 Takes · %3 Wörter · ≈ %4 · Szenen %5\n")
               .arg(it.key())
               .arg(it.value().size())
               .arg(words)
               .arg(clockText(seconds), list.join(", "));
  }
  out += "\nBesetzung\n";
  for (auto it = s.roles.begin(); it != s.roles.end(); ++it)
    out += it.key().toUpper() + " → " +
           s.speakers.value(it.value(), "nicht zugeordnet") + "\n";
  out += "\nSzenen\n";
  for (int i = 0; i < s.blocks.size(); ++i)
    if (s.blocks[i].kind == Scene) {
      int j = i + 1;
      while (j < s.blocks.size() && s.blocks[j].kind != Scene)
        ++j;
      double end = j < start.size() ? start[j] : total;
      out += QString("%1  %2 · ≈ %3 · ab %4\n")
                 .arg(sceneNumber[i])
                 .arg(s.blocks[i].text().toUpper(), clockText(end - start[i]),
                      clockText(start[i]));
    }
  out += "\nTakes\n";
  for (auto &t : takes)
    out += QString("%1 · Szene %2 · %3 · %4 Wörter\n")
               .arg(t.number)
               .arg(t.scene)
               .arg(t.role)
               .arg(t.words);
  for (auto k : {Sound, Atmosphere, Music}) {
    out += "\n" + rules[k].label + "\n";
    for (int i = 0; i < s.blocks.size(); ++i)
      if (s.blocks[i].kind == k)
        out += QString("Szene %1 · %2\n")
                   .arg(sceneNumber[i])
                   .arg(s.blocks[i].text());
  }
  return out;
}
QTextBlockFormat paragraphStyle(Kind k, const Profile &p, QString id) {
  QTextBlockFormat f;
  f.setProperty(QTextFormat::UserProperty + 1, int(k));
  f.setProperty(QTextFormat::UserProperty + 2, id);
  f.setAlignment(Qt::AlignLeft);
  double left = 0, right = 0;
  if (k == Role)
    left = p.role;
  if (k == Dialogue) {
    left = p.dialogLeft;
    right = p.dialogRight;
  }
  if (k == Direction) {
    left = p.directionLeft;
    right = p.directionRight;
  }
  f.setLeftMargin(left * unitsPerMm);
  f.setRightMargin(right * unitsPerMm);
  // Fade In spacebefore is interpreted as baseline multiples, pending reference
  // PDF comparison.
  f.setTopMargin((k == Scene ? 2
                  : k == Role || k == Action || k == Sound || k == Music ||
                          k == Atmosphere || k == GeneralDirection
                      ? 1
                      : 0) *
                 16 * 1.15);

  f.setLineHeight(16, QTextBlockFormat::FixedHeight);
  f.setNonBreakableLines(false);

  return f;
}
void applyAlignment(QTextBlockFormat &format, const QJsonObject &extras) {
  const auto value = extras.value("alignment").toString();
  format.setAlignment(value == "center"    ? Qt::AlignHCenter
                      : value == "right"   ? Qt::AlignRight
                      : value == "justify" ? Qt::AlignJustify
                                           : Qt::AlignLeft);
}
void configurePage(QTextDocument *d, const Profile &p) {
  QFont f("Courier Prime");
  f.setPixelSize(16);
  d->setDefaultFont(f);
  d->setDocumentMargin(0);
  auto root = d->rootFrame()->frameFormat();
  root.setLeftMargin(p.left * unitsPerMm);
  root.setRightMargin(p.right * unitsPerMm);
  root.setTopMargin(p.top * unitsPerMm);
  root.setBottomMargin(p.bottom * unitsPerMm +
                       d->property("viewPageGap").toDouble());
  d->rootFrame()->setFrameFormat(root);
  d->setPageSize({210 * unitsPerMm,
                  297 * unitsPerMm + d->property("viewPageGap").toDouble()});
}
void paginate(QTextDocument *d, const Profile &p, const Script &source) {
  const double h =
      d->pageSize().height() > 0 ? d->pageSize().height() : 297 * unitsPerMm;
  const double usable = (297 - p.top - p.bottom) * unitsPerMm;
  QList<QTextBlock> blocks;
  for (auto b = d->begin(); b.isValid(); b = b.next())
    blocks << b;
  const bool all = source.extras["project"]
                       .toObject()["layout"]
                       .toObject()["sceneStartNewPage"]
                       .toBool();
  for (int i = 0; i < blocks.size(); ++i) {
    const auto b = blocks[i];
    auto f = b.blockFormat();
    const auto k = Kind(f.intProperty(QTextFormat::UserProperty + 1));
    const bool forced =
        i > 0 && k == Scene &&
        (all || (i < source.blocks.size() &&
                 source.blocks[i].extras["pageBreakBefore"].toBool()));
    const auto policy = forced ? QTextFormat::PageBreak_AlwaysBefore
                               : QTextFormat::PageBreak_Auto;
    if (f.pageBreakPolicy() != policy)
      f.setPageBreakPolicy(policy);
    if (f.hasProperty(QTextFormat::UserProperty + 62)) {
      f.setTopMargin(f.doubleProperty(QTextFormat::UserProperty + 62));
      f.clearProperty(QTextFormat::UserProperty + 62);
    }
    if (f != b.blockFormat())
      QTextCursor(b).setBlockFormat(f);
  }
  QSet<int> adjusted;
  auto kind = [&](int i) {
    return i >= 0 && i < blocks.size()
               ? Kind(blocks[i].blockFormat().intProperty(
                     QTextFormat::UserProperty + 1))
               : Count;
  };
  auto lines = [&](int i) {
    if (i < 0 || i >= blocks.size())
      return 0;
    // Block formatting invalidates QTextLine handles during this same pass.
    d->documentLayout()->blockBoundingRect(blocks[i]);
    const auto layout = blocks[i].layout();
    return layout ? layout->lineCount() : 0;
  };
  auto y = [&](int i, int line) {
    const auto rect = d->documentLayout()->blockBoundingRect(blocks[i]);
    const auto count = lines(i);
    if (!count)
      return rect.top();
    const auto layout = blocks[i].layout();
    const auto current = layout->lineAt(qBound(0, line, count - 1));
    return current.isValid() ? layout->position().y() + current.y()
                             : rect.top();
  };
  auto before = [&](int i) {
    auto f = blocks[i].blockFormat();
    if (f.pageBreakPolicy() == QTextFormat::PageBreak_AlwaysBefore)
      return false;
    f.setPageBreakPolicy(QTextFormat::PageBreak_AlwaysBefore);
    f.setProperty(QTextFormat::UserProperty + 3, true);
    QTextCursor(blocks[i]).setBlockFormat(f);
    return true;
  };
  auto bump = [&](int i, int n) {
    if (adjusted.contains(i))
      return false;
    auto f = blocks[i].blockFormat();
    f.setProperty(QTextFormat::UserProperty + 62, f.topMargin());
    f.setTopMargin(f.topMargin() + n * 16);
    QTextCursor(blocks[i]).setBlockFormat(f);
    adjusted.insert(i);
    return true;
  };
  // Each adjustment moves content forward at most once per block; oversized
  // groups fall back to line splitting.
  for (int pass = 0; pass < qMin(500, blocks.size() * 2 + 8); ++pass) {
    d->documentLayout()->documentSize();
    bool changed = false;
    for (int i = 0; i < blocks.size(); ++i) {
      if (!lines(i))
        continue;
      const auto k = kind(i);
      if ((k == Scene || k == Role || k == Direction) &&
          lines(i) * 16 > usable &&
          blocks[i].blockFormat().nonBreakableLines()) {
        auto f = blocks[i].blockFormat();
        f.setNonBreakableLines(false);
        QTextCursor(blocks[i]).setBlockFormat(f);
        changed = true;
        continue;
      }
      if (k == Dialogue && lines(i) >= 2) {
        if (int(y(i, 0) / h) != int(y(i, 1) / h) &&
            std::fmod(y(i, 0), h) > p.top * unitsPerMm + 1)
          changed = before(i) || changed;
        if (int(y(i, lines(i) - 2) / h) != int(y(i, lines(i) - 1) / h))
          changed = bump(i, 1) || changed;
      }
      if (k != Scene && k != Role && k != Direction)
        continue;
      int end = i, required = lines(i);
      double extent = lines(i) * 16 + blocks[i].blockFormat().bottomMargin();
      if (k == Scene || k == Role) {
        int j = i + 1;
        if (k == Scene && kind(j) != Role && kind(j) != Direction) {
          if (j < blocks.size() && kind(j) != Scene) {
            end = j;
            required = qMin(2, lines(j));
            extent += required * 16 + blocks[j].blockFormat().topMargin();
          }
        } else {
          while (j < blocks.size() &&
                 (kind(j) == Role || kind(j) == Direction)) {
            extent += lines(j) * 16 + blocks[j].blockFormat().topMargin() +
                      blocks[j].blockFormat().bottomMargin();
            end = j;
            required = lines(j);
            j++;
          }
          if (j < blocks.size() && kind(j) == Dialogue) {
            end = j;
            required = qMin(2, lines(j));
            extent += required * 16 + blocks[j].blockFormat().topMargin();
          }
        }
      } else if (kind(i + 1) == Dialogue) {
        end = i + 1;
        required = qMin(2, lines(end));
        extent += required * 16 + blocks[end].blockFormat().topMargin();
      }
      // Two available dialogue lines may belong to separate paragraphs.
      if (kind(end) == Dialogue && required == 1 && kind(end + 1) == Dialogue) {
        extent += blocks[end].blockFormat().bottomMargin();
        ++end;
        extent += 16 + blocks[end].blockFormat().topMargin();
        required = 1;
      }
      if (extent <= usable &&
          int(y(i, 0) / h) != int(y(end, qMax(0, required - 1)) / h))
        changed = before(i) || changed;
      if (k == Direction && kind(i - 1) == Dialogue &&
          kind(i + 1) != Dialogue && kind(i + 1) != Direction &&
          lines(i) * 16 < usable / 2) {
        if (int(y(i - 1, lines(i - 1) - 1) / h) != int(y(i, 0) / h))
          changed = bump(i - 1, qMin(2, lines(i - 1))) || changed;
      }
    }
    if (!changed)
      break;
  }
  d->documentLayout()->documentSize();
}
std::unique_ptr<QTextDocument> outputDocument(const Script &s, const Profile &p,
                                              QString role) {
  auto d = std::make_unique<QTextDocument>();
  configurePage(d.get(), p);
  QTextCursor c(d.get());
  c.beginEditBlock();
  bool first = true;
  for (auto &b : s.blocks) {
    if (!first)
      c.insertBlock();
    first = false;
    auto blockFormat = paragraphStyle(b.kind, p, b.id);
    applyAlignment(blockFormat, b.extras);
    c.setBlockFormat(blockFormat);
    for (auto &r : b.runs) {
      QTextCharFormat f;
      const auto colors = studioContract()["elementColors"].toArray();
      const auto custom = s.extras.value("project")
                              .toObject()
                              .value("layout")
                              .toObject()
                              .value("colors")
                              .toObject();
      f.setForeground(
          QColor(custom.value(QString::number(b.kind))
                     .toString(colors[int(b.kind)].toString("#000000"))));
      if (b.kind == Role)
        f.setForeground(Qt::black);
      f.setFontWeight((r.bold || (b.kind == Scene && !p.compact) ||
                       (b.kind == Role) ||
                       (!role.isEmpty() && key(role) == key(b.text())))
                          ? QFont::Bold
                          : QFont::Normal);
      f.setFontItalic(r.italic || b.kind == Direction);
      f.setFontUnderline(r.underline || b.kind == Scene);
      if (b.kind == Scene && (p.compact || p.name == "Hybrid")) {
        if (!p.heading.isEmpty())
          f.setFontFamilies({QFontDatabase::families().contains(p.heading)
                                 ? p.heading
                                 : QString("Courier Prime")});
        f.setProperty(QTextFormat::FontPixelSize, 18.6667);
      }
      if (b.kind == Scene || b.kind == Role)
        f.setFontCapitalization(QFont::AllUppercase);
      c.insertText(r.text, f);
    }
  }
  if (!role.isEmpty()) {
    bool active = false;
    for (auto b = d->begin(); b.isValid(); b = b.next()) {
      auto k = Kind(b.blockFormat().intProperty(QTextFormat::UserProperty + 1));
      if (k == Role) {
        active = false;
        for (auto name : role.split('\n'))
          if (key(b.text()) == key(name))
            active = true;
      } else if (k == Scene)
        active = false;
      if (active && (k == Role || k == Dialogue || k == Direction)) {
        QTextCursor r(b);
        r.select(QTextCursor::BlockUnderCursor);
        QTextCharFormat f;
        f.setFontWeight(QFont::Bold);
        r.mergeCharFormat(f);
      }
    }
  }
  c.endEditBlock();
  prepareCast(d.get(), s, p);
  paginate(d.get(), p, s);
  return d;
}
void decorate(QPainter &p, QTextDocument *d, const Script &s,
              const Profile &profile, const Analysis &a, int page,
              bool continuous, QRectF visible) {
  double h =
      d->pageSize().height() > 0 ? d->pageSize().height() : 297 * unitsPerMm;
  p.setPen(Qt::black);
  p.setFont(d->defaultFont());
  if (!continuous)
    p.drawText(QRectF((210 - profile.right - 15) * unitsPerMm,
                      page * h + 12 * unitsPerMm, 15 * unitsPerMm, 20),
               Qt::AlignRight, QString::number(page + 1) + ".");
  int i = 0;
  QString activeRole;
  for (auto b = d->begin(); b.isValid() && i < s.blocks.size();
       b = b.next(), ++i) {
    QRectF r = d->documentLayout()->blockBoundingRect(b);
    if (b.layout() && b.layout()->lineCount()) {
      auto first = b.layout()->lineAt(0),
           last = b.layout()->lineAt(b.layout()->lineCount() - 1);
      r = QRectF(b.layout()->position() + first.position(),
                 QSizeF(first.naturalTextWidth(),
                        last.y() + last.height() - first.y()));
    }
    auto kind = s.blocks[i].kind;
    if (kind == Scene)
      activeRole.clear();
    if (kind == Role)
      activeRole = s.blocks[i].text().trimmed().toUpper();
    if (visible.isValid()) {
      if (r.top() > visible.bottom())
        break;
      if (r.bottom() + b.blockFormat().bottomMargin() < visible.top())
        continue;
    }
    auto source = s.blocks[i].text().trimmed();
    if (b.layout() && b.layout()->lineCount()) {
      auto first = b.layout()->lineAt(0),
           last = b.layout()->lineAt(b.layout()->lineCount() - 1);
      auto start = b.layout()->position() + first.position(),
           end = b.layout()->position() + last.position();
      int startPage = int(start.y() / h), endPage = int(end.y() / h);
      if (!continuous && kind == Dialogue && endPage > startPage) {
        p.save();
        p.setFont(d->defaultFont());
        p.setPen(Qt::black);
        if (page >= startPage && page < endPage)
          p.drawText(QRectF((210 - profile.right - 25) * unitsPerMm,
                            (page + 1) * h - profile.bottom * unitsPerMm -
                                d->property("viewPageGap").toDouble() + 4,
                            25 * unitsPerMm, 18),
                     Qt::AlignRight, "(MEHR)");
        if (page > startPage && page <= endPage)
          p.drawText(QRectF((profile.left + profile.dialogLeft) * unitsPerMm,
                            page * h + profile.top * unitsPerMm - 20,
                            110 * unitsPerMm, 18),
                     Qt::AlignLeft, activeRole + " (FORTS.)");
        p.restore();
      }
      if (kind == Atmosphere || kind == Sound || kind == Music ||
          kind == Direction) {
        p.save();
        auto color =
            studioContract()["elementColors"].toArray()[int(kind)].toString();
        auto custom = s.extras.value("project")
                          .toObject()
                          .value("layout")
                          .toObject()
                          .value("colors")
                          .toObject();
        p.setPen(QColor(custom.value(QString::number(kind)).toString(color)));
        auto font = d->defaultFont();
        font.setItalic(kind == Direction);
        p.setFont(font);
        QFontMetricsF metrics(font);
        QString label = kind == Atmosphere ? "Atmo:"
                        : kind == Sound    ? "SFX:"
                        : kind == Music    ? "Musik:"
                                           : "(";
        if ((continuous || startPage == page) &&
            !source.startsWith(label, Qt::CaseInsensitive)) {
          double width =
              metrics.horizontalAdvance(label + (kind == Direction ? "" : " "));
          p.drawText(QRectF(start.x() - width, start.y(), width, 20),
                     Qt::AlignLeft, label);
        }
        if (kind == Direction && (continuous || endPage == page) &&
            !source.endsWith(')'))
          p.drawText(QRectF(end.x() + last.naturalTextWidth(), end.y(),
                            metrics.horizontalAdvance(")"), 20),
                     Qt::AlignLeft, ")");
        p.restore();
      }
    }
    if (!continuous && int(r.top() / h) != page)
      continue;
    if (s.blocks[i].kind == Scene) {
      p.drawText(QRectF((profile.left - 12) * unitsPerMm, r.top(),
                        10 * unitsPerMm, 20),
                 Qt::AlignLeft, QString::number(a.sceneNumber[i]));
      if (profile.cast && !a.cast[i].isEmpty()) {
        QFont font("Courier Prime");
        font.setPixelSize(16);
        const double width = (210 - profile.left - profile.right) * unitsPerMm;
        auto lines =
            castLines("BESETZUNG: " + a.cast[i].join(", "), width, font);
        p.save();
        p.setPen(QColor(
            studioContract()["castStyle"].toObject()["color"].toString()));
        for (int n = 0; n < lines.size(); ++n) {
          const double y = r.bottom() + 4 + n * 16;
          double x = profile.left * unitsPerMm;
          p.setFont(font);
          auto line = lines[n];
          if (n == 0) {
            auto bold = font;
            bold.setBold(true);
            p.setFont(bold);
            p.drawText(QRectF(x, y, width, 20), Qt::AlignLeft | Qt::AlignTop,
                       "BESETZUNG:");
            x += QFontMetricsF(bold).horizontalAdvance("BESETZUNG: ");
            line = line.mid(11);
            p.setFont(font);
          }
          p.drawText(QRectF(x, y, width, 20), Qt::AlignLeft | Qt::AlignTop,
                     line);
        }
        p.restore();
      }
    }
    if (a.takeNumber[i]) {
      if (profile.takePosition == "left" || profile.takePosition == "both")
        p.drawText(QRectF((profile.left - 12) * unitsPerMm, r.top(),
                          10 * unitsPerMm, 20),
                   Qt::AlignLeft, QString::number(a.takeNumber[i]));
      if (profile.takePosition == "right" || profile.takePosition == "both")
        p.drawText(QRectF((210 - profile.right + 3) * unitsPerMm, r.top(),
                          10 * unitsPerMm, 20),
                   Qt::AlignLeft, QString::number(a.takeNumber[i]));
    }
  }
}
bool exportPdf(const Script &s, const Profile &profile, const QString &file,
               QString role, QSet<int> scenes) {
  Script selected = s;
  if (!scenes.isEmpty()) {
    selected.blocks.clear();
    Analysis a(s);
    for (int i = 0; i < s.blocks.size(); ++i)
      if (scenes.contains(a.sceneNumber[i]))
        selected.blocks << s.blocks[i];
  }
  auto d = outputDocument(selected, profile, role);
  Analysis a(selected);
  if (!scenes.isEmpty()) {
    Analysis original(s);
    QHash<QString, int> indices;
    for (int i = 0; i < s.blocks.size(); ++i)
      indices[s.blocks[i].id] = i;
    for (int i = 0; i < selected.blocks.size(); ++i) {
      int source = indices[selected.blocks[i].id];
      a.sceneNumber[i] = original.sceneNumber[source];
      a.takeNumber[i] = original.takeNumber[source];
    }
  }
  QPdfWriter writer(file);
  writer.setPageSize(QPageSize(QPageSize::A4));
  writer.setPageMargins(QMarginsF(0, 0, 0, 0));
  writer.setResolution(1200);
  writer.setTitle("STROMSCRIPT – Hörspiel");
  QPainter painter(&writer);
  if (!painter.isActive())
    return false;
  painter.scale(1200. / 96, 1200. / 96);
  const auto cover =
      s.extras.value("project").toObject().value("cover").toObject();
  if (cover.value("enabled").toBool()) {
    for (auto value : cover.value("items").toArray()) {
      auto item = value.toObject();
      QRectF rect(item["x"].toDouble() * unitsPerMm,
                  item["y"].toDouble() * unitsPerMm,
                  item["width"].toDouble() * unitsPerMm,
                  item["height"].toDouble() * unitsPerMm);
      if (item["type"] == "image") {
        auto src = item["src"].toString();
        if (!src.startsWith("data:image/png;base64,") &&
            !src.startsWith("data:image/jpeg;base64,"))
          continue;
        auto image = QImage::fromData(
            QByteArray::fromBase64(src.mid(src.indexOf(',') + 1).toLatin1()));
        if (image.isNull())
          continue;
        auto size =
            image.size().scaled(rect.size().toSize(), Qt::KeepAspectRatio);
        painter.drawImage(QRectF(rect.center() - QPointF(size.width() / 2.,
                                                         size.height() / 2.),
                                 size),
                          image);
      } else if (item["type"] == "text") {
        QTextDocument text;
        formatCoverText(&text, item);
        text.setTextWidth(rect.width());
        painter.save();
        painter.translate(rect.topLeft());
        painter.setClipRect(QRectF(QPointF(0, 0), rect.size()));
        text.drawContents(&painter, QRectF(QPointF(0, 0), rect.size()));
        painter.restore();
      }
    }
    if (!writer.newPage())
      return false;
  }
  for (int page = 0; page < d->pageCount(); ++page) {
    if (page && !writer.newPage())
      return false;
    painter.save();
    painter.translate(0, -page * d->pageSize().height());
    painter.setClipRect(QRectF(0, page * d->pageSize().height(),
                               d->pageSize().width(), d->pageSize().height()));
    QAbstractTextDocumentLayout::PaintContext ctx;
    ctx.clip = QRectF(0, page * d->pageSize().height(), d->pageSize().width(),
                      d->pageSize().height());
    d->documentLayout()->draw(&painter, ctx);
    decorate(painter, d.get(), selected, profile, a, page);
    painter.restore();
  }
  return painter.end();
}

QStringList castLines(const QString &text, double width, const QFont &font) {
  QStringList out;
  if (text.isEmpty())
    return out;
  QTextLayout layout(text.toUpper(), font);
  QTextOption option;
  option.setWrapMode(QTextOption::WrapAtWordBoundaryOrAnywhere);
  layout.setTextOption(option);
  layout.beginLayout();
  while (true) {
    auto line = layout.createLine();
    if (!line.isValid())
      break;
    line.setLineWidth(width);
    out << text.toUpper().mid(line.textStart(), line.textLength()).trimmed();
  }
  layout.endLayout();
  return out;
}
void prepareCast(QTextDocument *d, const Script &s, const Profile &p,
                 const Analysis *derived) {
  std::unique_ptr<Analysis> owned;
  if (!derived) {
    owned = std::make_unique<Analysis>(s);
    derived = owned.get();
  }
  const auto &a = *derived;
  int i = 0;
  for (auto b = d->begin(); b.isValid() && i < s.blocks.size();
       b = b.next(), ++i)
    if (s.blocks[i].kind == Scene) {
      QFont font("Courier Prime");
      font.setPixelSize(16);
      double margin =
          p.cast && !a.cast[i].isEmpty()
              ? castLines("BESETZUNG: " + a.cast[i].join(", "),
                          (210 - p.left - p.right) * unitsPerMm, font)
                            .size() *
                        16 +
                    10.6667
              : 0;
      if (margin > 0 && b.next().isValid())
        margin += b.next().blockFormat().topMargin();
      if (b.blockFormat().bottomMargin() != margin) {
        auto f = b.blockFormat();
        f.setBottomMargin(margin);
        QTextCursor(b).setBlockFormat(f);
      }
    }
}

bool bohemianAvailable(const QString &family) {
  auto raw = QRawFont::fromFont(QFont(family));
  if (!family.contains("Bohemian Typewriter", Qt::CaseInsensitive) ||
      !raw.familyName().contains("Bohemian Typewriter", Qt::CaseInsensitive))
    return false;
  for (QChar c : QString("ÄÖÜäöüß"))
    if (!raw.supportsCharacter(c))
      return false;
  return true;
}
