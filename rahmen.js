// Kopfleiste, Menü, die Zahnräder, die beim Scrollen mitdrehen, und der Link zu GitHub
{
const $ = i => document.getElementById(i), kopf = $('kopf'), links = [...document.querySelectorAll('#ziele a')], ziele = links.map(a => document.querySelector(a.getAttribute('href'))), menue = $('menue');
const pfad = p => 'M' + p.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join('L') + 'Z', kreis = r => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`;
const logo = $('logorad'), gross = document.querySelector('#grossrad path'); logo.setAttribute('d', pfad(zahnkranz(10, 3.1)) + kreis(6)); gross.setAttribute('d', pfad(zahnkranz(32, 24)) + kreis(300) + kreis(90));
let wartet = false; const lies = () => {
  wartet = false; const y = scrollY, h = innerHeight; kopf.classList.toggle('fest', y > $('fahrt').offsetHeight - 60); logo.setAttribute('transform', `rotate(${(y / 9).toFixed(1)})`);
  if ($('schluss').getBoundingClientRect().top < h) gross.setAttribute('transform', `rotate(${(-y / 26).toFixed(2)})`);
  let an = -1; ziele.forEach((z, i) => { if (z.getBoundingClientRect().top < h * 0.4) an = i; }); links.forEach((a, i) => { a.classList.toggle('hier', i === an); if (i === an) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(lies); } }; addEventListener('scroll', ruf, { passive: true }); addEventListener('resize', ruf); lies();
const auf = an => { kopf.classList.toggle('offen', an); menue.setAttribute('aria-expanded', an); menue.textContent = an ? 'Zu' : 'Menü'; };
menue.onclick = () => auf(!kopf.classList.contains('offen')); for (const a of links) a.addEventListener('click', () => auf(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && kopf.classList.contains('offen')) { auf(false); menue.focus(); } });
// Der Link entsteht aus der eigenen Adresse und erscheint nur, wenn die Seite auf GitHub Pages läuft
const gh = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i); if (gh) { $('github').href = `https://github.com/${gh[1]}/${location.pathname.split('/')[1] || location.hostname}`; $('github').hidden = false; }
}
