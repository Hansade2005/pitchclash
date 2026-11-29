// Talk scenes: characters and their cars in the crew garage, cinematic camera shots, voiced lines with subtitles.
// A / Enter: next line (or finish the subtitle), B / Esc / Start: skip the scene.
import * as THREE from 'three';
import { CAST, BOSSES, lineFile } from './story.js';

const SLOT = { player: [-1.05, 2.5], boss: [1.05, 2.5], rex: [1.05, 2.5], kofi: [-2.25, 3.6], lena: [-2.4, 1.35] };
const v3 = new THREE.Vector3(), v4 = new THREE.Vector3();

export class Talk {
  // d: { show, clearShow, makePerson, setBanner, spawnCar(id, color, x, z, h), playerCar(), bossCar(cid), ui, audio, save }
  constructor(d) { this.d = d; this.active = false; this.voice = null; }

  start(sc, onDone) {
    const d = this.d, show = d.show; d.clearShow(); show.active = true; show.mode = 'talk';
    this.sc = sc; this.onDone = onDone; this.active = true; this.i = -1; this.t = 0; this.people = {};
    d.setBanner(sc.banner);
    // the two cars nose to nose behind the drivers
    const pc = d.playerCar(); d.spawnCar(pc.id, pc.color, -4.3, -0.6, Math.PI / 2 + 0.45);
    const rival = sc.boss ? sc.boss : sc.cast.includes('rex') ? 'au' : null;
    if (rival) { const bc = d.bossCar(rival); d.spawnCar(bc.id, bc.color, 4.3, -0.6, -Math.PI / 2 - 0.45); }
    for (const who of sc.cast) {
      const person = who === 'boss' ? BOSSES[sc.boss].person : CAST[who].person, [x, z] = SLOT[who];
      const p = d.makePerson(person === 'hans' ? d.HANS : person); p.root.position.set(x, 0, z); p.root.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; p.play('Idle', 0);
      show.podium.add(p.root); show.people.push(p); p.head = null; p.root.traverse(o => { if (o.isBone && o.name === 'head') p.head = o; }); this.people[who] = p;
    }
    d.audio.duck(true); d.ui.talkShow(); this.next();
  }

  who(l) { return l.who === 'boss' ? { name: BOSSES[this.sc.boss].name, role: BOSSES[this.sc.boss].rex ? CAST.rex.role : BOSSES[this.sc.boss].city + ' street boss', color: '#ff9a3d' } : CAST[l.who]; }
  listenerOf(who) { const P = this.people; if (who === 'player') return P.boss ? 'boss' : P.rex ? 'rex' : 'kofi'; return 'player'; }
  headPos(p, out) { if (p.head) { p.head.getWorldPosition(out); return out; } return out.copy(p.root.position).setY(1.6); }

  next() {
    this.stopVoice(); this.i++;
    if (this.i >= this.sc.lines.length) return this.end();
    const l = this.sc.lines[this.i], w = this.who(l), d = this.d;
    for (const [k, p] of Object.entries(this.people)) p.play(k === l.who ? 'Talk' : 'Idle', 0.3);
    d.ui.talkLine({ name: w.name.replace('{name}', d.save.name), role: w.role, color: w.color, text: l.text });
    this.lineT = 0; this.minT = 1.2 + l.text.length * 0.045; this.voiceDone = false; this.shot = this.pickShot(l);
    const a = new Audio('assets/voice/' + lineFile(this.sc, this.i)); a.volume = Math.min(1, (d.save.settings.voice ?? 1) * 0.95); this.voice = a;
    a.addEventListener('loadedmetadata', () => { if (isFinite(a.duration)) this.minT = a.duration + 0.55; });
    a.addEventListener('ended', () => { this.voiceDone = true; });
    a.play().catch(() => { this.voice = null; });
  }

  // camera shot for a line: wide establishing shot first, then over-the-shoulder close-ups and side two-shots
  pickShot(l) {
    const S = this.people[l.who], L = this.people[this.listenerOf(l.who)] || S;
    if (this.i === 0) return { kind: 'wide' };
    const sp = this.headPos(S, new THREE.Vector3()), lp = this.headPos(L, new THREE.Vector3());
    const dir = sp.clone().sub(lp).setY(0).normalize(), right = new THREE.Vector3(-dir.z, 0, dir.x), side = right.z > 0 ? 1 : -1;   // keep the camera on the open (front) side of the garage
    if (this.i % 3 === 2 || S === L) { const mid = sp.clone().add(lp).multiplyScalar(0.5); return { kind: 'two', from: mid.clone().add(right.clone().multiplyScalar(3.4 * side)).setY(1.55), look: mid.setY(1.4), push: 0.35 }; }
    const from = lp.clone().sub(dir.clone().multiplyScalar(1.25)).add(right.clone().multiplyScalar(0.62 * side)); from.y = lp.y + 0.1;
    return { kind: 'ots', from, look: sp.clone().setY(sp.y - 0.05), push: 0.3 };
  }

  update(dt, cam) {
    if (!this.active) return;
    this.lineT += dt; const l = this.sc.lines[this.i], s = this.shot, k = Math.min(1, this.lineT / Math.max(2, this.minT));
    // listeners turn towards whoever is talking; the speaker turns to their listener
    const spk = this.people[l.who], lis = this.people[this.listenerOf(l.who)];
    for (const [who, p] of Object.entries(this.people)) { const tgt = p === spk ? (lis || p) : spk; if (tgt === p) continue; const a = Math.atan2(tgt.root.position.x - p.root.position.x, tgt.root.position.z - p.root.position.z); let da = a - p.root.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); p.root.rotation.y += da * Math.min(1, dt * 4); }
    cam.fov = 34;
    if (s.kind === 'wide') { cam.position.set(Math.sin(this.lineT * 0.05) * 1.5, 2.4 - k * 0.5, 11 - k * 2.6); cam.lookAt(0, 1.25, 1.8); }
    else { v3.copy(s.look).sub(s.from).normalize().multiplyScalar(s.push * k); cam.position.copy(s.from).add(v3); cam.lookAt(s.look); }
    cam.updateProjectionMatrix();
    if (this.lineT > this.minT && (this.voiceDone || !this.voice || this.lineT > this.minT + 1.5)) this.next();
  }

  input(ev) {
    if (!this.active) return false;
    if (ev === 'ok') { if (this.d.ui.talkTyping()) this.d.ui.talkFinish(); else this.next(); }
    else if (ev === 'back' || ev === 'start') this.end();
    return true;
  }
  stopVoice() { if (this.voice) { this.voice.pause(); this.voice = null; } }
  end() {
    if (!this.active) return; this.active = false; this.stopVoice(); const d = this.d;
    d.ui.talkHide(); d.audio.duck(false); d.show.mode = ''; d.clearShow(); d.show.active = false;
    const cb = this.onDone; this.onDone = null; if (cb) cb();
  }
}
