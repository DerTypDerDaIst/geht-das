// Zahnräder: Form der Zähne und Stellung im Planetengetriebe. Genutzt vom 3D-Modell (arm.js) und vom Getriebe zum Drehen (getriebe.js)
const TAU = Math.PI * 2;
const RAD = { sonne: 12, planet: 12, ring: 36 }; // Zähnezahlen, daraus folgt die Übersetzung 1 + 36 / 12 = 4

// Umriss eines Zahnkranzes als Punktliste, mit Evolventen als Flanken wie bei echten Zahnrädern. m ist der Modul, innen dreht die Zähne nach innen
function zahnkranz(z, m, innen = false) {
  const v = innen ? -1 : 1, r = z * m / 2, winkel = 25 * Math.PI / 180, grund = r * Math.cos(winkel), inv = w => Math.tan(w) - w, spiel = 0.035 * m / r, punkte = [];
  const halb = q => Math.PI / (2 * z) + v * (inv(winkel) - inv(Math.acos(Math.min(1, grund / q)))) - spiel; // halbe Zahnbreite als Winkel beim Radius q
  const flanke = [-1.12, -0.7, -0.3, 0.1, 0.5, 0.88].map(k => { const q = r + v * k * m; return [halb(q), q]; });
  for (let i = 0; i < z; i++) for (const [w, q] of [...flanke.map(([w, q]) => [-w, q]), ...flanke.slice().reverse()]) punkte.push([q * Math.cos(i * TAU / z + w), q * Math.sin(i * TAU / z + w)]);
  return punkte;
}
// Stellung aller Räder. sonne und traeger sind Drehwinkel, die Planeten und der Ring folgen aus den ineinandergreifenden Zähnen
function getriebelage(sonne, traeger) {
  const { sonne: S, planet: P, ring: R } = RAD;
  const planeten = [0, 1, 2].map(i => { const ort = traeger + i * TAU / 3 + Math.PI / 2; return { ort, dreh: ort + Math.PI - Math.PI / P + (ort - sonne) * S / P }; });
  const p = planeten[0], ring = p.ort - ((p.ort - p.dreh) * P / TAU + 0.5) * TAU / R;
  return { planeten, ring };
}
