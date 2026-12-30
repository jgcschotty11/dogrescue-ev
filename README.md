# Website Tierschutzverein Dog Rescue e.V. (Entwurf)

| Datei oder Ordner | Inhalt |
|---|---|
| `index.html` | die ganze Seite: Aufbau, Gestaltung, Funktionen |
| `daten.json` | alle Inhalte, gleicher Aufbau wie das Google Sheet |
| `fotos/` | Fotos. `Chiara.jpg`, `Chiara2.jpg` und so weiter, `frei-*.webp` sind Hunde ohne Hintergrund |
| `orte.csv` | Postleitzahlen für die Umkreissuche (GeoNames, CC BY 4.0) |
| `reise.json` | Punktkarte für die Reise aus Rumänien (Natural Earth, gemeinfrei) |
| `schrift.woff2`, `qrcode.js` | Archivo (OFL), qrcode-generator (MIT) |
| Tab `Zuhause gefunden` | Hunde aus früheren Jahren: Name, Text, Foto, dazu freiwillig Jahr, Alter damals, Text damals |
| `pinwand/` | die erste Pinnwand, aufbewahrt |
| `neu/` | leitet auf die Startseite weiter |

## Neue Fotos
In den Ordner `fotos` hochladen: Hochformat, etwa 1200 x 1600 Pixel, unter 500 KB, JPG.
Danach den Dateinamen im Sheet beim Hund in der Spalte Fotos eintragen.

## Google Sheet
Ein Skript auf GitHub (`scripts/sheet_holen.py`, Zeitplan in `.github/workflows/sheet.yml`) liest das Sheet
tagsüber etwa alle 30 Minuten und speichert den Stand als `daten.json` und `uebersetzung.json`. Besucher bekommen nur
diese Dateien, ihr Gerät fragt nicht bei Google an. Ist das Sheet nicht erreichbar oder ein Tab beschädigt,
bleibt der letzte gute Stand stehen.

- Sofort übernehmen: auf GitHub „Actions“ > „Google Sheet auf die Website holen“ > „Run workflow“.
- Änderungen vorab ansehen: `?sheet` an die Adresse hängen. Nur dann liest die Seite direkt aus dem Sheet.
- Das Sheet muss freigegeben bleiben (Freigeben > Jeder mit dem Link > Betrachter).
  Private Nachrichten und Telefonnummern gehören deshalb nicht hinein.

## Vor dem Start
Den Eintrag `noindex` und den Hinweis "Entwurf mit Beispielinhalten" in `index.html` entfernen.

## Sprachen

Deutsch ist die Ausgangssprache. `sprachen.json` enthält Englisch, Türkisch, Arabisch, Polnisch und Russisch. Texte, die neu ins Google Sheet kommen, übersetzt der Tab „Übersetzung“ automatisch. Direktlink zu einer Sprache: `?lang=tr` (en, tr, ar, pl, ru, de).

## Texte ändern

Alle Texte stehen im Google Sheet, Tab „Texte“: Seite, genaue Stelle, Text. Mit `?texte` an der Adresse zeigt die Website beim Antippen, in welchem Tab und in welcher Zeile ein Text steht.

## Woofi, der Helfer

`helfer.js` beantwortet Fragen ohne KI, ohne fremden Dienst und ohne Kosten. Alles läuft im Gerät des Besuchers. Die Antworten stehen
im Google Sheet, Tab „Helfer“. Dazu nutzt er die Tabs Fragen, Hunde, Freilauf, Termine und Wunschliste. Ein und aus:
Einstellungen, „Helfer zeigen“.

## Pfotenfreund

Regelmäßig spenden (monatlich oder jährlich) ohne Mitgliedschaft. Solange im Tab Einstellungen "Mitgliedschaft zeigen" auf nein steht, zeigt die Seite Helfen die Kachel Pfotenfreund, und Woofi antwortet auf Fragen zur Mitgliedschaft mit dem Pfotenfreund. Name und Texte: Tab Texte (Hilfe 7, Spenden Pfotenfreund) und Tab Helfer.

## Schnelles Laden

Die Seite erscheint, sobald `daten.json` und die Sprache da sind. `orte.csv` (Postleitzahlen) kommt danach. `sprache/*.json` baut `scripts/sprachen_teilen.py` aus `sprachen.json` und `uebersetzung.json`, automatisch bei jeder Änderung. Nur `sprachen.json` von Hand ändern, nie die Dateien in `sprache/`.
