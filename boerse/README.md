# Hilfe-Börse: schreiben, ohne Nummer und E-Mail-Adresse zu zeigen

Stand: Teil der Website (`#boerse`), noch im Test. Der Tab Börse im Website-Sheet wird nur noch benutzt, wenn `adresse.js` leer ist.

- `kern.js`: alle Regeln. Dieselbe Datei läuft im Test und bei Google.
- `google.js`: verbindet die Regeln mit einem privaten Google Sheet und Gmail.
- `alles-google.txt`: beide zusammen zum Einfügen in Apps Script. Nach jeder Änderung `python3 boerse/bauen.py` ausführen, neu einfügen und unter „Bereitstellungen verwalten“ eine neue Version bereitstellen. Die Adresse bleibt dann gleich.
- `einrichten.html`: Anleitung Schritt für Schritt.
- `adresse.js`: Webadresse des Skripts. Leer = nicht verbunden.
- `index.html`: leitet die Links aus den E-Mails in die Website weiter (`#boerse-gespraech=…`).
- `test.html`: Anna, Ben und der Verein zum Durchspielen, nur im Browser.
- `ansicht.js`, `stil.css`: Ansichten und Aussehen.

Freigeben: im privaten Sheet, Tab Eintraege, Spalte status auf `frei` oder `abgelehnt` stellen. Wirkt nach höchstens zehn Minuten oder sofort über das Menü Hilfe-Börse.

Gelöscht wird von selbst: Unbestätigtes nach 2 Tagen, Gespräche 30 Tage nach der letzten Nachricht, Einträge nach 90 Tagen. Vor dem echten Start braucht es einen Abschnitt in der Datenschutzerklärung.
