// 3D-Teile: Roboterarm mit gerechneten Gelenken, Kugel, Getriebe und Studio. Jedes Teil gibt es zweimal: echt und als Zeichnung
const MASS = { schulter: 0.66, oben: 1.25, unten: 1.1, hand: 0.5, kugel: 0.13 }, HALT = 0.122; // HALT: halbe Öffnung der Finger, wenn sie die Kugel halten
const farbe = c => new THREE.Color(c).convertSRGBToLinear();
const stoff = (c, rauh, metall, lack = 0) => new THREE.MeshPhysicalMaterial({ color: farbe(c), roughness: rauh, metalness: metall, clearcoat: lack, clearcoatRoughness: 0.14 });
const STOFF = { rot: stoff('#d4000f', 0.34, 0.12, 1), dunkel: stoff('#3b3e45', 0.42, 0.55, 0.3), tief: stoff('#1f2126', 0.6, 0.2), stahl: stoff('#cdd0d6', 0.24, 0.92), weiss: stoff('#f4f4f5', 0.22, 0.02, 1), kabel: stoff('#131417', 0.7, 0) };

function teil(form, mat, eltern, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(form, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; eltern.add(m); return m; }
// Drehteil aus [Radius, Höhe]. Doppelte Punkte halten die Kanten scharf
function drehteil(punkte, achse = 'y', n = 56) { const g = new THREE.LatheGeometry(punkte.flatMap(([r, h]) => [new THREE.Vector2(r, h), new THREE.Vector2(r, h)]), n); if (achse === 'z') g.rotateX(Math.PI / 2); if (achse === 'x') g.rotateZ(-Math.PI / 2); return g; }
const walze = (r, l, achse = 'y', f = 0.014, n = 56) => drehteil([[0, -l / 2], [r - f, -l / 2], [r, -l / 2 + f], [r, l / 2 - f], [r - f, l / 2], [0, l / 2]], achse, n);
function platte(form, dicke, fase = 0.014, n = 40) { const g = new THREE.ExtrudeGeometry(form, { depth: dicke - 2 * fase, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelOffset: -fase, bevelSegments: 3, curveSegments: n }); g.translate(0, 0, fase - dicke / 2); return g; }
// Zwei Kreise mit gemeinsamen Tangenten, die Grundform aller Armglieder
function knochen(r1, r2, l) { const w = Math.acos((r1 - r2) / l), f = new THREE.Shape(); f.absarc(0, 0, r1, w, TAU - w, false); f.absarc(l, 0, r2, -w, w, false); f.closePath(); return f; }
const vieleck = punkte => { const f = new THREE.Shape(); punkte.forEach(([x, y], i) => i ? f.lineTo(x, y) : f.moveTo(x, y)); f.closePath(); return f; };
const schrauben = (n, r, eltern, setze) => { for (let i = 0; i < n; i++) { const w = i / n * TAU + 0.2; setze(Math.cos(w) * r, Math.sin(w) * r, eltern); } };

// Gelenkwinkel für einen Punkt: r Abstand, y Höhe, phi Neigung der Hand
function gelenke(r, y, phi) {
  const { schulter, oben: A, unten: B, hand } = MASS, x = r - hand * Math.cos(phi), h = y - schulter - hand * Math.sin(phi), d = Math.max(Math.abs(A - B) + 0.05, Math.min(A + B - 0.004, Math.hypot(x, h)));
  const ellbogen = -Math.acos(Math.max(-1, Math.min(1, (d * d - A * A - B * B) / (2 * A * B)))), s = Math.atan2(h, x) - Math.atan2(B * Math.sin(ellbogen), A + B * Math.cos(ellbogen));
  return { schulter: s, ellbogen, hand: phi - s - ellbogen };
}

function baueArm() {
  const arm = new THREE.Group(), { rot, dunkel, tief, stahl, weiss, kabel } = STOFF, gruppe = (e, x = 0, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, 0); e.add(g); return g; };
  // Fuß
  teil(drehteil([[0, 0], [0.62, 0], [0.62, 0.055], [0.6, 0.07], [0.48, 0.08], [0.45, 0.12], [0.4, 0.33], [0.4, 0.36], [0, 0.36]]), dunkel, arm);
  schrauben(10, 0.54, arm, (x, z, e) => teil(walze(0.027, 0.03, 'y', 0.006, 6), stahl, e, x, 0.085, z)); teil(walze(0.407, 0.026), stahl, arm, 0, 0.375, 0);
  // Achse 1: Drehkranz mit zwei Wangen
  const j1 = gruppe(arm, 0, 0.39), hs = MASS.schulter - 0.39;
  teil(drehteil([[0, 0], [0.4, 0], [0.42, 0.02], [0.42, 0.08], [0.39, 0.11], [0, 0.11]]), rot, j1);
  for (const v of [-1, 1]) { const w = teil(platte(knochen(0.235, 0.285, 0.21), 0.085, 0.018), rot, j1, 0, hs, v * 0.232); w.rotation.z = -Math.PI / 2; teil(walze(0.185, 0.1, 'z'), dunkel, j1, 0, hs, v * 0.315); teil(walze(0.105, 0.03, 'z'), stahl, j1, 0, hs, v * 0.375); schrauben(6, 0.147, j1, (x, y, e) => teil(walze(0.014, 0.018, 'z', 0.004, 6), stahl, e, x, hs + y, v * 0.368)); }
  // Achse 2: Oberarm
  const j2 = gruppe(j1, 0, hs), A = MASS.oben, B = MASS.unten;
  teil(platte(knochen(0.205, 0.165, A), 0.3, 0.03), rot, j2); teil(platte(knochen(0.098, 0.074, 0.74), 0.326, 0.01), tief, j2, 0.27, 0, 0); teil(walze(0.13, 0.345, 'z'), stahl, j2);
  for (const v of [-1, 1]) { const s = teil(platte(vieleck([[0, -0.011], [0.42, -0.011], [0.42, 0.011], [0, 0.011]]), 0.012, 0.002), weiss, j2, 0.43, 0, v * 0.166); s.userData.fein = true; }
  { const c = new THREE.CatmullRomCurve3([[-0.05, 0.2, 0], [0.2, 0.245, 0.02], [0.65, 0.235, 0.02], [1.05, 0.225, 0.02], [1.3, 0.24, 0.02]].map(p => new THREE.Vector3(...p))); teil(new THREE.TubeGeometry(c, 40, 0.024, 12), kabel, j2); for (const x of [0.35, 0.85]) teil(walze(0.036, 0.05, 'x', 0.006), stahl, j2, x, 0.238, 0.02); }
  // Achse 3: Unterarm
  const j3 = gruppe(j2, A);
  teil(walze(0.17, 0.5, 'z'), dunkel, j3); teil(walze(0.095, 0.54, 'z'), stahl, j3); for (const v of [-1, 1]) teil(platte(knochen(0.172, 0.12, 0.33), 0.075, 0.016), rot, j3, 0, 0, v * 0.2);
  teil(drehteil([[0, 0.225], [0.15, 0.225], [0.19, 0.265], [0.19, 0.4], [0.135, 0.64], [0.12, 0.88], [0.1, 0.9], [0, 0.9]], 'x'), rot, j3); teil(walze(0.128, 0.03, 'x', 0.006), stahl, j3, 0.865, 0, 0); teil(walze(0.112, 0.07, 'x'), dunkel, j3, 0.93, 0, 0);
  for (const v of [-1, 1]) { const w = teil(platte(knochen(0.082, 0.07, 0.15), 0.042, 0.008), dunkel, j3, B, 0, v * 0.092); w.rotation.z = Math.PI; }
  // Achse 5: Hand mit Greifer
  const j5 = gruppe(j3, B);
  teil(walze(0.07, 0.142, 'z', 0.008), stahl, j5); teil(walze(0.04, 0.24, 'z', 0.008), stahl, j5); teil(drehteil([[0, 0.05], [0.07, 0.05], [0.1, 0.08], [0.1, 0.13], [0, 0.13]], 'x'), dunkel, j5); teil(walze(0.104, 0.02, 'x', 0.004), rot, j5, 0.14, 0, 0); teil(platte(vieleck([[0.15, -0.17], [0.235, -0.17], [0.255, -0.15], [0.255, 0.15], [0.235, 0.17], [0.15, 0.17]]), 0.15, 0.012), tief, j5);
  const finger = [1, -1].map(v => { const g = new THREE.Group(); teil(platte(vieleck([[0.25, 0.012], [0.25, 0.075], [0.4, 0.075], [0.57, 0.04], [0.57, 0.012]].map(([x, y]) => [x, y * v])), 0.085, 0.006), stahl, g); teil(platte(vieleck([[0.41, 0], [0.56, 0], [0.56, 0.014 * v], [0.41, 0.014 * v]]), 0.07, 0.003), rot, g); j5.add(g); return g; });
  arm.gelenk = { j1, j2, j3, j5 }; arm.spitze = new THREE.Vector3(); arm.winkel = {};
  arm.stelle = q => { const w = arm.winkel = { drehung: q.dreh, ...gelenke(q.r, q.y, q.phi) }; j1.rotation.y = w.drehung; j2.rotation.z = w.schulter; j3.rotation.z = w.ellbogen; j5.rotation.z = w.hand; finger.forEach((f, i) => { f.position.y = (i ? -1 : 1) * q.g; }); arm.updateMatrixWorld(true); j5.localToWorld(arm.spitze.set(MASS.hand, 0, 0)); };
  return arm;
}

function baueKugel() { const k = new THREE.Group(); teil(new THREE.SphereGeometry(MASS.kugel, 48, 32), STOFF.weiss, k); const r = teil(new THREE.TorusGeometry(MASS.kugel - 0.001, 0.006, 10, 72), STOFF.rot, k); r.rotation.x = 1.25; r.userData.fein = true; return k; }
function baueSockel(h, r = 0.15) { return drehteil([[0, 0], [r * 1.5, 0], [r * 1.5, 0.03], [r * 0.62, 0.05], [r * 0.5, h - 0.07], [r * 0.8, h - 0.03], [r * 0.8, h], [r * 0.62, h], [r * 0.4, h - 0.03], [0, h - 0.03]]); }

// Planetengetriebe, liegt flach. zeige(sonne, auf): Drehwinkel des Sonnenrads und wie weit die Teile auseinandergezogen sind
function baueGetriebe() {
  const g = new THREE.Group(), m = 0.036, { rot, dunkel, stahl, tief } = STOFF, dick = 0.16, abstand = m * (RAD.sonne + RAD.planet) / 2, liegt = form => { form.rotateX(-Math.PI / 2); return form; }, loch = (f, r) => { const p = new THREE.Path(); p.absarc(0, 0, r, 0, TAU, true); f.holes.push(p); return f; };
  const kranz = new THREE.Shape(); kranz.absarc(0, 0, RAD.ring * m / 2 + m * 3.1, 0, TAU, false); kranz.holes.push(new THREE.Path(zahnkranz(RAD.ring, m, true).map(p => new THREE.Vector2(...p)).reverse()));
  const boden = teil(drehteil([[0, 0], [0.8, 0], [0.8, 0.04], [0.77, 0.06], [0, 0.06]]), tief, g), ring = teil(liegt(platte(kranz, dick, 0.008, 72)), dunkel, g);
  const sonne = new THREE.Group(), traeger = new THREE.Group(); g.add(sonne, traeger); teil(liegt(platte(loch(vieleck(zahnkranz(RAD.sonne, m)), 0.05), dick, 0.006)), stahl, sonne); teil(walze(0.1, 0.14), stahl, sonne, 0, 0.13, 0); teil(drehteil([[0.045, 0], [0.12, 0], [0.13, 0.05], [0.1, 0.05], [0.045, 0.02]]), stahl, sonne, 0, 0.2, 0);
  const planeten = [0, 1, 2].map(() => { const p = new THREE.Group(); teil(liegt(platte(loch(vieleck(zahnkranz(RAD.planet, m)), 0.075), dick, 0.006)), stahl, p); teil(drehteil([[0.04, -0.085], [0.074, -0.085], [0.074, 0.085], [0.04, 0.085]]), dunkel, p); g.add(p); return p; });
  { const s = new THREE.Shape(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + Math.PI / 2, x = abstand * Math.cos(a), y = abstand * Math.sin(a); s.absarc(x, y, 0.12, a - 1.25, a + 1.25, false); const b = a + TAU / 6; s.quadraticCurveTo(0.17 * Math.cos(b), 0.17 * Math.sin(b), ...[a + TAU / 3].flatMap(c => [abstand * Math.cos(c) + 0.12 * Math.cos(c - 1.25), abstand * Math.sin(c) + 0.12 * Math.sin(c - 1.25)])); } teil(liegt(platte(loch(s, 0.115), 0.045, 0.008)), rot, traeger); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + Math.PI / 2; teil(walze(0.037, 0.25), stahl, traeger, abstand * Math.cos(a), -0.09, -abstand * Math.sin(a)); teil(walze(0.06, 0.03, 'y', 0.006, 6), stahl, traeger, abstand * Math.cos(a), 0.035, -abstand * Math.sin(a)); } }
  g.zeige = (w, auf) => { const c = w * RAD.sonne / (RAD.sonne + RAD.ring), l = getriebelage(w, c), y = 0.06 + dick / 2, e = (von, bis) => { const t = Math.max(0, Math.min(1, (auf - von) / (bis - von))); return t * t * (3 - 2 * t); }; boden.position.y = 0; ring.position.y = y + 0.22 * e(0.6, 1); ring.rotation.y = l.ring; sonne.position.y = y + 0.98 * e(0.2, 0.75); sonne.rotation.y = w; planeten.forEach((p, i) => { p.position.set(abstand * Math.cos(l.planeten[i].ort), y + 0.56 * e(0.4, 0.9), -abstand * Math.sin(l.planeten[i].ort)); p.rotation.y = l.planeten[i].dreh; }); traeger.position.y = y + dick / 2 + 0.035 + 1.12 * e(0, 0.55); traeger.rotation.y = c; g.nabe = sonne.position.y + 0.235 + MASS.kugel * 0.72; };
  return g;
}

// Zeichnung: weiße Flächen verdecken, schwarze Kanten und ein kräftiger Umriss zeigen die Form
function zeichenbar(wurzel) {
  const linie = new THREE.LineBasicMaterial({ color: '#0c0c0e' }), flaeche = new THREE.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, toneMapped: false }), umriss = new THREE.MeshBasicMaterial({ color: '#0c0c0e', side: THREE.BackSide, toneMapped: false });
  umriss.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.0085;'); };
  const netze = [], striche = []; wurzel.traverse(o => { if (o.isMesh && !o.userData.ohne) netze.push(o); });
  for (const m of netze) { m.userData.echt = m.material; const k = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 24), linie); k.visible = false; m.add(k); striche.push(k); if (!m.userData.fein) { const u = new THREE.Mesh(m.geometry, umriss); u.visible = false; m.add(u); striche.push(u); } }
  return an => { for (const m of netze) m.material = an ? flaeche : m.userData.echt; for (const s of striche) s.visible = an; };
}

// Studio: dunkler Raum mit großen Lichtflächen, die sich im Lack spiegeln
function baueStudio(R, sc) {
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.98; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0); R.autoClear = false;
  const s = new THREE.Scene(), licht = (x, y, z, b, h, l) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(l, l, l * 1.02), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.1, 0.115), side: THREE.BackSide }))); licht(-9, 16, 7, 20, 2.2, 5); licht(9, 15, 2, 16, 1.4, 4); licht(-18, 5, 2, 3, 16, 3.2); licht(18, 6, 4, 2.4, 18, 3.4); licht(0, 4, 20, 14, 4, 0.8);
  const p = new THREE.PMREMGenerator(R); sc.environment = p.fromScene(s, 0.01).texture; p.dispose();
  const l1 = new THREE.DirectionalLight('#ffffff', 1.5), l2 = new THREE.DirectionalLight('#ffffff', 0.5); l1.position.set(-3.5, 7, 5); l2.position.set(5, 3, -4); l1.castShadow = true; l1.shadow.mapSize.set(2048, 2048); Object.assign(l1.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -2.4, near: 1, far: 16 }); l1.shadow.bias = -0.0006; l1.shadow.normalBias = 0.02; l1.shadow.radius = 4; sc.add(l1, l2, new THREE.AmbientLight('#ffffff', 0.16));
  // Lichtkreis am Boden und Schatten
  const bild = document.createElement('canvas'); bild.width = bild.height = 256; const c = bild.getContext('2d'), v = c.createRadialGradient(128, 128, 0, 128, 128, 128); v.addColorStop(0, 'rgba(255,255,255,.3)'); v.addColorStop(0.45, 'rgba(255,255,255,.11)'); v.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = v; c.fillRect(0, 0, 256, 256);
  const boden = new THREE.Group(), f = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bild), transparent: true, depthWrite: false, toneMapped: false })), sch = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.62 })); f.position.y = -0.004; sch.position.y = -0.002; sch.receiveShadow = true; for (const m of [f, sch]) { m.rotation.x = -Math.PI / 2; m.userData.ohne = true; boden.add(m); } sc.add(boden); return boden;
}
