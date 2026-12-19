#pragma once
#ifdef Q_OS_WIN
#include <qt_windows.h>
// Read only the explicitly selected installed face. No paths or general file
// access. GetTextFace rejects GDI substitution. Never writes font bytes to disk.
static QByteArray installedFont(const QString &family,bool bold,bool italic){
  if(family!="Arial"&&family!="Times New Roman")return {};
  HDC dc=CreateCompatibleDC(nullptr);if(!dc)return {};
  LOGFONTW spec={};spec.lfHeight=-16;spec.lfWeight=bold?FW_BOLD:FW_NORMAL;spec.lfItalic=italic;spec.lfCharSet=DEFAULT_CHARSET;
  family.toWCharArray(spec.lfFaceName);spec.lfFaceName[family.size()]=0;
  HFONT font=CreateFontIndirectW(&spec);const auto previous=SelectObject(dc,font);
  wchar_t selected[LF_FACESIZE]={};GetTextFaceW(dc,LF_FACESIZE,selected);
  QByteArray bytes;
  if(QString::fromWCharArray(selected).compare(family,Qt::CaseInsensitive)==0){
    const DWORD size=GetFontData(dc,0,0,nullptr,0);
    if(size!=GDI_ERROR&&size>0&&size<=15000000){bytes.resize(size);if(GetFontData(dc,0,0,bytes.data(),size)!=size)bytes.clear();}
  }
  SelectObject(dc,previous);DeleteObject(font);DeleteDC(dc);return bytes;
}
#endif
static bool hasOriginalStyle(const QString &family,bool bold,bool italic){
  for(const auto &style:QFontDatabase::styles(family))if(QFontDatabase::bold(family,style)==bold&&QFontDatabase::italic(family,style)==italic)return true;
  return false;
}
