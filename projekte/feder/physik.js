// Rechenkern: Geometrie der Vorderachse und Gesamtfahrzeug mit 7 Freiheitsgraden.
// Einheiten: Meter, Newton, Sekunden, Kilogramm. x nach hinten, y nach rechts, z nach oben.
const FZ = {
  m: 768,          // Mindestmasse 2026 (belegt)
  l: 3.4,          // Radstand 2026, Höchstwert (belegt)
  // ab hier Annahmen
  vorn: 0.45, spur: 1.62, mu: [25, 28], h: 0.28, Ix: 90, Iy: 650,
  kReifen: 250e3,  // aus der Reifenstauchung im Oxford-Modell abgeleitet, rund 4 mm je 1000 N
  cReifen: 300, cA: 3.5, cW: 1.1, rho: 1.2, aeroVorn: 0.45, grip: 1.97, // Haftung so gewählt, dass die Runde zur Pole 2026 passt
 
  tank: 0,          // zusätzliches Benzin in kg, nur im Renntrimm
  anti: 0.2,        // Anteil der Bremsverlagerung, den schräg gestellte Querlenker vorn abstützen (Annahme, für alle gleich)
  kHinten: 200e3, cHinten: 6500, bodenHinten: 0.05, kPlatte: 2e6
};
const G = 9.81;
// Querschnitt der Vorderachse, rechte Seite: [y, z]
const GEO = {
  gemeinsam: { LI: [0.15, 0.255], LO: [0.665, 0.215], UI: [0.16, 0.50], UO: [0.645, 0.495], rad: [0.81, 0.355] },
  push: { name: 'Pushrod', typ: 'push', stange: [0.63, 0.235], an: 'L', P: [0.12, 0.485], pin: [0.1606, 0.5417], heb: [0.12, 0.545] },
  pull: { name: 'Pullrod', typ: 'pull', stange: [0.61, 0.478], an: 'U', P: [0.124, 0.265], pin: [0.1602, 0.2051], heb: [0.124, 0.325] }
};
const abst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function kreise(a, ra, b, rb, nahe) { // Schnittpunkt zweier Kreise, der näher an "nahe" liegt
  const d = abst(a, b), q = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - q * q));
  const ex = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], m = [a[0] + ex[0] * q, a[1] + ex[1] * q];
  const p = [m[0] - ex[1] * h, m[1] + ex[0] * h], r = [m[0] + ex[1] * h, m[1] - ex[0] * h];
  return abst(p, nahe) < abst(r, nahe) ? p : r;
}
const dreh = (p, z, w) => { const c = Math.cos(w), s = Math.sin(w), y = p[0] - z[0], h = p[1] - z[1]; return [z[0] + c * y - s * h, z[1] + s * y + c * h]; };
function stellung(art, wu) { // wu: Drehung des unteren Querlenkers
  const a = GEO[art], g = a.arme || GEO.gemeinsam, LO = dreh(g.LO, g.LI, wu);
  const UO = kreise(g.UI, abst(g.UI, g.UO), LO, abst(g.LO, g.UO), g.UO);
  const wo = Math.atan2(UO[1] - g.UI[1], UO[0] - g.UI[0]) - Math.atan2(g.UO[1] - g.UI[1], g.UO[0] - g.UI[0]);
  const st = Math.atan2(UO[1] - LO[1], UO[0] - LO[0]) - Math.atan2(g.UO[1] - g.LO[1], g.UO[0] - g.LO[0]);
  const r0 = dreh(g.rad, g.LO, st), rad = [r0[0] + LO[0] - g.LO[0], r0[1] + LO[1] - g.LO[1]];
  const aussen = a.an === 'L' ? dreh(a.stange, g.LI, wu) : dreh(a.stange, g.UI, wo);
  const pin = kreise(a.P, abst(a.P, a.pin), aussen, abst(a.pin, a.stange), a.pin);
  const wh = Math.atan2(pin[1] - a.P[1], pin[0] - a.P[0]) - Math.atan2(a.pin[1] - a.P[1], a.pin[0] - a.P[0]);
  return { LO, UO, rad, sturz: st, aussen, pin, hebel: Math.atan2(Math.sin(wh), Math.cos(wh)), wo, d: rad[1] - g.rad[1], auf: (q => q[0] + LO[0] - g.LO[0])(dreh([g.rad[0], 0], g.LO, st)) };
}
const TAB = {}, tabelle = art => { TAB[art] = []; for (let i = -100; i <= 100; i++) TAB[art].push(stellung(art, i * 0.0016)); };
// Unser Fahrwerk: alles wie beim gewählten Serienaufbau, nur die Querfeder ist gegen die Aufdreh-Feder getauscht
// b.heb = [Länge in m, Neigung nach innen in rad]: Die Hebelspitzen bleiben an ihrem Platz, die Drehachsen rücken dafür nach außen. b.arme: eigene Querlenkerpunkte
function eigenBau(b) {
  const g = GEO[b.typ], o = { ...g, name: 'Our suspension', wind: b.wind };
  if (b.arme) { const n = GEO.gemeinsam; o.arme = { ...n, ...b.arme }; o.stange = [g.stange[0], g.stange[1] + (g.an === 'L' ? o.arme.LO[1] - n.LO[1] : o.arme.UO[1] - n.UO[1])]; }
  if (b.heb) { const dy = g.heb[0] + b.heb[0] * Math.sin(b.heb[1]) - g.P[0]; o.P = [g.P[0] + dy, g.P[1]]; o.pin = [g.pin[0] + dy, g.pin[1]]; o.heb = [g.heb[0], g.P[1] + b.heb[0] * Math.cos(b.heb[1])]; }
  if (b.ue && b.ue !== 1) o.pin = [0, 1].map(i => o.P[i] + b.ue * (o.pin[i] - o.P[i])); // Übersetzung: kürzerer Arm zur Stange (unter 1) dreht den Umlenkhebel bei gleichem Radhub weiter
  GEO.eigen = o; tabelle('eigen');
}
tabelle('push'); tabelle('pull');
// Unsere Federn. Alles andere bleibt wie beim normalen Auto. ausgleich in %, draht und hoehe in mm, prog: Kennlinie (über 0 progressiv, unter 0 degressiv)
const STUFEN = {
  f2: { name: 'Our spring', art: 'feder', typ: 'pull', stoff: 'stahl', wind: 0.5, ausgleich: 0, reib: 0.05, draht: 10.5, drahte: 3, hoehe: 27.5, heb: 0, neig: 0, ue: 1, stab: 105, daempf: 120, prog: 0, anti: 0.2, hubd: 0, arme: null } };
// art: feder = nur die Feder getauscht, hebel = dazu einzelne Bauteile, komplett = dazu Querlenker. heb: Länge der Umlenkhebel in m
const bauform = e => { const S = STUFEN[e.stufe]; return { typ: e.typ, wind: e.wind, heb: S.art === 'feder' || !S.heb ? 0 : [S.heb, e.neig * Math.PI / 180], arme: S.arme || 0, ue: e.ue || 1 }; };
function bei(art, d) { // Stellung bei Einfederung d (m)
  const t = TAB[art]; let lo = 0, hi = t.length - 1; if (d <= t[0].d) return t[0]; if (d >= t[hi].d) return t[hi];
  while (hi - lo > 1) { const m = lo + hi >> 1; t[m].d < d ? lo = m : hi = m; }
  return stellung(art, (lo - 100 + (d - t[lo].d) / (t[hi].d - t[lo].d)) * 0.0016);
}
// Wie viel Stangenweg und Hebelwinkel je Meter Radhub? Prinzip der virtuellen Arbeit
function uebersetzung(art, d = 0) {
  const e = 0.001, a = bei(art, d - e), b = bei(art, d + e), p = bei(art, d).pin;
  return { stange: (abst(b.aussen, p) - abst(a.aussen, p)) / (b.d - a.d), hebel: (b.hebel - a.hebel) / (b.d - a.d) };
}
// Wie weit wandert die Aufstandsfläche nach außen je Meter Radhub? Daraus folgt, wie die Querlenker das Auto in Kurven anheben oder herunterziehen
const neigung = art => (bei(art, 0.001).auf - bei(art, -0.001).auf) / (bei(art, 0.001).d - bei(art, -0.001).d);
// Arm der Querfeder: Länge des Hebels und Neigung nach innen (0 = steht senkrecht). arm = Federweg je Meter Radhub, beide Räder zusammen
const hebelarm = art => { const a = GEO[art], y = a.heb[0] - a.P[0], z = a.heb[1] - a.P[1]; return { r: Math.hypot(y, z), phi: Math.atan2(y, z), arm: 2 * z * Math.abs(uebersetzung(art).hebel) }; };
// Luftwiderstand der Lenker und Stangen vorn (beide Seiten, cW mal Fläche in m²): Länge im Luftstrom mal Dicke mal Beiwert eines schlanken Profils
function stangenluft(art) {
  const g = GEO[art], u = g.arme || GEO.gemeinsam, frei = (a, b, d) => { const l = abst(a, b), y0 = Math.min(a[0], b[0]), y1 = Math.max(a[0], b[0]); return l * (y1 - Math.max(0.17, y0)) / (y1 - y0) * d; };
  return 2 * 0.15 * (2 * frei(u.UI, u.UO, 0.017) + 2 * frei(u.LI, u.LO, 0.017) + frei([0.165, 0.33], [0.65, 0.318], 0.015) + frei(g.stange, g.pin, 0.021));
}
// Bremskraft F eines Vorderrads greift unten am Reifen an, die Bremse sitzt im Rad: Hebelgesetz um die beiden Kugelgelenke
const lenkerkraft = (art, F) => { const u = GEO[art].arme || GEO.gemeinsam, h = u.UO[1] - u.LO[1]; return { unten: F * u.UO[1] / h, oben: F * u.LO[1] / h }; };
function schwerpunkt(art, hoehe = 40, masse = 9) { // Höhe: gleiche Restmasse, nur die Innenteile wandern
  const a = GEO[art], innen = (2 * a.P[1] + a.heb[1]) / 3;
  return { innen, h: FZ.h + (hoehe - 40) / 1000 * FZ.vorn + (masse * (innen - 0.05) - 9 * 0.325) / FZ.m }; // gespartes Gewicht kommt als Ballast in den Boden (5 cm hoch)
}
const hut = (x, l) => x > 0 && x < l ? (1 - Math.cos(2 * Math.PI * x / l)) / 2 : 0;
const SZENEN = {
  welle: { name: 'Bump', text: 'A 15 mm high bump across the full width', v: 250, dauer: 0.9, bahn: x => 0.015 * hut(x, 5) },
  rand: { name: 'Kerb', text: 'Only the left wheels run over three 25 mm high ribs', v: 160, dauer: 0.9, bahn: (x, s) => s < 0 ? 0.025 * (hut(x, 1.3) + hut(x - 1.5, 1.3) + hut(x - 3, 1.3)) : 0 },
  kurve: { name: 'Corner', text: 'Fast right-hander at the grip limit, the left wheel carries the load', v: 220, dauer: 1.6, bahn: () => 0, quer: 1 },
  bremse: { name: 'Braking', text: 'Full braking, the load moves to the front', v: 300, dauer: 2.2, bahn: () => 0, laengs: 1 }
};
// Ein Lauf. e: { hart: N/mm je Rad, daempf: Prozent, hoehe: mm, quer: Anteil der Querfeder in Prozent }
// fahrt(t) liefert v (m/s), x (m), ax, ay (m/s²) und ab (Abtrieb in N); bahn(x, seite, y) die Fahrbahnhöhe
// laufG gibt zwischendurch ab (yield), damit die Seite während der langen Rechnung bedienbar bleibt. lauf rechnet in einem Zug
const inEinem = g => { let r; do r = g.next(); while (!r.done); return r.value; };
const lauf = (...a) => inEinem(laufG(...a));
function* laufG(art, e, dauer, fahrt, bahn, dt, takt) {
  const a = FZ.l * (1 - FZ.vorn), b = FZ.l * FZ.vorn, t2 = FZ.spur / 2, teile = gewicht(art, e), h = schwerpunkt(art, e.hoehe, teile.innen).h;
  const mu = [FZ.mu[0], FZ.mu[0], FZ.mu[1], FZ.mu[1]], mg = FZ.m + FZ.tank, ms = mg - 2 * (FZ.mu[0] + FZ.mu[1]);
  const X = [-a, -a, b, b], Y = [-t2, t2, -t2, t2], k = e.hart * 1000, qa = (e.quer ?? 50) / 100, aus = 1 - wirksam(e), kt = k * (1 - qa) / (e.rad === 'dreh' ? aus : 1), kq = (k / aus - kt) / 2, fe = feder(art, e), s0 = 2 * (fe.tot - fe.ruhe), s1 = Math.max(0, s0); // Drehstab je Rad, Querfeder für beide Räder zusammen; der Ausgleich der Aufdreh-Feder wirkt gegen das Einsinken
  // prog: Kennlinie der Querfeder. 0 = gerade, über 0 progressiv (wird mit dem Weg härter), unter 0 degressiv. Bei halbem Arbeitsweg X1 ist die Rate immer gleich
  const c = 6500 * e.daempf / 100, U = uebersetzung(art), ne = neigung(art), HA = hebelarm(art), th = Math.abs(U.hebel), PH = 2 * GEO[art].P[0], L0 = PH + 2 * HA.r * Math.sin(HA.phi), vs = e.rad === 'dreh' ? 0 : 1450 - kt * fe.ruhe, pg = e.prog ?? 0, X0 = 2 * fe.ruhe, X1 = X0 + 2 * 6000 / (kt + 2 * kq), krumm = X => X > 0 ? X < X1 ? X * X / X1 - X : X - X1 : 0, vor = Math.round(0.6 / dt), N = vor + Math.round(dauer / dt);
  // Zustand als Abweichung von der Lage im Stand: Heben, Nicken, Wanken, vier Räder
  const q = new Float64Array(7), w = new Float64Array(7), F = new Float64Array(7), fs = new Float64Array(4), fr = new Float64Array(4), dd = new Float64Array(4), dv = new Float64Array(4);
  const m = [ms, FZ.Iy, FZ.Ix, ...mu], last0 = [0, 1, 2, 3].map(i => FZ.m * G / 2 * (i < 2 ? FZ.vorn : 1 - FZ.vorn));
  const bild = [], start = { ...fahrt(0) }; let ruhe = null;
  for (let n = 0; n < N; n++) {
    if (n % 5000 === 4999) yield n / N;
    const t = (n - vor) * dt, faehrt = t > 0, f0 = faehrt ? fahrt(t) : start, x = f0.x, ay = faehrt ? f0.ay : 0, ax = faehrt ? f0.ax : 0;
    F.fill(0);
    for (let i = 0; i < 4; i++) { dd[i] = q[3 + i] - (q[0] - X[i] * q[1] + Y[i] * q[2]); dv[i] = w[3 + i] - (w[0] - X[i] * w[1] + Y[i] * w[2]); }
    // Querfeder zwischen den Hebelspitzen: Beim Wanken drehen beide Hebel in dieselbe Richtung. Sind sie nach innen geneigt, wird der Abstand größer und die Feder entlastet
    const w0 = HA.phi - th * dd[0], w1 = HA.phi - th * dd[1], ly = PH + HA.r * (Math.sin(w0) + Math.sin(w1)), lz = HA.r * (Math.cos(w1) - Math.cos(w0)), LF = Math.hypot(ly, lz), skal = 2 / HA.arm, sf = (L0 - LF) * skal;
    const hq = vs + (kq - fe.mehr) * sf + fe.mehr * (Math.max(sf, s0) - s1) + (pg ? pg * kq * (krumm(sf + X0) - krumm(X0)) : 0), arm0 = (ly * Math.cos(w0) + lz * Math.sin(w0)) / LF * HA.r * th * skal, arm1 = (ly * Math.cos(w1) - lz * Math.sin(w1)) / LF * HA.r * th * skal;
    const sum = Math.max(1, fr[0] + fr[1]), quer = mg * FZ.vorn * ay / sum, hd = (e.hubd ?? 0) * (dv[0] + dv[1]) / 2, stuetz = (e.anti ?? FZ.anti) * mg * Math.max(0, ax) * h / FZ.l / 2; // Seitenkraft der Vorderräder, nach Radlast verteilt
    for (let i = 0; i < 4; i++) {
      const vorn = i < 2, f = vorn ? kt * dd[i] + hq * (i ? arm1 : arm0) - vs - (i ? 1 : -1) * ne * quer * fr[i] + stuetz + hd + c * dv[i] : FZ.kHinten * dd[i] + FZ.cHinten * dv[i];
      const r = faehrt ? bahn(x - (vorn ? 1 : 1 + FZ.l), Y[i]) : 0;
      let tr = last0[i] + FZ.kReifen * (r - q[3 + i]) - FZ.cReifen * w[3 + i]; if (tr < 0) tr = 0;
      fs[i] = f; fr[i] = tr; F[0] += f; F[1] -= X[i] * f; F[2] += Y[i] * f; F[3 + i] += tr - last0[i] - f;
    }
    const av = f0.ab * FZ.aeroVorn, ah = f0.ab - av; F[0] -= f0.ab; F[1] += -a * av + b * ah;
    F[0] -= FZ.tank * G + (faehrt ? f0.fz || 0 : 0); F[1] -= mg * ax * h; F[2] += mg * ay * h; // Nicken nach vorn, Wanken nach links
    const strasse = faehrt ? (bahn(x - 1, -1) + bahn(x - 1, 1)) / 2 : 0, spalt = e.hoehe / 1000 + q[0] + a * q[1] - strasse;
    if (spalt < 0) { const p = -FZ.kPlatte * spalt; F[0] += p; F[1] += a * p; }
    for (let j = 0; j < 7; j++) { w[j] += F[j] / m[j] * dt; q[j] += w[j] * dt; }
    if (n >= vor && (n - vor) % takt === 0) {
      const rad = i => fs[i] + last0[i] - mu[i] * G; // ganze Aufbaulast, die über die Stange läuft
      const s = { t: Math.max(0, t), x, v: f0.v * 3.6, ax, ay, ab: f0.ab, z: q[0], nick: q[1], wank: q[2], hub: [dd[0], dd[1], dd[2], dd[3]], last: [fr[0], fr[1], fr[2], fr[3]], spalt: spalt * 1000, hinten: (FZ.bodenHinten + q[0] - b * q[1] - (faehrt ? (bahn(x - 1 - FZ.l, -1) + bahn(x - 1 - FZ.l, 1)) / 2 : 0)) * 1000, az: (F[0]) / ms, qs: sf / 2, qk: e.rad === 'dreh' ? fe.kraft(sf / 2) : hq * skal, stange: [rad(0) / U.stange, rad(1) / U.stange] };
      if (!ruhe) ruhe = s; bild.push(s);
    }
  }
  const mx = f => bild.reduce((p, s) => Math.max(p, f(s)), -1e9), mn = f => bild.reduce((p, s) => Math.min(p, f(s)), 1e9);
  return { bild, ruhe, U, h, teile, stab: kt / (U.hebel ** 2), schritt: dt * takt, dauer,
    werte: { stange: mx(s => Math.abs(s.stange[0])), hub: mx(s => Math.abs(s.hub[0] - ruhe.hub[0])) * 1000, lastMin: mn(s => s.last[0]), lastMax: mx(s => s.last[0]), spalt: mn(s => s.spalt),
      unruhe: Math.sqrt(bild.reduce((p, s) => p + (s.last[0] - ruhe.last[0]) ** 2, 0) / bild.length) } };
}
// Aufdreh-Feder: Hülsen halten den Durchmesser fest, der Draht wird nicht länger. Also gilt Draht² = (Umfang · Windungen)² + Länge²
const AF = { D: 0.07, H: 0.2 };
// Reibung in den Hülsen: Der gezogene Draht legt sich an die innere Hülse und gleitet beim Längen und Aufdrehen daran entlang. Anteil der Arbeit, der verloren geht
function verlust(e) {
  const B = bau_(e), r = AF.D / 2, sin = Math.sqrt(1 - B.cos ** 2), druck = B.cos ** 2 / r * B.s0 / sin; // Anpresskraft je N Federkraft
  return (e.reib ?? 0) * druck * Math.hypot(1, B.grad * Math.PI / 180 * 1000 * r) / 2;
}
const wirksam = e => e.ausgleich ? e.ausgleich / 100 * Math.max(0, 1 - verlust(e)) : 0; // Ausgleich, der nach der Reibung übrig bleibt
// Spiel zwischen Draht und äußerer Hülse (mm im Durchmesser): Bis der Draht anliegt, wächst der Durchmesser statt der Länge. Dieser Weg fehlt dem Ausgleich
const totweg = (wind, spiel) => (Math.PI * wind) ** 2 * AF.D * spiel / 1000 / AF.H; // m Federlänge
function feder(art, e) { // Kennlinie je Rad beim Heben: bis tot weich (k), danach mit Ausgleich (k / aus). Einfederung ab der entlasteten Feder in m
  const k = e.hart * 1000, w = art === 'eigen' ? wirksam(e) : 0, aus = 1 - w, u = hebelarm(art).arm, tot = w ? totweg(e.wind, e.spiel ?? 0) * aus / (w * u) : 0, mehr = (k / aus - k) / 2;
  const ein = L => L < k * tot ? L / k : tot + (L - k * tot) * aus / k, kt = k * (1 - (e.quer ?? 50) / 100) / (e.rad === 'dreh' ? aus : 1), k0 = k - kt + (e.rad === 'dreh' ? k / aus - k : 0), ruhe = ein(1450);
  return { tot, ruhe, mehr: e.rad === 'dreh' ? 0 : mehr, ein, lang: d => art === 'eigen' ? Math.max(0, d + ruhe) * u * bau_(e).rate / bau_(e).kf : 0, kraft: d => 2 * ((e.rad === 'dreh' ? k0 : k - kt) * (d + ruhe) + (e.rad === 'dreh' ? 0 : 2 * mehr) * Math.max(0, d + ruhe - tot)) / u }; // d: Einfederung ab dem Stand
}
// Reversing cartridge: rockers push the ends together, the sleeves pull the wires inside longer, the wires unwind (one end plate turns freely).
// Energy method: wire stretch, bending and twisting on a fixed radius between the sleeves, plus the stretch of both sleeves
const WERK = { titan: { E: 105e9, G: 42e9 }, stahl: { E: 206e9, G: 79e9 } };
function patrone(e) {
  const m = e.drahte || 1, d = e.draht / 1000, r = AF.D / 2, { E, G: Gs } = WERK[e.stoff], t0 = 2 * Math.PI * e.wind, A = Math.PI / 4 * d * d, I = Math.PI / 64 * d ** 4, s0 = Math.hypot(r * t0, AF.H);
  const form = (H, t) => { const q = (r * t) ** 2 + H * H; return [r * t * t / q, H * t / q, Math.sqrt(q)]; }, [k0, w0] = form(AF.H, t0);
  const en = (x, t) => { const [k, w, s] = form(AF.H + x, t); return m * s0 / 2 * (E * A * ((s - s0) / s0) ** 2 + E * I * (k - k0) ** 2 + 2 * Gs * I * (w - w0) ** 2); };
  const dreh = x => { let a = t0 - Math.abs(x) * 400 - 1e-6, b = t0 + Math.abs(x) * 400 + 1e-6; for (let i = 0; i < 70; i++) { const p = a + (b - a) * 0.382, q = a + (b - a) * 0.618; if (en(x, p) < en(x, q)) b = q; else a = p; } return (a + b) / 2; };
  const last = x => { const h = 1e-5, t = dreh(x), [k, w, s] = form(AF.H + x, t), sig = E * Math.abs(s - s0) / s0 + E * Math.abs(k - k0) * d / 2, tau = Gs * Math.abs(w - w0) * d / 2; return { F: (en(x + h, dreh(x + h)) - en(x - h, dreh(x - h))) / 2 / h, winkel: (t0 - t) * 180 / Math.PI, span: Math.hypot(sig, Math.sqrt(3) * tau) }; };
  const Ri = r - d / 2 - 0.0005, Ra = r + d / 2 + 0.0005, Ai = Math.PI * (Ri ** 2 - (Ri - 0.0025) ** 2), Aa = Math.PI * ((Ra + 0.002) ** 2 - Ra ** 2), kh = 71e9 / AF.H / (1 / Ai + 1 / Aa), kf = last(0.0005).F / 0.0005;
  return { last, kf, kh, grad: last(0.001).winkel, spann: last(0.001).span / 1e6, rate: 1 / (1 / kf + 1 / kh), Ri, Ra, s0, cos: r * t0 / s0 };
}
const PATRONE = {}, bau_ = e => { const k = [e.drahte, e.draht, e.wind, e.stoff, AF.H].join(); return PATRONE[k] || (PATRONE[k] = patrone(e)); };
function ausDraht(e, stab) { // stab: Härte der Drehstäbe je Rad in N/mm; Ergebnis: hart und quer für lauf()
  const u = hebelarm('eigen').arm, hart = stab + bau_(e).rate * u * u / 2 / 1000;
  return { ...e, hart, quer: 100 * (1 - stab / hart) };
}
// Vorauslegung der Teile. Werkstoffwerte sind Richtwerte: Dichte (kg/m³), zulässige Spannung (Pa, mit Sicherheit gegen die Streckgrenze)
const STOFFE = {
  titan: { name: 'Titanium Beta-C (Ti-3Al-8V-6Cr-4Mo-4Zr)', kurz: 'Titanium', rho: 4820, zul: 750e6 },
  stahl: { name: 'Spring steel 54SiCr6', kurz: 'Steel', rho: 7850, zul: 1050e6 }
};
const ALU = { rho: 2810, zul: 180e6 }, LAST = 8000; // größte Last je Vorderrad für die Auslegung (N)
function gewicht(art, e) {
  const U = uebersetzung(art), k = e.hart * 1000, aus = 1 - wirksam(e), kt = k * (1 - (e.quer ?? 50) / 100) / (e.rad === 'dreh' ? aus : 1), kg = k / aus, u = hebelarm(art).arm;
  const stab = (32 * kt / U.hebel ** 2 * 0.49 / (Math.PI * 79e9)) ** 0.25, mStab = 7850 * Math.PI / 4 * stab ** 2 * 0.49; // Drehstab aus Stahl, 49 cm lang
  const o = { stab, mStab, fest: 4.4 }; // geschätzt: Umlenkhebel 0,9, Dämpfer 2,0, Halter und Lager 1,5 kg
  if (art !== 'eigen') return { ...o, feder: 1.5, innen: o.fest + 2 * mStab + 1.5 };
  const S = STOFFE[e.stoff], B = bau_(e), mD = e.drahte || 1, d = e.draht / 1000, F = 2 * LAST * (kg - kt) / kg / u, span = B.last(F / B.kf).span, lang = AF.H + 0.01, wa = 0.002, sin = Math.sqrt(1 - B.cos ** 2), druck = F / mD * sin * B.cos ** 2 / (AF.D / 2) / 0.002; // druck: Draht auf Hülse, 2 mm breite Spur
  const mDraht = mD * S.rho * Math.PI / 4 * d * d * B.s0, mAussen = ALU.rho * Math.PI * (2 * B.Ra + wa) * wa * lang, mInnen = ALU.rho * Math.PI * (2 * B.Ri - 0.0025) * 0.0025 * lang, mEnden = 0.8, feder = mDraht + mAussen + mInnen + mEnden;
  return { ...o, S, F, span, drahte: mD, druck, d, draht: B.s0, wa, da: 2 * (B.Ra + wa), Ri: B.Ri, mDraht, mAussen, mInnen, mEnden, feder, innen: o.fest + 2 * mStab + feder };
}
function rechne(art, szene, kmh, e) {
  const S = SZENEN[szene], dt = 1e-4; let v = kmh / 3.6, x = 0, alt = 0; const o = { v, x, ax: 0, ay: 0, ab: 0 };
  return lauf(art, e, S.dauer, t => {
    const d = t - alt; alt = t; x += v * d;
    const ab = 0.5 * FZ.rho * FZ.cA * v * v, grenze = FZ.grip * (G + ab / FZ.m), auf = Math.min(1, Math.max(0, (t - 0.05) / 0.25)), rampe = auf * auf * (3 - 2 * auf);
    o.ay = S.quer ? Math.min(4.5 * G, grenze) * rampe : 0; o.ax = S.laengs && v > 80 / 3.6 ? Math.min(5 * G, grenze) * rampe : 0;
    v -= o.ax * d; o.v = v; o.x = x; o.ab = ab; return o;
  }, S.bahn, dt, 10);
}
if (typeof module !== 'undefined') module.exports = { inEinem, laufG, neigung, hebelarm, verlust, wirksam, gewicht, ausDraht, patrone, lauf, stangenluft, lenkerkraft, G, eigenBau, FZ, GEO, TAB, SZENEN, bei, uebersetzung, schwerpunkt, rechne };
