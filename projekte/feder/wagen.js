// Baut das ganze F1-Auto von 2026 um die Vorderachse aus achse.js. Frei gezeichnete Form nach den Maßen der Regeln, kein echtes Team.
// x nach hinten, y nach rechts, z nach oben, alles in Metern. Die Lackierung wird von oben und von der Seite auf die Form projiziert.
function baueWagen(lack, akzent) {
  const W = new THREE.Group(), haut = new THREE.Group(), netz = new THREE.Group(), rad = new THREE.Group(); W.add(haut, netz, rad);
  const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
  const textur = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  const cOben = leinwand(2048, 1024), cSeite = leinwand(2048, 1024), tOben = textur(cOben), tSeite = textur(cSeite);
  // uSchnitt: alles vor dieser Stelle ist weggeschnitten, dort bleibt nur das Gitter stehen
  const uni = W.uni = { uSchnitt: { value: -9 }, uOben: { value: tOben }, uSeite: { value: tSeite } };
  const schnitt = (m, art) => {
    m.customProgramCacheKey = () => 'auto-' + art;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWo;' + (art === 'lack' ? 'varying vec3 vLo;varying vec3 vLn;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvWo=(modelMatrix*vec4(position,1.)).xyz;' + (art === 'lack' ? 'vLo=position;vLn=normal;' : ''));
      let f = 'uniform float uSchnitt;varying vec3 vWo;' + (art === 'lack' ? 'uniform sampler2D uOben;uniform sampler2D uSeite;varying vec3 vLo;varying vec3 vLn;' : '') + '\n' + s.fragmentShader;
      f = f.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vWo.x' + (art === 'linie' ? '>' : '<') + 'uSchnitt)discard;');
      if (art === 'lack') f = f.replace('#include <map_fragment>', 'vec4 lo=sRGBToLinear(texture2D(uOben,vec2((vLo.x+1.3)/5.6,.5-vLo.y*.5)));vec4 ls=sRGBToLinear(texture2D(uSeite,vec2((vLo.x+1.3)/5.6,clamp(vLo.z/1.1,.004,.996)*.5+((gl_FrontFacing?vLn.y:-vLn.y)<0.?.5:0.))));diffuseColor.rgb*=mix(ls.rgb,lo.rgb,smoothstep(.55,.75,abs(normalize(vLn).z)));');
      if (art !== 'linie') f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.55,.5)*1.6*(1.-smoothstep(0.,.035,vWo.x-uSchnitt));');
      s.fragmentShader = f;
    };
    return m;
  };
  const phys = (c, r, m, cc = 0, name = '', art = 'glatt') => { const s = schnitt(new THREE.MeshPhysicalMaterial({ color: farbe(c), roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: 0.05, side: THREE.DoubleSide, envMapIntensity: 1.1 }), art); s.userData.name = name; s.userData.lack = art === 'lack'; return s; };
  const rot = phys('#ffffff', 0.3, 0.12, 1, 'lack', 'lack'), rotG = phys(lack, 0.3, 0.12, 1, 'rot'), carbon = phys('#101013', 0.42, 0.15, 0.5, 'carbon'), schwarz = phys('#050506', 0.6, 0.1, 0.2, 'schwarz'), weiss = phys('#f4f4f2', 0.28, 0.03, 1, 'weiss'), gummi = phys('#18181b', 0.84, 0, 0, 'gummi'), felge = phys('#2b2c31', 0.3, 0.85, 0.4, 'felge'), rand = phys(akzent, 0.4, 0.1, 0.3, 'rand'), polster = phys('#1b1c20', 0.9, 0, 0, 'polster'), glas = phys('#0b0d12', 0.08, 0.2, 1, 'glas'), alu = phys('#b9bdc4', 0.28, 0.85, 0.2, 'alu');
  const linie = schnitt(new THREE.LineBasicMaterial({ color: farbe('#ffffff'), transparent: true, opacity: 0, depthWrite: false }), 'linie');
  const M = (g, s, el = haut) => { const m = new THREE.Mesh(g, s); el.add(m); return m; };
  const mitte = (a, b) => (a + b) / 2, cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const netzAus = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };

  // ---- Lackierung -------------------------------------------------------------------------------------------------
  const male = () => {
    const ROT = lack, SW = '#0b0b0d', WS = '#f2f2ef', FUGE = 'rgba(40,0,3,.55)';
    const k = cOben.getContext('2d'), mx = 2048 / 5.6; k.setTransform(1, 0, 0, 1, 0, 0); k.fillStyle = ROT; k.fillRect(0, 0, 2048, 1024); k.setTransform(mx, 0, 0, 512, 1.3 * mx, 512);
    const pfad = (c, q) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); }, zug = (c, q, b, f) => { pfad(c, q); c.lineWidth = b; c.strokeStyle = f; c.stroke(); };
    // Schwarzer Rücken von der Nasenspitze bis ins Cockpit, weiße Linien daneben
    for (const [w, f] of [[0.011, WS], [0, SW]]) { pfad(k, [[-1.02, -0.012 - w], [-0.4, -0.03 - w], [0.5, -0.075 - w], [1.12, -0.15 - w], [1.12, 0.15 + w], [0.5, 0.075 + w], [-0.4, 0.03 + w], [-1.02, 0.012 + w]]); k.closePath(); k.fillStyle = f; k.fill(); }
    // Fugen, Schrauben, Kühlschlitze
    for (const x of [-0.42, 0.34]) zug(k, [[x, -0.3], [x, 0.3]], 0.004, FUGE);
    k.fillStyle = 'rgba(30,0,2,.6)'; for (const x of [-0.445, -0.395, 0.315, 0.365]) for (const y of [-0.13, -0.1, 0.1, 0.13]) { k.beginPath(); k.ellipse(x, y, 0.005, 0.005, 0, 0, 7); k.fill(); }
    for (const s of [-1, 1]) {
      zug(k, [[1.24, s * 0.3], [1.24, s * 0.72]], 0.004, FUGE); zug(k, [[1.24, s * 0.33], [1.95, s * 0.335], [2.7, s * 0.25], [3.1, s * 0.18]], 0.004, FUGE);
      for (let i = 0; i < 8; i++) { const x = 1.98 + i * 0.062, y = 0.43 - i * 0.012, h = 0.085 - i * 0.004; k.fillStyle = '#070708'; k.beginPath(); k.moveTo(x, s * (y - h)); k.quadraticCurveTo(x + 0.03, s * y, x + 0.012, s * (y + h)); k.lineTo(x + 0.034, s * (y + h * 0.96)); k.quadraticCurveTo(x + 0.055, s * y, x + 0.024, s * (y - h)); k.closePath(); k.fill(); }
      // Spitzen des Frontflügels
      k.fillStyle = WS; pfad(k, [[-1.2, s * 0.66], [-0.6, s * 0.7], [-0.6, s * 0.715], [-1.2, s * 0.675]]); k.fill(); k.fillStyle = SW; pfad(k, [[-1.2, s * 0.675], [-0.6, s * 0.715], [-0.6, s], [-1.2, s]]); k.fill();
    }
    // Schrift auf dem Heckflügel, von oben und von hinten lesbar
    const schrift = (c, t, x, y, h, dreh, spiegel, f, breit = 1.12, art = 900) => { c.save(); c.translate(x, y); c.rotate(dreh); c.scale(spiegel * h / 100, -h / 100); c.transform(breit, 0, -0.16, 1, 0, 0); c.font = `${art} 100px Archivo, "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, 0, 4); c.restore(); };
    schrift(k, 'UNWIND', 4.0, 0, 0.105, Math.PI / 2, 1, WS, 1.4);
    zug(k, [[3.9, -0.6], [3.9, 0.6]], 0.004, FUGE);
    // Seiten: oben im Bild die linke, unten die rechte
    const c = cSeite.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = ROT; c.fillRect(0, 0, 2048, 1024);
    [[512, 1], [1024, -1]].forEach(([unten, sp]) => {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, unten - 512, 2048, 512); c.clip(); c.setTransform(mx, 0, 0, -512 / 1.1, 1.3 * mx, unten);
      const G = [[-1.3, 0.135], [-0.9, 0.185], [-0.45, 0.245], [0.1, 0.3], [0.62, 0.345], [1.1, 0.452], [1.24, 0.452], [1.6, 0.4], [2.1, 0.355], [2.6, 0.27], [3.1, 0.2], [3.4, 0.17], [4.3, 0.17]], hoch = d => G.map(([x, z]) => [x, z + d]);
      pfad(c, [...hoch(0.02), [4.3, 0], [-1.3, 0]]); c.fillStyle = WS; c.fill(); pfad(c, [...hoch(0.012), [4.3, 0], [-1.3, 0]]); c.fillStyle = SW; c.fill();
      zug(c, hoch(0.034), 0.0045, WS);
      for (const x of [-0.42, 0.34, 1.24]) zug(c, [[x, 0.1], [x, 0.7]], 0.004, FUGE); zug(c, [[1.78, 0.62], [1.94, 0.98]], 0.004, FUGE); zug(c, [[1.82, 0.63], [2.5, 0.56], [3.5, 0.42]], 0.004, FUGE);
      schrift(c, 'UNWIND', 1.74, 0.505, 0.098, 0, sp, WS, 1.3); schrift(c, 'UNWINDING SPRING', 0.62, 0.52, 0.034, 0, sp, WS, 1.15, 700);
      // Finne: schwarze Hinterkante, Startnummer
      pfad(c, [[3.3, 0.35], [3.62, 0.35], [3.62, 1], [3.42, 1]]); c.fillStyle = SW; c.fill(); pfad(c, [[3.278, 0.35], [3.292, 0.35], [3.412, 1], [3.398, 1]]); c.fillStyle = WS; c.fill();
      schrift(c, '26', 3.06, 0.745, 0.2, 0, sp, WS, 1.1);
      // Endplatte des Heckflügels
      pfad(c, [[3.62, 0.4], [4.3, 0.4], [4.3, 0.66], [3.62, 0.78]]); c.fillStyle = SW; c.fill(); pfad(c, [[3.62, 0.78], [4.3, 0.66], [4.3, 0.672], [3.62, 0.792]]); c.fillStyle = WS; c.fill(); schrift(c, 'V1', 3.98, 0.865, 0.1, 0, sp, WS, 1.2);
      c.restore();
    });
    tOben.needsUpdate = tSeite.needsUpdate = true;
  };
  male(); W.lack = { oben: cOben, seite: cSeite, male };

  // ---- Formen -----------------------------------------------------------------------------------------------------
  // Schale durch Querschnitte: [x, Mitte y, halbe Breite, unten, oben, Rundung]. offen: vorn kein Deckel
  function schale(st, stoff, teil = 72, um = 56, { el = haut, linien = 5, offen = false, gitter = true } = {}) {
    const P = [], I = [], hol = u => { const s = u * (st.length - 1), i = Math.min(st.length - 2, Math.floor(s)), t = s - i, g = k => st[Math.max(0, Math.min(st.length - 1, k))]; return st[0].map((_, j) => cat(g(i - 1)[j], g(i)[j], g(i + 1)[j], g(i + 2)[j], t)); };
    const punkt = (q, w) => { const c = Math.cos(w), s = Math.sin(w), e = 2 / q[5], h = (q[4] - q[3]) / 2; return [q[0], q[1] + q[2] * Math.sign(c) * Math.abs(c) ** e, (q[3] + q[4]) / 2 + h * Math.sign(s) * Math.abs(s) ** e]; };
    for (let i = 0; i <= teil; i++) { const q = hol(i / teil); for (let j = 0; j <= um; j++) P.push(...punkt(q, j / um * 2 * Math.PI)); }
    for (let i = 0; i < teil; i++) for (let j = 0; j < um; j++) { const a = i * (um + 1) + j, b = a + um + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    for (const e of offen ? [teil] : [0, teil]) { const m = P.length / 3, q = hol(e / teil); P.push(q[0], q[1], (q[3] + q[4]) / 2); for (let j = 0; j < um; j++) I.push(m, e * (um + 1) + j, e * (um + 1) + j + 1); }
    const g = netzAus(P, I); { const N = g.attributes.normal; for (let i = 0; i <= teil; i++) { const a = i * (um + 1), b = a + um, n = [0, 1, 2].map(k => N.array[a * 3 + k] + N.array[b * 3 + k]), l = Math.hypot(...n) || 1; for (const q of [a, b]) N.setXYZ(q, n[0] / l, n[1] / l, n[2] / l); } } M(g, stoff, el);
    if (!gitter) return;
    const L = [], hole = k => P.slice(k * 3, k * 3 + 3); for (let i = 0; i <= teil; i += 3) for (let j = 0; j < um; j++) L.push(...hole(i * (um + 1) + j), ...hole(i * (um + 1) + j + 1)); for (let j = 0; j < um; j += linien) for (let i = 0; i < teil; i++) L.push(...hole(i * (um + 1) + j), ...hole((i + 1) * (um + 1) + j));
    const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); netz.add(new THREE.LineSegments(l, linie));
  }
  const form = q => { const f = new THREE.Shape(); f.moveTo(...q[0]); for (const p of q.slice(1)) p.length > 2 ? f.quadraticCurveTo(...p) : f.lineTo(...p); f.closePath(); return f; };
  const dicke = (f, d, kante = 0.003, fein = 14) => new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelSize: kante, bevelThickness: Math.min(0.002, kante), bevelSegments: 2, curveSegments: fein });
  const platteXZ = (q, y, d, stoff, el = haut) => { const g = dicke(form(q), d); g.rotateX(Math.PI / 2); g.translate(0, y + d / 2, 0); return M(g, stoff, el); };
  const platteXY = (q, z, d, stoff, el = haut) => { const g = dicke(form(q), d); g.translate(0, 0, z); return M(g, stoff, el); };
  const arm = (a, b, breit, dick, stoff = carbon, geo) => { const m = strebe(haut, stoff, breit, dick, geo); m.castShadow = m.receiveShadow = false; m.setze(V(...a), V(...b)); return m; };
  const rohr = (pp, r, st, n = 70) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp.map(p => V(...p))), n, r, 14), st);
  const kugel = (ort, mass, stoff, n = 24) => { const m = M(new THREE.SphereGeometry(1, n, Math.round(n * 0.66)), stoff); m.scale.set(...mass); m.position.set(...ort); return m; };

  // Nase und Zelle: flache, tiefe Nase, hochgezogene Zelle mit freiem Raum darunter
  schale([[-1.12, 0, 0.05, 0.17, 0.205, 2.2], [-1.07, 0, 0.095, 0.15, 0.232, 2.5], [-0.85, 0, 0.118, 0.158, 0.3, 2.8], [-0.5, 0, 0.138, 0.185, 0.412, 3.1], [-0.1, 0, 0.16, 0.215, 0.535, 3.4], [0.35, 0, 0.192, 0.235, 0.612, 3.6], [0.8, 0, 0.25, 0.2, 0.652, 3.6], [1.25, 0, 0.3, 0.12, 0.662, 3.4], [1.7, 0, 0.315, 0.08, 0.655, 3.1], [2.2, 0, 0.28, 0.07, 0.6, 2.7], [2.7, 0, 0.2, 0.08, 0.5, 2.4], [3.2, 0, 0.12, 0.11, 0.4, 2.2], [3.62, 0, 0.075, 0.2, 0.345, 2]], rot, 132, 80, { linien: 8 });
  for (const s of [-1, 1]) arm([-0.3, s * 0.045, 0.49], [-0.36, s * 0.045, 0.56], 0.006, 0.004); arm([-0.36, 0, 0.47], [-0.37, 0, 0.545], 0.006, 0.004, alu); arm([-0.37, 0, 0.545], [-0.43, 0, 0.545], 0.004, 0.004, alu); // Fühler auf der Nase
  // Lufteinlass über dem Kopf und Motorhaube, fällt früh ab
  schale([[1.8, 0, 0.1, 0.66, 0.955, 2.5], [1.88, 0, 0.122, 0.56, 0.968, 2.4], [2.1, 0, 0.128, 0.48, 0.945, 2.2], [2.5, 0, 0.112, 0.4, 0.845, 2], [2.95, 0, 0.088, 0.33, 0.69, 1.9], [3.35, 0, 0.066, 0.28, 0.53, 1.9], [3.7, 0, 0.05, 0.3, 0.415, 2]], rot, 80, 56, { offen: true });
  schale([[1.803, 0, 0.092, 0.7, 0.948, 2.5], [1.84, 0, 0.085, 0.71, 0.94, 2.5], [2.05, 0, 0.06, 0.74, 0.9, 2.3]], schwarz, 12, 40, { offen: true, gitter: false }); arm([1.806, 0, 0.7], [1.806, 0, 0.95], 0.03, 0.006, rotG);
  platteXZ([[2.12, 0.92], [2.7, 0.93, 3.28, 0.86], [3.5, 0.83, 3.56, 0.76], [3.6, 0.44], [3.2, 0.5], [2.6, 0.72]], 0, 0.008, rot); // große Finne

  for (const s of [-1, 1]) {
    // Seitenkasten: breite Oberseite, offener Einlass weit oben, tief unterschnitten, fällt hinten zum Boden ab
    schale([[1.13, s * 0.475, 0.205, 0.47, 0.615, 4.2], [1.2, s * 0.485, 0.222, 0.445, 0.628, 4], [1.5, s * 0.49, 0.23, 0.385, 0.622, 3.6], [1.9, s * 0.475, 0.23, 0.31, 0.58, 3.2], [2.3, s * 0.43, 0.215, 0.22, 0.5, 2.8], [2.7, s * 0.36, 0.175, 0.13, 0.395, 2.5], [3.05, s * 0.275, 0.12, 0.08, 0.29, 2.3], [3.35, s * 0.2, 0.06, 0.07, 0.2, 2.1]], rot, 88, 72, { linien: 7, offen: true });
    schale([[1.131, s * 0.475, 0.197, 0.477, 0.608, 4.2], [1.16, s * 0.475, 0.19, 0.482, 0.602, 4], [1.42, s * 0.45, 0.15, 0.49, 0.58, 3.4]], schwarz, 14, 48, { offen: true, gitter: false }); // Kanal
    for (const y of [0.4, 0.545]) arm([1.17, s * y, 0.475], [1.17, s * y, 0.612], 0.03, 0.004, schwarz); // Leitbleche im Einlass
    schale([[1.42, s * 0.3, 0.1, 0.07, 0.44, 2.8], [1.7, s * 0.33, 0.115, 0.065, 0.42, 2.8], [2.1, s * 0.32, 0.13, 0.065, 0.36, 2.6], [2.55, s * 0.27, 0.12, 0.065, 0.26, 2.4], [2.95, s * 0.2, 0.08, 0.065, 0.17, 2.2]], carbon, 40, 28); // Unterschnitt
    // Außenspiegel mit zwei Halterungen
    kugel([1.04, s * 0.56, 0.735], [0.04, 0.105, 0.036], rotG); { const g = M(new THREE.BoxGeometry(0.006, 0.165, 0.045), alu); g.position.set(1.076, s * 0.56, 0.735); }
    arm([1.05, s * 0.48, 0.725], [1.1, s * 0.27, 0.64], 0.014, 0.008); arm([1.06, s * 0.6, 0.71], [1.18, s * 0.6, 0.62], 0.014, 0.006);
    // Floor Boards: drei liegende Lamellen an stehenden Stegen hinter dem Vorderrad
    const lam = (z, x0, x1, y0, y1, t) => platteXY([[x0, s * y0], [mitte(x0, x1), s * (y1 + 0.03), x1, s * y1], [x1, s * (y1 - t)], [mitte(x0, x1), s * (y1 - t * 0.7), x0 + 0.04, s * (y0 - 0.03)]], z, 0.009, carbon);
    lam(0.115, 0.56, 1.22, 0.5, 0.735, 0.13); lam(0.195, 0.6, 1.2, 0.5, 0.725, 0.11); lam(0.275, 0.64, 1.16, 0.51, 0.71, 0.1);
    platteXZ([[0.62, 0.06], [0.68, 0.26, 0.76, 0.335], [0.86, 0.35], [0.82, 0.06]], s * 0.52, 0.01, carbon); platteXZ([[1.02, 0.06], [1.04, 0.2, 1.08, 0.29], [1.2, 0.27], [1.22, 0.06]], s * 0.69, 0.01, rotG);
    // Kante des Unterbodens: schmaler Flügel auf kleinen Stützen
    platteXY([[1.42, s * 0.715], [1.6, s * 0.755, 1.9, s * 0.752], [2.62, s * 0.735], [2.6, s * 0.705], [1.6, s * 0.715]], 0.078, 0.006, carbon); for (const x of [1.6, 2, 2.4]) arm([x, s * 0.715, 0.05], [x, s * 0.72, 0.082], 0.02, 0.003);
  }
  // Unterboden: schmaler als früher, mit hochgezogener Kante und Diffusor
  { const g = dicke(form([[0.62, -0.16], [0.86, -0.4], [1.05, -0.68, 1.3, -0.7], [2.72, -0.7], [2.95, -0.68, 3.02, -0.5], [3.42, -0.47], [3.42, 0.47], [3.02, 0.5], [2.95, 0.68, 2.72, 0.7], [1.3, 0.7], [1.05, 0.68, 0.86, 0.4], [0.62, 0.16]]), 0.016, 0.006, 20); g.translate(0, 0, 0.042); M(g, carbon); }
  { const P = [], I = [], n = 14, k = 10; for (let i = 0; i <= n; i++) { const t = i / n, x = 3.3 + 0.5 * t; for (let j = 0; j <= k; j++) P.push(x, -0.47 + 0.94 * j / k, 0.05 + 0.145 * t ** 1.5); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } M(netzAus(P, I), carbon); for (const y of [-0.47, -0.24, 0.24, 0.47]) platteXZ([[3.3, 0.052], [3.55, 0.09, 3.8, 0.2], [3.8, 0.115]], y, 0.008, carbon); }

  // Flügelprofil entlang der Breite, hoch(u) gibt die Biegung
  const fluegel = (x, z, tiefe, winkel, halb, stoff, hoch = () => 0, vor = () => 0, dick = 0.11, tief = () => 1) => { const P = [], I = [], n = 72, k = 26; for (let i = 0; i <= n; i++) { const y = -halb + 2 * halb * i / n, u = Math.abs(y) / halb, c0 = tiefe * tief(u); for (let j = 0; j <= k; j++) { const w = j / k * 2 * Math.PI, a = (1 - Math.cos(w)) / 2, d = Math.sin(w) * dick * Math.sqrt(a) * (1 - a) * 1.6 - 0.09 * Math.sin(Math.PI * a), X = a * c0, Z = d * c0, c = Math.cos(winkel), s = Math.sin(winkel); P.push(x + X * c - Z * s + vor(u), y, z + X * s + Z * c + hoch(u)); } } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } return M(netzAus(P, I), stoff); };
  // Frontflügel: drei Elemente, in der Mitte ruhig, außen fallen die Klappen ab; Nase hängt am zweiten Element
  const gl = (a, b, u) => { const t = Math.max(0, Math.min(1, (u - a) / (b - a))); return t * t * (3 - 2 * t); }, pf = u => 0.13 * u * u, welle = h => u => 0.028 * (1 - gl(0.1, 0.4, u)) + h * gl(0.2, 0.5, u) * (1 - gl(0.62, 1, u));
  fluegel(-1.17, 0.088, 0.235, 0.05, 0.79, carbon, welle(0.012), pf); fluegel(-0.985, 0.118, 0.17, 0.24, 0.79, rot, welle(0.03), pf, 0.11, u => 1 - 0.2 * gl(0.7, 1, u)); fluegel(-0.86, 0.165, 0.15, 0.42, 0.79, rot, welle(0.05), pf, 0.11, u => 1 - 0.35 * gl(0.7, 1, u));
  for (const s of [-1, 1]) {
    // Endplatte nach außen gedreht, breite Fußplatte und kleiner Zusatzflügel
    const ep = platteXZ([[0, 0.055], [0.03, 0.12, 0.13, 0.17], [0.31, 0.29, 0.45, 0.3], [0.53, 0.3, 0.55, 0.22], [0.56, 0.055]], 0, 0.011, rotG); ep.position.set(-1.05, s * 0.8, 0); ep.rotation.z = s * 0.16;
    platteXY([[-1.02, s * 0.79], [-0.95, s * 0.93, -0.75, s * 0.945], [-0.5, s * 0.945], [-0.48, s * 0.86], [-0.8, s * 0.81]], 0.055, 0.01, carbon);
    { const m = M(dicke(form([[0, 0], [0.24, 0], [0.25, s * 0.1], [0.1, s * 0.11, 0, 0]]), 0.007, 0.001), carbon); m.position.set(-0.86, s * 0.835, 0.19); m.rotation.y = -0.22; }
    arm([-0.93, s * 0.085, 0.23], [-0.94, s * 0.085, 0.15], 0.07, 0.01);
    for (const y of [0.34, 0.58]) platteXZ([[-0.98, 0.142], [-0.9, 0.2, -0.8, 0.235], [-0.76, 0.222], [-0.86, 0.165, -0.94, 0.128]], s * y, 0.004, carbon); // Halter zwischen den Klappen
  }
  // Heckflügel: drei Elemente, ein Mittelpfosten, kein unterer Zusatzflügel
  const bau = h => u => -h * u * u * u;
  fluegel(3.74, 0.8, 0.2, 0.1, 0.565, carbon, bau(0.03)); fluegel(3.915, 0.835, 0.15, 0.36, 0.565, rot, bau(0.02)); fluegel(4.035, 0.895, 0.125, 0.62, 0.565, rot, bau(0.015));
  for (const s of [-1, 1]) platteXZ([[3.68, 0.83], [3.7, 0.93, 3.8, 0.945], [4.12, 0.985, 4.17, 0.95], [4.18, 0.7], [4.12, 0.52, 4.02, 0.47], [3.9, 0.45, 3.88, 0.52], [3.84, 0.68, 3.7, 0.72]], s * 0.57, 0.011, rot);
  arm([3.66, 0, 0.36], [3.84, 0, 0.8], 0.085, 0.011); kugel([3.9, 0, 0.872], [0.13, 0.022, 0.024], carbon); // Pfosten und Klappenantrieb
  { const au = M(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 28, 1, true), felge); au.rotation.z = Math.PI / 2; au.position.set(3.7, 0, 0.375); const li = M(new THREE.BoxGeometry(0.03, 0.07, 0.11), rand); li.position.set(3.83, 0, 0.27); arm([3.55, 0, 0.27], [3.82, 0, 0.27], 0.05, 0.05); }

  // Cockpit: Öffnung, Kopfschutz, Lenkrad, Fahrer
  kugel([1.47, 0, 0.642], [0.43, 0.235, 0.05], schwarz, 40);
  { const g = dicke(form([[1.36, -0.215], [1.7, -0.235], [1.9, -0.225, 1.97, -0.13], [1.985, 0, 1.97, 0.13], [1.9, 0.225, 1.7, 0.235], [1.36, 0.215], [1.36, 0.165], [1.62, 0.17], [1.79, 0.16, 1.8, 0], [1.79, -0.16, 1.62, -0.17], [1.36, -0.165]]), 0.045, 0.008, 18); g.translate(0, 0, 0.652); M(g, polster); }
  { const g = dicke(form([[-0.13, -0.045], [-0.13, 0.055], [-0.115, 0.08, -0.08, 0.08], [0.08, 0.08], [0.115, 0.08, 0.13, 0.055], [0.13, -0.045], [0.12, -0.08, 0.085, -0.08], [0.06, -0.055, 0, -0.055], [-0.06, -0.055, -0.085, -0.08], [-0.12, -0.08, -0.13, -0.045]]), 0.024, 0.004, 10), m = M(g, polster); m.matrixAutoUpdate = false; m.matrix.makeBasis(V(0, 1, 0), V(0.5, 0, 0.866), V(0.866, 0, -0.5)).setPosition(1.19, 0, 0.69); // Lenkrad
    const anz = M(new THREE.PlaneGeometry(0.075, 0.045), alu); anz.matrixAutoUpdate = false; anz.matrix.makeBasis(V(0, 1, 0), V(0.5, 0, 0.866), V(0.866, 0, -0.5)).setPosition(1.221, 0, 0.695); }
  for (const s of [-1, 1]) { kugel([1.205, s * 0.128, 0.69], [0.036, 0.026, 0.042], weiss, 16); rohr([[1.225, s * 0.135, 0.68], [1.34, s * 0.165, 0.645], [1.5, s * 0.17, 0.64]], 0.034, rotG, 20); }
  const helm = M(new THREE.SphereGeometry(0.135, 48, 32), weiss); helm.scale.set(1.1, 0.9, 1.02); helm.position.set(1.58, 0, 0.73); const vis = M(new THREE.SphereGeometry(0.1375, 48, 14, 0, 6.2832, 1.2, 0.55), glas); vis.geometry.rotateX(Math.PI / 2); vis.scale.set(1.1, 0.9, 1.02); vis.position.copy(helm.position);
  for (const w of [-0.3, 0.3]) { const t = M(new THREE.TorusGeometry(0.1235, 0.0085, 10, 60), rand); t.rotation.x = Math.PI / 2; t.scale.set(1.084, 1.005, 0.985); t.position.set(1.58, w * 0.13, 0.73); }
  rohr([[1.98, -0.27, 0.68], [1.8, -0.285, 0.78], [1.5, -0.27, 0.855], [1.2, -0.15, 0.87], [1.1, 0, 0.87], [1.2, 0.15, 0.87], [1.5, 0.27, 0.855], [1.8, 0.285, 0.78], [1.98, 0.27, 0.68]], 0.027, carbon, 90); rohr([[1.1, 0, 0.87], [1.0, 0, 0.79], [0.9, 0, 0.65]], 0.022, carbon);
  rohr([[1.86, -0.284, 0.782], [1.8, -0.285, 0.8], [1.5, -0.27, 0.876], [1.2, -0.15, 0.891], [1.1, 0, 0.891], [1.2, 0.15, 0.891], [1.5, 0.27, 0.876], [1.8, 0.285, 0.8], [1.86, 0.284, 0.782]], 0.0085, rotG, 90);
  { const kam = M(new THREE.BoxGeometry(0.12, 0.05, 0.03), schwarz); kam.position.set(1.95, 0, 0.99); arm([1.95, 0, 0.96], [1.95, 0, 0.99], 0.03, 0.006); }

  // Räder: Reifen mit Farbmarken, Felge mit Speichen, Zentralmutter. Vorn zusätzlich die Bremstrommel innen
  const reifen = (x, y, b, vorn, r = 0.355) => {
    const G_ = new THREE.Group(), s = Math.sign(y), h = b / 2, lathe = (p, st, a = 0, l = 6.2832, n = 96) => M(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), Math.max(8, Math.round(n * l / 6.2832)), a, l), st, G_);
    lathe([[0.235, -h * 0.9], [0.25, -h * 0.965], [0.29, -h], [r - 0.03, -h * 0.975], [r - 0.009, -h * 0.9], [r - 0.001, -h * 0.76], [r, -h * 0.5], [r, h * 0.5], [r - 0.001, h * 0.76], [r - 0.009, h * 0.9], [r - 0.03, h * 0.975], [0.29, h], [0.25, h * 0.965], [0.235, h * 0.9]], gummi);
    for (const v of [1, -1]) { for (const a of [0.25, 0.25 + Math.PI]) lathe([[0.283, v * h * 1.004], [0.303, v * h * 1.001]], rand, a, 1.9); for (const a of [2.42, 2.42 + Math.PI]) lathe([[0.288, v * h * 1.004], [0.298, v * h * 1.003]], weiss, a, 0.52); }
    lathe([[0, h * 0.62], [0.05, h * 0.62], [0.055, h * 0.45], [0.18, h * 0.42], [0.222, h * 0.5], [0.226, h * 0.84], [0.238, h * 0.94]], felge); lathe([[0.232, h * 0.93], [0.241, h * 0.97], [0.247, h * 0.94]], alu); lathe([[0, -h * 0.4], [0.236, -h * 0.6]], schwarz); lathe([[0.236, -h * 0.6], [0.236, -h * 0.95]], felge);
    for (let i = 0; i < 20; i++) { const w = i / 20 * 6.2832 + (i % 2 ? 0.1 : -0.1), m = M(new THREE.BoxGeometry(0.19, 0.022, 0.011), felge, G_); m.position.set(0.135 * Math.cos(w), h * 0.74, 0.135 * Math.sin(w)); m.rotation.y = -w - (i % 2 ? 0.16 : -0.16); }
    const na = M(new THREE.CylinderGeometry(0.026, 0.034, 0.05, 6), rand, G_); na.position.y = h * 0.7; lathe([[0.036, h * 0.63], [0.05, h * 0.66], [0.05, h * 0.62]], alu, 0, 6.2832, 40);
    if (vorn) { lathe([[0.075, -h * 1.12], [0.2, -h * 1.06], [0.222, -h * 0.98], [0.222, -h * 0.5]], carbon); const hu = M(new THREE.BoxGeometry(0.1, 0.05, 0.16), carbon, G_); hu.position.set(-0.17, -h * 1.16, 0.02); }
    if (s < 0) G_.scale.y = -1; G_.position.set(x, y, r); rad.add(G_); return G_;
  };
  W.raeder = [reifen(0, -0.81, 0.28, true), reifen(0, 0.81, 0.28, true), reifen(3.4, -0.765, 0.375), reifen(3.4, 0.765, 0.375)];
  for (const s of [-1, 1]) for (const [a, b] of [[[3.05, 0.14, 0.44], [3.4, 0.6, 0.46]], [[3.65, 0.08, 0.42], [3.4, 0.6, 0.46]], [[3.0, 0.16, 0.2], [3.4, 0.6, 0.24]], [[3.7, 0.08, 0.22], [3.4, 0.6, 0.24]], [[3.35, 0.1, 0.42], [3.4, 0.58, 0.28]]]) arm([a[0], s * a[1], a[2]], [b[0], s * b[1], b[2]], 0.024, 0.01, carbon, lenkerForm());
  // Karosserie bis zur Stelle x wegschneiden, dahinter Gitter mit Deckkraft n
  W.zeige = (x, n) => { uni.uSchnitt.value = x; haut.visible = rad.visible = x < 4.35; linie.opacity = n; netz.visible = n > 0.01; };
  // Aufbau vorn und hinten um v und h Meter einsinken lassen, die Räder bleiben stehen
  W.sinke = (v, h) => { for (const g of [haut, netz]) { g.position.z = -v; g.rotation.y = (h - v) / 3.4; } };
  W.zeige(-9, 0);
  return W;
}
