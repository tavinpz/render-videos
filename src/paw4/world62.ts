// pw-062 "I know exactly how long you were gone" — sala de dia (cenário do 056), dono chega pela porta. Teste curto (8–10 s).
import * as THREE from "three";
import { KnockWorld, V, cl, sm, LV, Shot } from "./world56";

export class GoneWorld extends KnockWorld {
  made = false; P1 = V(0.6, 0, -0.45);
  makeShots() {
    const f = (k: string) => this.fr(k); const hd = () => this.head.clone();
    const rel = (a: THREE.Vector3, b: THREE.Vector3) => (u: number) => hd().add(LV(a, b, sm(u))); const at = (o = V(0, 0, 0)) => () => hd().add(o);
    const S: Shot[] = []; const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    const h2 = this.wt("hook", /long/), s2 = this.wt("study", /timed/);
    add("A1", 0, h2, rel(V(0.0, 0.1, 1.55), V(0.04, 0.1, 1.38)), at(V(0, 0.02, 0)), 32);
    add("A2", h2, f("t30").t0, rel(V(0.7, 0.05, 1.3), V(0.58, 0.06, 1.18)), at(V(0, 0.04, 0)), 34);
    add("B", f("t30").t0, f("t2").t0, rel(V(-0.75, 0.12, -1.25), V(-0.65, 0.12, -1.12)), at(V(0.05, 0.04, 0)), 36);
    add("C", f("t2").t0, f("study").t0, rel(V(-0.25, 0.3, -1.55), V(-0.2, 0.25, -1.3)), at(V(0, -0.02, 0)), 36);
    add("D1", f("study").t0, s2, rel(V(-0.5, 0.05, -1.55), V(-0.42, 0.06, -1.42)), at(V(0, 0.36, 0)), 32);
    add("D2", s2, f("end").t0, rel(V(0.35, 0.08, -1.65), V(0.28, 0.08, -1.5)), at(V(0, 0.36, 0)), 32);
    add("E", f("end").t0, this.T.total + 1, rel(V(0.05, 0.12, 1.7), V(0.02, 0.1, 1.45)), at(V(0, 0.02, 0)), 32);
    this.shots = S;
  }
  pose(t: number) {
    if (!this.made) { this.made = true; this.courier.root.visible = false; this.shh.visible = false; this.rings.forEach((m) => ((m.material as THREE.MeshBasicMaterial).opacity = 0)); }
    const f = (k: string) => this.fr(k); const d = this.dog; const R = d.root;
    const p: any = { t, sit: 1, ears: 1, wag: 0, eyes: 1, headUp: 1 };
    const home = t >= f("t30").t0 && t < f("end").t0;
    if (!home) { R.position.copy(this.P0); R.rotation.y = 0; p.sit = 0; p.lie = 1; p.tilt = t < f("t30").t0 ? 0.22 * sm(t / 0.3) : 0.22; p.headUp = 1; p.eyes = 0.75; }
    else { R.position.copy(this.P1); R.rotation.y = Math.PI; }
    if (home && t < f("t2").t0) { p.wag = 0.25; p.tilt = 0.1; }
    else if (home && t < f("study").t0) { const k = sm((t - f("t2").t0) / 0.2); p.sit = 0; p.wag = 1; p.tilt = Math.sin(t * 13) * 0.2 * k; R.position.y = Math.abs(Math.sin(t * 11)) * 0.09 * k; R.rotation.y = Math.PI + Math.sin(t * 13) * 0.18 * k; }
    else if (home) { p.wag = 0.6; p.tilt = Math.sin(t * 2.5) * 0.14; }
    d.pose(p);
    if (home && t >= f("t2").t0 && t < f("study").t0) { d.tongue.visible = true; }
    // porta aberta e dono entrando enquanto ele está em casa
    const op = home ? sm((t - f("t30").t0 + 0.25) / 0.4) : 0; this.door.rotation.y = op * 1.35; this.doorLight.intensity = op * 2.5;
    const o = this.owner.root; o.visible = home;
    if (o.visible) { const u = sm((t - f("t30").t0) / 1.1); o.position.copy(LV(V(1.3, 0, -3.3), V(1.75, 0, -2.2), u)); o.rotation.y = 0; this.owner.walk(t * 1.7, u < 1 ? 1 : 0); }
    this.root.updateMatrixWorld(true); d.head.getWorldPosition(this.head);
  }
  update(frame: number, cam: THREE.PerspectiveCamera) {
    const t = frame / 30; this.pose(t);
    const s = this.shots.find((x) => t >= x.a && t < x.b) ?? this.shots[this.shots.length - 1];
    const u = cl((t - s.a) / Math.max(0.01, s.b - s.a)); const p = s.cam(u);
    p.x += Math.sin(t * 1.3) * 0.006; p.y += Math.sin(t * 1.7 + 1) * 0.005;
    cam.position.copy(p); cam.lookAt(s.look(u)); cam.fov = s.fov; cam.updateProjectionMatrix(); return s;
  }
}
