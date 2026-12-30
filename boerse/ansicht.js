/* Nachbarschaftshilfe, Ansichten: Liste, Eintrag, Antwort, Gespräch. rufen(d) spricht mit kern.js, direkt oder über Google.
   vor = Vorschlagswerte für die Formulare (nur Testseite), vor.liste = eigene Liste der Website, vor.gegangen = meldet den Wechsel der Ansicht. */
function boerseAnsicht(el, rufen, vor, start) {
  vor = vor || {};
  var id = 'bo' + Math.random().toString(36).slice(2, 7), jetzt = ['liste'];
  var e = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var feld = function (n, t, x) { var i = id + n; x = x || {}; return '<label for="' + i + '">' + t + (x.gross ? '<textarea id="' + i + '" name="' + n + '" rows="3" maxlength="' + x.gross + '" required>' + e(x.wert) + '</textarea>' : '<input id="' + i + '" name="' + n + '" type="' + (x.typ || 'text') + '" value="' + e(x.wert) + '" ' + (x.mehr || '') + ' required>') + (x.hilfe ? '<small>' + x.hilfe + '</small>' : '') + '</label>'; };
  var haken = function (t) { return [['ohneGeld', t], ['selbst', 'Ich nutze die Nachbarschaftshilfe auf eigene Gefahr, treffe Vorsichtsmaßnahmen und nutze meinen gesunden Menschenverstand. Der Verein überprüft niemanden und ist nicht verantwortlich.']].map(function (x) { return '<label class="hk"><input type="checkbox" name="' + x[0] + '" required><span>' + x[1] + '</span></label>'; }).join(''); };
  var SCHUTZ = '<div class="sich"><h3>Nutzung auf eigene Gefahr</h3><p>Du nutzt die Nachbarschaftshilfe auf eigene Gefahr. Der Verein stellt nur die Seite bereit. Wir überprüfen niemanden und übernehmen keine Verantwortung für das, was ihr vereinbart. Triff Vorsichtsmaßnahmen und nutze deinen gesunden Menschenverstand:</p><ul><li>Gib Adresse und Nummer erst weiter, wenn du der Person vertraust.</li><li>Schreib nie öffentlich, wann dein Zuhause leer steht.</li><li>Trefft euch zuerst draußen an einem belebten Ort und nimm jemanden mit.</li><li>Klärt vorher, wer bei Krankheit oder Schaden zahlt.</li><li>Fühlt sich etwas falsch an, beende das Gespräch und melde es.</li></ul></div>';
  var fehler = '<p class="fe" role="alert" hidden></p>', OG = 'Ja, ich helfe oder suche Hilfe ohne Bezahlung. Ich biete keine bezahlte Betreuung an.';
  var karte = function (x) { return '<span class="art ' + (x.art === 'Suche' ? 'su' : '') + '">' + (x.art === 'Suche' ? 'Sucht Hilfe' : 'Bietet Hilfe') + '</span><h3 data-nt translate="no" dir="auto">' + e(x.hund) + '</h3><p class="wo" data-nt translate="no" dir="auto">' + e(x.plz + ' ' + x.ort) + ', ' + e(x.zeitraum) + '</p><p data-nt translate="no" dir="auto">' + e(x.text) + '</p>'; };
  var fertig = function (h, t) { el.innerHTML = '<div class="gut"><h2 tabindex="-1">' + h + '</h2><p>' + t + '</p><button class="kn b" data-geh="liste">Zu den Einträgen</button></div>'; el.querySelector('h2').focus({ preventScroll: true }); };
  var weg = function (r) { el.innerHTML = '<div class="gut"><h2>' + (r && r.netz ? 'Keine Verbindung' : 'Nicht mehr da') + '</h2><p>' + (r && r.netz ? e(r.fehler) : 'Dieser Link gilt nicht mehr.') + '</p><button class="kn b" data-geh="liste">Zu den Einträgen</button></div>'; };

  /* Die E-Mails sind deutsch. Wer die Seite in einer anderen Sprache liest, erfährt das hier. */
  var mailDe = function () { return document.documentElement.lang === 'de' ? '' : '<br>Die E-Mail kommt auf Deutsch.'; };

  var zeig = {
    liste: function () {
      return rufen({ tu: 'liste' }).then(function (r) {
        if (r.netz) return weg(r);
        el.innerHTML = '<div class="regel"><h2>Hier wird geholfen, nicht verdient</h2><p>Deine Nummer und deine E-Mail-Adresse werden nicht veröffentlicht.</p></div>' + SCHUTZ + '<button class="kn b" data-geh="neu">Eintrag aufgeben</button>' +
          ((r.daten || []).map(function (x) { return '<article class="ein">' + karte(x) + '<button class="kn hell b o" data-geh="antwort" data-k="' + e(x.id) + '">Antworten</button></article>'; }).join('') || '<p class="leer">Gerade gibt es keine Einträge.</p>');
      });
    },
    neu: function () {
      el.innerHTML = '<form data-f="eintragNeu"><h2>Eintrag aufgeben</h2><fieldset><legend>Ich</legend><label class="hk"><input type="radio" name="art" value="Suche" required' + (vor.art === 'Biete' ? '' : ' checked') + '><span>suche Hilfe</span></label><label class="hk"><input type="radio" name="art" value="Biete"' + (vor.art === 'Biete' ? ' checked' : '') + '><span>biete Hilfe</span></label></fieldset>' +
        '<div class="zw">' + feld('plz', 'Postleitzahl', { wert: vor.plz, mehr: 'inputmode="numeric" maxlength="5" autocomplete="postal-code"' }) + feld('ort', 'Ort', { wert: vor.ort }) + '</div>' + feld('zeitraum', 'Zeitraum', { wert: vor.zeitraum }) + feld('hund', 'Hund', { wert: vor.hund }) + feld('text', 'Worum geht es?', { gross: 500, wert: vor.text, hilfe: 'Das lesen alle. Bitte keine Adresse und nicht, wann dein Zuhause leer steht.' }) +
        '<p class="tr">Nicht öffentlich:</p>' + feld('name', 'Vorname', { wert: vor.name, mehr: 'autocomplete="given-name"', hilfe: 'Sieht nur, wer mit dir schreibt.' }) + feld('email', 'E-Mail', { typ: 'email', wert: vor.email, mehr: 'autocomplete="email"', hilfe: 'Sieht nur der Verein.' }) + haken(OG) + fehler + '<button class="kn b p">Eintrag abschicken</button></form>';
    },
    antwort: function (k) {
      return rufen({ tu: 'liste' }).then(function (r) {
        var x = (r.daten || []).filter(function (y) { return y.id === k; })[0]; if (!x) return weg();
        el.innerHTML = '<div class="ein">' + karte(x) + '</div><form data-f="antwort" data-k="' + e(k) + '"><h2>Antworten</h2>' + feld('text', 'Deine Nachricht', { gross: 1000, wert: vor.antwort, hilfe: 'Zahlen gehen nur als Datum, Uhrzeit oder kurze Angabe wie 3 Hunde. Telefonnummern tauscht ihr später aus, wenn ihr beide möchtet.' }) + feld('name', 'Vorname', { wert: vor.name, mehr: 'autocomplete="given-name"' }) + feld('email', 'E-Mail', { typ: 'email', wert: vor.email, mehr: 'autocomplete="email"', hilfe: 'Sieht nur der Verein. Du bekommst Bescheid, wenn du eine Antwort hast.' }) + haken(OG) + fehler + '<button class="kn b p">Nachricht senden</button></form>';
      });
    },
    bestaetigen: function (k) { el.innerHTML = '<div class="gut"><h2>Nachricht abschicken?</h2><p>Mit dem Knopf bestätigst du deine E-Mail-Adresse. Dann geht deine Nachricht hinaus.</p>' + fehler + '<button class="kn b p" data-tu="antwortOk" data-k="' + e(k) + '">Ja, abschicken</button></div>'; },
    eintrag: function (k) {
      return rufen({ tu: 'eintragSehen', k: k }).then(function (r) {
        if (!r.ok) return weg(r); var x = r.daten, s = x.status;
        el.innerHTML = '<h2>Dein Eintrag</h2><div class="ein">' + karte(x) + '</div>' + (s === 'unbestaetigt' ? '<p>Mit dem Knopf bestätigst du deine E-Mail-Adresse. Danach liest der Verein deinen Eintrag und gibt ihn frei.</p>' : s === 'wartet' ? '<p><b>Bestätigt.</b> Der Verein liest deinen Eintrag jetzt. Du bekommst eine E-Mail, sobald er online ist.</p>' : '<p><b>Dein Eintrag ist online.</b></p>') + fehler +
          (s === 'unbestaetigt' ? '<button class="kn b p" data-tu="eintragOk" data-k="' + e(k) + '">Eintrag bestätigen</button> ' : '') + '<button class="kn hell b o" data-tu="eintragWeg" data-k="' + e(k) + '" data-frage="Eintrag wirklich löschen?">Eintrag löschen</button>';
      });
    },
    gespraech: function (k) { return rufen({ tu: 'lesen', k: k }).then(function (r) { return r.ok ? chat(k, r.daten) : weg(r); }); }
  };

  function chat(k, d) {
    var alt = el.querySelector('.chat textarea'), entwurf = alt ? alt.value : '', K = ' data-k="' + e(k) + '"', du = e(d.du), n = '';
    if (d.nummer === 'noch nicht') n = '<p>Lernt euch hier erst kennen. Wenn ihr euch beide geschrieben habt, könnt ihr Nummern austauschen.</p>';
    if (d.nummer === 'moeglich') n = '<h3>Passt es für dich?</h3><p>' + du + ' sieht deine Nummer erst, wenn ihr beide Ja gesagt habt.</p><button class="kn b" data-auf>Nummern austauschen</button>';
    if (d.nummer === 'gefragt') n = '<h3>' + du + ' möchte Nummern austauschen. Du auch?</h3><p>Du entscheidest. Bei Nein erfährt ' + du + ' nichts davon.</p><button class="kn b p" data-auf>Ja, meine Nummer teilen</button> <button class="kn hell b o" data-tu="nummerNein"' + K + '>Nein, lieber hier schreiben</button>';
    if (d.nummer === 'gewartet') n = '<h3>Du hast Ja gesagt</h3><p>' + du + ' sieht deine Nummer noch nicht. Erst wenn auch ' + du + ' Ja sagt, seht ihr beide die Nummer der anderen Person.</p><button class="kn hell b o" data-tu="nummerWeg"' + K + '>Doch nicht, zurückziehen</button>';
    if (d.nummer === 'beide') n = '<h3>Ihr habt beide Ja gesagt</h3><p>Die Nummer von ' + du + ':</p><a class="nr" href="tel:' + e(d.seineNummer.replace(/[^\d+]/g, '')) + '">' + e(d.seineNummer) + '</a>';
    if (d.nummer === 'gesperrt') n = '<h3>Nummerntausch gesperrt</h3><p>Der Verein hat den Austausch von Nummern in diesem Gespräch gesperrt. Schreiben könnt ihr hier weiter.</p>';
    if (d.nummer === 'zu') n = '<h3>' + (d.status === 'gemeldet' ? 'Dieses Gespräch wurde gemeldet' : 'Dieses Gespräch ist beendet') + '</h3><p>' + (d.status === 'gemeldet' ? 'Der Verein schaut es sich an. ' : '') + 'Hier kann niemand mehr schreiben. Es wird automatisch gelöscht.</p>';
    el.innerHTML = '<div class="chat"><div class="ck"><h2>Gespräch mit ' + du + '</h2><p data-nt translate="no" dir="auto">' + e(d.thema) + '</p></div><div class="nb">' + n +
      '<form data-f="nummerJa"' + K + ' hidden><p class="ach"><b>Vertraust du ' + du + '?</b> Der Verein hat ' + du + ' nicht überprüft. Wer deine Nummer einmal hat, behält sie.</p>' + feld('nummer', 'Deine Telefonnummer', { typ: 'tel', wert: vor.nummer, mehr: 'autocomplete="tel"', hilfe: 'Der Verein kann deine Nummer sehen und bei Missbrauch sperren.' }) + fehler + '<button class="kn b p">' + (d.nummer === 'gefragt' ? 'Ja, jetzt austauschen' : 'Teilen, wenn ' + du + ' auch Ja sagt') + '</button></form></div>' +
      '<div class="tx" tabindex="0" role="log" aria-label="Nachrichten">' + d.texte.map(function (t) { return '<p class="' + (t.ich ? 'ich' : '') + '"><b class="vs">' + (t.ich ? 'Du' : du) + ': </b><span data-nt translate="no" dir="auto">' + e(t.text) + '</span><small data-nt>' + new Date(t.zeit).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</small></p>'; }).join('') + '</div>' +
      (d.status === 'offen' ? '<form data-f="schreiben"' + K + '>' + feld('text', 'Nachricht an ' + du, { gross: 1000 }) + fehler + '<button class="kn b p">Senden</button></form><p class="tip"><b>Unser Tipp:</b> Trefft euch zuerst mit den Hunden, zum Beispiel beim Freilauf in Haimar. Nimm jemanden mit.</p>' + SCHUTZ + '<div class="en"><button class="kn hell b o" data-tu="beenden"' + K + ' data-frage="Gespräch wirklich beenden?">Gespräch beenden</button> <button class="kn hell b o" data-meld>Melden</button></div><form data-f="melden"' + K + ' hidden>' + feld('grund', 'Was ist passiert?', { gross: 500, hilfe: 'Der Verein liest dann dieses Gespräch. Es wird sofort gestoppt.' }) + fehler + '<button class="kn b">Dem Verein melden</button></form>' : '') + '</div>';
    var t = el.querySelector('.tx'), f = el.querySelector('[data-f=schreiben] textarea'); t.scrollTop = t.scrollHeight; if (f) f.value = entwurf;
  }
  function geh(art, k) { if (vor.liste && (art === 'liste' || !zeig[art])) return vor.liste(); jetzt = [zeig[art] ? art : 'liste', k]; el.innerHTML = '<p class="laedt" role="status">Einen Moment …</p>'; if (vor.gegangen) vor.gegangen(jetzt[0], k); return Promise.resolve(zeig[jetzt[0]](k)); }
  function meckern(w, t) { var f = w && w.querySelector('.fe'); if (f) { f.textContent = t; f.hidden = false; } }
  function tu(d, w) {
    if (el.getAttribute('aria-busy') === 'true') return;
    el.setAttribute('aria-busy', 'true');
    return rufen(d).then(function (r) {
      el.removeAttribute('aria-busy');
      if (!r.ok) return meckern(w, r.fehler);
      if (d.tu === 'eintragNeu') return fertig('Fast geschafft', 'Schau in dein Postfach und bestätige deinen Eintrag.' + mailDe());
      if (d.tu === 'antwort') return fertig('Fast geschafft', 'Schau in dein Postfach und bestätige deine Nachricht. Erst dann geht sie hinaus.' + mailDe());
      if (d.tu === 'antwortOk') return geh('gespraech', d.k);
      if (d.tu === 'eintragWeg') return fertig('Gelöscht', 'Dein Eintrag ist weg.');
      if (d.tu === 'eintragOk') return geh('eintrag', d.k);
      if (d.tu === 'schreiben') { var a = el.querySelector('[data-f=schreiben] textarea'); if (a) a.value = ''; }
      chat(d.k, r.daten);
    });
  }
  el.addEventListener('click', function (v) {
    var b = v.target.closest('button'); if (!b) return; var s = b.dataset;
    if (s.geh) geh(s.geh, s.k);
    if ('auf' in s) { b.hidden = true; var f = el.querySelector('[data-f=nummerJa]'); f.hidden = false; f.querySelector('input').focus(); }
    if ('meld' in s) { b.hidden = true; var g = el.querySelector('[data-f=melden]'); g.hidden = false; g.querySelector('textarea').focus(); }
    if (s.tu) { if (s.frage && !s.sicher) { s.sicher = '1'; b.textContent = s.frage; return; } tu({ tu: s.tu, k: s.k }, el); }
  });
  el.addEventListener('submit', function (v) {
    v.preventDefault(); var f = v.target, d = { tu: f.dataset.f };
    new FormData(f).forEach(function (w, n) { d[n] = w; });
    ['ohneGeld', 'selbst'].forEach(function (n) { if (d[n]) d[n] = true; });
    if (d.tu === 'antwort') d.eintrag = f.dataset.k; else if (f.dataset.k) d.k = f.dataset.k;
    f.querySelector('.fe').hidden = true; tu(d, f);
  });
  geh.apply(null, start || ['liste']);
  return { geh: geh, neu: function () { var a = document.activeElement; if (jetzt[0] === 'liste' || (jetzt[0] === 'gespraech' && !(a && el.contains(a) && /INPUT|TEXTAREA/.test(a.tagName) && a.value))) return zeig[jetzt[0]](jetzt[1]); }, wo: function () { return jetzt; } };
}
