import { G, P, INK, L, paint, blob, ell, poly, line, limb, eye, mouth, Mood, mixc, rnd, drop, lerp } from "./pen";
export type Breed = { c: string; w?: string; ear: string; earT: "flop" | "point" | "semi" | "bat"; saddle?: string; mask?: string; blaze?: boolean; ruff?: string; tail: "plume" | "curl" | "stub" | "bob" | "thin"; iris?: string; leg?: string; stripes?: string; collar?: string; tag?: string; vest?: string; harness?: string; nose?: string; hc?: string; muz?: number; skinny?: number; spots?: string };
export type DogPose = { g?: "stand" | "walk" | "run" | "sit" | "lie" | "sniff" | "dig"; ph?: number; wag?: number; mood?: Mood; open?: number; tongue?: number; look?: P; blink?: number; hx?: number; hy?: number; ht?: number; ear?: number; y?: number; salute?: number; burr?: number; snow?: number; dirt?: number; t?: number; hold?: (g: G) => void; tear?: number; sy?: number };
const jag = (a: P, b: P, n: number, h: number): P[] => { const o: P[] = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); for (let i = 0; i < n; i++) { o.push([a[0] + (dx * i) / n, a[1] + (dy * i) / n], [a[0] + (dx * (i + 0.72)) / n - (dy / l) * h, a[1] + (dy * (i + 0.72)) / n + (dx / l) * h]); } return o; };
const burr = (g: G, x: number, y: number, r: number) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; line(g, [[x, y], [x + Math.cos(a) * r * 1.65, y + Math.sin(a) * r * 1.65]], 7); } paint(g, ell(x, y, r, r), "#8a9a3e", { ol: 7, s: 7 }); };

/** cabeça em 3/4, olhando para a direita (f = 1) ou de frente (f = 0). Origem no centro da cabeça; raio ~165 */
export const dogHead = (g: G, B: Breed, p: DogPose, f: number) => {
  const md = p.mood ?? "neutral", lk = p.look ?? [f * 0.5, 0], bl = p.blink ?? 0, W = B.w ?? "#fff6e8", e = p.ear ?? 0, t = p.t ?? 0;
  const muz = B.muz ?? 1;
  const ear = (s: number) => { // s=-1 atrás/esquerda, +1 frente/direita
    g.save(); const nx = s * (118 - f * (s > 0 ? 34 : -8)); g.translate(nx, -118);
    const inn = (q: Path2D, c: string) => { g.fillStyle = c; g.fill(q); };
    if (B.earT === "flop") { g.rotate(s * (0.15 - e * 0.9)); const q = blob([[-34 * 1, -14], [26, -30], [66 * s + 20 * s, 40], [58 * s, 170], [10 * s, 196], [-30 * s, 110]]); paint(g, q, B.ear, { s: 18 }); }
    else if (B.earT === "point") { g.rotate(s * (0.12 + (e < 0 ? -e * 0.9 : -e * 0.2))); const q = blob([[-64, 40], [-34, -60], [s * 16, -150], [44, -60], [66, 40]], 0.7); paint(g, q, B.ear, { s: 16 }); inn(blob([[-28, 14], [-12, -50], [s * 14, -104], [22, -46], [30, 14]], 0.7), "#e8a59a"); }
    else if (B.earT === "bat") { g.rotate(s * (0.42 - e * 0.3)); const q = blob([[-52, 34], [-46, -44], [0, -112], [44, -48], [54, 34]], 0.9); paint(g, q, B.ear, { s: 14 }); inn(blob([[-22, 10], [-18, -34], [0, -72], [18, -34], [24, 10]]), "#e79a94"); }
    else { g.rotate(s * (0.3 - e * 0.5)); const q = blob([[-56, 36], [-38, -58], [s * 10, -96], [46, -54], [60, 36]], 0.8); paint(g, q, B.ear, { s: 14 }); g.save(); g.translate(s * 8, -80); g.rotate(s * (0.7 - e * 0.6)); paint(g, blob([[-44, -4], [0, -26], [44, -2], [s * 30, 74], [s * 4, 66]], 0.8), mixc(B.ear, "#000000", 0.12), { s: 10 }); g.restore(); }
    g.restore(); };
  ear(-1); if (f < 0.5 || B.earT !== "flop") ear(1);
  if (B.ruff) { const q = poly([...jag([-150, -40], [-120, 150], 4, 26), ...jag([-120, 150], [120, 160], 5, 30), ...jag([120, 160], [140, -40], 4, 24)]); paint(g, q, B.ruff, { s: 20 }); }
  const sk = blob([[-152, -30], [-120, -128], [0, -166], [124, -126], [152, -24], [126, 92], [0, 138], [-128, 92]]);
  paint(g, sk, B.hc ?? B.c, { s: 30, inner: () => {
    if (B.mask) { g.fillStyle = B.mask; g.fill(blob([[-160, 40], [-150, -40], [-80, -76], [-22, -30], [0, 60], [f * 40 + 22, -34], [80 + f * 30, -80], [168, -40], [160, 60], [0, 170]])); }
    if (B.saddle && !B.mask) { g.fillStyle = B.saddle; g.fill(blob([[-170, 60], [-170, -150], [-30, -190], [-20 + f * 10, -60], [-60, 60]])); }
    if (B.blaze) { g.fillStyle = W; g.fill(blob([[f * 50 - 26, -190], [f * 50 + 26, -190], [f * 56 + 34, -60], [f * 60 + 90, 30], [f * 40, 160], [f * 40 - 90, 60], [f * 50 - 34, -60]])); }
    if (B.stripes) { g.strokeStyle = B.stripes; g.lineWidth = 13; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-160 + i * 12, -90 + i * 34); g.quadraticCurveTo(-100, -100 + i * 34, -66, -60 + i * 34); g.stroke(); } }
    g.fillStyle = "rgba(240,110,110,.3)"; g.beginPath(); g.ellipse(-86 + f * 26, 52, 30, 20, 0, 0, 7); g.fill();
  } });
  if (f >= 0.5 && B.earT === "flop") { g.save(); g.translate(-46, 0); const s = -1; g.translate(-46, -112); g.rotate(s * (0.1 - e * 0.95)); paint(g, blob([[-36, -14], [40, -26], [46, 60], [10, 176], [-44, 186], [-74, 90]]), B.ear, { s: 18 }); g.restore(); }
  // focinho
  const mx = f * 92, my = 48, op = p.open ?? 0, mw = 96 * muz;
  if (op > 0.05) { const q = blob([[mx - mw * 0.66, my + 18], [mx + mw * 0.66, my + 14], [mx + mw * 0.5, my + 54 + op * 62], [mx, my + 66 + op * 78], [mx - mw * 0.52, my + 54 + op * 62]]); paint(g, q, "#5c1626", { s: 0, inner: () => { g.fillStyle = "#f0697c"; g.beginPath(); g.ellipse(mx, my + 78 + op * 62, mw * 0.42, 24 + op * 40, 0, 0, 7); g.fill(); } }); }
  if (p.tongue) { const w = Math.sin(t * 16) * 6; paint(g, blob([[mx - 26, my + 50], [mx + 30, my + 48], [mx + 34 + w, my + 100 + p.tongue * 40], [mx + 6 + w, my + 124 + p.tongue * 46], [mx - 24 + w, my + 100 + p.tongue * 40]]), "#f27a8b", { ol: 10, s: 10 }); }
  const mz = blob([[mx - mw, my + 6], [mx - mw * 0.62, my - 44], [mx, my - 56], [mx + mw * 0.62, my - 44], [mx + mw, my + 4], [mx + mw * 0.6, my + 52], [mx, my + 38], [mx - mw * 0.6, my + 54]]);
  paint(g, mz, W, { ol: 11, s: 18 });
  line(g, [[mx, my - 10], [mx, my + 34]], 9); const sad = md === "sad" || md === "worry" || md === "pain";
  if (op <= 0.05) { line(g, [[mx, my + 34], [mx - 26, my + (sad ? 30 : 60)], [mx - 56, my + (sad ? 56 : 28)]], 10, INK, true); line(g, [[mx, my + 34], [mx + 26, my + (sad ? 30 : 60)], [mx + 56, my + (sad ? 56 : 28)]], 10, INK, true); }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { g.fillStyle = "rgba(60,30,40,.55)"; g.beginPath(); g.arc(mx + s * (44 + i * 13), my + 4 + (i % 2) * 14, 4, 0, 7); g.fill(); }
  paint(g, blob([[mx - 42, my - 48], [mx, my - 62], [mx + 42, my - 48], [mx + 26, my - 14], [mx, my - 2], [mx - 26, my - 14]]), B.nose ?? "#2a1a22", { ol: 9, s: 0 });
  g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.ellipse(mx + L.x * 14, my - 42, 12, 7, 0, 0, 7); g.fill();
  const ex = 62, r = 41, bw = mixc(B.hc ?? B.c, "#1a0c14", 0.72);
  eye(g, -ex + f * 44, -36, r, -1, md, lk, bl, { iris: B.iris, lid: B.hc ?? B.c, brow: bw, bw: 0.36 });
  eye(g, ex + f * 62, -38, r, 1, md, lk, bl, { iris: B.iris, lid: B.hc ?? B.c, brow: bw, bw: 0.36, sx: 1 - f * 0.22 });
  if (p.tear) drop(g, -ex + f * 44 - 6, 30 + ((t * 90) % 70), 15 * p.tear);
  if (p.snow) { g.save(); g.fillStyle = "#f4faff"; g.strokeStyle = INK; g.lineWidth = 9; const q = blob([[-116, -118], [-60, -172], [6, -184], [80, -168], [118, -112], [60, -128], [20, -112], [-30, -132], [-70, -112]]); g.fill(q); g.stroke(q); g.fill(blob([[mx - 60, my - 40], [mx, my - 62], [mx + 60, my - 40], [mx + 20, my - 46]])); g.restore(); }
  if (p.burr) for (let i = 0; i < 5; i++) burr(g, [-100, -20, 90, -128, 40][i], [-130, -160, -128, 40, 120][i], 17 + (i % 3) * 4);
};

/** corpo de lado, virado para a direita. Origem no chão, entre as patas. */
export const drawDog = (g: G, B: Breed, p: DogPose) => {
  const gait = p.g ?? "stand", ph = (p.ph ?? 0) * Math.PI * 2, W = B.w ?? "#fff6e8", t = p.t ?? 0, run = gait === "run", sit = gait === "sit", lie = gait === "lie";
  const legC = B.leg ?? B.c, sk = 1 - (B.skinny ?? 0) * 0.22;
  let by = run ? Math.sin(ph * 2) * 16 - 24 : gait === "walk" ? Math.abs(Math.sin(ph)) * -10 : Math.sin(t * 3) * 3; if (lie) by = 172; by += p.y ?? 0;
  const pitch = run ? Math.sin(ph) * 0.1 : gait === "sniff" || gait === "dig" ? 0.16 : 0;
  const foot = (i: number): P => { // 0 dianteira perto, 1 dianteira longe, 2 traseira perto, 3 traseira longe
    const fx = [176, 118, -214, -160][i];
    if (run) { const a = ph + (i < 2 ? 0 : Math.PI * 0.9) + (i % 2) * 0.55; return [fx + Math.cos(a) * 170, Math.min(0, Math.sin(a) * 105 - 8)]; }
    if (gait === "walk") { const a = ph + (i === 0 || i === 3 ? 0 : Math.PI); return [fx + Math.cos(a) * 66, Math.min(0, Math.sin(a) * 46)]; }
    if (gait === "dig" && i < 2) { const a = t * 22 + i * 3.1; return [fx + 60 + Math.cos(a) * 60, Math.min(0, -30 + Math.sin(a) * 50)]; }
    if (sit) return i < 2 ? [fx - 20, 0] : [fx + 130, 0];
    return [fx, 0]; };
  const tail = () => { const wg = Math.sin(t * (p.wag ?? 0) * 4.5) * (p.wag ? 0.5 : 0.06); g.save(); g.translate(sit ? -196 : -262, (sit ? -86 : -350) + by); g.rotate(wg - (run ? 0.1 : 0) + ((p.mood === "sad" || p.mood === "worry") ? -1.3 : 0) + (sit ? -0.5 : 0));
    if (B.tail === "plume") paint(g, blob([[22, 28], [-50, 44], [-112, 34], [-140, 46], [-176, -6], [-214, -4], [-236, -76], [-290, -150], [-214, -146], [-130, -104], [-40, -46], [18, -22]], 0.8), B.c, { s: 18, inner: () => { g.fillStyle = W; g.fill(ell(-246, -116, 62, 54)); } });
    else if (B.tail === "curl") paint(g, blob([[20, 24], [-60, 0], [-120, -80], [-96, -178], [-10, -208], [56, -160], [40, -108], [-6, -140], [-40, -106], [-6, -40], [30, -22]]), B.saddle ?? B.c, { s: 18, inner: () => { g.fillStyle = W; g.fill(ell(36, -136, 40, 36)); } });
    else if (B.tail === "thin") paint(g, blob([[14, 20], [-70, -20], [-180, -130], [-196, -152], [-172, -150], [-60, -64], [14, -20]]), B.c, { s: 10 });
    else paint(g, blob([[20, 22], [-30, 14], [B.tail === "bob" ? -64 : -46, -30], [-24, -42], [20, -20]]), B.c, { s: 8 }); g.restore(); };
  const leg = (i: number) => { const far = i % 2 === 1, c = far ? mixc(legC, "#2a1440", 0.3) : legC, F = foot(i), fr = i < 2; if (lie) { paint(g, blob([[(fr ? 150 : -250) + (far ? 40 : 0), -52], [(fr ? 330 : -90) + (far ? 40 : 0), -50], [(fr ? 340 : -80) + (far ? 40 : 0), -6], [(fr ? 150 : -250) + (far ? 40 : 0), -2]]), c, { s: 12 }); return; }
    const A: P = sit && !fr ? [-130 + (far ? 40 : 0), -110] : [[166, 116, -196, -150][i], -250 + by * 0.9 + (fr ? pitch * 160 : -pitch * 160)];
    if (sit && !fr) paint(g, ell(A[0], A[1] + 20, 108, 104), c, { s: 22 });
    if (p.salute && i === 0) { limb(g, A, [lerp(F[0], 372, p.salute), lerp(F[1], -560 + by, p.salute)], 170, 170, -1, 62 * sk, c, 50); paint(g, ell(lerp(F[0], 378, p.salute), lerp(F[1] - 16, -580 + by, p.salute), 40, 34), W, { ol: 11, s: 10 }); return; }
    if (!(sit && !fr)) limb(g, A, [F[0], F[1] - 26], 128, 128, fr ? 1 : -1, (fr ? 66 : 84) * sk, c, 52 * sk);
    paint(g, blob([[F[0] - 34, F[1] - 6], [F[0] - 32, F[1] - 44], [F[0] + 8, F[1] - 52], [F[0] + 50, F[1] - 30], [F[0] + 52, F[1] - 4], [F[0] + 8, F[1] + 2]]), far ? mixc(W, "#2a1440", 0.26) : W, { ol: 11, s: 10 }); };
  leg(3); leg(1); tail();
  // tronco
  g.save(); if (sit) { g.translate(0, by); } else { g.translate(0, by); g.translate(0, -320); g.rotate(pitch); g.translate(0, 320); }
  const body = sit ? blob([[-176, -20], [-206, -130], [-110, -300], [40, -440], [180, -430], [212, -300], [196, -150], [130, -40]]) : blob([[-292, -316], [-256, -424], [-110, -426 + (1 - sk) * 60], [80, -432], [226, -472], [274, -350], [206, -206], [60, -176 - (1 - sk) * 200], [-90, -236 - (1 - sk) * 200], [-232, -226]]);
  paint(g, body, B.c, { s: 40, inner: () => {
    if (B.saddle) { g.fillStyle = B.saddle; g.fill(sit ? blob([[-230, 0], [-240, -160], [-120, -340], [40, -470], [90, -400], [0, -240], [-90, -60]]) : blob([[-320, -300], [-300, -460], [0, -480], [250, -500], [200, -390], [40, -330], [-140, -330], [-230, -260]])); }
    if (B.spots) { g.fillStyle = B.spots; for (const [x, y, r] of [[-190, -350, 54], [-60, -400, 40], [30, -300, 46], [110, -420, 36], [-120, -270, 26]]) g.fill(ell(x, y, r, r * 0.8)); }
    if (B.stripes) { g.strokeStyle = B.stripes; g.lineWidth = 15; for (let i = 0; i < 8; i++) { const x = -240 + i * 54; g.beginPath(); g.moveTo(x, -470); g.quadraticCurveTo(x - 26, -380, x + 8, -300 + (i % 3) * 20); g.stroke(); } }
    g.fillStyle = W; if (!B.stripes || B.w) { if (sit) g.fill(blob([[90, -460], [260, -440], [250, -60], [110, -40], [80, -240]])); else { g.fill(blob([[150, -430], [320, -470], [280, -200], [60, -180], [110, -300]])); g.fill(ell(-20, -196, 190, 28)); } }
    if (p.dirt) { g.fillStyle = "rgba(92,62,34,.62)"; for (let i = 0; i < 12; i++) g.fill(ell(-240 + rnd(i) * 470, -230 - rnd(i + 40) * 190, 14 + rnd(i + 9) * 26, 10 + rnd(i + 5) * 16)); if (B.skinny) { g.strokeStyle = "rgba(60,30,40,.45)"; g.lineWidth = 8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-60 + i * 44, -390); g.quadraticCurveTo(-84 + i * 44, -340, -50 + i * 44, -280); g.stroke(); } } }
  } });
  if (B.vest) { const v = sit ? blob([[-150, -110], [-110, -300], [40, -440], [120, -430], [110, -250], [60, -90]]) : blob([[-190, -430], [120, -452], [150, -300], [110, -226], [-160, -236], [-206, -320]]); paint(g, v, B.vest, { s: 26, inner: () => { g.strokeStyle = "#e9c55c"; g.lineWidth = 16; g.stroke(v); } }); const m = sit ? [[-60, -230], [0, -270], [40, -200], [-20, -170]] : [[-120, -350], [-60, -360], [0, -354], [60, -362], [-90, -290], [-30, -296]]; m.forEach(([x, y], i) => { paint(g, poly([[x - 13, y - 34], [x + 13, y - 34], [x + 9, y - 6], [x - 9, y - 6]]), ["#3f6fd0", "#d1473f", "#f1f1f1", "#3e9a5c"][i % 4], { ol: 6, s: 0 }); paint(g, ell(x, y + 8, 18, 18), "#f7c945", { ol: 7, s: 6 }); }); }
  if (B.harness && sit) { line(g, [[-20, -400], [120, -210]], 44); line(g, [[-20, -400], [120, -210]], 24, B.harness); } else if (B.harness) { line(g, [[60, -444], [40, -212]], 44); line(g, [[60, -444], [40, -212]], 24, B.harness); line(g, [[-280, -340], [60, -330], [250, -330]], 42); line(g, [[-280, -340], [60, -330], [250, -330]], 22, B.harness); }
  if (p.burr) for (let i = 0; i < 11; i++) burr(g, -230 + rnd(i * 3) * 430, (sit ? -120 : -260) - rnd(i * 7) * 160, 15 + rnd(i) * 9);
  if (p.snow) { g.fillStyle = "#f4faff"; g.strokeStyle = INK; g.lineWidth = 9; const q = blob([[-270, -396], [-200, -452], [-60, -462], [80, -470], [200, -480], [160, -440], [60, -424], [-20, -440], [-110, -416], [-190, -424]]); g.fill(q); g.stroke(q); }
  g.restore();
  leg(2); leg(0);
  // pescoço + cabeça
  const nx = (sit ? 150 : 236) + (p.hx ?? 0), ny = (sit ? -590 : gait === "sniff" ? -230 : gait === "dig" ? -300 : lie ? -330 : run ? -560 : -590) + by + (p.hy ?? 0) + (run ? Math.sin(ph * 2 + 1) * 12 : 0);
  const ba: P = sit ? [100, -400 + by] : [196, -400 + by];
  line(g, [ba, [(ba[0] + nx) / 2 + 8, (ba[1] + ny) / 2], [nx, ny + 60]], 196 * sk + 26, INK, true); line(g, [ba, [(ba[0] + nx) / 2 + 8, (ba[1] + ny) / 2], [nx, ny + 60]], 196 * sk, B.ruff ?? (B.blaze ? W : B.c), true);
  if (!sit && !lie) { g.save(); g.beginPath(); g.ellipse(ba[0] - 60, ba[1] + 30, 90, 70, 0, 0, 7); g.fillStyle = B.saddle ?? B.vest ?? B.c; g.clip(body); g.restore(); }
  if (B.collar) { g.save(); g.translate(lerp(ba[0], nx, 0.42), lerp(ba[1], ny + 60, 0.42)); g.rotate(0.35); line(g, [[-104 * sk, -8], [0, 26], [104 * sk, -8]], 46, INK, true); line(g, [[-104 * sk, -8], [0, 26], [104 * sk, -8]], 26, B.collar, true); if (B.tag) paint(g, ell(26, 52, 27, 27), B.tag, { ol: 9, s: 8 }); g.restore(); }
  g.save(); g.translate(nx, ny); g.rotate((p.ht ?? 0) + (run ? Math.sin(ph) * 0.05 : 0)); dogHead(g, B, { ear: run ? 0.5 + Math.sin(ph * 2) * 0.25 : 0, ...p }, 1); p.hold?.(g); g.restore();
};
/** de frente, sentado: para closes */
export const drawDogFront = (g: G, B: Breed, p: DogPose) => {
  const t = p.t ?? 0, W = B.w ?? "#fff6e8", br = Math.sin(t * 3) * 4, legC = B.leg ?? B.c, sk = 1 - (B.skinny ?? 0) * 0.2;
  if (p.wag && B.tail !== "stub" && B.tail !== "bob") { g.save(); g.translate(130, -90); g.rotate(0.9 + Math.sin(t * p.wag * 4.5) * 0.4); paint(g, blob([[-20, 20], [-24, -120], [0, -190], [24, -120], [22, 20]]), B.c, { s: 12 }); g.restore(); }
  for (const s of [-1, 1]) paint(g, ell(s * 138 * sk, -78, 84, 92), B.c, { s: 20 }); for (const s of [-1, 1]) paint(g, ell(s * 160 * sk, -18, 58, 28), W, { s: 10 });
  paint(g, blob([[-150 * sk, -60], [-140 * sk, -250], [-96, -400 + br], [96, -400 + br], [140 * sk, -250], [150 * sk, -60], [0, -20]]), B.c, { s: 34, inner: () => { if (B.stripes) { g.strokeStyle = B.stripes; g.lineWidth = 14; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 170, -330 + i * 56); g.quadraticCurveTo(s * 120, -300 + i * 56, s * 90, -330 + i * 56); g.stroke(); } } g.fillStyle = W; g.fill(blob([[-70, -420], [70, -420], [84, -220], [50, -60], [-50, -60], [-84, -220]])); if (p.dirt) { g.fillStyle = "rgba(92,62,34,.6)"; for (let i = 0; i < 9; i++) g.fill(ell(-130 + rnd(i) * 260, -80 - rnd(i + 40) * 290, 12 + rnd(i + 9) * 22, 10 + rnd(i + 5) * 14)); } } });
  if (B.vest) for (const s of [-1, 1]) { const v = blob([[s * 60, -396], [s * 120, -380], [s * 150, -240], [s * 148, -110], [s * 74, -100], [s * 62, -260]]); paint(g, v, B.vest, { s: 16, inner: () => { g.strokeStyle = "#e9c55c"; g.lineWidth = 14; g.stroke(v); } }); [[104, -300], [112, -220], [108, -150]].forEach(([x, y], i) => { paint(g, poly([[s * x - 13, y - 34], [s * x + 13, y - 34], [s * x + 9, y - 6], [s * x - 9, y - 6]]), ["#3f6fd0", "#d1473f", "#3e9a5c"][i], { ol: 6, s: 0 }); paint(g, ell(s * x, y + 8, 18, 18), "#f7c945", { ol: 7, s: 6 }); }); }
  if (B.harness) { for (const s of [-1, 1]) { line(g, [[s * 120, -390], [0, -240]], 44); line(g, [[s * 120, -390], [0, -240]], 24, B.harness); } }
  for (const s of [-1, 1]) { if (p.salute && s === 1) continue; limb(g, [s * 70, -250], [s * 66, -30], 120, 120, s * 0.3, 62 * sk, legC, 54); paint(g, ell(s * 68, -20, 52, 30), W, { s: 10 }); }
  if (p.burr) for (let i = 0; i < 8; i++) burr(g, -130 + rnd(i * 3) * 260, -90 - rnd(i * 7) * 270, 16 + rnd(i) * 8);
  const hy = -540 + br + (p.hy ?? 0); line(g, [[0, -400], [p.hx ?? 0, hy + 70]], 190 * sk + 26); line(g, [[0, -400], [p.hx ?? 0, hy + 70]], 190 * sk, B.ruff ?? (B.blaze ? W : B.c));
  if (B.collar) { line(g, [[-100 * sk, -414], [0, -378], [100 * sk, -414]], 46, INK, true); line(g, [[-100 * sk, -414], [0, -378], [100 * sk, -414]], 26, B.collar, true); if (B.tag) paint(g, ell(0, -358, 28, 28), B.tag, { ol: 9, s: 8 }); }
  g.save(); g.translate(p.hx ?? 0, hy); g.rotate(p.ht ?? 0); dogHead(g, B, p, 0); g.restore();
  if (p.salute) { limb(g, [104, -300], [lerp(66, 206, p.salute), lerp(-30, -596, p.salute)], 190, 190, 1, 62, legC, 52); paint(g, ell(lerp(68, 184, p.salute), lerp(-20, -612, p.salute), 50, 34, -0.5 * p.salute), W, { s: 10 }); }
};
export const BREEDS: Record<string, Breed> = {
  pickles: { c: "#fff8ec", hc: "#35303c", saddle: "#35303c", blaze: true, w: "#fff8ec", ear: "#2b2730", earT: "semi", tail: "plume", leg: "#fff8ec", collar: "#d8413a", tag: "#f7c945" },
  bobbie: { c: "#d98a3a", w: "#fff4de", ear: "#a85f26", earT: "semi", blaze: true, ruff: "#fff4de", saddle: "#b96c2b", tail: "bob", collar: "#2f7f8f", tag: "#f7c945" },
  togo: { c: "#a39a92", w: "#fff8ee", ear: "#5d5560", earT: "point", saddle: "#5d5560", mask: "#5d5560", blaze: true, tail: "curl", iris: "#6fc6ef", harness: "#e0473c", leg: "#fff2e2", ruff: "#fff8ee" },
  balto: { c: "#2d2a35", w: "#fdf6ec", ear: "#24212b", earT: "point", tail: "curl", iris: "#c98a3c", harness: "#3f7fd0", leg: "#fdf6ec" },
  setter: { c: "#b5562c", w: "#ffe9d2", ear: "#8e3d1e", earT: "flop", tail: "plume", collar: "#3f7f5c", tag: "#f7c945", nose: "#54251f" },
  stubby: { c: "#a8703f", w: "#fff6e8", ear: "#7a4a28", earT: "bat", stripes: "#6b4022", blaze: true, tail: "stub", muz: 0.86, leg: "#c98f5a" },
  mutt: { c: "#8a8f9c", ear: "#5f6472", earT: "flop", tail: "thin" }, mutt2: { c: "#e0c08a", ear: "#a87c46", earT: "semi", tail: "thin", spots: "#a87c46" }, mutt3: { c: "#5b4334", ear: "#3e2c22", earT: "bat", tail: "thin" },
};
