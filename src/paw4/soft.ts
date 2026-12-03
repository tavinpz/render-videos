// Pawslated v4 (01/12/2026): visual "3D macio" (refs Desmonta Mundo / Desconstruindo Universo / Indiozinho, doc 106).
// Sem contorno preto, material fosco com brilho de pelúcia (sheen), luz suave, casa mobiliada.
import * as THREE from "three";
import { Dog, DogLook } from "../paw3/dog";

const cache = new Map<string, THREE.Material>();
export const soft = (c: string, rough = 0.82) => {
  const k = `s|${c}|${rough}`;
  let m = cache.get(k) as THREE.MeshStandardMaterial;
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }); cache.set(k, m); }
  return m;
};
export const plush = (c: THREE.Color | string) => {
  const col = new THREE.Color(c as any);
  const k = `p|${col.getHexString()}`;
  let m = cache.get(k) as THREE.MeshPhysicalMaterial;
  if (!m) {
    const sh = col.clone().lerp(new THREE.Color("#FFF4E2"), 0.55);
    m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.78, metalness: 0, sheen: 1, sheenRoughness: 0.55, sheenColor: sh });
    cache.set(k, m);
  }
  return m;
};
export const texMat = (tex: THREE.Texture, rough = 0.85) => new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: 0 });

/** cachorro do v3 com material macio e tudo na camada 0 (não há mais passe de contorno) */
export const softDog = (look: DogLook) => {
  const d = new Dog(look);
  d.root.traverse((o) => {
    o.layers.set(0);
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      const mat = m.material as THREE.Material;
      if ((mat as any).isMeshToonMaterial) m.material = plush((mat as THREE.MeshToonMaterial).color);
      m.castShadow = true; m.receiveShadow = true;
    }
  });
  return d;
};

const cv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep = 1) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); }
  return t;
};
// piso de tábuas claras com veio suave
export const woodTex = () => cv(1024, 1024, (g) => {
  const cols = ["#C99A6B", "#C2915F", "#CFA273", "#BE8C5B", "#D2A879"];
  for (let i = 0; i < 8; i++) {
    let y = 0;
    while (y < 1024) {
      const h = 220 + ((i * 97 + y * 13) % 180);
      g.fillStyle = cols[(i * 3 + Math.floor(y / 97)) % cols.length]; g.fillRect(i * 128, y, 128, h);
      g.strokeStyle = "rgba(90,55,30,0.18)"; g.lineWidth = 3; g.strokeRect(i * 128 + 1.5, y + 1.5, 125, h - 3);
      for (let k = 0; k < 6; k++) { g.strokeStyle = "rgba(120,75,40,0.08)"; g.lineWidth = 2; g.beginPath(); const yy = y + 20 + k * h / 7; g.moveTo(i * 128 + 8, yy); g.bezierCurveTo(i * 128 + 40, yy + 8, i * 128 + 90, yy - 8, i * 128 + 120, yy + 3); g.stroke(); }
      y += h;
    }
  }
}, 3);
// parede creme com textura bem leve
export const wallTex = (base = "#EFE2CF") => cv(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "120,90,60"},0.035)`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
}, 2);
// tapete redondo com listras
export const rugTex = () => cv(512, 512, (g) => {
  const cs = ["#5F86A8", "#EDE3D0", "#5F86A8", "#E4A55B", "#5F86A8", "#EDE3D0", "#4B6F92"];
  for (let i = 0; i < cs.length; i++) { g.fillStyle = cs[i]; g.beginPath(); g.arc(256, 256, 256 - i * 34, 0, Math.PI * 2); g.fill(); }
});
// rua clara vista pela porta/janela
export const outsideTex = () => cv(512, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#BFE3FF"); gr.addColorStop(0.55, "#E8F5FF"); gr.addColorStop(0.56, "#9CCB7A"); gr.addColorStop(1, "#7DB060");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = "#D9CDBB"; g.fillRect(0, 600, 512, 90);
  for (const [x, w, h, c] of [[20, 140, 200, "#E9B7A0"], [190, 120, 240, "#F3D9A6"], [330, 170, 180, "#B8D3C9"]] as [number, number, number, string][]) {
    g.fillStyle = c; g.fillRect(x, 560 - h, w, h); g.fillStyle = "#8A5A44"; g.beginPath(); g.moveTo(x - 12, 560 - h); g.lineTo(x + w / 2, 500 - h); g.lineTo(x + w + 12, 560 - h); g.fill();
    g.fillStyle = "#FFFFFF"; for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) g.fillRect(x + 20 + q * (w / 2), 560 - h + 30 + r * 70, w / 2 - 40, 40);
  }
  g.fillStyle = "#6FA65A"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(30 + i * 60, 610, 34, 0, Math.PI * 2); g.fill(); }
});
// caixa de papelão
export const boxTex = () => cv(256, 256, (g) => {
  g.fillStyle = "#C99862"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#E7CFA0"; g.fillRect(108, 0, 40, 256);
  g.fillStyle = "rgba(80,50,20,0.5)"; g.font = "bold 28px sans-serif"; g.fillText("↑↑", 30, 60);
});
