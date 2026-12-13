#pragma once
#include "editor.h"
class ZoomView : public QGraphicsView {
public:
  Editor *editor;
  std::function<void(int)> zoomChanged;
  int percent = 150;
  ZoomView(Editor *e) : editor(e) {
    auto s = new QGraphicsScene(this);
    setScene(s);
    s->addWidget(e);
    setFrameShape(QFrame::NoFrame);
    setBackgroundBrush(QColor("#d4d5d7"));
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
    scene()->setSceneRect(editor->geometry());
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
