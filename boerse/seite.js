/* Nachbarschaftshilfe als eigene Website. Sie braucht nur diesen Ordner und das Google-Skript (adresse.js).
   Texte, Design und der Schalter „Börse zeigen“ kommen aus dem Website-Sheet, wenn BOERSE_DATEN erreichbar ist. */
(function () {
  const $ = i => document.getElementById(i), M = $('inhalt'), e = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
  const STD = {
    'Börse Überschrift': 'Nachbarschaftshilfe', 'Börse Text': 'Ein Netzwerk für Hundehalter, ganz ohne Bezahlung. Krankenhaus, Urlaub, Spätschicht oder einfach mal Gassigehen: Wer in der Nähe wohnt, hilft gern aus.',
    'Börse Regel Titel': 'Hier wird geholfen, nicht verdient', 'Börse Regel Text': 'Hundehalter helfen sich gegenseitig, ohne Bezahlung. Angebote gegen Geld, Hundepensionen und Gassi-Services veröffentlichen wir nicht.',
    'Börse Sicherheit Titel': 'Nutzung auf eigene Gefahr', 'Börse Sicherheit Text': 'Du nutzt die Nachbarschaftshilfe auf eigene Gefahr. Der Verein stellt nur die Seite bereit. Wir überprüfen niemanden und übernehmen keine Verantwortung für das, was ihr vereinbart. Triff Vorsichtsmaßnahmen und nutze deinen gesunden Menschenverstand:',
    'Börse Sicherheit Punkte': 'Gib Adresse und Telefonnummer erst weiter, wenn du der Person vertraust; Schreib nie öffentlich, wann dein Zuhause leer steht; Trefft euch zuerst draußen an einem belebten Ort und nimm jemanden mit; Klärt vorher, wer bei Krankheit oder Schaden zahlt; Fühlt sich etwas falsch an, brich den Kontakt ab und sag uns Bescheid',
    'Börse Hinweis': 'Heute hilfst du mir, morgen helfe ich dir. Unsere Tierschutzhunde werden hier nicht vermittelt.', 'Börse Fußnote': 'Der Verein liest jeden Eintrag, bevor er hier erscheint. Deine E-Mail-Adresse und deine Nummer stehen nie auf dieser Seite.',
    'Impressum Name': 'Tierschutzverein Dog Rescue e.V.', 'Impressum Adresse': 'Gretenberger Str. 65, 31319 Sehnde'
  };
  let D = {}, ortDa = false, Z = [], L = null, art = 'Alle', wort = '', geo = { q: '', km: 10, c: null }, vor = [], V = null, vw = null, raf = 0;
  const S = k => String((D.Einstellungen || []).find(r => r.Feld === k)?.Wert || '').trim(), T = k => e(String((D.Texte || []).find(r => r.Stelle === k)?.Text || STD[k] || '').trim());
  const an = () => S('Börse zeigen').toLowerCase() !== 'nein', web = () => /^https:\/\//.test(S('Börse Link zur Website')) ? S('Börse Link zur Website') : BOERSE_WEBSITE;
  const rufen = d => fetch(BOERSE_ADRESSE, { method: 'POST', body: JSON.stringify(d) }).then(r => r.json()).catch(() => ({ ok: false, netz: true, fehler: 'Das hat nicht geklappt. Bitte prüf deine Internetverbindung und versuch es noch einmal.' }));

  /* Entfernung. Ohne Eingabe wird um Sehnde gemessen, den Sitz des Vereins. */
  const SITZ = { n: 'Sehnde', p: [52.314, 9.968] }, ort = p => { const z = Z.find(y => y[0] === String(p).trim()); return z && [z[1], z[2]]; }, mitte = () => geo.c || SITZ;
  const weit = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
  const km = x => { const p = ort(x.plz); return p ? weit(mitte().p, p) : 1e9; };
  const norm = s => s.toLowerCase().replace(/ß/g, 'ss').trim();
  function suche(q) {
    q = norm(q); if (q.length < 2) return []; const o = [], da = new Set();
    if (/^\d/.test(q)) { for (const z of Z) if (z[0].startsWith(q.slice(0, 5))) { o.push([z[0] + ' ' + z[3][0], z, z[3][0]]); if (o.length > 5) break; } return o; }
    for (const genau of [1, 0]) for (const z of Z) for (const n of z[3]) { const m = norm(n); if (genau ? m === q : m !== q && m.startsWith(q)) { const k = n + z[0].slice(0, 2); if (da.has(k)) continue; da.add(k); o.push([n + ', ' + z[0], z, n]); if (o.length > 5) return o; } }
    return o;
  }
  const gefiltert = () => (L || []).filter(x => (art === 'Alle' || x.art === art) && (!wort || [x.plz, x.ort, x.hund, x.text, x.zeitraum].join(' ').toLowerCase().includes(wort.toLowerCase())));
  const karte = x => { const k = km(x); return `<article class="ein"><p><span class="art ${x.art === 'Suche' ? 'su' : ''}">${x.art === 'Suche' ? 'Sucht Hilfe' : 'Bietet Hilfe'}</span></p><h3 data-nt translate="no" dir="auto">${e(x.hund)}</h3><p class="wo"><span data-nt translate="no" dir="auto">${e(x.plz)} ${e(x.ort)}, ${e(x.zeitraum)}</span>${geo.c && k < 1e9 ? ', ' + (k < 1.5 ? 'in deiner Nähe' : 'ca. ' + Math.round(k) + ' km entfernt') : ''}</p><p data-nt translate="no" dir="auto">${e(x.text)}</p><a class="b o" href="#antwort=${e(x.id)}" aria-label="Antworten auf ${e(x.hund)}, ${e(x.ort)}">Antworten</a></article>`; };
  function liste() {
    const r = $('liste'); if (!r) return; const s = $('summe');
    if (L === null || !Z.length && !ortDa) { r.innerHTML = '<p role="status">Einen Moment …</p>'; s.textContent = ''; return; }
    if (L === false) { r.innerHTML = '<p role="status">Die Einträge konnten gerade nicht geladen werden.</p><button class="b" data-neuladen>Noch einmal versuchen</button>'; s.textContent = ''; return; }
    const l = gefiltert().sort((a, b) => km(a) - km(b)), nah = l.filter(x => km(x) <= geo.km), fern = l.filter(x => km(x) > geo.km), n = nah.length;
    s.innerHTML = (n ? `<b>${n} ${n === 1 ? 'Eintrag' : 'Einträge'}</b>` : 'Kein Eintrag') + ` im Umkreis von ${geo.km} km um ${e(mitte().n)}.`;
    r.innerHTML = (n ? `<div class="gr">${nah.map(karte).join('')}</div>` : `<p class="gross">${(L.length ? 'In diesem Umkreis passt gerade kein Eintrag.' : 'Gerade gibt es keine Einträge.')} Gib selbst einen auf, oft findet sich jemand.</p>`) + (fern.length ? `<h3 class="fern">Weiter weg</h3><div class="gr">${fern.map(karte).join('')}</div>` : '');
    zeichne();
  }
  const laden = () => rufen({ tu: 'liste' }).then(r => { const n = r.ok ? r.daten : L || false; if (JSON.stringify(n) !== JSON.stringify(L)) { L = n; liste(); } });

  /* Karte: ein Punkt je Postleitzahl, der Kreis ist der gewählte Umkreis */
  const ORTE = [['Hannover', 52.37, 9.73], ['Hildesheim', 52.15, 9.95], ['Braunschweig', 52.27, 10.52], ['Celle', 52.62, 10.08], ['Göttingen', 51.54, 9.93], ['Hameln', 52.10, 9.36], ['Bremen', 53.08, 8.80], ['Hamburg', 53.55, 10], ['Berlin', 52.52, 13.40], ['Kassel', 51.31, 9.48], ['Köln', 50.94, 6.96], ['München', 48.14, 11.58], ['Frankfurt', 50.11, 8.68], ['Leipzig', 51.34, 12.37], ['Magdeburg', 52.13, 11.63], ['Bielefeld', 52.02, 8.53]];
  function zeichne() {
    cancelAnimationFrame(raf); const m = document.querySelector('.karte'); if (!m || !Z.length) return;
    const c = m.firstElementChild, P = m.lastElementChild, g = c.getContext('2d'), W = m.clientWidth, H = m.clientHeight, r = devicePixelRatio || 1; c.width = W * r; c.height = H * r;
    const mi = mitte(), ziel = { a: mi.p[0], b: mi.p[1], s: Math.max(geo.km * 1.25, 14) }, von = vw || { a: 51.2, b: 10.4, s: 470 }, t0 = performance.now(), dauer = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1100, zahl = {};
    const pin = gefiltert().filter(x => km(x) <= geo.km).map(x => { const p = ort(x.plz), k = p.join(); zahl[k] = (zahl[k] || 0) + 1; return { x, p, k, n: zahl[k] - 1 }; });
    P.innerHTML = pin.map(q => `<span class="${q.x.art === 'Biete' ? 'hi' : ''}">${q.x.art === 'Biete' ? 'Hilft' : 'Sucht'}</span>`).join('');
    const bild = jetzt => {
      const u = dauer ? Math.max(0, Math.min(1, (jetzt - t0) / dauer)) : 1, z = 1 - Math.pow(1 - u, 4);
      vw = { a: von.a + (ziel.a - von.a) * z, b: von.b + (ziel.b - von.b) * z, s: Math.exp(Math.log(von.s) + (Math.log(ziel.s) - Math.log(von.s)) * z) };
      const px = Math.min(W, H) / 2 / (vw.s / 111.2), X = o => W / 2 + (o - vw.b) * .615 * px, Y = l => H / 2 - (l - vw.a) * px, R = geo.km / 111.2 * px, cx = X(mi.p[1]), cy = Y(mi.p[0]);
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#d9105f40'; g.strokeStyle = '#ff8ab6'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R * Math.min(1, .2 + z), 0, 7); g.fill(); g.stroke();
      const d = Math.max(1, Math.min(4, px / 45)); for (const q of Z) { const x = X(q[2]), y = Y(q[1]); if (x < -5 || y < -5 || x > W + 5 || y > H + 5) continue; g.fillStyle = Math.hypot(x - cx, y - cy) < R ? '#ff8ab6' : '#77778a'; g.beginPath(); g.arc(x, y, d, 0, 7); g.fill(); }
      g.font = '700 13px Ar,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#dcdce6'; for (const [n, a, b] of ORTE) { if (vw.s > 200 && !'Hamburg Berlin Hannover Köln München'.includes(n)) continue; const x = X(b), y = Y(a); if (x > 30 && y > 14 && x < W - 30 && y < H - 10) g.fillText(n, x, y - 8); }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
      pin.forEach((q, i) => { const t = zahl[q.k], w = q.n / t * 6.283 - 1.57, o = t > 1 ? 34 : 0; P.children[i].style.cssText = `left:${X(q.p[1]) + Math.cos(w) * o}px;top:${Y(q.p[0]) + Math.sin(w) * o}px`; });
      if (u < 1) raf = requestAnimationFrame(bild);
    };
    bild(performance.now());
  }

  const start = () => `<section class="oben"><div class="w zwei"><div><h1>${T('Börse Überschrift')}</h1><p class="gross">${T('Börse Text')}</p><p><a class="b p" href="#neu">Eintrag aufgeben</a></p><label for="ort">PLZ oder Ort</label><div class="ortf"><input id="ort" autocomplete="off" inputmode="search" placeholder="31319 oder Sehnde" value="${e(geo.q)}"><div id="vor" hidden></div></div><div class="ch" role="group" aria-label="Umkreis">${[5, 10, 50, 100].map(k => `<button data-km="${k}" aria-pressed="${k === geo.km}">${k} km</button>`).join('')}</div><p id="summe" role="status"></p></div><div class="karte" aria-hidden="true"><canvas></canvas><div></div></div></div></section>
    <section class="w"><h2>Einträge</h2><div class="ch" role="group" aria-label="Art der Einträge">${[['Alle', 'Alle'], ['Suche', 'Sucht Hilfe'], ['Biete', 'Bietet Hilfe']].map(([k, t]) => `<button data-art="${k}" aria-pressed="${k === art}">${t}</button>`).join('')}</div><label for="wort">Nach Stichwort suchen</label><input id="wort" type="search" placeholder="zum Beispiel Urlaub" value="${e(wort)}"><div id="liste"></div><p class="klein">${T('Börse Fußnote')}</p></section>
    <section class="w"><div class="regel"><h2>${T('Börse Regel Titel')}</h2><p class="gross">${T('Börse Regel Text')}</p></div><div class="sich"><h2>${T('Börse Sicherheit Titel')}</h2><p class="gross">${T('Börse Sicherheit Text')}</p><ul>${T('Börse Sicherheit Punkte').split(/;(?=\s|$)/).filter(x => x.trim()).map(x => `<li>${x.trim()}</li>`).join('')}</ul></div><p class="gross"><b>Wofür ist das?</b> ${T('Börse Hinweis')}</p></section>`;
  const kopf = t => `<section class="oben schmal"><div class="w"><h1>${t}</h1>${an() ? '<p><a href="#">Zu den Einträgen</a></p>' : ''}</div></section>`;
  const impressum = () => kopf('Impressum') + `<section class="w"><p><b>${T('Impressum Name')}</b><br>${T('Impressum Adresse')}</p><p>${[S('E-Mail') || 'info@dogrescue.de', S('Telefon')].filter(Boolean).map(e).join('<br>')}</p>${['Impressum Vorstand', 'Impressum Register', 'Impressum Hinweis'].map(k => T(k) && `<p>${T(k)}</p>`).join('')}<p>Postleitzahlen und Orte: <a href="https://www.geonames.org/">GeoNames</a>, Lizenz CC BY 4.0</p></section>`;
  function seite() {
    const h = location.hash.slice(1), m = /^(neu|antwort|eintrag|bestaetigen|gespraech)(?:=([\w-]+))?$/.exec(h); V = null; cancelAnimationFrame(raf);
    if (h === 'impressum') M.innerHTML = impressum();
    /* Ausgeschaltet: nichts Neues mehr, laufende Gespräche gehen weiter */
    else if (!an() && !(m && /^(eintrag|bestaetigen|gespraech)$/.test(m[1]))) M.innerHTML = kopf(T('Börse Überschrift')) + `<section class="w"><h2>Die Nachbarschaftshilfe macht gerade Pause</h2><p class="gross">Im Moment nehmen wir keine Einträge an. Laufende Gespräche erreichst du weiter über den Link in deiner E-Mail.</p><p><a class="b" href="${e(web())}">Zur Website</a></p></section>`;
    else if (m) {
      M.innerHTML = kopf(T('Börse Überschrift')) + '<section class="w"><div id="bo"></div></section>'; let da = false;
      V = boerseAnsicht($('bo'), rufen, { liste: () => { location.hash = ''; }, gegangen: (a, k) => { const n = '#' + a + (k ? '=' + k : ''); if (da && location.hash !== n) { history.pushState(null, '', n); scrollTo(0, 0); } } }, [m[1], m[2]]); da = true;
    } else { M.innerHTML = start(); vw = null; liste(); zeichne(); laden(); }
  }
  addEventListener('hashchange', () => { if (location.hash === '#inhalt') return; seite(); scrollTo(0, 0); const q = M.querySelector('h1'); if (q) { q.tabIndex = -1; q.focus({ preventScroll: true }); } });
  document.querySelector('.sprung').onclick = v => { v.preventDefault(); M.focus(); };
  const waehle = x => { geo.q = x[0]; geo.c = { p: [x[1][1], x[1][2]], n: x[2] }; $('ort').value = x[0]; $('vor').hidden = true; liste(); };
  M.addEventListener('click', v => {
    const b = v.target.closest('button'); if (!b) return; const s = b.dataset, druck = n => document.querySelectorAll(`[data-${n}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    if (s.km) { geo.km = +s.km; druck('km'); liste(); } if (s.art) { art = s.art; druck('art'); liste(); } if (s.vor) { waehle(vor[+s.vor]); $('ort').focus(); } if ('neuladen' in s) { L = null; liste(); laden(); }
  });
  M.addEventListener('input', v => {
    const t = v.target; if (t.id === 'wort') { wort = t.value.trim(); liste(); }
    if (t.id === 'ort') {
      geo.q = t.value; vor = suche(t.value); if (/^\d{5}$/.test(t.value.trim()) && vor[0]) return waehle(vor[0]);
      const g = $('vor'); g.hidden = t.value.trim().length < 2; g.innerHTML = vor.map((x, i) => `<button data-vor="${i}">${e(x[0])}</button>`).join('') || '<p>Kein Ort gefunden</p>'; if (!t.value.trim() && geo.c) { geo.c = null; liste(); }
    }
  });
  M.addEventListener('keydown', v => { if (v.target.id === 'ort' && v.key === 'Enter' && vor[0]) waehle(vor[0]); if (v.key === 'Escape' && $('vor')) $('vor').hidden = true; });
  let br = innerWidth; addEventListener('resize', () => { if (innerWidth !== br) { br = innerWidth; zeichne(); } });
  /* Neue Nachrichten holen, solange ein Gespräch offen vor einem liegt */
  setInterval(() => { const b = $('bo'), a = document.activeElement; if (b && V && !document.hidden && V.wo()[0] === 'gespraech' && b.getAttribute('aria-busy') !== 'true' && !(b.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) && !b.querySelector('form:not([hidden])[data-f=melden]')) V.neu(); }, 30000);
  /* Bleibt eine Anfrage stecken, startet nach 5 und 12 Sekunden eine neue */
  const hol = (u, art) => new Promise((ok, no) => { let n = 0, weg = 0; const los = () => { const k = n++; fetch(u + (k ? (u.includes('?') ? '&' : '?') + 'n=' + k : ''), { cache: u.includes('?') ? 'no-cache' : 'default' }).then(r => { if (!r.ok) throw Error(r.status); return r[art](); }).then(ok, x => { if (++weg > 2 || x.message === '404') no(x); }); }; los(); setTimeout(los, 5e3); setTimeout(los, 12e3); setTimeout(no, 3e4); });
  const frisch = '?' + Math.floor(Date.now() / 3e5);
  /* Sprache: dieselbe Wahl wie auf der Website (dogsprache). Neu zeichnen, wenn sie gewechselt wird. */
  const fuss = () => { $('fuss').innerHTML = `<p><b>${T('Impressum Name')}</b><br>${T('Impressum Adresse')}</p><p><a href="${e(web())}">Zur Website</a><a href="#impressum">Impressum</a><a href="https://www.dogrescue.de/datenschutzverordnung">Datenschutz</a><a href="mailto:${e(S('E-Mail') || 'info@dogrescue.de')}">E-Mail schreiben</a></p>`; };
  const spr = boerseSprache(l => hol('sprache/' + l + '.json' + frisch, 'json'));
  hol('orte.csv', 'text').catch(() => '').then(t => { Z = t.trim().split('\n').slice(1).map(l => { const p = l.split(','); return [p[0], +p[1], +p[2], p[3].split('|')]; }); ortDa = true; if ($('liste')) { liste(); zeichne(); } });
  Promise.all([hol(BOERSE_DATEN + frisch, 'json').catch(() => ({})), Promise.race([spr, new Promise(k => setTimeout(k, 7000))])]).then(([d]) => {
    D = d;
    document.documentElement.dataset.design = (/[?&]design=(\w+)/.exec(location.search)?.[1] || S('Design')).toLowerCase();
    document.querySelectorAll('[data-web]').forEach(a => { a.href = web(); });
    fuss(); seite();
  });
})();
