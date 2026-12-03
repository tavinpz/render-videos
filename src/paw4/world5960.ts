// pw-059 "good boy" (sala, fim de tarde) e pw-060 "yawn" (cozinha à noite, luz acesa) — reaproveitam os cenários 56 e 58.
import * as THREE from "three";
import { KnockWorld, V, cl, sm, L, LV, Shot } from "./world56";
import { DarkWorld } from "./world58";
import { soft } from "./soft";

const relF = (w: { head: THREE.Vector3 }) => {
  const hd = () => w.head.clone();
  return { hd, rel: (a: THREE.Vector3, b: THREE.Vector3) => (u: number) => hd().add(LV(a, b, sm(u))), at: (o = V(0, 0, 0)) => () => hd().add(o) };
};

export class GoodBoyWorld extends KnockWorld {
  phone!: THREE.Group;
  makeShots() {
    const f = (k: string) => this.fr(k); const { hd, rel, at } = relF(this);
    const S: Shot[] = []; const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    add("A", 0, f("phone").t0, rel(V(0.1, 0.1, 1.5), V(0.05, 0.1, 1.35)), at(V(0, 0.03, 0)), 32);
    add("B", f("phone").t0, f("flat").t0, (u) => LV(V(-1.3, 1.1, 2.3), V(-1.0, 1.05, 2.0), sm(u)), () => V(0.5, 0.65, 0.45), 40, hd);
    add("C", f("flat").t0, f("word").t0, rel(V(1.1, 0.35, 1.55), V(0.95, 0.32, 1.4)), at(V(0.1, 0.05, 0)), 36);
    add("D", f("word").t0, f("study").t0, rel(V(-0.6, 0.06, 1.4), V(-0.5, 0.06, 1.25)), at(V(0, 0.04, 0)), 32);
    add("E", f("study").t0, f("praise").t0, rel(V(0.7, 0.05, 1.45), V(0.55, 0.06, 1.3)), at(V(0, 0.3, 0)), 32);
    add("F", f("praise").t0, f("alone").t0, rel(V(-0.7, 0.08, 1.5), V(-0.55, 0.08, 1.35)), at(V(0, 0.3, 0)), 32);
    add("G", f("alone").t0, f("again").t0, rel(V(0.15, 0.12, 1.55), V(0.1, 0.12, 1.4)), at(V(0, 0.05, 0)), 32);
    add("H", f("again").t0, f("look").t0, rel(V(0.9, 0.1, 1.3), V(0.75, 0.1, 1.2)), at(V(0, 0.03, 0)), 34);
    add("I", f("look").t0, f("higher").t0, rel(V(0.0, 0.55, 1.25), V(0.0, 0.5, 1.1)), at(V(0, 0.02, 0)), 34);
    add("J", f("higher").t0, f("end").t0, (u) => LV(V(-0.9, 0.7, 1.9), V(-0.6, 0.65, 1.6), sm(u)), () => this.head.clone().add(V(0, -0.2, 0)), 38, hd);
    add("K", f("end").t0, this.T.total + 1, rel(V(0.15, 0.12, 1.7), V(0.1, 0.1, 1.5)), at(V(0, 0.03, 0)), 32);
    this.shots = S;
  }
  pose(t: number) {
    const f = (k: string) => this.fr(k); const d = this.dog;
    if (!this.phone) {
      this.phone = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.012), soft("#22252E", 0.3)); this.phone.add(body);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ color: "#8FD3FF", toneMapped: false })); scr.position.z = 0.007; this.phone.add(scr);
      this.root.add(this.phone);
      this.door.rotation.y = 0; this.courier.root.visible = false; this.rings.forEach((m) => ((m.material as THREE.MeshBasicMaterial).opacity = 0));
    }
    d.root.position.copy(this.P0); d.root.rotation.y = 0;
    const p: any = { t, sit: 1, ears: 1, eyes: 1, headUp: 1, wag: 0.1 };
    if (t < f("phone").t0) { p.eyes = 0.6; p.tilt = 0.25 * sm(t / 0.25); p.worried = 0.35; p.wag = 0; p.ears = 0.4; }
    else if (t < f("word").t0) { p.eyes = 0.55; p.ears = 0.3; p.worried = 0.4; p.wag = 0; p.turn = 0.1; }
    else if (t < f("voice").t0) { p.ears = 1; p.tilt = 0.2; }
    else if (t < f("study").t0) { p.ears = 0.4; p.tilt = -0.2; p.worried = 0.3; }
    else if (t < f("alone").t0) { p.ears = 1; p.tilt = Math.sin(t * 2) * 0.15; p.wag = 0.25; }
    else if (t < f("again").t0) { p.ears = 0.2; p.eyes = 0.5; p.worried = 0.5; p.wag = 0; }
    else if (t < f("higher").t0) { p.ears = 1; p.headUp = 1; p.wag = 0.4; }
    else if (t < f("end").t0) { p.ears = 1; p.wag = 1; p.tilt = Math.sin(t * 6) * 0.12; d.tongue.visible = true; }
    else { p.eyes = 0.6; p.tilt = 0.25; p.worried = 0.35; p.wag = 0; p.ears = 0.4; }
    d.pose(p);
    if (t >= f("higher").t0 && t < f("end").t0) d.tongue.visible = true;
    // dono: pernas em pé na frente do cachorro, celular na mão até "Look at me"
    const o = this.owner.root; o.visible = true; o.position.set(1.0, 0, 0.75); o.rotation.y = Math.PI + 0.9; this.owner.walk(0, 0);
    this.shh.visible = false;
    this.root.updateMatrixWorld(true); d.head.getWorldPosition(this.head);
    const down = t >= f("look").t0 ? sm((t - f("look").t0) / 0.4) : 0;
    this.phone.visible = down < 0.99;
    this.phone.position.set(L(0.95, 1.1, down), L(1.15, 0.75, down), L(0.55, 0.75, down)); this.phone.rotation.set(-0.5, Math.PI + 0.9, 0);
  }
  update(frame: number, cam: THREE.PerspectiveCamera) {
    const t = frame / 30; this.pose(t);
    const s = this.shots.find((x) => t >= x.a && t < x.b) ?? this.shots[this.shots.length - 1];
    const u = cl((t - s.a) / Math.max(0.01, s.b - s.a)); const p = s.cam(u);
    p.x += Math.sin(t * 1.3) * 0.006; p.y += Math.sin(t * 1.7 + 1) * 0.005;
    cam.position.copy(p); cam.lookAt(s.look(u)); cam.fov = s.fov; cam.updateProjectionMatrix(); return s;
  }
}

export class YawnWorld extends DarkWorld {
  lit(_t: number) { return 1; }
  makeShots() {
    const f = (k: string) => this.fr(k); const { hd, rel, at } = relF(this);
    const S: Shot[] = []; const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    add("A", 0, f("late").t0, rel(V(1.8, 0.15, 1.0), V(1.6, 0.14, 0.9)), at(V(0, 0.03, 0)), 32);
    add("B", f("late").t0, f("have").t0, rel(V(1.5, 0.05, 0.7), V(1.35, 0.05, 0.6)), at(V(0, 0.05, 0)), 30);
    add("C", f("have").t0, f("tired").t0, rel(V(1.3, 0.3, 1.6), V(1.15, 0.28, 1.45)), at(V(0, 0.08, 0)), 34);
    add("D", f("tired").t0, f("guard").t0, rel(V(1.55, 0.08, 0.75), V(1.4, 0.08, 0.65)), at(V(0, 0.04, 0)), 30);
    add("E", f("guard").t0, f("study").t0, (u) => LV(V(1.45, 1.1, 1.85), V(1.25, 1.05, 1.6), sm(u)), () => V(0.6, 0.5, -0.45), 40, hd);
    add("F", f("study").t0, f("fake").t0, rel(V(1.6, 0.06, 1.35), V(1.4, 0.07, 1.15)), at(V(0, 0.3, 0)), 32);
    add("G", f("fake").t0, f("real").t0, rel(V(2.0, 0.35, 0.95), V(1.8, 0.32, 0.85)), at(V(0, 0.3, 0)), 36);
    add("H", f("real").t0, f("stop").t0, rel(V(1.5, 0.06, 0.65), V(1.35, 0.06, 0.55)), at(V(0, 0.02, 0)), 30);
    add("I", f("stop").t0, f("end").t0, rel(V(1.9, 0.22, 0.85), V(1.75, 0.2, 0.75)), at(V(0, 0.12, 0)), 32);
    add("J", f("end").t0, this.T.total + 1, rel(V(2.0, 0.18, 1.15), V(1.8, 0.15, 1.0)), at(V(0, 0.03, 0)), 32);
    this.shots = S;
  }
  pose(t: number) {
    const f = (k: string) => this.fr(k); const d = this.dog;
    this.hemi.color.set("#FFE9CC"); this.hemi.groundColor.set("#5A4A60"); this.hemi.intensity = 0.95; this.moon.intensity = 0.35; this.fillW.intensity = 0.4;
    this.pend.intensity = 6; this.shadeMat.emissiveIntensity = 1; this.hall.intensity = 0;
    this.glints.forEach((g) => ((g.material as THREE.MeshBasicMaterial).opacity = 0));
    (this.halo.material as THREE.MeshBasicMaterial).opacity = 0;
    d.root.position.copy(this.P0); d.root.rotation.y = Math.PI / 2;
    const yawn = (a: number, b: number) => { const u = cl((t - a) / (b - a)); return Math.sin(u * Math.PI); };
    const p: any = { t, sit: 1, ears: 1, eyes: 1, headUp: 1, wag: 0.1 };
    let y = 0;
    if (t < f("late").t0) { p.worried = 0.5; p.ears = 1; p.turn = -0.3; }
    else if (t < f("tired").t0) { y = yawn(f("late").t0 + 0.2, f("tired").t0 - 0.05); }
    else if (t < f("guard").t0) { p.tilt = Math.sin(t * 16) * 0.12 * (1 - cl((t - f("tired").t0) / 0.6)); }
    else if (t < f("study").t0) { p.turn = 0.25; p.ears = 1; }
    else if (t < f("real").t0) { p.ears = 1; p.tilt = 0.15; y = t > f("back").t0 ? yawn(f("back").t0, f("fake").t0) * 0.6 : 0; }
    else if (t < f("stop").t0) { p.ears = 0.6; p.eyes = 0.7; }
    else if (t < f("end").t0) { p.eyes = 0.55; p.worried = 0.3; p.turn = -0.2; }
    else { p.worried = 0.5; p.ears = 1; p.turn = -0.3; }
    p.eyes = Math.min(p.eyes, 1 - y * 0.95); p.headUp = 1; d.pose(p);
    d.head.rotation.x -= y * 0.45; d.tongue.visible = y > 0.15; d.tongue.scale.set(1, 0.6 + y * 1.1, 1);
    this.owner.root.visible = false; this.point.visible = false; this.swHand.visible = false;
    this.root.updateMatrixWorld(true); d.head.getWorldPosition(this.head);
    this.sausage.visible = true; this.sausage.position.set(0.82, 0.635, -0.45); this.sausage.rotation.set(0, 0, 0);
  }
}
