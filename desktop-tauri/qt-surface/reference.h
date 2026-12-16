#pragma once
#include <QtWidgets>
#include <QTextLayout>
#include <iostream>
// Diagnostic only. Compares saved synthetic captures at their physical size;
// never resizes, smooths, thresholds or changes either raster.
static int compareImages(const QString &left,const QString &right){
  QImage leftImage(left),rightImage(right);if(leftImage.isNull()||rightImage.isNull()||leftImage.size()!=rightImage.size())return 10;
  auto onWhite=[](const QImage &source){QImage result(source.size(),QImage::Format_RGB32);result.fill(Qt::white);QPainter p(&result);p.drawImage(0,0,source);return result;};
  const auto a=onWhite(leftImage),b=onWhite(rightImage);
  qint64 different=0;int delta=0;
  for(int y=0;y<a.height();y++)for(int x=0;x<a.width();x++){
    const auto p=a.pixel(x,y),q=b.pixel(x,y);const int d=qMax(qAbs(qRed(p)-qRed(q)),qMax(qAbs(qGreen(p)-qGreen(q)),qAbs(qBlue(p)-qBlue(q))));
    if(d){different++;delta=qMax(delta,d);}
  }
  std::cout<<QJsonDocument(QJsonObject{{"differentPixels",double(different)},{"maxChannelDelta",delta},{"width",a.width()},{"height",a.height()}}).toJson(QJsonDocument::Compact).constData()<<std::endl;
  return different?11:0;
}
// Independent QTextLayout on an actual native widget, compared to the opaque
// QImage paint target. Same original fonts, point sizes and physical scale.
struct ReferenceWidget : QWidget {
  double factor=1;bool useDesign=true;
  QJsonArray runs;
  void paintEvent(QPaintEvent *) override {
    QPainter painter(this); painter.fillRect(rect(),Qt::white); painter.scale(factor,factor);
    for (const auto value:runs) {
      const auto run=value.toObject(); QFont font("Courier Prime");font.setPointSizeF(run["points"].toDouble(12));font.setBold(run["bold"].toBool());font.setItalic(run["italic"].toBool());font.setUnderline(run["underline"].toBool());
      if(useDesign)font=originalLayoutFont(font);
      QTextLayout text(run["text"].toString(),font,painter.device());QTextOption option;option.setUseDesignMetrics(useDesign);text.setTextOption(option);text.beginLayout();auto line=text.createLine();line.setLineWidth(100000);text.endLayout();
      painter.setPen(QColor(run["color"].toString()));text.draw(&painter,QPointF(run["x"].toDouble(),run["y"].toDouble()-line.ascent()));
    }
  }
};
static int referenceProbe(QApplication &app,const QString &directory) {
  QDir().mkpath(directory);QJsonArray results;
  QImage metricDevice(100,50,QImage::Format_RGB32);metricDevice.setDotsPerMeterX(qRound(96/.0254));metricDevice.setDotsPerMeterY(qRound(96/.0254));
  QFont metricFont("Courier Prime");metricFont.setPointSizeF(12);
  const auto hintedAdvance=QFontMetricsF(metricFont).horizontalAdvance("MMMMMMMMMM");
  metricFont=originalLayoutFont(metricFont);if(metricFont.family()!="Courier Prime")return 13;
  QTextLayout metric("MMMMMMMMMM",metricFont,&metricDevice);QTextOption design;design.setUseDesignMetrics(true);metric.setTextOption(design);metric.beginLayout();auto metricLine=metric.createLine();metricLine.setLineWidth(100000);metric.endLayout();
  // Original hmtx advance: 1228 / 2048 em. Confirms original 12-pt
  // positioning instead of GDI's rounded 10px screen advance at 96dpi.
  const auto advance=metricLine.horizontalAdvance();
  std::cout<<"ORIGINAL_FONT_ADVANCE "<<advance<<" hinted "<<hintedAdvance<<" expected "<<10.*16.*1228./2048.<<std::endl;
  if(qAbs(advance-10.*16.*1228./2048.)>.1)return 12;
  for(const bool glyphs:{false,true})for (const double zoom:{1.25,1.5,1.5625,1.875,2.25}) {
    ReferenceWidget widget;widget.factor=zoom;widget.useDesign=!glyphs;widget.setWindowFlags(Qt::FramelessWindowHint);widget.resize(qMin(900,app.primaryScreen()->availableGeometry().width()-40),qMin(420,app.primaryScreen()->availableGeometry().height()-40));widget.move(20,20);widget.setAttribute(Qt::WA_OpaquePaintEvent);
    for (int i=0;i<5;i++) widget.runs.append(QJsonObject{{"text",i==4?"BESETZUNG: MARA, JONAS  (FORTS.)":"Hamburgefonstiv ÄÖÜäöüß 0123456789"},{"x",20},{"y",35+i*36},{"points",12},{"bold",i==1||i==3||i==4},{"italic",i==2||i==3},{"underline",i==1},{"color",i==4?"#0000cc":"#000000"}});
    if(glyphs){const auto rows=widget.runs;widget.runs={};for(const auto value:rows){const auto row=value.toObject();const auto text=row["text"].toString();for(int index=0;index<text.size();index++){auto one=row;one["text"]=QString(text[index]);one["x"]=20+index*12;one["underline"]=false;widget.runs.append(one);}}}
    widget.show();app.processEvents();
    QEventLoop loop;QTimer::singleShot(150,&loop,&QEventLoop::quit);loop.exec();
    const double dpr=widget.devicePixelRatioF();
    auto actual=widget.screen()->grabWindow(widget.winId()).toImage().convertToFormat(QImage::Format_RGB32);
    QImage expected(actual.size(),QImage::Format_RGB32);expected.setDotsPerMeterX(qRound(96/.0254));expected.setDotsPerMeterY(qRound(96/.0254));expected.fill(Qt::white);
    {QPainter painter(&expected);painter.scale(zoom*dpr,zoom*dpr);
      for(const auto value:widget.runs){const auto r=value.toObject();QFont font("Courier Prime");font.setPointSizeF(12);font.setBold(r["bold"].toBool());font.setItalic(r["italic"].toBool());font.setUnderline(r["underline"].toBool());font=originalLayoutFont(font);painter.setFont(font);painter.setPen(QColor(r["color"].toString()));QTextLayout text(r["text"].toString(),font,painter.device());QTextOption option;option.setUseDesignMetrics(true);text.setTextOption(option);text.beginLayout();auto line=text.createLine();line.setLineWidth(100000);text.endLayout();text.draw(&painter,QPointF(r["x"].toDouble(),r["y"].toDouble()-line.ascent()));}}
    auto rgba=expected.convertToFormat(QImage::Format_RGBA8888);
    for(int y=0;y<rgba.height();y++){auto row=reinterpret_cast<quint32*>(rgba.scanLine(y));for(int x=0;x<rgba.width();x++)if(row[x]==0xffffffffu)row[x]=0x00ffffffu;}
    expected.fill(Qt::white);{QPainter painter(&expected);painter.drawImage(0,0,rgba);}
    int differences=0,maxDelta=0,minX=actual.width(),minY=actual.height(),maxX=-1,maxY=-1;for(int y=0;y<actual.height();y++)for(int x=0;x<actual.width();x++){const auto a=actual.pixel(x,y),b=expected.pixel(x,y);const int delta=qMax(qAbs(qRed(a)-qRed(b)),qMax(qAbs(qGreen(a)-qGreen(b)),qAbs(qBlue(a)-qBlue(b))));if(delta){differences++;minX=qMin(minX,x);minY=qMin(minY,y);maxX=qMax(maxX,x);maxY=qMax(maxY,y);maxDelta=qMax(maxDelta,delta);}}
    const auto suffix=(glyphs?"glyphs-":"lines-")+QString::number(qRound(zoom*100));actual.save(directory+"/qt-widget-"+suffix+".png");expected.save(directory+"/opaque-image-"+suffix+".png");
    results.append(QJsonObject{{"mode",glyphs?"original-single-glyph":"font-design-layout"},{"zoom",zoom},{"dpr",dpr},{"differentPixels",differences},{"differenceBounds",QJsonArray{minX,minY,maxX,maxY}},{"maxChannelDelta",maxDelta},{"width",actual.width()},{"height",actual.height()}});
    widget.close();
  }
  QFile report(directory+"/reference.json");report.open(QIODevice::WriteOnly);report.write(QJsonDocument(results).toJson());
  for(const auto value:results)if(value.toObject()["differentPixels"].toInt()!=0)return 9;
  return 0;
}
