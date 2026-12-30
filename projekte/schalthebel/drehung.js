// Modell drehen mit Maus, Finger oder Pfeiltasten, zoomen mit zwei Fingern. Das Mausrad bleibt frei, damit die Seite scrollt.
// Hier wird nur gesammelt: quer und hoch in Bogenmaß, zoom als Faktor. Was damit passiert, entscheidet seite.js
class Drehung {
  constructor(el) {
    Object.assign(this, { quer: 0, hoch: 0, zoom: 1 });
    const finger = new Map(), weite = () => { const [a, b] = [...finger.values()]; return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])); };
    el.addEventListener('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); el.style.cursor = 'grabbing'; });
    el.addEventListener('pointermove', e => {
      const alt = finger.get(e.pointerId); if (!alt) return; const vorher = finger.size === 2 ? weite() : 0, k = 2 * Math.PI / Math.max(500, el.clientHeight); finger.set(e.pointerId, [e.clientX, e.clientY]);
      if (finger.size === 1) { this.quer -= (e.clientX - alt[0]) * k; this.hoch -= (e.clientY - alt[1]) * k; } else if (finger.size === 2) this.zoom *= weite() / vorher;
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { finger.delete(e.pointerId); if (!finger.size) el.style.cursor = ''; });
    el.addEventListener('keydown', e => { const d = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (d) { e.preventDefault(); this.quer += d[0]; this.hoch += d[1]; } });
  }
  nimm() { const w = [this.quer, this.hoch, this.zoom]; this.quer = this.hoch = 0; this.zoom = 1; return w; }
}
