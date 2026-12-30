// Die Seite rund um das Handy: Uhr, Rezept mit Vorrat, Designs und Wochenplan
{
const $ = i => document.getElementById(i), ruhig = matchMedia('(prefers-reduced-motion: reduce)'), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), deZahl = x => x.toLocaleString('de-DE', { maximumFractionDigits: 1 });

/* ---- Ein Tag ---- */
const MOMENTE = [
  [6.75, 'heute', 'Alles auf einen Blick', 'Aufgaben, Essen, Training und was bald aufgebraucht werden muss.', 'haus'],
  [9, 'aufgaben', 'Der Tag nimmt Form an', 'Aufgaben haben eine Uhrzeit oder warten, bis Platz ist.', 'haken'],
  [12.75, 'kalorien', 'Kurz notiert, was es gab', 'Die App zählt mit und zeigt, wie viel noch offen ist.', 'flamme'],
  [15.25, 'rezept', 'Was koche ich heute?', 'Das Rezept weiß, was schon im Vorrat liegt und was fehlt.', 'topf'],
  [17.5, 'einkauf', 'Einmal durch den Laden', 'Die Liste ist nach Regalen sortiert. Kein Zurücklaufen.', 'korb'],
  [18.75, 'kochen', 'Schritt für Schritt', 'Große Schrift, eine Uhr daneben, Hände frei.', 'uhr'],
  [20.25, 'fitness', 'Noch schnell bewegen', 'Jeder Satz ein Punkt, jede Woche eine Reihe Balken.', 'hantel'],
  [22.25, 'abend', 'Morgen ist schon sortiert', 'Und die App denkt an Fristen, die man sonst vergisst.', 'mond'],
];
const HIMMEL = [[0, '#070812', '#15172b'], [5, '#16162f', '#3b2c52'], [6.4, '#f3a27c', '#ffe1c4'], [8.5, '#c4e0ff', '#f2f8ff'], [13, '#b5daff', '#f4faff'], [17, '#ffd5a1', '#fff0dc'], [19.2, '#f0876f', '#ffd0a8'], [20.4, '#40305f', '#a2506a'], [21.8, '#14152c', '#292a4e'], [24, '#070812', '#15172b']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hell = c => { const l = c.map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
const himmel = t => { let i = 1; while (HIMMEL[i][0] < t) i++; const [a, b] = [HIMMEL[i - 1], HIMMEL[i]], f = (t - a[0]) / (b[0] - a[0]), m = k => rgb(a[k]).map((v, j) => Math.round(v + (rgb(b[k])[j] - v) * f)); return [m(1), m(2)]; };
const tag = $('tag'), schau = $('schau'), tel = $('handy'), glas = tel.querySelector('.glas'), bahn = $('bahn'), knopf = $('knopf');
let zeit = 6.75, moment = -1, laeuft = false, ziel = null, laenge = 1, weg = null, letzte = 0, halt = 0;
tel.style.cssText += ';' + kleid(DESIGNS[0]);
// Bahn um das Handy: beginnt um Mitternacht unten in der Mitte und läuft im Uhrzeigersinn, mittags ist oben
function baueBahn() {
  const b = schau.clientWidth, h = schau.clientHeight, r = 74, x0 = 26, x1 = b - 26, y0 = 26, y1 = h - 26, d = `M${b / 2} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}Z`;
  bahn.setAttribute('viewBox', `0 0 ${b} ${h}`); bahn.innerHTML = `<path class="ganz" d="${d}"/><path class="weg" d="${d}"/>`; weg = bahn.querySelector('.ganz'); laenge = weg.getTotalLength();
  MOMENTE.forEach(([t], i) => { const p = weg.getPointAtLength(t / 24 * laenge), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 8); c.onclick = () => { stopp(); geh(i); }; bahn.append(c); });
}
function zeige(neu) {
  zeit = ((neu % 24) + 24) % 24; const p = weg.getPointAtLength(zeit / 24 * laenge), b = schau.clientWidth, h = schau.clientHeight, nacht = zeit < 6 || zeit > 20.2, [o, u] = himmel(zeit);
  knopf.style.transform = `translate(${p.x}px,${p.y}px)`; $('schein').style.transform = `translate(${p.x}px,${p.y}px)`; knopf.innerHTML = zeichen(nacht ? 'mond' : 'sonne');
  bahn.querySelector('.weg').setAttribute('stroke-dasharray', `${zeit / 24 * laenge} ${laenge}`); bahn.querySelectorAll('circle').forEach((c, i) => c.classList.toggle('war', zeit >= MOMENTE[i][0] - 0.01));
  const mitte = hell(o.map((v, i) => (v + u[i]) / 2)), weiss = 1.05 / (mitte + 0.05) > (mitte + 0.05) / 0.054; for (const [n, w] of [['--oben', `rgb(${o})`], ['--unten', `rgb(${u})`], ['--schrift', weiss ? '#fff' : '#0c0c0e'], ['--licht', nacht ? 'rgba(150,170,255,.5)' : zeit < 8 || zeit > 17 ? 'rgba(255,226,170,.95)' : 'rgba(255,255,255,.95)']]) tag.style.setProperty(n, w);
  tel.style.setProperty('--schatten', `${(b / 2 - p.x) * 0.16}px ${(h / 2 - p.y) * 0.1 + 14}px 46px rgba(0,0,0,${nacht ? 0.5 : 0.28})`);
  let m = 0; MOMENTE.forEach((x, i) => { const vor = i ? (MOMENTE[i - 1][0] + x[0]) / 2 : 0; if (zeit >= vor) m = i; }); $('zeit').textContent = uhrzeit(zeit);
  if (m !== moment) wechsle(m); else { glas.querySelector('.uhr').textContent = uhrzeit(zeit); const li = glas.querySelectorAll('.inhalt li'), [, s] = MOMENTE[m]; if (s === 'heute' || s === 'aufgaben') AUFGABEN.forEach((a, i) => li[i]?.classList.toggle('fertig', zeit >= a[1])); if (s === 'einkauf') [0, 1, 2, 3, 4, 6].forEach((k, i) => li[i]?.classList.toggle('fertig', zeit >= 17 + k * 0.09)); }
  knopf.setAttribute('aria-valuenow', zeit.toFixed(2)); knopf.setAttribute('aria-valuetext', `${uhrzeit(zeit)} Uhr, ${MOMENTE[m][2]}`);
}
function wechsle(m) {
  const vor = m > moment, erst = moment < 0, [, s, titel, satz] = MOMENTE[m]; moment = m; $('wann').textContent = titel; $('was').textContent = satz;
  const alt = glas.querySelector('.inhalt'), alteKopie = alt && !erst && !ruhig.matches ? alt.cloneNode(true) : null; glas.innerHTML = handy(s, zeit, true);
  for (const b of glas.querySelectorAll('button')) b.onclick = () => { stopp(); geh(MOMENTE.findIndex(x => x[1] === b.dataset.s)); };
  if (alteKopie) { const neu = glas.querySelector('.inhalt'), w = vor ? 1 : -1; Object.assign(alteKopie.style, { position: 'absolute', left: 0, right: 0, top: neu.offsetTop + 'px', height: neu.offsetHeight + 'px' }); glas.append(alteKopie); const art = { duration: 380, easing: 'cubic-bezier(.3,.8,.3,1)' }; alteKopie.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-w * 40}%)`, opacity: 0 }], art).onfinish = () => alteKopie.remove(); neu.animate([{ transform: `translateX(${w * 100}%)` }, { transform: 'none' }], art); }
}
const geh = i => { ziel = MOMENTE[i][0]; if (ruhig.matches) { zeige(ziel); ziel = null; } else anstoss(); };
let tickt = false; const anstoss = () => { if (!tickt) { tickt = true; letzte = 0; requestAnimationFrame(tick); } };
function tick(jetzt) {
  const d = letzte ? Math.min(0.05, (jetzt - letzte) / 1000) : 0; letzte = jetzt;
  if (ziel !== null) { let r = ziel - zeit; if (r < -12) r += 24; if (r > 12) r -= 24; if (Math.abs(r) < 0.02) { zeige(ziel); ziel = null; halt = 2.6; } else zeige(zeit + Math.sign(r) * Math.min(Math.abs(r), Math.max(0.6, Math.abs(r) * 3.2) * d)); }
  else if (laeuft) { halt -= d; if (halt <= 0) { const n = (moment + 1) % MOMENTE.length; ziel = MOMENTE[n][0]; } }
  if (ziel !== null || laeuft) requestAnimationFrame(tick); else tickt = false;
}
const stopp = () => { laeuft = false; beschrifte(); }, beschrifte = () => { $('lauf').textContent = laeuft ? 'Anhalten' : 'Tag abspielen'; };
$('lauf').onclick = () => { laeuft = !laeuft; halt = 0; beschrifte(); if (laeuft) anstoss(); };
// Am Knopf ziehen: nächster Punkt auf der Bahn
const naechste = (x, y) => { let b = 0, m = 1e9; for (let i = 0; i < 288; i++) { const p = weg.getPointAtLength(i / 288 * laenge), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < m) { m = d; b = i; } } return b / 12; };
knopf.onpointerdown = e => { e.preventDefault(); knopf.focus({ preventScroll: true }); stopp(); ziel = null; knopf.setPointerCapture(e.pointerId); }; knopf.onpointermove = e => { if (!knopf.hasPointerCapture(e.pointerId)) return; const r = schau.getBoundingClientRect(); zeige(naechste(e.clientX - r.left, e.clientY - r.top)); };
knopf.onkeydown = e => { const s = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 1, PageDown: -1 }[e.key]; if (s) { e.preventDefault(); stopp(); ziel = null; zeige(zeit + s); } };
new ResizeObserver(() => { baueBahn(); zeige(zeit); }).observe(schau); baueBahn(); zeige(zeit);
new IntersectionObserver(e => { if (!e[0].isIntersecting && laeuft) { stopp(); } }).observe(tag); if (!ruhig.matches) { laeuft = true; halt = 2.4; anstoss(); } beschrifte();

/* ---- Rezept, Vorrat, Einkaufsliste: Mengen werden wirklich gerechnet ---- */
const REZEPTE = [
  ['Linsen-Curry', ['#e8a13a', '#c8571d', '#5c9b3f', '#f6e3b0'], [['Rote Linsen', 60, 'g', 'Trockenwaren'], ['Reis', 70, 'g', 'Trockenwaren'], ['Zwiebeln', 0.5, 'Stück', 'Gemüse'], ['Spinat', 50, 'g', 'Gemüse'], ['Kokosmilch', 100, 'ml', 'Konserven']]],
  ['Pfannkuchen', ['#f3cf86', '#e2a64a', '#c0392b', '#fff2cf'], [['Mehl', 60, 'g', 'Backen'], ['Milch', 120, 'ml', 'Kühlregal'], ['Eier', 1, 'Stück', 'Kühlregal'], ['Zucker', 5, 'g', 'Backen'], ['Apfelmus', 80, 'g', 'Konserven']]],
  ['Ofengemüse', ['#d9793a', '#c0392b', '#4f8f3a', '#f1c453'], [['Kartoffeln', 200, 'g', 'Gemüse'], ['Möhren', 120, 'g', 'Gemüse'], ['Paprika', 0.5, 'Stück', 'Gemüse'], ['Feta', 50, 'g', 'Kühlregal'], ['Olivenöl', 10, 'ml', 'Backen']]],
];
const VORRAT = { 'Rote Linsen': 300, Reis: 500, Zwiebeln: 3, Mehl: 400, Zucker: 250, Eier: 3, Milch: 400, Kartoffeln: 900, 'Olivenöl': 200, 'Möhren': 250 }, GAENGE = ['Gemüse', 'Kühlregal', 'Trockenwaren', 'Backen', 'Konserven'];
let rezept = 0;
const menge = (m, u) => `${deZahl(u === 'Stück' ? Math.ceil(m * 2) / 2 : m)} ${u}`, orte = () => new Map([...document.querySelectorAll('.stueck')].map(e => [e.dataset.k, e.getBoundingClientRect()]));
function rechne() {
  const alt = orte(), p = +$('personen').value, [name, farben, zutaten] = REZEPTE[rezept]; $('personen').style.setProperty('--p', (p - 1) / 7 * 100 + '%'); $('o-personen').textContent = p === 1 ? '1 Person' : p + ' Personen'; $('rezeptname').textContent = name; $('bild').innerHTML = name === 'Pfannkuchen' ? stapel() : schuessel(farben);
  const v = [], e = {}; for (const [n, je, u, gang] of zutaten) { const braucht = je * p, da = VORRAT[n] || 0, fehlt = u === 'Stück' ? Math.ceil(braucht - da) : braucht - da; /* eine halbe Paprika gibt es nicht zu kaufen */ if (da) v.push(`<div class="stueck ${fehlt >= 0 ? 'leer' : ''}" data-k="v${n}" data-n="${n}"><span>${n}</span><small>${menge(Math.min(da, braucht), u)}</small><i style="--w:${100 * (1 - Math.min(1, braucht / da))}%"></i></div>`); if (fehlt > 0) (e[gang] ||= []).push(`<div class="stueck" data-k="l${n}" data-n="${n}"><span>${n}</span><small>${menge(fehlt, u)}</small></div>`); }
  $('vorrat').innerHTML = v.join('') || '<p class="leerer">Davon ist nichts da.</p>'; $('einkauf').innerHTML = GAENGE.filter(g => e[g]).map(g => `<h4>${g}</h4>${e[g].join('')}`).join('') || '<p class="leerer">Nichts zu kaufen, alles ist da.</p>';
  const wie = Object.values(e).flat().length; $('fazit').textContent = wie ? `${wie} ${wie === 1 ? 'Zutat wandert' : 'Zutaten wandern'} auf die Einkaufsliste.` : 'Alles ist da. Du kannst sofort kochen.';
  if (!ruhig.matches && alt.size) for (const s of document.querySelectorAll('.stueck')) { const n = s.getBoundingClientRect(), a = alt.get(s.dataset.k) || alt.get('v' + s.dataset.n) || alt.get('l' + s.dataset.n); if (a && Math.hypot(a.left - n.left, a.top - n.top) > 2) s.animate([{ transform: `translate(${a.left - n.left}px,${a.top - n.top}px)`, zIndex: 3 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.25,.9,.3,1)' }); else if (!a) s.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); }
}
$('rezepte').innerHTML = REZEPTE.map((r, i) => `<button type="button" aria-pressed="${!i}">${r[0]}</button>`).join(''); [...$('rezepte').children].forEach((b, i) => { b.onclick = () => { rezept = i; [...$('rezepte').children].forEach((c, j) => c.setAttribute('aria-pressed', j === i)); rechne(); }; }); $('personen').oninput = rechne; rechne();

/* ---- Designs ---- */
const kar = $('karussell'), BILDER = ['heute', 'einkauf', 'fitness', 'aufgaben', 'rezept', 'kalorien', 'heute', 'abend', 'rezept', 'aufgaben', 'kalorien', 'fitness'], N = DESIGNS.length;
kar.innerHTML = DESIGNS.map((d, i) => `<div class="handy" aria-hidden="true" style="${kleid(d)}"><div class="glas">${handy(BILDER[i], 10.2, false)}</div></div>`).join(''); const tel_ = [...kar.children];
$('proben').innerHTML = DESIGNS.map(d => `<button type="button" aria-label="Design ${d[0]}" title="${d[0]}"><i style="background:linear-gradient(135deg,${d[2]} 50%,${d[8]} 50%)"></i></button>`).join('');
let stelle = 0, soll = 0, zieht = null, dreht = false;
function lege() {
  const eng = innerWidth < 860, breit = eng ? 150 : 205; tel_.forEach((e, i) => { let o = ((i - stelle) % N + N) % N; if (o > N / 2) o -= N; const a = Math.abs(o), s = Math.sign(o), k = Math.min(1, a); e.style.transform = `translateX(${s * (k * breit * 1.15 + Math.max(0, a - 1) * breit * 0.62)}px) translateZ(${-k * 190 - Math.max(0, a - 1) * 90}px) rotateY(${-s * k * 38}deg)`; e.style.zIndex = 100 - Math.round(a * 10); e.style.visibility = a > 4.6 ? 'hidden' : ''; e.classList.toggle('vorn', a < 0.5); });
  const n = ((Math.round(stelle) % N) + N) % N; if (kar.dataset.n !== String(n)) { kar.dataset.n = n; $('kleidname').innerHTML = `<b>${DESIGNS[n][0]}</b><span>${DESIGNS[n][1]}</span>`; [...$('proben').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); }
}
let vorhin = 0; const dreh = t => { const r = soll - stelle, dt = vorhin ? Math.min(50, t - vorhin) : 16; vorhin = t; /* nach Zeit gerechnet, damit es auf jedem Bildschirm gleich schnell ist */ stelle = Math.abs(r) < 0.002 || ruhig.matches ? soll : stelle + r * (1 - Math.exp(-dt / 120)); lege(); if (stelle !== soll) requestAnimationFrame(dreh); else dreht = false; }, los = () => { if (!dreht) { dreht = true; vorhin = 0; requestAnimationFrame(dreh); } };
[...$('proben').children].forEach((b, i) => b.onclick = () => { let r = ((i - soll) % N + N) % N; if (r > N / 2) r -= N; soll = Math.round(soll + r); los(); });
kar.onpointerdown = e => { zieht = { x: e.clientX, s: stelle, weit: 0 }; kar.setPointerCapture(e.pointerId); }; kar.onpointermove = e => { if (!zieht) return; zieht.weit = e.clientX - zieht.x; stelle = soll = zieht.s - zieht.weit / 210; lege(); }; kar.onpointercancel = () => { zieht = null; soll = Math.round(soll); los(); };
kar.onpointerup = e => { if (!zieht) return; const kurz = Math.abs(zieht.weit) < 6, m = kar.getBoundingClientRect(); zieht = null; if (kurz) { const o = (e.clientX - m.left - m.width / 2) / 200; soll = Math.round(stelle) + (Math.abs(o) < 0.7 ? 0 : Math.sign(o)); } else soll = Math.round(soll); los(); };
addEventListener('resize', lege); lege();

/* ---- Woche: Zettel auf Tage ziehen, oder erst den Zettel und dann den Tag antippen, oder mit den Pfeiltasten ---- */
const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], LANG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], wo = $('tage'), vor = $('vorhaben');
wo.innerHTML = TAGE.map((t, i) => `<div class="tagfeld" data-t="${i}"><h3>${t}</h3></div>`).join('');
const zettel = (text, wichtig, tagNr) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'zettel' + (wichtig ? ' wichtig' : ''); b.textContent = text; (tagNr === undefined ? vor : wo.children[tagNr]).append(b); return b; };
zettel('Müll rausbringen', false, 0); zettel('Schwimmen gehen', false, 2); zettel('Kinoabend', false, 5); const offen = [['Rechnung bezahlen', true], ['Regal ausmessen', false], ['Fahrrad aufpumpen', false], ['Kuchen backen', false]].map(a => zettel(...a));
const sag = z => { const f = z.closest('.tagfeld'), rest = vor.children.length; $('wochenhinweis').textContent = (f ? `„${z.textContent}“ steht jetzt am ${LANG[f.dataset.t]}.` : `„${z.textContent}“ wartet wieder oben.`) + (rest ? ` Noch ${rest} ohne Tag.` : ' Alles verplant.'); };
let gewaehlt = null, gezogen = false; const waehle = z => { gewaehlt?.setAttribute('aria-pressed', 'false'); gewaehlt = z === gewaehlt ? null : z; gewaehlt?.setAttribute('aria-pressed', 'true'); wo.classList.toggle('wartet', !!gewaehlt); if (gewaehlt) $('wochenhinweis').textContent = `„${gewaehlt.textContent}“ ist gewählt. Tipp jetzt auf einen Tag.`; };
for (const f of [...wo.children, vor]) f.addEventListener('click', e => { if (!gewaehlt || e.target.closest('.zettel')) return; const z = gewaehlt; waehle(null); f.append(z); sag(z); if (!ruhig.matches) z.animate([{ transform: 'scale(.85)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); });
for (const z of document.querySelectorAll('.zettel')) {
  z.setAttribute('aria-pressed', 'false'); z.onclick = () => { if (gezogen) gezogen = false; else waehle(z); };
  let g = null; z.onpointerdown = e => { if (e.button) return; gezogen = false; const r = z.getBoundingClientRect(); g = { x: e.clientX, y: e.clientY, r, an: false, feld: null, kopie: null }; z.setPointerCapture(e.pointerId); };
  z.onpointermove = e => { if (!g) return; const x = e.clientX - g.x, y = e.clientY - g.y; if (!g.an) { if (Math.hypot(x, y) < 6) return; g.an = gezogen = true; if (gewaehlt) waehle(null); g.kopie = z.cloneNode(true); g.kopie.classList.add('fliegt'); g.kopie.style.width = g.r.width + 'px'; document.body.append(g.kopie); z.classList.add('platz'); } g.kopie.style.left = g.r.left + x + 'px'; g.kopie.style.top = g.r.top + y + 'px'; const u = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tagfeld, #vorhaben'); if (u !== g.feld) { g.feld?.classList.remove('ziel'); g.feld = u; if (u?.dataset.t) u.classList.add('ziel'); } };
  const ende = () => { if (!g) return; const { an, feld, kopie } = g; g = null; if (!an) return; feld?.classList.remove('ziel'); const a = kopie.getBoundingClientRect(); if (feld) feld.append(z); kopie.remove(); z.classList.remove('platz'); const n = z.getBoundingClientRect(); if (!ruhig.matches) z.animate([{ transform: `translate(${a.left - n.left}px,${a.top - n.top}px) rotate(3deg)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); sag(z); };
  z.onpointerup = z.onpointercancel = ende; z.onkeydown = e => { const w = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!w) return; e.preventDefault(); const f = z.closest('.tagfeld'), n = (f ? +f.dataset.t : -1) + w; if (n < -1 || n > 6) return; (n < 0 ? vor : wo.children[n]).append(z); z.focus(); if (gewaehlt) waehle(null); sag(z); };
}
}
