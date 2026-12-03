// pw-057 "What your dog thinks when you cry" — sala à noite (cenário do 056), dona no sofá, bola e cabeça no joelho.
import * as THREE from "three";
import { KnockWorld, V, cl, sm, L, LV, RB, Mh, arm, Shot } from "./world56";
import { soft, plush } from "./soft";

export class CryWorld extends KnockWorld {
  ball!: THREE.Mesh; armL!: THREE.Group; armR!: THREE.Group; person!: THREE.Group; made = false;
  PSofa = V(-1.5, 0, 0.8); FACE = V(-2.36, 1.17, 0.9);
  setup() {
    this.made = true; const r = this.root;
    // noite: céu apagado, abajur e luz morna do sofá mandam na cena
    r.traverse((o) => {
      const h = o as THREE.HemisphereLight; if (h.isHemisphereLight) { h.color.set("#B9B4DC"); h.groundColor.set("#5A4658"); h.intensity = 0.75; }
      const d = o as THREE.DirectionalLight; if (d.isDirectionalLight) { d.color.set("#A9B8F0"); d.intensity = 0.55; }
      const p = o as THREE.PointLight; if (p.isPointLight && p !== this.doorLight) { p.intensity = 9; p.distance = 9; }
      const m = o as THREE.Mesh; if (m.isMesh && (m.material as any).isMeshBasicMaterial && (m.material as any).map && Math.abs(m.position.z + 6.5) < 0.01) (m.material as THREE.MeshBasicMaterial).color.set("#27325E");
    });
    const key = new THREE.PointLight("#FFB877", 7, 8, 2); key.position.set(-1.4, 1.7, 2.0); r.add(key);
    const tv = new THREE.PointLight("#8FB4FF", 1.6, 6, 2); tv.position.set(0.8, 0.9, 2.2); r.add(tv);
    // dona sentada no sofá (z = 0.9), curvada, mãos no rosto
    const g = new THREE.Group(); const pants = plush("#3E5F8A"), sw = plush("#C9B6E4"), skin = soft("#F0C29E", 0.6), hair = plush("#5A3A2A");
    for (const s of [-1, 1]) {
      g.add(Mh(new THREE.CapsuleGeometry(0.085, 0.42, 8, 16).rotateZ(Math.PI / 2), pants, V(-2.46, 0.67, 0.9 + 0.11 * s)));
      g.add(Mh(new THREE.CapsuleGeometry(0.075, 0.42, 8, 16), pants, V(-2.2, 0.36, 0.9 + 0.11 * s)));
      g.add(RB(0.27, 0.1, 0.15, 0.045, soft("#F2F2F2", 0.6), V(-2.13, 0.05, 0.9 + 0.11 * s)));
    }
    const torso = RB(0.4, 0.6, 0.52, 0.17, sw, V(-2.62, 0.98, 0.9)); torso.rotation.z = -0.42; g.add(torso);
    g.add(Mh(new THREE.SphereGeometry(0.15, 28, 20), skin, V(-2.42, 1.2, 0.9)));
    const hr = Mh(new THREE.SphereGeometry(0.165, 28, 20), hair, V(-2.47, 1.24, 0.9)); hr.scale.set(1, 1, 1.05); g.add(hr);
    g.add(Mh(new THREE.SphereGeometry(0.075, 20, 14), hair, V(-2.6, 1.36, 0.9)));
    this.person = g; r.add(g);
    this.armL = arm("#C9B6E4", "#F0C29E"); this.armR = arm("#C9B6E4", "#F0C29E"); r.add(this.armL, this.armR);
    this.ball = Mh(new THREE.SphereGeometry(0.075, 28, 20), plush("#E5533D"), V(0, 0, 0)); r.add(this.ball);
    this.door.rotation.y = 0; this.courier.root.visible = false; this.owner.root.visible = false; this.shh.visible = false;
    this.rings.forEach((m) => ((m.material as THREE.MeshBasicMaterial).opacity = 0));
  }
  makeShots() {
    const f = (k: string) => this.fr(k); const hd = () => this.head.clone();
    const rel = (a: THREE.Vector3, b: THREE.Vector3) => (u: number) => hd().add(LV(a, b, sm(u))); const at = (o = V(0, 0, 0)) => () => hd().add(o);
    const S: Shot[] = []; const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    const mid = (f("study").t0 + f("most").t0) / 2;
    add("A", 0, f("laugh").t0, rel(V(0.0, 0.1, 1.55), V(0.05, 0.1, 1.38)), at(V(0, 0.02, 0)), 32);
    add("B", f("laugh").t0, f("couch").t0, rel(V(0.75, 0.0, 1.45), V(0.6, 0.04, 1.28)), at(V(0, 0.05, 0)), 34);
    add("C", f("couch").t0, f("badday").t0, (u) => LV(V(-0.25, 0.72, 3.0), V(-0.5, 0.7, 2.7), sm(u)), () => V(-2.2, 0.72, 0.9), 40, () => V(-2.3, 0.9, 0.9));
    add("D", f("badday").t0, f("quiet").t0, rel(V(0.2, 0.12, 1.6), V(0.12, 0.1, 1.42)), at(V(0, 0.06, 0)), 32);
    add("E", f("quiet").t0, f("ball").t0, rel(V(-0.75, 0.3, 1.45), V(-0.6, 0.28, 1.3)), at(V(0.02, 0.05, 0)), 36);
    add("F", f("ball").t0, f("nothing").t0, rel(V(0.5, 0.12, 1.75), V(0.38, 0.12, 1.55)), at(V(-0.1, 0.02, 0)), 36);
    add("G", f("nothing").t0, f("head").t0, (u) => LV(V(-0.75, 0.3, 2.75), V(-0.9, 0.28, 2.55), sm(u)), () => V(-1.85, 0.3, 1.1), 36, () => this.ball.position.clone());
    add("H", f("head").t0, f("hand").t0, rel(V(0.3, 0.1, 1.5), V(0.22, 0.1, 1.36)), at(V(-0.05, 0.04, 0)), 34);
    add("I", f("hand").t0, f("start").t0, rel(V(-0.1, 0.45, 1.6), V(-0.08, 0.4, 1.45)), at(V(-0.05, 0.12, 0)), 34);
    add("J", f("start").t0, f("study").t0, rel(V(0.55, 0.05, 1.4), V(0.45, 0.06, 1.28)), at(V(0, 0.05, 0)), 34);
    add("K1", f("study").t0, mid, rel(V(0.4, 0.05, 1.6), V(0.3, 0.06, 1.48)), at(V(0, 0.34, 0)), 32);
    add("K2", mid, f("most").t0, rel(V(-0.25, 0.08, 1.7), V(-0.18, 0.08, 1.55)), at(V(0, 0.36, 0)), 32);
    add("L", f("most").t0, f("me").t0, rel(V(0.5, 0.1, 1.55), V(0.4, 0.1, 1.42)), at(V(0, 0.34, 0)), 34);
    add("M", f("me").t0, f("stay").t0, rel(V(0.12, 0.1, 1.4), V(0.1, 0.1, 1.25)), at(V(0, 0.03, 0)), 30);
    add("N", f("stay").t0, f("end").t0, (u) => LV(V(0.1, 1.25, 2.9), V(-0.1, 1.2, 2.6), sm(u)), () => V(-2.0, 0.62, 0.9), 38, hd);
    add("O", f("end").t0, this.T.total + 1, rel(V(0.25, 0.15, 1.6), V(0.2, 0.13, 1.45)), at(V(-0.02, 0.03, 0)), 32);
    this.shots = S;
  }
  pose(t: number) {
    if (!this.made) this.setup();
    const f = (k: string) => this.fr(k); const d = this.dog; const R = d.root;
    const p: any = { t, ears: 1, wag: 0.1, eyes: 1, headUp: 1 };
    const YS = -0.4;                       // de frente para o sofá, 3/4 para a câmera
    const walk0 = f("ball").t0, walk1 = f("nothing").t0 - 0.1;
    if (t < f("laugh").t0) { const w = sm((t - 0.15) / 0.3); R.position.copy(this.P0); R.rotation.y = 0; p.lie = 1; p.headUp = L(0.1, 1, w); p.eyes = L(0.2, 1, w); p.ears = sm((t - 0.25) / 0.2); p.wag = 0; }
    else if (t < f("couch").t0) { R.position.copy(this.P0); R.rotation.y = 0; p.lie = 1; p.tilt = 0.28 * sm((t - f("laugh").t0) / 0.25); p.wag = 0; }
    else if (t < f("badday").t0) { R.position.copy(this.P0); R.rotation.y = -0.5; p.lie = 1; p.turn = -0.45; p.wag = 0; }
    else if (t < f("quiet").t0) { R.position.copy(this.P0); R.rotation.y = 0; p.lie = 1; p.tilt = -0.22; p.worried = 0.6; p.wag = 0; }
    else if (t < walk0) { R.position.copy(this.P0); R.rotation.y = L(0, -0.5, sm((t - f("quiet").t0) / 0.4)); p.lie = 1 - sm((t - f("quiet").t0) / 0.35); p.worried = 0.5; p.ears = 0.5; p.turn = -0.3; }
    else if (t < walk1) { const u = sm((t - walk0) / (walk1 - walk0)); R.position.copy(LV(this.P0, this.PSofa, u)); R.rotation.y = Math.atan2(this.PSofa.x - this.P0.x, this.PSofa.z - this.P0.z); p.walk = t * 4.2; p.wag = 0.7; }
    else { R.position.copy(this.PSofa); R.rotation.y = YS; p.sit = 1; p.turn = -0.3; }
    if (t >= walk1) {
      if (t < f("head").t0) { p.ears = 0.4; p.worried = 0.5; p.wag = 0; p.tilt = 0.15; }
      else if (t < f("hand").t0) { const u = sm((t - f("head").t0) / 0.3); R.position.x = L(this.PSofa.x, this.PSofa.x - 0.14, u); p.headUp = L(1, 0.55, u); p.tilt = 0.3 * u; p.eyes = 0.75; p.worried = 0.4; p.ears = 0.3; p.wag = 0.1; }
      else if (t < f("study").t0) { R.position.x = this.PSofa.x - 0.14; p.headUp = 0.6; p.tilt = 0.25; p.ears = 0.6; p.eyes = t < f("start").t0 ? 0.7 : 1; p.wag = t < f("start").t0 ? 0.3 : 0.9; }
      else if (t < f("me").t0) { R.position.x = this.PSofa.x - 0.14; p.headUp = 0.75; p.tilt = Math.sin(t * 2) * 0.12; p.ears = 1; p.wag = 0.35; p.turn = -0.15; }
      else if (t < f("stay").t0) { R.position.x = this.PSofa.x - 0.14; p.ears = 1; p.turn = 0.35; p.wag = 0.4; }
      else if (t < f("end").t0) { R.position.x = this.PSofa.x - 0.14; p.headUp = 0.6; p.tilt = 0.25; p.eyes = 0.55; p.wag = 0.5; p.ears = 0.5; }
      else { R.position.x = this.PSofa.x - 0.14; p.headUp = 0.9; p.ears = 1; p.tilt = 0.2 * sm((t - f("end").t0) / 0.3); p.worried = 0.4; p.wag = 0.1; }
    }
    d.pose(p);
    this.root.updateMatrixWorld(true); d.head.getWorldPosition(this.head);
    // bola: na boca enquanto anda, depois cai aos pés dela
    const drop = f("nothing").t0 - 0.1; const fw = V(Math.sin(R.rotation.y), 0, Math.cos(R.rotation.y));
    this.ball.visible = t >= f("quiet").t0 + 0.45;
    if (t < drop) this.ball.position.copy(this.head).add(fw.multiplyScalar(0.27)).add(V(0, -0.12, 0));
    else { const u = cl((t - drop) / 0.5); const b = Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * 0.16; this.ball.position.set(L(-1.7, -1.9, u), 0.075 + L(0.45, 0, sm(u * 2)) + b, L(1.2, 1.45, u)); }
    // mãos: as duas no rosto; a de fora desce para a cabeça dele em "Your hand moves"
    const sob = Math.sin(t * 9) * 0.008 * (t < f("start").t0 ? 1 : 0.3);
    this.person.position.y = sob;
    const face = (s: number) => this.FACE.clone().add(V(0.07, sob, 0.085 * s));
    this.armL.position.copy(face(-1)); this.armL.rotation.set(-Math.PI / 2, 0, 0.5);
    const pat = t >= f("hand").t0 ? sm((t - f("hand").t0) / 0.45) : 0;
    const top = this.head.clone().add(V(-0.02, 0.2 + (pat > 0.95 ? Math.sin(t * 7) * 0.012 : 0), 0.02));
    const hp = LV(face(1), top, pat); this.armR.position.copy(hp);
    if (pat <= 0) this.armR.rotation.set(-Math.PI / 2, 0, 0.5);
    else { const sh = V(-2.5, 1.05, 1.0); const dir = sh.clone().sub(hp).normalize(); this.armR.lookAt(hp.clone().sub(dir)); }
  }
  update(frame: number, cam: THREE.PerspectiveCamera) {
    const t = frame / 30; this.pose(t);
    const s = this.shots.find((x) => t >= x.a && t < x.b) ?? this.shots[this.shots.length - 1];
    const u = cl((t - s.a) / Math.max(0.01, s.b - s.a)); const p = s.cam(u);
    p.x += Math.sin(t * 1.3) * 0.006; p.y += Math.sin(t * 1.7 + 1) * 0.005;
    cam.position.copy(p); cam.lookAt(s.look(u)); cam.fov = s.fov; cam.updateProjectionMatrix(); return s;
  }
}
