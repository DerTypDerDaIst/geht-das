// Schalthebel: 3D-Modell, Bedienung und die Geschichte beim Scrollen. Die Bewegungen selbst rechnet kin.js, die Formen stehen in teile.js
{
const $ = i => document.getElementById(i), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); }, misch = (a, b, k) => a + (b - a) * k, ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const buehne = $('buehne'), reise = $('reise'), cv = $('modell'), schmal = () => innerWidth < 900, farbe = h => new THREE.Color(h).convertSRGBToLinear();
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { document.body.classList.add('ohne3d'); document.querySelector('.start p').textContent = 'Dieses Gerät kann das 3D-Modell nicht zeigen. Darum steht hier ein Bild davon.'; $('tun').textContent = ''; throw e; }
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 20, 6000), TAN = Math.tan(Math.PI / 12); cam.up.set(0, 0, 1);

/* ---- Licht wie im Fotostudio: große weiche Flächen, eine Lampe mit Schatten, eine von hinten für die Kanten ---- */
{
  const s = new THREE.Scene(), flaeche = (x, y, z, b, h, l) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(l, l, l), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.3, 0.31), side: THREE.BackSide }))); flaeche(4, -4, 18, 16, 12, 2.6); flaeche(-17, -6, 6, 5, 16, 4.2); flaeche(17, -8, 5, 4, 15, 3); flaeche(0, 18, 6, 18, 5, 3.2);
  const p = new THREE.PMREMGenerator(R); sc.environment = p.fromScene(s, 0.03).texture; p.dispose();
}
const lampe = (x, y, z, s) => { const l = new THREE.DirectionalLight('#fff', s); l.position.set(x, y, z); sc.add(l); return l; }, sonne = lampe(-170, -330, 520, 1.5); lampe(-420, 420, 260, 1.1);
sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -330, right: 330, top: 330, bottom: -330, near: 50, far: 1300 }); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.7; sonne.shadow.radius = 4;
const boden = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.ShadowMaterial({ opacity: 0.3 })); boden.position.z = -4.5; boden.receiveShadow = true; sc.add(boden);

/* ---- Teile: weiß, grau und schwarz. Rot gehört dem Knopf, dem kleinen Hebel und allem, was sich gerade bewegt ---- */
const TON = { weiss: '#eceae5', sand: '#d3d1cb', hell: '#b4b7bd', mittel: '#7f838b', tief: '#4b4e55', dunkel: '#24262b', schwarz: '#111215', rot: '#d90512' }, FARBE = {};
for (const [t, l] of Object.entries({ weiss: 'oberteil wand_l wand_r wand_h distanz folger auto_platte auto_druecker', sand: 'grund', hell: 'scheibe schubhebel winkelhebel zentrierwippe lagerhuelse auto_kurbel', mittel: 'seilplatte klickzunge kragen druckwippe fangstift stoessel puffer_1 puffer_6 anschlag_1 anschlag_6 anschlagfeder mitnehmerfeder feder_f feder_b hakenfeder rastarm sperrfeder zentrierfeder fangfeder haltering sicherungsstift', tief: 'hebelplatte umschalter klinke_f klinke_b haken sperre wippe', dunkel: 'hebel huelse auto_servo', schwarz: 'griff', rot: 'knopf abzug' })) for (const n of l.split(' ')) FARBE[n] = TON[t];
const zahlen = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
// Weiche Rundungen, scharfe Kanten: Flächen teilen sich nur dann eine Normale, wenn der Knick kleiner als 38 Grad ist
function form(v, t) {
  const n = t.length / 3, fn = new Float32Array(n * 3), an = new Map(), eck = new Int32Array(t.length), P = new Float32Array(t.length * 3), Q = new Float32Array(t.length * 3), grenz = Math.cos(38 * Math.PI / 180);
  for (let f = 0; f < n; f++) {
    const [a, b, c] = [t[f * 3] * 3, t[f * 3 + 1] * 3, t[f * 3 + 2] * 3], ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2]; fn[f * 3] = uy * wz - uz * wy; fn[f * 3 + 1] = uz * wx - ux * wz; fn[f * 3 + 2] = ux * wy - uy * wx;
    for (let e = 0; e < 3; e++) { const i = t[f * 3 + e] * 3, k = ((v[i] + 400) * 1e8 + (v[i + 1] + 400) * 1e4) * 10 + (v[i + 2] + 400); let l = an.get(k); if (!l) an.set(k, l = []); l.push(f); eck[f * 3 + e] = i; }
  }
  const lg = new Float32Array(n); for (let f = 0; f < n; f++) lg[f] = Math.hypot(fn[f * 3], fn[f * 3 + 1], fn[f * 3 + 2]) || 1e-9;
  for (let f = 0; f < n; f++) for (let e = 0; e < 3; e++) {
    const j = (f * 3 + e) * 3, i = eck[f * 3 + e], k = ((v[i] + 400) * 1e8 + (v[i + 1] + 400) * 1e4) * 10 + (v[i + 2] + 400); let x = 0, y = 0, z = 0;
    for (const g of an.get(k)) if ((fn[g * 3] * fn[f * 3] + fn[g * 3 + 1] * fn[f * 3 + 1] + fn[g * 3 + 2] * fn[f * 3 + 2]) / lg[g] / lg[f] > grenz) { x += fn[g * 3]; y += fn[g * 3 + 1]; z += fn[g * 3 + 2]; }
    const l = Math.hypot(x, y, z) || 1; P[j] = v[i]; P[j + 1] = v[i + 1]; P[j + 2] = v[i + 2]; Q[j] = x / l; Q[j + 1] = y / l; Q[j + 2] = z / l;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); return g;
}
const N = {}, ROT = farbe('#ab000b'), stoff = (f, metall) => new THREE.MeshStandardMaterial({ color: farbe(f), roughness: metall ? 0.34 : 0.56, metalness: metall ? 0.85 : 0, side: THREE.DoubleSide, envMapIntensity: metall ? 1.1 : 0.8 });
const melde = (k, m) => { m.castShadow = m.receiveShadow = true; m.userData = { grund: m.material.color.clone(), rot: 0, da: 1 }; N[k] = m; sc.add(m); return m; };
for (const k in TEILE) { const m = new THREE.Mesh(form(Float32Array.from(zahlen(TEILE[k][0], Int16Array), x => x / 100), zahlen(TEILE[k][1], Uint16Array)), stoff(FARBE[k] || '#a4a8af', !FARBE[k])); if (k === 'griff') { m.material.roughness = 0.42; m.material.envMapIntensity = 1; } m.matrixAutoUpdate = false; m.frustumCulled = false; melde(k, m); }
const ort = k => N[k].geometry.attributes.position, biegt = Object.fromEntries(['rastarm', 'sperrfeder', 'anschlagfeder', 'mitnehmerfeder'].map(k => [k, [ort(k), ort(k).array.slice()]]));
const stange = k => { const m = melde(k, new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1, 16), stoff('#a4a8af', true))), A = new THREE.Vector3(), B = new THREE.Vector3(), O = new THREE.Vector3(0, 1, 0); return (a, b) => { A.fromArray(a); B.fromArray(b).sub(A); m.position.copy(A).addScaledVector(B, 0.5); m.scale.set(1, B.length(), 1); m.quaternion.setFromUnitVectors(O, B.normalize()); }; };
const stab1 = stange('stab1'), stab2 = stange('stab2');
[[12, 54.5], [-19.5, 35.7]].forEach(([y, z], i) => { const c = new THREE.CatmullRomCurve3([[96, y, z], [125, y, z], [165, y * 1.2, z - 8], [205, y * 1.5, z - 34]].map(p => new THREE.Vector3(...p))); melde('seil' + i, new THREE.Mesh(new THREE.TubeGeometry(c, 30, 3, 14), stoff('#15161a'))); });

/* ---- Zustand und Ablauf ---- */
const W = s => s.split(' '), RAHMEN = W('oberteil kragen sicherungsstift wand_l wand_r wand_h'), GLAS = W('hebel griff huelse'), MOTOR = W('auto_platte auto_kurbel auto_motor auto_druecker auto_servo'), HANDTEILE = new Set(W('hebel griff huelse kern knopf haltering abzug abzugachse sperre sperrachse sperrfeder'));
const SEIL = W('bolzen bolzenkern seilplatte seilstift schubhebel schubstift winkelhebel winkelschraube stab1 stab2 seil0 seil1'), HAND = W('hebel griff hebelplatte'), WALZE = W('mitnehmer mitnehmerfeder wippe klinke_f klinke_b feder_f feder_b scheibe folger folgerstifte klickzunge lager lagerhuelse rastarm rastachse'), WECHSEL = W('hebel griff knopf kern druckwippe stoessel umschalter haken hakenfeder haltering hebelplatte zentrierwippe zentrierfeder fangstift fangfeder'), RUECK = W('griff abzug abzugachse huelse sperre sperrachse sperrfeder');
let S = ruhe(), plan_ = [], schritt = 0, zeit = 0, ziel = null, schlange = [], halt = false, zug = null, ton = null, neu = true, innen = false, nur = false, lupe = false, sichtbar = true;
// Welche Teile arbeiten gerade? Hängt von der Schaltung und vom laufenden Schritt ab
function arbeitet() {
  const a = new Set([...SEIL, 'griff', 'knopf', 'haltering']), d = l => l.forEach(k => a.add(k)); if (S.modus === 'H') d(HAND); if (S.modus === 'S') { d(HAND); d(WALZE); d(['zentrierwippe', 'zentrierfeder']); } if (S.modus === 'M') { d(WALZE); d(MOTOR); }
  if (S.knopf > 0.01 || S.bolt > 0.01 && S.bolt < 7.99) d(WECHSEL); if (S.abzug > 0.01) d(RUECK); if (S.griff % 180 || S.kup > 0.01 && S.kup < 0.99) d(['griff', 'mitnehmer', 'auto_druecker', 'auto_servo']); if (S.modus === 'S' && (S.gang === 2 || S.gang === 7)) { const g = S.gang === 2 ? 1 : 6; d(['anschlag_' + g, 'puffer_' + g]); } return a;
}
function klick() { if (!ton) return; const n = ton.createBuffer(1, 2200, ton.sampleRate), d = n.getChannelData(0); for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.exp(-j / 170); const q = ton.createBufferSource(); q.buffer = n; q.connect(ton.destination); q.start(); }
const sag = t => { if ($('tun').textContent !== t) $('tun').textContent = t; }, fertig = () => NAME[S.gang] === 'N' ? 'Leerlauf' : NAME[S.gang] === 'R' ? 'Rückwärtsgang ist drin' : 'Gang ' + NAME[S.gang] + ' ist drin', satz = t => t.replace(/\b[HSA]([1-6R])\b/g, 'Gang $1').replace(/Gang Gang/g, 'Gang');
const geh = z => { schlange = [z]; ziel = z; halt = false; druck('stopp', false); if (zug) zug.los = true; buehne.classList.add('benutzt'); }, zielgang = () => ziel && (plan_.length || schlange.length) ? NAME.indexOf(ziel.slice(1)) : S.gang;
function laufe(dt) {
  if (zug && !plan_.length) { ziehe(dt); return true; }
  if (!plan_.length) { const z = schlange.shift(); if (!z) return false; ziel = z; plan_ = plan(S, z[0], NAME.indexOf(z.slice(1))); schritt = 0; zeit = 0; if (!plan_.length) return true; }
  const a = plan_[schritt]; zeit += dt; const k = Math.min(1, zeit / a.t); a.f(S, k); sag(satz(a.text)); if (k === 1) { if (a.ende) Object.assign(S, a.ende); if (a.klick) klick(); schritt++; zeit = 0; if (schritt >= plan_.length) { plan_ = []; if (!schlange.length) sag(fertig()); } } return true;
}

/* ---- Der rote Punkt: Er fährt nur durch die Schlitze, und der Hebel fährt mit ---- */
const SPALTE = [10, 5, 0, -5], PX = c => 180 - c * 14, PY = r => 100 - r * 66, kul = $('kulisse');
function ziehe(dt) {
  const z = zug; if (z.r === undefined) { z.c = S.hy / 0.7; z.r = S.hx / 6; z.ub = Math.round(S.u - Math.asin(S.hx / RHO) / D2R / 45 - 0.5) + 0.5; z.war = S.gang; }
  const nah = x => SPALTE.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), auf = (x, y, v) => { const d = (y - x) * (1 - Math.exp(-dt * 20)), m = v * dt; return Math.abs(y - x) < 0.004 ? y : x + klemm(d, -m, m); }; let zc, zr;
  if (z.los) { const drin = Math.abs(z.tr) > 0.45 && !(nah(z.tc) === 10 && z.tr < 0); zr = drin ? Math.sign(z.tr) : 0; zc = drin ? nah(z.tc) : 0; } else { zc = z.tc; zr = klemm(z.tr, -1, 1); }
  if (Math.abs(z.r) > 0.02) { const s = nah(z.c); z.c = s; if (nah(zc) !== s) zr = 0; if (s === 10) { zr = Math.max(0, zr); } } else { z.r = 0; const s = nah(zc); if (Math.abs(zr) > 0.3 && !(s === 10 && zr < 0)) { z.c = auf(z.c, s, 60); if (Math.abs(z.c - s) > 0.2) zr = 0; else z.c = s; } else { z.c = auf(z.c, klemm(zc, -5, 10), 60); zr = 0; } }
  const rueck = z.c === 10 && zr > 0.3 && z.r < 0.97; S.abzug = auf(S.abzug, rueck ? 1 : 0, 6); if (z.c === 10 && z.r < 0.05 && S.abzug < 0.85) zr = 0; z.r = auf(z.r, zr, 9);
  const x = S.hx = S.cx = 6 * z.r, y = S.hy = S.cy = 0.7 * z.c, id = Math.asin(x / RHO) / D2R, er = phi(x, y) - id; S.u = z.ub + (id + Math.sign(er) * Math.max(0, Math.abs(er) - 2.8)) / 45;
  const g = Math.abs(z.r) > 0.9 ? POS.findIndex(p => p[0] === z.c && Math.sign(p[1]) === Math.sign(z.r)) : 1; if (g !== S.gang) { S.gang = g; if (g !== 1) klick(); } sag(rueck ? 'Kleinen roten Hebel ziehen' : Math.abs(z.r) > 0.05 && g === 1 ? 'Kupplung treten, Gang einlegen' : fertig());
  if (z.los && Math.abs(z.r - zr) < 0.004 && Math.abs(z.c - zc) < 0.01 && S.abzug < 0.01) { [S.hx, S.hy] = hp(S.gang); S.cx = S.hx; S.cy = S.hy; S.abzug = 0; zug = null; }
}
{
  let start = null, gezogen = false; const wo = e => { const r = kul.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300, y = (e.clientY - r.top) / r.height * 200; return [(180 - x) / 14, (100 - y) / 66]; };
  kul.addEventListener('pointerdown', e => { if (e.button) return; start = [e.clientX, e.clientY]; gezogen = false; });
  kul.addEventListener('pointermove', e => { if (!start) return; if (!gezogen) { if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 6 || S.modus !== 'H') return; gezogen = true; kul.setPointerCapture(e.pointerId); kul.style.cursor = 'grabbing'; zug = { tc: 0, tr: 0 }; schlange = []; halt = false; druck('stopp', false); buehne.classList.add('benutzt'); } const [c, r] = wo(e); if (zug) { zug.los = false; zug.tc = c; zug.tr = r; } });
  const aus = () => { start = null; kul.style.cursor = ''; if (zug) zug.los = true; setTimeout(() => { gezogen = false; }, 60); }; kul.addEventListener('pointerup', aus); kul.addEventListener('pointercancel', aus);
  kul.addEventListener('click', e => { if (gezogen) { e.stopPropagation(); e.preventDefault(); gezogen = false; } }, true);
}

/* ---- Knöpfe ---- */
const druck = (i, a) => { const k = typeof i === 'string' ? $(i) : i; if (k.getAttribute('aria-pressed') !== String(a)) k.setAttribute('aria-pressed', a); };
kul.insertAdjacentHTML('beforeend', NAME.map((n, g) => `<button type="button" data-g="${g}" aria-pressed="false" aria-label="${n === 'N' ? 'Leerlauf' : n === 'R' ? 'Rückwärtsgang' : 'Gang ' + n}" style="left:${PX(POS[g][0]) / 3}%;top:${(100 - Math.sign(POS[g][1]) * 66) / 2}%">${n}</button>`).join(''));
$('zahlen').innerHTML = '<i aria-hidden="true"></i>' + NAME.slice(2).map((n, i) => `<button type="button" data-g="${i + 2}" aria-pressed="false" aria-label="Gang ${n}">${n}</button>`).join('');
const gkn = [...document.querySelectorAll('[data-g]')], mkn = [...$('modi').children]; gkn.forEach(b => { b.onclick = () => geh((kul.contains(b) ? 'H' : S.modus === 'H' ? 'S' : S.modus) + NAME[b.dataset.g]); });
const schalte = m => { if (m !== S.modus || schlange.length || plan_.length) { const g = zielgang(); geh(m + NAME[m === 'H' ? g : Math.max(2, g)]); } }; mkn.forEach(b => { b.onclick = () => schalte(b.dataset.m); }); $('knopf3d').onclick = () => schalte(S.modus === 'H' ? 'S' : 'H');
const stufe = d => { const g = zielgang() + d; if (g > 1 && g < 8) geh((ziel && ziel[0] !== 'H' ? ziel[0] : S.modus) + NAME[g]); }; $('hoch').onclick = () => stufe(1); $('runter').onclick = () => stufe(-1);
$('alle').onclick = () => { geh('HR'); schlange = W('HR HN H1 H2 H3 H4 H5 H6 S6 S5 S4 S3 S2 S1 M1 M6 M1 S1 H1 HN'); };
$('stopp').onclick = () => { halt = !halt; druck('stopp', halt); }; $('innen').onclick = () => { innen = !innen; druck('innen', innen); }; $('nur').onclick = () => { nur = !nur; druck('nur', nur); }; $('lupe').onclick = () => { lupe = !lupe; druck('lupe', lupe); }; $('ton').onclick = () => { if (ton) { ton.close(); ton = null; } else { ton = new AudioContext(); klick(); } druck('ton', !!ton); };

/* ---- Kamera: Jeder Blick hat Richtung, Mitte und die Größe, die ins freie Feld passen muss ---- */
const pose = (q, h, z, b, hoehe) => ({ q, h, z, b, hoehe }), BLICK = { Gesamt: pose(-0.86, 1.24, [14, 0, 126], 268, 318), Innen: pose(-0.93, 1.4, [5, 0, 55], 235, 200), Unten: pose(-1.04, 2.15, [10, 0, 45], 235, 235), Knopf: pose(-0.88, 1.25, [0, 0, 240], 130, 170), Oben: pose(-1.05, 0.14, [15, 0, 60], 260, 235) };
let blick = 'Gesamt', eigen = pose(...Object.values(BLICK.Gesamt)); $('sicht').innerHTML = Object.keys(BLICK).map(n => `<button type="button" data-b="${n}" aria-pressed="${n === blick}">${n === 'Innen' ? 'Mechanik' : n}</button>`).join('');
const nutzer = { q: 0, h: 0, z: 1 }, dreh = new Drehung(cv), bkn = [...$('sicht').children]; bkn.forEach(b => { b.onclick = () => { blick = b.dataset.b; bkn.forEach(x => druck(x, x === b)); Object.assign(nutzer, { q: 0, h: 0, z: 1 }); innen = blick === 'Innen' || blick === 'Unten' || blick === 'Oben'; druck('innen', innen); }; });
const zwischen = (a, b, k) => ({ q: misch(a.q, b.q, k), h: misch(a.h, b.h, k), z: a.z.map((v, i) => misch(v, b.z[i], k)), b: misch(a.b, b.b, k), hoehe: misch(a.hoehe, b.hoehe, k) });

/* ---- Geschichte: einmal vorgerechnet, beim Scrollen nur noch abgespielt ---- */
const film = (von, modus, g) => { const s = structuredClone(von), l = [structuredClone(s)]; for (const a of plan(s, modus, g)) { const n = Math.max(2, Math.round(a.t * 60)); for (let i = 1; i <= n; i++) { a.f(s, i / n); if (i === n && a.ende) Object.assign(s, a.ende); l.push(structuredClone(s)); } } return l; };
const f0 = film(ruhe(), 'H', 2), anfang = f0[f0.length - 1], f1 = film(anfang, 'S', 2), f2 = film(f1[f1.length - 1], 'S', 7), bild = (f, k) => f[Math.round(klemm(k) * (f.length - 1))];
const wegpunkt = s => [100 - s.cy / 0.7 * 12, 75 - s.cx / 6 * 51]; $('weg').setAttribute('d', 'M' + f2.map(s => wegpunkt(s).map(x => x.toFixed(1)).join(' ')).join('L')); const weglang = $('weg').getTotalLength(), WEG = $('weg'); WEG.style.strokeDasharray = weglang + ' 999'; const laenge = f2.map(wegpunkt).reduce((l, p, i, a) => { l.push(i ? l[i - 1] + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0); return l; }, []);
const EXPL = pose(-0.72, 1.34, [14, 0, 214], 330, 690), BOLZ = pose(-2.3, 1.42, [-14, 0, 44], 150, 105), SCHEI = pose(-1.0, 0.78, [4, 0, 58], 190, 198);
// [Zeitpunkt in Bildschirmhöhen, Blick, freies Feld, zerlegt, Rahmen sichtbar, eigene Bedienung]
const TAKT = [[0, 'eigen', 0, 0, 1, 1], [0.12, 'eigen', 0, 0, 1, 1], [0.8, EXPL, 1, 1, 1, 0], [1.4, EXPL, 1, 1, 1, 0], [2, BOLZ, 2, 0, 0, 0], [3, BOLZ, 2, 0, 0, 0], [3.4, SCHEI, 3, 0, 0, 0], [4.8, SCHEI, 3, 0, 0, 0], [5.35, 'eigen', 4, 0, 1, 1], [5.5, 'eigen', 4, 0, 1, 1]], DA = [[-1, 0.3], [0.62, 1.52], [1.86, 3.02], [3.28, 4.88], [5.12, 9]];
// Wohin die Teile beim Zerlegen fliegen, in Millimetern
const FLUG = {}; for (const [w, l] of [[[0, 0, -108], 'grund distanz'], [[0, 0, -76], 'zentrierfeder zentrierwippe druckwippe stoessel umschalter'], [[0, 0, -40], 'hebelplatte'], [[0, 0, -10], 'fangfeder fangstift bolzen bolzenkern'], [[0, 0, 10], 'seilplatte seilstift anschlag_1 anschlag_6 puffer_1 puffer_6 anschlagfeder'], [[55, -10, 12], 'schubhebel schubstift winkelhebel winkelschraube'], [[0, 0, 50], 'folger folgerstifte klickzunge'], [[0, 0, 88], 'scheibe'], [[62, 0, 88], 'lager lagerhuelse rastarm rastachse'], [[0, 0, 146], 'wippe klinke_f klinke_b feder_f feder_b haken hakenfeder mitnehmer mitnehmerfeder'], [[0, 95, -30], 'wand_l'], [[0, -95, -30], 'wand_r'], [[-90, 0, -30], 'wand_h'], [[0, 0, 190], 'oberteil sicherungsstift'], [[0, 0, 212], 'kragen'], [[0, 0, 232], 'sperre sperrachse sperrfeder'], [[0, 0, 262], 'hebel kern huelse griff abzug abzugachse haltering knopf']]) for (const n of W(l)) FLUG[n] = w;
const WEGBLENDEN = new Set(W('schrauben stab1 stab2 seil0 seil1')), szenen = [...document.querySelectorAll('.szene')], frei = []; let H = 1, B = 1, t = 0;
function miss() {
  B = buehne.clientWidth; H = buehne.clientHeight; const o = buehne.getBoundingClientRect(), r = e => { const q = e.getBoundingClientRect(); return { l: q.left - o.left, r: q.right - o.left, o: q.top - o.top, u: q.bottom - o.top }; }, sch = r($('schalten')), anz = r($('anzeige'));
  szenen.forEach((s, i) => { const w = r(s.querySelector('.worte')), bedient = i === 0 || i === 4; frei[i] = schmal() ? bedient ? { l: 10, r: B - 10, o: w.u + Math.min(20, H * 0.025), u: anz.o - 12 } : { l: 10, r: B - 10, o: 14, u: w.o - 16 } : { l: w.r + (bedient ? -40 : 10), r: bedient ? sch.l + 14 : B - 30, o: bedient ? 40 : 22, u: H - 26 }; });
  R.setPixelRatio(Math.min(schmal() ? 1.75 : 2, devicePixelRatio)); R.setSize(B, H, false); cam.aspect = B / H; neu = true;
}

/* ---- Zeichnen ---- */
const alt = {}, V = new THREE.Vector3(), HELL = { bolzen: 2, bolzenkern: 2, scheibe: 3 }; let letzteLage = null, nachtAlt = null, kamAlt = '';
function stelle(z, zer, dt) {
  const l = lage(z, TAB); for (const k in l) if (N[k]) { const m = N[k].matrix, e = m.elements; let d = 0; const a = l[k], v = alt[k]; if (v) for (let i = 0; i < 16; i++) d += Math.abs(a[i] - v[i]) * (i > 11 ? 1 : 30); alt[k] = a; N[k].userData.weg = d / Math.max(dt, 0.004); m.fromArray(a); if (zer && FLUG[k]) { e[12] += FLUG[k][0] * zer; e[13] += FLUG[k][1] * zer; e[14] += FLUG[k][2] * zer; } N[k].matrixWorldNeedsUpdate = true; }
  let [p, o] = biegt.rastarm; for (let j = 0; j < o.length; j += 3) { const q = klemm((o[j + 1] + 31) / 27); p.array[j] = o[j] + l._rast * q * q * (3 - q) / 2; } p.needsUpdate = true;
  [p, o] = biegt.anschlagfeder; for (let j = 0; j < o.length; j += 3) { const u = o[j + 1] < -22, q = (57 - o[j]) / (57 - (u ? 36 : 43)); p.array[j + 2] = o[j + 2] - (u ? l._a1 : l._a6) * Math.min(1.2, q * q); } p.needsUpdate = true;
  [p, o] = biegt.mitnehmerfeder; for (let j = 0; j < o.length; j += 3) { const q = klemm((36.5 + o[j + 1]) / 20); p.array[j + 2] = o[j + 2] - 4.9 * z.kup * q * q; } p.needsUpdate = true;
  [p, o] = biegt.sperrfeder; const w = Math.asin(l.sperre[2]); for (let j = 0; j < o.length; j += 3) { const q = klemm((26 - o[j]) / 11); p.array[j + 2] = o[j + 2] - 17 * Math.sin(Math.abs(w)) * q; } p.needsUpdate = true; stab1(l._seil[0], [100, 12, 54.5]); stab2(l._seil[1], [100, -19.5, 35.7]);
}
function anzeigen() {
  const g = String(S.gang), m = S.modus, name = NAME[S.gang]; if ($('gang').textContent !== name) $('gang').textContent = name; const wort = { H: 'H-Schaltung', S: 'Sequenziell', M: 'Automatik' }[m]; if ($('modus').textContent !== wort) $('modus').textContent = wort;
  mkn.forEach(b => druck(b, b.dataset.m === m)); gkn.forEach(b => druck(b, b.dataset.g === g)); const imH = m === 'H'; if ($('kulisse').hidden === imH) { const f = document.activeElement, w = $('schalten').contains(f) && !$('modi').contains(f); $('kulisse').hidden = !imH; $('leiste').hidden = imH; if (w) mkn.find(b => b.dataset.m === m).focus({ preventScroll: true }); }
  if (imH) for (const b of gkn) if (kul.contains(b)) { const p = POS[b.dataset.g]; b.classList.toggle('unter', Math.hypot(PX(S.hy / 0.7) - PX(p[0]), PY(S.hx / 6) - PY(Math.sign(p[1]))) < 24); } if (imH) $('griffpunkt').style.transform = `translate(${PX(S.hy / 0.7) * kul.clientWidth / 300}px,${PY(S.hx / 6) * kul.clientHeight / 200}px)`; else { $('zahlen').style.setProperty('--n', S.gang - 2); const z = zielgang(); $('hoch').disabled = z >= 7; $('runter').disabled = z <= 2; } $('knopf3d').setAttribute('aria-label', imH ? 'Knopf am Hebel drücken: auf sequenziell wechseln' : 'Knopf am Hebel drücken: zurück zur H-Schaltung');
}
let vorher = performance.now();
function lauf(n) {
  requestAnimationFrame(lauf); const dt = Math.min(0.05, Math.max(0.001, (n - vorher) / 1000)); vorher = n; if (!sichtbar) return;
  const tNeu = klemm((58 - reise.getBoundingClientRect().top) / H, 0, 5.5); if (tNeu !== t) { t = tNeu; neu = true; } if (!halt && laufe(dt * (lupe ? 0.22 : 0.9))) neu = true; if (!zug && !plan_.length && !schlange.length) ziel = null; anzeigen();
  let i = TAKT.findIndex(k => k[0] > t); if (i < 0) i = TAKT.length - 1; const a = TAKT[i - 1], b = TAKT[i], k = weich((t - a[0]) / (b[0] - a[0])), selbst = misch(a[5], b[5], k), zer = misch(a[3], b[3], k), rahmen = misch(a[4], b[4], k);
  // eigener Blick, folgt weich dem gewählten Winkel und der Hand
  const [dq, dh, dz] = dreh.nimm(); if (dq || dh || dz !== 1) { nutzer.q += dq; nutzer.h = klemm(nutzer.h + dh, 0.05 - BLICK[blick].h, 3 - BLICK[blick].h); nutzer.z = klemm(nutzer.z * dz, 0.7, 3); } const tr = ruhig.matches ? 1 : 1 - Math.exp(-dt * 9), Z = BLICK[blick], mehr = blick !== 'Knopf' && (S.modus === 'M' || ziel && ziel[0] === 'M') ? 300 - Z.b : 0; eigen = zwischen(eigen, pose(Z.q + nutzer.q, Z.h + nutzer.h, [Z.z[0] - mehr * 0.39, Z.z[1] - mehr * 0.31, Z.z[2]], (Z.b + mehr) / nutzer.z, Z.hoehe / nutzer.z), tr);
  const P = zwischen(a[1] === 'eigen' ? eigen : a[1], b[1] === 'eigen' ? eigen : b[1], k), f = Object.fromEntries(['l', 'r', 'o', 'u'].map(s => [s, misch(frei[a[2]][s], frei[b[2]][s], k)])), schwenk = (1 - selbst) * (t - 2.7) * 0.07;
  const ppu = Math.max(0.05, Math.min((f.r - f.l) / P.b, (f.u - f.o) / P.hoehe)), d = H / (2 * TAN * ppu), q = P.q + schwenk; cam.position.set(P.z[0] + d * Math.sin(P.h) * Math.cos(q), P.z[1] + d * Math.sin(P.h) * Math.sin(q), P.z[2] + d * Math.cos(P.h)); cam.near = Math.max(5, d - 700); cam.far = d + 1500; cam.lookAt(...P.z); cam.setViewOffset(B, H, B / 2 - (f.l + f.r) / 2, H / 2 - (f.o + f.u) / 2, B, H); cam.updateMatrixWorld();
  const kam = [...cam.position.toArray(), f.l, f.r, f.o, f.u].map(x => x.toFixed(2)).join(); if (kam !== kamAlt) { kamAlt = kam; neu = true; }
  // Zustand: vorn und hinten schaltet die Hand, dazwischen das Scrollen
  let z = S; if (selbst < 1) { const g = t < 3.2 ? bild(f1, (t - 2.15) / 0.75) : bild(f2, (t - 3.45) / 1.2); if (selbst > 0) { z = {}; for (const s in S) z[s] = typeof S[s] === 'number' && s !== 'gang' ? misch(g[s], S[s], selbst) : (selbst > 0.5 ? S : g)[s]; } else z = g; }
  if (t > 1.7 && t < 3.3) { const w = z.bolt > 4 ? 'Oben: sequenziell' : 'Unten: H-Schaltung'; if ($('bolzenwort').textContent !== w) $('bolzenwort').textContent = w; } if (t > 3.1 && t < 5) { const j = Math.round(klemm((t - 3.45) / 1.2) * (f2.length - 1)), w = wegpunkt(f2[j]); WEG.style.strokeDashoffset = weglang - laenge[j]; $('punkt').setAttribute('transform', `translate(${w[0]} ${w[1]})`); const s = NAME[f2[j].gang]; if ($('spurgang').textContent !== s) $('spurgang').textContent = s; }
  if (neu) stelle(z, zer, dt); else for (const s in N) N[s].userData.weg = 0;
  // Farbe und Durchsichtigkeit gleiten auf ihr Ziel zu
  const hin = nur && selbst > 0.5 ? arbeitet() : null, motor = z.modus === 'M' || schlange.some(s => s[0] === 'M') || ziel && ziel[0] === 'M' || S.kup > 0.01, v1 = 1 - Math.exp(-dt * 11);
  for (const s in N) {
    const m = N[s], u = m.userData; let da = 1; if (RAHMEN.includes(s)) da = Math.min(rahmen, innen ? misch(1, 0, selbst) : 1); if (GLAS.includes(s)) da = Math.min(misch(0.13, 1, rahmen), innen ? misch(1, 0.16, selbst) : 1); if (MOTOR.includes(s)) da = motor && selbst > 0.5 ? 1 : 0; if (WEGBLENDEN.has(s)) da = Math.min(da, 1 - klemm(zer * 6)); if (s === 'schrauben') da = Math.min(da, rahmen, innen ? 1 - selbst : 1); if (t > 1.7 && t < 5.1 && (s === 'knopf' || s === 'kern' || s === 'abzug' || s === 'abzugachse' || s === 'sperre' || s === 'sperrachse' || s === 'sperrfeder')) da = Math.min(da, rahmen); if (t > 1.8 && t < 5.2 && (s === 'wippe' || s.startsWith('klinke') || s.startsWith('feder_') || s.startsWith('haken') || s === 'rastarm')) da = Math.min(da, misch(0.16, 1, klemm(Math.max(2.1 - t, t - 4.8) * 3))); if (t > 1.8 && t < 3.3 && (s === 'seilplatte' || s === 'folger')) da = Math.min(da, 0.34); if (hin && !hin.has(s)) da = Math.min(da, 0.07);
    const rot = selbst > 0.5 ? (u.weg > 1.2 && !HANDTEILE.has(s) && !s.startsWith('seil0') ? 1 : 0) : HELL[s] && Math.abs(t - (HELL[s] === 2 ? 2.45 : 4.1)) < (HELL[s] === 2 ? 0.75 : 0.95) ? 1 : 0;
    const naechst = (x, y, w) => Math.abs(y - x) < 0.01 ? y : x + (y - x) * w, r2 = naechst(u.rot, rot, rot > u.rot ? v1 * 1.3 : v1 * 0.55), d2 = naechst(u.da, da, ruhig.matches ? 1 : v1); if (r2 !== u.rot) { u.rot = r2; m.material.color.copy(u.grund).lerp(ROT, r2); m.material.envMapIntensity = misch(FARBE[s] ? 0.8 : 1.1, 0.35, r2); m.material.metalness = FARBE[s] || r2 > 0.5 ? 0 : 0.85; neu = true; } if (d2 !== u.da || m.material.opacity !== d2) { u.da = d2; const tr2 = d2 < 1; if (m.material.transparent !== tr2) { m.material.transparent = tr2; m.material.depthWrite = !tr2; m.material.needsUpdate = true; m.renderOrder = tr2 ? 1 : 0; } m.material.opacity = d2; m.visible = d2 > 0.015; m.castShadow = d2 > 0.6; neu = true; }
  }
  boden.visible = zer < 0.02 && P.h < 1.5 && rahmen > 0.5;
  // Texte, Bedienung und Hintergrund
  szenen.forEach((s, j) => { const [x, y] = DA[j], o = klemm(Math.min((t - x) / 0.16, (y - t) / 0.16)); if (s.dataset.o !== String(o)) { s.dataset.o = o; s.style.opacity = o; } }); const bed = klemm(Math.max(1 - (t - 0.1) / 0.2, (t - 5.15) / 0.2)), an = bed > 0.5; if (buehne.dataset.bed !== String(bed)) { buehne.dataset.bed = bed; for (const e of [$('schalten'), $('anzeige')]) e.style.opacity = bed; $('schalten').inert = !an; $('knopf3d').hidden = !an; document.querySelector('.bank .worte').inert = t < 5.15; }
  V.set(0, 0, 200).applyMatrix4(N.knopf.matrix).project(cam); const kx = (V.x + 1) / 2 * B, ky = (1 - V.y) / 2 * H; if (an) $('knopf3d').style.transform = `translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px)`; const nacht = z.modus !== 'H'; if (nacht !== nachtAlt) { nachtAlt = nacht; buehne.style.setProperty('--kx', klemm(kx, 0, B) + 'px'); buehne.style.setProperty('--ky', klemm(ky, 0, H) + 'px'); buehne.classList.toggle('nacht', nacht); }
  if (neu) { neu = false; R.render(sc, cam); }
}
new ResizeObserver(miss).observe(buehne); document.fonts.ready.then(miss); new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; neu = true; }).observe(reise); miss(); stelle(S, 0, 1); for (const k in N) if (MOTOR.includes(k)) N[k].userData.da = 0.02; sag('Leerlauf'); requestAnimationFrame(lauf);
if (!ruhig.matches) setTimeout(() => { if (!buehne.classList.contains('benutzt') && t < 0.1 && !zug) schlange = ['H3', 'HN']; }, 900); // kleiner Gruß: Der Hebel zeigt einmal, dass er sich bewegt
self.werkstatt = { R, sc, cam, N, stand: () => ({ S, t, ziel, plan_: plan_.length, zug: !!zug }), geh }; // für die Bilder und Tests in werkstatt/
}
