// Baut aus projekte.js die Übersicht, die Filter und die Auswahl für den Roboterarm
const STUFEN = [['idee', 'Idee'], ['gerechnet', 'Gerechnet'], ['modell', 'Modell'], ['laeuft', 'Läuft']];
const LISTE = (typeof PROJEKTE === 'undefined' ? [] : PROJEKTE).filter(p => p && p.name).map((p, i) => ({ ...p, nr: i + 1, stufe: Math.max(0, STUFEN.findIndex(s => s[0] === p.stand)), id: 'projekt-' + p.name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));
const SCHAU = LISTE.filter(p => p.zeigen).slice(0, 6); if (!SCHAU.length) SCHAU.push(...LISTE.slice(0, 3)); // mehr als sechs wären beim Scrollen zu lang

// Das Zeichen eines Projekts: die Kurve, die ein Stift in einem rollenden Zahnrad malt. Welche Räder es sind, folgt aus dem Namen
function kurve(name) {
  const teiler = (a, b) => b ? teiler(b, a % b) : a, RAEDER = [[105, 45], [96, 36], [120, 32], [105, 63], [96, 30], [120, 50], [96, 60], [105, 30], [144, 54], [96, 42], [100, 36], [96, 52]];
  let s = 7; for (const c of name) s = (s * 31 + c.codePointAt(0)) >>> 0;
  const [R, r] = RAEDER[s % RAEDER.length], stift = (0.62 + (s >>> 8) % 34 / 100) * r, g = teiler(R, r), n = R / g * 26, gross = R - r + stift, p = [];
  for (let i = 0; i <= n; i++) { const t = i / n * r / g * Math.PI * 2, u = (R - r) / r * t; p.push([((R - r) * Math.cos(t) + stift * Math.cos(u)) / gross, ((R - r) * Math.sin(t) - stift * Math.sin(u)) / gross]); }
  return p;
}

{
const bau = (tag, klasse, inhalt) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (inhalt !== undefined) e.append(...[].concat(inhalt)); return e; }, $ = i => document.getElementById(i);
const zeichen = name => { const d = document.createElement('span'); d.className = 'zeichen'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<svg viewBox="-52 -52 104 104"><path pathLength="1" d="M${kurve(name).map(([x, y]) => (x * 48).toFixed(1) + ' ' + (y * 48).toFixed(1)).join('L')}"/></svg>`; return d; };
const standbild = p => { const e = bau('span', 'stand', [bau('span', 'striche', STUFEN.map((_, i) => bau('i', i <= p.stufe ? 'an' : ''))), bau('span', '', STUFEN[p.stufe][1])]); return e; };

const reihe = p => {
  const d = bau('details', 'projekt'), s = bau('summary'), innen = bau('div', 'innen'); d.id = p.id; d.dataset.stand = STUFEN[p.stufe][0]; d.dataset.thema = p.thema || '';
  const titel = bau('span', 'titel', [bau('b', '', p.name), bau('span', 'kurz', p.kurz || '')]);
  s.append(zeichen(p.name), titel, standbild(p), bau('span', 'plus')); d.append(s, innen);
  const links = bau('div', 'worte', [].concat(p.text || []).map(t => bau('p', '', t)));
  if (p.offen) links.append(bau('p', 'frage', [bau('b', '', 'Noch offen: '), p.offen]));
  if (p.seite) { const a = bau('a', 'knopf', 'Zum Projekt'); a.href = p.seite; links.append(a); }
  innen.append(links); if (p.zahlen?.length) innen.append(bau('dl', 'zahlen', p.zahlen.slice(0, 3).map(([z, w]) => bau('div', '', [bau('dt', '', z), bau('dd', '', w)]))));
  if (p.bild) { const b = bau('img', 'foto'); b.src = p.bild; b.alt = p.bildtext || p.name; b.loading = 'lazy'; innen.append(b); }
  return d;
};
const ziel = $('liste'); ziel.append(...LISTE.map(reihe));
if (!LISTE.length) ziel.append(bau('p', 'leer', typeof PROJEKTE === 'undefined' ? 'In projekte.js steckt ein Tippfehler. Meist fehlt ein Komma oder ein Anführungszeichen.' : 'Bald geht es hier los.'));
for (const p of LISTE) if (!STUFEN.some(s => s[0] === p.stand)) console.warn(`projekte.js: „${p.name}“ hat einen unbekannten Stand. Erlaubt sind ${STUFEN.map(s => s[0]).join(', ')}.`);

// Filter gibt es erst ab acht Projekten, Themen erst, wenn es mindestens zwei sind
const wahl = { stand: '', thema: '' }, themen = [...new Set(LISTE.map(p => p.thema).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
const filtern = () => { for (const d of ziel.querySelectorAll('.projekt')) d.hidden = !!(wahl.stand && d.dataset.stand !== wahl.stand || wahl.thema && d.dataset.thema !== wahl.thema); $('keine').hidden = !LISTE.length || !!ziel.querySelector('.projekt:not([hidden])'); };
const gruppe = (feld, eintraege, ort) => { for (const [wert, name, zahl] of eintraege) { const b = bau('button', '', [name, bau('small', '', String(zahl))]); b.type = 'button'; b.disabled = !zahl; b.setAttribute('aria-pressed', String(wert === '')); b.onclick = () => { wahl[feld] = wert; for (const c of ort.children) c.setAttribute('aria-pressed', String(c === b)); filtern(); }; ort.append(b); } };
const viele = LISTE.length > 7; $('filter-stand').hidden = !viele; gruppe('stand', [['', 'Alle', LISTE.length], ...STUFEN.map(([w, n], i) => [w, n, LISTE.filter(p => p.stufe === i).length])], $('filter-stand'));
if (viele && themen.length > 1) { $('filter-thema').hidden = false; gruppe('thema', [['', 'Alle Themen', LISTE.length], ...themen.map(t => [t, t, LISTE.filter(p => p.thema === t).length])], $('filter-thema')); }

// Der letzte Schritt oben wächst mit jedem gezeigten Projekt, damit jedes gleich viel Platz bekommt
$('s4').style.height = `${100 + 46 * Math.max(1, SCHAU.length)}vh`;

// Ein Link auf ein Projekt klappt es auf
const spring = () => { let d = null; try { d = location.hash.length > 1 && $(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* kein gültiger Anker */ } if (d && d.matches('.projekt')) { d.hidden = false; d.open = true; requestAnimationFrame(() => d.scrollIntoView({ behavior: 'instant', block: 'start' })); } };
addEventListener('hashchange', spring); spring();
}
