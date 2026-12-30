// Die zwei Versuche: ein Arm, der Zeichnungen nachmalt, und ein Getriebe zum Drehen
{
const $ = i => document.getElementById(i), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, zahl = (x, n = 2) => (Math.abs(x) < 0.005 ? 0 : x).toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
const punkt = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
const einmal = (el, f) => { if (!('IntersectionObserver' in window)) return f(); const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold: 0.6 }); o.observe(el); };

// ---- Arm malt nach ----------------------------------------------------------------------------------------------
{
  const svg = $('malen'), plan = $('motoren'), L = 262, FUSS = [300, 392], ROT = '#e10613', INK = '#0c0c0e';
  let raster = ''; for (let x = 20; x < 600; x += 40) raster += `M${x} 0V420`; for (let y = 32; y < 420; y += 40) raster += `M0 ${y}H600`;
  svg.innerHTML = `<path d="${raster}" stroke="#ececef" fill="none"/><path id="mal-vor" fill="none" stroke="#a9acb3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8"/><path id="mal-rot" fill="none" stroke="${ROT}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="g1"><path d="M0-19H${L}A19 19 0 0 1 ${L} 19H0Z" fill="${INK}"/><path d="M50 0H${L - 46}" stroke="#4d5058" stroke-width="7" stroke-linecap="round"/></g><circle cx="${FUSS[0]}" cy="${FUSS[1]}" r="27" fill="${INK}"/><circle cx="${FUSS[0]}" cy="${FUSS[1]}" r="11" fill="${ROT}"/>
    <g id="g2"><path d="M0-14H${L - 8}L${L} 0L${L - 8} 14H0Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle r="17" fill="#fff" stroke="${INK}" stroke-width="3"/><circle r="6" fill="${INK}"/><circle cx="${L}" r="6" fill="${ROT}"/></g>`;
  plan.innerHTML = `<path d="M0 65H600" stroke="#dcdde0"/><path id="mo1" fill="none" stroke="${ROT}" stroke-width="3"/><path id="mo2" fill="none" stroke="${INK}" stroke-width="3"/><g font-size="17" font-weight="700"><text id="mt1" x="4" y="18" fill="#b8040f">Motor 1</text><text id="mt2" x="596" y="18" text-anchor="end" fill="${INK}">Motor 2</text></g>`;
  const [g1, g2, vor, rot, mo1, mo2] = ['g1', 'g2', 'mal-vor', 'mal-rot', 'mo1', 'mo2'].map($), weg = p => p.length ? 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') : '';
  const winkel = ([x, y]) => { const dx = x - FUSS[0], dy = y - FUSS[1], d = Math.max(30, Math.min(2 * L - 1, Math.hypot(dx, dy))), k = Math.acos(d / (2 * L)); let a = Math.atan2(dy, dx); if (a > Math.PI / 2) a -= 2 * Math.PI; return [a - k, 2 * k]; };
  const stelle = q => { const [a, b] = winkel(q), g = 180 / Math.PI, x = FUSS[0] + L * Math.cos(a), y = FUSS[1] + L * Math.sin(a); g1.setAttribute('transform', `translate(${FUSS}) rotate(${a * g})`); g2.setAttribute('transform', `translate(${x} ${y}) rotate(${(a + b) * g})`); return [a, b]; };
  // Gleich große Schritte, damit der Arm gleichmäßig fährt
  const teile = p => { const r = [p[0]]; let rest = 4; for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [u, v] = p[i]; let d = Math.hypot(u - x, v - y); while (d >= rest && d > 0) { x += (u - x) * rest / d; y += (v - y) * rest / d; r.push([x, y]); d = Math.hypot(u - x, v - y); rest = 4; } rest -= d; } return r; };
  const kurven = (w, n) => { [mo1, mo2].forEach((m, k) => { const a = w.map(x => x[k]), lo = Math.min(...a), hi = Math.max(...a), s = Math.max(0.15, hi - lo); m.setAttribute('d', weg(a.slice(0, n).map((x, i) => [i / Math.max(1, a.length - 1) * 600, 118 - (x - lo) / s * 88]))); }); };
  let jetzt = [430, 120], lauf = 0;
  const male = roh => {
    cancelAnimationFrame(lauf); const p = teile(roh); if (p.length < 6) { $('malwert').textContent = 'Das war etwas kurz. Mal ruhig größer.'; return; }
    const w = p.map(winkel), hin = teile([jetzt, p[0]]), tempo = Math.max(1.6, p.length / 300); vor.setAttribute('d', weg(p)); rot.setAttribute('d', ''); kurven(w, 0); $('malwert').textContent = 'Der Arm malt …';
    let i = -hin.length, zuletzt = 0; const fertig = () => { stelle(p[p.length - 1]); jetzt = p[p.length - 1]; rot.setAttribute('d', weg(p)); kurven(w, w.length); $('malwert').textContent = `Für den Arm ist dein Bild eine Liste aus ${p.length} Punkten mit je zwei Winkeln.`; };
    if (ruhig) return fertig();
    const takt = t => { const dt = Math.min(50, zuletzt ? t - zuletzt : 16) / 16.7; zuletzt = t; i += (i < 0 ? 3.4 : tempo) * dt; if (i >= p.length - 1) return fertig(); const k = Math.floor(i); jetzt = k < 0 ? hin[Math.max(0, hin.length + k)] : p[k]; stelle(jetzt); if (k > 0) { rot.setAttribute('d', weg(p.slice(0, k + 1))); kurven(w, k + 1); } lauf = requestAnimationFrame(takt); }; lauf = requestAnimationFrame(takt);
  };
  const VORLAGE = { stern: Array.from({ length: 11 }, (_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 58 : 138; return [300 + r * Math.cos(w), 176 + r * Math.sin(w)]; }), herz: Array.from({ length: 91 }, (_, i) => { const t = i / 90 * 2 * Math.PI; return [300 + 8.6 * 16 * Math.sin(t) ** 3, 158 - 8.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), blitz: [[330, 30], [214, 190], [296, 190], [250, 322], [392, 142], [306, 142], [330, 30]] };
  for (const b of document.querySelectorAll('#vorlagen button')) b.onclick = () => male(VORLAGE[b.dataset.v]);
  let strich = null; const grenze = ([x, y]) => [Math.max(8, Math.min(592, x)), Math.max(8, Math.min(340, y))];
  svg.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); cancelAnimationFrame(lauf); svg.setPointerCapture(e.pointerId); strich = [grenze(punkt(svg, e))]; rot.setAttribute('d', ''); vor.setAttribute('d', ''); });
  svg.addEventListener('pointermove', e => { if (!strich) return; for (const x of e.getCoalescedEvents?.() ?? [e]) strich.push(grenze(punkt(svg, x))); vor.setAttribute('d', weg(strich)); });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { if (strich) { const s = strich; strich = null; male(s); } });
  stelle(jetzt); einmal(svg, () => { if (!strich && !rot.getAttribute('d')) male(VORLAGE.stern); });
}

// ---- Getriebe ---------------------------------------------------------------------------------------------------
{
  const svg = $('rad'), m = 10, pfad = p => 'M' + p.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L') + 'Z', kreis = r => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`, g = 180 / Math.PI, a = m * (RAD.sonne + RAD.planet) / 2;
  svg.innerHTML = `<circle r="222" fill="#fff"/><g id="r-ring"><path fill-rule="evenodd" fill="#0c0c0e" d="${kreis(218)}${pfad(zahnkranz(RAD.ring, m, true))}"/><circle cx="0" cy="-204" r="6" fill="#fff"/></g>${[0, 1, 2].map(i => `<g id="r-p${i}"><path fill-rule="evenodd" fill="#c9ccd2" stroke="#0c0c0e" stroke-width="2" d="${pfad(zahnkranz(RAD.planet, m))}${kreis(20)}"/><circle cx="36" r="4" fill="#0c0c0e"/></g>`).join('')}
    <g id="r-traeger"><path fill="none" stroke="#e10613" stroke-width="17" stroke-linejoin="round" d="M${[0, 1, 2].map(i => { const w = i * TAU / 3 + Math.PI / 2; return `${a * Math.cos(w)} ${a * Math.sin(w)}`; }).join('L')}Z"/>${[0, 1, 2].map(i => { const w = i * TAU / 3 + Math.PI / 2; return `<circle cx="${a * Math.cos(w)}" cy="${a * Math.sin(w)}" r="19" fill="#e10613"/><circle cx="${a * Math.cos(w)}" cy="${a * Math.sin(w)}" r="7" fill="#fff"/>`; }).join('')}</g>
    <g id="r-sonne"><path fill="#fff" stroke="#0c0c0e" stroke-width="2.5" d="${pfad(zahnkranz(RAD.sonne, m))}"/><circle r="9" fill="#0c0c0e"/><circle cx="34" r="9" fill="#0c0c0e"/></g>`;
  const [ring, traeger, sonne, ...pl] = ['r-ring', 'r-traeger', 'r-sonne', 'r-p0', 'r-p1', 'r-p2'].map($); let w = 0, fest = 'ring', start = null, demo = 0;
  const zeige = () => {
    const c = fest === 'ring' ? w * RAD.sonne / (RAD.sonne + RAD.ring) : 0, l = getriebelage(w, c), aus = fest === 'ring' ? c : -w * RAD.sonne / RAD.ring;
    sonne.setAttribute('transform', `rotate(${w * g})`); traeger.setAttribute('transform', `rotate(${c * g})`); ring.setAttribute('transform', `rotate(${l.ring * g})`); pl.forEach((p, i) => p.setAttribute('transform', `translate(${a * Math.cos(l.planeten[i].ort)} ${a * Math.sin(l.planeten[i].ort)}) rotate(${l.planeten[i].dreh * g})`));
    $('rein').textContent = zahl(w / TAU); $('raus').textContent = zahl(aus / TAU); svg.setAttribute('aria-valuenow', (w / TAU).toFixed(2)); svg.setAttribute('aria-valuetext', `Mitte ${zahl(w / TAU)}, heraus kommt ${zahl(aus / TAU)}`);
  };
  const wahl = f => { fest = f; w = 0; for (const b of document.querySelectorAll('#fest button')) b.setAttribute('aria-pressed', String(b.dataset.f === f)); $('raus-was').textContent = f === 'ring' ? 'Umdrehungen am roten Träger' : 'Umdrehungen am Außenring'; $('getriebewert').textContent = f === 'ring' ? 'Viermal langsamer, gleiche Richtung.' : 'Dreimal langsamer und andersherum.'; zeige(); };
  const dreh = ziel => { cancelAnimationFrame(demo); if (ruhig) { w = ziel; return zeige(); } const von = w; let t0 = 0; const takt = t => { t0 ||= t; const k = Math.min(1, (t - t0) / 2600); w = von + (ziel - von) * k * k * (3 - 2 * k); zeige(); if (k < 1) demo = requestAnimationFrame(takt); }; demo = requestAnimationFrame(takt); };
  for (const b of document.querySelectorAll('#fest button')) b.onclick = () => { wahl(b.dataset.f); dreh(TAU); };
  const richtung = e => { const [x, y] = punkt(svg, e); return Math.atan2(y, x); };
  svg.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(demo); svg.setPointerCapture(e.pointerId); start = richtung(e); });
  svg.addEventListener('pointermove', e => { if (start === null) return; const r = richtung(e), d = Math.atan2(Math.sin(r - start), Math.cos(r - start)); start = r; w += d; zeige(); });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { start = null; });
  svg.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); cancelAnimationFrame(demo); w += d * TAU / 24; zeige(); } });
  wahl('ring'); einmal(svg, () => { if (!w) dreh(TAU); });
}
}
