# Neue Website Dog Rescue e.V. (Entwurf)

Adresse über GitHub Pages: `/dogrescue-pinwand/neu/`

- `index.html`: die ganze Seite (Aufbau, Gestaltung, Funktionen)
- `daten.json`: alle Inhalte, gleicher Aufbau wie das Google Sheet
- `fotos/`: Hundefotos, `frei-*.webp` sind Hunde ohne Hintergrund
- `orte.csv`: Postleitzahlen für die Umkreissuche (GeoNames, CC BY 4.0)
- `reise.json`: Punktkarte für die Reise aus Rumänien (Natural Earth, gemeinfrei)
- `schrift.woff2` (Archivo, OFL), `qrcode.js` (qrcode-generator, MIT)

## Google Sheet
Die Seite liest das Sheet direkt, sobald es für alle mit dem Link lesbar ist
(Freigeben > Jeder mit dem Link > Betrachter). Sonst zeigt sie `daten.json`.
Der Tab Anfragen darf dann keine privaten Nachrichten enthalten.

Der Eintrag `noindex` in `index.html` hält Suchmaschinen fern und muss vor dem Start entfernt werden.
