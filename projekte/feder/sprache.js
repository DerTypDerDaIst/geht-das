// Zweite Sprache: Die Seite und ihre Skripte schreiben Englisch. Auf Deutsch tauscht dieses Skript jeden Text, sobald er erscheint, und merkt sich das Original
{
const NAMEN = ['aria-label', 'aria-valuetext', 'alt', 'title'], T = new WeakMap(), A = new WeakMap(), kopf = document.head, knopf = document.getElementById('sprache');
const KOPF = { titel: ['F1 Suspensions Compared', 'Aufdreh-Feder für die Formel 1'], text: [kopf.querySelector('[name=description]').content, 'Eine Feder für die Vorderachse eines Formel-1-Autos von 2026, die sich unter Last aufdreht. Sieh in 3D, wie sie funktioniert, teste sie in einer Presse, fahr eine Runde auf dem Red Bull Ring und prüfe jede Zahl.'] };
// Zahlen: aus 1,050.5 wird 1.050,5. Regelnummern wie C10.4.3 bleiben stehen
const zahlen = s => s.replace(/(?<![\w.,])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])|(?<![\w.,])\d+\.\d+(?![.\d])/g, z => z.replace(/[.,]/g, c => c === '.' ? ',' : '.')).replace(/(\d)%/g, '$1\u00a0%');
const W = s => DEUTSCH[s] ?? s, klein = s => s.toLowerCase();
const KURVE = '(Turn \\d+)', kurve = s => s.replace('Turn', 'Kurve');
// Sätze mit wechselnden Zahlen
const MUSTER = [
  [/^Turn (\d+)$/, m => 'Kurve ' + m[1]],
  [RegExp(`^${KURVE}, (apex|entry|exit)$`), m => kurve(m[1]) + { apex: ', Scheitel', entry: ', Eingang', exit: ', Ausgang' }[m[2]]],
  [RegExp(`^(Braking zone|Slight bend|Straight) before ${KURVE}$`), m => ({ 'Braking zone': 'Bremszone', 'Slight bend': 'Leichter Knick', 'Straight': 'Gerade' })[m[1]] + ' vor ' + kurve(m[2])],
  [/^([\d,]+) m after the start, ([\d.]+) s$/, m => `${zahlen(m[1])} m nach dem Start, ${zahlen(m[2])} s`],
  [/^after ([\d.,]+) s at (\d+) km\/h$/, m => `nach ${zahlen(m[1])} s bei ${m[2]} km/h`],
  [/^after (\d+) s$/, m => `nach ${m[1]} s`], [/^(\d+) s per lap$/, m => `${m[1]} s pro Runde`],
  [/^Calculating the lap, car (\d) of 3$/, m => `Runde wird berechnet, Auto ${m[1]} von 3`],
  [/^(.+) in (mm|km\/h|N|kN) for the three suspensions$/, m => `${W(m[1])} in ${m[2]} für die drei Aufhängungen`],
  [/^(Bump|Kerb|Corner|Braking) at (\d+) km\/h$/, m => `${W(m[1])} bei ${m[2]} km/h`],
  [/^([\d.,]+)% (less|more)$/, m => `${zahlen(m[1])}\u00a0% ${m[2] === 'less' ? 'weniger' : 'mehr'}`],
  [/^([\d.]+) turns?$/, m => `${zahlen(m[1])} ${m[1] === '1' || m[1] === '1.0' ? 'Windung' : 'Windungen'}`],
  [/^([\d.,]+) tonnes$/, m => zahlen(m[1]) + ' Tonnen'], [/^about ([\d.]+) mm$/, m => `etwa ${zahlen(m[1])} mm`], [/^([\d.]+) mm diameter$/, m => zahlen(m[1]) + ' mm Durchmesser'],
  [/^([\d.]+) mm diameter, ([\d.]+) mm wall$/, m => `${zahlen(m[1])} mm Durchmesser, ${zahlen(m[2])} mm Wand`], [/^([\d.]+) mm thick, 49 cm long$/, m => zahlen(m[1]) + ' mm dick, 49 cm lang'], [/^3 wires, each ([\d.]+) mm thick and (\d+) cm long$/, m => `3 Drähte, jeder ${zahlen(m[1])} mm dick und ${m[2]} cm lang`],
  [/^3 wires, each with ([\d.]+) turns and ([\d.]+) mm thick$/, m => `3 Drähte, jeder mit ${zahlen(m[1])} Windungen und ${zahlen(m[2])} mm dick`], [/^Connects wishbone and rocker, ([\d,]+) mm long$/, m => `Verbindet Querlenker und Umlenkhebel, ${zahlen(m[1])} mm lang`],
  [/^Sheet (\d) of 4$/, m => `Blatt ${m[1]} von 4`], [/^(Unwinding spring|Pushrod|Pullrod): (inner parts, exploded|wheel side, exploded|assembled|view from the front)$/, m => `${W(m[1])}: ${{ i: 'innere Teile, zerlegt', w: 'Radseite, zerlegt', a: 'zusammengebaut', v: 'Ansicht von vorn' }[m[2][0]]}`],
  [/^Drawing of (.+), (inner parts, exploded|wheel side, exploded|assembled|from the front)$/, m => `Zeichnung: ${W(m[1])}, ${{ i: 'innere Teile, zerlegt', w: 'Radseite, zerlegt', a: 'zusammengebaut', f: 'von vorn' }[m[2][0]]}`],
  [/^([\d.,]+) (Hz|km\/h): Pushrod ([\d.,]+), Pullrod ([\d.,]+), Our spring ([\d.,]+) (N|mm)$/, m => `${zahlen(m[1])} ${m[2]}: Pushrod ${zahlen(m[3])}, Pullrod ${zahlen(m[4])}, unsere Feder ${zahlen(m[5])} ${m[6]}`],
  [/^([\d.]+) kN at ([\d.]+)°$/, m => `${zahlen(m[1])} kN bei ${zahlen(m[2])}°`],
  [/^The chassis height varies by ([\d.]+) mm over the lap instead of ([\d.]+) mm with pullrod\./, m => `Die Höhe des Chassis schwankt über die Runde um ${zahlen(m[1])} mm statt ${zahlen(m[2])} mm mit Pullrod. Ganz gleich bleibt sie nicht: Auch die Reifen geben unter Last nach, und das kann die Feder nicht ändern.`],
  [/^Force and unwinding angle at the highest load of the lap\. The spring gets ([\d.]+) mm longer there\. The two ends move ([\d.]+) mm together/, m => `Kraft und Drehwinkel bei der höchsten Last der Runde. Die Feder wird dort ${zahlen(m[1])} mm länger. Die beiden Enden rücken ${zahlen(m[2])} mm zusammen, weil auch die Hülsen etwas nachgeben. Kein Motor und kein Hebel dreht die Drähte, das macht allein der Zug.`],
  [/^The chassis height varies by ([\d.]+) mm over the lap, with a normal spring \((\w+)\) by ([\d.]+) mm\./, m => `Die Höhe des Chassis schwankt über die Runde um ${zahlen(m[1])} mm, mit einer normalen Feder (${m[2][0].toUpperCase() + m[2].slice(1)}) um ${zahlen(m[3])} mm. Ganz gleich bleibt sie nicht.`],
  [/^The wheel is off the ground for ([\d.]+)% of the lap, with a normal spring ([\d.]+)%\. On a bump the wheel load varies (more|less)\. Here our spring is (worse|partly worse|better)\.$/, m => `Das Rad ist ${zahlen(m[1])}\u00a0% der Runde in der Luft, mit einer normalen Feder ${zahlen(m[2])}\u00a0%. Auf einer Bodenwelle schwankt die Radlast ${m[3] === 'more' ? 'mehr' : 'weniger'}. Hier ist unsere Feder ${{ worse: 'schlechter', 'partly worse': 'teils schlechter', better: 'besser' }[m[4]]}.`],
  [/^About (\d+)% of the work is lost in the sleeves\./, m => `Etwa ${m[1]}\u00a0% der Arbeit gehen in den Hülsen verloren. Das wirkt wie eine kleine zusätzliche Dämpfung und ist in der Runde nicht enthalten.`],
  [/^The floor touches the ground for ([\d.]+)% of the lap, with a normal spring ([\d.]+)%\. At 324 km\/h, the top speed of the real 2026 pole lap, (?:a gap of ([\d.]+) mm remains.*|the front would sit.*)$/, m => `Der Unterboden setzt ${zahlen(m[1])}\u00a0% der Runde auf, mit einer normalen Feder ${zahlen(m[2])}\u00a0%. Bei 324 km/h, der Höchstgeschwindigkeit der echten Pole-Runde 2026, ${m[3] ? `bleiben vorn auf glatter Straße ${zahlen(m[3])} mm Abstand` : 'würde das Auto vorn selbst auf glatter Strecke aufliegen'}.`],
  [/^The spring gets up to ([\d.]+) mm longer and the wires unwind ([\d.]+)°\. The steel would allow about ([\d.]+) mm\.$/, m => `Die Feder wird bis zu ${zahlen(m[1])} mm länger, und die Drähte drehen sich um ${zahlen(m[2])}° auf. Der Stahl würde etwa ${zahlen(m[3])} mm erlauben.`],
  [/^The stress reaches ([\d,]+) MPa, this design allows ([\d,]+) MPa\.$/, m => `Die Spannung erreicht ${zahlen(m[1])} MPa, diese Auslegung erlaubt ${zahlen(m[2])} MPa.`],
  [/^Calculated with typical values, the spring lasts ([\d,]+) race distances\./, m => `Mit typischen Werten gerechnet, hält die Feder ${zahlen(m[1])} Renndistanzen. Der Verschleiß durch Reibung an den Hülsen ist nicht enthalten.`],
  [/^is the weight of all inner parts of our front axle\. In the same car with a normal spring it is ([\d.]+) kg\.$/, m => `wiegen alle inneren Teile unserer Vorderachse. Im selben Auto mit normaler Feder sind es ${zahlen(m[1])} kg.`],
];
const deutsch = s => { // Leerraum am Rand bleibt, damit zerteilte Sätze zusammenpassen
  const k = s.trim().replace(/\s+/g, ' '); if (!k) return s; let d = Object.hasOwn(DEUTSCH, k) ? DEUTSCH[k] : null;
  if (d === null && /[A-Za-z]/.test(k)) for (const [r, f] of MUSTER) { const m = r.exec(k); if (m) { d = f(m); break; } }
  if (d === null) d = zahlen(k); return (/^[-.,]/.test(d) ? '' : /^\s*/.exec(s)[0]) + d + /\s*$/.exec(s)[0];
};
const text = n => { const m = T.get(n); if (m && m[1] === n.data) return; const de = deutsch(n.data); T.set(n, [n.data, de]); if (de !== n.data) n.data = de; };
const namen = e => { let m = A.get(e); for (const a of NAMEN) { const w = e.getAttribute(a); if (w === null || m?.[a]?.[1] === w || e === knopf) continue; const de = a === 'aria-valuetext' && !DEUTSCH[w] ? w.replace(/\s+/g, ' ').split(/, (?=[\d,]+ m after|after )/).map(deutsch).join(', ') : deutsch(w); if (!m) A.set(e, m = {}); m[a] = [w, de]; if (de !== w) e.setAttribute(a, de); } };
const geh = (n, t, e) => { if (n.nodeType === 3) return t(n); if (n.nodeType !== 1 || n.localName === 'script' || n.localName === 'style' || n === knopf || n.getAttribute('lang') === 'en') return; e(n); for (let k = n.firstChild; k; k = k.nextSibling) geh(k, t, e); };
const wacht = new MutationObserver(l => { for (const r of l) { if (r.type === 'attributes') namen(r.target); else if (r.type === 'characterData') { if (!r.target.parentElement?.closest('#sprache, [lang=en]')) text(r.target); } else for (const n of r.addedNodes) if (n.isConnected && !n.parentElement?.closest('#sprache, [lang=en]')) geh(n, text, namen); } wacht.takeRecords(); });
const zeigKopf = i => { document.documentElement.lang = ['en', 'de'][i]; document.title = KOPF.titel[i]; kopf.querySelector('[name=description]').content = KOPF.text[i]; knopf.setAttribute('aria-label', ['Diese Seite auf Deutsch zeigen', 'Show this page in English'][i]); knopf.lang = ['de', 'en'][i]; for (const s of knopf.children) s.classList.toggle('an', s.dataset.s === ['en', 'de'][i]); };
function stelle(an) {
  if (an) { geh(document.body, text, namen); wacht.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NAMEN }); }
  else { wacht.disconnect(); geh(document.body, n => { const m = T.get(n); if (m && m[1] === n.data) n.data = m[0]; }, e => { const m = A.get(e); if (m) for (const a in m) if (m[a][1] === e.getAttribute(a)) e.setAttribute(a, m[a][0]); }); }
  zeigKopf(+an); self.SPRACHE = an ? 'de' : 'en';
}
// Beim Wechsel bleibt die Stelle auf der Seite stehen, obwohl die Texte verschieden lang sind
knopf.onclick = () => { const an = SPRACHE !== 'de', fest = [...document.querySelectorAll('main section, .schritt, #schluss')].find(e => e.getBoundingClientRect().bottom > 80), y = fest?.getBoundingClientRect().top; stelle(an); if (fest) scrollBy({ top: fest.getBoundingClientRect().top - y, behavior: 'instant' }); try { localStorage.setItem('feder-sprache', SPRACHE); } catch (e) { /* dann gilt die Wahl nur bis zum Neuladen */ } };
if (SPRACHE === 'de') stelle(true); document.documentElement.classList.remove('sprachwechsel');
}
