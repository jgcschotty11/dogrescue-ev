# Nachbarschaftshilfe: schreiben, ohne Nummer und E-Mail-Adresse zu zeigen

Eigene Website, noch im Test. Sie braucht nur diesen Ordner und das Google-Skript und passt zu jeder Vereinswebsite: Dort genügt ein Link hierher.

Ein und aus: Website-Sheet, Einstellungen, „Börse zeigen“. Bei nein verschwindet der Knopf auf der neuen Website und die Börse nimmt nichts Neues an, laufende Gespräche gehen weiter. „Börse Link zur Website“ sagt, wohin „Zur Website“ führt.

Umzug auf eine andere Adresse: Ordner kopieren, in `adresse.js` BOERSE_DATEN anpassen, im Google-Skript SEITE auf die neue Adresse stellen und eine neue Version bereitstellen.

- `kern.js`: alle Regeln. Dieselbe Datei läuft im Test und bei Google.
- `google.js`: verbindet die Regeln mit einem privaten Google Sheet und Gmail.
- `alles-google.txt`: beide zusammen zum Einfügen in Apps Script. Nach jeder Änderung `python3 boerse/bauen.py` ausführen, neu einfügen und unter „Bereitstellungen verwalten“ eine neue Version bereitstellen. Die Adresse bleibt dann gleich.
- `einrichten.html`: Anleitung Schritt für Schritt.
- `adresse.js`: Webadresse des Skripts und woher Texte und Schalter kommen.
- `index.html`, `seite.js`, `seite.css`: die Website der Börse. Zu ihr führen auch die Links in den E-Mails.
- `test.html`: Anna, Ben und der Verein zum Durchspielen, nur im Browser.
- `ansicht.js`, `stil.css`: Formulare und Gespräche, Aussehen von Test und Anleitung.

Freigeben: im privaten Sheet, Tab Eintraege, Spalte status auf `frei` oder `abgelehnt` stellen. Wirkt nach höchstens zehn Minuten oder sofort über das Menü Nachbarschaftshilfe.

Nummern sperren: Tab Nummern, Spalte `erlaubt` auf `nein`, Grund daneben. Wirkt sofort in allen Gesprächen der Person, auch mit derselben Nummer von einem anderen Postfach aus. Den Grund sieht nur der Verein.

Gelöscht wird von selbst: Erlaubte Nummern mit dem letzten Gespräch der Person, gesperrte nach einem Jahr, Unbestätigtes nach 2 Tagen, Gespräche 30 Tage nach der letzten Nachricht, Einträge nach 90 Tagen. Vor dem echten Start braucht es einen Abschnitt in der Datenschutzerklärung.
