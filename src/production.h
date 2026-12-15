#pragma once
#include "document.h"
#include <QtWidgets>
struct Profile {
  QString name = "CALVARIA Classic";
  double top = 24.8, bottom = 22.6, left = 29.9, right = 29.9;
  double role = 63.5, dialogLeft = 33, dialogRight = 25.4, directionLeft = 50,
         directionRight = 30;
  bool compact = false, cast = true, takesLeft = false;
  QString takePosition = "both";
  QString heading;
  QJsonObject json() const;
  static Profile fromJson(QJsonObject o);
  static Profile preset(int n);
};
QJsonObject layoutForProfile(const Profile &profile, QJsonObject layout = {});
Profile profileForProject(QJsonObject layout, Profile fallback = {});
struct Take {
  int block, scene, number;
  QString role;
  int words = 0;
  double speech = 0;
};
struct Analysis {
  QVector<Take> takes;
  QVector<int> sceneNumber, takeNumber;
  QVector<QStringList> cast;
  QVector<double> start, duration;
  double speech = 0, total = 0;
  explicit Analysis(const Script &s);
  double at(const Script &s, int block, int offset) const;
  QString report(const Script &s) const;
};
int countScriptWords(const Script &s);
QString clockText(double seconds);
constexpr double unitsPerMm = 96.0 / 25.4;
QTextBlockFormat paragraphStyle(Kind kind, const Profile &p, QString id = {});
void applyAlignment(QTextBlockFormat &format, const QJsonObject &extras);
void configurePage(QTextDocument *d, const Profile &p);
void paginate(QTextDocument *d, const Profile &p, const Script &source);
void decorate(QPainter &p, QTextDocument *d, const Script &s,
              const Profile &profile, const Analysis &a, int page,
              bool continuous = false, QRectF visible = {});
bool exportPdf(const Script &s, const Profile &p, const QString &file,
               QString role = {}, QSet<int> scenes = {});
std::unique_ptr<QTextDocument> outputDocument(const Script &s, const Profile &p,
                                              QString role = {});

QStringList castLines(const QString &text, double width, const QFont &font);
void prepareCast(QTextDocument *d, const Script &s, const Profile &p,
                 const Analysis *derived = nullptr);

bool bohemianAvailable(const QString &family);
