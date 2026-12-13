#include "window.h"
int main(int argc, char **argv) {
  QApplication app(argc, argv);
  app.setOrganizationName("Stromschlag Productions");
  app.setApplicationName("Stromscript");
  QTranslator de;
  if (de.load("qtbase_de", QLibraryInfo::path(QLibraryInfo::TranslationsPath)))
    app.installTranslator(&de);
  loadFonts();
  Window w;
  w.show();
  if (app.arguments().contains("--smoke-test"))
    QTimer::singleShot(300, &app, &QApplication::quit);
  else
    w.recover();
  return app.exec();
}
