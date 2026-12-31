/* Nachbarschaftshilfe, Regeln. Läuft unverändert im Google-Skript (mit google.js) und im Browser (test.html).
   h = { db, mail(an, betreff, text), id(), jetzt(), seite, verein }
   Namen und Texte gehen hinaus. E-Mail-Adressen nie, Nummern nur, wenn beide zugestimmt haben. */
var BOERSE_TAG = 864e5;
function boerseFehler(t) { var e = new Error(t); e.nett = true; return e; }

/* Findet Telefonnummern, E-Mail-Adressen und Links. Datum, Uhrzeit, PLZ und Gewicht bleiben erlaubt. */
function boerseKontakt(t) {
  t = String(t || '').toLowerCase();
  if (/[^\s@]+\s*(@|\(at\)|\[at\]|\sat\s|\sät\s)\s*[^\s@]+\s*(\.|\(dot\)|\spunkt\s)\s*[a-z]{2,}/.test(t)) return true;
  if (/https?:|www\.|wa\.me|t\.me|\b[a-z0-9-]{2,}\.(de|com|net|org|info|eu|me)\b/.test(t)) return true;
  if (/(^|\s)@[a-z0-9_.]{3,}/.test(t)) return true;
  var o = t.replace(/(^|[^\d.])(0?[1-9]|[12]\d|3[01])\.\s?(0?[1-9]|1[0-2])\.(\s?(20)?\d\d(?!\d))?/g, '$1 | ')
           .replace(/(^|[^\d])([01]?\d|2[0-3])[:.][0-5]\d(?=\s*(uhr|bis|-|–|,|\.|$))/g, '$1 | ');
  var m = o.match(/[+(]?\d[\d\s\/().\-–]{5,}\d/g) || [];
  for (var i = 0; i < m.length; i++) {
    var z = m[i].replace(/\D/g, '');
    if (z.length >= 9 || (z.length >= 7 && /^[+(]?0/.test(m[i]))) return true;
  }
  var w = o.split(/[^a-zäöüß0-9]+/), n = 0;
  for (i = 0; i < w.length; i++) {
    n = /^(null|eins?|zwei|zwo|drei|vier|fünf|sechs|sieben|acht|neun|\d{1,2})$/.test(w[i]) ? n + 1 : 0;
    if (n >= 6) return true;
  }
  return false;
}

/* In Nachrichten sind Ziffern verboten, außer als Datum, Uhrzeit oder kleine Angabe wie 3 Hunde. So lässt sich keine Nummer stückweise schicken. */
function boerseZiffern(t) {
  t = String(t || '').normalize('NFKC').toLowerCase();
  var U = '(?:[01]?\\d|2[0-4])', T = '(?:0?[1-9]|[12]\\d|3[01])', B = '\\s?(?:-|–|bis|und|oder|/)\\s?', M = '(?:jan|feb|mär|maerz|apr|mai|jun|jul|aug|sep|okt|nov|dez)[a-zä]*\\.?',
    D = T + '\\.\\s?(?:0?[1-9]|1[0-2])\\.(?:\\s?(?:20)?[23]\\d)?', V = '(^|[^\\d.,:])', N = '(?![\\d])';
  var menge = 0;
  [ '(?:' + T + '\\.?' + B + ')?' + D, '(?:' + T + '\\.?' + B + ')?' + T + '\\.?\\s?' + M + '(?:\\s20[23]\\d)?',
    '(?:' + U + '(?:[:.][0-5]\\d)?(?:\\s?uhr)?' + B + ')?' + U + '(?:[:.][0-5]\\d)?\\s?(?:uhr|h\\b)(?:\\s[0-5]\\d)?', U + ':[0-5]\\d',
    '(?:um|gegen|ab|bis|vor|nach|zwischen|von)\\s' + U + '(?:' + B + U + ')?(?![.:]?\\d)', '(?:am|vom|zum|ab|bis|den|dem)\\s(?:' + T + '\\.' + B + ')?' + T + '\\.(?!\\s?\\d)'
  ].forEach(function (x) { t = t.replace(new RegExp(V + '(?:' + x + ')' + N, 'g'), '$1 | '); });
  t = t.replace(/(^|[^\d.,:])((?:\d{1,2}\s?(?:-|–|bis|oder|x)\s?)?\d{1,3}(?:,\d)?)\s?-?(?:x|mal|kg|kilo|g|gramm|km|kilometer|m|meter|cm|min|minuten?|std|stunden?|tagen?|tag|wochen?|monaten?|monat|jahren?|jahr|jährige[rn]?|hunden?|hund|katzen?|kindern?|personen|leute|euro|€|prozent|%)(?![a-zäöüß\d])/g,
    function (a, v, z) { menge += z.replace(/\D/g, '').length; return v + ' | '; });
  return menge > 9 || /\p{N}/u.test(t);
}
/* Zählt Zahlwörter, die wie eine buchstabierte Nummer wirken: mehrere hintereinander, eins allein als Nachricht oder das Wort null */
function boerseWorte(t) {
  var w = String(t || '').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean), alle = 0, n = 0, k = 0, i;
  function zu() { if (k > 1) alle += n; n = k = 0; }
  for (i = 0; i < w.length; i++) {
    var z = /^(?:null|eins|ein(?=und)|zwei|zwo|drei|vier|fünf|fuenf|sechs?|sieben|sieb(?=z)|acht|neun|zehn|elf|zwölf|zwanzig|zig|ßig|und(?=.)|zero|one|two|three|four|five|six|seven|eight|nine)+$/.test(w[i]) ?
      w[i].replace(/und/g, '').replace(/zwanzig|zwölf|elf/g, '##').replace(/null|eins?|zwei|zwo|drei|vier|fünf|fuenf|sechs?|sieben|sieb|acht|neun|zehn|zero|one|two|three|four|five|six|seven|eight|nine/g, '#').replace(/[^#]/g, '').length : 0;
    if (!z && n && /^(?:dann|danach|und|nochmals?|noch|wieder|plus|strich|doppel|doppelt|jetzt|then|and)$/.test(w[i])) continue;
    if (z) { n += z; k += z > 2 || w[i] === 'null' || w.length === 1 ? 2 : 1; } else zu();
  }
  zu();
  return alle;
}

/* Beschriftung des Knopfs in der E-Mail, je nach Link */
function boerseKnopf(art) { return { eintrag: 'Meinen Eintrag ansehen', bestaetigen: 'Nachricht bestätigen', gespraech: 'Nachricht lesen und antworten' }[art] || 'Öffnen'; }

function boerse(h) {
  var db = h.db, FUSS = '\n\nBitte nicht auf diese E-Mail antworten. Antworten kommen beim Verein an, nicht bei der anderen Person.\n\nDog Rescue Nachbarschaftshilfe: gegenseitige Hilfe, ohne Bezahlung.';
  var link = function (art, k) { return h.seite + '#' + art + '=' + k; };
  var mail = function (an, b, t) { h.mail(an, b, t + FUSS); };
  var eins = function (tab, f) { return db.alle(tab).filter(f)[0]; };

  function text(v, was, max) {
    v = String(v || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim();
    if (!v) throw boerseFehler('Bitte ausfüllen: ' + was + '.');
    if (v.length > max) throw boerseFehler(was + ': höchstens ' + max + ' Zeichen.');
    return v;
  }
  function ohneKontakt(v) {
    if (boerseKontakt(v)) throw boerseFehler('Das sieht nach einer Telefonnummer, E-Mail-Adresse oder einem Link aus. Zu eurem Schutz geht das hier nicht. Nummern tauscht ihr später mit einem Knopf aus, wenn ihr beide möchtet.');
    return v;
  }
  /* Nachricht prüfen, zusammen mit den letzten zehn derselben E-Mail-Adresse an dieselbe Person */
  function sicher(t, von, an) {
    ohneKontakt(t);
    if (boerseZiffern(t)) throw boerseFehler('Zahlen gehen hier nur als Datum, Uhrzeit oder kurze Angabe, zum Beispiel 5. Januar, 14 Uhr oder 3 Hunde. Hausnummern und Telefonnummern tauscht ihr aus, wenn ihr beide zugestimmt habt.');
    var neu = boerseWorte(t), alt = 0;
    if (neu) {
      var wer = {};
      db.alle('Gespraeche').forEach(function (g) { if (g.aEmail === von && g.bEmail === an) wer[g.id] = 'a'; if (g.bEmail === von && g.aEmail === an) wer[g.id] = 'b'; });
      db.alle('Nachrichten').filter(function (n) { return wer[n.gespraech] === n.von; }).sort(function (x, y) { return y.zeit - x.zeit; }).slice(0, 10)
        .forEach(function (n) { if (!boerseKontakt(n.text) && !boerseZiffern(n.text)) alt += boerseWorte(n.text); });
    }
    if (neu + alt >= 6) throw boerseFehler('Das sieht nach einer Telefonnummer in Worten aus, auch zusammen mit deinen letzten Nachrichten. Nummern tauscht ihr mit dem Knopf aus, wenn ihr beide möchtet.');
    return t;
  }
  function vorname(v) {
    v = text(v, 'Vorname', 30);
    if (!/^[\p{L}][\p{L}\p{M}' -]*$/u.test(v)) throw boerseFehler('Bitte nur den Vornamen eintragen.');
    return v;
  }
  function email(v) {
    v = text(v, 'E-Mail', 120).toLowerCase();
    if (!/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/.test(v)) throw boerseFehler('Bitte prüf die E-Mail-Adresse.');
    return v;
  }
  function ohneGeld(d) { if (d.ohneGeld !== true) throw boerseFehler('Bitte bestätige, dass du ohne Bezahlung hilfst oder Hilfe suchst.');
    if (d.selbst !== true) throw boerseFehler('Bitte bestätige, dass du die Nachbarschaftshilfe auf eigene Gefahr nutzt.'); }
  function zuViel(tab, feld, mailadresse, max) {
    var ab = h.jetzt() - BOERSE_TAG;
    if (db.alle(tab).filter(function (x) { return x[feld] === mailadresse && +x.erstellt > ab; }).length >= max)
      throw boerseFehler('Heute sind das schon sehr viele Nachrichten von dir. Bitte versuch es morgen wieder.');
  }
  /* Schlüssel aus dem persönlichen Link → Gespräch und Seite (a = Eintrag, b = Antwort) */
  function finde(k) {
    k = String(k || '');
    var g = k.length > 20 && eins('Gespraeche', function (x) { return x.aLink === k || x.bLink === k; });
    if (!g || g.status === 'unbestaetigt') throw boerseFehler('Dieses Gespräch gibt es nicht mehr.');
    var ich = g.aLink === k ? 'a' : 'b';
    return { g: g, ich: ich, du: ich === 'a' ? 'b' : 'a' };
  }
  function offen(f) { if (f.g.status !== 'offen') throw boerseFehler('Dieses Gespräch ist beendet.'); }
  function posts(g) { return db.alle('Nachrichten').filter(function (n) { return n.gespraech === g.id; }).sort(function (x, y) { return x.zeit - y.zeit; }); }
  function beideDa(g) { var p = posts(g); return ['a', 'b'].every(function (s) { return p.some(function (n) { return n.von === s; }); }); }
  /* Tab Nummern: jede geteilte Nummer steht zuerst auf erlaubt = ja. Stellt der Verein sie auf nein (Grund daneben), sieht sie niemand mehr
     und die Person kann in keinem Gespräch mehr Nummern tauschen. Den Grund sieht nur der Verein. */
  function glatt(n) { return String(n || '').replace(/\D/g, '').replace(/^(00)?49/, '0').replace(/^00/, '0'); }
  function nein(x) { return String(x.erlaubt).trim().toLowerCase() === 'nein'; }
  function gesperrt(mailadresse, nummer) { return db.alle('Nummern').some(function (x) { return nein(x) && (x.email === mailadresse || (nummer && glatt(x.nummer) === glatt(nummer))); }); }
  function zu(g) { return gesperrt(g.aEmail, g.aNummer) || gesperrt(g.bEmail, g.bNummer); }
  function merke(name, mailadresse, nummer) {
    if (!eins('Nummern', function (x) { return x.email === mailadresse && glatt(x.nummer) === glatt(nummer); }))
      db.neu('Nummern', { id: h.id(), nummer: nummer, name: name, email: mailadresse, erlaubt: 'ja', grund: '', erstellt: h.jetzt() });
  }
  /* Eine E-Mail je Seite, bis sie das Gespräch wieder geöffnet hat */
  function sagBescheid(f, betreff, t, immer) {
    if (!immer && f.g[f.du + 'Mail']) return;
    mail(f.g[f.du + 'Email'], betreff, 'Hallo ' + f.g[f.du + 'Name'] + ',\n\n' + t + '\n\n' + link('gespraech', f.g[f.du + 'Link']));
    var p = {}; p[f.du + 'Mail'] = 'ja'; p[f.du + 'Seit'] = h.jetzt(); db.aendern('Gespraeche', f.g.id, p);
  }

  var A = {
    /* Öffentlich: nur diese Felder, ohne Name und Adresse */
    liste: function () {
      return db.alle('Eintraege').filter(function (x) { return x.status === 'frei'; }).map(function (x) {
        return { id: x.id, art: x.art, plz: x.plz, ort: x.ort, zeitraum: x.zeitraum, hund: x.hund, text: x.text };
      });
    },
    eintragNeu: function (d) {
      ohneGeld(d);
      if (d.art !== 'Suche' && d.art !== 'Biete') throw boerseFehler('Bitte wählen: Hilfe suchen oder anbieten.');
      if (!/^\d{5}$/.test(String(d.plz || '').trim())) throw boerseFehler('Bitte eine Postleitzahl mit fünf Ziffern eintragen.');
      var x = { id: h.id(), link: h.id() + h.id(), art: d.art, plz: String(d.plz).trim(), ort: ohneKontakt(text(d.ort, 'Ort', 60)),
        zeitraum: ohneKontakt(text(d.zeitraum, 'Zeitraum', 60)), hund: ohneKontakt(text(d.hund, 'Hund', 80)), text: ohneKontakt(text(d.text, 'Text', 500)),
        name: vorname(d.name), email: email(d.email), status: 'unbestaetigt', erstellt: h.jetzt() };
      zuViel('Eintraege', 'email', x.email, 3);
      db.neu('Eintraege', x);
      mail(x.email, 'Bitte bestätige deinen Eintrag', 'Hallo,\n\nmit dieser Adresse wurde ein Eintrag in der Nachbarschaftshilfe aufgegeben. Warst du das? Dann bestätige ihn hier:\n\n' + link('eintrag', x.link) + '\n\nWarst du es nicht, musst du nichts tun. Der Eintrag wird dann nach zwei Tagen gelöscht.');
      return { ok: true };
    },
    eintragSehen: function (d) {
      var x = eins('Eintraege', function (e) { return e.link === String(d.k); });
      if (!x) throw boerseFehler('Diesen Eintrag gibt es nicht mehr.');
      return { status: x.status, art: x.art, plz: x.plz, ort: x.ort, zeitraum: x.zeitraum, hund: x.hund, text: x.text };
    },
    eintragOk: function (d) {
      var x = eins('Eintraege', function (e) { return e.link === String(d.k); });
      if (!x) throw boerseFehler('Diesen Eintrag gibt es nicht mehr.');
      if (x.status === 'unbestaetigt') {
        db.aendern('Eintraege', x.id, { status: 'wartet' });
        h.mail(h.verein, 'Neuer Eintrag in der Nachbarschaftshilfe', 'Ein neuer Eintrag wartet auf eure Freigabe. Bitte im Tab Eintraege lesen und bei status frei oder abgelehnt eintragen.\n\nNicht freigeben, wenn jemand Geld verlangt oder für ein Geschäft wirbt.');
      }
      return A.eintragSehen(d);
    },
    eintragWeg: function (d) {
      var x = eins('Eintraege', function (e) { return e.link === String(d.k); });
      if (x) db.weg('Eintraege', x.id);
      return { ok: true };
    },
    antwort: function (d) {
      ohneGeld(d);
      var x = eins('Eintraege', function (e) { return e.id === String(d.eintrag) && e.status === 'frei'; });
      if (!x) throw boerseFehler('Diesen Eintrag gibt es nicht mehr.');
      var g = { id: h.id(), eintrag: x.id, thema: (x.art === 'Suche' ? 'Sucht Hilfe' : 'Bietet Hilfe') + ': ' + x.hund + ', ' + x.ort + ', ' + x.zeitraum,
        aName: x.name, aEmail: x.email, aLink: h.id() + h.id(), aNummer: '', aMail: '', bName: vorname(d.name), bEmail: email(d.email), bLink: h.id() + h.id(), bNummer: '', bMail: '',
        aNein: '', bNein: '', status: 'unbestaetigt', erstellt: h.jetzt(), zuletzt: h.jetzt() }, t = text(d.text, 'Nachricht', 1000);
      if (g.bEmail === g.aEmail) throw boerseFehler('Das ist dein eigener Eintrag.');
      sicher(t, g.bEmail, g.aEmail);
      zuViel('Gespraeche', 'bEmail', g.bEmail, 5);
      db.neu('Gespraeche', g);
      db.neu('Nachrichten', { id: h.id(), gespraech: g.id, von: 'b', text: t, zeit: h.jetzt() });
      mail(g.bEmail, 'Bitte bestätige deine Nachricht', 'Hallo,\n\nmit dieser Adresse wurde eine Nachricht in der Nachbarschaftshilfe geschrieben. Warst du das? Dann schick sie hier ab:\n\n' + link('bestaetigen', g.bLink) + '\n\nWarst du es nicht, musst du nichts tun. Die Nachricht wird dann nach zwei Tagen gelöscht.');
      return { ok: true };
    },
    antwortOk: function (d) {
      var k = String(d.k || ''), g = eins('Gespraeche', function (x) { return x.bLink === k; });
      if (!g) throw boerseFehler('Diese Nachricht gibt es nicht mehr.');
      if (g.status === 'unbestaetigt') {
        db.aendern('Gespraeche', g.id, { status: 'offen', zuletzt: h.jetzt() });
        g.status = 'offen';
        sagBescheid({ g: g, ich: 'b', du: 'a' }, g.bName + ' hat dir geschrieben', g.bName + ' hat auf deinen Eintrag in der Nachbarschaftshilfe geantwortet. Wir haben die Person nicht überprüft. Du nutzt die Nachbarschaftshilfe auf eigene Gefahr. Gib Adresse und Nummer erst weiter, wenn du ihr vertraust. Hier kannst du die Nachricht lesen und antworten:');
        mail(g.bEmail, 'Deine Nachricht ist unterwegs', 'Hallo ' + g.bName + ',\n\ndeine Nachricht ist abgeschickt. Unter diesem Link geht euer Gespräch weiter. Heb die E-Mail gut auf und gib den Link nicht weiter:\n\n' + link('gespraech', g.bLink));
      }
      return { ok: true };
    },
    lesen: function (d) {
      var f = finde(d.k), g = f.g, p = {};
      if (g[f.ich + 'Mail']) { p[f.ich + 'Mail'] = ''; db.aendern('Gespraeche', g.id, p); }
      var ichJa = !!g[f.ich + 'Nummer'], duJa = !!g[f.du + 'Nummer'], beide = ichJa && duJa, sperre = g.status === 'offen' && zu(g);
      return { ich: g[f.ich + 'Name'], du: g[f.du + 'Name'], thema: g.thema, status: g.status,
        texte: posts(g).map(function (n) { return { ich: n.von === f.ich, text: n.text, zeit: +n.zeit }; }),
        nummer: g.status !== 'offen' ? 'zu' : sperre ? 'gesperrt' : beide ? 'beide' : ichJa ? 'gewartet' : duJa && g[f.ich + 'Nein'] !== 'ja' ? 'gefragt' : beideDa(g) ? 'moeglich' : 'noch nicht',
        seineNummer: beide && g.status === 'offen' && !sperre ? g[f.du + 'Nummer'] : '' };
    },
    schreiben: function (d) {
      var f = finde(d.k), g = f.g; offen(f);
      var t = text(d.text, 'Nachricht', 1000);
      if (!(g.aNummer && g.bNummer) || zu(g)) sicher(t, g[f.ich + 'Email'], g[f.du + 'Email']);
      var ab = h.jetzt() - BOERSE_TAG;
      if (posts(g).filter(function (n) { return n.von === f.ich && +n.zeit > ab; }).length >= 40) throw boerseFehler('Das waren heute schon sehr viele Nachrichten. Bitte schreib morgen weiter.');
      db.neu('Nachrichten', { id: h.id(), gespraech: g.id, von: f.ich, text: t, zeit: h.jetzt() });
      db.aendern('Gespraeche', g.id, { zuletzt: h.jetzt() });
      sagBescheid(f, g[f.ich + 'Name'] + ' hat dir geschrieben', 'in eurem Gespräch in der Nachbarschaftshilfe wartet eine neue Nachricht von ' + g[f.ich + 'Name'] + ':');
      return A.lesen(d);
    },
    nummerJa: function (d) {
      var f = finde(d.k), g = f.g; offen(f);
      if (!beideDa(g)) throw boerseFehler('Schreibt euch erst einmal beide. Danach könnt ihr Nummern austauschen.');
      var n = text(d.nummer, 'Telefonnummer', 30), z = n.replace(/\D/g, '');
      if (!/^[+\d][\d\s\/().\-]+$/.test(n) || z.length < 7 || z.length > 15) throw boerseFehler('Bitte prüf die Telefonnummer.');
      if (gesperrt(g[f.ich + 'Email'], n) || zu(g)) throw boerseFehler('Der Verein hat den Nummerntausch hier gesperrt. Fragen dazu beantwortet der Verein.');
      merke(g[f.ich + 'Name'], g[f.ich + 'Email'], n);
      var p = { zuletzt: h.jetzt() }; p[f.ich + 'Nummer'] = n; p[f.ich + 'Nein'] = '';
      var erst = !g[f.ich + 'Nummer'];
      db.aendern('Gespraeche', g.id, p);
      if (erst) {
        var name = g[f.ich + 'Name'];
        if (g[f.du + 'Nummer']) sagBescheid(f, 'Ihr könnt jetzt telefonieren', 'ihr habt beide zugestimmt. Die Nummer von ' + name + ' siehst du in eurem Gespräch:', true);
        else sagBescheid(f, name + ' möchte Nummern austauschen', name + ' möchte mit dir Telefonnummern austauschen. Du entscheidest. Ohne dein Ja sieht niemand eine Nummer:', true);
      }
      return A.lesen(d);
    },
    /* Nein sagen. Die andere Person erfährt davon nichts. */
    nummerNein: function (d) {
      var f = finde(d.k), p = {}; offen(f); p[f.ich + 'Nein'] = 'ja'; db.aendern('Gespraeche', f.g.id, p);
      return A.lesen(d);
    },
    /* Zurückziehen, solange die andere Person noch nicht zugestimmt hat */
    nummerWeg: function (d) {
      var f = finde(d.k), g = f.g, p = {}; offen(f);
      if (g[f.du + 'Nummer']) throw boerseFehler('Ihr habt schon beide zugestimmt.');
      db.alle('Nummern').forEach(function (x) { if (x.email === g[f.ich + 'Email'] && !nein(x) && glatt(x.nummer) === glatt(g[f.ich + 'Nummer'])) db.weg('Nummern', x.id); });
      p[f.ich + 'Nummer'] = ''; p[f.du + 'Nein'] = ''; db.aendern('Gespraeche', g.id, p);
      return A.lesen(d);
    },
    beenden: function (d) {
      var f = finde(d.k);
      if (f.g.status === 'offen') {
        db.aendern('Gespraeche', f.g.id, { status: 'beendet', aNummer: '', bNummer: '', zuletzt: h.jetzt() });
        mail(f.g[f.du + 'Email'], 'Euer Gespräch ist beendet', 'Hallo ' + f.g[f.du + 'Name'] + ',\n\n' + f.g[f.ich + 'Name'] + ' hat euer Gespräch in der Nachbarschaftshilfe beendet. Es wird in 30 Tagen gelöscht.');
      }
      return A.lesen(d);
    },
    /* Kontaktformular der Vereinswebsite: geht als E-Mail an den Verein und wird nicht gespeichert. probe = an das Konto der Nachbarschaftshilfe */
    kontakt: function (d) {
      var thema = text(d.thema, 'Thema', 80).replace(/\s+/g, ' '), name = text(d.name, 'Name', 80).replace(/\s+/g, ' '), wie = text(d.kontakt, 'Telefon oder E-Mail', 120), t = text(d.text, 'Nachricht', 4000);
      if (h.zaehler() > 40) throw boerseFehler('Gerade kommen sehr viele Nachrichten an.');
      h.post(d.probe === true ? h.verein : h.kontakt, 'Website: ' + thema + ' (' + name + ')', 'Nachricht über das Kontaktformular der Website\n\nThema: ' + thema + '\nName: ' + name + '\nTelefon oder E-Mail: ' + wie + (/^[a-z]{2}$/.test(d.sprache || '') && d.sprache !== 'de' ? '\nSprache der Seite: ' + d.sprache : '') + '\n\n' + t,
        /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/i.test(wie) ? wie : '');
      return true;
    },
    melden: function (d) {
      var f = finde(d.k), g = f.g, grund = text(d.grund, 'Was ist passiert?', 500);
      if (g.status === 'gemeldet') throw boerseFehler('Dieses Gespräch ist schon gemeldet.');
      db.aendern('Gespraeche', g.id, { status: 'gemeldet', aNummer: '', bNummer: '', grund: g[f.ich + 'Name'] + (f.ich === 'a' ? ' (Eintrag): ' : ' (Antwort): ') + grund, zuletzt: h.jetzt() });
      h.mail(h.verein, 'Gespräch gemeldet', 'In der Nachbarschaftshilfe wurde ein Gespräch gemeldet. Es ist sofort gestoppt. Bitte im Tab Gespraeche nachsehen: ' + g.id);
      return A.lesen(d);
    }
  };
  return {
    tu: function (d) {
      try {
        if (!d || !Object.prototype.hasOwnProperty.call(A, d.tu)) throw boerseFehler('Das hat nicht geklappt.');
        return { ok: true, daten: A[d.tu](d) };
      } catch (e) {
        if (!e.nett && h.protokoll) h.protokoll(e);
        return { ok: false, fehler: e.nett ? e.message : 'Das hat gerade nicht geklappt. Bitte versuch es später noch einmal.' };
      }
    },
    /* Nur der Verein. Im Google-Skript trägt er frei oder abgelehnt selbst ins Sheet ein, dann meldet sich pruefen(). */
    pruefen: function () {
      db.alle('Eintraege').forEach(function (x) {
        if (x.status === 'frei' && x.gemeldet !== 'ja') {
          db.aendern('Eintraege', x.id, { gemeldet: 'ja' });
          mail(x.email, 'Dein Eintrag ist online', 'Hallo ' + x.name + ',\n\ndein Eintrag in der Nachbarschaftshilfe ist jetzt zu sehen, ohne deinen Namen und ohne deine Adresse. Wenn dir jemand schreibt, bekommst du eine E-Mail.\n\nHat es sich erledigt? Hier kannst du ihn löschen:\n\n' + link('eintrag', x.link));
        }
        if (x.status === 'abgelehnt') {
          mail(x.email, 'Zu deinem Eintrag', 'Hallo ' + x.name + ',\n\nwir haben deinen Eintrag nicht veröffentlicht. In der Nachbarschaftshilfe helfen sich Hundehalter gegenseitig, ohne Bezahlung. Deine Daten haben wir gelöscht.');
          db.weg('Eintraege', x.id);
        }
      });
    },
    /* Eine einzige Erinnerung, wenn eine Nachricht zwei Tage ungelesen ist */
    erinnern: function () {
      var t = h.jetzt();
      db.alle('Gespraeche').forEach(function (g) {
        if (g.status === 'offen') ['a', 'b'].forEach(function (s) {
          if (g[s + 'Mail'] !== 'ja' || t - g[s + 'Seit'] < 2 * BOERSE_TAG) return;
          var p = {}; p[s + 'Mail'] = 'erinnert'; db.aendern('Gespraeche', g.id, p);
          mail(g[s + 'Email'], g[(s === 'a' ? 'b' : 'a') + 'Name'] + ' wartet auf deine Antwort', 'Hallo ' + g[s + 'Name'] + ',\n\nin der Nachbarschaftshilfe wartet seit zwei Tagen eine Nachricht auf dich. Passt es nicht? Dann kannst du dort das Gespräch beenden. Wir erinnern dich nur dieses eine Mal.\n\n' + link('gespraech', g[s + 'Link']));
        });
      });
    },
    /* Einmal am Tag: löscht, was nicht mehr gebraucht wird */
    aufraeumen: function () {
      var t = h.jetzt(), n = 0;
      db.alle('Eintraege').forEach(function (x) { if (t - x.erstellt > (x.status === 'unbestaetigt' ? 2 : 90) * BOERSE_TAG) { db.weg('Eintraege', x.id); n++; } });
      db.alle('Gespraeche').forEach(function (g) {
        if (t - g.zuletzt > (g.status === 'unbestaetigt' ? 2 : 30) * BOERSE_TAG) {
          posts(g).forEach(function (p) { db.weg('Nachrichten', p.id); });
          db.weg('Gespraeche', g.id); n++;
        }
      });
      /* Erlaubte Nummern verschwinden mit dem letzten Gespräch der Person, gesperrte nach einem Jahr */
      var g = db.alle('Gespraeche');
      db.alle('Nummern').forEach(function (x) {
        if (nein(x) ? t - x.erstellt > 365 * BOERSE_TAG : !g.some(function (y) { return y.aEmail === x.email || y.bEmail === x.email; })) { db.weg('Nummern', x.id); n++; }
      });
      return n;
    }
  };
}
if (typeof module !== 'undefined') module.exports = { boerse: boerse, boerseKontakt: boerseKontakt, boerseZiffern: boerseZiffern, boerseWorte: boerseWorte, boerseKnopf: boerseKnopf };
