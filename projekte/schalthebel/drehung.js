// Modell drehen und zoomen: Maus, Finger, Mausrad und Pfeiltasten. Oben ist z
class Drehung {
  constructor(cam, el) {
    Object.assign(this, { cam, target: new THREE.Vector3(), minDistance: 1, maxDistance: 1e5, quer: 0, hoch: 0, zoom: 1 });
    const finger = new Map(), weite = () => { const [a, b] = [...finger.values()]; return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])); };
    el.tabIndex = 0; el.style.cursor = 'grab';
    el.addEventListener('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); el.style.cursor = 'grabbing'; });
    el.addEventListener('pointermove', e => {
      const alt = finger.get(e.pointerId); if (!alt) return; const vorher = finger.size === 2 ? weite() : 0, k = 2 * Math.PI / el.clientHeight; finger.set(e.pointerId, [e.clientX, e.clientY]);
      if (finger.size === 1) { this.quer -= (e.clientX - alt[0]) * k; this.hoch -= (e.clientY - alt[1]) * k; } else if (finger.size === 2) this.zoom *= vorher / weite();
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { finger.delete(e.pointerId); if (!finger.size) el.style.cursor = 'grab'; });
    el.addEventListener('wheel', e => { e.preventDefault(); this.zoom *= Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.0011); }, { passive: false });
    el.addEventListener('keydown', e => { const d = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (d) { e.preventDefault(); this.quer += d[0]; this.hoch += d[1]; } });
  }
  // Setzt die Kamera auf die Kugel um das Ziel. Gibt true zurück, wenn sich etwas bewegt hat
  update() {
    const { cam, target: z } = this, v = cam.position.clone().sub(z), r = Math.max(1e-6, v.length()), alt = cam.position.clone(), lage = cam.quaternion.clone();
    const t = Math.atan2(v.y, v.x) + this.quer, p = Math.max(0.02, Math.min(Math.PI - 0.02, Math.acos(v.z / r) + this.hoch)), d = Math.max(this.minDistance, Math.min(this.maxDistance, r * this.zoom)); this.quer = this.hoch = 0; this.zoom = 1;
    cam.position.set(z.x + d * Math.sin(p) * Math.cos(t), z.y + d * Math.sin(p) * Math.sin(t), z.z + d * Math.cos(p)); cam.lookAt(z);
    return cam.position.distanceToSquared(alt) > 1e-6 || Math.abs(1 - Math.abs(lage.dot(cam.quaternion))) > 1e-9;
  }
}
