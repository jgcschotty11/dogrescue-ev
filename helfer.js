/* Woofi, der Helfer. Kostenlos, ohne KI und ohne fremden Dienst: sucht im Gerät des Besuchers in daten.json
   (Tabs Helfer, Fragen, Hunde, Freilauf, Termine, Wunschliste). Wird erst beim ersten Öffnen geladen und nutzt
   die Funktionen aus index.html, die dort bei „Woofi“ übergeben werden (H). Neue Antworten kommen in den Tab Helfer, nicht hierher. */
window.helfer = H => {
  const { vml, vda, vrow, GR, hr, tr, tx, T, S, crit, all, here, age, bei, fo, li, col, src, slug, st, ver, e, ja, ask, tel, eur, fl, term, paras, AL, draw, $ } = H;
  const falt = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/ı/g, 'i').replace(/ł/g, 'l')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  /* Begriffe in allen sechs Sprachen. Trifft ein Muster die Frage und auch Frage oder Stichwörter einer Zeile, passt die Zeile.
     Zahl = Gewicht. Allgemeine Wörter wie „wann“ zählen wenig. */
  const B = {
    adoption: [1, /adopt|uebernehm|vermittel|ablauf|laeuft|zu mir nehm|evlat|sahiplen|تبني|تبن |adopc|przygarn|усынов|взять собак|забрать собак/],
    kennen: [1, /kennenlern|kennen lern|besuch|treffen|anschau|interess|\bmeet|visit|tanis|ziyaret|زيار|التعرف|لقاء|odwiedz|pozna|познаком|посетит|встретит/],
    kosten: [.7, /kost(?!enlos)|preis|teuer|gebuehr|bezahl|euro|\bcost|price|\bfee|how much|ucret|fiyat|kac para|سعر|تكلف|يكلف|رسوم|koszt|\bcen|oplat|стои|цена|сколько|плат/],
    voraus: [1, /voraussetz|bedingung|anforder|wohnung|garten|vermiet|miete|berufstaet|vollzeit|erfahr|anfaeng|vorkontroll|hausbesuch|requirement|condition|apartment|\bflat\b|garden|landlord|experience|beginner|\bsart|daire|bahce|tecrube|شرط|شروط|شقه|حديقه|خبره|warunk|mieszkan|ogrod|doswiadcz|услови|квартир|\bсад|опыт/],
    welche: [.5, /welche hund|alle hund|hunde habt|hunde gibt|hunde such|wie viele|which dogs|what dogs|all dogs|how many|hangi kopek|kac kopek|اي كلاب|كم كلب|الكلاب المتاح|jakie psy|ile psow|какие собак|сколько собак/],
    leben: [.8, /wo leben|wo sind die hund|wo wohn|where do the dog|where are the dog|where do they live|nerede yas|kopekler nerede|اين تعيش|اين الكلاب|gdzie mieszk|gdzie sa psy|где жив|где собак/],
    bald: [1, /kommt bald|kommen bald|unterwegs|naechste ankunft|neue hund|coming soon|new dog|arriv|yakinda|yeni kopek|قريبا|جديد|wkrotce|nowe psy|скоро|новые собак/],
    gesund: [1, /gesund|geimpf|impf|kastrier|gechip|chip|krank(?!enhaus)|parasit|entwurm|health|vaccin|neuter|spay|sagli|asil|kisir|صحي|تطعيم|ملقح|تعقيم|zdrow|szczep|kastr|sterylizo|здоров|привит|вакцин|кастр|стерилиз/],
    rasse: [1, /rasse|mischling|breed|\birk|cins|سلاله|فصيله|\bras[ay]|пород/],
    helfen: [.6, /helfen|unterstuetz|mithelf|ehrenamt|mitmach|\bhelp\b|support|volunteer|yardim|gonullu|destek|مساعده|اساعد|تطوع|دعم|pomoc|pomag|wolontar|wesprz|помо[чщгж]|волонт|поддерж/],
    spenden: [1, /spende(?!nquitt)|ueberweis|paypal|iban|bankverbind|donat|bagis|تبرع|التبرع|datk|darowizn|wplac|przelew|пожертв|донат|перевод/],
    quittung: [1.6, /quittung|bescheinig|steuer|absetz|receipt|\btax|makbuz|vergi|ايصال|ضريب|pokwitow|podat|zaswiadcz|квитанц|налог|справк/],
    wofuer: [.8, /wofuer|wohin geht|verwendet|gebraucht|what for|used for|where does the money|ne icin|nereye|لماذا|اين تذهب|na co|gdzie ida|на что|куда ид/],
    pate: [1.2, /\bpate|patenschaft|sponsor|godparent|koruyucu|hami|كفال|رعايه كلب|adopcja wirtual|patron|opiekun wirt|опекун|шефств|спонсор/],
    pflege: [1.2, /pflegestelle|pflegehund|pflegefamil|zeitweise aufnehm|foster|gecici (?:yuva|aile|ev)|حضان|رعايه مؤقت|dom tymczas|tymczasow|передержк|временн/],
    mitglied: [1.2, /mitglied|beitret|beitrag|member|\bjoin|\buye|عضو|czlon|член|вступит/],
    sachen: [1.2, /sachspend|futter|decke|leine\b|leinen(?!pflicht|zwang)|spielzeug|wunschliste|sachen|food|blanket|\btoys|wish ?list|mama|battaniye|esya|طعام|بطاني|لعب|karm[ay]|\bkoc|zabawk|rzeczy|корм|одеял|игрушк|вещи/],
    firma: [1.2, /firma|firmen|unternehmen|betrieb|company|business|sirket|firma|شركه|شركت|firm|przedsieb|компани|фирм|бизнес/],
    freilauf: [1.2, /freilauf|hundewiese|auslauf|hundeplatz|haimar|off ?leash|free ?run|dog park|dog run|serbest|kopek park|ساحه|حديقه الكلاب|ركض|wybieg|выгул|площадк/],
    wann: [.3, /\bwann|uhrzeit|oeffnungszeit|\bwhen|what time|opening|ne zaman|saat|متي|موعد|مواعيد|kiedy|godzin|когда|во сколько|время/],
    termine: [1, /termin|veranstalt|\bfest\b|sommerfest|event|etkinlik|فعالي|wydarze|мероприят|событи/],
    betreuung: [1.2, /aufpass|passt auf|auf meinen hund|betreu|urlaub|gassi|krankenhaus|hundesitt|boerse|dog ?sit|look after|take care of my|vacation|holiday|hastane|tatil|kopegime (?:kim )?bak|اجازه|يعتني|مستشفي|opiek[aeiu] (?:nad )?(?:moi|psem)|zaopiekow|wakacj|urlop|szpital|присмотр|отпуск|больниц/],
    notfall: [1.5, /notfall|dringend|verletzt|blutet|\bin not\b|misshandel|gequael|emergency|urgent|injured|poison|abus|acil|yarali|zehir|طوارئ|عاجل|مصاب|جريح|تسمم|nagly|pilne|rann|zatru|экстрен|срочн|ранен|отрав/],
    gift: [1.6, /gefressen|giftkoeder|vergift|verschluckt|ate (?:some |a )?(?:choc|grape|poison)|eaten|swallow|yedi|zehir|اكل |ابتلع|تسمم|zjadl|polkn|zatru|съел|проглот|отрав/],
    gefunden: [1.6, /hund gefunden|hund zugelaufen|zugelaufen|streun|found a dog|found dog|stray|kopek buldum|sokak kopeg|basibos|وجدت كلب|كلب ضال|ضال|znalaz\w+ (?:sie )?psa|bezdomn|bezpan|нашел соб|нашла соб|нашли соб|бездомн|бродяч/],
    weg: [1.6, /hund (?:ist )?(?:weg|entlauf|verschwund|vermisst)|entlaufen|weggelaufen|vermiss|lost my dog|dog is missing|ran away|missing dog|kopegim (?:kayip|kayb|kact)|kayip kopek|kaybol|فقدت كلب|ضاع كلب|كلبي ضاع|كلبي مفقود|zgubil|zaginal|uciekl|uciek|потерял|пропал|убежал/],
    abgeben: [1.6, /abgeben|abzugeben|weggeben|nicht (?:mehr )?behalten|give up my dog|rehome my|surrender|cant keep|can t keep|kopegimi (?:birak|ver)|bakamiyorum|التخلي|اتخلي|التنازل|oddac (?:mojego )?psa|oddac|отдать/],
    verein: [1, /wer seid|wer steckt|gegruendet|gruender|petra|belinda|vorstand|ueber euch|who are you|founder|about you|kimsiniz|kurucu|من انتم|مؤسس|kim jestes|zaloz|кто вы|основа/],
    ueber: [2.3, /wie hat (?:alles|das|es) (?:alles )?angefangen|how did (?:it|this|they|you) (?:all )?(?:start|begin)|nasil basladi|كيف بدا|jak (?:to )?sie (?:to )?zaczelo|как (?:все|это) начал|^(?:the |der |den )?dog ?res\w*(?: e ?v)?$|(?:was ist|wer ist|was macht|erzaehl\w*|info\w*|mehr|ueber|what is|what does|who is|tell me|about|nedir|hakkinda|anlat|ما هي|ما هو|عن|اخبرني|co to jest|czym jest|opowiedz|что такое|расскажи\w*|о) (?:\S+ ){0,3}?(?:dog ?res|(?:euren |eurem |den |dem |der |your |the |this )(?:verein|club|charity|organi[sz]ation|rescue)\b)|was macht ihr(?: so| eigentlich| genau)?$|erzaehl\w* (?:mir )?(?:was |etwas |mehr )?(?:von|ueber) euch|wer seid ihr|what do you do$|tell me (?:more )?about (?:you|yourselves|us)$|who are you|ne yapiyorsunuz|kimsiniz|derneginiz|ماذا تفعلون|من انتم|جمعيتكم|co robicie|kim jestescie|waszym? stowarzysz|чем вы занимаетесь|кто вы|вашем обществ/],
    rumaenien: [1.2, /rumaen|cristina|ausland|strassenhund|romania|abroad|romanya|رومانيا|rumun|румын/],
    kontakt: [1, /kontakt|erreich|telefon|anruf|e mail|email|schreib|nummer|contact|phone|\bcall|iletisim|telefon|ulas|اتصال|هاتف|رقم|تواصل|zadzwon|kontakt|связат|телефон|позвон|контакт/],
    wo: [.6, /wo seid ihr|wo ist|wo findet|adresse|anfahrt|standort|where is|where are you|address|location|nerede|adres|اين انتم|اين يقع|عنوان|gdzie jest|gdzie|\badres|где вы|где наход|адрес/],
    hundesteuer: [2.2, /hundesteuer|steuer fuer (?:den |einen |meinen )?hund|dog tax|dog licen[cs]e fee|kopek vergi|ضريبه الكلاب|ضريبه الكلب|podat\w* od ps|налог\w* на собак/],
    stubenrein: [2.4, /stubenrein|house ?train|housebr|house ?broken|tuvalet egit|potty|czystosci|приучить к туалет|تدريب الكلب علي (?:الحمام|المرحاض)/],
    fressen: [1.3, /nicht (?:fressen|essen)|nicht fuettern|not eat|cannot eat|can t eat|toxic|giftig|ne yiyemez|yememeli|لا (?:ياكل|يجب ان ياكل)|nie moze jesc|нельзя есть|ядовит/],
    training: [1.2, /hundetrain|hundeschul|erziehung|trainer|training|egitim|تدريب|szkol|treser|дрессир|тренир/],
    gemein: [1.2, /gemeinnuetz|serioes|anerkannt|charity|non ?profit|registered|hayir kurum|kar amac|خيري|غير ربحي|pozytku|charytat|благотвор|некоммерч/],
    geschichte: [1, /geschichten|erfahrungsbericht|interview|video|stories|hikaye|قصص|histori|истори/]
  };
  /* Fragen zu einem bestimmten Hund: Begriff, Bezeichnung, Antwort */
  const F = [
    [/\balt\b|alter|geboren|how old|\bage\b|kac yas|yasi|عمر|ile (?:ma )?lat|wiek|сколько лет|возраст/, 'Alter', d => age(d)],
    [/gross|groesse|klein|how big|size|boyu|büyükl|buyuk|حجم|كبير|wielk|duz|размер|больш/, 'Größe', d => d.Größe && 'etwa ' + d.Größe],
    [/\bwo\b|wohnt|lebt|where|nerede|اين|gdzie|где/, 'Lebt', d => bei(d)],
    [/katze|\bcat|kedi|قط|\bkot|кош/, 'Katzen', d => d.Katzen],
    [/kind|child|\bkid|cocuk|طفل|اطفال|dziec|дет/, 'Kinder', d => AL.find(x => x[0] === 'Kinder')[1](d)],
    [/ander\w* hund|zweithund|artgenoss|other dog|diger kopek|كلاب اخري|inn\w+ ps|друг\w+ собак/, 'Andere Hunde', d => AL.find(x => x[0] === 'Andere Hunde')[1](d)],
    [/allein|\balone|yalniz|وحده|\bsam[a]? /, 'Alleine bleiben', d => d['Alleine bleiben']],
    [/\bauto|\bcar\b|araba|سياره|samoch|машин/, 'Autofahren', d => d.Autofahren],
    [/leine|leash|tasma|رسن|smycz|повод/, 'An der Leine', d => d.Leine],
    [/stubenrein|house ?train|house ?broken|tuvalet|czysto|приучен/, 'Stubenrein', d => d.Stubenrein],
    [/rasse|breed|\birk|cins|سلاله|\bras[ay]|пород/, 'Rasse', d => d.Rasse],
    [/gesund|geimpf|kastr|gechip|health|vaccin|neuter|sagli|asil|صحي|zdrow|szczep|здоров|привит/, 'Gesundheit', d => [tx('Hund Gesundheit'), d.Gesundheit].filter(Boolean).join('. ')],
    [/ruede|huendin|maennlich|weiblich|geschlecht|male\b|gender|cinsiyet|ذكر|انثي|samiec|suka|кобел|пол\b/, 'Geschlecht', d => d.Geschlecht],
    [/ruhig|lebhaft|energie|aktiv|temperament|calm|active|sakin|هادئ|spokoj|aktyw|спокои|активн/, 'Energie', d => d.Tempo]
  ];
  const FUELL = new Set('der die das den dem des ein eine einen einem einer und oder aber ich du wir ihr sie es er mich mir dir uns euch mein meine meinen meinem dein deine euer eure ist sind war hat habe haben habt kann koennen kannst muss will moechte wie was wer wo wann warum welche welcher welches zu zum zur bei mit von vom fuer auf an in im am um aus nach auch noch denn mal bitte gibt es nicht kein keine so ja nein hund hunde hunden hundes sein seine seinen ihre ihren eure euren eurem guten gute morgen vielen viele heute gerade schon mehr immer nur einfach etwas alle erzaehl erzaehlen darf duerfen the a an is are do does can i you my me to of for and in on at how what who where when dog dogs'.split(' '));
  const worte = s => falt(s).split(' ').filter(w => w.length > 2 && !FUELL.has(w));
  const treffer = t => Object.keys(B).filter(k => B[k][1].test(t));
  const gleich = (a, b) => a === b || (a.length > 4 && b.length > 4 && (a.startsWith(b.slice(0, Math.max(5, b.length - 2))) || b.startsWith(a.slice(0, Math.max(5, a.length - 2)))));
  const abstand = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; };

  const ziel = name => name === 'Helfen' ? ['helfen', 'Helfen'] : GR().flatMap(g => g[2]).find(x => x[1] === name);
  function zeilen() {
    const l = (H.D.Helfer || []).filter(x => x.Frage.trim() && ja(x.Sichtbar)).map(x => ({ f: x.Frage, a: x.Antwort, k: x['Stichwörter'], z: x['Knopf führt zu'].trim(), d: x['Dazu zeigen'].trim() }));
    for (const x of H.D.Fragen) if (x.Frage.trim() && ja(x.Sichtbar)) l.push({ f: x.Frage, a: x.Antwort, k: '', z: 'Fragen', d: /ruf uns an|anrufen/i.test(x.Antwort) ? 'Telefon' : '' });
    return l.filter(x => (!x.z || ziel(x.z)) /* Seite im Sheet ausgeschaltet: Antwort auch */ && (!/hundetrain/i.test(x.f) || ja(S('Belindas Website zeigen')))).map(x => {
      const t = falt(x.f + ' , ' + x.k), fr = falt(x.f);
      return { ...x, b: treffer(t), bf: treffer(fr), s: [x.k, ...(H.LG === 'de' ? [] : [tr(x.k)])].join(',').split(/[,،]/).map(falt).filter(Boolean), w: [...worte(x.f), ...worte(x.k), ...(H.LG === 'de' ? [] : [...worte(tr(x.f)), ...worte(tr(x.k))])] };
    });
  }
  /* Beste Zeilen zur Frage, die besten zuerst */
  function suche(q) {
    const Z = zeilen(); let t = falt(q); const w = worte(q), alle = [...new Set(Z.flatMap(z => z.w))];
    /* Tippfehler: unbekanntes Wort durch das ähnlichste bekannte ergänzen */
    for (const x of [...w]) if (x.length > 5 && !treffer(x).length && !alle.some(y => gleich(x, y))) { const n = alle.filter(y => y.length > 5 && y[0] === x[0]).map(y => [abstand(x, y), y]).sort((a, b) => a[0] - b[0])[0]; if (n && n[0] <= (x.length > 7 ? 2 : 1)) { t += ' ' + n[1]; w.push(n[1]); } }
    const b = treffer(t);
    /* Mitgliedschaft ist im Sheet ausgeschaltet: dann nur Antworten, die das Wort als Stichwort haben (Pfotenfreund) */
    if (b.includes('mitglied') && !ziel('Mitglied werden')) return Z.filter(z => z.b.includes('mitglied')).map(z => ({ ...z, p: 9 }));
    return Z.map(z => {
      let p = 0;
      for (const k of b) if (z.b.includes(k)) p += B[k][0] * (z.bf.includes(k) ? 1 : .85);
      const g = w.filter(x => z.w.some(y => gleich(x, y))); p += Math.min(1.2, g.reduce((n, x) => n + (z.w.some(y => y === x || Math.abs(y.length - x.length) < 4 && gleich(x, y)) ? (x.length > 5 ? .55 : .4) : .25), 0));
      /* Stichwort steht wörtlich in der Frage */
      const wort = z.s.filter(x => (' ' + t + ' ').includes(' ' + x + ' ')); if (wort.length) p += .5 + .25 * Math.max(...wort.map(x => x.split(' ').length));
      if (z.z === 'Fragen') p += .05;
      if (falt(z.f) === falt(q) || falt(tr(z.f)) === falt(q)) p += 9;
      return { ...z, p: p - z.bf.filter(k => !b.includes(k)).length * .08 };
    }).filter(z => z.p >= .4).sort((x, y) => y.p - x.p);
  }

  const mini = d => { const u = li(d.Freisteller)[0] || fo(d)[0]; return `<a class="hm" href="#${slug(d.Name)}" style="--c:${col(d)}"><span class="hi0">${u ? `<img src="${src(u)}" alt="">` : ''}</span><span><b>${e(d.Name)}</b><small>${e([age(d), ver(d) ? '' : d.Größe && 'etwa ' + d.Größe, bei(d) || (st(d) === 'unterwegs' ? 'Kommt bald' : '')].filter(Boolean).join(', '))}</small></span></a>`; };
  const nr = () => `<a class="b p" href="${tel()}">Anrufen: <bdi dir="ltr">${e(S('Telefon'))}</bdi></a>`;
  const schreib = (q, t = 'Etwas anderes') => `<a class="b o" href="${ask(t, q)}">Nachricht schreiben</a>`;
  const kasten = (h, l) => l.length ? `<ul class="hl">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : h ? `<p>${h}</p>` : '';
  function dazu(w) {
    if (w === 'Freilaufzeiten') return kasten('Gerade findet kein Freilauf statt.', fl().map(x => `<b>${e(x.Tag)}</b>, <span>${e(x.Von)} bis ${e(x.Bis)} Uhr</span>, <span>${e(x['Für wen'])}</span>`)) + `<p>${T('Freilauf Adresse')}</p>`;
    if (w === 'Nächste Termine') return kasten('Gerade steht kein Termin fest.', term().slice(0, 3).map(x => `<b>${e(x.Datum)}</b>${x.Uhrzeit ? `, <span>${e(x.Uhrzeit)}</span>` : ''}: <span>${e(x.Titel)}</span>${x.Ort ? ` (<span>${e(x.Ort)}</span>)` : ''}`));
    if (w === 'Wunschliste') return kasten('', H.D.Wunschliste.filter(x => x.Gegenstand.trim() && ja(x.Sichtbar)).map(x => `<span>${e(x.Gegenstand)}</span>${ja(x.Dringend) ? ' <b>dringend</b>' : ''}`));
    if (w === 'Bankverbindung') return `<p data-nt><b>${e(S('Empfänger'))}</b><br><bdi dir="ltr">${e(S('IBAN'))}</bdi></p><p><button class="ch" data-copy="${e(S('IBAN').replace(/\s/g, ''))}">IBAN kopieren</button></p>`;
    if (w === 'Spendenbeträge') return kasten('', (H.D['Spendenbeträge'] || []).filter(x => x.Wirkung.trim()).map(x => `<b>${e(eur(x['Betrag in Euro']))}</b> <span>${e(x.Wirkung)}</span>`));
    if (w === 'Hunde') return here().slice(0, 3).map(mini).join('');
    if (w === 'Adresse') return `<p><b>Verein:</b> <span>${T('Kontakt Adresse')}</span></p><p><b>Freilauf:</b> <span>${T('Freilauf Adresse')}</span></p>`;
    return '';
  }
  const mehr = l => l.length ? `<h3>Oder meinst du das?</h3><div class="hk">${l.map(z => `<button class="ch" data-hq="${e(z.f)}">${e(z.f)}</button>`).join('')}</div>` : '';
  function karte(z, rest, q) {
    const g = ziel(z.z), k = z.d === 'Telefon';
    return `<h3>${e(z.f)}</h3>${paras(z.a)}${dazu(z.d)}<div class="r">${k ? nr() : ''}${g ? `<a class="b${k ? ' o' : ''}" href="${hr(g[0])}"><span>Zur Seite:</span> <span>${e(g[1])}</span></a>` : ''}${k && !g ? schreib(q) : ''}</div>${mehr(rest)}`;
  }
  /* Bestimmter Hund */
  function hundAntwort(d, q) {
    if (ver(d)) return `<h3>${e(d.Name)}</h3><p>${e(d.Name)} hat schon ein Zuhause gefunden.</p>${mini(d)}`;
    const t = falt(q.replace(new RegExp(d.Name, 'i'), '')), l = F.filter(x => x[0].test(t)).slice(0, 3);
    return `<h3>${e(d.Name)}</h3>${l.map(x => { const a = x[2](d); return `<p><b>${x[1]}:</b> <span>${a ? e(a) : 'Dazu steht noch nichts fest. Frag uns danach.'}</span></p>`; }).join('') || `<p>${e(d.Kurztext)}</p>`}${mini(d)}<div class="r"><a class="b p" href="${ask('Ich möchte einen Hund kennenlernen', 'Ich interessiere mich für ' + d.Name + '.\n' + (l.some(x => !x[2](d)) ? q + '\n' : ''))}">${e(d.Name)} kennenlernen</a></div>`;
  }
  /* Hund nach Wunsch, dieselben Regeln wie „Beschreib deinen Wunschhund“ */
  function wunsch(C, q) {
    const L = here().map(d => { const r = C.map(c => [c.n, c.f(d)]); return { d, j: r.filter(x => x[1] === true), o: r.filter(x => x[1] == null).map(x => x[0]), n: r.filter(x => x[1] != null && x[1] !== true).length }; }).sort((a, b) => b.j.length - a.j.length || a.n - b.n), gut = L.filter(x => x.j.length && !x.n), voll = gut.filter(x => x.j.length === C.length), Z = (gut.length ? gut : L.filter(x => x.j.length)).slice(0, 3), von = Z.length ? Z : L.filter(x => !x.n).slice(0, 3);
    if (!Z.length && !von.length) return `<h3>Gerade passt kein Hund genau.</h3><p>Es kommen immer wieder neue Hunde dazu. Sag uns, wen du suchst.</p><div class="r">${nr()}${schreib(q, 'Ich möchte einen Hund kennenlernen')}</div>`;
    const zeile = x => { const f = x.o.length ? `<p class="hf"><b>Bitte fragen:</b> <span>${e(x.o.join(', '))}</span></p>` : ''; return mini(x.d) + f; };
    return `<h3>${voll.length ? 'Diese Hunde passen zu dir' : Z.length ? 'Diese Hunde kommen deinem Wunsch am nächsten' : 'Dazu steht noch nichts fest. Frag uns nach diesen Hunden:'}</h3><p><b>Gesucht:</b> <span>${e(C.map(c => c.n).join(', '))}</span></p>${von.map(zeile).join('')}<div class="r"><button class="b" data-hw="${e(q)}">Alle Hunde vergleichen</button></div>`;
  }
  function antwort(q) {
    const t = falt(q), W = ' ' + t + ' ', l = suche(q), top = l[0], p = top?.p || 0, rest = l.slice(1).filter(x => x.p > Math.max(.6, p * .55) && x.f !== top.f).slice(0, 2);
    const eilig = ['notfall', 'gift', 'gefunden', 'weg', 'abgeben'].some(k => B[k][1].test(t));
    /* Vermisste Hunde aus dem Tab Vermisst: nach Namen, oder wenn jemand einen Hund vermisst oder gefunden hat */
    const vm = vml().find(x => W.includes(' ' + falt(x.Name) + ' ')); if (vm) return `<h3>${e(vm.Name)}</h3>${vrow(vm)}`;
    const vl = vml().filter(x => !vda(x)), vs = ['gefunden', 'weg'].some(k => B[k][1].test(t)) && vl.length ? `<h3>Diese Hunde werden gerade vermisst</h3>${vl.map(vrow).join('')}` : '';
    if (eilig && p >= .8) return karte(top, rest, q) + vs;
    const h = all().find(d => W.includes(' ' + falt(d.Name) + ' ') || W.includes(' ' + falt(d.Name) + 's ')); if (h) return hundAntwort(h, q);
    const f = (H.D['Zuhause gefunden'] || []).find(x => ja(x.Sichtbar) && falt(x.Name).length > 2 && W.includes(' ' + falt(x.Name) + ' ')); if (f && p < .8) return `<h3>${e(f.Name)}</h3><p>${e(f.Name)} hat schon ein Zuhause gefunden.</p><div class="r"><a class="b" href="#gefunden"><span>Zur Seite:</span> <span>Zuhause gefunden</span></a></div>`;
    let C = crit((/^\S+$/.test(q.trim()) ? 'bei ' : '') + q.replace(/vermittel\p{L}*|freilauf\p{L}*|weglaufen/giu, ' ')).filter(c => c.n !== 'mag andere Hunde' || /ander|zweit|erst|vertraeg|versteh|schon|artgen|other|second|ikinci|diger|اخري|ثان|drug|inn|втор|друг/.test(t));
    /* Ein Ortsname allein in einem längeren Satz ohne Hund ist kein Wunsch */
    if (C.length === 1 && C[0].k && t.split(' ').length > 3 && !/hund|dog|kopek|كل[اب]|\bps[ay]?|собак/.test(t)) C = [];
    const sucht = /such|haette gern|moechte|wuensch|habt ihr|gibt es|looking for|want|do you have|ariyorum|istiyorum|var mi|ابحث|اريد|هل لديكم|szukam|chce|macie|ищу|хочу|есть ли/.test(t);
    if (C.length && (p < .8 || C.length > 1 && p < 1.15 || sucht && p < 1)) return wunsch(C, q);
    if (p >= .45) return karte(top, rest, q);
    return `<h3>${T('Helfer weiß nichts')}</h3><div class="r">${nr()}${schreib(q)}</div>${mehr(l.slice(0, 2))}`;
  }

  const css = `#hf{border:0;padding:0;margin:auto 22px 22px auto;width:min(440px,calc(100vw - 44px));max-height:min(760px,calc(100dvh - 44px));border-radius:28px;background:var(--bg);color:var(--ink);box-shadow:0 20px 60px #0007;overflow:hidden}[dir=rtl] #hf{margin:auto auto 22px 22px}#hf[open]{display:flex;flex-direction:column}#hf::backdrop{background:#0d0d1266}
.hh{display:flex;align-items:center;gap:12px;padding:14px 14px 14px 18px;background:#0d0d12;color:#fff}.hh img{width:56px;height:56px;background:#fff;border-radius:50%;padding:4px}.hh h2{font-size:1.5rem;flex:1;line-height:1.1}.hh button{width:48px;height:48px;border:0;border-radius:50%;background:none;color:#fff;cursor:pointer;display:grid;place-items:center}.hh svg{width:26px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
.hb{overflow-y:auto;padding:18px;overscroll-behavior:contain}#hs{display:flex;gap:8px;margin:10px 0 0}#hs input{flex:1}#hs .b{padding:10px 20px;flex:none}.hb label{margin:0}.hb h3{margin:22px 0 8px}.hb p{margin:.5em 0}#ha:not(:empty){border-bottom:1px solid var(--line);padding-bottom:20px}#ha .r{margin-top:16px;gap:10px}#ha .r .b{min-height:48px;padding:8px 20px;gap:.3em}.hk{display:grid;gap:8px}.hk .ch{text-align:start;border-radius:16px;font-size:1rem;line-height:1.3}.hl{margin:10px 0;padding:0 0 0 1.2em}[dir=rtl] .hl{padding:0 1.2em 0 0}.hl li{margin:4px 0}
.hm{display:flex;align-items:center;gap:14px;margin:10px 0 0;padding:8px;border-radius:20px;background:var(--tint);color:var(--ink)!important;text-decoration:none}.hm b{display:block;font-size:1.25rem;line-height:1.2}.hm small{font-size:.95rem;color:var(--mut)}.hi0{width:72px;height:72px;flex:none;border-radius:14px;background:var(--c);overflow:hidden}.hi0 img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;display:block}.hf{font-size:.95rem;padding:0 8px}.hn{font-size:.92rem;color:var(--mut)}
@media(max-width:860px){#hf,[dir=rtl] #hf{margin:0;width:100%;max-width:none;height:100dvh;max-height:none;border-radius:0}.hh{padding-top:max(14px,env(safe-area-inset-top))}.hb{padding-bottom:40px;flex:1}}
@media(prefers-reduced-motion:no-preference){html:not(.ruhe) #hf[open]{animation:hfr .26s ease-out}@keyframes hfr{from{transform:translateX(70px);opacity:.3}}html[dir=rtl]:not(.ruhe) #hf[open]{animation-name:hfl}@keyframes hfl{from{transform:translateX(-70px);opacity:.3}}}`;
  let dlg;
  function bauen() {
    document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
    dlg = document.createElement('dialog'); dlg.id = 'hf'; dlg.setAttribute('aria-labelledby', 'hft'); document.body.append(dlg);
    dlg.addEventListener('click', v => {
      if (v.target === dlg || v.target.closest('#hfx')) return dlg.close();
      const a = v.target.closest('a,button'); if (!a) return;
      if (a.dataset.hq) { frag(a.dataset.hq, true); return; }
      if ('hw' in a.dataset) { H.wish = a.dataset.hw; dlg.close(); if (location.hash === '#hunde') { draw(); } else location.hash = 'hunde'; setTimeout(() => $('res')?.scrollIntoView({ block: 'start' }), 700); return; }
      if (a.tagName === 'A' && !/^(tel|mailto):/.test(a.getAttribute('href'))) dlg.close();
    });
    dlg.addEventListener('submit', v => { v.preventDefault(); const q = $('hq').value.trim(); if (q) { $('hq').blur(); frag(q); } });
  }
  function frag(q, knopf) {
    if (knopf) $('hq').value = tr(q);
    $('ha').innerHTML = antwort(q); dlg.querySelector('.hb').scrollTop = 0;
    const h = $('ha').querySelector('h3'); h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true });
  }
  function auf() {
    if (!dlg) bauen();
    const start = (H.D.Helfer || []).filter(x => x.Frage.trim() && ja(x.Sichtbar) && ja(x['Am Anfang zeigen'])).slice(0, 6);
    dlg.innerHTML = `<div class="hh"><img src="fotos/woofi-kopf.webp" alt="" width="56" height="56"><h2 id="hft">${T('Helfer Knopf')}</h2><button id="hfx" aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="hb"><form id="hs0"><label for="hq">${T('Helfer Begrüßung')}</label><div id="hs"><input id="hq" autocomplete="off" maxlength="200" enterkeyhint="search" placeholder="Wann ist Freilauf?"><button class="b p">Los</button></div></form><div id="ha"></div>${start.length ? `<h3>Das fragen viele</h3><div class="hk">${start.map(x => `<button class="ch" data-hq="${e(x.Frage)}">${e(x.Frage)}</button>`).join('')}</div>` : ''}<p class="hn">${T('Helfer Hinweis')}</p></div>`;
    dlg.showModal(); if (innerWidth > 860) $('hq').focus(); else $('hft').tabIndex = -1, $('hft').style.outline = 'none', $('hft').focus();
  }
  return { auf, antwort, suche };
};
