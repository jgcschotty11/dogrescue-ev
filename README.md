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
Die Seite liest das Sheet direkt, sobald es für alle mit dem Link lesbar ist
(Freigeben > Jeder mit dem Link > Betrachter). Sonst zeigt sie `daten.json`.
Private Nachrichten und Telefonnummern gehören dann nicht in das Sheet.

## Vor dem Start
Den Eintrag `noindex` und den Hinweis "Entwurf mit Beispielinhalten" in `index.html` entfernen.

## Sprachen

Deutsch ist die Ausgangssprache. `sprachen.json` enthält Englisch, Türkisch, Arabisch, Polnisch und Russisch. Texte, die neu ins Google Sheet kommen, übersetzt der Tab „Übersetzung“ automatisch. Direktlink zu einer Sprache: `?lang=tr` (en, tr, ar, pl, ru, de).

## Texte ändern

Alle Texte stehen im Google Sheet, Tab „Texte“: Seite, genaue Stelle, Text. Mit `?texte` an der Adresse zeigt die Website beim Antippen, in welchem Tab und in welcher Zeile ein Text steht.
