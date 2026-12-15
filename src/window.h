#pragma once
#include "drive_client.h"
#include "zoomview.h"
class DriveController;
class Window : public QMainWindow {
  friend class DriveController;

public:
  Window(DriveHttp testTransport = {});
  ~Window() override;
  Editor *edit;
  QListWidget *scenes;
  void navigate(int row);
  void focusMode();
  void indexScenes();
  QString backup();
  QString recovery;
  void recover();
  void newDocument(const Script &script = {}, QString file = {});
  void load(QString file, bool recovered = false);
  QString copyTo(QString file);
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
  DriveController *drive = nullptr;
  QSettings settings;
  QTimer localSave;
  bool workspace05 = false;
  QSplitter *splitter;
  struct SceneProjection {
    int pages = 1;
    QVector<QPair<int, int>> ranges;
    QVector<QVector<QPair<int, int>>> lines;
  };
  std::unique_ptr<QTextDocument> statusProjection;
  std::shared_ptr<SceneProjection> sceneProjection;
  QThread *sceneWorker = nullptr;
  quint64 sceneGeneration = 0;
  QStringList sceneIdentities;
  void refreshScenes();
  void drawScenes(const Script &script);
  QString path, query, workspaceFileName;
  QComboBox *element;
  QComboBox *profileSelector = nullptr;
  void useProfile(Profile p);
  QToolBar *bar;
  QAction *nav;
  QAction *continuousAction = nullptr;
  QLabel *position, *magnification, *localStatus, *syncLabel, *fallbackStatus,
      *storageSummary, *accountLabel06 = nullptr, *projectLocation06 = nullptr;
  QWidget *toolbarHost;
  void message(QString text, int timeout = 0);
  void updateStorageStatus();
  QTimer refresh;
  int zoom = 150;
  ZoomView *canvas;
  QComboBox *zoomInput;
  void output(int mode);
  void reports();
  void profileOptions();
  void pageOptions();
  bool focused = false;
  void updateState();
  void setZoom(int v);
  bool save(bool as = false);
  void openDialog();
  void recentDialog();
  void rememberRecent();
  void downloadCopy();
  bool leave();
  void font(QString file);
  void search();
  void title();
};
