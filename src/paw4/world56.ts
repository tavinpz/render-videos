// pw-056 "What your dog thinks when someone knocks" — sala mobiliada, porta azul, luz macia (v4).
import * as THREE from "three";
import { BISCUIT, Dog } from "../paw3/dog";
import { softDog, soft, plush, texMat, woodTex, wallTex, rugTex, outsideTex, boxTex } from "./soft";

export type Frase = { k: string; t0: number; t1: number; txt: string };
export type Tempos = { total: number; frases: Frase[]; palavras: { w: string; t0: number; t1: number; k: string }[] };
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
export const L = (a: number, b: number, u: number) => a + (b - a) * u;
export const LV = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);
export const RB = (w: number, h: number, d: number, r: number, m: THREE.Material, p: THREE.Vector3) => {
  const g = new THREE.BoxGeometry(w, h, d, 8, 8, 8); const pos = g.attributes.position; const v = new THREE.Vector3();
  const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const c = V(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z)));
    const n = v.clone().sub(c); if (n.lengthSq() > 0) n.setLength(r); pos.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z);
  }
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, m); mesh.position.copy(p); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
};
export const Mh = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Vector3, cast = true) => { const x = new THREE.Mesh(g, m); x.position.copy(p); x.castShadow = cast; x.receiveShadow = true; return x; };

export type Shot = { k: string; a: number; b: number; cam: (u: number) => THREE.Vector3; look: (u: number) => THREE.Vector3; fov: number; focus: () => THREE.Vector3; blur?: number };

// pernas de gente (do joelho para baixo + coxa) — refs mostram só pernas/braços, nunca o corpo de feijão
export class Legs {
  root = new THREE.Group(); l = new THREE.Group(); r = new THREE.Group();
  constructor(pants: string, shoe: string) {
    for (const [g, s] of [[this.l, -1], [this.r, 1]] as [THREE.Group, number][]) {
      g.position.set(0.11 * s, 0.95, 0);
      const thigh = Mh(new THREE.CapsuleGeometry(0.085, 0.5, 8, 16), plush(pants), V(0, -0.3, 0)); g.add(thigh);
      const shin = Mh(new THREE.CapsuleGeometry(0.075, 0.42, 8, 16), plush(pants), V(0, -0.68, 0)); g.add(shin);
      const sh = RB(0.15, 0.1, 0.27, 0.045, soft(shoe, 0.6), V(0, -0.93, 0.05)); g.add(sh);
      this.root.add(g);
    }
  }
  walk(ph: number, amt: number) { this.l.rotation.x = Math.sin(ph * Math.PI * 2) * 0.45 * amt; this.r.rotation.x = -Math.sin(ph * Math.PI * 2) * 0.45 * amt; }
}
export const arm = (sleeve: string, skin: string, finger = false) => {
  const g = new THREE.Group();
  g.add(Mh(new THREE.CapsuleGeometry(0.06, 0.42, 8, 16).rotateX(Math.PI / 2), plush(sleeve), V(0, 0, -0.25)));
  const hand = Mh(new THREE.SphereGeometry(0.07, 24, 16), soft(skin, 0.6), V(0, 0, 0.02)); hand.scale.set(1, 1.15, 0.7); g.add(hand);
  if (finger) g.add(Mh(new THREE.CapsuleGeometry(0.022, 0.09, 6, 10), soft(skin, 0.6), V(0, 0.12, 0.03)));
  return g;
};

export class KnockWorld {
  root = new THREE.Group();
  dog: Dog;
  door = new THREE.Group();
  owner = new Legs("#3E5F8A", "#F2F2F2");
  courier = new Legs("#8C7A5C", "#5A4636");
  courierArms = new THREE.Group();
  shh = new THREE.Group();
  rings: THREE.Mesh[] = [];
  doorLight = new THREE.PointLight("#FFF4DE", 0, 6, 2);
  shots: Shot[] = [];
  T: Tempos;
  head = new THREE.Vector3();
  P0 = V(0, 0, 0.35); PD = V(1.25, 0, -1.85); PS = V(0.3, 0, -1.7); PW = V(-1.5, 0.43, -2.42);
  constructor(T: Tempos) {
    this.T = T;
    this.dog = softDog(BISCUIT);
    this.build();
    this.root.add(this.dog.root, this.owner.root, this.courier.root, this.shh);
    this.makeShots();
  }
  fr(k: string) { return this.T.frases.find((f) => f.k === k)!; }
  wt(k: string, re: RegExp) { return (this.T.palavras.find((w) => w.k === k && re.test(w.w)) ?? this.T.palavras.find((w) => w.k === k)!).t0; }

  build() {
    const r = this.root;
    // luz: céu suave + sol morno da janela + abajur + luz da porta
    r.add(new THREE.HemisphereLight("#FFF1DC", "#9A7A60", 1.35));
    const sun = new THREE.DirectionalLight("#FFE2B8", 2.3); sun.position.set(-3.5, 5.5, 3.5); sun.target.position.set(0, 0, -1);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 16;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4; r.add(sun, sun.target);
    const lamp = new THREE.PointLight("#FFC27A", 5, 6, 2); lamp.position.set(-2.5, 1.6, -2.2); r.add(lamp);
    this.doorLight.position.set(1.3, 1.3, -2.5); r.add(this.doorLight);
    // chão, paredes, rodapé
    const floor = Mh(new THREE.PlaneGeometry(10, 9).rotateX(-Math.PI / 2), texMat(woodTex(), 0.7), V(0, 0, 0), false); r.add(floor);
    const wall = texMat(wallTex(), 0.95); wall.side = THREE.DoubleSide; const wainscot = soft("#D8C6AC", 0.9);
    // parede do fundo (z=-3) com vão da porta x 0.8..1.8 e da janela x -2.1..-0.9 (y 0.85..2.05)
    const back = (x0: number, x1: number, y0: number, y1: number) => { const w = x1 - x0, h = y1 - y0; if (w > 0 && h > 0) r.add(Mh(new THREE.PlaneGeometry(w, h), wall, V((x0 + x1) / 2, (y0 + y1) / 2, -3), false)); };
    back(-5, -2.1, 0, 3.2); back(-2.1, -0.9, 0, 0.85); back(-2.1, -0.9, 2.05, 3.2); back(-0.9, 0.8, 0, 3.2); back(0.8, 1.8, 2.15, 3.2); back(1.8, 5, 0, 3.2);
    for (const [x0, x1] of [[-5, 0.8], [1.8, 5]]) r.add(RB(x1 - x0, 0.75, 0.04, 0.01, wainscot, V((x0 + x1) / 2, 0.375, -2.98)));
    r.add(RB(10, 0.1, 0.05, 0.015, soft("#F6EEE2", 0.6), V(0, 0.05, -2.96)));
    const left = Mh(new THREE.PlaneGeometry(9, 3.2), wall, V(-3.6, 1.6, 0), false); left.rotation.y = Math.PI / 2; r.add(left);
    const right = Mh(new THREE.PlaneGeometry(9, 3.2), wall, V(3.6, 1.6, 0), false); right.rotation.y = -Math.PI / 2; r.add(right);
    // lá fora (visto pela porta e pela janela)
    const out = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: outsideTex(), toneMapped: true }));
    out.position.set(0, 2.2, -6.5); r.add(out);
    const porch = Mh(new THREE.PlaneGeometry(4, 3).rotateX(-Math.PI / 2), soft("#D9CDBB", 0.9), V(1.3, -0.01, -4.5), false); r.add(porch);
    // batente branco + porta azul (pivô na dobradiça x=0.82)
    const trim = soft("#F7F2EA", 0.5);
    for (const [x, y, w, h] of [[0.75, 1.1, 0.1, 2.25], [1.85, 1.1, 0.1, 2.25], [1.3, 2.2, 1.2, 0.1]] as number[][]) r.add(RB(w, h, 0.08, 0.02, trim, V(x, y, -2.97)));
    const blue = soft("#3F6F92", 0.55);
    const leaf = RB(0.98, 2.13, 0.06, 0.02, blue, V(-0.49, 1.07, 0)); this.door.add(leaf);
    for (const [y, h] of [[0.55, 0.7], [1.5, 0.85]]) this.door.add(RB(0.72, h, 0.03, 0.02, soft("#4B7FA4", 0.55), V(-0.49, y, 0.04)));
    const knob = Mh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshStandardMaterial({ color: "#E7B84A", roughness: 0.3, metalness: 0.8 }), V(-0.86, 1.0, 0.06)); this.door.add(knob);
    this.door.position.set(1.78, 0, -3.0); r.add(this.door);
    r.add(Mh(new THREE.PlaneGeometry(0.9, 0.55).rotateX(-Math.PI / 2), soft("#9A6B45", 1), V(1.3, 0.004, -2.55), false));
    // janela (fundo, à esquerda)
    for (const [x, y, w, h] of [[-1.5, 0.82, 1.32, 0.08], [-1.5, 2.08, 1.32, 0.08], [-2.13, 1.45, 0.08, 1.3], [-0.87, 1.45, 0.08, 1.3]] as number[][]) r.add(RB(w, h, 0.1, 0.02, trim, V(x, y, -2.96)));
    r.add(RB(1.4, 0.06, 0.24, 0.02, trim, V(-1.5, 0.8, -2.86)));
    r.add(RB(1.35, 0.4, 0.55, 0.08, plush("#C98A6B"), V(-1.5, 0.2, -2.68)), RB(1.25, 0.1, 0.5, 0.05, plush("#E9D7BD"), V(-1.5, 0.43, -2.68)));
    // tapete redondo
    const rug = Mh(new THREE.CircleGeometry(1.25, 64).rotateX(-Math.PI / 2), texMat(rugTex(), 1), V(0, 0.006, 0.25), false); r.add(rug);
    // sofá verde-sálvia (esquerda)
    const sage = plush("#8FAE8B"), sageDk = plush("#7E9C7A");
    const sofa = new THREE.Group();
    sofa.add(RB(0.95, 0.42, 2.1, 0.1, sageDk, V(0, 0.21, 0)), RB(0.25, 0.75, 2.1, 0.1, sage, V(-0.4, 0.55, 0)));
    for (const z of [-0.5, 0.5]) sofa.add(RB(0.72, 0.18, 0.98, 0.08, sage, V(0.08, 0.5, z)));
    for (const z of [-1.02, 1.02]) sofa.add(RB(0.95, 0.58, 0.18, 0.08, sage, V(0, 0.33, z)));
    sofa.add(RB(0.32, 0.32, 0.12, 0.08, plush("#E9A86A"), V(-0.2, 0.75, -0.55)));
    sofa.position.set(-2.75, 0, 0.6); r.add(sofa);
    // abajur de pé
    r.add(Mh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 12), soft("#3A3A3A", 0.4), V(-2.5, 0.75, -2.2)));
    r.add(Mh(new THREE.CylinderGeometry(0.17, 0.27, 0.3, 28, 1, true), new THREE.MeshStandardMaterial({ color: "#FFE6BE", emissive: "#FFC98A", emissiveIntensity: 0.9, side: THREE.DoubleSide }), V(-2.5, 1.6, -2.2)));
    // planta perto da porta
    r.add(Mh(new THREE.CylinderGeometry(0.17, 0.13, 0.36, 24), soft("#C9784E", 0.7), V(2.35, 0.18, -2.6)));
    for (const [x, y, z, s] of [[2.35, 0.6, -2.6, 0.22], [2.25, 0.82, -2.55, 0.17], [2.47, 0.78, -2.65, 0.16], [2.33, 1.0, -2.62, 0.12]]) r.add(Mh(new THREE.SphereGeometry(s, 24, 16), plush("#5E9A5A"), V(x, y, z)));
    // quadros e prateleira
    for (const [x, y, c] of [[-0.25, 1.75, "#E7B98A"], [0.25, 1.55, "#9BC1D9"]] as [number, number, string][]) { r.add(RB(0.36, 0.44, 0.04, 0.01, soft("#7A5236", 0.5), V(x, y, -2.97))); r.add(Mh(new THREE.PlaneGeometry(0.28, 0.36), soft(c, 0.9), V(x, y, -2.945), false)); }
    r.add(RB(1.1, 0.05, 0.25, 0.01, soft("#A9774C", 0.6), V(2.7, 1.3, -2.87)));
    for (let i = 0; i < 6; i++) r.add(RB(0.07, 0.2 + (i % 3) * 0.04, 0.17, 0.01, soft(["#D9644F", "#E9B44C", "#5A86B0", "#79A86B", "#C98AB8", "#E58A5A"][i], 0.7), V(2.32 + i * 0.09, 1.43 + (i % 3) * 0.02, -2.86)));
    // anéis de som (saem da porta)
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
      m.position.set(1.3, 1.15, -2.9); this.rings.push(m); r.add(m);
    }
    // entregador: pernas + braços segurando a caixa (lá fora)
    this.courier.root.position.set(1.3, 0, -3.55); this.courier.root.rotation.y = 0;
    const box = RB(0.48, 0.36, 0.4, 0.02, texMat(boxTex(), 0.9), V(0, 1.05, 0.28));
    const aL = arm("#C46B3C", "#C98E6A"); aL.position.set(-0.27, 1.12, 0.3); aL.rotation.y = 0.15;
    const aR = arm("#C46B3C", "#C98E6A"); aR.position.set(0.27, 1.12, 0.3); aR.rotation.y = -0.15;
    this.courierArms.add(box, aL, aR); this.courier.root.add(this.courierArms);
    // mão do "shh" do dono
    const h = arm("#E8DCC8", "#F0C29E", true); h.rotation.x = -1.15; this.shh.add(h); this.shh.visible = false;
  }

  makeShots() {
    const f = (k: string) => this.fr(k);
    const hd = () => this.head.clone();
    const rel = (o0: THREE.Vector3, o1: THREE.Vector3) => (u: number) => hd().add(LV(o0, o1, sm(u)));
    const at = (o: THREE.Vector3 = V(0, 0, 0)) => () => hd().add(o);
    const S: Shot[] = [];
    const add = (k: string, a: number, b: number, cam: Shot["cam"], look: Shot["look"], fov: number, focus: Shot["focus"] = hd) => S.push({ k, a, b, cam, look, fov, focus });
    add("A", 0, f("up").t0, rel(V(0.0, 0.1, 1.55), V(0.05, 0.1, 1.38)), at(V(0, 0.02, 0)), 32);
    add("B1", f("up").t0, this.wt("up", /Everybody/), rel(V(0.6, -0.02, 1.75), V(0.45, 0.05, 1.5)), at(V(0, 0.05, 0)), 34);
    add("B2", this.wt("up", /Everybody/), f("houses").t0, rel(V(-1.55, 0.1, 1.2), V(-1.35, 0.12, 0.55)), at(V(0, 0.05, 0)), 40);
    add("C", f("houses").t0, f("steps").t0, rel(V(-1.75, 0.2, -0.3), V(-1.6, 0.2, -0.4)), at(V(0.1, 0.05, 0)), 36);
    add("D", f("steps").t0, f("warn").t0, rel(V(-1.45, 0.12, -0.55), V(-1.3, 0.12, -0.58)), at(V(0, 0.06, 0)), 30);
    add("E", f("warn").t0, f("quiet").t0, rel(V(-0.95, 0.5, 1.7), V(-0.8, 0.45, 1.45)), () => V(1.3, 0.9, -3.0), 40);
    add("F", f("quiet").t0, f("open").t0, rel(V(0.05, 0.1, 1.6), V(0.02, 0.1, 1.38)), at(V(0, 0.08, 0)), 34);
    add("G", f("open").t0, f("box").t0, (u) => LV(V(2.7, 0.85, -0.4), V(2.5, 0.8, -0.7), sm(u)), () => V(0.75, 0.7, -2.0), 40, () => V(1.1, 0.8, -2.4));
    add("H", f("box").t0, f("fine").t0, (u) => LV(V(-0.45, 1.28, -0.4), V(-0.35, 1.22, -0.62), sm(u)), () => V(1.35, 1.0, -3.4), 38, () => V(1.3, 1.0, -3.4));
    add("I", f("fine").t0, f("hz").t0, rel(V(0.2, 0.12, 1.8), V(0.12, 0.1, 1.6)), at(V(0, 0.06, 0)), 32);
    add("J", f("hz").t0, f("nothing").t0, rel(V(0.75, 0.05, 1.45), V(0.5, 0.06, 1.2)), at(V(0, 0.32, 0)), 32);
    add("K", f("nothing").t0, f("next").t0, rel(V(0.25, 0.15, -2.1), V(0.15, 0.12, -1.8)), at(V(0, 0.0, 0)), 34);
    add("L", f("next").t0, this.T.total + 1, rel(V(0.1, 0.22, 2.2), V(0.0, 0.1, 1.55)), at(V(0, 0.02, 0)), 32);
    this.shots = S;
  }

  /** pose de tudo no tempo t */
  pose(t: number) {
    const f = (k: string) => this.fr(k);
    const d = this.dog; const R = d.root;
    const p: any = { t, ears: 1, wag: 0.25, eyes: 1, headUp: 1 };
    const up = f("up").t0, run0 = this.wt("up", /Everybody/), atDoor = f("houses").t0;
    // posição/rotação
    if (t < run0) { R.position.copy(this.P0); R.rotation.y = 0; }
    else if (t < atDoor) {
      const u = sm((t - run0) / (atDoor - run0)); R.position.copy(LV(this.P0, this.PD, u));
      R.rotation.y = Math.atan2(this.PD.x - this.P0.x, this.PD.z - this.P0.z); p.walk = t * 4.2;
    } else if (t < f("quiet").t0) { R.position.copy(this.PD); R.rotation.y = Math.PI; }
    else if (t < f("open").t0) { R.position.copy(this.PD); R.rotation.y = L(Math.PI, 0.25, sm((t - f("quiet").t0) / 0.25)); }
    else if (t < f("hz").t0) { R.position.copy(this.PS); R.rotation.y = t < f("fine").t0 ? Math.PI * 0.82 : 0.15; }
    else if (t < f("nothing").t0) { R.position.copy(this.P0); R.rotation.y = 0.1; }
    else if (t < f("next").t0) { R.position.copy(this.PW); R.rotation.y = Math.PI; }
    else { R.position.copy(this.P0); R.rotation.y = 0; }
    // poses
    if (t < up) {           // dormindo → acorda com a batida
      const w = sm((t - 0.22) / 0.3);
      p.lie = 1; p.headUp = L(0.05, 1, w); p.eyes = w; p.ears = sm((t - 0.3) / 0.2); p.wag = 0;
    } else if (t < run0) { p.lie = 1 - sm((t - up) / 0.3); p.wag = 0.4; p.turn = -0.25 * sm((t - up - 0.2) / 0.3); }
    else if (t < atDoor) { p.wag = 0.8; }
    else if (t < f("warn").t0) { p.tilt = Math.sin(t * 3) * 0.12; p.wag = 0.15; }
    else if (t < f("quiet").t0) { const b = [this.wt("warn", /warned/), this.wt("warn", /Twice/)]; p.bark = Math.max(...b.map((x) => cl(1 - Math.abs(t - x - 0.08) / 0.14))); p.wag = 0.3; }
    else if (t < f("open").t0) { p.guilt = 0.65 * sm((t - f("quiet").t0) / 0.3); p.wag = 0; p.ears = 0.3; }
    else if (t < f("fine").t0) { p.ears = 1; p.headUp = 1; p.turn = t < f("box").t0 ? 0 : 0.1; p.worried = t > f("box").t0 ? 0.6 : 0; p.wag = 0.1; }
    else if (t < f("hz").t0) { const u = sm((t - f("fine").t0) / 0.35); p.lie = u; p.headUp = L(1, 0.25, u); p.eyes = 0.55; p.turn = 0.35; p.worried = 0.7; p.ears = 0.2; p.wag = 0; }
    else if (t < f("nothing").t0) { p.sit = 1; p.tilt = Math.sin((t - f("hz").t0) * 2.2) * 0.28; p.ears = 1; p.wag = 0.35; }
    else if (t < f("next").t0) { const b = [this.wt("nothing", /bark/), this.wt("nothing", /^nothing,?$/)]; p.bark = Math.max(...b.map((x) => cl(1 - Math.abs(t - x - 0.08) / 0.16))); p.ears = 1; p.wag = 0.2; }
    else { const k = this.T.total - 0.32; p.lie = 1; p.headUp = L(0.6, 0.05, sm((t - f("next").t0) / 0.6)); p.eyes = t > k ? 0.2 : L(0.8, 0.0, sm((t - f("next").t0) / 0.7)); p.ears = 0; p.wag = 0; }
    d.pose(p);
    if (p.bark !== undefined) { const b = p.bark as number; d.head.rotation.x -= b * 0.25; d.tongue.visible = b > 0.2; d.tongue.scale.set(1, 0.6 + b * 0.6, 1); }
    // dono: entra em G/H
    const o = this.owner.root; o.visible = t >= f("open").t0 && t < f("fine").t0;
    if (o.visible) {
      const u = sm((t - f("open").t0) / 0.9); o.position.copy(LV(V(-0.9, 0, 0.0), V(1.3, 0, -2.42), u)); o.rotation.y = u < 1 ? Math.atan2(2.2, -2.42) : Math.PI;
      this.owner.walk(t * 1.7, u < 1 ? 1 : 0);
    }
    // porta abre entre "opened" e "door"
    const op = sm((t - this.wt("open", /opened/)) / 0.55) * (t < f("fine").t0 ? 1 : 0);
    this.door.rotation.y = op * 1.35; this.doorLight.intensity = op * 2.5;
    this.courier.root.visible = op > 0.3; this.courierArms.visible = this.courier.root.visible;
    // mão do shh (só em F), perto da câmera
    this.shh.visible = t >= f("quiet").t0 && t < f("open").t0;
    // anéis de som saindo da porta (C e começo de D, e na batida do fim)
    const ringOn = (t >= f("houses").t0 && t < f("warn").t0);
    this.rings.forEach((m, i) => { const ph = ((t * 0.9 + i / 3) % 1); m.scale.setScalar(0.3 + ph * 1.6); (m.material as THREE.MeshBasicMaterial).opacity = ringOn ? 0.55 * (1 - ph) : 0; });
    this.root.updateMatrixWorld(true);
    d.head.getWorldPosition(this.head);
    if (this.shh.visible) { this.shh.position.copy(this.head).add(V(0.3, 0.42, 0.95)); }
  }

  update(frame: number, cam: THREE.PerspectiveCamera) {
    const t = frame / 30;
    this.pose(t);
    const s = this.shots.find((x) => t >= x.a && t < x.b) ?? this.shots[this.shots.length - 1];
    const u = cl((t - s.a) / Math.max(0.01, s.b - s.a));
    const p = s.cam(u); const lk = s.look(u);
    // câmera na mão bem leve
    p.x += Math.sin(t * 1.3) * 0.006; p.y += Math.sin(t * 1.7 + 1) * 0.005;
    cam.position.copy(p); cam.lookAt(lk); cam.fov = s.fov; cam.updateProjectionMatrix();
    return s;
  }
}
