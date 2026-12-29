/* Verbindet kern.js mit Google: privates Sheet, Gmail, Webadresse. Noch nicht in Betrieb.
   Einrichten: README.md in diesem Ordner. Das Sheet darf nie freigegeben werden. */
var SEITE = 'https://jgcschotty11.github.io/dogrescue-ev/boerse/';
var VEREIN = ''; /* Adresse, an die Hinweise für den Verein gehen */
var SPALTEN = {
  Eintraege: ['id', 'status', 'art', 'plz', 'ort', 'zeitraum', 'hund', 'text', 'name', 'email', 'erstellt', 'gemeldet', 'link'],
  Gespraeche: ['id', 'status', 'grund', 'thema', 'aName', 'bName', 'aEmail', 'bEmail', 'aNummer', 'bNummer', 'aNein', 'bNein', 'aMail', 'bMail', 'eintrag', 'erstellt', 'zuletzt', 'aLink', 'bLink'],
  Nachrichten: ['id', 'gespraech', 'von', 'text', 'zeit']
};
function blatt(tab) {
  var s = SpreadsheetApp.getActive(), b = s.getSheetByName(tab);
  if (!b) { b = s.insertSheet(tab); b.getRange(1, 1, 1, SPALTEN[tab].length).setValues([SPALTEN[tab]]).setFontWeight('bold'); b.setFrozenRows(1); }
  return b;
}
/* Alles als Text ablegen, damit nichts als Formel ausgeführt wird */
function zelle(v) { return v === undefined || v === null || v === '' ? '' : "'" + v; }
var DB = {
  alle: function (tab) {
    var w = blatt(tab).getDataRange().getValues(), k = w.shift();
    return w.filter(function (z) { return z[0] !== ''; }).map(function (z) {
      var o = {}; k.forEach(function (n, i) { o[n] = /^(erstellt|zuletzt|zeit)$/.test(n) ? Number(z[i]) : String(z[i]); }); return o;
    });
  },
  zeile: function (tab, id) {
    var b = blatt(tab), n = b.getLastRow();
    if (n < 2) return 0;
    var w = b.getRange(2, 1, n - 1, 1).getValues();
    for (var i = 0; i < w.length; i++) if (String(w[i][0]) === id) return i + 2;
    return 0;
  },
  neu: function (tab, o) {
    var b = blatt(tab);
    b.getRange(b.getLastRow() + 1, 1, 1, SPALTEN[tab].length).setValues([SPALTEN[tab].map(function (n) { return zelle(o[n]); })]);
  },
  aendern: function (tab, id, p) {
    var z = DB.zeile(tab, id); if (!z) return;
    Object.keys(p).forEach(function (n) { blatt(tab).getRange(z, SPALTEN[tab].indexOf(n) + 1).setValue(zelle(p[n])); });
  },
  weg: function (tab, id) { var z = DB.zeile(tab, id); if (z) blatt(tab).deleteRow(z); }
};
function laden() {
  if (!VEREIN) throw new Error('Bitte oben bei VEREIN eine E-Mail-Adresse eintragen.');
  return boerse({
    db: DB, seite: SEITE, verein: VEREIN,
    mail: function (an, b, t) { MailApp.sendEmail({ to: an, subject: b, body: t, name: 'Dog Rescue Hilfe-Börse' }); },
    id: function () { return Utilities.getUuid(); },
    jetzt: function () { return Date.now(); },
    protokoll: function (e) { console.error(e); }
  });
}
function allein(f) {
  var s = LockService.getScriptLock(); s.waitLock(20000);
  try { var r = f(laden()); SpreadsheetApp.flush(); return r; } finally { s.releaseLock(); }
}
function doPost(e) {
  var r;
  try { var d = JSON.parse(e.postData.contents); r = d.falle ? { ok: true } : allein(function (b) { return b.tu(d); }); }
  catch (x) { console.error(x); r = { ok: false, fehler: 'Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.' }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
/* Von selbst: alle 10 Minuten Freigaben prüfen, einmal am Tag aufräumen */
function pruefen() { allein(function (b) { b.pruefen(); }); }
function aufraeumen() { allein(function (b) { b.aufraeumen(); }); }
function einrichten() {
  Object.keys(SPALTEN).forEach(blatt);
  blatt('Eintraege').getRange('B2:B').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['unbestaetigt', 'wartet', 'frei', 'abgelehnt'], true).build());
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pruefen').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('aufraeumen').timeBased().everyDays(1).atHour(4).create();
  laden();
}
if (typeof module !== 'undefined') module.exports = { DB: DB, SPALTEN: SPALTEN };
