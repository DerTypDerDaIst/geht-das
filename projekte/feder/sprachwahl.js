// Welche Sprache? Erst zählt ?lang=de oder ?lang=en in der Adresse, dann die letzte Wahl, dann die Sprache des Browsers
self.SPRACHE = (() => { const a = /[?&]lang=(de|en)\b/.exec(location.search); if (a) return a[1]; try { const g = localStorage.getItem('feder-sprache'); if (g === 'de' || g === 'en') return g; } catch (e) { /* ohne Speicher geht es auch */ } return /^de\b/i.test(navigator.language || '') ? 'de' : 'en'; })();
// Auf Deutsch bleibt die Seite kurz verdeckt, bis die Texte getauscht sind. Spätestens nach 3 Sekunden ist sie auf jeden Fall da
if (SPRACHE === 'de') { const h = document.documentElement; h.lang = 'de'; h.classList.add('sprachwechsel'); setTimeout(() => h.classList.remove('sprachwechsel'), 3000); }
