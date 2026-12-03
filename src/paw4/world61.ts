// pw-061 "What your dog thinks when you pet another dog" — sala de dia (cenário do 056), cachorro de pelúcia como rival.
import * as THREE from "three";
import { WOLF } from "../paw3/dog";
import { KnockWorld, V, cl, sm, L, LV, arm, Shot } from "./world56";
import { softDog } from "./soft";

export class JealousWorld extends KnockWorld {
  toy = softDog(WOLF); hand!: THREE.Group; made = false; toyHead = new THREE.Vector3();
  PT = V(0.95, 0, 0.5); PB = V(0.62, 0, 0.62); OW = V(1.45, 0, 0.3);
  setup() {
    this.made = true; this.toy.root.scale.setScalar(0.55); this.root.add(this.toy.root);
    this.hand = arm("#E8DCC8", "#F0C29E"); this.root.add(this.hand);
    this.door.rotation.y = 0; this.courier.root.visible = false; this.shh.visible = false;
    this.rings.forEach((m) => ((m.material as THREE.MeshBasicMaterial).opacity = 0));
  }
  makeShots() {
    const f = (k: string) => this.fr(k); const hd = () => this.head.clone(); const th = () => this.toyHead.clone();
    const rel = (a: THREE.Vector3, b: THREE.Vector3) => (u: number) => hd().add(LV(a, b, sm(u))); const at = (o = V(0, 0, 0)) => () => hd().add(o);
    const S: Shot[] = []; const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    const mid = (f("study").t0 + f("most").t0) / 2;
    add("A", 0, f("smell").t0, rel(V(0.25, 0.08, 1.5), V(0.2, 0.08, 1.3)), at(V(0, 0.02, 0)), 32);
    add("B", f("smell").t0, f("pet").t0, rel(V(-0.6, 0.02, 1.4), V(-0.45, 0.04, 1.25)), at(V(0, 0.04, 0)), 34);
    add("C", f("pet").t0, f("count").t0, (u) => LV(V(-0.5, 0.75, 2.9), V(-0.3, 0.7, 2.6), sm(u)), () => V(0.55, 0.42, 0.45), 40, th);
    add("D", f("count").t0, f("mine").t0, (u) => th().add(LV(V(-0.3, 0.12, 1.25), V(-0.22, 0.12, 1.1), sm(u))), () => th().add(V(0, 0.08, 0)), 34, th);
    add("E", f("mine").t0, f("push").t0, rel(V(0.15, 0.1, 1.35), V(0.1, 0.1, 1.2)), at(V(0, 0.04, 0)), 30);
    add("F", f("push").t0, f("study").t0, (u) => LV(V(-0.2, 0.55, 2.7), V(0.0, 0.5, 2.45), sm(u)), () => V(0.75, 0.38, 0.55), 38, hd);
    add("G1", f("study").t0, mid, rel(V(0.5, 0.05, 1.6), V(0.4, 0.06, 1.46)), at(V(0, 0.36, 0)), 32);
    add("G2", mid, f("most").t0, rel(V(-0.3, 0.08, 1.7), V(-0.22, 0.08, 1.55)), at(V(0, 0.36, 0)), 32);
    add("H", f("most").t0, f("snap").t0, rel(V(0.45, 0.1, 1.55), V(0.35, 0.1, 1.42)), at(V(0, 0.36, 0)), 34);
    add("I", f("snap").t0, f("fake").t0, rel(V(-0.15, 0.1, 1.3), V(-0.1, 0.1, 1.15)), at(V(0, 0.04, 0)), 30);
    add("J", f("fake").t0, f("end").t0, (u) => th().add(LV(V(0.2, 0.3, 1.2), V(0.15, 0.28, 1.05), sm(u))), () => th(), 34, th);
    add("K", f("end").t0, this.T.total + 1, rel(V(0.3, 0.1, 1.6), V(0.22, 0.08, 1.35)), at(V(0, 0.02, 0)), 32);
    this.shots = S;
  }
  pose(t: number) {
    if (!this.made) this.setup();
    const f = (k: string) => this.fr(k); const d = this.dog; const R = d.root;
    const p: any = { t, sit: 1, ears: 1, wag: 0, eyes: 1, headUp: 1 };
    const w0 = f("push").t0, w1 = this.wt("push", /Right/);
    const pushed = sm((t - w1 + 0.1) / 0.3);
    if (t < w0) { R.position.copy(this.P0); R.rotation.y = 0.35; }
    else if (t < w1) { const u = sm((t - w0) / (w1 - w0)); R.position.copy(LV(this.P0, this.PB, u)); R.rotation.y = 0.9; p.sit = 0; p.walk = t * 4.2; p.wag = 0.4; }
    else { R.position.copy(this.PB); R.rotation.y = 0.15; }
    if (t < f("smell").t0) { p.eyes = 0.55; p.turn = 0.3 * sm(t / 0.3); p.ears = 1; p.worried = 0.2; }
    else if (t < f("pet").t0) { p.tilt = Math.sin(t * 14) * 0.06; p.headUp = 0.85; p.eyes = 0.7; p.turn = 0.25; }
    else if (t < f("count").t0) { p.turn = 0.45; p.eyes = 0.6; p.worried = 0.4; }
    else if (t < f("mine").t0) { p.turn = 0.45; p.eyes = 0.6; }
    else if (t < w0) { p.worried = 0.8; p.ears = 0.3; p.tilt = -0.2; p.eyes = 0.8; }
    else if (t >= w1 && t < f("study").t0) { p.ears = 1; p.wag = 0.8; p.tilt = 0.15; }
    else if (t >= f("study").t0 && t < f("snap").t0) { p.ears = 1; p.wag = 0.4; p.tilt = Math.sin(t * 2) * 0.12; }
    else if (t >= f("snap").t0 && t < f("fake").t0) { const b = cl(1 - Math.abs(t - this.wt("snap", /snapped/) - 0.1) / 0.18); p.bark = b; p.eyes = 0.7; }
    else if (t >= f("fake").t0 && t < f("end").t0) { p.turn = 0.4; p.eyes = 0.55; p.ears = 0.6; }
    else if (t >= f("end").t0) { p.eyes = 0.55; p.turn = 0.3; p.ears = 1; p.worried = 0.2; }
    d.pose(p);
    if (p.bark !== undefined) { const b = p.bark as number; d.head.rotation.x -= b * 0.25; d.tongue.visible = b > 0.2; }
    // rival de pelúcia: parado, tomba quando é empurrado
    const T = this.toy; T.pose({ t: 0, sit: 1, ears: 1, eyes: 1, headUp: 1, wag: 0 } as any);
    T.root.position.copy(LV(this.PT, V(1.3, 0.05, 0.85), pushed)); T.root.rotation.set(0, -0.45, -pushed * 1.35);
    // dono em pé; a mão faz carinho no rival e depois em mim
    const o = this.owner.root; o.visible = true; o.position.copy(this.OW); o.rotation.y = Math.PI + 1.0; this.owner.walk(0, 0);
    this.root.updateMatrixWorld(true); d.head.getWorldPosition(this.head); T.head.getWorldPosition(this.toyHead);
    const onMe = sm((t - w1 - 0.25) / 0.4);
    const tgt = LV(this.toyHead.clone().add(V(0, 0.13, 0)), this.head.clone().add(V(0, 0.2, 0)), onMe);
    const patting = (t >= f("pet").t0 && t < w0) || t >= f("study").t0;
    tgt.y += patting ? Math.abs(Math.sin(t * 8)) * 0.05 : 0.06;
    this.hand.visible = t >= f("pet").t0 - 0.2; this.hand.position.copy(tgt);
    const sh = this.OW.clone().add(V(-0.1, 1.25, 0.1)); const dir = sh.sub(tgt).normalize(); this.hand.lookAt(tgt.clone().sub(dir));
  }
  update(frame: number, cam: THREE.PerspectiveCamera) {
    const t = frame / 30; this.pose(t);
    const s = this.shots.find((x) => t >= x.a && t < x.b) ?? this.shots[this.shots.length - 1];
    const u = cl((t - s.a) / Math.max(0.01, s.b - s.a)); const p = s.cam(u);
    p.x += Math.sin(t * 1.3) * 0.006; p.y += Math.sin(t * 1.7 + 1) * 0.005;
    cam.position.copy(p); cam.lookAt(s.look(u)); cam.fov = s.fov; cam.updateProjectionMatrix(); return s;
  }
}
