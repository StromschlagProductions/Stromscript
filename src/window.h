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
  void newDocument(const Script &script = {}, QString file = {});
  void switchDocument(int index);
  QString saveWorkspace();
  QTabBar *tabs;

protected:
  void closeEvent(QCloseEvent *) override;

private:
  struct Session {
    Editor *editor;
    ZoomView *view;
    QString file, backup;
    int zoom = 150;
  };
  QList<Session> sessions;
  int currentSession = 0;
  QStackedWidget *pages;
  void connectEditor(Editor *editor);
  void captureSession();
  QSettings settings;
  QSplitter *splitter;
  QSplitter *sidebarSplitter;
  QListWidget *sideKinds, *roleIndex, *locations;
  std::unique_ptr<QTextDocument> statusProjection;
  QString path, query, workspaceFileName;
  QComboBox *element;
  QComboBox *profileSelector = nullptr;
  void useProfile(Profile p);
  QToolBar *bar;
  QAction *nav;
  QAction *continuousAction = nullptr;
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
