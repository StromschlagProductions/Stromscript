#pragma once
#include "cover.h"
#include "editor.h"
class ZoomView : public QGraphicsView {
public:
  Editor *editor;
  std::function<void(int)> zoomChanged;
  int percent = 150;
  bool coverVisible = true;
  bool fitting = false;
  QGraphicsRectItem *coverItem = nullptr;
  ZoomView(Editor *e) : editor(e) {
    auto s = new QGraphicsScene(this);
    setScene(s);
    s->addWidget(e);
    e->document()->setProperty("viewPageGap", 22.);
    e->setVerticalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
    e->setHorizontalScrollBarPolicy(Qt::ScrollBarAlwaysOff);
    e->setStyleSheet(e->styleSheet() + "QTextEdit {border:0;padding:0;}");
    configurePage(e->document(), e->profile);
    connect(e->document()->documentLayout(),
            &QAbstractTextDocumentLayout::documentSizeChanged, this, [this] {
              if (!fitting)
                fitEditor();
            });
    setFrameShape(QFrame::NoFrame);
    setBackgroundBrush(QColor("#E8EAEC"));
    setAlignment(Qt::AlignHCenter | Qt::AlignTop);
    setRenderHint(QPainter::Antialiasing);
    connect(e, &QTextEdit::cursorPositionChanged, this, [this] {
      if (auto proxy = editor->graphicsProxyWidget())
        ensureVisible(proxy->mapRectToScene(editor->cursorRect().translated(
                          editor->viewport()->pos())),
                      25, 10);
    });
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
    auto d = editor->document();
    const auto size = d->documentLayout()->documentSize();
    const double height = editor->continuous
                              ? size.height()
                              : d->pageCount() * d->pageSize().height() - 22.;
    editor->resize(qCeil(210 * unitsPerMm), qMax(1, qCeil(height)));
    refreshCover();
    fitting = false;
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
    double offset = visible ? 297 * unitsPerMm + 22 : 0;
    if (auto proxy = editor->graphicsProxyWidget())
      proxy->setPos(0, offset);
    scene()->setSceneRect(0, 0, editor->width(), offset + editor->height());
  }

protected:
  void resizeEvent(QResizeEvent *e) override {
    QGraphicsView::resizeEvent(e);
    fitEditor();
  }
  void wheelEvent(QWheelEvent *e) override {
    if (e->modifiers() & Qt::ControlModifier) {
      if (zoomChanged)
        zoomChanged(percent + (e->angleDelta().y() > 0 ? 5 : -5));
      e->accept();
    } else
      QGraphicsView::wheelEvent(e);
  }
};
