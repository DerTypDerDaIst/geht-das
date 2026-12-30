// Eine Runde: Tempo aus Haftung, Abtrieb und Leistung, danach das ganze Auto mit Fahrwerk über dieselbe Runde.
const RU = {
  mu: 2.11,           // so gewählt, dass Pushrod etwa die Pole-Zeit 2026 fährt (1:06,113)
  cA: 3.5, cW: 1.3,   // Kurvenstellung der Flügel
  cAg: 2.1, cWg: 1.02, // Geradenstellung (aktive Aerodynamik), abgestimmt auf 324 km/h der Pole-Runde 2026 (FIA-Zeitnahme)
  pV: 400e3, pE: 350e3, energie: 8.5e6, wirk: 0.95,
  boden: true, bA: 0.0055, bW: 0.0021, bRef: 24, // Bodeneffekt: Änderung von Abtrieb und Luftwiderstand je mm Bodenabstand vorn. Aus einer CFD-Studie (ganzes Auto 10 mm höher: -11 % und -4,3 %), halbiert, weil nur die Vorderachse höher steht
  mit: { steigung: true, sturz: true, luft: true }, // einzeln abschaltbar, um den Einfluss zu messen
  sturz: 0.004,       // Haftungsverlust je Grad² Abweichung vom eingestellten Radsturz (Annahme)
  reifen: 0.15        // so stark sinkt die Haftung, wenn ein Reifen mehr als die mittlere Last trägt
};
const LINIE = (() => { // Ideallinie in gleich langen Schritten mit Krümmung (positiv = links)
  const P = STRECKE.linie, n = P.length / 2, weg = [0]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; weg.push(weg[i] + Math.hypot(P[2 * j] - P[2 * i], P[2 * j + 1] - P[2 * i + 1])); }
  const L = weg[n], N = Math.round(L / 3), ds = L / N, x = [], y = [], tx = [], ty = [], k = []; let i = 0;
  for (let j = 0; j < N; j++) { const s = j * ds; while (weg[i + 1] < s) i++; const f = (s - weg[i]) / (weg[i + 1] - weg[i]), a = i % n, b = (i + 1) % n; x.push(P[2 * a] + f * (P[2 * b] - P[2 * a])); y.push(P[2 * a + 1] + f * (P[2 * b + 1] - P[2 * a + 1])); }
  const um = (a, r) => a.map((_, j) => { let s = 0; for (let d = -r; d <= r; d++) s += a[(j + d + N) % N]; return s / (2 * r + 1); });
  const sx = um(x, 2), sy = um(y, 2);
  for (let j = 0; j < N; j++) { const a = (j + N - 1) % N, b = (j + 1) % N, h = Math.hypot(sx[b] - sx[a], sy[b] - sy[a]); tx.push((sx[b] - sx[a]) / h); ty.push((sy[b] - sy[a]) / h); }
  for (let j = 0; j < N; j++) { const a = (j + N - 2) % N, b = (j + 2) % N; k.push(Math.asin(tx[a] * ty[b] - ty[a] * tx[b]) / (4 * ds)); }
  return { N, ds, L, x: sx, y: sy, tx, ty, k: um(um(k, 3), 2) };
})();
// Höhenverlauf: 65 m Unterschied, höchstens 12 % bergauf vor Kurve 3 und 9,3 % bergab (Angaben des Red Bull Rings). Der Verlauf dazwischen ist aus Streckenbeschreibungen geschätzt
const HOEHE = (() => { const K = [[0, 0], [110, -1], [447, 12], [900, 21], [1140, 35], [1350, 57], [1470, 58.5], [1700, 51], [2000, 32], [2196, 24], [2450, 15], [2718, 6], [3019, -2], [3200, 0], [3420, 5], [3600, 2], [3760, -4], [3980, -6.5], [4150, -3]], { N, ds, L } = LINIE, z = [];
  for (let j = 0; j < N; j++) { const s = j * ds; let i = K.length - 1; while (K[i][0] > s) i--; const a = K[i], b = K[i + 1] || [L, 0], f = (s - a[0]) / (b[0] - a[0]); z.push(a[1] + (b[1] - a[1]) * f); }
  const um = (a, r) => a.map((_, j) => { let s = 0; for (let d = -r; d <= r; d++) s += a[(j + d + N) % N]; return s / (2 * r + 1); }), g = um(um(um(z, 22), 22), 12), st = g.map((_, j) => (g[(j + 1) % N] - g[(j + N - 1) % N]) / (2 * ds)), kz = um(st.map((_, j) => (st[(j + 1) % N] - st[(j + N - 1) % N]) / (2 * ds)), 5); return { z: g, st, kz }; })();
// Kurvenscheitel: dort fährt das innere Rad über den Randstein
const SCHEITEL = []; for (let j = 0; j < LINIE.N; j++) { const a = Math.abs(LINIE.k[j]); if (a < 1 / 170) continue; let max = true; for (let d = -20; d <= 20; d++) if (Math.abs(LINIE.k[(j + d + LINIE.N) % LINIE.N]) > a) max = false; if (max) SCHEITEL.push({ s: j * LINIE.ds, seite: LINIE.k[j] > 0 ? -1 : 1 }); }
const KERB = 9; // Länge der überfahrenen Rippen in m
// Bodenwellen in Bremszonen und auf Geraden, Lage und Höhe angenommen
const BUCKEL = [180, 1290, 2095, 3290, 4120], BL = 6, BH = 0.012;
const WELLEN = (() => { let z = 7; const zufall = () => (z = z * 16807 % 2147483647) / 2147483647, o = []; // Unebenheit wie eine sehr gute Straße nach ISO 8608
  for (let i = 0; i < 26; i++) { const n = 0.025 * 20 ** ((i + 0.5) / 26), dn = n * Math.log(20) / 26; o.push([2 * Math.PI * n, Math.sqrt(2 * 8e-6 * (0.1 / n) ** 2 * dn), zufall() * 6.283, zufall() * 6.283]); } return o; })();
let RAUH_ = null; const RAUH = () => RAUH_ || (RAUH_ = (() => { const d = 0.1, n = Math.ceil((LINIE.L + 10) / d), f = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) { const x = i * d - 6; for (const [w, a, p, q] of WELLEN) { const g = Math.sin(w * x + p), u = Math.sin(w * x + q); f[0][i] += a * (0.8 * g + 0.6 * u); f[1][i] += a * (0.8 * g - 0.6 * u); }
    for (const S of SCHEITEL) { const l = x - S.s + KERB / 2; if (l > 0 && l < KERB) f[S.seite < 0 ? 0 : 1][i] += 0.012 * (1 - Math.cos(2 * Math.PI * l / 1.5)) / 2; } }
  for (let i = 0; i < n; i++) for (const b of BUCKEL) { const h = BH * hut(i * d - 6 - b, BL); f[0][i] += h; f[1][i] += h; }
  return { d, f, n }; })()); // erst bei der ersten Runde berechnet
const rundenBahn = (x, y) => { const R = RAUH_ || RAUH(), p = (x + 6) / R.d, i = Math.max(0, Math.min(R.n - 2, Math.floor(p))), a = R.f[y < 0 ? 0 : 1]; return a[i] + (a[i + 1] - a[i]) * (p - i); };
function tempo(haft, bo, luft = 0) { // Tempo über den Weg: Kurvengrenze, dann vorwärts beschleunigen und rückwärts bremsen
  const { N, ds, k } = LINIE, m = FZ.m + FZ.tank, q = FZ.rho / 2, an = RU.mit.steigung ? 1 : 0, st = j => an * HOEHE.st[j], kz = j => an * HOEHE.kz[j], offen = new Uint8Array(N), v = new Float64Array(N), vk = new Float64Array(N);
  for (let j = 0; j < N; j++) { let g = 1; for (let d = -8; d <= 14; d++) if (Math.abs(k[(j + d + N) % N]) > 1 / 450) g = 0; offen[j] = g; }
  const cA = j => (offen[j] ? RU.cAg : RU.cA) * (bo ? 1 - RU.bA * bo[j] : 1), cW = j => (offen[j] ? RU.cWg : RU.cW) * (bo ? 1 - RU.bW * bo[j] : 1) + luft;
  for (let j = 0; j < N; j++) { const M = RU.mu * haft[j], d = Math.abs(k[j]) - M * (q * cA(j) / m + kz(j)); vk[j] = d > 1e-6 ? Math.min(110, Math.sqrt(M * G / d)) : 110; }
  const rest = (j, u) => { const g = RU.mu * haft[j] * Math.max(1, G + (q * cA(j) / m + kz(j)) * u * u), y = Math.abs(k[j]) * u * u; return Math.sqrt(Math.max(0, g * g - y * y)); };
  let anteil = 1, E = 0; const el = u => { const h = u * 3.6; return Math.max(0, h < 340 ? Math.min(350, 1800 - 5 * h) : h < 345 ? 6900 - 20 * h : 0) / 350; };
  for (let it = 0; it < 5; it++) {
    v.set(vk); E = 0;
    for (let r = 0; r < 2; r++) for (let j = 0; j < N; j++) { const u = v[j], pe = RU.pE * el(u) * anteil, a = Math.min(rest(j, u) * 0.62, (RU.pV + pe) * RU.wirk / (m * u)) - q * cW(j) * u * u / m - G * st(j), n = (j + 1) % N; v[n] = Math.min(v[n], Math.sqrt(Math.max(25, u * u + 2 * a * ds))); }
    for (let r = 0; r < 2; r++) for (let j = N - 1; j >= 0; j--) { const n = (j + 1) % N, u = v[n], a = Math.min(5.5 * G, rest(n, u) + q * cW(n) * u * u / m) + G * st(n); v[j] = Math.min(v[j], Math.sqrt(u * u + 2 * a * ds)); }
    for (let j = 0; j < N; j++) { const n = (j + 1) % N, u = (v[j] + v[n]) / 2, a = (v[n] ** 2 - v[j] ** 2) / (2 * ds), P = (m * (a + G * st(j)) + q * cW(j) * u * u) * u / RU.wirk; if (P > RU.pV) E += (P - RU.pV) * ds / u; }
    if (E <= RU.energie * 1.005 && it) break; anteil = Math.min(1, anteil * RU.energie / E);
  }
  const t = new Float64Array(N + 1); for (let j = 0; j < N; j++) t[j + 1] = t[j] + 2 * ds / (v[j] + v[(j + 1) % N]);
  return { v, t, zeit: t[N], ab: j => q * cA(j), E, offen };
}
const runde = (...a) => inEinem(rundeG(...a));
function* rundeG(art, e) {
  const { N, ds, k } = LINIE, luft = RU.mit.luft ? stangenluft(art) - stangenluft('push') : 0, M = FZ.m + FZ.tank, grad = 180 / Math.PI, dst = (bei(art, 0.01).sturz - bei(art, -0.01).sturz) / 0.02 * grad; let haft = new Float64Array(N).fill(1), T, erg, bo = null;
  for (let it = 0; it < (RU.boden ? 3 : 2); it++) {
    T = tempo(haft, bo, luft); let j = 0; const o = {}, P = T;
    const ax = new Float64Array(N); for (let i = 0; i < N; i++) ax[i] = -(P.v[(i + 1) % N] ** 2 - P.v[i] ** 2) / (2 * ds) - (RU.mit.steigung ? G * HOEHE.st[i] : 0); // so, wie es ein Beschleunigungssensor spürt
    const ab = new Float64Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let d = -4; d <= 4; d++) s += P.ab((i + d + N) % N) / 9; ab[i] = s; }
    erg = yield* laufG(art, e, T.zeit, t => {
      if (t < P.t[j]) j = 0; while (j < N - 1 && P.t[j + 1] <= t) j++;
      const f = Math.min(1, (t - P.t[j]) / (P.t[j + 1] - P.t[j])), n = (j + 1) % N, mi = (a, b) => a + (b - a) * f;
      o.v = mi(P.v[j], P.v[n]); o.x = (j + f) * ds; o.ay = -mi(k[j], k[n]) * o.v * o.v; o.ax = mi((ax[(j + N - 1) % N] + ax[j]) / 2, (ax[j] + ax[n]) / 2); o.ab = mi(ab[j], ab[n]) * o.v * o.v; o.fz = RU.mit.steigung ? M * mi(HOEHE.kz[j], HOEHE.kz[n]) * o.v * o.v : 0; return o;
    }, rundenBahn, 2.5e-4, 20);
    // Haftung je Streckenstück: ungleich oder unruhig belastete Reifen haften zusammen schlechter
    const su = new Float64Array(N), za = new Float64Array(N);
    for (const b of erg.bild) { const s = Math.min(N - 1, Math.floor(b.x / ds)), Fm = (M * G + b.ab) / 4, kurve = Math.min(1, Math.abs(b.ay) / 20); let g = 0; b.last.forEach((l, i) => { const w = RU.mit.sturz && i < 2 ? dst * (b.hub[i] - erg.ruhe.hub[i]) + (i ? 1 : -1) * (b.wank - erg.ruhe.wank) * grad : 0; g += l * (1 - RU.reifen * (l / Fm - 1)) * (1 - RU.sturz * w * w * kurve); }); su[s] += g / (4 * Fm); za[s]++; }
    const roh = su.map((x, i) => za[i] ? x / za[i] : 1);
    haft = roh.map((_, i) => { let s = 0; for (let d = -5; d <= 5; d++) s += roh[(i + d + N) % N]; return s / 11; });
    if (RU.boden) { const g = new Float64Array(N), z = new Float64Array(N); for (const b of erg.bild) { const s = Math.min(N - 1, Math.floor(b.x / ds)); g[s] += b.spalt - RU.bRef; z[s]++; }
      const r = g.map((x, i) => z[i] ? x / z[i] : 0), neu = r.map((_, i) => { let s = 0; for (let d = -4; d <= 4; d++) s += r[(i + d + N) % N]; return Math.max(-20, Math.min(20, s / 9)); }); bo = bo ? neu.map((x, i) => (x + bo[i]) / 2) : neu; }
  }
  T = tempo(haft, bo, luft); erg.zeit = T.zeit; erg.v = T.v; erg.t = T.t; erg.offen = T.offen; erg.bo = bo; erg.hk = haft; erg.haft = haft.reduce((a, b) => a + b) / N; erg.vmax = Math.max(...T.v) * 3.6; erg.vmin = Math.min(...T.v) * 3.6; erg.E = T.E;
  return erg;
}
if (typeof module !== 'undefined') module.exports = { RU, LINIE, HOEHE, SCHEITEL, tempo, runde, rundeG };
