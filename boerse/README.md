# Hilfe-Börse: schreiben, ohne Nummer und E-Mail-Adresse zu zeigen

Stand: Testversion. `test.html` läuft nur im Browser und verschickt nichts. Auf der Website ist sie nicht verlinkt.

- `kern.js`: alle Regeln. Dieselbe Datei läuft im Test und später bei Google.
- `ansicht.js`: Liste, Formulare und Gespräch.
- `google.js`: verbindet die Regeln mit einem privaten Google Sheet und Gmail. Noch nicht eingerichtet.
- `test.html`: Anna, Ben und der Verein zum Durchspielen.

## Später einrichten, im eigenen Google-Konto des Vereins
1. Neues, leeres Google Sheet anlegen. **Nie freigeben**, auch nicht über einen Link. Es enthält Namen, Adressen und Nachrichten.
2. Erweiterungen, Apps Script: `kern.js` und `google.js` als zwei Dateien einfügen, oben `VEREIN` eintragen.
3. `einrichten` einmal ausführen und die Erlaubnis geben.
4. Bereitstellen als Web-App: ausführen als „Ich“, Zugriff „Jeder“.

Gelöscht wird von selbst: Unbestätigtes nach 2 Tagen, Gespräche 30 Tage nach der letzten Nachricht, Einträge nach 90 Tagen. Vor dem Start braucht es einen Abschnitt in der Datenschutzerklärung.
