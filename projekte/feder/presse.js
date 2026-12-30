// Presse zum Ausprobieren: Kraft einstellen, Weg, Drehwinkel und Spannung ablesen. Dieselbe Rechnung wie in der Runde
{
const $ = i => document.getElementById(i), de = (x, n = 1) => x.toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }), z = x => +x.toFixed(1);
const e0 = { spiel: 0.1, rad: 'normal', stufe: 'f2', ...STUFEN.f2 }; eigenBau(bauform(e0));
const e = ausDraht(e0, e0.stab), B = bau_(e), RATE = B.rate / 1e6, HEUTE = 495e3 * 2 / hebelarm('pull').arm ** 2 / 1e6, g = gewicht('eigen', e), HOECHST = 15.3, FAKTOR = 6; // kN je mm an den Enden
const wert = F => { const lang = F * 1000 / B.kf; return { weg: F / RATE, lang: lang * 1000, grad: lang * 1000 * B.grad, span: F * 1000 / g.F * g.span / 1e6, kg: F * 1000 / 9.81 }; };
const verlauf = (id, ...st) => `<linearGradient id="${id}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const DEFS = `<defs>${verlauf('pg-s', [0, '#4b4e55'], [0.25, '#d9dce1'], [0.5, '#f3f4f6'], [0.8, '#8a8e96'], [1, '#5a5e66'])}${verlauf('pg-d', [0, '#24262b'], [0.3, '#5b5f68'], [0.55, '#464950'], [1, '#1d1e22'])}${verlauf('pg-g', [0, '#bfe6ee'], [0.12, '#bfe6ee22'], [0.45, '#ffffff10'], [0.86, '#bfe6ee26'], [1, '#bfe6ee'])}${verlauf('pg-r', [0, '#7d0009'], [0.35, '#e9121f'], [0.5, '#ff5560'], [0.7, '#d80612'], [1, '#6d0008'])}</defs>`;
function presse(F, w) {
  const M = 1.02, X = 178, weg = w.weg * FAKTOR * M, U = 436, O = U - 300 * M + weg, T0 = U - 260 * M, T1 = T0 + 200 * M + weg, R = 35 * M, dreh = 0.5 - w.grad * FAKTOR / 360, hin = [], vorn = []; // U: unterer Bolzen, O: oberer Bolzen, T0/T1: Scheiben
  const hell = c => 'rgb(' + [[70, 236], [4, 26], [10, 38]].map(([a, b]) => Math.round(a + (b - a) * (c + 1) / 2)).join() + ')', dicke = 10.5 * M; // Drähte: hinten dunkel, vorn hell
  for (let k = 0; k < 3; k++) { const pt = i => { const a = 2.2 + k * 2.0944 + i / 40 * dreh * 2 * Math.PI; return [X + R * Math.sin(a), T0 + 4 + (T1 - T0 - 4) * i / 40, Math.cos(a)]; }; for (let i = 0; i < 40; i++) { const a = pt(i), b = pt(i + 1), c = (a[2] + b[2]) / 2, u = i && i < 39 ? 0.8 : 0, d = `M${z(a[0])} ${z(a[1] - u)}L${z(b[0])} ${z(b[1] + u)}`; (c > 0 ? vorn : hin).push(`<path d="${d}" stroke="${hell(c)}" stroke-width="${z(dicke)}"/>` + (c > 0.15 ? `<path d="${d}" stroke="#ff9aa1" stroke-opacity="${z(c)}" stroke-width="2.4" transform="translate(-2 0)"/>` : '')); } }
  const zug = d => `<g fill="none">${d.join('')}</g>`;
  const eck = (x, y, b, h, f, r = 2, rest = '') => `<rect x="${z(x)}" y="${z(y)}" width="${z(b)}" height="${z(h)}" rx="${r}" fill="${f}"${rest}/>`, auge = y => `<circle cx="${X}" cy="${z(y)}" r="13" fill="url(#pg-s)"/><circle cx="${X}" cy="${z(y)}" r="6" fill="#0c0c0e"/>`;
  const uhr = (x, y, a, t, b) => `<circle cx="${x}" cy="${y}" r="31" fill="#f4f4f5" stroke="#8a8e96" stroke-width="4"/>${Array.from({ length: 21 }, (_, i) => { const q = (-130 + i * 13) * Math.PI / 180, r = i % 5 ? 23 : 20; return `<path d="M${z(x + r * Math.sin(q))} ${z(y - r * Math.cos(q))}L${z(x + 27 * Math.sin(q))} ${z(y - 27 * Math.cos(q))}" stroke="#0c0c0e" stroke-width="${i % 5 ? 1 : 2}"/>`; }).join('')}<path d="M${x} ${y}L${z(x + 21 * Math.sin((-130 + a * 260) * Math.PI / 180))} ${z(y - 21 * Math.cos((-130 + a * 260) * Math.PI / 180))}" stroke="#e10613" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.5" fill="#0c0c0e"/><text x="${x}" y="${y + 52}" text-anchor="middle" class="p-n">${t}</text><text x="${x}" y="${y + 71}" text-anchor="middle" class="p-w">${b}</text>`;
  const Ra = 43 * M, Ri = 29 * M * 0.98, wi = w.grad * FAKTOR * Math.PI / 180, plx = -R * Math.sin(0.7 + wi); // roter Strich auf der drehenden Scheibe
  $('presse').innerHTML = DEFS + eck(26, 24, 26, 510, 'url(#pg-d)') + eck(304, 24, 26, 510, 'url(#pg-d)') + eck(14, 14, 328, 40, '#3a3d44', 4) + eck(14, 474, 328, 34, '#3a3d44', 4) + eck(6, 528, 60, 12, '#24262b') + eck(290, 528, 60, 12, '#24262b')
    + eck(X - 40, 54, 80, 44, 'url(#pg-s)', 3) + eck(X - 18, 96, 36, O - 96 - 26, 'url(#pg-s)') + eck(X - 30, O - 30, 60, 12, 'url(#pg-d)') + eck(X - 21, O - 18, 9, 32, 'url(#pg-d)') + eck(X + 12, O - 18, 9, 32, 'url(#pg-d)') // Stempel und Gabel oben
    + eck(X - 36, U + 18, 72, 26, 'url(#pg-d)') + eck(X - 21, U - 14, 9, 34, 'url(#pg-d)') + eck(X + 12, U - 14, 9, 34, 'url(#pg-d)')
    + zug(hin) + eck(X - Ri, T0 + 4, 2 * Ri, T1 - T0 - 4, 'url(#pg-s)', 0, ' opacity=".92"') + zug(vorn)
    + eck(X - 9, O, 18, T0 - O + 8, 'url(#pg-s)') // Stange nach oben zum Bolzen
    + eck(X - Ra - 3, T0 - 8, Ra - 12 + 3, 12, 'url(#pg-d)') + eck(X + 12, T0 - 8, Ra - 12 + 3, 12, 'url(#pg-d)') // obere Scheibe, hängt am Rohr
    + eck(X - R - 7, T1, 2 * R + 14, 11, 'url(#pg-s)') + (Math.cos(0.7 + wi) > 0 ? eck(X + plx - 3, T1, 6, 11, '#e10613', 0) : '') // untere Scheibe, dreht sich
    + `<path d="M${z(X - Ra)} ${z(T0 - 8)}V${z(U - 34)}Q${z(X - Ra)} ${z(U - 22)} ${z(X - Ra + 14)} ${z(U - 22)}H${z(X + Ra - 14)}Q${z(X + Ra)} ${z(U - 22)} ${z(X + Ra)} ${z(U - 34)}V${z(T0 - 8)}Z" fill="url(#pg-g)" stroke="#cdeaf0" stroke-width="2.4"/>` + eck(X - 9, U - 24, 18, 24, 'url(#pg-s)') + auge(O) + auge(U)
    + uhr(382, 92, F / 16, 'force', de(F) + ' kN') + uhr(382, 262, w.weg / 4, 'travel', de(w.weg) + ' mm') + uhr(382, 432, w.grad / 10, 'angle', de(w.grad) + '°');
}
function kennlinie(F, w) {
  const X = v => 54 + v / 14 * 482, Y = v => 402 - v / 16 * 372, h = F / HEUTE, lin = (r, c, d) => `<path d="M${X(0)} ${Y(0)}L${z(X(HOECHST / r))} ${z(Y(HOECHST))}" fill="none" stroke="${c}" stroke-width="3.5" stroke-dasharray="${d}" stroke-linecap="round"/>`;
  const p = (x, c, t) => `<circle cx="${z(X(x))}" cy="${z(Y(F))}" r="7" fill="${c}" stroke="#0c0c0e" stroke-width="2.5"/><text x="${z(X(x) + 13)}" y="${z(Y(F) + 22)}" class="p-w">${t}</text>`;
  $('kennlinie').innerHTML = [0, 4, 8, 12, 16].map(v => `<line x1="54" x2="536" y1="${z(Y(v))}" y2="${z(Y(v))}" stroke="#34353c"/><text x="44" y="${z(Y(v) + 5)}" text-anchor="end">${v}</text>`).join('') + [0, 4, 8, 12].map(v => `<text x="${z(X(v))}" y="426" text-anchor="middle">${v}</text>`).join('') + '<text x="54" y="16">Press force in kN</text><text x="536" y="450" text-anchor="end">Ends move together in mm</text>'
    + `<line x1="54" x2="${z(X(Math.max(h, w.weg)))}" y1="${z(Y(F))}" y2="${z(Y(F))}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/>` + lin(HEUTE, '#e9ebef', '9 9') + lin(RATE, '#ff3341', '0')
    + `<text x="${z(X(12.6 / RATE) + 24)}" y="${z(Y(12.6) + 6)}" class="p-l">Our spring</text><text x="${z(X(6.6))}" y="${z(Y(6.6 * HEUTE) + 30)}" class="p-l">Normal spring today</text>` + (F > 0.05 ? p(w.weg, '#ff3341', de(w.weg) + ' mm') + p(h, '#e9ebef', de(h) + ' mm') : '');
}
const zeig = () => { const F = +$('presskraft').value, w = wert(F); $('o-press').textContent = de(F) + ' kN'; $('pr-weg').textContent = de(w.weg) + ' mm'; $('pr-grad').textContent = de(w.grad) + '°'; $('pr-span').textContent = de(Math.round(w.span), 0) + ' MPa'; $('pr-kg').textContent = w.kg < 1000 ? de(Math.round(w.kg / 10) * 10, 0) + ' kg' : de(w.kg / 1000, 2) + ' tonnes'; presse(F, w); kennlinie(F, w); };
$('presskraft').oninput = zeig; zeig();
// Im Diagramm ziehen verändert die Kraft genauso wie der Regler
const zieh = ev => { if (ev.type === 'pointermove' && ev.pointerType !== 'mouse' && !ev.buttons) return; const r = $('kennlinie').getBoundingClientRect(), y = (ev.clientY - r.top) / r.height * 460; $('presskraft').value = Math.max(0, Math.min(HOECHST, (402 - y) / 372 * 16)); zeig(); }; $('kennlinie').addEventListener('pointerdown', zieh); $('kennlinie').addEventListener('pointermove', zieh);
self.pressprobe = { wert, RATE, HEUTE };
}
