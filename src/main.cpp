#include "window.h"
int main(int argc, char **argv) {
#ifdef Q_OS_WIN
  if (!qEnvironmentVariableIsSet("QT_QPA_PLATFORM"))
    qputenv("QT_QPA_PLATFORM", "windows:fontengine=freetype");
#endif
  QApplication app(argc, argv);
  app.setOrganizationName("Stromschlag Productions");
  app.setApplicationName("Stromscript");
  QTranslator de;
  if (de.load("qt_de", app.applicationDirPath() + "/translations") ||
      de.load("qtbase_de", QLibraryInfo::path(QLibraryInfo::TranslationsPath)))
    app.installTranslator(&de);
  loadFonts();
  Window w;
  w.show();
  if (app.arguments().contains("--smoke-test")) {
    QDialogButtonBox buttons(QDialogButtonBox::Cancel);
    if (buttons.button(QDialogButtonBox::Cancel)->text().remove('&') !=
        "Abbrechen")
      return 2;
    QTimer::singleShot(300, &app, &QApplication::quit);
  } else
    w.recover();
  return app.exec();
}
