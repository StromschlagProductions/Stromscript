#pragma once
#include "editor.h"
class Window : public QMainWindow {
public:
  Window();
  Editor *edit;
  QListWidget *scenes;
  void navigate(int row);
  void focusMode();
  void indexScenes();
  QString backup();
  QString recovery;
  void recover();

protected:
  void closeEvent(QCloseEvent *) override;

private:
  QSettings settings;
  QString path, query;
  QComboBox *element;
  QToolBar *bar;
  QAction *nav;
  QLabel *position, *magnification;
  QTimer refresh;
  int zoom = 100;
  bool focused = false;
  void updateState();
  void setZoom(int v);
  bool save(bool as = false);
  bool leave();
  void load(QString file, bool recovered = false);
  void font(QString file);
  void search();
  void title();
};
