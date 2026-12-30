// Baut die Vorderachse als bewegtes 3D-Modell im Stil eines CAD-Blatts. Maße aus physik.js, Formen von Radträger, Nabe und Haltern frei gezeichnet
const V = (...a) => new THREE.Vector3(...a), farbe = c => new THREE.Color(c).convertSRGBToLinear();
const mat = (c, r = 0.55, m = 0.1, o = 1) => new THREE.MeshStandardMaterial({ color: farbe(c), roughness: r, metalness: m, side: THREE.DoubleSide, transparent: o < 1, opacity: o, depthWrite: o === 1, envMapIntensity: 0.7 });
const bildTextur = (b, h, malen) => { const c = document.createElement('canvas'); c.width = b; c.height = h; malen(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
const CAD = { arm: '#8d8375', guss: '#5d6388', dunkel: '#4c5058', stahl: '#c3c8cf', feder: '#e39a12', daempfer: '#2478d8', bock: '#6faa3c' };
// Kugelmaske: Alles, was weiter als uKugel.w von der Mitte entfernt ist, wird nicht gezeichnet. So blendet die Achse sauber ein und aus
const maske = (m, uni) => { m.customProgramCacheKey = () => 'achse'; m.onBeforeCompile = s => { s.uniforms.uKugel = uni; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWo=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = ('uniform vec4 uKugel;varying vec3 vWo;\n' + s.fragmentShader).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat ab=uKugel.w-distance(vWo,uKugel.xyz);if(ab<0.)discard;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor*=smoothstep(0.,.3,ab);'); }; return m; };
function strebe(eltern, stoff, breit, dick, rund = 20) { // Rohr oder Tropfenprofil zwischen zwei Punkten
  const m = new THREE.Mesh(typeof rund === 'number' ? new THREE.CylinderGeometry(1, 1, 1, rund) : rund, stoff); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; eltern.add(m);
  const d = V(), c = V(), n = V(), o = V();
  m.setze = (a, b) => { d.subVectors(b, a); const l = d.length(); d.divideScalar(l); c.set(1, 0, 0).addScaledVector(d, -d.x); if (c.lengthSq() < 1e-6) c.set(0, 1, 0); c.normalize(); n.crossVectors(c, d); o.addVectors(a, b).multiplyScalar(0.5);
    m.matrix.makeBasis(c.clone().multiplyScalar(breit), d.clone().multiplyScalar(l), n.clone().multiplyScalar(dick)).setPosition(o); m.matrixWorldNeedsUpdate = true; };
  return m;
}
const lenkerForm = () => new THREE.LatheGeometry([[0.55, -0.5], [0.6, -0.44], [1, -0.34], [1.05, 0], [1, 0.36], [0.62, 0.45], [0.55, 0.5]].map(q => new THREE.Vector2(...q)), 24); // schlank an den Enden, breit in der Mitte
const auge = (r, h) => { const f = new THREE.Shape(); f.absarc(0, 0, r, 0, 6.2832); const l = new THREE.Path(); l.absarc(0, 0, r * 0.55, 0, 6.2832, true); f.holes.push(l); return new THREE.ExtrudeGeometry(f, { depth: h, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 1, curveSegments: 28 }).translate(0, 0, -h / 2); };
function traeger(U) { // Radträger im Querschnitt [y, z] von der Radmitte aus, mit Durchbrüchen
  const n = q => [q[0] - U.rad[0], q[1] - U.rad[1]], u = n(U.LO), o = n(U.UO), f = new THREE.Shape(), p = [[o[0] - 0.018, o[1] + 0.022], [o[0] + 0.04, o[1] + 0.03], [-0.085, 0.085], [-0.055, 0.07], [-0.055, -0.07], [-0.085, -0.085], [u[0] + 0.045, u[1] - 0.03], [u[0] - 0.018, u[1] - 0.022], [u[0] + 0.006, u[1] + 0.03], [-0.118, 0], [o[0] + 0.006, o[1] - 0.03]];
  f.moveTo(...p[0]); p.slice(1).forEach(q => f.lineTo(...q)); f.closePath(); const loch = l => { const h = new THREE.Path(); h.moveTo(...l[0]); l.slice(1).forEach(q => h.lineTo(...q)); h.closePath(); f.holes.push(h); };
  loch([[-0.1, 0.012], [-0.072, 0.012], [-0.072, 0.062], [-0.112, 0.075]]); loch([[-0.1, -0.012], [-0.112, -0.055], [-0.072, -0.055], [-0.072, -0.012]]); return f;
}
function baueFahrwerk(art, ton) {
  const A = new THREE.Group(), kugel = { value: new THREE.Vector4(0, 0, 0.325, 9) }, g = GEO[art], U = g.arme || GEO.gemeinsam, zug = g.typ === 'pull', eigen = art === 'eigen'; A.rotation.order = 'YXZ';
  const S_ = { arm: mat(CAD.arm, 0.5, 0.25), guss: mat(CAD.guss, 0.38, 0.55), dun: mat(CAD.dunkel, 0.4, 0.6), stahl: mat(CAD.stahl, 0.25, 0.8), feder: mat(CAD.feder, 0.35, 0.25), daem: mat(CAD.daempfer, 0.35, 0.2), bock: mat(CAD.bock, 0.5, 0.15), st: mat(ton, 0.35, 0.15), reifen: mat('#8d9198', 0.9, 0, 0.13), planke: mat('#7d6a4f', 0.9, 0) };
  const M = (geo, st, el = A) => { const m = new THREE.Mesh(geo, st); m.castShadow = m.receiveShadow = true; el.add(m); return m; }, ecken = [], reifen = [], platten = [];
  const lenker = lenkerForm(), ringG = auge(0.021, 0.02), gross = auge(0.026, 0.028);
  for (const s of [-1, 1]) {
    const e = { s, l: [], ringe: [] }, r = e.r = new THREE.Group(); r.rotation.order = 'ZXY'; A.add(r);
    const tr = new THREE.ExtrudeGeometry(traeger(U), { depth: 0.07, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }); tr.translate(0, 0, -0.035); // Form in y und z, Dicke in x
    const T = M(tr, S_.guss, r); T.matrixAutoUpdate = false; T.matrix.makeBasis(V(0, s, 0), V(0, 0, 1), V(1, 0, 0));
    // Lagerring, Mitnehmerkranz und Radnabe
    const dreht = new THREE.Group(); r.add(dreht); e.dre = dreht; const rund = (p, st, el = dreht, n = 48) => M(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), st, el);
    rund([[0.06, -0.085], [0.1, -0.085], [0.104, -0.045], [0.06, -0.045]].map(([a, y]) => [a, s * y]), S_.guss, r); rund([[0.05, -0.04], [0.092, -0.04], [0.092, -0.022], [0.05, -0.022]].map(([a, y]) => [a, s * y]), S_.dun);
    for (let i = 0; i < 20; i++) { const w = i / 20 * 6.2832, z = M(new THREE.BoxGeometry(0.014, 0.024, 0.016), S_.dun, dreht); z.position.set(0.096 * Math.cos(w), -s * 0.031, 0.096 * Math.sin(w)); z.rotation.y = -w; }
    rund([[0.06, -0.022], [0.056, 0.01], [0.04, 0.03], [0.036, 0.066], [0.043, 0.068], [0.043, 0.08], [0.036, 0.082], [0.036, 0.11], [0.02, 0.11], [0.02, 0.06]].map(([a, y]) => [a, s * y]), S_.dun); rund([[0.02, 0.108], [0.034, 0.108], [0.034, 0.12], [0.02, 0.12]].map(([a, y]) => [a, s * y]), S_.stahl, dreht, 24);
    const re = rund([[0.232, -0.13], [0.3, -0.142], [0.347, -0.12], [0.355, -0.06], [0.355, 0.06], [0.347, 0.12], [0.3, 0.142], [0.232, 0.13]], S_.reifen, dreht, 64); re.castShadow = false; reifen.push(re);
    const pl = M(new THREE.BoxGeometry(0.42, 0.3, 0.02), mat('#d9d6cf', 0.9, 0)); platten.push(pl);
    // Querlenker mit Augen, Spurstange, Stange zum Umlenkhebel
    for (const [I, O] of [['UI', 'UO'], ['LI', 'LO']]) { for (const dx of [-0.2, 0.32]) { const i = V(dx, s * U[I][0], U[I][1]); e.l.push([strebe(A, S_.arm, 0.027, 0.0105, lenker), i, O]); M(ringG, S_.arm).position.copy(i); M(new THREE.CylinderGeometry(0.009, 0.009, 0.058, 16).rotateX(Math.PI / 2), S_.stahl).position.copy(i); for (const z of [-0.024, 0.024]) M(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 20).rotateX(Math.PI / 2), S_.bock).position.set(i.x, i.y, i.z + z); }
      e.ringe.push([M(gross, S_.arm), O]); }
    e.spur = strebe(A, S_.arm, 0.016, 0.0075, lenker); e.spurI = M(ringG, S_.stahl); e.spurI.position.set(-0.15, s * 0.165, 0.33); e.spurA = M(ringG, S_.stahl);
    e.st = strebe(A, S_.st, 0.0135, 0.0105); e.gab = strebe(A, S_.stahl, 0.017, 0.012); e.gelenk = [0, 1].map(() => M(new THREE.CylinderGeometry(0.017, 0.017, 0.022, 24).rotateZ(Math.PI / 2), S_.stahl));
    // Umlenkhebel aus zwei Platten, Drehstab nach hinten, Drehdämpfer davor, Lagerböcke
    const h = e.h = new THREE.Group(), rel = q => [s * (q[0] - g.P[0]), q[1] - g.P[1]], a = rel(g.pin), b = rel(g.heb), kreis = ([y, z], r) => Array.from({ length: 28 }, (_, i) => [y + r * Math.cos(i / 28 * 6.2832), z + r * Math.sin(i / 28 * 6.2832)]);
    const pkt = [...kreis([0, 0], 0.023), ...kreis(a, 0.014), ...kreis(b, 0.014)].sort((p, q) => p[0] - q[0] || p[1] - q[1]), kr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), halb = l => { const o = []; for (const q of l) { while (o.length > 1 && kr(o[o.length - 2], o[o.length - 1], q) <= 0) o.pop(); o.push(q); } o.pop(); return o; }, um = [...halb(pkt), ...halb([...pkt].reverse())];
    const f = new THREE.Shape(); um.forEach((q, i) => i ? f.lineTo(...q) : f.moveTo(...q)); f.closePath();
    for (const dx of [-0.024, 0.014]) { const m = M(new THREE.ExtrudeGeometry(f, { depth: 0.01, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 1 }), S_.dun, h); m.matrixAutoUpdate = false; m.matrix.makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)).setPosition(dx, 0, 0); }
    for (const p of [a, b]) { strebe(h, S_.stahl, 0.006, 0.006).setze(V(-0.034, ...p), V(0.034, ...p)); for (const x of [-0.034, 0.028]) strebe(h, S_.stahl, 0.011, 0.011, 6).setze(V(x, ...p), V(x + 0.007, ...p)); }
    h.position.set(0, s * g.P[0], g.P[1]); A.add(h); const P = x => V(x, s * g.P[0], g.P[1]); strebe(h, S_.stahl, 0.013, 0.013).setze(V(-0.05, 0, 0), V(0.05, 0, 0));
    e.stab = strebe(A, S_.feder, 0.011, 0.011); e.stab.setze(P(0.03), P(0.52)); strebe(A, S_.daem, 0.034, 0.034, 32).setze(P(-0.165), P(-0.06)); strebe(A, S_.stahl, 0.036, 0.036, 32).setze(P(-0.07), P(-0.058)); strebe(A, S_.dun, 0.037, 0.037, 32).setze(P(-0.172), P(-0.162));
    for (const x of [-0.045, 0.036]) strebe(A, S_.bock, 0.027, 0.027, 32).setze(P(x), P(x + 0.009)); strebe(A, S_.bock, 0.026, 0.026, 6).setze(P(0.505), P(0.53));
    ecken.push(e);
  }
  const rack = [strebe(A, S_.stahl, 0.016, 0.016)]; rack[0].setze(V(-0.15, -0.165, 0.33), V(-0.15, 0.165, 0.33)); // Zahnstange der Lenkung
  for (const y of [-0.1, 0.1]) { const b = strebe(A, S_.bock, 0.027, 0.027, 32); b.setze(V(-0.15, y - 0.012, 0.33), V(-0.15, y + 0.012, 0.33)); rack.push(b); }
  const planke = M(new THREE.BoxGeometry(0.5, 0.3, 0.012), S_.planke); planke.position.set(0.55, 0, 0.041); // Vorderkante des Unterbodens, dort wird der Bodenabstand gemessen
  // Querfeder zwischen den Umlenkhebeln: eigene Stoffe, damit sie sich allein heben und ausblenden lässt
  const F_ = { feder: S_.feder.clone(), stahl: S_.stahl.clone(), dun: S_.dun.clone() }, vorher = new Set(A.children);
  const R = eigen ? AF.D / 2 : 0.027, wi = eigen ? g.wind : 7, W = []; for (let i = 0; i <= 200; i++) { const w = i / 200 * wi * 2 * Math.PI + (eigen ? 1.1 : 0); W.push(V(R * Math.cos(w), i / 200 - 0.5, R * Math.sin(w))); }
  const spirale = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(W), 340, eigen ? 0.00525 : 0.0055, 12), F_.feder), kern = strebe(A, F_.stahl, eigen ? R - 0.009 : 0.011, eigen ? R - 0.009 : 0.011, 32);
  if (eigen) for (const i of [1, 2]) { const x = new THREE.Mesh(spirale.geometry, spirale.material); x.rotation.y = i * 2.0944; spirale.add(x); }
  const huelse = eigen && strebe(A, mat('#8fd0da', 0.15, 0.1, 0.22), R + 0.01, R + 0.01, 40); if (huelse) huelse.castShadow = false;
  const enden = [0, 1].map(i => { const e = new THREE.Group(), r = eigen ? R + 0.013 : 0.034; M(new THREE.CylinderGeometry(r, r, 0.01, 36), F_.dun, e); A.add(e); return e; });
  const zapfen = [0, 1].map(() => strebe(A, F_.stahl, 0.009, 0.009));
  const federteile = A.children.filter(c => !vorher.has(c)); A.versatz = V(0, 0, 0); // Verschiebung der Querfeder beim Tausch
  A.federstoff = F_.feder; A.feder = k => { for (const t of federteile) t.visible = k > 0.01; for (const m of Object.values(F_)) { m.transparent = k < 1; m.opacity = k; } };
  A.nurFeder = an => { for (const c of A.children) if (!federteile.includes(c)) c.visible = !an; };
  const lenkung = [...rack, ...ecken.flatMap(e => [e.spur, e.spurI, e.spurA])]; A.lenkung = an => lenkung.forEach(m => m.visible = an);
  const stoffe = new Set(); A.traverse(o => { if (o.isMesh) stoffe.add(o.material); }); for (const m of stoffe) { m.userData.hell = m.color.clone(); maske(m, kugel); }
  A.maske = (r, z = 0.325) => { kugel.value.set(0, 0, z, r); A.visible = r > 0.001; };
  A.ton_ = k => { const d = farbe('#151518'); for (const m of stoffe) if (!Object.values(F_).includes(m)) m.color.copy(d).lerp(m.userData.hell, k); }; // im Auto schwarz, freigestellt hell
  A.reifen = an => reifen.forEach(r => r.visible = an);
  A.stelle = (hub, dreher, lenkung, auf, strasse, lage) => {
    const heb = [];
    ecken.forEach((e, i) => {
      const S = bei(art, hub[i]), p = ([y, z], dx = 0) => V(dx, e.s * y, z), O = { LO: p(S.LO), UO: p(S.UO) };
      e.r.position.copy(p(S.rad)); e.r.rotation.x = e.s * S.sturz; e.r.rotation.z = lenkung; e.dre.rotation.y = -dreher;
      e.l.forEach(([m, a, o]) => m.setze(a, O[o])); e.ringe.forEach(([m, o]) => m.position.copy(O[o]));
      const t1 = V(-0.15, -e.s * 0.16, -0.037).applyEuler(e.r.rotation).add(e.r.position); e.spur.setze(V(-0.15, e.s * 0.165, 0.33), t1); e.spurA.position.copy(t1);
      const a = p(S.aussen), b = p(S.pin), k = b.clone().lerp(a, 0.09); e.st.setze(a, k); e.gab.setze(k, b); e.gelenk[0].position.copy(a); e.gelenk[1].position.copy(b);
      e.h.rotation.x = e.s * S.hebel; heb.push(p(dreh(g.heb, g.P, S.hebel)));
      platten[i].position.copy(V(0, e.s * S.auf, 0).applyMatrix4(lage)); platten[i].position.z = strasse[i] - 0.012; platten[i].position.applyMatrix4(lage.clone().invert()); platten[i].quaternion.copy(A.quaternion).invert();
    });
    for (const h of heb) h.add(A.versatz);
    const w = heb[0].clone().sub(heb[1]).normalize(), an = eigen ? 0.03 : 0.035, [h0, h1] = heb, i0 = h0.clone().addScaledVector(w, -an), i1 = h1.clone().addScaledVector(w, an), dw = Math.atan2(h1.z - h0.z, h1.y - h0.y);
    kern.setze(i0, i1); spirale.position.addVectors(i0, i1).multiplyScalar(0.5); if (eigen) { const l = i0.distanceTo(i1), m0 = spirale.position; A.l0 = A.l0 || l; const L = 2 * A.l0 - l; i0.copy(m0).addScaledVector(w, L / 2); i1.copy(m0).addScaledVector(w, -L / 2); } spirale.scale.y = i0.distanceTo(i1); spirale.rotation.x = dw; if (huelse) { kern.setze(h0, i1); huelse.setze(i0, h1); }
    enden.forEach((e, i) => { e.position.copy(i ? i1 : i0); e.rotation.x = dw; e.rotation.y = i ? auf : 0; }); zapfen[0].setze(h0, i0); zapfen[1].setze(h1, i1);
    const S = bei(art, hub[0]), S1 = bei(art, hub[1]), m = (a, b, f, dx = 0, s = 1) => V(dx, s * (a[0] + (b[0] - a[0]) * f), a[1] + (b[1] - a[1]) * f);
    A.marken = [['Oberer Querlenker', m(U.UI, S.UO, 0.5, -0.1, -1), 1], [eigen ? 'Aufdreh-Feder' : 'Querfeder', spirale.position.clone(), 1], ['Radträger', m(S1.LO, S1.UO, 0.75), 1], ['Unterer Querlenker', m(U.LI, S.LO, 0.55, -0.09, -1), 0], ['Umlenkhebel', m(g.P, dreh(g.heb, g.P, S.hebel), 0.45, -0.024, -1), 0], [zug ? 'Zugstange' : 'Druckstange', m(S1.aussen, S1.pin, 0.4), 0], ['Drehstab', V(0.42, g.P[0], g.P[1]), 1], ['Drehdämpfer', V(-0.15, g.P[0], g.P[1]), 0], ['Spurstange', V(-0.15, 0.45, 0.32), 0]];
  };
  return A;
}
