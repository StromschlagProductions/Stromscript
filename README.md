# STROMSCRIPT · 0.1 DEV
Audio Drama Writing Studio von Stromschlag Productions

Ein lokaler Hörspieleditor für Windows x64. Mit dem Szenentitel beginnen und mit Enter über Handlung und Rolle zum ersten Dialog wechseln. Tab übernimmt Vorschläge. F11 blendet die Arbeitsoberfläche aus.

[Startanleitung](START.txt) · [Schreibregeln](docs/EDITOR_BEHAVIOR.md) · [Bauen und testen](docs/TESTING.md) · [Entwicklungsauftrag](docs/AUFTRAG.md)

## Entwicklung

C++17, Qt 6.5 oder neuer mit Widgets und Test, CMake ab 3.21. Qt muss für CMake auffindbar sein.

```sh
cmake -S . -B build
cmake --build build --config Release
ctest --test-dir build -C Release --output-on-failure
```

Qt wird dynamisch eingebunden (LGPLv3). [Courier Prime](https://github.com/google/fonts/tree/main/ofl/courierprime) ist mit allen vier unveränderten Schnitten eingebettet ([SIL OFL 1.1](fonts/OFL.txt)). Die beigefügten Lizenztexte gelten für Drittkomponenten. Die allgemeine Lizenzentscheidung für STROMSCRIPT steht aus.

## Einblicke

![Schreibansicht](docs/bilder/Schreibansicht.png)

[Rollenvorschläge](docs/bilder/Rollen.png) · [Szenen](docs/bilder/Navigator.png) · [Fokus](docs/bilder/Fokus.png) · [Layout](docs/bilder/Layout.png)

[Anforderungen](docs/REQUIREMENTS.md) · [Architektur](docs/ARCHITECTURE.md) · [Dateiformat](docs/FILE_FORMAT.md) · [UX](docs/UX_PRINCIPLES.md) · [Masterplan](docs/MASTERPLAN.md) · [Roadmap](docs/ROADMAP.md) · [Ergebnis](docs/ERGEBNIS.md)
