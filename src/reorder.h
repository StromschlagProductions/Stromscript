#pragma once
#include <QtWidgets>
class SceneList : public QListWidget {
  QString moving;
  int dropY = -1;

public:
  using QListWidget::QListWidget;
  std::function<void(QString, QString)> moved;

protected:
  void dragMoveEvent(QDragMoveEvent *event) override {
    QListWidget::dragMoveEvent(event);
    if (event->source() != this) {
      event->ignore();
      return;
    }
    auto target = itemAt(event->position().toPoint());
    dropY = target
                ? (event->position().y() > visualItemRect(target).center().y()
                       ? visualItemRect(target).bottom()
                       : visualItemRect(target).top())
                : viewport()->height() - 1;
    event->acceptProposedAction();
    viewport()->update();
  }
  void paintEvent(QPaintEvent *event) override {
    QListWidget::paintEvent(event);
    if (dropY >= 0) {
      QPainter p(viewport());
      p.setPen(QPen(QColor("#46545A"), 2));
      p.drawLine(0, dropY, viewport()->width(), dropY);
    }
  }

  void startDrag(Qt::DropActions actions) override {
    if (!currentItem())
      return;
    moving = currentItem()->data(Qt::UserRole + 4).toString();
    QDrag drag(this);drag.setMimeData(model()->mimeData(selectedIndexes()));drag.setPixmap(viewport()->grab(visualItemRect(currentItem())));drag.exec(Qt::MoveAction,Qt::MoveAction);
    moving.clear();
    dropY = -1;
    viewport()->update();
  }
  void dropEvent(QDropEvent *event) override {
    if (event->source() != this || moving.isEmpty()) {
      event->ignore();
      return;
    }
    auto item = itemAt(event->position().toPoint());
    if (item && event->position().y() > visualItemRect(item).center().y())
      item = this->item(row(item) + 1);
    const auto before =
        item ? item->data(Qt::UserRole + 4).toString() : QString();
    event->acceptProposedAction();
    if (moved)
      moved(moving, before);
  }
};
class RoleTable : public QTableWidget {
  QString moving;

public:
  RoleTable(QWidget *p = nullptr) : QTableWidget(p) {
    setSelectionBehavior(SelectRows);
    setSelectionMode(SingleSelection);
    setEditTriggers(NoEditTriggers);
    setDragEnabled(true);
    setAcceptDrops(true);
    setDragDropMode(InternalMove);
    setDragDropOverwriteMode(false);
    setDropIndicatorShown(true);
    setAutoScroll(true);
    setAutoScrollMargin(32);
  }
  std::function<void(QString, QString)> moved;

protected:
  void startDrag(Qt::DropActions actions) override {
    if (currentRow() < 0)
      return;
    moving = item(currentRow(), 0)->data(Qt::UserRole).toString();
    QDrag drag(this);drag.setMimeData(model()->mimeData(selectedIndexes()));drag.setPixmap(viewport()->grab(visualItemRect(item(currentRow(),0)).united(visualItemRect(item(currentRow(),columnCount()-1)))));drag.exec(Qt::MoveAction,Qt::MoveAction);
    moving.clear();
  }
  void dropEvent(QDropEvent *event) override {
    if (event->source() != this || moving.isEmpty()) {
      event->ignore();
      return;
    }
    int row = rowAt(event->position().toPoint().y());
    if (row >= 0 &&
        event->position().y() > visualItemRect(item(row, 0)).center().y())
      ++row;
    auto before = row >= 0 && row < rowCount()
                      ? item(row, 0)->data(Qt::UserRole).toString()
                      : QString();
    event->acceptProposedAction();
    if (moved)
      moved(moving, before);
  }
};
