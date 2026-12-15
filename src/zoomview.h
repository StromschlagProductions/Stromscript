#pragma once
#include "contracts.h"
#include "cover.h"
#include "editor.h"
class ZoomView : public QGraphicsView {
public:
  Editor *editor;
  std::function<void(int)> zoomChanged;
  int percent = 150;
  bool coverVisible = true;
  bool fitting = false;
  bool syncingScroll = false;
  bool followCursor = false;
  int desiredScroll = 0;
  double scriptOffset = 0;
  QScrollBar *documentScroll;
  QTimer fitTimer;
  QGraphicsRectItem *coverItem = nullptr;
  ZoomView(Editor *e) : editor(e) {
    documentScroll = new QScrollBar(Qt::Vertical, this);
    documentScroll->setObjectName("workspace-document-scrollbar");
    documentScroll->setAccessibleName("Skript vertikal scrollen");
    connect(documentScroll, &QAbstractSlider::actionTriggered, this,
            [this] { followCursor = false; });
    connect(documentScroll, &QAbstractSlider::sliderPressed, this,
            [this] { followCursor = false; });
    e->viewport()->installEventFilter(this);
    setVerticalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
    auto s = new QGraphicsScene(this);
    setScene(s);
    s->addWidget(e);
    e->document()->setProperty("viewPageGap", 22.);
    e->setVerticalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
    e->setHorizontalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
    e->setStyleSheet(e->styleSheet() + "QTextEdit {border:0;padding:0;}");
    configurePage(e->document(), e->profile);
    connect(documentScroll, &QScrollBar::valueChanged, this,
            [this](int value) { scrollTo(value); });
    connect(e->verticalScrollBar(), &QScrollBar::valueChanged, this,
            [this](int value) { scrollTo(qRound(scriptOffset) + value); });
    connect(e->verticalScrollBar(), &QScrollBar::rangeChanged, this, [this] {
      if (!syncingScroll)
        fitTimer.start(0);
    });
    fitTimer.setSingleShot(true);
    connect(&fitTimer, &QTimer::timeout, this, [this] { fitEditor(); });
    connect(e->document()->documentLayout(),
            &QAbstractTextDocumentLayout::documentSizeChanged, this,
            [this] { fitTimer.start(0); });
    setFrameShape(QFrame::NoFrame);
    setBackgroundBrush(QColor("#E8EAEC"));
    setAlignment(Qt::AlignHCenter | Qt::AlignTop);
    setRenderHint(QPainter::Antialiasing);
    connect(e, &QTextEdit::cursorPositionChanged, this, [this] {
      if (!syncingScroll) {
        followCursor = true;
        editor->ensureCursorVisible();
        scrollTo(qRound(scriptOffset) + editor->verticalScrollBar()->value());
      }
    });
  }
  QScrollBar *verticalScrollBar() const { return documentScroll; }
  double documentOffset() const { return scriptOffset; }
  void scrollTo(int value) {
    if (syncingScroll)
      return;
    desiredScroll = value;
    syncingScroll = true;
    documentScroll->setValue(value);
    editor->verticalScrollBar()->setValue(
        qMax(0, value - qRound(scriptOffset)));
    QGraphicsView::verticalScrollBar()->setValue(
        qRound(qMin(double(value), scriptOffset) * percent / 100.));
    syncingScroll = false;
  }

  void scaleTo(int n) {
    percent = qBound(50, n, 300);
    editor->viewZoom = percent;
    resetTransform();
    QGraphicsView::scale(percent / 100., percent / 100.);
    fitEditor();
  }
  void fitEditor() {
    if (fitting)
      return;
    fitting = true;
    syncingScroll = true;
    const auto viewportBefore = viewport()->size();
    const int requested = desiredScroll;
    const int visible = qMax(1, int(viewport()->height() * 100. / percent));
    editor->resize(qCeil(210 * unitsPerMm), visible);
    refreshCover();
    auto d = editor->document();
    const auto actual = d->documentLayout()->documentSize().height();
    const double height =
        editor->continuous
            ? actual
            : qMax(actual, d->pageCount() * d->pageSize().height() - 22.);
    const int maximum = qMax(0, qCeil(scriptOffset + height - visible));
    editor->verticalScrollBar()->setRange(0, qMax(0, qCeil(height - visible)));
    editor->verticalScrollBar()->setPageStep(visible);
    QGraphicsView::verticalScrollBar()->setRange(
        0, qCeil(scriptOffset * percent / 100.));
    documentScroll->setRange(0, maximum);
    documentScroll->setPageStep(visible);
    documentScroll->setSingleStep(16);
    const int extent = qMax(16, documentScroll->sizeHint().width());
    documentScroll->setVisible(maximum > 0);
    setViewportMargins(0, 0, maximum > 0 ? extent : 0, 0);
    documentScroll->setGeometry(viewport()->geometry().right() + 1,
                                viewport()->geometry().top(), extent,
                                viewport()->height());
    syncingScroll = false;
    fitting = false;
    scrollTo(qBound(0, requested, maximum));
    if (followCursor && editor->hasFocus()) {
      editor->ensureCursorVisible();
      scrollTo(qRound(scriptOffset) + editor->verticalScrollBar()->value());
    }
    if (viewport()->size() != viewportBefore)
      fitTimer.start(0);
  }

  void refreshCover() {
    if (coverItem) {
      delete coverItem;
      coverItem = nullptr;
    }
    auto cover =
        editor->extras.value("project").toObject().value("cover").toObject();
    const bool visible = coverVisible && cover.value("enabled").toBool();
    if (visible) {
      coverItem =
          scene()->addRect(QRectF(0, 0, 210 * unitsPerMm, 297 * unitsPerMm),
                           QPen(Qt::NoPen), QBrush(Qt::white));
      for (auto value : cover.value("items").toArray()) {
        auto item = value.toObject();
        QGraphicsItem *graphic = nullptr;
        if (item["type"] == "image") {
          auto src = item["src"].toString();
          auto pix = QPixmap::fromImage(QImage::fromData(QByteArray::fromBase64(
              src.mid(src.indexOf(',') + 1).toLatin1())));
          double width = item["width"].toDouble() * unitsPerMm,
                 height = item["height"].toDouble() * unitsPerMm;
          auto scaled =
              pix.scaled(qRound(width), qRound(height), Qt::KeepAspectRatio,
                         Qt::SmoothTransformation);
          auto box =
              new QGraphicsRectItem(QRectF(0, 0, width, height), coverItem);
          box->setPen(QPen(Qt::NoPen));
          auto image = new QGraphicsPixmapItem(scaled, box);
          image->setPos((width - scaled.width()) / 2,
                        (height - scaled.height()) / 2);
          graphic = box;
        } else {
          auto text = new QGraphicsTextItem(item["text"].toString(), coverItem);
          formatCoverText(text->document(), item);
          text->setTextWidth(item["width"].toDouble() * unitsPerMm);
          graphic = text;
        }
        graphic->setPos(item["x"].toDouble() * unitsPerMm,
                        item["y"].toDouble() * unitsPerMm);
      }
    }
    scriptOffset = visible ? 297 * unitsPerMm + 22 : 0;
    const auto offset = scriptOffset;
    if (auto proxy = editor->graphicsProxyWidget())
      proxy->setPos(0, offset);
    scene()->setSceneRect(0, 0, editor->width(), offset + editor->height());
    if (!fitting)
      fitTimer.start(0);
  }

protected:
  bool eventFilter(QObject *object, QEvent *event) override {
    if (object == editor->viewport() && event->type() == QEvent::Wheel)
      followCursor = false;
    return QGraphicsView::eventFilter(object, event);
  }
  void resizeEvent(QResizeEvent *e) override {
    QGraphicsView::resizeEvent(e);
    fitEditor();
  }
  void wheelEvent(QWheelEvent *e) override {
    if (e->modifiers() & Qt::ControlModifier) {
      if (zoomChanged)
        zoomChanged(
            adjacentScriptZoom(percent, e->angleDelta().y() > 0 ? 1 : -1));
      e->accept();
    } else {
      followCursor = false;
      QApplication::sendEvent(documentScroll, e);
    }
  }
};
