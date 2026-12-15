#include "editor.h"
#include "appearance.h"
#include "contracts.h"
#include "import.h"
namespace {
const QString mime = "application/x-stromscript-v1";
QTextCharFormat character(const Run &r) {
  QTextCharFormat f;
  f.setFontWeight(r.bold ? QFont::Bold : QFont::Normal);
  f.setFontItalic(r.italic);
  f.setFontUnderline(r.underline);
  return f;
}
constexpr int Type = QTextFormat::UserProperty + 1, Identity = Type + 1;
class ScriptStyle : public QSyntaxHighlighter {
public:
  using QSyntaxHighlighter::QSyntaxHighlighter;
  Profile profile;
  QJsonObject colors;
  void highlightBlock(const QString &text) override {
    QTextCharFormat f;
    auto k = Editor::kind(currentBlock());
    const auto defaultColors = studioContract()["elementColors"].toArray();
    f.setForeground(
        QColor(colors.value(QString::number(k))
                   .toString(defaultColors[int(k)].toString("#000000"))));
    if (k == Scene) {
      f.setFontWeight(profile.compact ? QFont::Normal : QFont::Bold);
      f.setFontUnderline(true);
      f.setFontCapitalization(QFont::AllUppercase);
      if (profile.compact || profile.name == "Hybrid") {
        if (!profile.heading.isEmpty())
          f.setFontFamilies({QFontDatabase::families().contains(profile.heading)
                                 ? profile.heading
                                 : QString("Courier Prime")});
        f.setProperty(QTextFormat::FontPixelSize, 18.6667);
      }
    } else if (k == Role) {
      f.setFontCapitalization(QFont::AllUppercase);
      f.setFontWeight(QFont::Bold);
      f.setForeground(Qt::black);
      f.setFontFamilies({"Courier Prime"});
    } else if (k == Direction || k == Note)
      f.setFontItalic(true);
    setFormat(0, text.size(), f);
  }
};
constexpr double mm = 96.0 / 25.4;
void placeChoices(Editor *editor, QListWidget *choices) {
  auto r = editor->cursorRect();
  auto pos = editor->viewport()->mapToGlobal(r.bottomLeft() + QPoint(0, 4));
  auto bounds = editor->screen()->availableGeometry().adjusted(8, 8, -8, -8);
  if (pos.y() + choices->height() > bounds.bottom())
    pos.setY(editor->viewport()->mapToGlobal(r.topLeft()).y() -
             choices->height() - 4);
  choices->move(
      qBound(bounds.left(), pos.x(),
             qMax(bounds.left(), bounds.right() - choices->width())),
      qBound(bounds.top(), pos.y(),
             qMax(bounds.top(), bounds.bottom() - choices->height())));
}
} // namespace
void loadFonts() {
  if (QFontDatabase::addApplicationFont(":/fonts/Selawik-Bold.ttf") < 0)
    qFatal("Selawik Bold fehlt");
  for (auto face : {"Regular", "Italic", "Bold", "BoldItalic"})
    if (QFontDatabase::addApplicationFont(
            QString(":/fonts/CourierPrime-%1.ttf").arg(face)) < 0)
      qFatal("Courier Prime fehlt");
}
Editor::Editor(QWidget *parent) : QTextEdit(parent) {
  QFont scriptFont("Courier Prime");
  scriptFont.setPixelSize(16);
  setFont(scriptFont);
  setAcceptRichText(false);
  highlighter = new ScriptStyle(document());
  setFrameShape(QFrame::NoFrame);
  setVerticalScrollBarPolicy(Qt::ScrollBarAlwaysOn);
  setLineWrapMode(FixedPixelWidth);
  setStyleSheet("QTextEdit {background:#fff; "
                "color:#202023;selection-background-color:#b9d9df;selection-"
                "color:black;}");
  choices = new QListWidget;
  choices->setWindowFlags(Qt::ToolTip | Qt::FramelessWindowHint);
  choices->setAttribute(Qt::WA_ShowWithoutActivating);
  connect(this, &QObject::destroyed, choices, &QObject::deleteLater);
  choices->setFocusPolicy(Qt::NoFocus);
  choices->setObjectName("suggestions");
  dismiss();
  connect(choices, &QListWidget::itemClicked, this,
          [this] { acceptRole(false); });
  connect(this, &QTextEdit::cursorPositionChanged, this, &Editor::dismiss);
  connect(verticalScrollBar(), &QScrollBar::valueChanged, this,
          &Editor::dismiss);
  setLineWrapColumnOrWidth(qRound(210 * mm));
  restore({});
  auto timer = new QTimer(this);
  timer->setSingleShot(true);
  connect(this, &QTextEdit::textChanged, timer, [timer] { timer->start(120); });
  connect(timer, &QTimer::timeout, this, [this] {
    // Undo restores its own projection. Never destroy the remaining redo stack
    // by creating fresh automatic layout commands after history navigation.
    if (!document()->isRedoAvailable())
      reflow();
  });
  connect(this, &QTextEdit::cursorPositionChanged, this,
          [this] { typingOperation = 0; });
}
Kind Editor::kind(QTextBlock b) {
  return Kind(b.blockFormat().intProperty(Type));
}
QTextBlockFormat Editor::style(Kind k, QString id) const {
  auto f = paragraphStyle(k, profile, id);
  return f;
}
void Editor::applyProfile(Profile p) {
  auto cursor = textCursor();
  bool modified = document()->isModified();
  profile = p;
  missingFont = false;
  setReadOnly(missingFont);
  static_cast<ScriptStyle *>(highlighter)->profile = p;
  // Layout properties are excluded from snapshot and never change source text.
  QTextCursor c(document());
  c.beginEditBlock();
  for (auto b = document()->begin(); b.isValid(); b = b.next()) {
    auto f = style(kind(b), b.blockFormat().stringProperty(Identity));
    f.setProperty(QTextFormat::UserProperty + 40,
                  b.blockFormat().property(QTextFormat::UserProperty + 40));
    QTextCursor(b).setBlockFormat(f);
  }
  configurePage(document(), profile);
  c.endEditBlock();
  highlighter->rehighlight();
  document()->setModified(modified);
  setTextCursor(cursor);
  reflow();
  viewport()->update();
}

void Editor::reflow() {
  const auto source = snapshot();
  const auto &derived = contentAnalysis();
  bool modified = document()->isModified();
  QSignalBlocker blocker(document());
  QTextCursor c(document());
  c.joinPreviousEditBlock();
  for (auto b = document()->begin(); b.isValid(); b = b.next())
    if (b.blockFormat().boolProperty(QTextFormat::UserProperty + 3)) {
      auto f = b.blockFormat();
      f.setPageBreakPolicy(QTextFormat::PageBreak_Auto);
      f.clearProperty(QTextFormat::UserProperty + 3);
      QTextCursor(b).setBlockFormat(f);
    }
  for (auto b = document()->begin(); b.isValid(); b = b.next()) {
    auto f = b.blockFormat();
    auto before = f.alignment();
    applyAlignment(
        f, f.property(QTextFormat::UserProperty + 40).value<QJsonObject>());
    if (before != f.alignment())
      QTextCursor(b).setBlockFormat(f);
  }
  prepareCast(document(), source, profile, &derived);
  if (!continuous)
    paginate(document(), profile, source);
  paper();
  c.endEditBlock();
  // Reflow changes only derived block geometry, never the serialized content.
  // Keep the same semantic snapshot/analysis across this layout-only revision.
  cachedRevision = document()->revision();
  document()->setModified(modified);
  viewport()->update();
}
void Editor::change(Kind k) {
  auto c = textCursor();
  auto b = document()->findBlock(c.selectionStart());
  int end = qMax(c.selectionStart(), c.selectionEnd() - 1);
  c.beginEditBlock();
  while (b.isValid() && b.position() <= end) {
    auto f = style(k, b.blockFormat().stringProperty(Identity));
    f.setProperty(QTextFormat::UserProperty + 40,
                  b.blockFormat().property(QTextFormat::UserProperty + 40));
    QTextCursor(b).setBlockFormat(f);
    b = b.next();
  }
  c.endEditBlock();
  dismiss();
  setFocus();
}
void Editor::emphasis(bool bold) {
  QTextCharFormat f;
  if (bold)
    f.setFontWeight(fontWeight() >= QFont::Bold ? QFont::Normal : QFont::Bold);
  else
    f.setFontItalic(!fontItalic());
  mergeCurrentCharFormat(f);
}
void Editor::underline() {
  auto f = currentCharFormat();
  f.setFontUnderline(!f.fontUnderline());
  mergeCurrentCharFormat(f);
}
void Editor::align(QString alignment) {
  auto c = textCursor();
  const int end = qMax(c.selectionStart(), c.selectionEnd() - 1);
  auto block = document()->findBlock(c.selectionStart());
  c.beginEditBlock();
  while (block.isValid() && block.position() <= end) {
    auto f = block.blockFormat();
    auto extra =
        f.property(QTextFormat::UserProperty + 40).value<QJsonObject>();
    if (alignment == "default")
      extra.remove("alignment");
    else
      extra["alignment"] = alignment;
    f.setProperty(QTextFormat::UserProperty + 40, extra);
    applyAlignment(f, extra);
    QTextCursor(block).setBlockFormat(f);
    block = block.next();
  }
  c.endEditBlock();
  setFocus();
}
void Editor::restore(const Script &s) {
  cachedRevision = -1;
  dismiss();
  setUndoRedoEnabled(false);
  clear();
  configurePage(document(), profile);
  extras = s.extras;
  sourceVersion = s.version;
  refreshStyles();
  roles = s.roles;
  const auto registry = extras.value("project").toObject()["roles"].toObject();
  for (auto it = registry.begin(); it != registry.end(); ++it)
    if (!roles.contains(key(it.value().toObject()["name"].toString())))
      roles[key(it.value().toObject()["name"].toString())] = it.key();
  speakers = s.speakers;
  QTextCursor c(document());
  auto rows = s.blocks;
  if (rows.isEmpty())
    rows.append(Paragraph{});
  c.beginEditBlock();
  bool first = true;
  for (auto &b : std::as_const(rows)) {
    if (first)
      c.setBlockFormat(style(b.kind, b.id));
    else
      c.insertBlock(style(b.kind, b.id), QTextCharFormat());
    auto format = c.blockFormat();
    format.setProperty(QTextFormat::UserProperty + 40, b.extras);
    c.setBlockFormat(format);
    first = false;
    for (auto &r : b.runs) {
      c.insertText(r.text, character(r));
    }
  }
  c.endEditBlock();
  setUndoRedoEnabled(true);
  moveCursor(QTextCursor::Start);
  document()->setModified(false);
  paper();
  reflow();
}
Script Editor::snapshot() {
  if (cachedRevision == document()->revision() && cachedExtras == extras &&
      cachedSpeakers == speakers)
    return cachedSnapshot;
  const auto registryBefore =
      extras.value("project").toObject()["roles"].toObject();
  for (auto it = registryBefore.begin(); it != registryBefore.end(); ++it) {
    const auto name = key(it.value().toObject()["name"].toString());
    if (!roles.contains(name))
      roles[name] = it.key();
  }
  Script s;
  s.blocks.reserve(document()->blockCount());
  s.extras = extras;
  s.version = sourceVersion;
  s.speakers = speakers;
  for (auto b = document()->begin(); b.isValid(); b = b.next()) {
    Paragraph p{kind(b), b.blockFormat().stringProperty(Identity), {}};
    p.extras = b.blockFormat()
                   .property(QTextFormat::UserProperty + 40)
                   .value<QJsonObject>();
    for (auto it = b.begin(); !it.atEnd(); ++it) {
      auto a = it.fragment();
      auto f = a.charFormat();
      p.runs.append(Run{a.text(), f.fontWeight() >= QFont::Bold, f.fontItalic(),
                        f.fontUnderline()});
    }
    if (p.kind == Role) {
      auto name = key(p.text());
      if (!name.isEmpty()) {
        if (!roles.contains(name))
          roles[name] = uid();
        s.roles[name] = roles[name];
      }
    }
    s.blocks.append(p);
  }
  auto project = extras.value("project").toObject(),
       registry = project.value("roles").toObject();
  QSet<QString> seen;
  for (const auto &b : s.blocks)
    if (b.kind == Role) {
      auto id = s.roles.value(key(b.text()));
      if (registry.contains(id) && !seen.contains(id)) {
        auto info = registry[id].toObject();
        info["name"] = b.text();
        registry[id] = info;
        seen.insert(id);
      }
    }
  if (project.contains("roles")) {
    project["roles"] = registry;
    extras["project"] = project;
    s.extras = extras;
  }
  cachedSnapshot = s;
  cachedRevision = document()->revision();
  cachedExtras = extras;
  cachedSpeakers = speakers;
  snapshotSerial++;
  return s;
}
const Analysis &Editor::contentAnalysis() {
  const auto source = snapshot();
  if (!cachedAnalysis || analysisSerial != snapshotSerial) {
    cachedAnalysis = std::make_unique<Analysis>(source);
    analysisSerial = snapshotSerial;
  }
  return *cachedAnalysis;
}
int Editor::wordCount() {
  const auto source = snapshot();
  if (wordsSerial != snapshotSerial) {
    cachedWords = countScriptWords(source);
    wordsSerial = snapshotSerial;
  }
  return cachedWords;
}
void Editor::scale(int percent) { viewZoom = percent; }
void Editor::wheelEvent(QWheelEvent *e) {
  if (e->modifiers() & Qt::ControlModifier) {
    if (zoomHandler)
      zoomHandler(
          adjacentScriptZoom(viewZoom, e->angleDelta().y() > 0 ? 1 : -1));
    e->accept();
    return;
  }
  QTextEdit::wheelEvent(e);
}
void Editor::paper() {
  const auto gap =
      continuous ? 0. : document()->property("viewPageGap").toDouble();
  auto root = document()->rootFrame()->frameFormat();
  const auto bottom = profile.bottom * mm + gap;
  if (!qFuzzyCompare(root.bottomMargin() + 1, bottom + 1)) {
    root.setBottomMargin(bottom);
    document()->rootFrame()->setFrameFormat(root);
  }
  document()->setPageSize({210 * mm, continuous ? -1. : 297 * mm + gap});
  viewport()->update();
}
void Editor::resizeEvent(QResizeEvent *e) {
  QTextEdit::resizeEvent(e);
  paper();
}
void Editor::setHeading(const QString &family) {
  profile.heading = family;
  missingFont = false;
  setReadOnly(missingFont);
  static_cast<ScriptStyle *>(highlighter)->profile = profile;
  highlighter->rehighlight();
  reflow();
  viewport()->update();
}
void Editor::setContinuous(bool enabled) {
  continuous = enabled;
  paper();
  reflow();
  viewport()->update();
}
void Editor::paintEvent(QPaintEvent *e) {
  if (missingFont) {
    QPainter painter(viewport());
    painter.fillRect(viewport()->rect(), Qt::white);
    painter.setPen(QColor("#14272D"));
    painter.drawText(viewport()->rect().adjusted(40, 40, -40, -40),
                     Qt::AlignTop | Qt::TextWordWrap,
                     "KADAITCHA benötigt Bohemian Typewriter mit deutschen "
                     "Umlauten. Originalschrift unter Werkzeuge lokal laden "
                     "oder CALVARIA Classic wählen.");
    return;
  }
  QTextEdit::paintEvent(e);
  auto s = snapshot();
  const auto &a = contentAnalysis();
  const QRectF visible(0, verticalScrollBar()->value(), viewport()->width(),
                       viewport()->height());
  QPainter p(viewport());
  p.translate(-horizontalScrollBar()->value(), -verticalScrollBar()->value());
  if (continuous) {
    decorate(p, document(), s, profile, a, 0, true, visible);
    return;
  }
  double h = document()->pageSize().height();
  const auto gap = document()->property("viewPageGap").toDouble();
  int first = verticalScrollBar()->value() / h;
  for (int page = first;
       page * h < verticalScrollBar()->value() + viewport()->height(); ++page) {
    if (page) {
      if (gap > 0)
        p.fillRect(QRectF(0, page * h - gap, 210 * mm, gap), QColor("#E8EAEC"));
    }
    decorate(p, document(), s, profile, a, page, false, visible);
  }
}
void Editor::advance(QTextCursor &c) {
  c.removeSelectedText();
  auto k = kind(c.block());
  if (c.block().text().isEmpty())
    c.setBlockFormat(
        style(rules[k].enter, c.blockFormat().stringProperty(Identity)));
  else
    c.insertBlock(style(c.atBlockEnd() ? rules[k].enter : k),
                  QTextCharFormat());
}
void Editor::dismiss() { choices->hide(); }
void Editor::suggest() {
  dismiss();
  auto c = textCursor();
  if (c.hasSelection() || !c.atBlockEnd())
    return;
  if (kind(c.block()) == Scene) {
    QStringList scenes;
    for (auto b = document()->begin(); b.isValid(); b = b.next())
      if (kind(b) == Scene)
        scenes << b.text();
    choices->clear();
    choices->addItems(sceneSuggestions(c.block().text(), scenes));
    if (choices->count()) {
      choices->setCurrentRow(0);
      choices->resize(qMin(screen()->availableGeometry().width() - 16,
                           qMax(qRound(240 * uiScale() / 100.),
                                choices->sizeHintForColumn(0) + 32)),
                      12 + qMin(6, choices->count()) *
                               choices->sizeHintForRow(0));
      placeChoices(this, choices);
      choices->show();
    }
    return;
  }
  if (kind(c.block()) != Role)
    return;
  auto prefix = key(c.block().text());
  QStringList local, other;
  QSet<QString> seen;
  bool here = true;
  auto collect = [&](QTextBlock b) {
    if (kind(b) == Scene)
      here = false;
    if (kind(b) != Role)
      return;
    auto name = b.text().simplified(), n = key(name);
    if (n.isEmpty() || seen.contains(n))
      return;
    seen.insert(n);
    (here ? local : other).append(name);
  };
  for (auto b = c.block().previous(); b.isValid(); b = b.previous())
    collect(b);
  here = false;
  for (auto b = c.block().next(); b.isValid(); b = b.next())
    collect(b);
  choices->clear();
  const auto registry = extras.value("project").toObject()["roles"].toObject();
  for (auto it = registry.begin(); it != registry.end(); ++it) {
    auto name = it.value().toObject()["name"].toString();
    if (!seen.contains(key(name))) {
      other << name;
      seen.insert(key(name));
      roles[key(name)] = it.key();
    }
  }
  std::reverse(local.begin(), local.end());
  choices->addItems(roleSuggestions(prefix, local, other));
  if (!choices->count())
    return;
  choices->setCurrentRow(0);
  choices->resize(qMin(screen()->availableGeometry().width() - 16,
                       qRound(360 * uiScale() / 100.)),
                  12 + qMin(5, choices->count()) * choices->sizeHintForRow(0));
  placeChoices(this, choices);
  choices->show();
}
void Editor::acceptRole(bool next) {
  if (!choices->currentItem())
    return;
  QString name = choices->currentItem()->text();
  dismiss();
  auto c = textCursor();
  c.beginEditBlock();
  c.movePosition(QTextCursor::StartOfBlock, QTextCursor::KeepAnchor);
  c.insertText(name);
  if (next)
    advance(c);
  c.endEditBlock();
  setTextCursor(c);
}
void Editor::inputMethodEvent(QInputMethodEvent *event) {
  compositionActive = !event->preeditString().isEmpty();
  dismiss();
  auto cursor = textCursor();
  const bool committed =
      !event->commitString().isEmpty() || event->replacementLength();
  if (committed)
    cursor.beginEditBlock();
  QTextEdit::inputMethodEvent(event);
  if (committed)
    cursor.endEditBlock();
  typingOperation = 0;
  if (!compositionActive)
    suggest();
}
void Editor::keyPressEvent(QKeyEvent *e) {
  if (compositionActive) {
    QTextEdit::keyPressEvent(e);
    return;
  }
  if (missingFont)
    return;
  int k = e->key();
  if (e->modifiers() == (Qt::ControlModifier | Qt::ShiftModifier) &&
      k == Qt::Key_C) {
    copyFountain();
    return;
  }
  if (e->modifiers() == (Qt::ControlModifier | Qt::ShiftModifier) &&
      k == Qt::Key_V) {
    pasteMode(true);
    return;
  }
  if (e->modifiers() == (Qt::ControlModifier | Qt::AltModifier) &&
      k == Qt::Key_V) {
    pasteMode(false);
    return;
  }
  bool enter = k == Qt::Key_Return || k == Qt::Key_Enter;
  if (!choices->isHidden()) {
    if (k == Qt::Key_Escape) {
      dismiss();
      return;
    }
    if (k == Qt::Key_Up || k == Qt::Key_Down) {
      int n = choices->count();
      choices->setCurrentRow(
          (choices->currentRow() + (k == Qt::Key_Up ? -1 : 1) + n) % n);
      return;
    }
    if ((k == Qt::Key_Tab && !e->modifiers() && !textCursor().hasSelection()) ||
        (enter && !textCursor().hasSelection() &&
         kind(textCursor().block()) == Role &&
         textCursor().block().text().isEmpty() && !e->modifiers())) {
      acceptRole(enter);
      return;
    }
    if (k != Qt::Key_Shift && k != Qt::Key_Control)
      dismiss();
  }
  auto c = textCursor();
  if (k == Qt::Key_Space && e->modifiers() == Qt::ControlModifier) {
    suggest();
    return;
  }
  if (k == Qt::Key_Tab || k == Qt::Key_Backtab) {
    if (c.hasSelection())
      return;
    auto type = kind(c.block());
    const bool backwards =
        k == Qt::Key_Backtab || (e->modifiers() & Qt::ShiftModifier);
    if (!c.block().text().isEmpty() &&
        (type == Dialogue || type == Role || type == Direction) &&
        (!backwards || type == Dialogue)) {
      c.beginEditBlock();
      c.movePosition(QTextCursor::EndOfBlock);
      c.insertBlock(style(type == Dialogue ? (backwards ? Role : Sound)
                          : type == Role   ? Direction
                                           : Dialogue),
                    QTextCharFormat());
      c.endEditBlock();
      setTextCursor(c);
      ensureCursorVisible();
      if (type == Dialogue && backwards)
        suggest();
    } else
      change(cycleKind(
          type,
          c.block().previous().isValid() ? kind(c.block().previous()) : Count,
          backwards));
    return;
  }
  if (enter) {
    c.beginEditBlock();
    if (e->modifiers() & Qt::ShiftModifier)
      c.insertText(QString(QChar::LineSeparator));
    else
      advance(c);
    c.endEditBlock();
    setTextCursor(c);
    ensureCursorVisible();
    suggest();
    return;
  }
  const int operation = k == Qt::Key_Backspace ? 2
                        : k == Qt::Key_Delete  ? 3
                        : (!e->text().isEmpty() && e->text()[0].isPrint() &&
                           (!e->modifiers().testFlag(Qt::ControlModifier) ||
                            e->modifiers().testFlag(Qt::AltModifier)))
                            ? 1
                        : e->matches(QKeySequence::Cut) ? 4
                                                        : 0;
  if (operation) {
    // Qt's implicit single-character commands cannot be joined by a later
    // layout block. Explicit groups keep typing and its derived page formats
    // in the same undo step; consecutive edits retain normal word grouping.
    const bool join = operation == typingOperation && !c.hasSelection() &&
                      c.position() == typingPosition && typingClock.isValid() &&
                      typingClock.elapsed() < 1000;
    if (join)
      c.joinPreviousEditBlock();
    else
      c.beginEditBlock();
    QTextEdit::keyPressEvent(e);
    c.endEditBlock();
    typingOperation = operation;
    typingPosition = textCursor().position();
    typingClock.restart();
  } else {
    typingOperation = 0;
    QTextEdit::keyPressEvent(e);
  }
  if ((!e->text().isEmpty() && e->text()[0].isPrint()) ||
      k == Qt::Key_Backspace)
    suggest();
}
void Editor::cut() {
  auto cursor = textCursor();
  cursor.beginEditBlock();
  QTextEdit::cut();
  cursor.endEditBlock();
  typingOperation = 0;
}
QMimeData *Editor::createMimeDataFromSelection() const {
  auto data = new QMimeData;
  auto c = textCursor();
  data->setText(c.selection().toPlainText());
  Script part;
  // Copy only selected fragments. New identities never alias the source
  // paragraphs.
  for (auto b = document()->findBlock(c.selectionStart());
       b.isValid() && b.position() < c.selectionEnd(); b = b.next()) {
    Paragraph p;
    p.kind = kind(b);
    for (auto it = b.begin(); !it.atEnd(); ++it) {
      auto a = it.fragment();
      int start = qMax(c.selectionStart(), a.position()),
          end = qMin(c.selectionEnd(), a.position() + a.length());
      if (start >= end)
        continue;
      auto f = a.charFormat();
      p.runs.append(Run{a.text().mid(start - a.position(), end - start),
                        f.fontWeight() >= QFont::Bold, f.fontItalic(),
                        f.fontUnderline()});
    }
    if (p.kind == Role)
      part.roles[key(p.text())] = uid();
    part.blocks.append(p);
  }
  data->setData(mime, part.json());
  QString html = "<div data-stromscript=\"" +
                 QString::fromLatin1(part.json().toBase64()) + "\">";
  for (const auto &p : part.blocks) {
    html += "<p data-kind=\"" + QString::number(p.kind) + "\">";
    for (const auto &r : p.runs) {
      QString t = r.text.toHtmlEscaped();
      t.replace(QChar::LineSeparator, "<br>");
      if (r.bold)
        t = "<b>" + t + "</b>";
      if (r.italic)
        t = "<i>" + t + "</i>";
      if (r.underline)
        t = "<u>" + t + "</u>";
      html += t;
    }
    html += "</p>";
  }
  html += "</div>";
  data->setHtml(html);
  return data;
}
void Editor::insertScript(const Script &part, bool structured) {
  if (isReadOnly() || part.blocks.isEmpty())
    return;
  auto c = textCursor();
  c.beginEditBlock();
  c.removeSelectedText();
  const auto currentKind = kind(c.block());
  const auto format = c.charFormat();
  QTextDocumentFragment tail;
  if (structured) {
    auto rest = c;
    rest.movePosition(QTextCursor::EndOfBlock, QTextCursor::KeepAnchor);
    tail = rest.selection();
    rest.removeSelectedText();
  }
  bool first = true;
  for (const auto &p : part.blocks) {
    if (!first)
      c.insertBlock(style(structured ? p.kind : currentKind),
                    QTextCharFormat());
    else if (structured) {
      if (c.positionInBlock() > 0)
        c.insertBlock(style(p.kind), QTextCharFormat());
      else
        c.setBlockFormat(
            style(p.kind, c.blockFormat().stringProperty(Identity)));
    }
    for (const auto &r : p.runs)
      c.insertText(r.text, character(r));
    first = false;
  }
  if (!tail.isEmpty()) {
    c.insertBlock(style(currentKind), format);
    c.insertFragment(tail);
  }
  c.endEditBlock();
  setTextCursor(c);
  ensureCursorVisible();
  dismiss();
}
void Editor::insertFromMimeData(const QMimeData *m) {
  if (isReadOnly())
    return;
  Script part;
  bool structured = false;
  auto current = kind(textCursor().block());
  QStringList known;
  for (auto b = document()->begin(); b.isValid(); b = b.next())
    if (kind(b) == Role)
      known << b.text();
  const auto registry = extras.value("project").toObject()["roles"].toObject();
  for (auto r : registry)
    known << r.toObject()["name"].toString();
  if (m->hasFormat(mime) && part.parse(m->data(mime)).isEmpty())
    structured = true;
  else if (m->hasHtml()) {
    part = readHtml(m->html(), current, known);
    structured = true;
  } else {
    bool fountainMode = m->text().contains(
        QRegularExpression("^(?:\\.(?!\\.)\\S|@\\S|!(?:Atmo|SFX|Musik|REGIE):)",
                           QRegularExpression::MultilineOption |
                               QRegularExpression::CaseInsensitiveOption));
    part = readText(m->text(), current, known, fountainMode, &structured);
  }
  insertScript(part, structured);
}
void Editor::copyFountain() {
  std::unique_ptr<QMimeData> data(createMimeDataFromSelection());
  Script part;
  if (!part.parse(data->data(mime)).isEmpty())
    return;
  QApplication::clipboard()->setText(richFountain(part));
}
void Editor::pasteMode(bool fountainMode) {
  if (isReadOnly())
    return;
  auto text = QApplication::clipboard()->text();
  auto part = readText(text, kind(textCursor().block()), {}, fountainMode);
  if (!fountainMode) {
    part.blocks.clear();
    text.replace("\r\n", "\n");
    text.replace('\r', '\n');
    for (auto line : text.split('\n'))
      part.blocks.append({kind(textCursor().block()), uid(), {{line}}});
  }
  insertScript(part, fountainMode);
}
void Editor::contextMenuEvent(QContextMenuEvent *event) {
  if (!textCursor().hasSelection())
    setTextCursor(cursorForPosition(event->pos()));
  dismiss();
  // A parent inside the graphics proxy would scale the popup with script zoom.
  QMenu menu;
  auto add = [&](QMenu *m, QString label, auto fn, bool enabled = true) {
    auto a = m->addAction(label);
    a->setEnabled(enabled);
    connect(a, &QAction::triggered, this, fn);
  };
  add(
      &menu, "Ausschneiden", [this] { cut(); },
      textCursor().hasSelection() && !isReadOnly());
  add(&menu, "Kopieren", [this] { copy(); }, textCursor().hasSelection());
  add(&menu, "Einfügen", [this] { paste(); }, !isReadOnly());
  add(
      &menu, "Im aktuellen Format einfügen", [this] { pasteMode(false); },
      !isReadOnly());
  auto f = menu.addMenu("Fountain");
  add(
      f, "Als Fountain kopieren", [this] { copyFountain(); },
      textCursor().hasSelection());
  add(f, "Als Fountain einfügen", [this] { pasteMode(true); }, !isReadOnly());
  auto formats = menu.addMenu("Skriptformat");
  formats->setEnabled(!isReadOnly());
  for (auto k : writingKinds())
    add(formats, rules[k].label, [this, k] { change(k); });
  menu.exec(event->globalPos());
}

void Editor::renameRole(QString id, QString name) {
  auto source = snapshot();
  auto c = textCursor();
  int position = c.position();
  c.beginEditBlock();
  roles[key(name)] = id;
  for (auto b = document()->lastBlock(); b.isValid(); b = b.previous())
    if (kind(b) == Role && source.roles.value(key(b.text())) == id) {
      QTextCursor replace(b);
      replace.setPosition(b.position());
      replace.setPosition(b.position() + b.length() - 1,
                          QTextCursor::KeepAnchor);
      replace.insertText(name);
    }
  c.endEditBlock();
  c.setPosition(qMin(position, document()->characterCount() - 1));
  setTextCursor(c);
}
void Editor::refreshStyles() {
  static_cast<ScriptStyle *>(highlighter)->colors = extras.value("project")
                                                        .toObject()
                                                        .value("layout")
                                                        .toObject()
                                                        .value("colors")
                                                        .toObject();
  highlighter->rehighlight();
  viewport()->update();
}

bool Editor::moveScene(QString id, QString before) {
  if (isReadOnly() || id == before)
    return false;
  auto s = snapshot();
  int start = -1, end = s.blocks.size(),
      dest = before.isEmpty() ? s.blocks.size() : -1;
  for (int i = 0; i < s.blocks.size(); ++i)
    if (s.blocks[i].kind == Scene) {
      if (s.blocks[i].id == id)
        start = i;
      else if (start >= 0 && end == s.blocks.size())
        end = i;
      if (s.blocks[i].id == before)
        dest = i;
    }
  if (start < 0 || dest < 0 || dest == start || dest == end)
    return false;
  auto section = s.blocks.mid(start, end - start);
  s.blocks.remove(start, end - start);
  if (dest > end)
    dest -= end - start;
  for (int i = 0; i < section.size(); ++i)
    s.blocks.insert(dest + i, section[i]);
  auto c = textCursor();
  c.beginEditBlock();
  c.select(QTextCursor::Document);
  c.removeSelectedText();
  int selected = 0;
  bool first = true;
  for (const auto &p : s.blocks) {
    auto f = style(p.kind, p.id);
    f.setProperty(QTextFormat::UserProperty + 40, p.extras);
    if (first)
      c.setBlockFormat(f);
    else
      c.insertBlock(f, QTextCharFormat());
    first = false;
    if (p.id == id)
      selected = c.position();
    for (const auto &r : p.runs)
      c.insertText(r.text, character(r));
  }
  c.endEditBlock();
  c.setPosition(selected);
  setTextCursor(c);
  ensureCursorVisible();
  reflow();
  return true;
}
