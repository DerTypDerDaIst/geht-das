// Saal, Intro-Finder und Aufbau der Startseite
{
const $ = i => document.getElementById(i), ruhig = matchMedia('(prefers-reduced-motion: reduce)'), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), minuten = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), sek = x => x.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const druecke = (reihe, an) => { for (const b of reihe) b.setAttribute('aria-pressed', b === an); };

/* ---- Saal ---- */
const bild = $('bild'), c = bild.getContext('2d'), glut = $('glut').getContext('2d'), spiegel = $('spiegel').getContext('2d'), regal = $('regal');
let film = 0, zeit = FILME[0][3], laeuft = !ruhig.matches, sprache = 0, letzte = 0, sichtbar = true, tickt = false;
FILME.forEach((f, i) => { const b = document.createElement('button'), k = document.createElement('canvas'); b.type = 'button'; b.setAttribute('aria-pressed', !i); k.width = 360; k.height = 184; f[2](k.getContext('2d'), 360, 184, f[3]); const t = document.createElement('b'); t.textContent = f[0]; t.lang = 'de'; b.append(k, t); if (i === 1 || i === 3) { const s = document.createElement('i'); s.style.width = [0, 64, 0, 28][i] + '%'; b.append(s); } if (i === 5) b.insertAdjacentHTML('beforeend', '<em>Neu</em>'); b.onclick = () => waehle(i); regal.append(b); });
function male() {
  const f = FILME[film]; c.save(); f[2](c, 960, 540, zeit); c.restore(); glut.drawImage(bild, 0, 0, 48, 27); spiegel.drawImage(bild, 0, 0, 48, 27);
  const s = f[4], z = mod(zeit, 7), n = z < 3 ? 0 : z > 3.6 && z < 6.4 ? 1 : -1, text = sprache < 0 || n < 0 ? '' : s[n][sprache]; if ($('untertitel').textContent !== text) $('untertitel').textContent = text; $('lauf').style.width = mod(8 + film * 13 + zeit * 0.5, 100) + '%';
}
const waehle = i => { if (i === film) return; druecke(regal.children, regal.children[i]); const um = () => { film = i; zeit = FILME[i][3]; $('filmart').textContent = FILME[i][1]; $('filmname').textContent = FILME[i][0]; bild.setAttribute('aria-label', 'Gezeichnete Filmszene: ' + FILME[i][0]); male(); bild.classList.remove('weg'); }; if (ruhig.matches) um(); else { bild.classList.add('weg'); setTimeout(um, 220); } };
const film_ = jetzt => { const d = letzte ? Math.min(0.05, (jetzt - letzte) / 1000) : 0; letzte = jetzt; if (laeuft && sichtbar) { zeit += d; male(); requestAnimationFrame(film_); } else tickt = false; }, starte = () => { if (!tickt && laeuft && sichtbar) { tickt = true; letzte = 0; requestAnimationFrame(film_); } };
$('filmname').textContent = FILME[0][0]; male(); starte(); new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; starte(); }).observe($('saal'));
for (const b of $('sprache').children) b.onclick = () => { sprache = +b.dataset.u; $('untertitel').lang = sprache === 1 ? 'en' : 'de'; druecke($('sprache').children, b); male(); };
const halte = () => { $('stopp').textContent = laeuft ? 'Pause' : 'Weiter'; $('stopp').setAttribute('aria-pressed', !laeuft); }; $('stopp').onclick = () => { laeuft = !laeuft; halte(); starte(); }; halte();

/* ---- Intro-Finder: Lautstärke zweier Folgen, zwei Werte je Sekunde. Das Intro steckt in beiden an verschiedenen Stellen ---- */
const N = 480, INTRO = 90, WO = [80, 186], FENSTER = 44; // Folge 1: Intro ab 0:40, Folge 2: ab 1:33, Länge 45 Sekunden
const melodie = Array.from({ length: INTRO }, (_, i) => { const takt = [1, 0.35, 0.62, 0.3, 0.85, 0.4, 0.7, 0.25][i % 8], teil = Math.floor(i / 16); return klemm(takt * [0.55, 0.8, 0.62, 1, 0.9, 0.7][teil] + 0.22 * zuf(i * 3 + 500) - 0.05, 0.05, 1); });
const folge = nr => { const a = []; let v = 0.3; for (let i = 0; i < N; i++) { const satz = zuf(Math.floor(i / (5 + nr)) + nr * 900) > 0.33; v += ((satz ? 0.25 + 0.6 * zuf(i + nr * 777) : 0.05 + 0.08 * zuf(i + nr * 55)) - v) * 0.62; a.push(v); } for (let i = 0; i < INTRO; i++) a[WO[nr] + i] = klemm(melodie[i] + (zuf(i + nr * 333) - 0.5) * 0.09, 0.03, 1); return a; };
const F = [folge(0), folge(1)];
// Ähnlichkeit zweier Fenster (Korrelation): 1 heißt gleicher Verlauf, 0 heißt kein Zusammenhang
function aehnlich(d) { // d: Folge 2 um so viele Werte nach rechts geschoben
  const von = Math.max(0, d), bis = Math.min(N, N + d), r = []; let best = 0; for (let s = von; s + FENSTER <= bis; s += 2) { let a = 0, b = 0, aa = 0, bb = 0, ab = 0; for (let i = s; i < s + FENSTER; i++) { const x = F[0][i], y = F[1][i - d]; a += x; b += y; aa += x * x; bb += y * y; ab += x * y; } const n = FENSTER, k = (ab - a * b / n) / Math.sqrt((aa - a * a / n) * (bb - b * b / n)); r.push([s, k]); if (k > best) best = k; } return { best, r };
}
const KURVE = []; for (let d = -220; d <= 220; d++) KURVE.push(aehnlich(d).best); const SPITZE = KURVE.indexOf(Math.max(...KURVE)) - 220;
let schub = -140, gesucht = null, fertig = false, sucht = 0;
const flaech = (k, h) => { const b = k.clientWidth || 600, q = Math.min(2, devicePixelRatio || 1); if (k.width !== Math.round(b * q)) { k.width = Math.round(b * q); k.height = Math.round(h * q); } const x = k.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, b, h); return [x, b]; };
function spuren() {
  const { best, r } = aehnlich(schub), passt = new Uint8Array(N); for (const [s, k] of r) if (k > 0.9) passt.fill(1, s, s + FENSTER);
  [[$('spur1'), 0, 0], [$('spur2'), 1, schub]].forEach(([k, n, ver]) => { const h = k.clientHeight, [x, b] = flaech(k, h), schritt = b / N; for (let i = 0; i < N; i++) { const wo = i + ver, a = Math.max(2, F[n][i] * (h - 18)); if (wo < 0 || wo >= N) continue; x.fillStyle = passt[wo] ? '#e10613' : n ? '#5c5f66' : '#0c0c0e'; x.fillRect(wo * schritt, (h - a) / 2, Math.max(1, schritt * 0.66), a); } });
  $('punkte').textContent = Math.round(best * 100) + '\u00a0%'; $('punkte').style.color = best > 0.9 ? 'var(--rottief)' : ''; const s = schub / 2; $('o-schub').textContent = s === 0 ? '0 s' : `${sek(Math.abs(s))} s nach ${s < 0 ? 'links' : 'rechts'}`; $('schub').value = s; $('schub').style.setProperty('--p', (s + 110) / 220 * 100 + '%');
  const [x, b] = flaech($('kurve'), 96), X = d => (d + 220) / 440 * b, Y = k => 90 - k * 82; x.lineWidth = 2; x.strokeStyle = '#0c0c0e'; x.beginPath(); KURVE.forEach((k, i) => { if (gesucht !== null && i - 220 > gesucht) return; if (gesucht === null && !fertig) return; x.lineTo(X(i - 220), Y(k)); }); x.stroke(); x.fillStyle = '#cfd1d6'; x.fillRect(0, 91, b, 2); x.fillStyle = '#e10613'; x.beginPath(); x.arc(X(schub), Y(best), 7, 0, TAU); x.fill();
  const da = Math.abs(schub - SPITZE) <= 1; if (da && gesucht === null && !fertig) gefunden(); if (!fertig) $('ergebnis').textContent = gesucht !== null ? 'Jede Verschiebung wird einmal gerechnet.' : best > 0.75 ? 'Ganz nah dran.' : 'Noch passt nichts zusammen. Schieb weiter oder lass suchen.';
}
function gefunden() { fertig = true; $('ergebnis').textContent = `Gefunden. In Folge 1 beginnt das Intro bei ${minuten(WO[0] / 2)}, in Folge 2 bei ${minuten(WO[1] / 2)}. Es dauert ${INTRO / 2} Sekunden.`; $('abspieler').hidden = false; spiele(); spuren(); }
const setze = d => { cancelAnimationFrame(sucht); gesucht = null; $('suche').disabled = false; schub = klemm(Math.round(d), -220, 220); if (Math.abs(schub - SPITZE) <= 3) schub = SPITZE; spuren(); };
$('schub').oninput = e => setze(+e.target.value * 2); { let g = null; const s = $('spur2'); s.onpointerdown = e => { g = [e.clientX, schub]; s.setPointerCapture(e.pointerId); }; s.onpointermove = e => { if (g) setze(g[1] + (e.clientX - g[0]) / s.clientWidth * N); }; s.onpointerup = s.onpointercancel = () => { g = null; }; }
$('suche').onclick = () => { if (ruhig.matches) { fertig = false; setze(SPITZE); return; } fertig = false; const t0 = performance.now(); $('suche').disabled = true; const lauf = t => { const p = Math.min(1, (t - t0) / 3600); schub = gesucht = Math.round(-220 + 440 * p); if (p < 1) { spuren(); sucht = requestAnimationFrame(lauf); return; } gesucht = null; const von = 220, t1 = performance.now(), hin = u => { const q = Math.min(1, (u - t1) / 700); schub = Math.round(von + (SPITZE - von) * (1 - (1 - q) ** 3)); if (q < 1) { fertig = true; spuren(); fertig = false; sucht = requestAnimationFrame(hin); } else { $('suche').disabled = false; spuren(); } }; sucht = requestAnimationFrame(hin); }; sucht = requestAnimationFrame(lauf); };
// Kleiner Abspieler: Kurz nach dem Start des Intros kommt der Knopf
const klein = $('klein').getContext('2d'), VON = WO[0] / 2, BIS = VON + INTRO / 2, GANZ = N / 2; let kopf = 0, spielt = false, vorher = 0, gespart = false; $('introfeld').style.left = VON / GANZ * 100 + '%'; $('introfeld').style.width = (BIS - VON) / GANZ * 100 + '%';
const zeigSpiel = () => { nachtzug(klein, 640, 270, kopf + 2); const im = kopf >= VON && kopf < BIS; if (im) { klein.fillStyle = 'rgba(8,4,16,.45)'; klein.fillRect(0, 0, 640, 270); klein.fillStyle = '#fff'; klein.textAlign = 'center'; klein.font = '800 54px Archivo, sans-serif'; klein.fillText('NACHTZUG', 320, 140); klein.font = '600 20px Archivo, sans-serif'; klein.fillText('Folge 1', 320, 174); } $('ueber').hidden = !(im && kopf > VON + 1); $('kopf_').style.left = kopf / GANZ * 100 + '%'; $('spielzeit').textContent = `${minuten(kopf)} von ${minuten(GANZ)}` + (gespart ? `, ${Math.round(INTRO / 2)} Sekunden Intro gespart` : im ? ', das Intro läuft' : ''); };
const spielTick = t => { if (!spielt) return; kopf += (vorher ? Math.min(0.05, (t - vorher) / 1000) : 0) * 3; vorher = t; if (kopf > BIS + 45) { spielt = false; } zeigSpiel(); requestAnimationFrame(spielTick); };
function spiele() { gespart = false; kopf = VON - 5; vorher = 0; if (ruhig.matches) { kopf = VON + 3; zeigSpiel(); return; } if (!spielt) { spielt = true; requestAnimationFrame(spielTick); } }
$('ueber').onclick = () => { gespart = true; kopf = BIS; zeigSpiel(); }; new IntersectionObserver(e => { if (!e[0].isIntersecting) spielt = false; else if (fertig && !spielt && !ruhig.matches && kopf < BIS + 45) { spielt = true; vorher = 0; requestAnimationFrame(spielTick); } }).observe($('abspieler'));
new ResizeObserver(spuren).observe($('spur1')); spuren();

/* ---- Aufbau ---- */
const reihe = f => Array.from({ length: 8 }, (_, i) => f(i));
const BAU = [ // Name, Satz, Farben (Grund, Menü, Zeichen, Akzent, Schrift auf Akzent), Menü, Bühne, acht Titelbilder, Menü steht senkrecht
  ['Kinosaal', 'Menü oben, große Bühne, darunter eine Reihe zum Durchwischen.', ['#0f0f12', '#17171c', '#fff', '#f47521', '#1c0d02'], [0, 0, 100, 10], [0, 10, 100, 48], reihe(i => [2.5 + i * 16.4, 63, 15, 32]), 0],
  ['Bücherregal', 'Menü links, alle Titel ordentlich im Raster.', ['#f3ead9', '#5b3a22', '#fff', '#b4431c', '#fff'], [0, 0, 13, 100], [15.5, 4, 82, 30], reihe(i => [15.5 + i % 4 * 20.9, 38 + Math.floor(i / 4) * 30, 19.3, 27.5]), 1],
  ['Bühne', 'Ein Film füllt alles, die anderen warten klein am Rand.', ['#000', 'rgba(10,10,14,.7)', '#fff', '#e10613', '#fff'], [0, 89, 100, 11], [0, 0, 100, 100], reihe(i => [39 + i * 7.4, 68, 6.6, 17]), 0],
  ['Dock', 'Das Menü schwebt unten, große Karten bekommen den Platz.', ['#16243f', 'rgba(255,255,255,.18)', '#fff', '#59c8ff', '#04202f'], [31, 86, 38, 10], [3, 4, 94, 15], reihe(i => [3 + i % 4 * 23.9, 23 + Math.floor(i / 4) * 31, 22.3, 28.5]), 0],
  ['Liste', 'Menü rechts, ein Titel pro Zeile, schnell durchgeschaut.', ['#e9edf2', '#1d2836', '#fff', '#0f7a5c', '#fff'], [88, 0, 12, 100], [48, 4, 37.5, 92], reihe(i => [2.5, 4 + i * 11.7, 43, 10.2]), 1],
];
const modell = $('modell'), masse = (e, [x, y, b, h]) => { e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.style.setProperty('--b', b); e.style.setProperty('--h', h); };
const bilder = FILME.map(f => { const k = document.createElement('canvas'); k.width = 480; k.height = 270; f[2](k.getContext('2d'), 480, 270, f[3] + 1.5); return `url(${k.toDataURL('image/jpeg', 0.82)})`; });
modell.innerHTML = '<div class="m-buehne"><span>Weiterschauen</span></div>' + reihe(i => `<div class="m-bild" style="--i:${i}"></div>`).join('') + '<div class="m-menue"><i></i><i></i><i></i><i></i><i></i></div>'; const teile = [...modell.children]; teile[0].style.backgroundImage = bilder[4]; reihe(i => { teile[i + 1].style.backgroundImage = bilder[[2, 0, 5, 3, 1, 4, 2, 0][i]]; });
const baue = n => { const [, satz, f, menue, buehne, liste, steht] = BAU[n]; ['--g', '--m', '--t', '--a', '--c'].forEach((k, i) => modell.style.setProperty(k, f[i])); modell.classList.toggle('steht', !!steht); masse(teile[0], buehne); teile[0].style.borderRadius = buehne[2] === 100 ? '0' : '8px'; liste.forEach((l, i) => masse(teile[i + 1], l)); masse(teile[9], menue); teile[9].style.borderRadius = n === 3 ? '40px' : '0'; $('bausatz').textContent = satz; druecke($('bauarten').children, $('bauarten').children[n]); };
$('bauarten').innerHTML = BAU.map(b => `<button type="button">${b[0]}</button>`).join(''); [...$('bauarten').children].forEach((b, i) => { b.onclick = () => baue(i); }); baue(0);
}
