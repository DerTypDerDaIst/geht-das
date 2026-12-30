// Prüfprogramm: Stempelprüfstand, Höhe über Tempo, Dauerfestigkeit
function stempel(art, e, kmh = 200) { // alle vier Räder werden gemeinsam mit 80 mm/s Spitzentempo auf und ab bewegt, wie auf einem Stempelprüfstand
  const v = kmh / 3.6, ab = 0.5 * FZ.rho * FZ.cA * v * v, o = [], W = 1e5;
  for (let i = 0; i < 26; i++) { const f = 1.5 * 24 ** (i / 25), A = 0.08 / (2 * Math.PI * f), z = Math.max(0.5, 3 / f), dauer = Math.ceil(z * f) / f + 2 / f;
    const l = lauf(art, e, dauer, t => ({ v, x: t * W, ax: 0, ay: 0, ab }), x => A * Math.sin(2 * Math.PI * f * x / W) * Math.min(1, Math.max(0, x / W * f)), 2.5e-4, 4), b = l.bild.filter(s => s.t > dauer - 2 / f), eff = g => { const m = b.reduce((a, s) => a + g(s), 0) / b.length; return Math.sqrt(b.reduce((a, s) => a + (g(s) - m) ** 2, 0) / b.length); };
    o.push({ f, last: eff(s => s.last[0]), aufbau: eff(s => s.z) / (A / Math.SQRT2) }); }
  return o;
}
function hoeheBei(art, e, kmh) { // ruhige Fahrt geradeaus, ohne Fahrbahn: Einfederung von Fahrwerk und Reifen vorn
  const v = kmh / 3.6, F = 0.25 * FZ.rho * FZ.cA * FZ.aeroVorn * v * v, fe = feder(art, e);
  return e.hoehe - 1000 * (fe.ein(1450 + F) - fe.ruhe) - 1000 * F / FZ.kReifen;
}
// Dauerfestigkeit: Lastspiele einer Runde zählen (Umkehrpunkte, Rainflow), Schaden nach Miner mit angenommener Wöhlerlinie
function spiele(reihe, tot) {
  const u = [reihe[0]]; for (let i = 1; i < reihe.length - 1; i++) if ((reihe[i] - u[u.length - 1]) * (reihe[i + 1] - reihe[i]) < 0) u.push(reihe[i]);
  const st = [], o = []; for (const x of u) { st.push(x); while (st.length >= 3) { const n = st.length, a = Math.abs(st[n - 1] - st[n - 2]), b = Math.abs(st[n - 2] - st[n - 3]); if (a < b) break; if (b > tot) o.push([b, (st[n - 2] + st[n - 3]) / 2]); st.splice(n - 3, 2); } }
  for (let i = 1; i < st.length; i++) o.push([Math.abs(st[i] - st[i - 1]) / 2, (st[i] + st[i - 1]) / 2]); return o;
}
const DAUER = { titan: { zug: 1240e6, bei: 450e6 }, stahl: { zug: 1900e6, bei: 600e6 } }; // Zugfestigkeit und ertragbarer Ausschlag bei 1 Mio. Lastspielen, Richtwerte
function schaden(e, kraefte) { // Spannung ist proportional zur Federkraft, bei Auslegungslast gleich der zulässigen
  const g = gewicht('eigen', e), D = DAUER[e.stoff], s = kraefte.map(F => F / g.F * g.span); let d = 0, groesst = 0;
  for (const [r, m] of spiele(s, 5e6)) { const a = r / 2 / Math.max(0.1, 1 - Math.max(0, m) / D.zug); d += (a / D.bei) ** 8 / 1e6; groesst = Math.max(groesst, r / 2); }
  return { runde: d, runden: 1 / d, groesst, spitze: Math.max(...s) };
}
// Wo und wann unterscheiden sich die Fahrwerke? Jedes Streckenstück bekommt eine Fahrsituation, für alle Autos dieselbe
const KNAME = ['Turn 1', 'Turn 3', 'Turn 4', 'Turn 6', 'Turn 7', 'Turn 9', 'Turn 10'];
function orte(basis) { // Listen von Streckenstücken je Zeile, eingeteilt nach der Fahrt des Vergleichsautos
  const { N, ds, k } = LINIE, v = basis.v, ax = j => (v[(j + 1) % N] ** 2 - v[j] ** 2) / (2 * ds), s = f => [...Array(N).keys()].filter(f), nah = (j, m, a, b) => j * ds > m - a && j * ds < m + b;
  return [['Full throttle', s(j => ax(j) > 1 && Math.abs(k[j]) * v[j] ** 2 < 12)], ['Braking', s(j => ax(j) < -8)], ['Cornering', s(j => Math.abs(k[j]) * v[j] ** 2 >= 12)], ['Bumps', s(j => BUCKEL.some(b => nah(j, b, 0, BL + FZ.l + 25)))], ['Kerbs', s(j => SCHEITEL.some(q => nah(j, q.s, KERB / 2, KERB / 2 + 15)))],
    ...SCHEITEL.map((q, i) => [KNAME[i], s(j => nah(j, q.s, 120, 90))])];
}
function ortswerte(l, liste) { // je Zeile: Zeit, Haftung, schnelle Radlastschwankung vorn, Schwankung des Bodenabstands
  const { N, ds } = LINIE, b = l.bild, R = 20, n = b.length, teile = Array.from({ length: N }, () => []); let su = [0, 0]; const vor = [0, 1].map(w => { const p = [0]; for (const s of b) p.push(p[p.length - 1] + s.last[w]); return p; });
  b.forEach((s, i) => { const a = Math.max(0, i - R), c = Math.min(n, i + R + 1), d = [0, 1].map(w => s.last[w] - (vor[w][c] - vor[w][a]) / (c - a)); teile[Math.min(N - 1, Math.floor(s.x / ds))].push([(d[0] ** 2 + d[1] ** 2) / 2, s.spalt]); });
  return liste.map(([, js]) => { const t = js.reduce((a, j) => a + 2 * ds / (l.v[j] + l.v[(j + 1) % N]), 0), p = js.flatMap(j => teile[j]), m = p.reduce((a, q) => a + q[1], 0) / p.length;
    return { zeit: t, abstand: m, haftung: js.reduce((a, j) => a + l.h[j], 0) / js.length, last: Math.sqrt(p.reduce((a, q) => a + q[0], 0) / p.length), hoehe: Math.sqrt(p.reduce((a, q) => a + (q[1] - m) ** 2, 0) / p.length) }; });
}
// Virtuelle Sensoren: was die Messtechnik im Auto an einer Stelle der Runde anzeigen würde. Mittelwert je Abschnitt, bei Erschütterung die Schwankung
const SENSOREN = [
  ['Laser, front ride height', 'mm', 1, s => s.spalt], ['Laser, rear ride height', 'mm', 1, s => s.hinten],
  ['Front spring travel from rest', 'mm', 1, (s, r) => ((s.hub[0] + s.hub[1]) - (r.hub[0] + r.hub[1])) * 500], ['Load in the front rods', 'kN', 1, s => (Math.abs(s.stange[0]) + Math.abs(s.stange[1])) / 2000],
  ['Force in the heave spring', 'kN', 1, s => s.qk / 1000], ['Front wheel load, average', 'N', 0, s => (s.last[0] + s.last[1]) / 2],
  ['Pitch angle', '°', 2, (s, r) => (s.nick - r.nick) * 180 / Math.PI], ['Roll angle', '°', 2, (s, r) => Math.abs(s.wank - r.wank) * 180 / Math.PI],
  ['Lateral acceleration', 'g', 1, s => Math.abs(s.ay) / G], ['Chassis vibration', 'g', 2, s => s.az / G, true]];
function sensorwerte(art, e, l, js) { // js: Liste der Streckenstücke
  const m = new Uint8Array(LINIE.N); for (const j of js) m[j] = 1; const b = l.bild.filter(s => m[Math.min(LINIE.N - 1, Math.floor(s.x / LINIE.ds))]), fe = feder(art, e);
  return SENSOREN.map(([, , , f, schwankt]) => { const w = b.map(s => f(s, l.ruhe, fe)), mi = w.reduce((a, x) => a + x, 0) / w.length; return schwankt ? Math.sqrt(w.reduce((a, x) => a + (x - mi) ** 2, 0) / w.length) : mi; });
}

// Reibung in den Hülsen: Wärme, Erwärmung und Abrieb in einer Runde
function huelsen(e, l) { // Der Draht liegt auf etwa 2 mm Breite an. Abriebrate einer Gleitschicht 1e-6 mm³ je N und m (Richtwert), Wärme bleibt im Draht und in den Hülsen
  const f = feder('eigen', e), g = gewicht('eigen', e), v = Math.min(1, verlust(e)); let weg = 0, arbeit = 0, p = f.lang(l.bild[0].qs);
  for (const s of l.bild) { const x = f.lang(s.qs), d = Math.abs(x - p); weg += d; arbeit += d * Math.max(0, s.qk) * v; p = x; }
  const druck = g.druck * l.bild.reduce((a, s) => a + Math.max(0, s.qk), 0) / l.bild.length / g.F; return { weg, arbeit, leistung: arbeit / l.dauer, warm: arbeit / (g.mDraht * 520 + (g.mAussen + g.mInnen) * 900), druck, abrieb: 1e-15 * druck * weg };
}

// Kriterien: gleiche Höhe über die ganze Runde, auf Geraden, Bodenwellen und Curbs, dazu niedrig in Kurven. Schwankung = Bereich mit 96 % aller Werte
function kriterien(e, l, liste) { // liste aus orte(); liefert je Zeile [Name, Messgröße, Wert in mm]
  const { N, ds } = LINIE, xa = FZ.l * (1 - FZ.vorn), chassi = s => e.hoehe + 1000 * (s.z + xa * s.nick), weit = a => { a.sort((x, y) => x - y); return a[Math.floor(a.length * 0.98)] - a[Math.floor(a.length * 0.02)]; };
  const teil = js => { const m = new Uint8Array(N); for (const j of js) m[j] = 1; return l.bild.filter(s => m[Math.min(N - 1, Math.floor(s.x / ds))]); }, T = Object.fromEntries(liste.map(([n, js]) => [n, teil(js)])), sp = s => s.spalt, mi = a => a.reduce((x, s) => x + s.spalt, 0) / a.length;
  return [['Whole lap', 'Chassis height varies', weit(l.bild.map(chassi))], ['Straights', 'Gap varies', weit(T['Full throttle'].map(sp))], ['Braking', 'Gap varies', weit(T.Braking.map(sp))], ['Bumps', 'Gap varies', weit(T.Bumps.map(sp))], ['Kerbs', 'Chassis height varies', weit(T.Kerbs.map(chassi))],
    ['All corners', 'Average gap', mi(T.Cornering)], ...liste.slice(5).map(([n]) => [n, 'Average gap', mi(T[n])])];
}
