#pragma once
#include "zoomview.h"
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
  QSplitter *splitter;
  QString path, query;
  QComboBox *element;
  QComboBox *profileSelector = nullptr;
  void useProfile(Profile p);
  QToolBar *bar;
  QAction *nav;
  QLabel *position, *magnification;
  QTimer refresh;
  int zoom = 150;
  ZoomView *canvas;
  QSpinBox *zoomInput;
  void output(int mode);
  void reports();
  void profileOptions();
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
