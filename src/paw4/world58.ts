// pw-058 "What your dog thinks when you turn off the lights" — cozinha à noite (v4).
import * as THREE from "three";
import { BISCUIT, Dog } from "../paw3/dog";
import { softDog, soft, plush, texMat, wallTex } from "./soft";
import { V, cl, sm, L, LV, RB, Mh, Legs, arm, Shot, Tempos } from "./world56";

const cv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep = 1) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return t;
};
const tileTex = () => cv(512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#E9DCC6" : "#C9805E"; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = "rgba(80,50,30,0.25)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } }, 4);
const nightTex = () => cv(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0E1A3A"); gr.addColorStop(1, "#28406E"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = "#FFF6D8"; g.beginPath(); g.arc(360, 130, 46, 0, 7); g.fill(); g.fillStyle = "#28406E"; g.beginPath(); g.arc(380, 118, 40, 0, 7); g.fill(); g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 512, Math.random() * 300, 2, 2); g.fillStyle = "#13213F"; for (let i = 0; i < 6; i++) g.fillRect(i * 90, 380 - (i % 3) * 40, 80, 200); });

export class DarkWorld {
  root = new THREE.Group(); dog: Dog; T: Tempos; shots: Shot[] = []; head = new THREE.Vector3();
  owner = new Legs("#4A4F6A", "#F2F2F2"); point = new THREE.Group(); swHand = new THREE.Group();
  sausage = new THREE.Group(); glints: THREE.Mesh[] = []; halo: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#FFF1DC", "#9A7A60", 1.2); moon = new THREE.DirectionalLight("#8FB4FF", 0.0);
  pend = new THREE.PointLight("#FFC27A", 6, 7, 2); hall = new THREE.PointLight("#FFD39A", 0, 6, 2); fillW = new THREE.DirectionalLight("#FFE2B8", 1.2);
  shadeMat = new THREE.MeshStandardMaterial({ color: "#F4D9A8", emissive: "#FFC27A", emissiveIntensity: 1 });
  P0 = V(0, 0, -0.45); PT = V(0.5, 0, -0.45); TAB = V(1.05, 0, -0.45);
  constructor(T: Tempos) {
    this.T = T; this.dog = softDog(BISCUIT);
    for (const e of [this.dog.eyeL, this.dog.eyeR]) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), new THREE.MeshBasicMaterial({ color: "#D8FFF0", transparent: true, opacity: 0, toneMapped: false })); g.position.set(0.012, 0.02, 0.07); e.add(g); this.glints.push(g); }
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 12, 48), new THREE.MeshBasicMaterial({ color: "#FFE07A", toneMapped: false, transparent: true, opacity: 0 }));
    this.halo.rotation.x = Math.PI / 2; this.halo.position.set(0, 0.36, 0); this.dog.head.add(this.halo);
    this.build(); this.root.add(this.dog.root, this.owner.root, this.point, this.swHand); this.makeShots();
  }
  fr(k: string) { return this.T.frases.find((f) => f.k === k)!; }
  wt(k: string, re: RegExp) { return (this.T.palavras.find((w) => w.k === k && re.test(w.w)) ?? this.T.palavras.find((w) => w.k === k)!).t0; }
  build() {
    const r = this.root;
    this.moon.position.set(-2, 3.5, -4); this.moon.target.position.set(0.5, 0, -0.5); this.moon.castShadow = true; this.moon.shadow.mapSize.set(2048, 2048);
    const sc = this.moon.shadow.camera as THREE.OrthographicCamera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; this.moon.shadow.bias = -0.0004; this.moon.shadow.normalBias = 0.02;
    this.fillW.position.set(-3, 5, 4); this.fillW.target.position.set(0, 0, -1); this.fillW.castShadow = true; this.fillW.shadow.mapSize.set(2048, 2048);
    const fc = this.fillW.shadow.camera as THREE.OrthographicCamera; fc.left = -4; fc.right = 4; fc.top = 4; fc.bottom = -4; this.fillW.shadow.normalBias = 0.02;
    this.pend.position.set(1.05, 1.75, -0.45); this.hall.position.set(3.4, 1.4, 0.7);
    r.add(this.hemi, this.moon, this.moon.target, this.fillW, this.fillW.target, this.pend, this.hall);
    r.add(Mh(new THREE.PlaneGeometry(10, 9).rotateX(-Math.PI / 2), texMat(tileTex(), 0.6), V(0, 0, 0), false));
    const wall = texMat(wallTex("#E7EFE6"), 0.95); wall.side = THREE.DoubleSide;
    const back = (x0: number, x1: number, y0: number, y1: number) => r.add(Mh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), wall, V((x0 + x1) / 2, (y0 + y1) / 2, -3), false));
    back(-5, -1.7, 0, 3.2); back(-0.3, 5, 0, 3.2); back(-1.7, -0.3, 0, 1.25); back(-1.7, -0.3, 2.35, 3.2);
    const night = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.5), new THREE.MeshBasicMaterial({ map: nightTex() })); night.position.set(-1, 1.8, -3.6); r.add(night);
    const trim = soft("#F7F2EA", 0.5);
    for (const [x, y, w, h] of [[-1, 1.22, 1.5, 0.08], [-1, 2.38, 1.5, 0.08], [-1.73, 1.8, 0.08, 1.2], [-0.27, 1.8, 0.08, 1.2]] as number[][]) r.add(RB(w, h, 0.1, 0.02, trim, V(x, y, -2.96)));
    // parede direita com vão do corredor (z 0.2..1.2) e interruptor
    const side = (z0: number, z1: number, y0: number, y1: number) => { const m = Mh(new THREE.PlaneGeometry(z1 - z0, y1 - y0), wall, V(3, (y0 + y1) / 2, (z0 + z1) / 2), false); m.rotation.y = -Math.PI / 2; r.add(m); };
    side(-4, 0.2, 0, 3.2); side(1.2, 5, 0, 3.2); side(0.2, 1.2, 2.2, 3.2);
    r.add(Mh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), soft("#B78F6A", 0.8), V(4.5, 0.001, 0.7), false));
    const hallWall = Mh(new THREE.PlaneGeometry(3, 3.2), soft("#F2E2C8", 0.9), V(5.5, 1.6, 0.7), false); hallWall.rotation.y = -Math.PI / 2; r.add(hallWall);
    r.add(RB(0.04, 0.2, 0.13, 0.015, soft("#FFFFFF", 0.4), V(2.98, 1.2, -1.2)), RB(0.04, 0.06, 0.03, 0.01, soft("#D9D2C4", 0.4), V(2.95, 1.2, -1.2)));
    const left = Mh(new THREE.PlaneGeometry(9, 3.2), wall, V(-3.2, 1.6, 0), false); left.rotation.y = Math.PI / 2; r.add(left);
    // armários, bancada, geladeira
    const cab = plush("#6E9C8E"), top = soft("#EDE7DC", 0.35);
    for (const [x0, x1] of [[-3.2, -1.75], [-0.25, 1.9]]) { r.add(RB(x1 - x0, 0.86, 0.6, 0.04, cab, V((x0 + x1) / 2, 0.43, -2.7))); r.add(RB(x1 - x0 + 0.04, 0.05, 0.64, 0.02, top, V((x0 + x1) / 2, 0.885, -2.68))); }
    r.add(RB(1.46, 0.86, 0.6, 0.04, cab, V(-1, 0.43, -2.7)), RB(1.5, 0.05, 0.64, 0.02, top, V(-1, 0.885, -2.68)));
    for (const x of [-2.5, 0.4, 1.3]) r.add(RB(0.8, 0.7, 0.35, 0.04, cab, V(x, 2.0, -2.82)));
    r.add(RB(0.8, 1.9, 0.7, 0.08, soft("#F4F1EA", 0.35), V(-2.75, 0.95, -1.9)));
    for (const [x, c] of [[-0.05, "#D9644F"], [0.15, "#E9B44C"], [0.32, "#5A86B0"]] as [number, string][]) r.add(Mh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 20), soft(c, 0.5), V(x, 0.99, -2.65)));
    // mesa redonda baixa + prato + salsicha + luminária pendente
    const wood = soft("#A9774C", 0.6);
    r.add(Mh(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 48), wood, V(this.TAB.x, 0.56, this.TAB.z)), Mh(new THREE.CylinderGeometry(0.05, 0.08, 0.54, 20), wood, V(this.TAB.x, 0.27, this.TAB.z)));
    r.add(Mh(new THREE.CylinderGeometry(0.17, 0.14, 0.025, 40), soft("#FFFFFF", 0.3), V(0.82, 0.6, -0.45)));
    const s = Mh(new THREE.CapsuleGeometry(0.035, 0.16, 8, 16).rotateZ(Math.PI / 2), soft("#B9533A", 0.45), V(0, 0, 0)); this.sausage.add(s);
    this.sausage.position.set(0.82, 0.635, -0.45); r.add(this.sausage);
    r.add(Mh(new THREE.CylinderGeometry(0.005, 0.005, 1.3, 6), soft("#333", 0.5), V(this.TAB.x, 2.55, this.TAB.z)));
    r.add(Mh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), this.shadeMat, V(this.TAB.x, 1.85, this.TAB.z)));
    // mão que aponta ("leave it") e mão do interruptor
    const p = arm("#E8DCC8", "#F0C29E", true); p.rotation.x = 0.9; this.point.add(p); this.point.visible = false;
    const h = arm("#E8DCC8", "#F0C29E"); h.rotation.y = -Math.PI / 2; this.swHand.add(h); this.swHand.visible = false;
  }
  lit(t: number) {
    const click = this.wt("dark", /out/);
    if (t < this.fr("leave").t0) return 1 - sm((t - 0.06) / 0.1);
    if (t < click) return 1; return 1 - sm((t - click) / 0.08);
  }
  makeShots() {
    const f = (k: string) => this.fr(k); const hd = () => this.head.clone();
    const rel = (a: THREE.Vector3, b: THREE.Vector3) => (u: number) => hd().add(LV(a, b, sm(u)));
    const at = (o = V(0, 0, 0)) => () => hd().add(o);
    const S: Shot[] = []; const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    add("A", 0, f("leave").t0, rel(V(1.8, 0.15, 1.0), V(1.6, 0.14, 0.9)), at(V(0, 0.02, 0)), 32);
    add("B", f("leave").t0, f("left").t0, rel(V(1.3, 0.3, 1.6), V(1.15, 0.28, 1.45)), at(V(0, 0.15, 0)), 34);
    add("C", f("left").t0, f("watched").t0, (u) => LV(V(1.45, 1.1, 1.85), V(1.25, 1.05, 1.6), sm(u)), () => V(0.6, 0.5, -0.45), 40, () => V(0.4, 0.5, -0.45));
    add("D", f("watched").t0, f("dark").t0, rel(V(1.55, 0.08, 0.75), V(1.4, 0.08, 0.65)), at(V(0, 0.04, 0)), 30);
    add("E", f("dark").t0, f("cantsee").t0, (u) => LV(V(2.05, 1.35, -0.45), V(2.62, 1.22, -0.98), sm(u)), () => V(2.97, 1.2, -1.2), 32, () => V(2.97, 1.2, -1.2));
    add("F", f("cantsee").t0, f("this").t0, (u) => LV(V(-1.0, 0.95, 1.5), V(-0.8, 0.9, 1.25), sm(u)), () => V(1.1, 0.55, -0.3), 42, hd);
    add("G", f("this").t0, f("study").t0, rel(V(1.3, 0.12, 1.4), V(1.15, 0.12, 1.2)), at(V(0.1, 0, 0)), 34);
    add("H", f("study").t0, f("more").t0, rel(V(1.6, 0.06, 1.35), V(1.4, 0.07, 1.15)), at(V(0, 0.3, 0)), 32);
    add("H2", f("more").t0, this.wt("more", /food/), rel(V(2.0, 0.35, 0.95), V(1.8, 0.32, 0.85)), at(V(0, 0.15, 0)), 36);
    add("H3", this.wt("more", /food/), f("bad").t0, rel(V(1.25, -0.02, 1.5), V(1.15, 0.0, 1.35)), at(V(0, 0.25, 0)), 30);
    add("I", f("bad").t0, f("know").t0, rel(V(1.9, 0.22, 0.85), V(1.75, 0.2, 0.75)), at(V(0, 0.12, 0)), 32);
    add("J", f("know").t0, f("yours").t0, rel(V(1.5, 0.06, 0.65), V(1.35, 0.06, 0.55)), at(V(0, 0.02, 0)), 30);
    add("K", f("yours").t0, f("end").t0, rel(V(1.0, 0.6, 1.3), V(0.9, 0.55, 1.2)), at(V(0.3, -0.12, 0)), 34);
    add("L", f("end").t0, this.T.total + 1, rel(V(2.0, 0.18, 1.15), V(1.8, 0.15, 1.0)), at(V(0, 0.02, 0)), 32);
    this.shots = S;
  }
  pose(t: number) {
    const f = (k: string) => this.fr(k); const d = this.dog; const R = d.root; const lit = this.lit(t);
    // luzes
    this.hemi.color.set(lit > 0.5 ? "#FFF1DC" : "#7F9BD8"); this.hemi.groundColor.set(lit > 0.5 ? "#9A7A60" : "#1A2340");
    this.hemi.intensity = L(0.3, 1.2, lit); this.moon.intensity = L(1.1, 0, lit); this.fillW.intensity = L(0, 1.2, lit);
    this.pend.intensity = L(0, 6, lit); this.shadeMat.emissiveIntensity = L(0.02, 1, lit);
    this.hall.intensity = t >= this.wt("dark", /out/) ? 3 : 0;
    this.glints.forEach((g) => ((g.material as THREE.MeshBasicMaterial).opacity = (1 - lit) * 0.95));
    // posição
    const sneak0 = f("this").t0, grab = this.wt("more", /food/);
    if (t < sneak0) R.position.copy(this.P0); else R.position.copy(LV(this.P0, this.PT, sm((t - sneak0) / 0.8)));
    R.rotation.y = Math.PI / 2;
    const p: any = { t, ears: 1, eyes: 1, headUp: 1, wag: 0.2 };
    if (t < sneak0) { p.sit = 1; }
    if (t >= f("leave").t0 && t < f("watched").t0) { p.sit = 1; p.headUp = 1; p.turn = -0.35; p.wag = 0.1; }           // olha o dono
    if (t >= f("watched").t0 && t < f("dark").t0) { p.sit = 1; p.turn = Math.sin((t - f("watched").t0) * 7) > 0 ? 0.4 : -0.35; p.wag = 0; }
    if (t >= f("dark").t0 && t < sneak0) { p.sit = 1; p.ears = 1; p.turn = 0.3; }
    if (t >= sneak0 && t < f("study").t0) { p.walk = t * 2.2; p.headUp = 0.9; p.ears = 0.6; p.wag = 0.1; }
    if (t >= f("study").t0 && t < f("bad").t0) { p.headUp = t < grab ? 0.8 : 0.6; p.ears = 1; const c = cl((t - grab) / 0.25); p.tilt = Math.sin(t * 14) * 0.06 * c; }
    if (t >= f("bad").t0 && t < f("know").t0) { p.sit = 1; p.ears = 0.4; p.worried = 0.2; p.wag = 0.6; }
    if (t >= f("know").t0 && t < f("yours").t0) { p.sit = 1; p.ears = 1; p.tilt = 0.18; }
    if (t >= f("yours").t0 && t < f("end").t0) { p.sit = 1; p.ears = 0.6; p.wag = 0.8; }
    if (t >= f("end").t0) { p.sit = 1; p.ears = 1; p.turn = 0.0; }
    d.pose(p);
    if (t >= f("yours").t0 && t < f("end").t0) { d.tongue.visible = true; d.tongue.scale.set(1, 0.7 + 0.5 * Math.abs(Math.sin(t * 9)), 1); }
    (this.halo.material as THREE.MeshBasicMaterial).opacity = t >= f("bad").t0 && t < f("know").t0 ? 0.95 : 0;
    // salsicha: no prato → na boca → some
    this.root.updateMatrixWorld(true); d.head.getWorldPosition(this.head);
    if (t < grab) { this.sausage.visible = t < f("end").t0 || true; this.sausage.position.set(0.82, 0.635, -0.45); this.sausage.rotation.set(0, 0, 0); }
    else if (t < f("bad").t0) { this.sausage.visible = true; const m = this.head.clone().add(V(0.3, -0.12, 0)); this.sausage.position.copy(m); this.sausage.rotation.set(0, Math.PI / 2, 0); }
    else this.sausage.visible = false;
    if (t < 0.15) { this.sausage.visible = false; }               // hook: prato já vazio? não — mostra no escuro
    if (t < f("leave").t0) this.sausage.visible = true;
    if (t >= f("end").t0) this.sausage.visible = true;
    // dono
    const o = this.owner.root; o.visible = t >= f("leave").t0 && t < f("this").t0;
    const sw = this.wt("dark", /light/);
    if (o.visible) {
      if (t < f("watched").t0) { o.position.set(1.75, 0, -1.25); o.rotation.y = -2.2; this.owner.walk(0, 0); }
      else if (t < sw) { const u = sm((t - f("watched").t0) / (sw - f("watched").t0)); o.position.copy(LV(V(1.75, 0, -1.25), V(2.55, 0, -1.0), u)); o.rotation.y = Math.atan2(0.8, 0.25); this.owner.walk(t * 1.6, 1); }
      else if (t < f("cantsee").t0) { o.position.set(2.55, 0, -1.0); o.rotation.y = Math.PI / 2; this.owner.walk(0, 0); }
      else { const u = sm((t - f("cantsee").t0) / 0.8); o.position.copy(LV(V(2.55, 0, -1.0), V(3.6, 0, 0.7), u)); o.rotation.y = Math.atan2(1.05, 1.7); this.owner.walk(t * 1.6, 1); }
    }
    this.point.visible = t >= f("leave").t0 && t < f("left").t0;
    if (this.point.visible) this.point.position.copy(this.head).add(V(0.3, 0.5, 0.7));
    this.swHand.visible = false;
    if (this.swHand.visible) { const u = sm((t - f("dark").t0) / 0.4); this.swHand.position.set(2.88, 1.2, L(-0.7, -1.12, u)); this.swHand.rotation.set(0, Math.PI, 0); }
  }
  update(frame: number, cam: THREE.PerspectiveCamera) {
    const t = frame / 30; this.pose(t);
    const s = this.shots.find((x) => t >= x.a && t < x.b) ?? this.shots[this.shots.length - 1];
    const u = cl((t - s.a) / Math.max(0.01, s.b - s.a)); const p = s.cam(u);
    p.x += Math.sin(t * 1.3) * 0.006; p.y += Math.sin(t * 1.7 + 1) * 0.005;
    cam.position.copy(p); cam.lookAt(s.look(u)); cam.fov = s.fov; cam.updateProjectionMatrix(); return s;
  }
}
