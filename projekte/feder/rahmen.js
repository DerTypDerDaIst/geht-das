// Kopfleiste, Menü, aufklappbare Teile, Sprünge zu Ankern und der Link zu GitHub
{
const $ = i => document.getElementById(i), kopf = $('kopf'), links = [...document.querySelectorAll('#ziele a')], ziele = links.map(a => document.querySelector(a.getAttribute('href'))), menue = $('menue');
// Das Zeichen links oben ist eine kleine Feder: Sie dreht sich beim Scrollen auf und wird dabei länger
const feder = f => { const n = 3 - 2.2 * f, l = 46 + 34 * f, x0 = (92 - l) / 2, p = []; for (let i = 0; i <= 90; i++) { const w = i / 90 * n * 2 * Math.PI; p.push(`${(x0 + l * i / 90 - 3.4 * (1 - f) * Math.sin(2 * w)).toFixed(1)} ${(20 - 13 * Math.sin(w)).toFixed(1)}`); } $('logofeder').setAttribute('d', 'M' + p.join('L')); };
let wartet = false; const lies = () => {
  wartet = false; const y = scrollY, h = innerHeight, oben = $('fahrt').offsetTop + $('fahrt').offsetHeight - 60; kopf.classList.toggle('fest', y > oben);
  feder(Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - h)));
  let an = -1; ziele.forEach((z, i) => { if (z.getBoundingClientRect().top < h * 0.4) an = i; }); links.forEach((a, i) => { a.classList.toggle('hier', i === an); if (i === an) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(lies); } }; addEventListener('scroll', ruf, { passive: true }); addEventListener('resize', ruf); lies();
// Menü auf kleinen Bildschirmen
const auf = an => { kopf.classList.toggle('offen', an); menue.setAttribute('aria-expanded', an); menue.textContent = an ? 'Close' : 'Menu'; };
menue.onclick = () => auf(!kopf.classList.contains('offen')); for (const a of links) a.addEventListener('click', () => auf(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && kopf.classList.contains('offen')) { auf(false); menue.focus(); } });
// Teile zuklappen, ohne die Stelle auf der Seite zu verlieren
for (const b of document.querySelectorAll('.zu')) b.onclick = () => { const d = b.closest('details'); d.open = false; const y = d.getBoundingClientRect().top + scrollY - 70; scrollTo({ top: y, behavior: 'instant' }); d.querySelector('summary').focus({ preventScroll: true }); };
// Ein Anker in einem zugeklappten Teil klappt ihn auf
const spring = () => { let z = null; try { z = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* kein gültiger Anker */ } const d = z && z.closest('details'); if (d && !d.open) { d.open = true; requestAnimationFrame(() => z.scrollIntoView({ behavior: 'instant' })); } };
addEventListener('hashchange', spring); spring();
// Rückmeldungen: Der Link wird aus der eigenen Adresse gebildet und erscheint nur auf GitHub Pages
const gh = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i); if (gh) { const repo = location.pathname.split('/')[1] || location.hostname; $('github').href = `https://github.com/${gh[1]}/${repo}/issues`; $('github').hidden = false; $('zurprobe').classList.add('zwei_'); }
}
