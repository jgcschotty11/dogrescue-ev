/* Übersetzt die fertige Seite. Quelle: sprache/en.json usw. (gebaut von scripts/sprachen_teilen.py aus sprachen.json hier im Ordner).
   Was Menschen selbst schreiben, trägt data-nt und bleibt, wie es ist. {0} steht für Namen und Zahlen, {t} für ein Wort, das selbst übersetzt wird. */
function boerseSprache(holen) {
  var NAMEN = [['de', 'Deutsch'], ['en', 'English'], ['tr', 'Türkçe'], ['ar', 'العربية'], ['pl', 'Polski'], ['ru', 'Русский']], H = document.documentElement, W = {}, M = [], alt = new WeakMap(), wahl = document.getElementById('spr'), kurz = document.getElementById('sprk');
  var klar = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  function satz(s) {
    var k = s.replace(/\s+/g, ' ').trim(); if (!k || !/\p{L}/u.test(k)) return s;
    var z = W[k];
    for (var i = 0; !z && i < M.length; i++) { var m = M[i].r.exec(k); if (m) { var g = {}; M[i].n.forEach(function (n, x) { g[n] = n === '{t}' ? W[m[x + 1]] || m[x + 1] : m[x + 1]; }); z = M[i].z.replace(/\{\w\}/g, function (n) { return g[n]; }); } }
    if (!z) { if (H.lang !== 'de') (window.boerseFehlt = window.boerseFehlt || {})[k] = 1; return s; }
    return /^\s*/.exec(s)[0] + z + /\s*$/.exec(s)[0];
  }
  function eins(o, name, lesen, setzen) {
    var v = lesen(); if (!v) return; var a = alt.get(o) || {}, x = a[name], q = x && x[1] === v ? x[0] : v, n = H.lang === 'de' ? q : satz(q);
    a[name] = [q, n]; alt.set(o, a); if (n !== v) setzen(n);
  }
  function lauf() {
    var w = document.createTreeWalker(document.body, 5, { acceptNode: function (n) { return n.nodeType === 1 && (n.hasAttribute('data-nt') || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CANVAS)$/.test(n.tagName)) ? 2 : 1; } }), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) (function (t) { eins(t, 't', function () { return t.data; }, function (v) { t.data = v; }); })(n);
      else ['aria-label', 'placeholder', 'title'].forEach(function (k) { var el = n; if (el.hasAttribute(k)) eins(el, k, function () { return el.getAttribute(k); }, function (v) { el.setAttribute(k, v); }); });
    }
    eins(document, 'titel', function () { return document.title; }, function (v) { document.title = v; });
  }
  function setze(l, merken) {
    return (l === 'de' ? Promise.resolve({}) : holen(l)).then(function (j) {
      W = {}; M = [];
      Object.keys(j).forEach(function (k) { if (!/\{\w\}/.test(k)) { W[k] = j[k]; return; } var n = k.match(/\{\w\}/g); M.push({ r: new RegExp('^' + k.split(/\{\w\}/).map(klar).join('(.+?)') + '$'), n: n, z: j[k], l: k.length }); });
      M.sort(function (a, b) { return b.l - a.l; });
      H.lang = l; H.dir = l === 'ar' ? 'rtl' : 'ltr'; wahl.value = l; kurz.textContent = l.toUpperCase(); if (merken) try { localStorage.dogsprache = l; } catch (x) {} lauf();
    }).catch(function () { wahl.value = H.lang; });
  }
  wahl.innerHTML = NAMEN.map(function (x) { return '<option value="' + x[0] + '" lang="' + x[0] + '">' + x[1] + '</option>'; }).join('');
  wahl.onchange = function () { setze(wahl.value, true); };
  new MutationObserver(function () { if (H.lang !== 'de') lauf(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  var g; try { g = localStorage.dogsprache; } catch (x) {}
  var ist = function (l) { return NAMEN.some(function (x) { return x[0] === l; }); }, l = (/[?&]lang=(\w\w)/.exec(location.search) || [])[1] || g || (navigator.languages || [navigator.language]).map(function (x) { return x.slice(0, 2); }).filter(ist)[0];
  return setze(ist(l) ? l : 'de');
}
