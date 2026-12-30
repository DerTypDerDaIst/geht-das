// Die Geschichte beim Scrollen: Zeichnung und Modell, Rechnen, Zerlegen, Zeigen. Gezeichnet wird nur, wenn sich etwas ändert
{
const $ = i => document.getElementById(i), box = $('buehne'), schritte = [...document.querySelectorAll('.schritt')], texte = schritte.map(s => s.querySelector('.text')), teiler = $('teiler'), griff = $('griff');
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), stufe = (x, a, b) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, zahl = (x, n = 0) => x.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
const FELDER = ['dreh', 'r', 'y', 'phi', 'g'], mische = (a, b, t) => Object.fromEntries(FELDER.map(f => [f, mix(a[f], b[f], t)]));
const GX = 1.32, GZ = 0.9, VORN = 0.95; // Ort des Getriebes, Abstand der Ebene, in der die Kugel geführt wird

// Punkt vor dem Arm (x, y) wird zu einer Stellung: Der Arm dreht sich hin und neigt die Hand mit der Höhe
const greife = ([x, y]) => ({ dreh: -Math.atan2(VORN, x), r: Math.hypot(x, VORN), y, phi: mix(-1.05, 0.55, klemm((y - 0.3) / 2)), g: HALT });
// Liegt ein Punkt zu weit weg, kommt der nächste erreichbare zurück
const erreicht = p => { const q = greife(p); return Math.hypot(q.r - MASS.hand * Math.cos(q.phi), q.y - MASS.schulter - MASS.hand * Math.sin(q.phi)) <= MASS.oben + MASS.unten - 0.004; }, nahe = p => { if (erreicht(p)) return p; let a = 0, b = 1; const m = [1, 1.3], ort = t => [mix(m[0], p[0], t), mix(m[1], p[1], t)]; for (let i = 0; i < 18; i++) { const t = (a + b) / 2; if (erreicht(ort(t))) a = t; else b = t; } return ort(a); };

const start = async () => {
  const pause = () => new Promise(r => setTimeout(r)); let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { box.classList.add('ohne3d'); schau(0); return; }
  R.setPixelRatio(Math.min(2, devicePixelRatio)); R.domElement.setAttribute('aria-hidden', 'true'); $('leinwand').append(R.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60), boden = baueStudio(R, sc); await pause();
  const arm = baueArm(), kugel = baueKugel(); sc.add(arm, kugel); await pause(); const strich = [zeichenbar(arm), zeichenbar(kugel)]; await pause(); const getriebe = baueGetriebe(); getriebe.position.set(GX, 0, GZ); sc.add(getriebe); await pause();

  // Schild in der Hand: vorn das Projekt, hinten rot
  const BB = 1.42, BH = 0.8, brett = new THREE.Group(), bilder = [], mitte = MASS.hand - 0.07 + BH / 2; arm.gelenk.j5.add(brett); teil(new THREE.BoxGeometry(BH, 0.03, BB), STOFF.rot, brett, mitte, 0, 0);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(BB - 0.02, BH - 0.02), new THREE.MeshBasicMaterial({ toneMapped: false })); front.matrixAutoUpdate = false; front.matrix.makeBasis(V(0, 0, -1), V(1, 0, 0), V(0, -1, 0)).setPosition(mitte, -0.0165, 0); brett.add(front);
  const male = (p, foto) => {
    const c = document.createElement('canvas'), k = c.getContext('2d'), W = c.width = 1280, H = c.height = 712; k.fillStyle = '#fff'; k.fillRect(0, 0, W, H);
    if (foto) { const s = Math.max(W / foto.naturalWidth, (H - 180) / foto.naturalHeight), b = foto.naturalWidth * s, h = foto.naturalHeight * s; k.save(); k.beginPath(); k.rect(0, 180, W, H - 180); k.clip(); k.drawImage(foto, (W - b) / 2, 180 + (H - 180 - h) / 2, b, h); k.restore(); }
    else { k.strokeStyle = '#e10613'; k.lineWidth = 5; k.lineJoin = 'round'; k.beginPath(); kurve(p.name).forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo'](W / 2 + x * 205, 372 + y * 205)); k.stroke(); }
    k.fillStyle = '#0c0c0e'; k.textBaseline = 'alphabetic'; let g = 118, z; do { k.font = `800 ${g -= 4}px Archivo, sans-serif`; z = ['']; for (const wort of p.name.split(' ')) { const n = z.length - 1, neu = z[n] ? z[n] + ' ' + wort : wort; if (z[n] && k.measureText(neu).width > W - 400) z.push(wort); else z[n] = neu; } } while (g > 34 && (z.length > (g > 76 ? 1 : 2) || z.some(x => k.measureText(x).width > W - 400))); z.forEach((x, i) => k.fillText(x, 56, z.length > 1 ? 88 + i * g * 1.06 : 142)); k.font = '700 44px Archivo, sans-serif'; k.textAlign = 'right'; k.fillText(STUFEN[p.stufe][1], W - 56, 142);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t;
  };
  const alleBilder = () => SCHAU.forEach((p, i) => { bilder[i]?.dispose(); bilder[i] = male(p); if (p.bild) { const f = new Image(); f.onload = () => { try { const t = male(p, f); R.initTexture(t); bilder[i].dispose(); bilder[i] = t; weck(); } catch (e) { /* beim Öffnen per Doppelklick darf der Browser das Bild nicht ins 3D laden, dann bleibt das Zeichen */ } }; f.src = p.bild; } });
  brett.visible = SCHAU.length > 0; alleBilder(); document.fonts?.ready.then(() => { alleBilder(); weck(); });

  // ---- Zustand: Ziel und geglätteter Wert ----
  const N = Math.max(1, SCHAU.length), h = [0, 0, 0, 0, 0], hZ = [0, 0, 0, 0, 0]; let B = 1, H = 1, p = 0, ziel = 0, halb = 0.5, halbZ = 0.5, held = [0.35, 0.75], heldZ = [0.95, 1.8], zug = [1.25, 1.35], zugZ = [1.25, 1.35], radZ = 0, rad = 0, laeuft = false, vor = 0;
  const lies = () => { const y = scrollY; ziel = 0; schritte.forEach((s, i) => { const t = s.offsetTop, extra = s.offsetHeight - H; hZ[i] = extra > 8 ? klemm((y - t) / extra) : 0; if (i && y > t - H) ziel = i - 1 + klemm((y - t + H) / H); }); };

  // Stellung des Arms je Schritt
  const runden = () => { let s = 0; for (let k = 1; k < N; k++) s += stufe(h[4] * N, k - 0.3, k + 0.3); return s; };
  const POSE = [() => greife(held), () => ({ dreh: mix(-0.95, -0.5, h[1]), r: mix(1.45, 1.95, h[1]), y: mix(1.2, 1.75, h[1]), phi: mix(-0.5, -0.1, h[1]), g: HALT }), () => greife(zug),
    () => { const ab = { dreh: -Math.atan2(GZ, GX), r: Math.hypot(GX, GZ), y: nabe0, phi: -Math.PI / 2, g: HALT }, auf = { ...ab, g: HALT + 0.05 }, hoch = { ...auf, y: 1.35 }, fort = { dreh: -2.5, r: 1.15, y: 1.9, phi: 0.2, g: HALT }; const a = mische(ab, auf, stufe(h[3], 0.02, 0.1)), b = mische(a, hoch, stufe(h[3], 0.08, 0.24)); return mische(b, fort, stufe(h[3], 0.18, 0.48)); },
    () => ({ dreh: -Math.PI / 2 + 0.12 - TAU * runden(), r: 1.5, y: 0.92, phi: 1.62, g: 0.016 })];
  getriebe.zeige(0, 0); const nabe0 = getriebe.nabe;
  // Kamera je Schritt: Ort, Ziel, und wie viel Breite und Höhe der Welt ins Bild passen sollen
  const KAM = [[[0, 1.55, 8], [0, 1.28, 0], 2.5, 3.2], [[4.2, 2.3, 6.6], [0.55, 1.22, 0.2], 3.1, 2.9], [[1.6, 2.1, 8], [0.1, 1.24, 0.3], 3.2, 3], [[3.7, 2.9, 5.4], [GX, 0.8, GZ], 2.15, 2.25], [[4, 2.35, 7.4], [0.05, 1.08, 0.75], 2.5, 2.7]].map(([o, z, b, t]) => ({ o: V(...o), z: V(...z), b, t }));
  const TAN = Math.tan(14 * Math.PI / 180), abstand = (k, i) => { const hoch = B < 760, b = i ? hoch ? 0.94 : 0.56 : hoch ? 0.98 : 0.5, t = i ? hoch ? 0.52 : 0.88 : hoch ? H < 720 ? 0.6 : 0.7 : 0.94; return Math.max(k.t / (2 * TAN * t), k.b / (2 * TAN) * H / (B * b)); };

  const o = V(), z = V(), u = V(), pos = V(); let gezeigt = -1;
  const setze = (id, ort, stark, links) => { const el = $(id); if (stark < 0.01) { el.style.opacity = 0; return; } u.copy(ort).project(cam); const x = (u.x + 1) / 2 * B, y = (1 - u.y) / 2 * H, breit = el.firstElementChild.offsetWidth + (B < 760 ? 28 : 50); el.classList.toggle('links', links ? x > breit : x + breit > B); el.style.opacity = stark; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  const bild = () => {
    const hoch = B < 760, i = Math.min(3, Math.floor(p)), t = stufe(p - i, 0.04, 0.96), a = KAM[i], b = KAM[i + 1];
    // Kamera
    z.lerpVectors(a.z, b.z, t); o.lerpVectors(a.o.clone().sub(a.z).normalize(), b.o.clone().sub(b.z).normalize(), t).normalize().multiplyScalar(mix(abstand(a, i), abstand(b, i + 1), t)).add(z); cam.position.copy(o); cam.lookAt(z); cam.aspect = B / H; const s = stufe(p, 0.3, 1); cam.setViewOffset(B, H, hoch ? 0 : -s * B * 0.2, hoch ? mix(H * 0.055, H * 0.15, s) : 0, B, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // Arm, Kugel, Getriebe, Schild
    const q = mische(POSE[i](), POSE[i + 1](), t); if (p > 2 && p < 3) q.y += 0.75 * Math.sin(Math.PI * t) * (1 - t * 0.4); arm.stelle(q); const w = arm.winkel, dreh = rad + h[3] * 2.5 * TAU;
    const weg = 5.5 * (1 - stufe(p, 2.04, 2.62) + stufe(p, 3.04, 3.55)); getriebe.visible = weg < 5.4; getriebe.position.x = GX + weg; getriebe.zeige(dreh, stufe(h[3], 0.3, 0.72) * (1 - stufe(p, 3.05, 3.4)));
    const frei = p > 2.5 && h[3] > 0.02; kugel.visible = p < 3.6; if (frei) { kugel.position.set(GX + weg, getriebe.nabe, GZ); kugel.rotation.y = dreh; } else { kugel.position.copy(arm.spitze); kugel.rotation.y = w.drehung; }
    const zeigt = stufe(p, 3.3, 3.62); brett.visible = zeigt > 0.01 && SCHAU.length > 0; brett.scale.setScalar(Math.max(0.01, zeigt)); brett.position.x = MASS.hand * (1 - zeigt); const nr = klemm(Math.round(runden()), 0, N - 1); if (brett.visible && front.material.map !== bilder[nr]) { const neu = !front.material.map; front.material.map = bilder[nr]; if (neu) front.material.needsUpdate = true; } if (nr !== gezeigt) { gezeigt = nr; schau(nr); }
    // Zeichnung links, Modell rechts
    const grenze = p < 1 ? mix(halb, 1, stufe(p, 0.2, 0.92)) : 1 - stufe(h[1], 0.12, 0.88), g = klemm(grenze), x = Math.round(B * g); $('hellseite').style.clipPath = `inset(0 ${(100 - 100 * g).toFixed(2)}% 0 0)`;
    $('kopf').classList.toggle('klar', g === 0); teiler.style.transform = `translateX(${x}px)`; teiler.style.visibility = g > 0.001 && g < 0.999 ? '' : 'hidden'; const fass = 1 - stufe(p, 0.02, 0.16); teiler.firstElementChild.style.opacity = fass; teiler.style.pointerEvents = fass > 0.5 ? '' : 'none'; teiler.setAttribute('aria-valuenow', Math.round(100 * halb)); teiler.setAttribute('aria-valuetext', `${Math.round(100 * halb)} Prozent Zeichnung`);
    for (const e of farbtexte) e.el.style.setProperty('--k', (x - e.x).toFixed(1) + 'px');
    R.setScissorTest(true); R.setScissor(0, 0, B, H); R.clear();
    if (x > 0) { for (const f of strich) f(true); boden.visible = false; R.shadowMap.autoUpdate = false; R.setScissor(0, 0, x, H); R.render(sc, cam); for (const f of strich) f(false); boden.visible = true; R.shadowMap.autoUpdate = true; }
    if (x < B) { R.setScissor(x, 0, B - x, H); R.render(sc, cam); }
    // Texte und Beschriftungen
    texte.forEach((el, k) => { const v = (k ? stufe(p, k - 0.5, k - 0.12) : 1) * (k === 4 ? 1 : 1 - stufe(p, k + 0.08, k + 0.3)); el.style.opacity = v; el.classList.toggle('wach', v > 0.5); });
    const rechnet = stufe(p, 1.8, 1.97) * (1 - stufe(p, 2.03, 2.2)), grad = x => zahl(x * 180 / Math.PI) + '°', { j2, j3, j5 } = arm.gelenk; if (rechnet > 0.01) { $('m-dreh').querySelector('b').textContent = grad(-w.drehung); $('m-schulter').querySelector('b').textContent = grad(w.schulter); $('m-ellbogen').querySelector('b').textContent = grad(-w.ellbogen); $('m-hand').querySelector('b').textContent = grad(w.hand); }
    const linksrum = w.drehung < -Math.PI / 2; setze('m-dreh', pos.set(0.2, 0.42, 0.36), rechnet, linksrum); setze('m-schulter', j2.getWorldPosition(pos), rechnet, !linksrum); setze('m-ellbogen', j3.getWorldPosition(pos), rechnet, linksrum); setze('m-hand', j5.getWorldPosition(pos), rechnet, !linksrum);
    griff.style.visibility = rechnet > 0.5 ? 'visible' : 'hidden'; if (rechnet > 0.01) { u.copy(arm.spitze).project(cam); griff.style.transform = `translate(${((u.x + 1) / 2 * B).toFixed(1)}px,${((1 - u.y) / 2 * H).toFixed(1)}px)`; $('grenze').classList.toggle('an', !erreicht(zug)); }
    const offen = stufe(h[3], 0.55, 0.75) * (1 - stufe(p, 3.03, 3.15)); if (offen > 0.01) { $('m-sonne').querySelector('b').textContent = zahl(dreh / TAU, 1) + '×'; $('m-traeger').querySelector('b').textContent = zahl(dreh / TAU / 4, 1) + '×'; const hoehe = getriebe.nabe - 0.235 - MASS.kugel * 0.72; setze('m-traeger', pos.set(GX + 0.42, hoehe + 0.27, GZ), offen, false); setze('m-sonne', pos.set(GX - 0.16, hoehe, GZ + 0.14), offen, true); setze('m-planet', pos.set(GX + 0.6, 0.7, GZ), offen, false); setze('m-ring', pos.set(GX - 0.62, 0.34, GZ + 0.38), offen, true); } else for (const id of ['m-traeger', 'm-sonne', 'm-planet', 'm-ring']) $(id).style.opacity = 0;
    box.dataset.p = p.toFixed(2);
  };

  // ---- Takt: läuft nur, solange sich etwas bewegt ----
  let auftritt = ruhig ? 1 : 0, zaeh = 0, dichte = Math.min(2, devicePixelRatio); const takt = () => {
    const jetzt = performance.now(), dt = Math.min(120, vor ? jetzt - vor : 16); vor = jetzt; if (dt > 30 && dt < 120 && ++zaeh > 14 && dichte > 1) { zaeh = 0; dichte = Math.max(1, dichte - 0.5); R.setPixelRatio(dichte); R.setSize(B, H); } const f = ms => ruhig ? 1 : 1 - Math.exp(-dt / ms), nah = (a, b, k) => a.forEach((x, i) => { rest += Math.abs(b[i] - x); a[i] = x + (b[i] - x) * k; }); let rest = Math.abs(ziel - p); p += (ziel - p) * f(115); nah(h, hZ, f(115)); nah(held, heldZ, f(210)); nah(zug, zugZ, f(80)); rest += Math.abs(radZ - rad) + Math.abs(halbZ - halb); rad += (radZ - rad) * f(90); halb += (halbZ - halb) * f(auftritt < 1 ? 240 : 45);
    // Beim ersten Öffnen zuckt die Grenze einmal zur Seite: Sie lässt sich ziehen
    if (auftritt < 1) { auftritt = Math.min(1, auftritt + dt / 2600); if (!fasst && halbZ >= 0.4 && halbZ <= 0.6) halbZ = auftritt > 0.45 && auftritt < 0.62 ? 0.42 : auftritt < 0.8 && auftritt > 0.62 ? 0.56 : 0.5; rest += 1; }
    if (rest > 0.0012) { bild(); requestAnimationFrame(takt); } else { p = ziel; hZ.forEach((x, i) => { h[i] = x; }); held = [...heldZ]; zug = [...zugZ]; rad = radZ; halb = halbZ; bild(); laeuft = false; vor = 0; }
  };
  const weck = () => { if (!laeuft) { laeuft = true; requestAnimationFrame(takt); } };
  let farbtexte = [], fasst = false; const groesse = () => { B = box.clientWidth; H = box.clientHeight; if (!B || !H) return; R.setSize(B, H); farbtexte = [...document.querySelectorAll('.zweifarb')].map(el => ({ el, x: el.getBoundingClientRect().left })); lies(); weck(); };

  // ---- Eingaben ----
  const strahl = new THREE.Raycaster(), ebene = new THREE.Plane(V(0, 0, 1), -VORN), treffer = V(), welt = e => { const r = box.getBoundingClientRect(); strahl.setFromCamera({ x: (e.clientX - r.left) / B * 2 - 1, y: 1 - (e.clientY - r.top) / H * 2 }, cam); return strahl.ray.intersectPlane(ebene, treffer) && [klemm(treffer.x, -2.2, 2.2), klemm(treffer.y, 0.22, 2.75)]; };
  addEventListener('scroll', () => { const a = ziel, b = hZ.join(); lies(); if (a !== ziel || b !== hZ.join()) weck(); }, { passive: true });
  const folge = e => { if (ziel > 0.5 || fasst || e.target.closest?.('a,button,#kopf')) return; const w = welt(e); if (w) { heldZ = [klemm(w[0], -1.6, 1.6), klemm(w[1], 0.45, 2.35)]; weck(); } };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') folge(e); }, { passive: true }); $('fahrt').addEventListener('click', folge);
  const halte = (el, beginn, zieh, ende) => { el.addEventListener('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); beginn(e); const m = f => zieh(f), u = () => { el.removeEventListener('pointermove', m); ende?.(); }; el.addEventListener('pointermove', m); el.addEventListener('pointerup', u, { once: true }); el.addEventListener('pointercancel', u, { once: true }); }); };
  halte(teiler, () => { fasst = true; auftritt = 1; }, e => { halbZ = klemm(e.clientX / B, 0.04, 0.96); weck(); }, () => { setTimeout(() => { fasst = false; }, 60); });
  teiler.addEventListener('keydown', e => { const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key]; if (d) { e.preventDefault(); auftritt = 1; halbZ = klemm(halbZ + d, 0.04, 0.96); weck(); } });
  let versatz = [0, 0]; halte(griff, e => { const w = welt(e); versatz = w ? [arm.spitze.x - w[0], arm.spitze.y - w[1]] : [0, 0]; }, e => { const w = welt(e); if (w) { zugZ = [w[0] + versatz[0], Math.max(0.2, w[1] + versatz[1])]; weck(); } }, () => { zugZ = nahe(zugZ); weck(); });
  griff.addEventListener('keydown', e => { const d = { ArrowRight: [0.12, 0], ArrowLeft: [-0.12, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (d) { e.preventDefault(); zugZ = nahe([klemm(zugZ[0] + d[0], -2, 2), klemm(zugZ[1] + d[1], 0.2, 2.6)]); weck(); } });
  let alt = null; box.addEventListener('pointerdown', e => { if (ziel > 2.6 && ziel < 3.4 && !e.button) alt = [e.clientX, radZ]; }); addEventListener('pointermove', e => { if (alt) { radZ = alt[1] + (e.clientX - alt[0]) * 0.022; weck(); } }, { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { alt = null; });
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); }); R.domElement.addEventListener('webglcontextrestored', weck);

  groesse(); p = ziel; hZ.forEach((x, i) => { h[i] = x; }); if (ruhig) held = [...heldZ]; new ResizeObserver(groesse).observe(box); document.fonts?.ready.then(groesse);
  getriebe.visible = brett.visible = true; R.compile(sc, cam); await pause(); bild(); box.classList.add('da');
};
// Name und Satz zum Schild
function schau(i) { const p = SCHAU[i], f = $('schau'); if (!p) { f.hidden = true; return; } $('schau-name').textContent = p.name; $('schau-kurz').textContent = p.kurz || ''; $('schau-nr').textContent = `${i + 1} von ${SCHAU.length}`; $('schau-link').href = p.seite || '#' + p.id; $('schau-link').textContent = p.seite ? 'Zum Projekt' : 'Mehr dazu'; f.classList.remove('neu'); void f.offsetWidth; f.classList.add('neu'); }
requestAnimationFrame(() => setTimeout(start));
}
