# STROMSCRIPT 0.6.2 DEV · Drive-Speicherkorrektur

0.6.2 behebt die Abhängigkeit von einem im Browser fehlenden v3-ETag-Header. Bestehende aktuelle Dateien werden mit dem dokumentierten v2-JSON-ETag und einem einzelnen bedingten Multipart-PUT aktualisiert. Der Konfliktschutz bleibt bestehen. Projektidentitäten, Drive-Zuordnungen, lokale Sicherungen, ausstehende Uploads und Fassungen bleiben erhalten. Die Laufzeitintegration bleibt zurückgestellt.

[Technische Ursache, Schnittstellen, Ablauf und Testgrenzen](DRIVE_CONDITIONAL_062.md).

Die Abschlussprüfungen und Downloadnachweise werden nach dem Release-Lauf ergänzt. Die private Google-Anmeldung und die echte Konkurrenzprüfung mit zwei angemeldeten Geräten bleiben persönliche Abnahme; simulierte Antworten werden nicht als reale Google-Prüfung bezeichnet.
