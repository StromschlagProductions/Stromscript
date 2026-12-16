#pragma once
#include <QtWidgets>
#include <QTextLayout>
// Independent QTextLayout on an actual native widget, compared to the opaque
// QImage paint target. Same original fonts, point sizes and physical scale.
struct ReferenceWidget : QWidget {
  double factor=1;
  QJsonArray runs;
  void paintEvent(QPaintEvent *) override {
    QPainter painter(this); painter.fillRect(rect(),Qt::white); painter.scale(factor,factor);
    for (const auto value:runs) {
      const auto run=value.toObject(); QFont font("Courier Prime");font.setPointSizeF(run["points"].toDouble(12));font.setBold(run["bold"].toBool());font.setItalic(run["italic"].toBool());font.setUnderline(run["underline"].toBool());
      QTextLayout text(run["text"].toString(),font,painter.device());text.beginLayout();auto line=text.createLine();line.setLineWidth(100000);text.endLayout();
      painter.setPen(QColor(run["color"].toString()));text.draw(&painter,QPointF(run["x"].toDouble(),run["y"].toDouble()-line.ascent()));
    }
  }
};
static int referenceProbe(QApplication &app,const QString &directory) {
  QDir().mkpath(directory);QJsonArray results;
  for (const double zoom:{1.25,1.5}) {
    ReferenceWidget widget;widget.factor=zoom;widget.setWindowFlags(Qt::FramelessWindowHint);widget.resize(qMin(900,app.primaryScreen()->availableGeometry().width()-40),qMin(420,app.primaryScreen()->availableGeometry().height()-40));widget.move(20,20);widget.setAttribute(Qt::WA_OpaquePaintEvent);
    for (int i=0;i<5;i++) widget.runs.append(QJsonObject{{"text",i==4?"BESETZUNG: MARA, JONAS  (FORTS.)":"Hamburgefonstiv ÄÖÜäöüß 0123456789"},{"x",20},{"y",35+i*42},{"points",12},{"bold",i==1||i==3||i==4},{"italic",i==2||i==3},{"underline",i==1},{"color",i==4?"#0000cc":"#000000"}});
    widget.show();app.processEvents();
    QEventLoop loop;QTimer::singleShot(150,&loop,&QEventLoop::quit);loop.exec();
    const double dpr=widget.devicePixelRatioF();
    auto actual=widget.screen()->grabWindow(widget.winId()).toImage().convertToFormat(QImage::Format_RGB32);
    QImage expected(actual.size(),QImage::Format_RGB32);expected.setDotsPerMeterX(qRound(96/.0254));expected.setDotsPerMeterY(qRound(96/.0254));expected.fill(Qt::white);
    {QPainter painter(&expected);painter.scale(zoom*dpr,zoom*dpr);
      for(const auto value:widget.runs){const auto r=value.toObject();QFont font("Courier Prime");font.setPointSizeF(12);font.setBold(r["bold"].toBool());font.setItalic(r["italic"].toBool());font.setUnderline(r["underline"].toBool());painter.setFont(font);painter.setPen(QColor(r["color"].toString()));QTextLayout text(r["text"].toString(),font,painter.device());text.beginLayout();auto line=text.createLine();line.setLineWidth(100000);text.endLayout();text.draw(&painter,QPointF(r["x"].toDouble(),r["y"].toDouble()-line.ascent()));}}
    int differences=0,maxDelta=0,minX=actual.width(),minY=actual.height(),maxX=-1,maxY=-1;for(int y=0;y<actual.height();y++)for(int x=0;x<actual.width();x++){const auto a=actual.pixel(x,y),b=expected.pixel(x,y);const int delta=qMax(qAbs(qRed(a)-qRed(b)),qMax(qAbs(qGreen(a)-qGreen(b)),qAbs(qBlue(a)-qBlue(b))));if(delta){differences++;minX=qMin(minX,x);minY=qMin(minY,y);maxX=qMax(maxX,x);maxY=qMax(maxY,y);maxDelta=qMax(maxDelta,delta);}}
    const auto suffix=QString::number(qRound(zoom*100));actual.save(directory+"/qt-widget-"+suffix+".png");expected.save(directory+"/opaque-image-"+suffix+".png");
    results.append(QJsonObject{{"zoom",zoom},{"dpr",dpr},{"differentPixels",differences},{"differenceBounds",QJsonArray{minX,minY,maxX,maxY}},{"maxChannelDelta",maxDelta},{"width",actual.width()},{"height",actual.height()}});
    widget.close();
  }
  QFile report(directory+"/reference.json");report.open(QIODevice::WriteOnly);report.write(QJsonDocument(results).toJson());
  for(const auto value:results)if(value.toObject()["differentPixels"].toInt()!=0)return 9;
  return 0;
}
