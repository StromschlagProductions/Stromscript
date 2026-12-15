#pragma once
#include "production.h"
#include <QtWidgets>
void loadFonts();
class Editor : public QTextEdit {
public:
  explicit Editor(QWidget *parent = nullptr);
  static Kind kind(QTextBlock b);
  void change(Kind k);
  void restore(const Script &s);
  Script snapshot();
  const Analysis &contentAnalysis();
  int wordCount();
  void scale(int percent);
  std::function<void(int)> zoomHandler;
  int viewZoom = 150;
  Profile profile;
  QHash<QString, QString> speakers;
  QJsonObject extras;
  int sourceVersion = 1;
  bool continuous = false;
  bool missingFont = false;
  void setContinuous(bool enabled);
  void renameRole(QString id, QString name);
  bool moveScene(QString id, QString before = {});
  void refreshStyles();
  void applyProfile(Profile p);
  void reflow();
  void setHeading(const QString &family);
  void emphasis(bool bold);
  void underline();
  void align(QString alignment);
  void copyFountain();
  void cut();
  void pasteMode(bool fountainMode);
  void insertScript(const Script &part, bool structured = true);
  QListWidget *choices;
  void suggest();
  void dismiss();

protected:
  void wheelEvent(QWheelEvent *) override;
  void resizeEvent(QResizeEvent *) override;
  void paintEvent(QPaintEvent *) override;
  void keyPressEvent(QKeyEvent *) override;
  void inputMethodEvent(QInputMethodEvent *) override;
  void contextMenuEvent(QContextMenuEvent *) override;
  QMimeData *createMimeDataFromSelection() const override;
  void insertFromMimeData(const QMimeData *) override;
  bool canInsertFromMimeData(const QMimeData *m) const override {
    return m->hasText();
  }

private:
  Script cachedSnapshot;
  QJsonObject cachedExtras;
  QHash<QString, QString> cachedSpeakers;
  int cachedRevision = -1, snapshotSerial = 0, analysisSerial = -1,
      wordsSerial = -1, cachedWords = 0;
  std::unique_ptr<Analysis> cachedAnalysis;
  QHash<QString, QString> roles;
  QSyntaxHighlighter *highlighter;
  int zoom = 100;
  bool compositionActive = false;
  int typingOperation = 0, typingPosition = -1;
  QElapsedTimer typingClock;
  void paper();
  QTextBlockFormat style(Kind k, QString id = uid()) const;
  void acceptRole(bool advance);
  void advance(QTextCursor &c);
};
