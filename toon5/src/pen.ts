// Desenho 2D (Canvas) dos personagens: contorno grosso, sombra em meia-lua e brilho do lado da luz.
export type G = CanvasRenderingContext2D; export type P = [number, number];
export const INK = "#1d1220";
export const L = { x: -1, sh: 0.26, hi: 0.3 };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** entrada com impulso: passa do ponto e volta */
export const back = (t: number) => { t = cl(t); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const pulse = (t: number, a: number, d: number) => (t < a || t > a + d ? 0 : Math.sin(((t - a) / d) * Math.PI));
export const mixc = (a: string, b: string, t: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const h = (s: number) => Math.round(lerp((A >> s) & 255, (B >> s) & 255, t)).toString(16).padStart(2, "0"); return "#" + h(16) + h(8) + h(0); };
export const blob = (pts: P[], k = 1): Path2D => {
  const p = new Path2D(), n = pts.length; p.moveTo(...pts[0]);
  for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
    p.bezierCurveTo(b[0] + ((c[0] - a[0]) / 6) * k, b[1] + ((c[1] - a[1]) / 6) * k, c[0] - ((d[0] - b[0]) / 6) * k, c[1] - ((d[1] - b[1]) / 6) * k, c[0], c[1]); }
  p.closePath(); return p;
};
export const poly = (pts: P[], close = true) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); if (close) p.closePath(); return p; };
export const ell = (x: number, y: number, a: number, b: number, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, 7); return p; };
export const rr = (x: number, y: number, w: number, h: number, r: number) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const shift = (p: Path2D, x: number, y: number) => { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix([1, 0, 0, 1, x, y])); return q; };
/** forma pintada: cor, sombra do lado oposto da luz, brilho fino do lado da luz, contorno */
export const paint = (g: G, p: Path2D, fill: string, o: { ol?: number; s?: number; inner?: (g: G) => void } = {}) => {
  const ol = o.ol ?? 13, s = o.s ?? 26;
  g.save(); g.fillStyle = fill; g.fill(p); g.clip(p); o.inner?.(g);
  if (s) { g.fillStyle = `rgba(48,18,80,${L.sh})`; g.fill(shift(p, L.x * s, -s * 0.8), "evenodd"); g.fillStyle = `rgba(255,246,224,${L.hi})`; g.fill(shift(p, -L.x * s * 0.36, s * 0.34), "evenodd"); }
  g.restore(); if (ol) { g.strokeStyle = INK; g.lineWidth = ol; g.lineJoin = g.lineCap = "round"; g.stroke(p); }
};
export const line = (g: G, pts: P[], w: number, c = INK, curve = false) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]);
  if (curve && pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else pts.slice(1).forEach((q) => g.lineTo(...q)); g.stroke();
};
/** membro de dois pedaços até o alvo (cinemática inversa), com contorno e sombra */
export const limb = (g: G, a: P, b: P, l1: number, l2: number, bend: number, w: number, c: string, w2 = w, ol = 13): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 1, d = Math.min(d0, (l1 + l2) * 0.999), ux = dx / d0, uy = dy / d0;
  const e: P = [a[0] + ux * d, a[1] + uy * d], x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * bend;
  const k: P = [a[0] + ux * x - uy * h, a[1] + uy * x + ux * h];
  const seg = (W1: number, W2: number, col: string, ox = 0, oy = 0) => { g.strokeStyle = col; g.lineCap = g.lineJoin = "round"; g.lineWidth = W1; g.beginPath(); g.moveTo(a[0] + ox, a[1] + oy); g.quadraticCurveTo(k[0] + ox, k[1] + oy, (k[0] + e[0]) / 2 + ox, (k[1] + e[1]) / 2 + oy); g.stroke(); g.lineWidth = W2; g.beginPath(); g.moveTo((a[0] + k[0]) / 2 + ox, (a[1] + k[1]) / 2 + oy); g.quadraticCurveTo(k[0] + ox, k[1] + oy, e[0] + ox, e[1] + oy); g.stroke(); };
  seg(w + ol * 2, w2 + ol * 2, INK); seg(w, w2, mixc(c, "#301250", L.sh)); seg(w * 0.66, w2 * 0.66, c, L.x * w * 0.15, -w * 0.08);
  return e;
};
export type Mood = "neutral" | "happy" | "laugh" | "shock" | "sad" | "angry" | "smug" | "worry" | "sleep" | "brave" | "pain";
const M: Record<Mood, { b: number; by: number; o: number; lid: number; pup: number }> = { // inclinação da sobrancelha, altura, abertura, pálpebra, pupila
  neutral: { b: 0, by: 0, o: 1, lid: 0, pup: 1 }, happy: { b: -0.12, by: -8, o: 1.02, lid: 0, pup: 1.12 }, laugh: { b: -0.15, by: -14, o: -1, lid: 0, pup: 1 },
  shock: { b: -0.2, by: -32, o: 1.24, lid: 0, pup: 0.55 }, sad: { b: -0.42, by: -4, o: 1, lid: 0.16, pup: 1.15 }, angry: { b: 0.45, by: 14, o: 0.95, lid: 0.18, pup: 0.85 },
  smug: { b: 0.05, by: -6, o: 0.95, lid: 0.45, pup: 1 }, worry: { b: -0.35, by: -14, o: 1.08, lid: 0, pup: 0.8 }, sleep: { b: 0, by: 4, o: 0, lid: 1, pup: 1 },
  brave: { b: 0.19, by: 2, o: 1, lid: 0.12, pup: 1 }, pain: { b: 0.4, by: 10, o: -2, lid: 0, pup: 1 } };
/** um olho grande. side: -1 esquerdo, +1 direito */
export const eye = (g: G, x: number, y: number, r: number, side: number, mood: Mood, lk: P, blink: number, o: { iris?: string; lid?: string; brow?: string; sx?: number; bw?: number } = {}) => {
  const m = M[mood], sx = o.sx ?? 1, op = m.o < 0 ? m.o : m.o * (1 - blink);
  g.save(); g.translate(x, y); g.scale(sx, 1);
  if (m.o === -1) line(g, [[-r * 0.8, r * 0.25], [0, -r * 0.85], [r * 0.8, r * 0.25]], r * 0.27, INK, true);
  else if (m.o === -2) line(g, [[-side * r * 0.7, -r * 0.5], [side * r * 0.6, 0], [-side * r * 0.7, r * 0.5]], r * 0.27);
  else if (op < 0.16) line(g, [[-r * 0.85, 0], [0, r * 0.55], [r * 0.85, 0]], r * 0.25, INK, true);
  else {
    const e = ell(0, 0, r, r * 1.16 * op); g.save(); g.fillStyle = "#fffdf8"; g.fill(e); g.clip(e);
    g.fillStyle = "rgba(70,40,110,.2)"; g.fillRect(-r * 2, -r * 2.2, r * 4, r * 1.35);
    const px = lk[0] * r * 0.42, py = lk[1] * r * 0.42, pr = r * 0.58 * m.pup;
    if (o.iris) { g.fillStyle = o.iris; g.beginPath(); g.arc(px, py, pr * 1.28, 0, 7); g.fill(); }
    g.fillStyle = "#170c18"; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(px + L.x * pr * 0.36, py - pr * 0.4, pr * 0.34, 0, 7); g.fill(); g.beginPath(); g.arc(px - L.x * pr * 0.35, py + pr * 0.4, pr * 0.15, 0, 7); g.fill();
    if (m.lid) { g.fillStyle = o.lid ?? "#e9b893"; g.fillRect(-r * 2, -r * 2.4, r * 4, r * 2.4 - r * 1.16 * op + 2 * r * 1.16 * op * m.lid); g.fillStyle = INK; g.fillRect(-r * 2, -r * 1.16 * op + 2 * r * 1.16 * op * m.lid, r * 4, r * 0.16); }
    g.restore(); g.strokeStyle = INK; g.lineWidth = r * 0.2; g.stroke(e);
  }
  if (o.brow) { const by = -r * 1.72 + (m.by * r) / 45, a = -m.b * side; g.save(); g.translate(0, by); g.rotate(a); line(g, [[-r * 0.8, r * 0.12], [0, -r * 0.22], [r * 0.8, r * 0.12]], (o.bw ?? 0.42) * r, o.brow, true); g.restore(); }
  g.restore();
};
/** boca: curva (−1 triste … 1 feliz), abertura 0..1 */
export const mouth = (g: G, x: number, y: number, w: number, curve: number, open: number, tongue = true) => {
  if (open < 0.08) { line(g, [[x - w, y - curve * w * 0.22], [x, y + curve * w * 0.6], [x + w, y - curve * w * 0.22]], 11, INK, true); return; }
  const h = w * 1.25 * open, p = new Path2D(); p.moveTo(x - w, y - curve * w * 0.2); p.quadraticCurveTo(x, y + curve * w * 0.25 - (curve < 0 ? h * 0.6 : 0), x + w, y - curve * w * 0.2); p.quadraticCurveTo(x + w * 0.7, y + h, x, y + h); p.quadraticCurveTo(x - w * 0.7, y + h, x - w, y - curve * w * 0.2); p.closePath();
  g.save(); g.fillStyle = "#5c1626"; g.fill(p); g.clip(p); if (tongue) { g.fillStyle = "#f0697c"; g.beginPath(); g.ellipse(x, y + h * 1.02, w * 0.62, h * 0.5, 0, 0, 7); g.fill(); } g.fillStyle = "#fff"; if (curve > 0) g.fillRect(x - w, y - w, w * 2, w + h * 0.16); g.restore();
  g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = "round"; g.stroke(p);
};
export const drop = (g: G, x: number, y: number, s: number, c = "#7fd0ff") => { const p = new Path2D(); p.moveTo(x, y - s * 1.4); p.quadraticCurveTo(x + s, y, x + s * 0.7, y + s * 0.5); p.arc(x, y + s * 0.45, s * 0.72, 0.1, Math.PI - 0.1); p.quadraticCurveTo(x - s, y, x, y - s * 1.4); paint(g, p, c, { ol: 7, s: 5 }); };
