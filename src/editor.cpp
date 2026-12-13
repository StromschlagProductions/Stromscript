#include "editor.h"
namespace {
const QString mime = "application/x-stromscript-v1";
QTextCharFormat character(const Run &r) {
  QTextCharFormat f;
  if (r.bold)
    f.setFontWeight(QFont::Bold);
  if (r.italic)
    f.setFontItalic(true);
  return f;
}
constexpr int Type = QTextFormat::UserProperty + 1, Identity = Type + 1;
class ScriptStyle : public QSyntaxHighlighter {
public:
  using QSyntaxHighlighter::QSyntaxHighlighter;
  QString family;
  void highlightBlock(const QString &text) override {
    QTextCharFormat f;
    auto k = Editor::kind(currentBlock());
    if (k == Scene) {
      f.setFontWeight(QFont::Bold);
      if (!family.isEmpty())
        f.setFontFamilies({family});
    } else if (k == Direction || k == Note)
      f.setFontItalic(true);
    else
      return;
    setFormat(0, text.size(), f);
  }
};
constexpr double mm = 96.0 / 25.4;
} // namespace
void loadFonts() {
  for (auto face : {"Regular", "Italic", "Bold", "BoldItalic"})
    if (QFontDatabase::addApplicationFont(
            QString(":/fonts/CourierPrime-%1.ttf").arg(face)) < 0)
      qFatal("Courier Prime fehlt");
}
Editor::Editor(QWidget *parent) : QTextEdit(parent) {
  setAcceptRichText(false);
  highlighter = new ScriptStyle(document());
  setFrameShape(QFrame::NoFrame);
  setVerticalScrollBarPolicy(Qt::ScrollBarAlwaysOn);
  setLineWrapMode(FixedPixelWidth);
  setStyleSheet("QTextEdit {background:#fff; "
                "color:#202023;selection-background-color:#b9d9df;selection-"
                "color:black;}");
  choices = new QListWidget(viewport());
  choices->setFocusPolicy(Qt::NoFocus);
  choices->setStyleSheet(
      "QListWidget{background:white;border:1px solid "
      "#aebec1;color:#37484d;padding:3px;font:14px 'Courier Prime'} "
      "QListWidget::item{padding:5px} "
      "QListWidget::item:selected{background:#e2eeee;color:#16625f}");
  dismiss();
  connect(choices, &QListWidget::itemClicked, this,
          [this] { acceptRole(false); });
  connect(this, &QTextEdit::cursorPositionChanged, this, &Editor::dismiss);
  connect(verticalScrollBar(), &QScrollBar::valueChanged, this,
          &Editor::dismiss);
  scale(100);
  restore({});
}
Kind Editor::kind(QTextBlock b) {
  return Kind(b.blockFormat().intProperty(Type));
}
QTextBlockFormat Editor::style(Kind k, QString id) const {
  QTextBlockFormat f;
  f.setProperty(Type, int(k));
  f.setProperty(Identity, id);
  f.setTopMargin(k == Scene                        ? 22
                 : k == Role                       ? 15
                 : k == Dialogue || k == Direction ? 0
                                                   : 10);
  f.setLineHeight(108, QTextBlockFormat::ProportionalHeight);
  if (k == Role)
    f.setAlignment(Qt::AlignCenter);
  if (k == Transition)
    f.setAlignment(Qt::AlignRight);
  double inset = k == Direction ? 36 : k == Dialogue ? 23 : 0;
  f.setLeftMargin(inset * mm);
  f.setRightMargin(inset * mm);
  return f;
}
void Editor::change(Kind k) {
  auto c = textCursor();
  auto b = document()->findBlock(c.selectionStart());
  int end = qMax(c.selectionStart(), c.selectionEnd() - 1);
  c.beginEditBlock();
  while (b.isValid() && b.position() <= end) {
    QTextCursor(b).setBlockFormat(
        style(k, b.blockFormat().stringProperty(Identity)));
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
void Editor::restore(const Script &s) {
  dismiss();
  setUndoRedoEnabled(false);
  clear();
  document()->setDocumentMargin(24 * mm);
  roles = s.roles;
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
}
Script Editor::snapshot() {
  Script s;
  for (auto b = document()->begin(); b.isValid(); b = b.next()) {
    Paragraph p{kind(b), b.blockFormat().stringProperty(Identity), {}};
    for (auto it = b.begin(); !it.atEnd(); ++it) {
      auto a = it.fragment();
      auto f = a.charFormat();
      p.runs.append(
          Run{a.text(), f.fontWeight() >= QFont::Bold, f.fontItalic()});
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
  return s;
}
void Editor::scale(int percent) {
  zoom = qBound(70, percent, 180);
  QFont font("Courier Prime");
  font.setPixelSize(qRound(16 * zoom / 100.));
  document()->setDefaultFont(font);

  setLineWrapColumnOrWidth(qRound(210 * mm * zoom / 100.));
  paper();
  ensureCursorVisible();
}
void Editor::paper() {
  document()->setPageSize(
      {double(lineWrapColumnOrWidth()), 297 * mm * zoom / 100.});
  viewport()->update();
}
void Editor::resizeEvent(QResizeEvent *e) {
  QTextEdit::resizeEvent(e);
  paper();
}
void Editor::setHeading(const QString &family) {
  static_cast<ScriptStyle *>(highlighter)->family = family;
  highlighter->rehighlight();
}
void Editor::paintEvent(QPaintEvent *e) {

  QTextEdit::paintEvent(e);
  QPainter p(viewport());
  int h = qRound(document()->pageSize().height());
  if (h <= 0)
    return;
  int offset = verticalScrollBar()->value();
  p.setPen(QColor("#858b90"));
  p.setFont(document()->defaultFont());
  for (int i = offset / h; i * h < offset + viewport()->height(); ++i) {
    int y = qRound(i * document()->pageSize().height()) - offset;
    if (i)
      p.fillRect(0, y - 5, viewport()->width(), 10, QColor("#dadee1"));
    p.drawText(lineWrapColumnOrWidth() - int(document()->documentMargin()) -
                   horizontalScrollBar()->value() - 28,
               y + 45, QString::number(i + 1) + ".");
  }
}
void Editor::advance(QTextCursor &c) {
  c.removeSelectedText();
  auto k = kind(c.block());
  if (c.block().text().isEmpty())
    c.setBlockFormat(
        style(rules[k].tab, c.blockFormat().stringProperty(Identity)));
  else
    c.insertBlock(style(c.atBlockEnd() ? rules[k].enter : k),
                  QTextCharFormat());
}
void Editor::dismiss() { choices->hide(); }
void Editor::suggest() {
  dismiss();
  auto c = textCursor();
  if (kind(c.block()) != Role || c.hasSelection() || !c.atBlockEnd())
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
  if (local.size() > 1)
    local.swapItemsAt(0, 1);
  here = true;
  for (auto b = c.block().next(); b.isValid(); b = b.next())
    collect(b);
  choices->clear();
  for (auto &n : local + other)
    if (key(n).startsWith(prefix) && key(n) != prefix)
      choices->addItem(n);
  if (!choices->count())
    return;
  choices->setCurrentRow(0);
  choices->resize(230,
                  12 + qMin(5, choices->count()) * choices->sizeHintForRow(0));
  auto r = cursorRect();
  int y = r.bottom() + 4;
  if (y + choices->height() > viewport()->height())
    y = r.top() - choices->height() - 4;
  choices->move(qBound(0, r.left() - 15, qMax(0, viewport()->width() - 230)),
                qMax(0, y));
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
void Editor::keyPressEvent(QKeyEvent *e) {
  int k = e->key();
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
    if (k == Qt::Key_Tab ||
        (enter && textCursor().block().text().isEmpty() && !e->modifiers())) {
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
    auto type = kind(c.block());
    change(k == Qt::Key_Tab ? rules[type].tab
                            : Kind((type + Count - 1) % Count));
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
  QTextEdit::keyPressEvent(e);
  if ((!e->text().isEmpty() && e->text()[0].isPrint()) ||
      k == Qt::Key_Backspace)
    suggest();
}
QMimeData *Editor::createMimeDataFromSelection() const {
  auto data = new QMimeData;
  auto c = textCursor();
  data->setText(c.selection().toPlainText());
  Script part;
  // Copy only selected fragments. New identities never alias the source
  // paragraphs.
  for (auto b = document()->findBlock(c.selectionStart());
       b.isValid() && b.position() <= c.selectionEnd(); b = b.next()) {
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
                        f.fontWeight() >= QFont::Bold, f.fontItalic()});
    }
    if (p.kind == Role)
      part.roles[key(p.text())] = uid();
    part.blocks.append(p);
  }
  data->setData(mime, part.json());
  return data;
}
void Editor::insertFromMimeData(const QMimeData *m) {
  auto c = textCursor();
  c.beginEditBlock();
  c.removeSelectedText();
  Script part;
  if (m->hasFormat(mime) && part.parse(m->data(mime)).isEmpty()) {
    bool first = true;
    for (const auto &p : std::as_const(part.blocks)) {
      if (!first)
        c.insertBlock(style(p.kind), QTextCharFormat());
      else if (c.block().text().isEmpty())
        c.setBlockFormat(
            style(p.kind, c.blockFormat().stringProperty(Identity)));
      for (const auto &r : p.runs)
        c.insertText(r.text, character(r));
      first = false;
    }
    c.endEditBlock();
    setTextCursor(c);
    return;
  }
  auto lines = m->text()
                   .replace("\r\n", "\n")
                   .replace('\r', '\n')
                   .replace(QChar::ParagraphSeparator, '\n')
                   .split('\n');
  for (qsizetype i = 0; i < lines.size(); ++i) {
    if (i)
      c.insertBlock(style(kind(c.block())));
    c.insertText(lines[i]);
  }
  c.endEditBlock();
  setTextCursor(c);
}
