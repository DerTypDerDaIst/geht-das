{
const $ = i => document.getElementById(i), box = $('links'), ARTEN = ['push', 'pull', 'eigen'], KU = ['a', 'b', 'c'], TON = ['#7b818c', '#2f3640', '#e10613'], TOND = ['#8a93a3', '#e9ebef', '#ff3341'], STRICH = ['', '8 6', '']; // TON auf hellem, TOND auf dunklem Grund
const de = (x, n = 0) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
const ANZEIGE = ['Pushrod', 'Pullrod', 'Our spring'];
const uhr = (t, n = 3) => Math.floor(t / 60) + ':' + (t % 60).toFixed(n).padStart(n + 3, '0');
SZENEN.ring = { name: 'Lap: Red Bull Ring', text: 'A whole lap with full throttle, braking, corners, bumps and kerbs' };
const NORM = { hart: 600, quer: 82.5, daempf: 120, hoehe: 33.5 }, REGLER = [['hart', 'Spring rate per wheel', 'N/mm', 100, 2000, 10], ['quer', 'Share of the heave spring', '%', 30, 95, 2.5], ['daempf', 'Damping', '%', 20, 200, 5], ['hoehe', 'Ride height at rest', 'mm', 10, 70, 0.5]];
const START = 'f2', UNSER = { spiel: 0.1, rad: 'normal', stufe: START, ...STUFEN[START] };
const BAU = [['wind', 'Turns of the spring', '', 0.5, 2, 0.25], ['draht', 'Thickness of the three wires', 'mm', 7, 14, 0.1], ['reib', 'Friction coefficient in the sleeves', '', 0.005, 0.2, 0.005], REGLER[3]], STUFE = Object.fromEntries(Object.entries(STUFEN).map(([k, s]) => [k, s.name])),
  knoepfe = (id, liste, an, tu) => { $(id).innerHTML = liste.map(([k, n]) => `<button data-k="${k}" class="${k === an ? 'an' : ''}" aria-pressed="${k === an}">${n}</button>`).join(''); for (const b of $(id).children) b.onclick = () => tu(b.dataset.k); };
const SPEICHER = 'fahrwerk-unser-15', E = { push: { ...NORM }, pull: { ...NORM }, eigen: { ...UNSER } };
try { const g = JSON.parse(localStorage.getItem(SPEICHER)); if (g && ['push', 'pull'].includes(g.typ) && ['normal', 'dreh'].includes(g.rad) && STOFFE[g.stoff] && STUFEN[g.stufe]) for (const k in UNSER) if (typeof g[k] === typeof UNSER[k] && g[k] === g[k]) E.eigen[k] = g[k]; } catch (e) { /* ohne Speicher geht es auch */ }
let szene = 'ring', frisch = false, gleich = true, L = {}, pos = 0, groesse = 'spalt', warte = 0; // pos: Stelle auf der Runde in m, bei den einzelnen Situationen Zeit in s
const wahl = a => a === 'eigen' ? eig() : a === 'pull' && gleich ? E.push : E[a], eig = () => { const n = wahl(E.eigen.typ); return ausDraht({ ...E.eigen, daempf: n.daempf }, n.hart * (1 - n.quer / 100)); }, // Drehstäbe und Dämpfer vom normalen Auto
  laenge = () => szene === 'ring' ? LINIE.L : Math.max(...ARTEN.map(a => L[a].dauer));
eigenBau(bauform(E.eigen));
const teil = () => { const e = eig(), f = feder('eigen', e); // Kraft und Längung der Feder zu jedem Zeitpunkt
  const B = bau_(e); return s => { const lang = f.lang(s.qs), kraft = Math.max(0, s.qk); return { lang, kraft, winkel: lang * 1000 * B.grad }; }; };
// Streckenabschnitte aus der Fahrt von Pushrod: Gerade, Bremszone, Kurveneingang, Scheitel, Kurvenausgang
let ZONEN = [];
function zonen() {
  const { N, ds, k } = LINIE, v = RING.push.v, art = j => { const n = (j + 1) % N, ax = (v[n] ** 2 - v[j] ** 2) / (2 * ds), ay = Math.abs(k[j]) * v[j] ** 2, s = j * ds, ab = SCHEITEL.map(q => { let d = s - q.s; if (d > LINIE.L / 2) d -= LINIE.L; if (d < -LINIE.L / 2) d += LINIE.L; return d; });
    if (ay >= 8) { const i = ab.reduce((m, d, i) => Math.abs(d) < Math.abs(ab[m]) ? i : m, 0); if (ab[i] >= -160 && ab[i] <= 120) return (Math.abs(ab[i]) < 18 ? 'Scheitel' : ab[i] < 0 ? 'Eingang' : 'Ausgang') + '|' + i; }
    let i = 0; ab.forEach((d, j) => { const w = d <= 0 ? -d : LINIE.L - d, b = ab[i] <= 0 ? -ab[i] : LINIE.L - ab[i]; if (w < b) i = j; }); return (ay >= 8 ? 'Knick' : ax < -8 ? 'Bremszone' : 'Gerade') + '|' + i; };
  ZONEN = []; for (let j = 0; j < N; j++) { const a = art(j), z = ZONEN[ZONEN.length - 1]; if (z && z.a === a) z.bis = j; else ZONEN.push({ a, von: j, bis: j }); }
  for (let i = 1; i < ZONEN.length; i++) if (ZONEN[i].bis - ZONEN[i].von < 5) { ZONEN[i - 1].bis = ZONEN[i].bis; ZONEN.splice(i, 1); if (ZONEN[i] && ZONEN[i].a === ZONEN[i - 1].a) { ZONEN[i - 1].bis = ZONEN[i].bis; ZONEN.splice(i, 1); } i--; }
  for (const z of ZONEN) { const [t, i] = z.a.split('|'), K = KNAME[i]; z.t = t; z.name = { Scheitel: K + ', apex', Eingang: K + ', entry', Ausgang: K + ', exit', Bremszone: 'Braking zone before ' + K, Knick: 'Slight bend before ' + K, Gerade: 'Straight before ' + K }[t]; }
}
const stueck = () => Math.min(LINIE.N - 1, Math.max(0, Math.floor(pos / LINIE.ds))), zone = () => ZONEN.find(z => stueck() >= z.von && stueck() <= z.bis) || ZONEN[0];
// Streckenkarte
let KA = null;
function karte() {
  if (szene !== 'ring') return; const el = $('karte'), w = el.clientWidth || 300, h = el.clientHeight || 260, { x, y, N } = LINIE, a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y), s = Math.min((w - 60) / (b - a), (h - 60) / (d - c)), px = i => (w - (b - a) * s) / 2 + (x[i] - a) * s, py = i => (h - (d - c) * s) / 2 + (d - y[i]) * s, j_ = m => Math.floor(m / LINIE.ds) % N;
  KA = { px, py, z: null }; const pfad = (i, k) => { let o = ''; for (let j = i; j <= k; j++) o += (o ? 'L' : 'M') + px(j % N).toFixed(1) + ' ' + py(j % N).toFixed(1); return o; }; KA.pfad = pfad;
  el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.innerHTML = `<path d="${pfad(0, N)}" fill="none" stroke="#6d717a" stroke-width="11" stroke-linejoin="round"/><path d="${pfad(0, N)}" fill="none" stroke="#2a2b31" stroke-width="7" stroke-linejoin="round"/>`
    + SCHEITEL.map(q => { const j = j_(q.s); return `<path d="${pfad(j - 4, j + 4)}" fill="none" stroke="#fff" stroke-width="13"/><path d="${pfad(j - 4, j + 4)}" fill="none" stroke="#ff3341" stroke-width="13" stroke-dasharray="3.500 3.500"/><path d="${pfad(j - 6, j + 6)}" fill="none" stroke="#2a2b31" stroke-width="7"/>`; }).join('') + '<path id="abschnitt" fill="none" stroke="#ff3341" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
    + BUCKEL.map(m => `<rect x="${px(j_(m)) - 4}" y="${py(j_(m)) - 4}" width="8" height="8" fill="#fff" stroke="#17181c" stroke-width="1.5"/>`).join('')
    + SCHEITEL.map((q, i) => { const j = j_(q.s), n = LINIE.k[j] > 0 ? 1 : -1, ux = -LINIE.ty[j] * -n, uy = LINIE.tx[j] * -n; return `<text x="${px(j) + ux * 21}" y="${py(j) - uy * 21 + 5}" text-anchor="middle">${KNAME[i].replace('Turn ', '')}</text>`; }).join('')
    + (j => `<path d="M${px(j) - LINIE.ty[j] * 10} ${py(j) - LINIE.tx[j] * 10}L${px(j) + LINIE.ty[j] * 10} ${py(j) + LINIE.tx[j] * 10}" stroke="#fff" stroke-width="4"/><text x="${px(j) + LINIE.ty[j] * 28}" y="${py(j) + LINIE.tx[j] * 28 + 5}" text-anchor="middle">Start</text>`)(0)
    + '<g id="punkt"><circle r="16" fill="#ff3341" fill-opacity=".3"/><circle r="8.500" fill="#fff" stroke="#ff3341" stroke-width="4"/></g>';
}
// Diagramm: auf der Runde über den Weg, damit alle drei Fahrwerke an derselben Stelle verglichen werden
const GR = { spalt: ['Gap between car and road', 'mm', s => s.spalt, 1, 'Gap'], v: ['Speed', 'km/h', s => s.v, 0, 'Speed'], last: ['Wheel load, front left', 'N', s => s.last[0], 0, 'Wheel load'], kraft: ['Rod force, front left', 'kN', s => Math.abs(s.stange[0]) / 1000, 1, 'Rod force'], hub: ['Front springs compressed since the start', 'mm', (s, r) => (s.hub[0] + s.hub[1] - r.hub[0] - r.hub[1]) * 500, 1, 'Spring travel'] };
let D = null, REIHEN = null;
function reihe(a, k) { // Werte je Streckenstück, geglättet über 15 m
  const m = REIHEN[a] = REIHEN[a] || {}; if (m[k]) return m[k]; const f = GR[k][2], l = L[a]; if (szene !== 'ring') return m[k] = l.bild.map(s => f(s, l.ruhe));
  const N = LINIE.N, o = new Float64Array(N), z = new Uint16Array(N); for (const s of l.bild) { const j = Math.min(N - 1, Math.floor((s.x % LINIE.L) / LINIE.ds)); o[j] += f(s, l.ruhe); z[j]++; } for (let j = 0; j < N; j++) o[j] = z[j] ? o[j] / z[j] : o[(j + N - 1) % N]; return m[k] = o.map((_, j) => (o[(j + N - 2) % N] + o[(j + N - 1) % N] + o[j] + o[(j + 1) % N] + o[(j + 2) % N]) / 5);
}
const wert = (i, k) => { const y = reihe(ARTEN[i], k); return y[szene === 'ring' ? stueck() : Math.min(y.length - 1, Math.round(pos / L[ARTEN[i]].schritt))]; };
function schritte(a, b) { const r = (b - a) / 4.5, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 5, 10].find(k => k * p >= r) * p, o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) o.push(v); return o; }
function diagramm() {
  const w = $('dia').clientWidth || 600, h = 250, unten = h - 34, ring = szene === 'ring', [name, einheit, , st] = GR[groesse], Y = ARTEN.map(a => reihe(a, groesse)), T = laenge();
  let lo = Math.min(0, ...Y.map(y => y.reduce((p, q) => Math.min(p, q)))), hi = Math.max(...Y.map(y => y.reduce((p, q) => Math.max(p, q)))); if (hi - lo < 1) hi = lo + 1; hi += (hi - lo) * 0.06;
  const x = t => 58 + (w - 70) * t / T, y = v => unten - (unten - 28) * (v - lo) / (hi - lo), pfad = (a, d) => 'M' + Array.from(a, (v, i) => x((i + (ring ? 0.5 : 0)) * d).toFixed(1) + ' ' + y(v).toFixed(1)).filter((_, i) => ring || i % 4 === 0).join('L');
  D = { x, T, einheit, st, y, unten }; $('dia').setAttribute('viewBox', `0 0 ${w} ${h}`); let frei = -99;
  $('dia').innerHTML = (ring ? ZONEN.filter(z => ['Eingang', 'Scheitel', 'Ausgang'].includes(z.t)).map(z => `<rect x="${x(z.von * LINIE.ds).toFixed(1)}" y="24" width="${Math.max(1, x((z.bis + 1) * LINIE.ds) - x(z.von * LINIE.ds)).toFixed(1)}" height="${unten - 24}" fill="#26272e"/>`).join('') + `<rect id="dzone" y="24" height="${unten - 24}" fill="#ff3341" fill-opacity=".2"/>` + SCHEITEL.map((q, i) => { const p = x(q.s); if (p - frei < 22) return ''; frei = p; return `<text x="${p.toFixed(1)}" y="16" text-anchor="middle">${w < 600 ? '' : 'Turn '}${KNAME[i].replace('Turn ', '')}</text>`; }).join('') : '')
    + schritte(lo, hi).map(v => `<line x1="58" x2="${w - 12}" y1="${y(v)}" y2="${y(v)}" stroke="#34353c"/><text x="50" y="${y(v) + 4}" text-anchor="end">${de(v, hi - lo < 4 ? 1 : 0)}</text>`).join('') + schritte(0, T).map(t => `<text x="${x(t)}" y="${h - 12}" text-anchor="middle">${ring ? de(t) + ' m' : de(t, T > 5 ? 0 : 1) + ' s'}</text>`).join('')
    + Y.map((a, i) => `<path d="${pfad(a, ring ? LINIE.ds : L[ARTEN[i]].schritt)}" fill="none" stroke="${TOND[i]}" stroke-width="${i === 2 ? 2.6 : 2}" stroke-linejoin="round" stroke-dasharray="${STRICH[i]}"/>`).join('') + `<line id="zg" y1="22" y2="${unten}" stroke="#fff" stroke-width="1.500"/>` + Y.map((_, i) => `<circle class="zp" r="5" fill="${TOND[i]}" stroke="#17181c" stroke-width="2"/>`).join('');
  $('dia').setAttribute('aria-label', `${name} in ${einheit} for the three suspensions`); const S = $('stelle'); S.max = T; S.step = ring ? LINIE.ds : 0.01; D.punkte = [...$('dia').querySelectorAll('.zp')];
}
// Vorderansicht: wie hoch das Auto an dieser Stelle über der Straße steht. Schattiert ist der Bereich über die ganze Runde
let SB = null; const HZ = v => 146 - Math.max(-2, Math.min(56, v)) * 1.9;
function spaltbild() {
  const teil = (a, x0, c, name) => { const l = L[a].bild.map(s => s.spalt).sort((p, q) => p - q), lo = l[Math.floor(l.length * 0.02)], hi = l[Math.floor(l.length * 0.98)], m = x0 + 130, rad = x => `<rect x="${x}" y="68" width="40" height="78" rx="9" fill="#33353c" stroke="#7d828b" stroke-width="2"/><path d="M${x + 10} 72V142M${x + 20} 72V142M${x + 30} 72V142" stroke="#4a4c54" stroke-width="2"/>`;
    return `<rect x="${x0 + 52}" y="${HZ(hi).toFixed(1)}" width="156" height="${(HZ(lo) - HZ(hi)).toFixed(1)}" fill="${c}" fill-opacity=".22"/><g class="s-arm" stroke="#a9adb5" stroke-width="4" stroke-linecap="round"><path/><path/></g>${rad(x0 + 4)}${rad(x0 + 216)}<g class="s-auto"><path d="M${m - 78} 0H${m + 78}V-7H${m + 40}Q${m + 38} -50 ${m + 18} -54H${m - 18}Q${m - 38} -50 ${m - 40} -7H${m - 78}Z" fill="${c}"/><path d="M${m - 78} -1H${m + 78}" stroke="#fff" stroke-width="2"/></g><text x="${m}" y="180" text-anchor="middle">${name}</text>`; };
  $('spaltbild').innerHTML = '<path d="M0 147H560" stroke="#c9ccd2" stroke-width="3"/>' + teil('pull', 6, '#8b919c', 'Pullrod') + teil('eigen', 294, '#ff3341', 'Our spring'); const q = c => [...$('spaltbild').querySelectorAll(c)]; SB = { auto: q('.s-auto'), arm: q('.s-arm') };
}
const tafel = () => { $('hier').innerHTML = Object.entries(GR).map(([k, [n, u]]) => `<tr data-k="${k}"><td>${n} <small>${u}</small></td><td></td><td></td><td></td></tr>`).join(''); };
let tafelZeit = 0;
function zeichne(schnell) { // Punkt auf der Karte, Strich im Diagramm, Bild und Werte zeigen immer dieselbe Stelle. schnell: beim Abspielen, Zahlen dann nur zehnmal je Sekunde
  if (!D || !L.eigen) return; const ring = szene === 'ring', X = D.x(pos).toFixed(1), jetzt = performance.now(), zahlen = !schnell || jetzt - tafelZeit > 100; $('zg').setAttribute('x1', X); $('zg').setAttribute('x2', X); D.punkte.forEach((p, i) => { p.setAttribute('cx', X); p.setAttribute('cy', D.y(wert(i, groesse)).toFixed(1)); }); $('stelle').value = pos;
  if (ring && KA) { const f = pos / LINIE.ds, j = Math.floor(f) % LINIE.N, n = (j + 1) % LINIE.N, g = f - Math.floor(f); $('punkt').setAttribute('transform', `translate(${(KA.px(j) + (KA.px(n) - KA.px(j)) * g).toFixed(1)} ${(KA.py(j) + (KA.py(n) - KA.py(j)) * g).toFixed(1)})`); }
  if (SB) [1, 2].forEach((i, k) => { const y = HZ(wert(i, 'spalt')), m = (k ? 294 : 6) + 130; SB.auto[k].setAttribute('transform', `translate(0 ${y.toFixed(1)})`); [[-86, -26], [86, 26]].forEach(([a, b], n) => SB.arm[k].children[n].setAttribute('d', `M${m + a} 96L${m + b} ${(y - 40).toFixed(1)}M${m + a} 122L${m + b} ${(y - 16).toFixed(1)}`)); });
  if (!zahlen) return; tafelZeit = jetzt;
  if (ring) { const z = zone(), j = stueck(); $('wo').textContent = z.name; $('wotext').textContent = `${de(pos)} m after the start, ${de(RING.push.t[j], 1)} s`; if (KA && KA.z !== z) { KA.z = z; $('abschnitt').setAttribute('d', KA.pfad(z.von, z.bis + 1)); } const a = D.x(z.von * LINIE.ds); $('dzone').setAttribute('x', a.toFixed(1)); $('dzone').setAttribute('width', (D.x((z.bis + 1) * LINIE.ds) - a).toFixed(1)); }
  else { $('wo').textContent = SZENEN[szene].name; $('wotext').textContent = `after ${de(pos, 2)} s at ${$('tempo').value} km/h`; }
  $('stelle').setAttribute('aria-valuetext', $('wo').textContent + ', ' + $('wotext').textContent);
  for (const tr of $('hier').children) { const k = tr.dataset.k; tr.classList.toggle('an', k === groesse); for (let i = 0; i < 3; i++) tr.children[i + 1].textContent = de(wert(i, k), GR[k][3]); }
}
const hin = p => { pos = Math.min(laenge(), Math.max(0, p)); if (spielt) uhrzeit = zeitBei(pos); zeichne(); };
const ort = e => { const r = $('dia').getBoundingClientRect(); return (e.clientX - r.left - 58) / (r.width - 70) * D.T; };
$('dia').onpointermove = $('dia').onpointerdown = e => { if (D && !(spielt && e.type === 'pointermove' && !e.buttons)) hin(ort(e)); }; $('stelle').oninput = e => hin(+e.target.value);
$('karte').onpointermove = $('karte').onpointerdown = e => { if (!KA || !L.eigen || spielt && e.type === 'pointermove' && !e.buttons) return; const r = $('karte').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = 0, m = 1e9; for (let j = 0; j < LINIE.N; j++) { const d = (KA.px(j) - x) ** 2 + (KA.py(j) - y) ** 2; if (d < m) { m = d; b = j; } } if (m < 1600) hin((b + 0.5) * LINIE.ds); };
// Abspielen: eine ganze Runde ab der gewählten Stelle, danach ist Schluss
let spielt = false, spielTempo = 3, uhrzeit = 0, rest = 0, bildZeit = 0;
const zeitBei = s => { if (szene !== 'ring') return s; const t = RING.push.t, f = s / LINIE.ds, j = Math.min(LINIE.N - 1, Math.floor(f)); return t[j] + (t[j + 1] - t[j]) * Math.min(1, f - j); };
const ortBei = z => { if (szene !== 'ring') return z; const t = RING.push.t; let a = 0, b = LINIE.N; while (b - a > 1) { const m = a + b >> 1; if (t[m] <= z) a = m; else b = m; } return (a + (z - t[a]) / (t[a + 1] - t[a])) * LINIE.ds; };
const film = jetzt => { if (!spielt) return; const d = Math.min(0.1, bildZeit ? (jetzt - bildZeit) / 1000 : 0) * (szene === 'ring' ? spielTempo : 0.2), ganz = szene === 'ring' ? RING.push.t[LINIE.N] : laenge(); bildZeit = jetzt; uhrzeit += d; rest -= d; if (uhrzeit >= ganz) uhrzeit = szene === 'ring' ? uhrzeit - ganz : ganz; if (rest <= 0) { spiele_(false); pos = Math.min(laenge(), ortBei(uhrzeit)); zeichne(); return; } pos = ortBei(uhrzeit); zeichne(true); requestAnimationFrame(film); };
function spiele_(an) { if (an && !L.eigen) return; spielt = an; if (an) { const ganz = szene === 'ring' ? RING.push.t[LINIE.N] : laenge(); if (szene !== 'ring' && pos >= ganz - 0.02) pos = 0; uhrzeit = zeitBei(pos); rest = szene === 'ring' ? ganz : ganz - uhrzeit; bildZeit = 0; requestAnimationFrame(film); } beschrifte(); }
const beschrifte = () => { const b = $('spiel'); b.setAttribute('aria-pressed', spielt); b.querySelector('span').textContent = spielt ? 'Pause' : szene === 'ring' ? 'Play the lap' : 'Play in slow motion'; b.querySelector('path').setAttribute('d', spielt ? 'M2 0h4v14H2zM8 0h4v14H8z' : 'M2 0l11 7-11 7z'); };
$('spiel').onclick = () => spiele_(!spielt); for (const b of document.querySelectorAll('.wahl button')) b.onclick = () => { spielTempo = +b.dataset.s; for (const c of b.parentNode.children) { c.classList.toggle('an', c === b); c.setAttribute('aria-pressed', c === b); } };
new IntersectionObserver(e => { if (!e[0].isIntersecting && spielt) spiele_(false); }).observe(box);
// Rechnen
function chassis(l) { const e = l === RING.eigen ? eig() : l === RING.push ? wahl('push') : l === RING.pull ? wahl('pull') : l.e_; return kriterien(e, l, orte(RING.push))[0][2]; }
const inLuft = l => 50 * l.bild.reduce((a, s) => a + (s.last[0] <= 0) + (s.last[1] <= 0), 0) / l.bild.length; // Mittel der beiden Vorderräder
const spanne = l => { const a = l.bild.map(s => s.spalt).sort((x, y) => x - y); return a[Math.floor(a.length * 0.98)] - a[Math.floor(a.length * 0.02)]; };
let RING = {}; const MERK = {}; // fertige Läufe nicht doppelt rechnen
// Die Runde wird in Stücken von wenigen Millisekunden gerechnet, damit Scrollen und Bedienen flüssig bleiben. Ein neuer Auftrag bricht den alten ab
let auftrag = 0, offen = 0; const pause = () => self.scheduler?.postTask ? scheduler.postTask(() => {}, { priority: auftrag > 1 ? 'user-visible' : 'background' }) : new Promise(r => setTimeout(r));
async function inRuhe(g, nr) { let t = performance.now(), r = g.next(); while (!r.done) { if (performance.now() - t > 8) { await pause(); if (nr !== auftrag) return null; t = performance.now(); } r = g.next(); } return r.value; }
async function einLauf(a, s, nr) { const k = JSON.stringify([a, s, s === 'ring' ? 0 : $('tempo').value, wahl(a)]), f = a + (s === 'ring'); if (MERK[f]?.k === k) return MERK[f].l; const l = s === 'ring' ? await inRuhe(rundeG(a, wahl(a)), nr) : rechne(a, s, +$('tempo').value, wahl(a)); if (l) MERK[f] = { k, l }; return l; }
async function rechneAlles() {
  const nr = ++auftrag, isRing = szene === 'ring', neuL = {}; offen++;
  try {
    for (const [i, a] of ARTEN.entries()) { $('laden').textContent = isRing ? `Calculating the lap, car ${i + 1} of 3` : 'Calculating'; const l = await einLauf(a, szene, nr); if (!l || nr !== auftrag) return; neuL[a] = l; }
    L = neuL; REIHEN = {}; if (isRing) { RING = { ...L }; zonen(); }
    $('zeiten').innerHTML = isRing ? ARTEN.map((a, i) => `<div style="background:${TOND[i]};color:#0c0c0e"><span>${ANZEIGE[i]}</span><span>${uhr(L[a].zeit)}</span></div>`).join('') : '';
    if (frisch) { frisch = false; const b = L.pull.bild; pos = b.reduce((m, s, i) => s.last[0] > b[m].last[0] ? i : m, 0) * L.pull.schritt; } pos = Math.min(pos, laenge()); karte(); diagramm(); spaltbild(); zeichne(); $('laden').hidden = true;
    for (const k in FACH) alt.add(k); await fuelle();
  } finally { offen--; }
}
// Inhalte der aufklappbaren Teile entstehen erst, wenn jemand sie öffnet
const alt = new Set(), FACH = { 'd-messungen': [werteTafel, wieviel, stellen, laserwerte, sensoren], 'd-feder': [eigenText], 'd-zeichnungen': [zeichnungen], 'd-regeln': [pruefen] };
let fuellt = Promise.resolve(); function fuelle() { return fuellt = fuellt.then(async () => { for (const [k, liste] of Object.entries(FACH)) if (alt.has(k) && $(k).open && (RING.eigen || k === 'd-zeichnungen')) { alt.delete(k); offen++; try { for (const f of liste) { await pause(); await f(); } } finally { offen--; } } }); }
for (const k in FACH) { alt.add(k); $(k).addEventListener('toggle', () => { if ($(k).open) fuelle(); }); }
function werteTafel() {
  const ls = ARTEN.map(a => L[a]), isRing = szene === 'ring';
  const z = [['Highest force in the rod', r => r.werte.stange / 1000, 1, 'kN'], ['Largest wheel travel, one wheel', r => r.werte.hub, 1, 'mm'], ['Highest wheel load', r => r.werte.lastMax, 0, 'N'], ['Lowest wheel load', r => r.werte.lastMin, 0, 'N'], ...(isRing ? [['Chassis height varies', chassis, 1, 'mm']] : []), ['Centre of gravity height of the car', r => r.h * 1000, 1, 'mm']];
  if (isRing) z.unshift(['Top speed', r => r.vmax, 0, 'km/h']); else if (['welle', 'rand'].includes(szene)) z.push(['Wheel load variation', r => r.werte.unruhe, 0, 'N']);
  const anteil = (r, f) => { const n = 100 * r.bild.filter(f).length / r.bild.length; return n === 0 ? 'never' : de(Math.max(0.01, n), 2) + '%'; };
  $('wtitel').textContent = isRing ? 'One lap of the Red Bull Ring' : `${SZENEN[szene].name} at ${$('tempo').value} km/h`;
  $('werte').innerHTML = (isRing ? `<tr><td>Lap time</td>${ls.map(r => `<td>${uhr(r.zeit)}</td>`).join('')}</tr>` : '') + z.map(([n, f, s, u]) => `<tr><td>${n} <small>${u}</small></td>${ls.map(r => `<td>${de(f(r), s)}</td>`).join('')}</tr>`).join('')
    + `<tr><td>Wheel off the ground <small>share of time</small></td>${ls.map(r => `<td>${inLuft(r) ? de(inLuft(r), 2) + '%' : 'never'}</td>`).join('')}</tr><tr><td>Floor touches the ground <small>share of time</small></td>${ls.map(r => `<td>${anteil(r, s => s.spalt < 0)}</td>`).join('')}</tr>`;
}
function eigenText() {
  if (!RING.eigen) return; const e = eig(), s0 = chassis(RING.pull), s1 = chassis(RING.eigen), w0 = rechne('pull', 'welle', 250, wahl('pull')).werte.unruhe, w1 = rechne('eigen', 'welle', 250, e).werte.unruhe, f = RING.eigen.bild.map(teil(RING.eigen)).reduce((a, b) => b.kraft > a.kraft ? b : a), pr = (a, b) => `${de(Math.abs(100 * (a / b - 1)))}% ${a <= b ? 'less' : 'more'}`;
  $('befundeigen').innerHTML = `<div><h3>What it gains</h3><strong class="gz">${pr(s1, s0)}</strong><p>The chassis height varies by ${de(s1, 1)} mm over the lap instead of ${de(s0, 1)} mm with pullrod. It does not stay perfectly constant: the tyres compress under load too, and the spring cannot change that.</p></div>
  <div><h3>What it costs</h3><strong class="gz">${pr(w1, w0)}</strong><p>Wheel load variation on a bump across the full width of the track at 250 km/h, compared with pullrod. The spring has no power of its own and gives back only the force that was pressed into it. A stiffer spring holds the car up better but is harder on the tyres.</p></div>
  <div><h3>What it has to withstand</h3><strong class="gz">${de(f.kraft / 1000, 1)} kN at ${de(f.winkel, 1)}°</strong><p>Force and unwinding angle at the highest load of the lap. The spring gets ${de(f.lang * 1000, 1)} mm longer there. The two ends move ${de(f.kraft / bau_(e).rate * 1000, 1)} mm together, because the sleeves give way a little too. No motor and no lever turns the wires, the pull alone does.</p></div>`;
}
// Ziel gleiche Höhe: was über die Runde noch federt, und wo sich die Fahrwerke in Prozent unterscheiden
const weit = (l, f) => { const a = l.bild.map(f).sort((x, y) => x - y); return a[Math.floor(a.length * 0.98)] - a[Math.floor(a.length * 0.02)]; }, federt = l => weit(l, s => (s.hub[0] + s.hub[1]) * 500), reifen = l => weit(l, s => (s.last[0] + s.last[1]) / 2 / FZ.kReifen * 1000);
const mehr = (a, b, n) => { const p = 100 * (a / b - 1), t = de(p, n); if (!/[1-9]/.test(t) || n === 0 && Math.abs(p) < 1) return 'same'; return (p > 0 && /[1-9]/.test(t) ? '+' : '') + t.replace('-', '−') + '%'; };
let mass_ = 'abstand';
function wieviel() {
  const Z = [['Pushrod', RING.push, TON[0], wahl('push')], ['Pullrod', RING.pull, TON[1], wahl('pull')], ['Our spring', RING.eigen, TON[2], eig()]], hi = Math.max(...Z.map(z => chassis(z[1])));
  $('zielbild').innerHTML = Z.map(([n, l, t]) => `<div><span>${n}</span><i><u style="width:${100 * chassis(l) / hi}%;background:${t}"></u></i><b>${de(chassis(l), 1)} mm</b></div>`).join('');
  $('zielwerte').innerHTML = [['Ride height at rest', (l, e) => e.hoehe, 'mm', 1], ['Chassis height varies', chassis, 'mm', 1], ['The suspension moves', federt, 'mm', 1], ['Tyres compress', reifen, 'mm', 1], ['Highest force in the heave spring', (l, e, a) => Math.max(...l.bild.map(s => s.qk)) / 1000, 'kN', 1], ['Lap time', l => l.zeit, '', 3]].map(([n, f, u, st]) => `<tr><td>${n} <small>${u}</small></td>${Z.map(([, l, , e], i) => { const v = f(l, e, ARTEN[i]); return `<td>${u ? de(v, st) : uhr(v)}</td>`; }).join('')}</tr>`).join('');
}
const MASSE = { abstand: ['Gap', 'Average gap between car and road at the front. Lower is better in corners, on straights it matters most that it stays the same', 1, 'mm', 0], hoehe: ['Height', 'How much the gap varies, less is better', 1, 'mm', 0], last: ['Wheel load', 'Fast variation of the wheel load, less is better', 0, 'N', 0], zeit: ['Time', 'Time spent in this section, less is better', 2, 's', 2] };
function stellen() {
  const o = orte(RING.push), W = ARTEN.map(a => ortswerte(RING[a], o)), [, satz, st, u, pn] = MASSE[mass_], tz = RING.push.t;
  $('masstabs').innerHTML = Object.entries(MASSE).map(([k, m]) => `<button data-m="${k}" class="${k === mass_ ? 'an' : ''}" aria-pressed="${k === mass_}">${m[0]}</button>`).join(''); for (const b of $('masstabs').children) b.onclick = () => { mass_ = b.dataset.m; stellen(); };
  $('massatz').textContent = satz + '. Percent compared with pullrod.';
  $('stellen').innerHTML = o.map(([n], i) => { const kurve = i - (o.length - SCHEITEL.length), q = SCHEITEL[kurve], p_ = j => 100 * (W[j][i][mass_] / W[1][i][mass_] - 1), farbe_ = j => Math.abs(p_(j)) < 1 || mass_ === 'abstand' && !q && n !== 'Cornering' ? '' : p_(j) < 0 ? 'gut' : 'schlecht', wann = q ? `after ${de(tz[Math.floor(q.s / LINIE.ds)], 0)} s` : `${de(W[0][i].zeit, 0)} s per lap`; return `<tr><td>${q ? `<button class="hin" data-m="${q.s}">${n}</button>` : n}</td><td>${wann}</td><td>${de(W[1][i][mass_], st)} ${u}</td>${[0, 2].map(j => { const t = mehr(W[j][i][mass_], W[1][i][mass_], pn); return `<td class="${t === 'same' ? 'egal' : farbe_(j)}">${t}</td>`; }).join('')}</tr>`; }).join('');
  for (const b of $('stellen').querySelectorAll('.hin')) b.onclick = () => { const m = +b.dataset.m; if (szene !== 'ring') waehle('ring'); pos = m; spiele_(false); hin(m); $('oben').scrollIntoView(); };
}
// Laser vorn: ein Fahrwerk als Grundlage in mm, die anderen in Prozent dazu
const eigV = e => { const n = wahl(e.typ); return ausDraht({ ...e, daempf: n.daempf }, n.hart * (1 - n.quer / 100)); };
const alsStufe = (s, f) => { const e = s === E.eigen.stufe ? { ...E.eigen } : { ...E.eigen, stufe: s, ...STUFEN[s] }; eigenBau(bauform(e)); try { return f(e); } finally { eigenBau(bauform(E.eigen)); } }; // kurz auf eine andere Feder umschalten
let grundlage = 'pull', LASER = {};
const NORMAL = () => ['push', 'pull'].every(a => Object.keys(NORM).every(k => wahl(a)[k] === NORM[k]));
function laserwerte() { // Pushrod, Pullrod und alle Federn auf der gleichen Runde
  const o = orte(RING.push), w = (e, l) => kriterien(e, l, o), W = { push: w(wahl('push'), RING.push), pull: w(wahl('pull'), RING.pull) }, fertig = NORMAL();
  for (const s of Object.keys(STUFEN)) W[s] = s === E.eigen.stufe ? w(E.eigen, RING.eigen) : fertig ? FERTIG[s] : alsStufe(s, e => { const k = JSON.stringify([e, E.push]); return MERK[k] || (MERK[k] = w(e, runde('eigen', eigV(e)))); });
  LASER = W;
}
const LNAME = { push: 'Pushrod', pull: 'Pullrod', ...STUFE };
function sensoren() {
  const W = LASER, K = Object.keys(W); if (!W[grundlage]) grundlage = 'pull'; const rest = K.filter(k => k !== grundlage);
  knoepfe('messorte', K.map(k => [k, LNAME[k]]), grundlage, k => { grundlage = k; sensoren(); });
  $('laserkopf').innerHTML = `<tr><th scope="col">Place</th><th scope="col">${LNAME[grundlage]}, baseline</th>${rest.map(k => `<th scope="col">${LNAME[k]}</th>`).join('')}</tr>`;
  $('sensoren').innerHTML = W[grundlage].map(([n, was_, a], i) => `<tr><td>${n}<br><small>${was_}</small></td><td>${de(a, 1)} mm</td>${rest.map(k => { const p = 100 * (W[k][i][2] / a - 1), gleich = Math.abs(p) < 1; return `<td class="${gleich ? 'egal' : p < 0 ? 'gut' : 'schlecht'}">${gleich ? 'same' : `${p > 0 ? '▲ +' : '▼ −'}${de(Math.abs(p), 1)}%`}</td>`; }).join('')}</tr>`).join('');
}
let exart = null;
function zeichnungen() { // Zeichnungen für das gewählte Fahrwerk
  const jetzt = exart || E.eigen.stufe; knoepfe('extabs', Object.entries(LNAME), jetzt, k => { exart = k; zeichnungen(); });
  STUFEN[jetzt] ? alsStufe(jetzt, e => explosion('eigen', e)) : explosion(jetzt, E.eigen);
}
// Prüfprogramm
function linienbild(id, reihen, xf, xt, yt, einheit, satz) { // reihen: je Fahrwerk [[x, y], ...]
  const el = $(id), w = el.clientWidth || 340, h = 210, alle = reihen.flat(), hi = Math.max(...alle.map(p => p[1])) * 1.08, lo = Math.min(0, ...alle.map(p => p[1])), xs = reihen[0].map(p => xf(p[0])), a = Math.min(...xs), b = Math.max(...xs), X = x => 46 + (w - 58) * (xf(x) - a) / (b - a), Y = y => 176 - 164 * (y - lo) / (hi - lo);
  el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.innerHTML = schritte(lo, hi).map(v => `<line x1="46" x2="${w - 12}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d9dbdf"/><text x="40" y="${Y(v) + 4}" text-anchor="end">${de(v)}</text>`).join('') + xt.map(v => `<text x="${X(v)}" y="197" text-anchor="middle">${v}</text>`).join('') + reihen.map((q, i) => `<path d="M${q.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${TON[i]}" stroke-width="2.5" stroke-dasharray="${STRICH[i]}"/>`).join('') + '<line class="zz" y1="10" y2="178" stroke="#0c0c0e" visibility="hidden"/>';
  const t = $(id + '-t'), zz = el.querySelector('.zz'), aus_ = () => { t.textContent = satz; zz.setAttribute('visibility', 'hidden'); }; aus_(); el.onpointerleave = aus_;
  el.onpointermove = ev => { const r = el.getBoundingClientRect(), px = ev.clientX - r.left, j = reihen[0].reduce((m, p, i) => Math.abs(X(p[0]) - px) < Math.abs(X(reihen[0][m][0]) - px) ? i : m, 0); zz.setAttribute('visibility', 'visible'); zz.setAttribute('x1', X(reihen[0][j][0])); zz.setAttribute('x2', X(reihen[0][j][0])); t.textContent = `${de(reihen[0][j][0], reihen[0][j][0] < 40 ? 1 : 0)} ${yt}: ` + ANZEIGE.map((n, i) => `${n} ${de(reihen[i][j][1], einheit === 'mm' ? 1 : 0)}`).join(', ') + ' ' + einheit; };
}
async function pruefen() {
  if (!RING.eigen) return; const S = []; for (const a of ARTEN) { S.push(stempel(a, wahl(a))); await pause(); } if (!RING.eigen) return; const e = eig(), g = gewicht('eigen', e), v = verlust(e), kr = RING.eigen.bild.map(s => teil(RING.eigen)(s).kraft), f = schaden(e, kr), basis = RING[e.typ], bn = GEO[e.typ].name, los = inLuft;
  linienbild('p-stempel', S.map(s => s.map(p => [p.f, p.last])), Math.log, [2, 5, 10, 20, 35], 'Hz', 'N', 'Wheel load variation in N over frequency in Hz, with the downforce of 200 km/h. The lower, the more grip.');
  const vs = [...Array(35)].map((_, i) => i * 10); linienbild('p-hoehe', ARTEN.map(a => vs.map(x => [x, hoeheBei(a, wahl(a), x)])), x => x, [0, 100, 200, 300], 'km/h', 'mm', 'Gap between car and road in mm over speed in km/h, on a smooth straight. The flatter, the steadier.');
  $('p-reib').innerHTML = [0.5, 0.75, 1, 1.25, 1.5, 2].map(n => { const x = verlust({ ...e, wind: n }); return `<div${n === e.wind ? ' class="hier"' : ''}><span>${zahl(n)} turn${n === 1 ? '' : 's'}</span><i><u style="width:${Math.min(100, x * 100)}%"></u></i><b>${x >= 1 ? 'jams' : de(100 * x) + '%'}</b></div>`; }).join('');
  const uw = (a, w) => rechne(a, 'welle', 250, w).werte.unruhe, unr = uw('eigen', e) > uw(e.typ, wahl(e.typ)), schl = los(RING.eigen) > los(basis), sa = chassis(basis), sb = chassis(RING.eigen), ps = f.spitze / g.S.zul, rennen = f.runden / 71, h0 = hoeheBei('eigen', e, 324);
  const auf_ = 100 * RING.eigen.bild.filter(s => s.spalt < 0).length / RING.eigen.bild.length, N_ = [['Height', sb < sa * 0.9 ? 2 : 1, `The chassis height varies by ${de(sb, 1)} mm over the lap, with a normal spring (${bn.toLowerCase()}) by ${de(sa, 1)} mm. It does not become perfectly constant.`],
    ['Grip', schl || unr ? 1 : 2, `The wheel is off the ground for ${de(los(RING.eigen), 2)}% of the lap, with a normal spring ${de(los(basis), 2)}%. On a bump the wheel load varies ${unr ? 'more' : 'less'}. Here our spring is ${schl && unr ? 'worse' : schl || unr ? 'partly worse' : 'better'}.`],
    ['Friction', v < 0.15 ? 2 : v < 0.4 ? 1 : 0, `About ${de(100 * v)}% of the work is lost in the sleeves. This acts like a little extra damping and is not included in the lap.`],
    ['Ground contact', auf_ <= 0.1 ? 2 : auf_ < 0.5 ? 1 : 0, `The floor touches the ground for ${de(auf_, 2)}% of the lap, with a normal spring ${de(100 * basis.bild.filter(s => s.spalt < 0).length / basis.bild.length, 2)}%. At 324 km/h, the top speed of the real 2026 pole lap, ${h0 > 0 ? `a gap of ${de(h0, 1)} mm remains at the front on a smooth road` : 'the front would sit on the road even on a smooth track'}.`],
    (([l, m]) => ['Spring travel', l < m ? 2 : 0, `The spring gets up to ${de(l * 1000, 1)} mm longer and the wires unwind ${de(l * 1000 * bau_(e).grad, 1)}°. The steel would allow about ${de(m * 1000, 1)} mm.`])((l => [l, l * g.S.zul / f.spitze])(Math.max(...RING.eigen.bild.map(s => teil()(s).lang)))),
    ['Strength', ps <= 1 ? 2 : ps < 1.25 ? 1 : 0, `The stress reaches ${de(f.spitze / 1e6)} MPa, this design allows ${de(g.S.zul / 1e6)} MPa.`],
    ['Fatigue strength', rennen > 30 ? 2 : rennen > 5 ? 1 : 0, rennen > 1000 ? 'Calculated with typical values, the spring lasts more than 1,000 race distances. Friction wear on the sleeves is not included.' : `Calculated with typical values, the spring lasts ${de(rennen)} race distances. Friction wear on the sleeves is not included.`],
    ['Rules', 1, 'Article C10.2.6 forbids any ride height control by self-levelling systems. Our spring only reacts to load, like any other spring, and its force rises steadily with travel, as C10.4.3 demands. It has one degree of freedom between its two bolts (C10.4.2). The friction in the sleeves may only be incidental. The FIA has the final say.']];
  $('protokoll').innerHTML = N_.map(([n, w, t]) => `<tr><td><b>${n}</b><br>${t}</td><td class="u${w}">${n === 'Rules' ? '△ Open' : ['Strength', 'Fatigue strength'].includes(n) && w === 2 ? '✓ Rough estimate' : n === 'Grip' ? (w === 2 ? '✓ Better' : schl && unr ? '▲ Worse' : '△ Mixed') : n === 'Height' ? (w === 2 ? '✓ Better' : sb > sa ? '▲ Worse' : '△ Slightly better') : ['✕ Critical', '△ Borderline', '✓ Passed'][w]}</td></tr>`).join('');
}
function neu() { clearTimeout(warte); if (szene !== 'ring') { rechneAlles(); return; } $('laden').textContent = 'Calculating the lap'; $('laden').hidden = false; warte = setTimeout(rechneAlles, 180); }
// Bedienung
function waehle(s) {
  const ring = s === 'ring'; if (s !== szene || !L.eigen) { pos = ring && SCHEITEL[2] ? SCHEITEL[2].s : 0; frisch = !ring; } szene = s; document.body.classList.toggle('ring', ring); $('stext').textContent = SZENEN[s].text + '.'; for (const b of $('szenen').children) { b.classList.toggle('an', b.dataset.s === s); b.setAttribute('aria-pressed', b.dataset.s === s); }
  if (!ring) { $('tempo').value = SZENEN[s].v; $('o-tempo').textContent = SZENEN[s].v + ' km/h'; } tab(ring ? 'spalt' : 'last', true); if (spielt) spiele_(false); else beschrifte(); $('laden').hidden = false; clearTimeout(warte); warte = setTimeout(rechneAlles, 30);
}
$('szenen').innerHTML = ['ring', 'welle', 'rand', 'kurve', 'bremse'].map(k => `<button data-s="${k}"${k === 'ring' ? ' style="grid-column:1/-1"' : ''}>${SZENEN[k].name}</button>`).join(''); for (const b of $('szenen').children) b.onclick = () => waehle(b.dataset.s);
$('tempo').oninput = e => { $('o-tempo').textContent = e.target.value + ' km/h'; if (szene !== 'ring') rechneAlles(); };
const zahl = v => String(+(+v).toFixed(3) === +v ? v : +(+v).toFixed(2)), mitE = (v, u) => zahl(v) + (u === '%' ? '' : ' ') + u;
function regler() {
  ['push', 'pull', 'eigen'].forEach((a, i) => { const el = $('s' + KU[i]), R_ = a === 'eigen' ? BAU : REGLER; el.innerHTML = (a === 'eigen' || gleich ? '' : `<h4>${GEO[a].name}</h4>`) + R_.map(([k, n, u, lo, hi, s]) => { return `<label for="${a}-${k}">${n}<output id="o-${a}-${k}">${mitE(E[a][k], u)}</output><input id="${a}-${k}" type="range" min="${lo}" max="${hi}" step="${s}" value="${E[a][k]}"></label>`; }).join('');
    R_.forEach(([k, , u]) => $(`${a}-${k}`).oninput = ev => { E[a][k] = +ev.target.value; $(`o-${a}-${k}`).textContent = mitE(ev.target.value, u); if (a === 'eigen') umbau(k === 'wind' || k === 'neig' || k === 'ue'); neu(); }); });
  knoepfe('stufe', Object.entries(STUFE), E.eigen.stufe, ladeStufe);
  $('typ').innerHTML = [['push', 'In pushrod car'], ['pull', 'In pullrod car']].map(([t, n]) => `<button data-t="${t}" class="${E.eigen.typ === t ? 'an' : ''}" aria-pressed="${E.eigen.typ === t}">${n}</button>`).join(''); for (const b of $('typ').children) b.onclick = () => { if (E.eigen.typ === b.dataset.t) return; E.eigen.typ = b.dataset.t; umbau(true); regler(); neu(); };
  $('stoff').innerHTML = Object.entries(STOFFE).map(([t, s]) => `<button data-t="${t}" class="${E.eigen.stoff === t ? 'an' : ''}" aria-pressed="${E.eigen.stoff === t}">Spring: ${s.kurz}</button>`).join(''); for (const b of $('stoff').children) b.onclick = () => { E.eigen.stoff = b.dataset.t; umbau(false); regler(); neu(); };
}
const ladeStufe = t => { exart = null; Object.assign(E.eigen, STUFEN[t], { stufe: t }); umbau(true); regler(); neu(); };
function material() {
  $('masse').textContent = `${Math.round(gewicht('eigen', eig()).da * 1000)} mm diameter`; const g = gewicht('eigen', eig()), mm = x => de(x * 1000, 1).replace('.0', ''), z = [
    ['Unwinding spring', g.S.name, `3 wires, each ${mm(g.d)} mm thick and ${de(g.draht * 100)} cm long`, g.mDraht, 0], ['Outer sleeve, carries the load as a tube', 'Aluminium 7075-T6, hard anodised inside with low-friction coating', `${mm(g.da)} mm diameter, ${mm(g.wa)} mm wall`, g.mAussen, 0], ['Inner sleeve, carries the load as a rod', 'Aluminium 7075-T6, hard anodised outside with low-friction coating', `${mm(2 * g.Ri)} mm diameter, 2.5 mm wall`, g.mInnen, 0],
    ['End plates, needle bearing and rod ends of the spring', 'Titanium Ti-6Al-4V, steel needle bearing', 'one plate fixed, one plate turns freely', g.mEnden, 1], ['Torsion bars, 2 pieces', 'High-strength steel 300M' + (E.eigen.rad === 'normal' ? ', unchanged' : ', new'), `${mm(g.stab)} mm thick, 49 cm long`, 2 * g.mStab, 0], ['Rockers, 2 pieces', 'Titanium Ti-6Al-4V', '', 0.9, 1], ['Rotary dampers, 2 pieces', 'Aluminium housing, steel shaft', '', 2, 1], ['Brackets, bolts, bearings', 'Titanium and aluminium', '', 1.5, 1]];
  $('mat').innerHTML = z.map(([n, m, d, k, s]) => `<tr><td><b>${n}</b><br>${m}${d ? '<br>' + d : ''}</td><td>${de(k, 2)} kg</td><td>${s ? 'estimated' : 'calculated'}</td></tr>`).join('');
  $('msum').innerHTML = `<div><strong class="gz">${de(g.feder, 2)} kg</strong><p>is the weight of the unwinding spring with both sleeves, end plates and bearing. The normal heave spring is assumed to weigh 1.5 kg.</p></div><div><strong class="gz">${de(g.innen, 1)} kg</strong><p>is the weight of all inner parts of our front axle. In the same car with a normal spring it is ${de(gewicht(E.eigen.typ, wahl(E.eigen.typ)).innen, 1)} kg.</p></div><div><strong class="gz">${de(gewicht('eigen', { ...eig(), stoff: E.eigen.stoff === 'titan' ? 'stahl' : 'titan' }).feder - g.feder, 2).replace(/^(?!−)/, '+')} kg</strong><p>is the change when switching to ${E.eigen.stoff === 'titan' ? 'spring steel. Titanium is lighter and does not rust, but it is softer, so the wires must be thicker' : 'titanium'}.</p></div>`;
}
function umbau(form) { // Bauform geändert: Geometrie neu
  try { localStorage.setItem(SPEICHER, JSON.stringify(E.eigen)); } catch (e) { /* egal */ } if (form) eigenBau(bauform(E.eigen)); material(); }
const druck = (i, a) => { $(i).classList.toggle('an', a); $(i).setAttribute('aria-pressed', a); };
$('gleich').onclick = () => { gleich = !gleich; if (!gleich) E.pull = { ...E.push }; $('setup').classList.toggle('gleich', gleich); druck('gleich', gleich); $('gleich').textContent = gleich ? 'Both set the same' : 'Each set separately'; regler(); neu(); };
$('reset').onclick = () => { E.push = { ...NORM }; E.pull = { ...NORM }; E.eigen = { ...UNSER }; umbau(true); regler(); neu(); };
$('tabs').innerHTML = Object.entries(GR).map(([k, g]) => `<button type="button" data-g="${k}">${g[4]}</button>`).join('');
function tab(g, still) { groesse = g; for (const b of $('tabs').children) { b.classList.toggle('an', b.dataset.g === g); b.setAttribute('aria-pressed', b.dataset.g === g); } if (!still) { diagramm(); zeichne(); } } for (const b of $('tabs').children) b.onclick = () => tab(b.dataset.g);
{ const h = a => schwerpunkt(a, NORM.hoehe, gewicht(a, NORM).innen).h * 1000; $('sp').textContent = 'about ' + de(Math.round((h('push') - h('pull')) * 2) / 2, 1) + ' mm'; } // gleiche Massen und Höhe wie in der Runde
regler(); material(); tafel(); karte(); $('stext').textContent = SZENEN.ring.text + '.'; tab('spalt', true); $('laden').hidden = false;
// Erst die Kamerafahrt aufbauen lassen, dann rechnen. Wer gleich weiter unten einsteigt, muss nicht warten
let los_ = false; const start = () => { if (!los_) { los_ = true; pos = SCHEITEL[2].s; for (const b of $('szenen').children) { b.classList.toggle('an', b.dataset.s === 'ring'); b.setAttribute('aria-pressed', b.dataset.s === 'ring'); } rechneAlles(); } };
addEventListener('fahrtbereit', () => setTimeout(start, 250)); setTimeout(start, 6000); new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: '900px' }).observe(box); if (location.hash) start();
let breite_ = ''; const mass_neu = new ResizeObserver(() => { const b = $('karte').clientWidth + ' ' + $('karte').clientHeight + ' ' + $('dia').clientWidth; if (b === breite_) return; breite_ = b; karte(); if (L.eigen) { diagramm(); zeichne(); } }); mass_neu.observe($('kartenfeld')); mass_neu.observe($('kurve'));
self.pruef = { zu(m) { hin(m); }, L: () => L, waehle, ZONEN: () => ZONEN, ruhig: () => !offen && !!L.eigen && $('laden').hidden, spielt: () => spielt, wo: () => pos };
}

