#pragma once
#include "document.h"
#include <QtWidgets>
void loadFonts();
class Editor : public QTextEdit {
public:
  explicit Editor(QWidget *parent = nullptr);
  static Kind kind(QTextBlock b);
  void change(Kind k);
  void restore(const Script &s);
  Script snapshot();
  void scale(int percent);
  void setHeading(const QString &family);
  void emphasis(bool bold);
  QListWidget *choices;
  void suggest();
  void dismiss();

protected:
  void resizeEvent(QResizeEvent *) override;
  void paintEvent(QPaintEvent *) override;
  void keyPressEvent(QKeyEvent *) override;
  QMimeData *createMimeDataFromSelection() const override;
  void insertFromMimeData(const QMimeData *) override;
  bool canInsertFromMimeData(const QMimeData *m) const override {
    return m->hasText();
  }

private:
  QHash<QString, QString> roles;
  QSyntaxHighlighter *highlighter;
  int zoom = 100;
  void paper();
  QTextBlockFormat style(Kind k, QString id = uid()) const;
  void acceptRole(bool advance);
  void advance(QTextCursor &c);
};
