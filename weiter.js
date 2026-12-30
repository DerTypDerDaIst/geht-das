// Am Ende jeder Projektseite: ein Knopf zum nächsten Projekt. Die Reihenfolge kommt aus projekte.js, neue Projekte sind also von selbst dabei
{
const knopf = document.getElementById('weiter'), alle = (typeof PROJEKTE === 'undefined' ? [] : PROJEKTE).filter(p => p.seite), hier = alle.findIndex(p => decodeURIComponent(location.pathname).includes('/' + p.seite.replace(/[^/]*$/, '')));
if (knopf && hier >= 0 && alle.length > 1) { const n = alle[(hier + 1) % alle.length], name = knopf.querySelector('span'); knopf.href = '../../' + n.seite; if (name) name.textContent = n.name; knopf.hidden = false; }
}
