#pragma once
#include "editor.h"
class ZoomView : public QGraphicsView {
public:
  Editor *editor;
  std::function<void(int)> zoomChanged;
  int percent = 150;
  bool coverVisible = true;
  QGraphicsRectItem *coverItem = nullptr;
  ZoomView(Editor *e) : editor(e) {
    auto s = new QGraphicsScene(this);
    setScene(s);
    s->addWidget(e);
    setFrameShape(QFrame::NoFrame);
    setBackgroundBrush(QColor("#E7ECEB"));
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
    editor->resize(814,
                   qMax(180, int(viewport()->height() * 100. / percent) - 4));
    refreshCover();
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
          auto family = item["font"].toString("Courier Prime");
          QFont f(family == "Helvetica"     ? "Arial"
                  : family == "Times Roman" ? "Times New Roman"
                                            : family);
          f.setPixelSize(qRound(item["size"].toDouble(12) * 96. / 72));
          text->setFont(f);
          text->setTextWidth(item["width"].toDouble() * unitsPerMm);
          text->document()->setDocumentMargin(0);
          auto option = text->document()->defaultTextOption();
          option.setAlignment(item["align"] == "center"  ? Qt::AlignHCenter
                              : item["align"] == "right" ? Qt::AlignRight
                                                         : Qt::AlignLeft);
          text->document()->setDefaultTextOption(option);
          graphic = text;
        }
        graphic->setPos(item["x"].toDouble() * unitsPerMm,
                        item["y"].toDouble() * unitsPerMm);
      }
    }
    double offset = visible ? 297 * unitsPerMm + 18 : 0;
    if (auto proxy = editor->graphicsProxyWidget())
      proxy->setPos(0, offset);
    scene()->setSceneRect(0, 0, 814, offset + editor->height());
  }

protected:
  void resizeEvent(QResizeEvent *e) override {
    QGraphicsView::resizeEvent(e);
    fitEditor();
  }
  void wheelEvent(QWheelEvent *e) override {
    if (e->modifiers() & Qt::ControlModifier) {
      if (zoomChanged)
        zoomChanged(percent + (e->angleDelta().y() > 0 ? 10 : -10));
      e->accept();
    } else
      QGraphicsView::wheelEvent(e);
  }
};
