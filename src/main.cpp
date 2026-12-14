#include "appearance.h"
#include "ui_proof.h"
#include "window.h"
int main(int argc, char **argv) {
#ifdef Q_OS_WIN
  if (!qEnvironmentVariableIsSet("QT_QPA_PLATFORM"))
    qputenv("QT_QPA_PLATFORM", "windows:fontengine=freetype");
#endif
  QApplication app(argc, argv);
  app.setOrganizationName("Stromschlag Productions");
  app.setApplicationName("Stromscript");
  const int proof = app.arguments().indexOf("--ui-proof");
  if (proof >= 0) {
    QStandardPaths::setTestModeEnabled(true);
    app.setApplicationName("StromscriptUiProof");
    if (proof + 1 < app.arguments().size()) {
      const auto local =
          QDir(app.arguments()[proof + 1]).absoluteFilePath(".local");
      QDir().mkpath(local);
      QSettings::setDefaultFormat(QSettings::IniFormat);
      QSettings::setPath(QSettings::IniFormat, QSettings::UserScope, local);
      QSettings().clear();
      QSettings().setValue(
          "workspaceFile04",
          QDir(local).filePath("workspace-" + uid() + ".json"));
    }
  }
  installAppearance();
  QTranslator de;
  if (de.load("qt_de", app.applicationDirPath() + "/translations") ||
      de.load("qtbase_de", QLibraryInfo::path(QLibraryInfo::TranslationsPath)))
    app.installTranslator(&de);
  auto data =
      QStandardPaths::writableLocation(QStandardPaths::AppLocalDataLocation);
  QDir().mkpath(data);
  QLockFile instance(data + "/desktop.lock");
  if (proof < 0 && !instance.tryLock(0)) {
    QMessageBox::information(nullptr, "STROMSCRIPT",
                             "STROMSCRIPT ist bereits geöffnet. Dokumente im "
                             "bestehenden Fenster öffnen.");
    return 0;
  }
  loadFonts();
  Window w;
  w.show();
  if (proof >= 0 && proof + 1 < app.arguments().size()) {
    QTimer::singleShot(0, &w,
                       [&] { runUiProof(w, app.arguments()[proof + 1]); });
  } else if (app.arguments().contains("--smoke-test")) {
    QDialogButtonBox buttons(QDialogButtonBox::Cancel);
    if (buttons.button(QDialogButtonBox::Cancel)->text().remove('&') !=
        "Abbrechen")
      return 2;
    QTimer::singleShot(300, &app, &QApplication::quit);
  } else
    w.recover();
  return app.exec();
}
