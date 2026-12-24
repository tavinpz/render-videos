import { G, P, INK, L, paint, blob, ell, poly, rr, line, limb, eye, mouth, Mood, mixc, rnd, drop, lerp } from "./pen";
export type Look = { skin?: string; hair?: string; style?: "short" | "bald" | "bob" | "bun" | "curly" | "long"; beard?: string; stache?: string; hat?: "flat" | "fedora" | "bobby" | "campaign" | "helmet" | "fur" | "cloche" | "beanie" | "officer" | "astro" | "nurse" | "spike"; hatC?: string; coat: string; top?: "puffer" | "suit" | "trench" | "sweater" | "dress" | "uniform" | "lab" | "tee" | "astro"; pants?: string; shoes?: string; scarf?: string; glasses?: boolean; tie?: string; glove?: string; kid?: boolean; wide?: number; band?: string; mask?: boolean };
export type Pose = { ph?: number; walk?: number; f?: number; mood?: Mood; look?: P; blink?: number; talk?: number; lean?: number; hL?: P; hR?: P; ht?: number; hy?: number; sq?: number; sit?: boolean; lie?: boolean; tear?: number; sweat?: number; itemR?: (g: G) => void; itemL?: (g: G) => void; itemF?: (g: G) => void; t?: number; snow?: number };
export const SK = ["#ffd9b8", "#f3bf95", "#c98a5e", "#ffe4cf", "#8f5a3c"];
/** boneco de frente em 3/4: f = −1..1 vira o rosto. Origem no chão. ~950 de altura */
export const drawPerson = (g: G, o: Look, p: Pose) => {
  const sk = o.skin ?? SK[0], md = p.mood ?? "neutral", f = p.f ?? 0, t = p.t ?? 0, w = p.walk ?? 0, ph = (p.ph ?? 0) * Math.PI * 2, bw = o.wide ?? 1;
  if (o.kid) g.scale(0.68, 0.68); if (p.sq) g.scale(1 + p.sq * 0.12, 1 - p.sq * 0.12);
  const bob = w ? -Math.abs(Math.sin(ph)) * 22 * w : Math.sin(t * 2.6) * 4, hip = p.sit ? -150 : -230, pants = o.pants ?? "#3b4258", sh = o.shoes ?? "#4a2f26";
  // pernas
  for (const s of [-1, 1]) { const a = ph + (s > 0 ? Math.PI : 0), sx = s * 56 * bw; let F: P = [sx + s * 6, 0]; if (w) F = [sx + (f || 1) * Math.cos(a) * 92 * w, Math.min(0, Math.sin(a) * 74 * w)]; if (p.sit) F = [s * 92, 0];
    limb(g, [sx, hip + bob], [F[0], F[1] - 34], 104, 104, p.sit ? s * 1 : (f >= 0 ? -1 : 1), 62, pants, 54);
    const d = w || f ? Math.sign(f || 1) : s; paint(g, blob([[F[0] - d * 40, F[1] - 2], [F[0] - d * 38, F[1] - 46], [F[0] + d * 12, F[1] - 56], [F[0] + d * 66, F[1] - 30], [F[0] + d * 68, F[1] - 2]]), sh, { ol: 12, s: 10 }); }
  g.save(); g.translate(0, hip + bob); g.rotate((p.lean ?? 0) + (w ? 0.05 * Math.sign(f) : 0)); g.translate(0, -hip);
  const top = o.top ?? "puffer", H0 = -548, armC = o.coat, gl = o.glove ?? sk;
  const hL: P = p.hL ?? [-172 * bw + (w ? Math.cos(ph) * 60 * w : 0), -262], hR: P = p.hR ?? [172 * bw - (w ? Math.cos(ph) * 60 * w : 0), -262];
  const arm = (s: number) => { const h = s < 0 ? hL : hR, a: P = [s * 118 * bw, -478], b = h[1] < -500 ? (s < 0 ? 1 : -1) : s < 0 ? -1 : 1; const e = limb(g, a, h, 142, 142, -b, 72, armC, 64); if (top !== "tee") { g.save(); g.translate(...e); g.rotate(Math.atan2(h[1] - a[1], h[0] - a[0])); paint(g, rr(-22, -38, 24, 76, 10), mixc(armC, "#000000", 0.18), { ol: 9, s: 0 }); g.restore(); } const it = s < 0 ? p.itemL : p.itemR; if (it) { g.save(); g.translate(...e); it(g); g.restore(); } paint(g, ell(e[0], e[1], 43, 41), gl, { ol: 12, s: 11 }); };
  const behind = (s: number) => (f > 0.3 && s < 0) || (f < -0.3 && s > 0);
  for (const s of [-1, 1]) if (behind(s)) arm(s);
  const long = top === "trench" || top === "lab" || top === "dress", yb = long ? -120 : -196;
  const bod = blob([[-118 * bw, H0 + 40], [0, H0 + 8], [118 * bw, H0 + 40], [152 * bw, -400], [(long ? 176 : 150) * bw, yb - 40], [0, yb + 10], [(long ? -176 : -150) * bw, yb - 40], [-152 * bw, -400]], 0.95), fx = f * 46;
  paint(g, bod, o.coat, { s: 34, inner: () => {
    const dk = mixc(o.coat, "#1a0c28", 0.35); g.strokeStyle = dk; g.lineWidth = 9; g.lineCap = "round";
    if (top === "puffer") { for (let y = -470; y < -200; y += 62) { g.beginPath(); g.moveTo(-190, y); g.quadraticCurveTo(0, y + 34, 190, y); g.stroke(); } g.beginPath(); g.moveTo(fx, H0); g.lineTo(fx, -190); g.stroke(); g.fillStyle = "#f2d06a"; g.fillRect(fx - 7, -500, 14, 34); }
    if (top === "sweater") { for (let y = -440; y < -330; y += 40) { g.beginPath(); for (let x = -180; x <= 180; x += 30) g.lineTo(x, y + ((x / 30) % 2 ? 0 : 18)); g.strokeStyle = mixc(o.coat, "#ffffff", 0.55); g.stroke(); } }
    if (top === "suit" || top === "trench" || top === "lab" || top === "uniform") { g.fillStyle = top === "uniform" ? mixc(o.coat, "#000000", 0.1) : "#fff8ee"; g.beginPath(); g.moveTo(fx - 58, H0 - 10); g.lineTo(fx + 58, H0 - 10); g.lineTo(fx, -390); g.fill(); g.stroke(); if (top !== "uniform") { g.fillStyle = o.tie ?? "#b8322f"; g.beginPath(); g.moveTo(fx - 14, H0 + 30); g.lineTo(fx + 14, H0 + 30); g.lineTo(fx + 20, -430); g.lineTo(fx, -396); g.lineTo(fx - 20, -430); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 9; } g.beginPath(); g.moveTo(fx, -390); g.lineTo(fx, yb); g.stroke(); g.fillStyle = top === "uniform" ? "#f0c54e" : dk; for (let y = -360; y < yb - 30; y += 58) { g.beginPath(); g.arc(fx + 24, y, 10, 0, 7); g.fill(); } }
    if (top === "uniform" || top === "trench") { g.fillStyle = mixc(o.coat, "#24120a", 0.55); g.fillRect(-200, -300, 400, 34); g.fillStyle = "#f0c54e"; g.fillRect(fx - 24, -304, 48, 42); if (top === "uniform") { g.strokeRect(-120, -440, 70, 60); g.strokeRect(60, -440, 70, 60); } }
    if (top === "astro") { g.fillStyle = "#c9d2de"; g.fillRect(-70 + fx, -430, 140, 110); g.strokeRect(-70 + fx, -430, 140, 110); ["#e0473c", "#3f7fd0", "#f7c945"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(-36 + i * 36 + fx, -390, 13, 0, 7); g.fill(); }); }
    if (top === "dress") { g.fillStyle = mixc(o.coat, "#ffffff", 0.4); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(-170 + rnd(i) * 340, -480 + rnd(i + 50) * 360, 9, 0, 7); g.fill(); } }
  } });
  for (const s of [-1, 1]) if (!behind(s)) arm(s);
  if (o.scarf) { paint(g, blob([[-112, H0 + 6], [0, H0 + 40], [112, H0 + 6], [116, H0 + 62], [0, H0 + 98], [-116, H0 + 62]]), o.scarf, { s: 14 }); const w2 = Math.sin(t * 6) * 16; paint(g, blob([[fx - 66, H0 + 70], [fx - 16, H0 + 80], [fx - 8 + w2, H0 + 210], [fx - 70 + w2, H0 + 204]]), o.scarf, { s: 10 }); }
  if (o.band) { g.save(); g.translate(f * 40 + 40, -430); paint(g, ell(0, 0, 30, 30), o.band, { ol: 9, s: 8 }); g.restore(); }
  // cabeça
  g.translate(f * 20, H0 - 122 + (p.hy ?? 0)); g.rotate(p.ht ?? 0);
  const hr = o.hair ?? "#5a3726", x0 = f * 58;
  if (top === "astro") { paint(g, ell(0, -10, 232, 226), "#eef3f8", { s: 34 }); }
  if (o.style === "bob" || o.style === "long") paint(g, blob([[-190, -60], [0, -190], [190, -60], [186, o.style === "long" ? 190 : 104], [100, o.style === "long" ? 200 : 130], [-100, o.style === "long" ? 200 : 130], [-186, o.style === "long" ? 190 : 104]]), hr, { s: 24 });
  if (o.style === "bun") paint(g, ell(-f * 60, -196, 62, 56), hr, { s: 14 });
  if (o.hat === "fur") paint(g, poly(Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * 6.283, r = 214 + (i % 2) * 26; return [Math.cos(a) * r, Math.sin(a) * r * 0.98 - 6] as P; })), o.hatC ?? "#b98d5f", { s: 26 });
  for (const s of [-1, 1]) if (s * f < 0.5) paint(g, ell(s * 166 + f * -26, 14, 30, 38), sk, { ol: 11, s: 8 });
  paint(g, blob([[-168, 0], [-128, -124], [0, -160], [128, -124], [168, 0], [124, 118], [0, 152], [-124, 118]]), sk, { s: 34, inner: () => { g.fillStyle = "rgba(240,96,90,.3)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x0 + s * 96, 50, 34, 22, 0, 0, 7); g.fill(); }
    if (o.beard) { g.fillStyle = o.beard; g.fill(blob([[-190, 10], [-120, 40], [x0 - 70, 46], [x0, 34], [x0 + 70, 46], [120, 40], [190, 10], [170, 170], [0, 210], [-170, 170]], 0.7)); } } });
  if (o.beard) { const q = blob([[-130, 104], [0, 120], [130, 104], [100, 190], [0, 236], [-100, 190]]); paint(g, q, o.beard, { s: 18 }); g.fillStyle = o.beard; g.fill(blob([[-116, 90], [0, 70], [116, 90], [90, 140], [-90, 140]])); }
  // cabelo
  if (o.style !== "bald" && top !== "astro" && o.hat !== "fur") { const c = o.style === "curly" ? null : blob([[-176, 4], [-180, -90], [-110, -176], [20, -196], [130, -164], [182, -80], [174, 6], [140, -44], [f * 40 + 70, -84], [f * 60, -70], [f * 40 - 80, -92], [-140, -40]], 0.8); if (c) paint(g, c, hr, { s: 20 }); else for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; paint(g, ell(Math.cos(a) * 142, -58 + Math.sin(a) * 104, 54, 52), hr, { s: 14, ol: 11 }); } }
  // rosto
  if (o.mask) paint(g, blob([[-172, -44], [0, -72], [172, -44], [166, 34], [x0, 18], [-166, 34]], 0.8), "#1f1a26", { ol: 6, s: 0 });
  const lk = p.look ?? [f * 0.5, 0], bl = p.blink ?? 0, bc = mixc(o.beard && o.beard > "#a" ? o.beard : hr, "#1a0c14", 0.35);
  eye(g, x0 - 60, -14, 43, -1, md, lk, bl, { lid: mixc(sk, "#b06040", 0.18), brow: bc, sx: 1 + Math.min(0, f) * 0.18 }); eye(g, x0 + 60, -14, 43, 1, md, lk, bl, { lid: mixc(sk, "#b06040", 0.18), brow: bc, sx: 1 - Math.max(0, f) * 0.18 });
  if (o.glasses) { for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 11; g.stroke(ell(x0 + s * 62, -10, 60, 60)); g.fillStyle = "rgba(190,230,255,.22)"; g.fill(ell(x0 + s * 62, -10, 56, 56)); } line(g, [[x0 - 6, -14], [x0 + 6, -14]], 11); }
  const nx = x0 + f * 26; paint(g, blob([[nx - 22, 34], [nx, 12], [nx + 24, 34], [nx, 54]]), mixc(sk, "#e07a5a", 0.32), { ol: 9, s: 6 });
  const cv = ({ happy: 1, laugh: 1, smug: 0.6, sad: -0.9, worry: -0.6, angry: -0.7, shock: 0, brave: 0.25, pain: -0.8 } as any)[md] ?? 0.2, tk = p.talk ?? (md === "laugh" ? 0.8 : md === "shock" ? 0.75 : md === "pain" ? 0.4 : 0);
  mouth(g, x0 + f * 10, md === "shock" ? 78 : 86, md === "shock" ? 30 : 44, cv, tk);
  if (o.stache) for (const s of [-1, 1]) paint(g, blob([[nx, 54], [nx + s * 44, 52], [nx + s * 92, 84], [nx + s * 46, 84], [nx, 74]]), o.stache, { ol: 9, s: 6 });
  if (p.tear) for (const s of [-1, 1]) drop(g, x0 + s * 74, 40 + ((t * 80 + (s > 0 ? 40 : 0)) % 80), 15 * p.tear);
  if (p.sweat) drop(g, -150 * Math.sign(f || 1), -90 + ((t * 60) % 40), 20);
  // chapéus
  const hc = o.hatC ?? "#4a3b52";
  if (o.hat === "flat") { paint(g, blob([[-186, -70], [-150, -170], [0, -214], [160, -176], [196, -84], [0, -98]]), hc, { s: 20 }); paint(g, blob([[f * 60 - 130, -84], [f * 60 + 130, -84], [f * 90 + 110, -52], [f * 90 - 110, -52]]), mixc(hc, "#000000", 0.25), { s: 0 }); }
  if (o.hat === "fedora" || o.hat === "campaign") { const cr = o.hat === "campaign" ? blob([[-116, -96], [-92, -200], [-34, -262], [34, -262], [92, -200], [116, -96]], 0.8) : blob([[-130, -96], [-122, -218], [-40, -250], [0, -232], [40, -250], [122, -218], [130, -96]], 0.8); paint(g, cr, hc, { s: 24, inner: () => { g.fillStyle = mixc(hc, "#120810", 0.55); g.fillRect(-200, -138, 400, 38); } }); paint(g, ell(0, -92, 246, 38), hc, { s: 10 }); }
  if (o.hat === "bobby") { paint(g, blob([[-166, -76], [-150, -210], [-60, -310], [0, -326], [60, -310], [150, -210], [166, -76]], 0.9), "#232a44", { s: 28 }); paint(g, ell(0, -80, 200, 30), "#1b2036", { s: 0 }); paint(g, poly(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, r = i % 2 ? 30 : 48; return [f * 30 + Math.cos(a) * r, -180 + Math.sin(a) * r] as P; })), "#dfe6ee", { ol: 8, s: 6 }); }
  if (o.hat === "helmet") { paint(g, blob([[-176, -84], [-140, -196], [0, -232], [140, -196], [176, -84]], 0.9), hc, { s: 24 }); paint(g, ell(0, -86, 250, 32), hc, { s: 8 }); }
  if (o.hat === "spike") { paint(g, blob([[-186, -50], [-176, -180], [0, -240], [176, -180], [186, -50], [120, -84], [-120, -84]], 0.8), hc, { s: 24 }); }
  if (o.hat === "officer") { paint(g, blob([[-226, -160], [-120, -232], [120, -232], [226, -160], [160, -96], [-160, -96]], 0.8), hc, { s: 20 }); paint(g, blob([[f * 60 - 130, -108], [f * 60 + 130, -108], [f * 80 + 100, -64], [f * 80 - 100, -64]]), "#1d1518", { s: 0 }); paint(g, ell(f * 40, -158, 26, 26), "#f0c54e", { ol: 8, s: 6 }); }
  if (o.hat === "cloche") paint(g, blob([[-192, -34], [-168, -170], [0, -222], [168, -170], [192, -34], [0, -72]], 0.9), hc, { s: 24, inner: () => { g.fillStyle = mixc(hc, "#ffffff", 0.55); g.fillRect(-220, -110, 440, 26); } });
  if (o.hat === "beanie") { paint(g, blob([[-174, -78], [-150, -180], [0, -222], [150, -180], [174, -78]], 0.9), hc, { s: 20 }); paint(g, rr(-186, -112, 372, 58, 26), mixc(hc, "#ffffff", 0.3), { s: 8 }); paint(g, ell(0, -232, 38, 36), "#fff", { s: 8 }); }
  if (o.hat === "nurse") paint(g, blob([[-110, -140], [-80, -220], [80, -220], [110, -140]], 0.6), "#fff", { s: 10, inner: () => { g.fillStyle = "#e0473c"; g.fillRect(-9, -212, 18, 50); g.fillRect(-25, -196, 50, 18); } });
  if (p.snow) { g.fillStyle = "#f4faff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-140 + i * 35, -170 - Math.sin((i / 8) * 3.14) * 50, 22 + rnd(i) * 10, 0, 7); g.fill(); } }
  if (top === "astro") { g.strokeStyle = "#cfd8e4"; g.lineWidth = 34; g.stroke(ell(0, -4, 206, 196)); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(ell(0, -4, 190, 180)); g.fillStyle = "rgba(170,220,255,.2)"; g.fill(ell(0, -4, 188, 178)); g.fillStyle = "rgba(255,255,255,.5)"; g.fill(blob([[-130, -90], [-70, -146], [-40, -136], [-110, -50]])); }
  g.restore();
  if (p.itemF) { g.save(); g.translate(0, hip + bob); p.itemF(g); g.restore(); for (const h of [hL, hR]) { paint(g, ell(h[0], h[1] - hip * 0 + bob, 43, 41), gl, { ol: 12, s: 11 }); } }
};
