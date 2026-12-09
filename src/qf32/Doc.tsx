import React from 'react';
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/800.css';
import tempos from '../../public/qf32/tempos.json';
import IMJ from '../../public/qf32/img/im.json';

// ======================= Crosswind #07 · Qantas 32 · padrão documentário de TV (molde do #05/#06) =======================
// Fundo: fotos reais (NASA / USAF, domínio público) e reconstruções fotorrealistas, com câmera lenta (Ken Burns),
// efeitos animados presos à imagem (fogo, faíscas, ar) e gráficos de TV limpos por cima.

const SANS = '"Inter", sans-serif';
const MONO = '"JetBrains Mono", monospace';
const K = { laranja: '#ff8a2a', branco: '#f4f6f8', cinza: '#a9b3bd', verde: '#4ade80', vermelho: '#ff5a4f', azul: '#7cc8ff', painel: 'rgba(9,12,16,0.74)' };
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const L = (f: number, a: number[], b: number[], e = ease) => interpolate(f, a, b, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
const jan = (f: number, a: number, b = 1e9, fd = 9) => L(f, [a, a + fd], [0, 1]) * L(f, [b - fd, b], [1, 0]);
const pop = (f: number, a: number) => Math.max(0, Math.min(1, spring({ frame: f - a, fps: 30, config: { damping: 15, stiffness: 170 } })));

type Fala = { t: number; d: number; txt: string };
type Bloco = { cena: string; ini: number; fim: number; falas: Fala[] };
const BL = (tempos as any).blocos as Bloco[];
const B: Record<string, Bloco> = Object.fromEntries(BL.map((b) => [b.cena, b]));
// quadro (absoluto) de uma fala, opcionalmente na palavra
const q = (cena: string, i: number, palavra?: string) => {
  const f = B[cena].falas[i]; let t = f.t;
  if (palavra) { const k = f.txt.toLowerCase().indexOf(palavra.toLowerCase()); if (k >= 0) t += (f.d * k) / (f.txt.length + 1); }
  return Math.round(t * 30);
};
const ini = (c: string) => Math.round(B[c].ini * 30);
const fim = (c: string) => Math.round(B[c].fim * 30);

// ---------- imagens ----------
const IM = IMJ as Record<string, { w: number; h: number; fonte: string }>;

// plano: imagem + câmera (zoom e ponto de foco, do início ao fim do plano) + efeitos em coordenadas da imagem (0..1)
type Cam = { z: number; x: number; y: number };
type Plano = { de: number; img: string; c0: Cam; c1: Cam; fx?: (g: number, P: Pt) => React.ReactNode; gr?: (g: number, P: Pt) => React.ReactNode; flash?: boolean };
type Pt = (nx: number, ny: number) => [number, number];
const camera = (img: string, c: Cam) => {
  const { w, h } = IM[img];
  const S = Math.max(1920 / w, 1080 / h) * c.z;
  let tx = 960 - c.x * w * S, ty = 540 - c.y * h * S;
  tx = Math.min(0, Math.max(1920 - w * S, tx)); ty = Math.min(0, Math.max(1080 - h * S, ty));
  return { S, tx, ty };
};

// ---------- efeitos (coordenadas da imagem, desenhados num SVG do tamanho da imagem) ----------
const Fogo: React.FC<{ g: number; x: number; y: number; r: number; dir?: number; forca?: number; semente?: string; cor?: 'laranja' | 'verde' }> = ({ g, x, y, r, dir = 0, forca = 1, semente = 'f', cor = 'laranja' }) => {
  const c = cor === 'verde' ? ['#eaffef', '#5dff8e', '#0fb44a'] : ['#fff3c9', '#ffb247', '#ff5a1a'];
  const fl = 0.75 + 0.25 * Math.sin(g * 0.9 + random(semente) * 6) * Math.sin(g * 0.37 + 1.3);
  const brasas = Array.from({ length: 26 }, (_, i) => {
    const vida = 18 + random(`${semente}v${i}`) * 22, fase = ((g + random(`${semente}o${i}`) * 200) % vida) / vida;
    const ang = dir + (random(`${semente}a${i}`) - 0.5) * 1.1 - 0.5 * fase;
    const dist = r * (0.3 + 2.6 * fase) * (0.6 + random(`${semente}d${i}`) * 0.8);
    return <circle key={i} cx={x + Math.cos(ang) * dist} cy={y + Math.sin(ang) * dist - fase * r * 0.8} r={1.5 + 2.5 * (1 - fase)} fill={c[i % 2]} opacity={(1 - fase) * forca} />;
  });
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id={`fg${semente}`}><stop offset="0" stopColor={c[0]} stopOpacity={0.95} /><stop offset="0.35" stopColor={c[1]} stopOpacity={0.7} /><stop offset="1" stopColor={c[2]} stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={x + Math.cos(dir) * r * 0.5} cy={y + Math.sin(dir) * r * 0.5} rx={r * 1.6 * fl} ry={r * 0.8 * fl} transform={`rotate(${(dir * 180) / Math.PI},${x},${y})`} fill={`url(#fg${semente})`} opacity={0.85 * forca} />
      <circle cx={x} cy={y} r={r * 2.8 * fl} fill={`url(#fg${semente})`} opacity={0.28 * forca} />
      {brasas}
    </g>
  );
};
// faixas de ar entrando (da esquerda para a direita) numa faixa da imagem
const Ar: React.FC<{ g: number; x0: number; x1: number; y0: number; y1: number; vel?: number; quente?: number; op?: number }> = ({ g, x0, x1, y0, y1, vel = 1, quente = 0, op = 1 }) => (
  <g opacity={op} style={{ mixBlendMode: 'screen' }}>
    {Array.from({ length: 34 }, (_, i) => {
      const len = 40 + random(`al${i}`) * 90, fase = ((g * (5 + random(`av${i}`) * 4) * vel + random(`ao${i}`) * 900) % (x1 - x0 + len));
      const x = x0 - len + fase, y = y0 + random(`ay${i}`) * (y1 - y0) * (1 - 0.35 * (fase / (x1 - x0)));
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const cor = t > 0.62 && quente > 0 ? `rgba(255,${Math.round(180 - 90 * quente)},70,0.9)` : 'rgba(150,215,255,0.85)';
      return <line key={i} x1={Math.max(x0, x)} y1={y} x2={Math.min(x1, x + len)} y2={y} stroke={cor} strokeWidth={3} strokeLinecap="round" opacity={0.35 + 0.5 * random(`aa${i}`)} />;
    })}
  </g>
);
const Brilho: React.FC<{ x: number; y: number; r: number; cor: string; op: number }> = ({ x, y, r, cor, op }) => (
  <g style={{ mixBlendMode: 'screen' }} opacity={op}>
    <defs><radialGradient id={`br${x}${y}`}><stop offset="0" stopColor={cor} stopOpacity={0.9} /><stop offset="1" stopColor={cor} stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#br${x}${y})`} />
  </g>
);

// ---------- gráficos de TV ----------
const Painel: React.FC<{ x: number; y: number; w?: number; op: number; children: React.ReactNode; acento?: string; slide?: number }> = ({ x, y, w, op, children, acento = K.laranja, slide = 0 }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: op, transform: `translateX(${(1 - op) * slide}px)`, background: K.painel, backdropFilter: 'blur(14px)', borderLeft: `6px solid ${acento}`, borderRadius: 6, padding: '18px 26px 20px 24px', boxShadow: '0 18px 50px rgba(0,0,0,.45)' }}>{children}</div>
);
const Rotulo: React.FC<{ x: number; y: number; titulo: string; sub?: string; op: number; acento?: string; lado?: 'e' | 'd' }> = ({ x, y, titulo, sub, op, acento = K.laranja, lado = 'e' }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: lado === 'e' ? x : undefined, right: lado === 'd' ? 1920 - x : undefined, top: y, opacity: op, transform: `translateY(${(1 - op) * 14}px)`, textAlign: lado === 'e' ? 'left' : 'right' }}>
    <div style={{ display: 'inline-block', background: K.painel, backdropFilter: 'blur(12px)', padding: '10px 20px 12px', borderRadius: 4, borderBottom: `4px solid ${acento}` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: K.branco, letterSpacing: -0.5, lineHeight: 1.05 }}>{titulo}</div>
      {sub && <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 20, color: K.cinza, letterSpacing: 3, marginTop: 6 }}>{sub}</div>}
    </div>
  </div>
);
// linha-guia: do ponto na imagem até o rótulo
const Chamada: React.FC<{ p: [number, number]; para: [number, number]; titulo: string; sub?: string; op: number; acento?: string }> = ({ p, para, titulo, sub, op, acento = K.laranja }) => {
  if (op <= 0) return null;
  const d = L(op, [0, 1], [0, 1]);
  const xm = p[0] + (para[0] - p[0]) * d, ym = p[1] + (para[1] - p[1]) * d;
  const dir = para[0] > p[0];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        <circle cx={p[0]} cy={p[1]} r={9} fill={acento} opacity={op} />
        <circle cx={p[0]} cy={p[1]} r={20 + 6 * Math.sin(op * 8)} fill="none" stroke={acento} strokeWidth={2.5} opacity={0.6 * op} />
        <line x1={p[0]} y1={p[1]} x2={xm} y2={ym} stroke={K.branco} strokeWidth={2.5} opacity={0.9} />
      </svg>
      <Rotulo x={dir ? para[0] + 8 : para[0] - 8} y={para[1] - 34} titulo={titulo} sub={sub} op={L(op, [0.6, 1], [0, 1])} acento={acento} lado={dir ? 'e' : 'd'} />
    </AbsoluteFill>
  );
};
const Numero: React.FC<{ x: number; y: number; v: string; un?: string; op: number; cor?: string; tam?: number; a?: 'left' | 'center' | 'right' }> = ({ x, y, v, un, op, cor = K.branco, tam = 150, a = 'left' }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: a === 'left' ? x : a === 'center' ? x - 900 : undefined, right: a === 'right' ? 1920 - x : undefined, width: a === 'center' ? 1800 : undefined, top: y, textAlign: a, opacity: op, transform: `scale(${0.92 + 0.08 * op})`, transformOrigin: a === 'left' ? 'left center' : a === 'right' ? 'right center' : 'center' }}>
    <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: tam, color: cor, letterSpacing: -4, textShadow: '0 10px 50px rgba(0,0,0,.7)' }}>{v}</span>
    {un && <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: tam * 0.24, color: K.cinza, letterSpacing: 4, marginLeft: 18 }}>{un}</span>}
  </div>
);
// mostrador limpo (vidro escuro)
const Mostrador: React.FC<{ x: number; y: number; v: number; max: number; un: string; titulo: string; op: number; red?: number; alvo?: number }> = ({ x, y, v, max, un, titulo, op, red, alvo }) => {
  if (op <= 0) return null;
  const r = 118, a0 = 135, a1 = 405, ang = (k: number) => ((a0 + (a1 - a0) * Math.min(1.05, k / max)) * Math.PI) / 180;
  const P = (an: number, rr: number) => [x + rr * Math.cos(an), y + rr * Math.sin(an)];
  const arco = (k0: number, k1: number, rr: number) => { const [xa, ya] = P(ang(k0), rr), [xb, yb] = P(ang(k1), rr); return `M${xa},${ya} A${rr},${rr} 0 ${ang(k1) - ang(k0) > Math.PI ? 1 : 0} 1 ${xb},${yb}`; };
  const alem = red !== undefined && v >= red;
  const corP = alem ? K.vermelho : K.laranja;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ position: 'absolute', left: x - r - 26, top: y - r - 26, width: 2 * r + 52, height: 2 * r + 52, borderRadius: '50%', background: 'rgba(9,12,16,0.7)', backdropFilter: 'blur(12px)', boxShadow: '0 18px 50px rgba(0,0,0,.5)' }} />
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        <path d={arco(0, max, r)} stroke="rgba(255,255,255,.14)" strokeWidth={14} fill="none" strokeLinecap="round" />
        {red !== undefined && <path d={arco(red, max, r)} stroke={K.vermelho} strokeWidth={14} fill="none" opacity={0.5} />}
        <path d={arco(0, Math.max(0.001, Math.min(v, max)), r)} stroke={corP} strokeWidth={14} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${corP})` }} />
        {alvo !== undefined && (() => { const [x1, y1] = P(ang(alvo), r - 20), [x2, y2] = P(ang(alvo), r + 20); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={K.verde} strokeWidth={5} />; })()}
        <text x={x} y={y + 14} textAnchor="middle" fill={alem ? K.vermelho : K.branco} fontFamily={SANS} fontWeight={900} fontSize={60} letterSpacing={-2}>{Math.round(v).toLocaleString('en-US')}</text>
        <text x={x} y={y + 50} textAnchor="middle" fill={K.cinza} fontFamily={MONO} fontSize={20} letterSpacing={4}>{un}</text>
        <text x={x} y={y - 46} textAnchor="middle" fill={K.branco} fontFamily={MONO} fontWeight={800} fontSize={22} letterSpacing={5}>{titulo}</text>
      </svg>
    </AbsoluteFill>
  );
};
// chamada grande no meio (pergunta / virada)
const Manchete: React.FC<{ txt: React.ReactNode; op: number; y?: number; tam?: number }> = ({ txt, op, y = 400, tam = 104 }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', opacity: op, transform: `scale(${0.94 + 0.06 * op})` }}>
    <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: tam, color: K.branco, letterSpacing: -3, lineHeight: 1.02, textShadow: '0 12px 60px rgba(0,0,0,.85)' }}>{txt}</span>
  </div>
);
// lista de passos (TV)
const Passos: React.FC<{ x: number; y: number; itens: { n: string; t: string; ini: number; cor: string }[]; f: number; op: number }> = ({ x, y, itens, f, op }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, opacity: op }}>
    {itens.map((it, i) => { const o = L(f, [it.ini, it.ini + 10], [0, 1]); return (
      <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: 16, opacity: o, transform: `translateX(${(1 - o) * -30}px)` }}>
        <div style={{ width: 58, height: 58, borderRadius: 6, background: it.cor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 30, color: '#0a0d10' }}>{it.n}</div>
        <div style={{ marginLeft: 16, background: K.painel, backdropFilter: 'blur(12px)', padding: '10px 22px', borderRadius: 6, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: K.branco }}>{it.t}</div>
      </div>); })}
  </div>
);
const Linha: React.FC<{ ok: boolean | null; t: string; o: number }> = ({ ok, t, o }) => (
  <div style={{ display: 'flex', alignItems: 'center', marginTop: 14, opacity: o, transform: `translateX(${(1 - o) * 20}px)` }}>
    {ok !== null && <div style={{ width: 40, height: 40, borderRadius: 20, border: `3px solid ${ok ? K.verde : K.vermelho}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ok ? K.verde : K.vermelho, fontFamily: SANS, fontWeight: 900, fontSize: 26, marginRight: 16 }}>{ok ? '✓' : '✕'}</div>}
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: K.branco }}>{t}</div>
  </div>
);

// ---------- montagem de uma cena por planos ----------
const X = 8; // crossfade
const Planos: React.FC<{ f: number; planos: Plano[]; fimCena: number }> = ({ f, planos, fimCena }) => {
  const k = Math.max(0, planos.findIndex((p, i) => f >= p.de && (i === planos.length - 1 || f < planos[i + 1].de)));
  const desenha = (i: number, op: number) => {
    const p = planos[i]; const fimP = i < planos.length - 1 ? planos[i + 1].de + X : fimCena + X;
    const pr = L(f, [p.de, fimP], [0, 1], (t) => t);
    // punch: a cada fala nova, um zoom rápido de 4% (alternando entrar/sair) — dá ritmo ao plano parado
    const falasT = BL.flatMap((b) => b.falas.map((x) => Math.round(x.t * 30)));
    const ini_falas = [...falasT, ...Array.from({ length: 40 }, (_, k) => p.de + 70 * (k + 1)).filter((t) => !falasT.some((u) => Math.abs(u - t) < 30))].filter((t) => t > p.de + 6 && t <= f).sort((a, b) => a - b);
    const nP = ini_falas.length, ult = nP ? ini_falas[nP - 1] : p.de;
    const alvo = (k: number) => (k % 2 === 1 ? 1.07 : 1.0);
    const punch = nP ? alvo(nP - 1) + (alvo(nP) - alvo(nP - 1)) * L(f, [ult, ult + 3], [0, 1]) : 1;
    const c: Cam = { z: (p.c0.z + (p.c1.z - p.c0.z) * pr) * punch, x: p.c0.x + (p.c1.x - p.c0.x) * pr, y: p.c0.y + (p.c1.y - p.c0.y) * pr };
    const { S, tx, ty } = camera(p.img, c); const { w, h } = IM[p.img];
    const P: Pt = (nx, ny) => [tx + nx * w * S, ty + ny * h * S];
    const g = f - p.de;
    return (
      <AbsoluteFill key={i} style={{ opacity: op }}>
        <div style={{ position: 'absolute', left: tx, top: ty, width: w * S, height: h * S }}>
          <Img src={staticFile(`qf32/img/${p.img}.jpg`)} style={{ width: '100%', height: '100%', filter: 'contrast(1.08) saturate(1.06)' }} />
          {p.fx && <svg viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{p.fx(g, (nx, ny) => [nx * w, ny * h])}</svg>}
        </div>
        {p.gr && p.gr(g, P)}
        <div style={{ position: 'absolute', left: 64, top: 52, fontFamily: MONO, fontSize: 17, letterSpacing: 4, color: 'rgba(235,240,245,.62)', textShadow: '0 2px 8px #000' }}>{IM[p.img].fonte}</div>
      </AbsoluteFill>
    );
  };
  const prev = k > 0 && f < planos[k].de + X ? k - 1 : -1;
  const flash = planos[k].flash ? L(f, [planos[k].de, planos[k].de + 6], [0.7, 0]) : 0;
  return (
    <AbsoluteFill>
      {prev >= 0 && desenha(prev, 1)}
      {desenha(k, prev >= 0 ? L(f, [planos[k].de, planos[k].de + X], [0, 1]) : 1)}
      {flash > 0 && <AbsoluteFill style={{ background: '#fff', opacity: flash }} />}
    </AbsoluteFill>
  );
};

// ======================= cenas =======================
// ======================= cenas do #06 =======================
const cam = (z: number, x: number, y: number): Cam => ({ z, x, y });
const Fundo: React.FC<{ op?: number; lado?: 'e' | 'd' }> = ({ op = 0.6, lado = 'e' }) => <AbsoluteFill style={{ background: `linear-gradient(${lado === 'e' ? 90 : 270}deg, rgba(0,0,0,${op}) 0%, rgba(0,0,0,${op * 0.5}) 45%, rgba(0,0,0,0) 72%)` }} />;
const Escurece: React.FC<{ op?: number }> = ({ op = 0.6 }) => <AbsoluteFill style={{ background: `rgba(4,6,9,${op})` }} />;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill><svg width={1920} height={1080} style={{ position: 'absolute' }}>{children}</svg></AbsoluteFill>;
const Tx: React.FC<{ x: number; y: number; s: number; cor?: string; a?: 'start' | 'middle' | 'end'; mono?: boolean; op?: number; children: React.ReactNode }> = ({ x, y, s, cor = K.branco, a = 'start', mono, op = 1, children }) => op <= 0 ? null : (
  <text x={x} y={y} textAnchor={a} fill={cor} opacity={op} fontFamily={mono ? MONO : SANS} fontWeight={mono ? 500 : 900} fontSize={s} letterSpacing={mono ? 3 : -0.5} style={{ paintOrder: 'stroke' }} stroke="rgba(0,0,0,.55)" strokeWidth={mono ? 0 : s * 0.04}>{children}</text>
);
const Seta: React.FC<{ x1: number; y1: number; x2: number; y2: number; cor: string; w?: number; op?: number }> = ({ x1, y1, x2, y2, cor, w = 6, op = 1 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), c = 22 + w;
  return <g opacity={op}><line x1={x1} y1={y1} x2={x2 - Math.cos(a) * c * 0.6} y2={y2 - Math.sin(a) * c * 0.6} stroke={cor} strokeWidth={w} strokeLinecap="round" />
    <path d={`M${x2},${y2} L${x2 - Math.cos(a - 0.45) * c},${y2 - Math.sin(a - 0.45) * c} L${x2 - Math.cos(a + 0.45) * c},${y2 - Math.sin(a + 0.45) * c} Z`} fill={cor} /></g>;
};
const Cartao: React.FC<{ img: string; x: number; y: number; w: number; op: number; legenda: string; fonte: string; g: number }> = ({ img, x, y, w, op, legenda, fonte, g }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: op, transform: `translateY(${(1 - op) * 20}px) rotate(${-1.2 + 0.02 * g * 0}deg)`, background: '#0b0e12', padding: 14, borderRadius: 6, boxShadow: '0 30px 80px rgba(0,0,0,.7)' }}>
    <Img src={staticFile(`qf32/img/${img}.jpg`)} style={{ width: '100%', display: 'block', transform: `scale(${1 + g * 0.0006})` }} />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: K.branco, marginTop: 12 }}>{legenda}</div>
    <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: K.cinza, marginTop: 4 }}>{fonte}</div>
  </div>
);
const Carimbo: React.FC<{ txt: string; op: number; x?: number; y?: number; tam?: number; cor?: string }> = ({ txt, op, x = 960, y = 540, tam = 110, cor = K.vermelho }) => op <= 0 ? null : (
  <div style={{ position: 'absolute', left: x - 600, width: 1200, top: y - tam * 0.7, textAlign: 'center', opacity: Math.min(1, op * 1.4), transform: `scale(${1.5 - 0.5 * op}) rotate(-4deg)` }}>
    <span style={{ display: 'inline-block', fontFamily: SANS, fontWeight: 900, fontSize: tam, color: cor, border: `8px solid ${cor}`, padding: '4px 34px', letterSpacing: 4, background: 'rgba(0,0,0,.35)' }}>{txt}</span>
  </div>
);
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// mapa dos destroços (vista de cima, ilustrativo; distâncias do NTSB)
const Destrocos: React.FC<{ g: number; cx?: number; cy?: number; vento?: number; spread?: number }> = ({ g, cx = 700, cy = 560, vento = 0, spread = 0 }) => {
  const MI = 150; const pecas: [number, number][] = [[1.3, -0.18], [2.6, 0.12], [3.8, -0.05]];
  return (<Svg>
    {Array.from({ length: 25 }, (_, i) => <line key={'v' + i} x1={i * 80} y1={0} x2={i * 80} y2={1080} stroke="rgba(120,150,180,.07)" />)}
    {Array.from({ length: 14 }, (_, i) => <line key={'h' + i} x1={0} y1={i * 80} x2={1920} y2={i * 80} stroke="rgba(120,150,180,.07)" />)}
    {[1, 2, 3, 4].map((r, i) => <g key={r} opacity={L(g, [i * 4, i * 4 + 10], [0, 1])}><circle cx={cx} cy={cy} r={r * MI} fill="none" stroke="rgba(160,180,200,.3)" strokeWidth={2} strokeDasharray="6 10" /><Tx x={cx + r * MI * 0.707 + 8} y={cy - r * MI * 0.707} s={22} mono cor={K.cinza}>{r} MI</Tx></g>)}
    <g transform={`translate(${cx},${cy})`} opacity={pop(g, 0)}><line x1={-22} y1={-22} x2={22} y2={22} stroke={K.vermelho} strokeWidth={8} /><line x1={22} y1={-22} x2={-22} y2={22} stroke={K.vermelho} strokeWidth={8} /><Tx x={0} y={64} s={24} mono a="middle" cor={K.vermelho}>IMPACT SITE</Tx></g>
    {pecas.map(([d, a], i) => { const o = pop(g, 24 + i * 10); const px = cx + Math.cos(a) * d * MI, py = cy + Math.sin(a) * d * MI;
      return <g key={i} opacity={o} transform={`translate(${px},${py}) scale(${0.6 + 0.4 * o}) rotate(${i * 40 - 20})`}><path d="M-26,-8 L22,-14 L28,6 L-20,12 Z" fill={K.vermelho} stroke="#fff" strokeWidth={2} /><circle r={34} fill="none" stroke={K.vermelho} strokeWidth={2} opacity={0.5} /></g>; })}
    <g opacity={L(g, [60, 72], [0, 1])}><line x1={cx + 1.3 * MI} y1={cy + 150} x2={cx + 3.8 * MI} y2={cy + 150} stroke="#ffd23f" strokeWidth={4} />{[1.3, 3.8].map((d) => <line key={d} x1={cx + d * MI} y1={cy + 136} x2={cx + d * MI} y2={cy + 164} stroke="#ffd23f" strokeWidth={4} />)}<Tx x={cx + 2.55 * MI} y={cy + 200} s={32} a="middle" cor="#ffd23f">1.3 – 3.8 MILES</Tx></g>
    {spread > 0 && <Tx x={cx + 2.55 * MI} y={cy - 150} s={46} a="middle" cor={K.laranja} op={spread}>2.5 MILES OF SPREAD</Tx>}
    {vento > 0 && <g opacity={vento}>{[0, 1, 2].map((i) => <Seta key={i} x1={cx - 330 + i * 30} y1={cy - 300 + i * 70} x2={cx - 90 + i * 30} y2={cy - 300 + i * 70} cor={K.azul} w={5} />)}<Tx x={cx - 330} y={cy - 340} s={26} mono cor={K.azul}>WIND</Tx></g>}
    <Tx x={cx} y={cy + 270} s={17} mono a="middle" cor={K.cinza}>PIECE POSITIONS ILLUSTRATIVE · DISTANCES PER NTSB</Tx>
  </Svg>);
};

// ======================= gráficos de TV do #07 (Qantas 32) =======================
const AMAR = '#ffd23f';
const Grade: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: 25 }, (_, i) => <line key={'v' + i} x1={i * 80} y1={0} x2={i * 80} y2={1080} stroke="rgba(120,150,180,.07)" />)}
    {Array.from({ length: 14 }, (_, i) => <line key={'h' + i} x1={0} y1={i * 80} x2={1920} y2={i * 80} stroke="rgba(120,150,180,.07)" />)}
  </g>
);
const Tela: React.FC<{ g: number; op?: number; children: React.ReactNode }> = ({ g, op = 0.9, children }) => (
  <><Escurece op={op} /><Svg><Grade />{children}</Svg></>
);

// mapa estilizado: Changi -> Batam -> espera -> volta (sem escala; posições ilustrativas)
const Mapa: React.FC<{ g: number; p: number; falha?: number; espera?: number; volta?: number }> = ({ g, p, falha = 0, espera = 0, volta = 0 }) => {
  const sg = 'M520,250 C600,210 760,200 880,230 C960,250 1010,300 980,340 C930,380 780,390 660,370 C560,355 470,310 520,250 Z';
  const bt = 'M760,620 C840,590 980,600 1060,640 C1120,675 1100,740 1030,760 C930,790 820,770 760,730 C710,695 700,645 760,620 Z';
  const rota = 'M930,300 C990,360 1010,450 980,560 C960,630 930,660 900,690';
  return (<>
    <rect x={0} y={0} width={1920} height={1080} fill="#06111c" />
    <Grade />
    <path d={sg} fill="#1b2a36" stroke="#3b5468" strokeWidth={3} /><path d={bt} fill="#1b2a36" stroke="#3b5468" strokeWidth={3} />
    <Tx x={640} y={300} s={30} mono cor={K.cinza}>SINGAPORE</Tx><Tx x={830} y={700} s={30} mono cor={K.cinza}>BATAM ISLAND</Tx>
    <circle cx={930} cy={300} r={12} fill="#fff" /><Tx x={950} y={290} s={24} mono>CHANGI</Tx>
    <path d={rota} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth={5} strokeDasharray="10 10" />
    <path d={rota} fill="none" stroke={K.laranja} strokeWidth={6} strokeDasharray={600} strokeDashoffset={600 * (1 - p)} />
    {falha > 0 && <g opacity={falha} transform={`translate(905,680) scale(${0.6 + 0.4 * falha})`}><circle r={46} fill="none" stroke={K.vermelho} strokeWidth={4} opacity={0.6} /><line x1={-20} y1={-20} x2={20} y2={20} stroke={K.vermelho} strokeWidth={8} /><line x1={20} y1={-20} x2={-20} y2={20} stroke={K.vermelho} strokeWidth={8} /></g>}
    {falha > 0 && <Tx x={960} y={800} s={26} mono cor={K.vermelho} op={falha}>7,000 FT · 4 MIN AFTER TAKEOFF</Tx>}
    {espera > 0 && <g opacity={espera}><ellipse cx={1340} cy={560} rx={150} ry={70} fill="none" stroke={AMAR} strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-g * 2} /><Tx x={1340} y={670} s={26} mono a="middle" cor={AMAR}>HOLDING · ~50 MIN OF CHECKLISTS</Tx></g>}
    {volta > 0 && <path d="M1200,520 C1100,420 1000,330 940,305" fill="none" stroke={K.verde} strokeWidth={6} strokeDasharray={500} strokeDashoffset={500 * (1 - volta)} />}
    <Tx x={1860} y={1020 - 140} s={17} mono a="end" cor={K.cinza}>NOT TO SCALE · ROUTE ILLUSTRATIVE</Tx>
  </>);
};

// motor em corte: três eixos
const MotorCorte: React.FC<{ g: number; foco?: 'ip' | 'tudo' | 'carga'; solto?: number; rpm?: number }> = ({ g, foco = 'tudo', solto = 0, rpm = 1 }) => {
  const cx = 300, cy = 470; const ip = foco !== 'tudo';
  const est = (x: number, h: number, n: number, cor: string, w = 16, gap = 22) => Array.from({ length: n }, (_, i) => <rect key={x + i} x={x + i * gap} y={cy - h} width={w} height={2 * h} rx={3} fill={cor} opacity={0.85} />);
  const gira = (g * rpm * 0.5) % 1;
  return (<g>
    <path d={`M${cx - 40},${cy - 330} L${cx + 1260},${cy - 250} L${cx + 1330},${cy - 120} L${cx + 1330},${cy + 120} L${cx + 1260},${cy + 250} L${cx - 40},${cy + 330}`} fill="none" stroke="rgba(200,215,230,.35)" strokeWidth={4} />
    {/* fan */}
    <g opacity={ip ? 0.35 : 1}><rect x={cx} y={cy - 300} width={46} height={600} rx={20} fill="#6c8aa3" /><Tx x={cx + 23} y={cy - 320} s={22} mono a="middle" cor="#9fc4e6">FAN</Tx></g>
    {/* LP shaft */}
    <rect x={cx + 40} y={cy - 8} width={1140} height={16} fill="#4a90d9" opacity={ip ? 0.35 : 1} />
    {/* IP compressor 8 */}
    <g opacity={foco === 'carga' || !ip ? 1 : 0.9}>{est(cx + 150, 150, 8, K.laranja)}<Tx x={cx + 230} y={cy - 170} s={22} mono a="middle" cor={K.laranja}>IP COMPRESSOR</Tx></g>
    {/* HP compressor 6 */}
    <g opacity={ip ? 0.35 : 1}>{est(cx + 360, 105, 6, '#e05050')}<Tx x={cx + 420} y={cy - 125} s={22} mono a="middle" cor="#ff8080">HP</Tx></g>
    {/* combustor */}
    <g opacity={ip ? 0.35 : 1}><rect x={cx + 520} y={cy - 110} width={150} height={220} rx={30} fill="rgba(255,140,40,.25)" stroke={K.laranja} strokeWidth={2} /><Tx x={cx + 595} y={cy - 125} s={22} mono a="middle" cor={K.cinza}>COMBUSTOR</Tx></g>
    {/* HP turbine */}
    <g opacity={ip ? 0.35 : 1}>{est(cx + 700, 115, 1, '#e05050', 22)}</g>
    {/* IP turbine (destaque) */}
    <g transform={`translate(${solto * 60},${-solto * 10})`}>
      <rect x={cx + 760} y={cy - 150} width={30} height={300} rx={5} fill={AMAR} style={{ filter: `drop-shadow(0 0 ${12 + 8 * Math.sin(g * 0.3)}px ${AMAR})` }} />
      <Tx x={cx + 775} y={cy + 190} s={26} a="middle" cor={AMAR}>IP TURBINE</Tx>
    </g>
    {/* LP turbine 5 */}
    <g opacity={ip ? 0.35 : 1}>{est(cx + 840, 175, 5, '#4a90d9', 18, 30)}<Tx x={cx + 905} y={cy - 195} s={22} mono a="middle" cor="#9fc4e6">LP TURBINE</Tx></g>
    {/* IP shaft + drive arm */}
    <rect x={cx + 170} y={cy - 24} width={600 - (solto > 0 ? 0 : 0)} height={12} fill={K.laranja} opacity={ip ? 1 : 0.9} />
    <line x1={cx + 760} y1={cy - 18} x2={cx + 775} y2={cy - 60} stroke={solto > 0 ? K.vermelho : K.laranja} strokeWidth={8} opacity={1 - solto} />
    {foco === 'carga' && <g opacity={L(g, [10, 20], [0, 1])}><Seta x1={cx + 760} y1={cy + 240} x2={cx + 240} y2={cy + 240} cor={K.laranja} w={6} /><Tx x={cx + 500} y={cy + 290} s={26} mono a="middle" cor={K.laranja}>TURBINE DRIVES COMPRESSOR · COMPRESSOR = LOAD</Tx></g>}
    {/* fluxo de gás quente */}
    {Array.from({ length: 10 }, (_, i) => { const k = ((g * 0.02 + i / 10) % 1); return <circle key={i} cx={cx + 600 + k * 700} cy={cy - 60 + (i % 5) * 30} r={5} fill={K.laranja} opacity={0.5 * (1 - k)} />; })}
    <circle cx={cx + 775} cy={cy} r={0} opacity={gira} />
  </g>);
};

// tubo de óleo: furo descentralizado
const Tubo: React.FC<{ g: number; desloc: number; zoom?: number; rotulo?: boolean }> = ({ g, desloc, zoom = 1, rotulo = true }) => {
  const cx = 960, cy = 470, R = 230 * zoom, r = 170 * zoom; const dx = desloc * 52 * zoom;
  return (<g>
    <circle cx={cx} cy={cy} r={R} fill="#8b97a3" stroke="#d6dde3" strokeWidth={4} />
    <circle cx={cx + dx} cy={cy} r={r} fill="#06111c" stroke="#3b5468" strokeWidth={3} />
    <circle cx={cx + dx} cy={cy} r={r - 18 * zoom} fill="rgba(255,190,60,.18)" />
    {rotulo && desloc > 0.3 && <g opacity={L(desloc, [0.3, 0.8], [0, 1])}>
      <line x1={cx + R} y1={cy} x2={cx + dx + r} y2={cy} stroke={K.vermelho} strokeWidth={8} />
      <Seta x1={cx + R + 230} y1={cy - 150} x2={cx + R + 20} y2={cy - 10} cor={K.vermelho} w={5} />
      <Tx x={cx + R + 240} y={cy - 160} s={54} cor={K.vermelho}>~0.5 MM</Tx>
      <Tx x={cx - R - 240} y={cy - 160} s={36} cor={K.verde}>THICK</Tx>
      <Seta x1={cx - R - 170} y1={cy - 140} x2={cx - R + 30} y2={cy - 10} cor={K.verde} w={5} />
    </g>}
    <Tx x={cx} y={cy + R + 60} s={22} mono a="middle" cor={K.cinza}>OIL FEED STUB PIPE · CROSS-SECTION · ILLUSTRATION</Tx>
  </g>);
};

// fadiga: ciclos e trinca crescendo
const Fadiga: React.FC<{ g: number; t: number }> = ({ g, t }) => {
  const ciclos = Math.floor(L(t, [0, 1], [0, 2000], (x) => x));
  const pts = Array.from({ length: 120 }, (_, i) => `${260 + i * 12},${360 - 60 * Math.sin(i * 0.5 + g * 0.25)}`).join(' ');
  return (<g>
    <rect x={240} y={260} width={1440} height={200} rx={10} fill={K.painel} />
    <polyline points={pts} fill="none" stroke={K.azul} strokeWidth={4} />
    <Tx x={270} y={300} s={22} mono cor={K.azul}>HEAT UP · COOL DOWN · EVERY FLIGHT</Tx>
    <Tx x={1650} y={300} s={30} mono a="end" cor={K.branco}>{`FLIGHTS: ${ciclos.toLocaleString('en-US')}`}</Tx>
    <rect x={500} y={560} width={920} height={160} rx={12} fill="#8b97a3" />
    <path d={`M960,560 L${960 - 8},${560 + 40 * t} L${960 + 6},${560 + 80 * t} L${960 - 4},${560 + 140 * t}`} stroke={K.vermelho} strokeWidth={6} fill="none" />
    <Tx x={960} y={780} s={34} a="middle" cor={t > 0.85 ? K.vermelho : K.branco}>{t > 0.85 ? 'CRACK THROUGH THE WALL' : 'FATIGUE CRACK GROWING'}</Tx>
  </g>);
};

// termômetro: auto-ignição x temperatura da câmara
const Termometro: React.FC<{ g: number; v: number; x?: number; max?: number; marcas: [number, string, string][]; titulo: string }> = ({ g, v, x = 1450, max = 420, marcas, titulo }) => {
  const y0 = 820, y1 = 170, Y = (c: number) => y0 - (y0 - y1) * (c / max);
  return (<g>
    <rect x={x - 34} y={y1 - 20} width={68} height={y0 - y1 + 40} rx={34} fill={K.painel} stroke="rgba(255,255,255,.25)" strokeWidth={3} />
    <rect x={x - 18} y={Y(v)} width={36} height={y0 - Y(v)} rx={18} fill={v > marcas[0][0] ? K.vermelho : K.laranja} style={{ filter: `drop-shadow(0 0 14px ${K.vermelho})` }} />
    {marcas.map(([c, t, cor]) => <g key={t}><line x1={x - 60} y1={Y(c)} x2={x + 60} y2={Y(c)} stroke={cor} strokeWidth={4} strokeDasharray="10 6" /><Tx x={x - 80} y={Y(c) + 12} s={40} a="end" cor={cor}>{t}</Tx></g>)}
    <Tx x={x} y={y1 - 50} s={26} mono a="middle" cor={K.cinza}>{titulo}</Tx>
    <Tx x={x + 70} y={Y(v) + 12} s={44} cor={K.branco}>{`${Math.round(v)}°C`}</Tx>
  </g>);
};

// disco girando e estourando em 3
const Disco: React.FC<{ g: number; vel: number; burst: number; cx?: number; cy?: number; R?: number }> = ({ g, vel, burst, cx = 760, cy = 470, R = 260 }) => {
  const ang = (g * vel * 9) % 360;
  const setor = (k: number) => {
    const a0 = (k * 120 * Math.PI) / 180, a1 = ((k + 1) * 120 * Math.PI) / 180, am = (a0 + a1) / 2;
    const d = burst * 900; const ox = Math.cos(am) * d, oy = Math.sin(am) * d;
    const pts = Array.from({ length: 13 }, (_, i) => { const a = a0 + (a1 - a0) * (i / 12); return `${Math.cos(a) * R},${Math.sin(a) * R}`; }).join(' L');
    return <g key={k} transform={`translate(${cx + ox},${cy + oy}) rotate(${ang + burst * 200 * (k - 1)})`}>
      <path d={`M0,0 L${pts} Z`} fill="#9aa6b1" stroke="#e8edf1" strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => { const a = a0 + (a1 - a0) * ((i + 0.5) / 12); return <rect key={i} x={R - 4} y={-9} width={48} height={18} rx={3} fill="#c9d2da" transform={`rotate(${(a * 180) / Math.PI})`} />; })}
    </g>;
  };
  return (<g>
    {burst > 0 && <circle cx={cx} cy={cy} r={R * (1 + burst * 3)} fill="none" stroke={K.laranja} strokeWidth={10 * (1 - burst)} opacity={1 - burst} />}
    {[0, 1, 2].map(setor)}
    {burst === 0 && <circle cx={cx} cy={cy} r={60} fill="#56626d" stroke="#e8edf1" strokeWidth={3} />}
    {burst === 0 && vel > 0.2 && <circle cx={cx} cy={cy} r={R + 30} fill="none" stroke={K.laranja} strokeWidth={3} strokeDasharray="6 14" strokeDashoffset={-g * vel * 4} opacity={0.6} />}
  </g>);
};
// curva tensão ~ velocidade²
const Curva: React.FC<{ g: number; p: number; x?: number; y?: number }> = ({ g, p, x = 1180, y = 230 }) => {
  const W = 560, H = 420; const pts = Array.from({ length: 50 }, (_, i) => { const s = i / 49; return `${x + s * W},${y + H - H * s * s}`; }).join(' ');
  const s = Math.min(1, p); const px = x + s * W, py = y + H - H * s * s;
  return (<g>
    <rect x={x - 30} y={y - 60} width={W + 70} height={H + 130} rx={10} fill={K.painel} />
    <line x1={x} y1={y + H} x2={x + W} y2={y + H} stroke="#fff" strokeWidth={3} /><line x1={x} y1={y} x2={x} y2={y + H} stroke="#fff" strokeWidth={3} />
    <polyline points={pts} fill="none" stroke={K.laranja} strokeWidth={5} />
    <line x1={x} y1={y + 70} x2={x + W} y2={y + 70} stroke={K.vermelho} strokeWidth={3} strokeDasharray="10 8" /><Tx x={x + W} y={y + 58} s={22} mono a="end" cor={K.vermelho}>BURST LIMIT</Tx>
    <circle cx={px} cy={py} r={12} fill={py < y + 70 ? K.vermelho : AMAR} />
    <Tx x={x + W / 2} y={y + H + 50} s={24} mono a="middle" cor={K.cinza}>SPEED →</Tx>
    <Tx x={x - 10} y={y - 20} s={24} mono cor={K.cinza}>STRESS ∝ SPEED²</Tx>
  </g>);
};
// A380 vista de cima (simplificada) com trajetória do fragmento
const A380Topo: React.FC<{ g: number; frag?: number; danos?: number; cx?: number; cy?: number; s?: number; slats?: number }> = ({ g, frag = 0, danos = 0, cx = 960, cy = 470, s = 1, slats = 0 }) => {
  const P = (x: number, y: number) => `${cx + x * s},${cy + y * s}`;
  const fus = `M${P(0, -360)} C${P(30, -340)} ${P(42, -250)} ${P(42, -150)} L${P(42, 260)} C${P(40, 320)} ${P(20, 370)} ${P(0, 390)} C${P(-20, 370)} ${P(-40, 320)} ${P(-42, 260)} L${P(-42, -150)} C${P(-42, -250)} ${P(-30, -340)} ${P(0, -360)} Z`;
  const asaE = `M${P(-40, -60)} L${P(-460, 150)} L${P(-470, 185)} L${P(-40, 90)} Z`;
  const asaD = `M${P(40, -60)} L${P(460, 150)} L${P(470, 185)} L${P(40, 90)} Z`;
  const emp = `M${P(-40, 300)} L${P(-170, 370)} L${P(-170, 390)} L${P(-30, 360)} Z M${P(40, 300)} L${P(170, 370)} L${P(170, 390)} L${P(30, 360)} Z`;
  const mot = [[-170, 10], [-310, 80], [170, 10], [310, 80]];
  const e2 = mot[0];
  return (<g>
    <path d={asaE} fill="#2a3a48" stroke="#c9d5df" strokeWidth={3} /><path d={asaD} fill="#2a3a48" stroke="#c9d5df" strokeWidth={3} />
    <path d={emp} fill="#2a3a48" stroke="#c9d5df" strokeWidth={3} /><path d={fus} fill="#34485a" stroke="#e1e8ee" strokeWidth={3} />
    {slats > 0 && <path d={`M${P(-60, -48)} L${P(-450, 150)}`} stroke={K.vermelho} strokeWidth={10} opacity={slats} strokeDasharray="20 10" />}
    {mot.map(([x, y], i) => <g key={i}><rect x={cx + (x - 18) * s} y={cy + (y - 50) * s} width={36 * s} height={90 * s} rx={14 * s} fill={i === 0 && frag > 0 ? K.vermelho : '#8fa3b4'} stroke="#e1e8ee" strokeWidth={2} />
      <Tx x={cx + x * s} y={cy + (y - 62) * s} s={20 * Math.max(0.8, s)} mono a="middle" cor={K.cinza}>{['2', '1', '3', '4'][i]}</Tx></g>)}
    {frag > 0 && <g>
      <line x1={cx + e2[0] * s} y1={cy + e2[1] * s} x2={cx + (e2[0] - 60 * Math.min(1, frag * 2)) * s} y2={cy + (e2[1] - 120 * Math.min(1, frag * 2)) * s} stroke={AMAR} strokeWidth={6} strokeDasharray="12 8" />
      <circle cx={cx + (e2[0] - 60 * Math.min(1, frag * 2)) * s} cy={cy + (e2[1] - 120 * Math.min(1, frag * 2)) * s} r={14} fill={AMAR} style={{ filter: `drop-shadow(0 0 12px ${AMAR})` }} />
      <line x1={cx + e2[0] * s} y1={cy + e2[1] * s} x2={cx + (e2[0] + 140 * Math.min(1, Math.max(0, frag * 2 - 0.6))) * s} y2={cy + (e2[1] + 40 * Math.min(1, Math.max(0, frag * 2 - 0.6))) * s} stroke={AMAR} strokeWidth={4} strokeDasharray="8 8" opacity={0.8} />
    </g>}
    {danos > 0 && [[-230, -10, 'SPAR + TANK'], [-120, 40, 'WIRING'], [-60, 60, 'WING ROOT']].map(([x, y, t], i) => <g key={i} opacity={L(danos, [i * 0.25, i * 0.25 + 0.25], [0, 1])}><circle cx={cx + (x as number) * s} cy={cy + (y as number) * s} r={26} fill="none" stroke={K.vermelho} strokeWidth={4} /><Tx x={cx + (x as number) * s - 40} y={cy + ((y as number) - 40) * s} s={22} mono a="end" cor={K.vermelho}>{t as string}</Tx></g>)}
  </g>);
};
// caixa da asa: longarinas e revestimentos
const CaixaAsa: React.FC<{ g: number; furo: number; carga: number }> = ({ g, furo, carga }) => {
  const x = 560, y = 300, W = 800, H = 300;
  return (<g>
    <rect x={x} y={y} width={W} height={26} fill="#9aa6b1" /><rect x={x} y={y + H - 26} width={W} height={26} fill="#9aa6b1" />
    <rect x={x} y={y} width={30} height={H} fill="#c9d2da" /><rect x={x + W - 30} y={y} width={30} height={H} fill="#c9d2da" />
    <Tx x={x + 15} y={y - 20} s={22} mono a="middle" cor={K.cinza}>FRONT SPAR</Tx><Tx x={x + W - 15} y={y - 20} s={22} mono a="middle" cor={K.cinza}>REAR SPAR</Tx>
    <Tx x={x + W / 2} y={y - 20} s={22} mono a="middle" cor={K.cinza}>TOP SKIN</Tx><Tx x={x + W / 2} y={y + H + 50} s={22} mono a="middle" cor={K.cinza}>BOTTOM SKIN</Tx>
    {furo > 0 && <g opacity={furo}><circle cx={x + 15} cy={y + H / 2} r={50} fill="#06111c" stroke={K.vermelho} strokeWidth={5} /><Tx x={x - 30} y={y + H / 2 + 10} s={34} a="end" cor={K.vermelho}>HOLE</Tx></g>}
    {carga > 0 && [[x + W / 2, y + 13], [x + W - 15, y + H / 2], [x + W / 2, y + H - 13]].map(([px, py], i) => <g key={i} opacity={carga}><circle cx={px} cy={py} r={22 + 6 * Math.sin(g * 0.3 + i)} fill="none" stroke={K.verde} strokeWidth={4} /></g>)}
    {carga > 0 && <Tx x={x + W / 2} y={y + H / 2 + 14} s={36} a="middle" cor={K.verde} op={carga}>LOAD FINDS ANOTHER PATH</Tx>}
  </g>);
};
// perfil de asa com e sem slat + curva de sustentação
const Perfil: React.FC<{ g: number; semSlat: number; curva: number }> = ({ g, semSlat, curva }) => {
  const x = 220, y = 420;
  return (<g>
    <path d={`M${x + 80},${y} C${x + 160},${y - 70} ${x + 420},${y - 60} ${x + 620},${y + 10} C${x + 420},${y + 30} ${x + 200},${y + 40} ${x + 80},${y} Z`} fill="#9aa6b1" />
    <path d={`M${x},${y + 30} C${x + 10},${y - 20} ${x + 50},${y - 40} ${x + 70},${y - 20}`} stroke={semSlat > 0 ? K.vermelho : K.verde} strokeWidth={16} fill="none" strokeLinecap="round" opacity={1 - semSlat * 0.85} />
    <Tx x={x + 30} y={y - 60} s={28} mono cor={semSlat > 0 ? K.vermelho : K.verde}>{semSlat > 0 ? 'LEFT SLATS: DEAD' : 'SLAT'}</Tx>
    {curva > 0 && <g opacity={curva}>
      <rect x={1020} y={190} width={700} height={500} rx={10} fill={K.painel} />
      <line x1={1080} y1={640} x2={1680} y2={640} stroke="#fff" strokeWidth={3} /><line x1={1080} y1={240} x2={1080} y2={640} stroke="#fff" strokeWidth={3} />
      <path d="M1080,640 Q1360,330 1560,300 L1640,420" fill="none" stroke={K.verde} strokeWidth={5} /><Tx x={1560} y={280} s={22} mono cor={K.verde}>RIGHT WING</Tx>
      <path d={`M1080,640 Q1300,420 1420,${400} L1500,520`} fill="none" stroke={K.vermelho} strokeWidth={5} strokeDasharray={1000} strokeDashoffset={1000 * (1 - Math.min(1, curva * 1.4))} /><Tx x={1420} y={380} s={22} mono a="end" cor={K.vermelho}>LEFT WING</Tx>
      <Tx x={1380} y={680} s={22} mono a="middle" cor={K.cinza}>ANGLE OF ATTACK →</Tx><Tx x={1100} y={230} s={22} mono cor={K.cinza}>LIFT</Tx>
    </g>}
  </g>);
};
// barras comparativas
const Barras: React.FC<{ g: number; itens: { t: string; v: number; cor: string; un: string; ini: number }[]; max: number; x?: number; y?: number; W?: number }> = ({ g, itens, max, x = 260, y = 300, W = 1300 }) => (
  <g>{itens.map((it, i) => { const o = L(g, [it.ini, it.ini + 18], [0, 1]); const w = W * (it.v / max) * o; return (
    <g key={i}><Tx x={x} y={y + i * 190 - 18} s={34} cor={K.branco} op={L(g, [it.ini, it.ini + 6], [0, 1])}>{it.t}</Tx>
      <rect x={x} y={y + i * 190} width={W} height={70} rx={8} fill="rgba(255,255,255,.07)" />
      <rect x={x} y={y + i * 190} width={w} height={70} rx={8} fill={it.cor} style={{ filter: `drop-shadow(0 0 16px ${it.cor})` }} />
      <Tx x={x + w + 24} y={y + i * 190 + 52} s={48} cor={it.cor} op={o}>{it.un}</Tx></g>); })}</g>
);
// pista de Changi 20C
const Pista: React.FC<{ g: number; p: number; previsto?: number; real?: number }> = ({ g, p, previsto = 0, real = 0 }) => {
  const x0 = 160, x1 = 1760, y = 470, M = (m: number) => x0 + (x1 - x0) * (m / 4000);
  return (<g>
    <rect x={x0} y={y - 70} width={x1 - x0} height={140} fill="#262b30" stroke="#d6dde3" strokeWidth={3} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={x0 + 40 + i * 53} y={y - 4} width={30} height={8} fill="#e8edf1" opacity={0.7} />)}
    <Tx x={x0 + 20} y={y - 90} s={26} mono cor={K.cinza}>RUNWAY 20C · CHANGI</Tx><Tx x={x1} y={y - 90} s={26} mono a="end" cor={K.cinza}>4,000 M</Tx>
    {[0, 1000, 2000, 3000, 4000].map((m) => <g key={m}><line x1={M(m)} y1={y + 75} x2={M(m)} y2={y + 95} stroke="#fff" strokeWidth={3} /><Tx x={M(m)} y={y + 130} s={22} mono a="middle" cor={K.cinza}>{`${m} M`}</Tx></g>)}
    <g transform={`translate(${M(4000 * p * (real ? 0.9625 : 1))},${y})`}><path d="M30,0 L-40,-26 L-30,0 L-40,26 Z" fill={AMAR} /></g>
    {previsto > 0 && <g opacity={previsto}><line x1={M(3900)} y1={y - 110} x2={M(3900)} y2={y + 110} stroke={AMAR} strokeWidth={5} strokeDasharray="10 8" /><Tx x={M(3900) - 10} y={y - 130} s={30} a="end" cor={AMAR}>COMPUTED STOP · ~100 M TO SPARE</Tx></g>}
    {real > 0 && <g opacity={real}><line x1={M(3850)} y1={y - 110} x2={M(3850)} y2={y + 110} stroke={K.verde} strokeWidth={6} /><Tx x={M(3850) - 10} y={y + 190} s={34} a="end" cor={K.verde}>STOPPED · ~150 M FROM THE END</Tx></g>}
  </g>);
};
// lista de falhas (estilo TV, não é uma tela real)
const Falhas: React.FC<{ g: number; itens: [string, number][]; x?: number; y?: number }> = ({ g, itens, x = 120, y = 150 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 860 }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 24, letterSpacing: 6, color: AMAR, marginBottom: 10 }}>DAMAGE REPORT · ILLUSTRATION</div>
    {itens.map(([t, a], i) => { const o = L(g, [a, a + 8], [0, 1]); return <div key={i} style={{ display: 'flex', alignItems: 'center', opacity: o, transform: `translateX(${(1 - o) * -30}px)`, marginTop: 10, background: K.painel, borderLeft: `6px solid ${K.vermelho}`, padding: '10px 18px', borderRadius: 4 }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 28, color: K.vermelho, marginRight: 16 }}>✕</span>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: K.branco }}>{t}</span></div>; })}
  </div>
);

// ======================= cenas do #07 =======================
const k0 = (c: string, i: number, w?: string) => q(c, i, w) - ini(c); // quadro relativo ao início da cena
const ok = (k: string, alt: string) => (IM[k] && IM[k].fonte !== 'PREVIEW' ? k : alt);
const Gancho: React.FC<{ f: number }> = ({ f }) => {
  const c = 'gancho', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.45, 0.45),
      gr: (g) => <Rotulo x={96} y={140} titulo="AIRBUS A380" sub="THE LARGEST PASSENGER JET EVER BUILT" op={pop(g, 6)} /> },
    { de: q(c, 0, 'biggest'), img: 'oqa_syd', c0: cam(1.1, 0.45, 0.5), c1: cam(1.3, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.4} /><Numero x={110} y={250} v="73 M" un="LONG · 4 ENGINES" op={pop(g, 6)} tam={130} /></> },
    { de: q(c, 0, 'four minutes'), img: 'sia_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Svg><Mapa g={g} p={L(g, [0, 70], [0, 1])} falha={L(g, [70, 80], [0, 1])} /></Svg><Rotulo x={96} y={110} titulo="4 MIN AFTER TAKEOFF" sub="SINGAPORE · 4 NOVEMBER 2010" op={pop(g, 4)} acento={K.vermelho} /></> },
    { de: q(c, 0, 'blew'), img: 'oqc_motores', c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5), flash: true,
      gr: (g) => <><Escurece op={0.8} /><Cartao img={ok('dano_motor', 'oqc_motores')} x={330} y={110} w={1260} op={pop(g, 2)} g={g} legenda="QF32: engine 2 after landing" fonte={IM[ok('dano_motor', 'oqc_motores')].fonte} /></> },
    { de: q(c, 1), img: 'oqa_baixo', c0: cam(1.1, 0.65, 0.5), c1: cam(1.45, 0.72, 0.5), flash: true,
      gr: (g, P) => { const [ex, ey] = P(0.72, 0.41); return <><Svg><circle cx={ex} cy={ey} r={30 + g * 1.5} fill="none" stroke={AMAR} strokeWidth={5} opacity={L(g, [0, 40], [1, 0])} /></Svg>
        <Chamada p={[ex, ey]} para={[ex - 360, ey - 260]} titulo="ENGINE 2" sub="LEFT WING · INBOARD" op={L(g, [6, 18], [0, 1])} acento={K.vermelho} /></>; } },
    { de: q(c, 2), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.8} /><Cartao img={ok('dano_asa', 'oqa_syd')} x={360} y={110} w={1200} op={pop(g, 4)} g={g} legenda="QF32: engine 2 after landing" fonte={IM[ok('dano_asa', 'oqa_syd')].fonte} /></> },
    { de: q(c, 2, 'and when'), img: 'oqa_syd', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><A380Topo g={g} frag={L(g, [0, 30], [0, 1])} danos={L(g, [10, 60], [0, 1])} cx={1000} cy={500} s={1.05} /></Tela>
        <Rotulo x={96} y={140} titulo="DOZENS OF FAILURES" sub="AT ONCE" op={pop(g, 50)} acento={K.vermelho} /></> },
    { de: q(c, 3), img: 'oqa_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.45),
      gr: (g) => <><Fundo op={0.7} /><Numero x={110} y={300} v="469" un="PEOPLE ON BOARD" op={pop(g, k0(c, 3, 'four hundred') - k0(c, 3))} tam={180} /></> },
    { de: q(c, 4), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.55, 0.5),
      gr: (g) => { const b = k0(c, 4) ; const r = (w: string) => k0(c, 4, w) - b; return <><Fundo op={0.7} />
        <Passos x={110} y={250} f={g} op={1} itens={[{ n: '1', t: 'ONE DEAD ENGINE', ini: r('one dead'), cor: K.vermelho }, { n: '2', t: 'ONE THAT WOULDN’T DIE', ini: r('one engine that'), cor: K.laranja }, { n: '3', t: '+40 TONNES', ini: r('forty'), cor: AMAR }]} /></>; } },
    { de: q(c, 5), img: 'oqa_lax', c0: cam(1.0, 0.5, 0.5), c1: cam(1.2, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Manchete txt={<>QANTAS 32<br /><span style={{ color: K.laranja, fontSize: 80 }}>EXPLAINED BY PHYSICS</span></>} op={pop(g, 4)} y={330} tam={130} /></> },
  ]} />;
};
const Crenca: React.FC<{ f: number }> = ({ f }) => {
  const c = 'crenca', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'trent_lado', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.4, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="BUILT TO FAIL SAFELY" sub="A BROKEN BLADE STAYS INSIDE" op={pop(g, 8)} acento={K.verde} /></> },
    { de: q(c, 1), img: 'trent11', c0: cam(1.05, 0.55, 0.5), c1: cam(1.25, 0.6, 0.45),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="BLADE-OFF TEST" sub="ON PURPOSE · AT FULL POWER" op={pop(g, 6)} acento={K.verde} /></> },
    { de: q(c, 2), img: ok('disco_dart', 'trent6'), c0: cam(1.1, 0.5, 0.5), c1: cam(1.35, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Rotulo x={96} y={160} titulo="THE DISC" sub="THE WHEEL THE BLADES SIT ON · EXAMPLE: SECTIONED ENGINE" op={pop(g, 10)} acento={AMAR} /></> },
    { de: q(c, 3), img: 'trent3', c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.7} /><Carimbo txt="MUST NEVER BREAK" op={pop(g, 8)} cor={AMAR} tam={86} y={380} /></> },
    { de: q(c, 4), img: 'trent1', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Numero x={110} y={260} v="4 NOV 2010" op={pop(g, 4)} tam={110} /><Numero x={110} y={430} v="½ MM" op={pop(g, k0(c, 4, 'half') - k0(c, 4))} cor={K.vermelho} tam={150} /></> },
  ]} />;
};
const Motor: React.FC<{ f: number }> = ({ f }) => {
  const c = 'motor', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqc_motores', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="ROLLS-ROYCE TRENT 900" sub="~76,000 LB OF THRUST · 4 PER A380" op={pop(g, 8)} /></> },
    { de: q(c, 1), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><MotorCorte g={g} foco="tudo" /></Tela><Rotulo x={96} y={110} titulo="3 SHAFTS · ONE INSIDE THE OTHER" sub="ILLUSTRATION · NOT TO SCALE" op={pop(g, 6)} /></> },
    { de: q(c, 2), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><MotorCorte g={g} foco="ip" /></Tela><Rotulo x={96} y={110} titulo="INTERMEDIATE PRESSURE TURBINE" sub="TODAY'S PART" op={pop(g, 6)} acento={AMAR} /></> },
    { de: q(c, 4), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><MotorCorte g={g} foco="carga" /></Tela><Rotulo x={96} y={110} titulo="THE COMPRESSOR IS A BRAKE" op={pop(g, 6)} acento={K.laranja} /></> },
    { de: q(c, 5), img: 'trent11', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.55),
      gr: (g) => <><Fundo op={0.7} /><Manchete txt={<>NO LOAD =<br /><span style={{ color: K.vermelho }}>NOTHING HOLDING IT BACK</span></>} op={pop(g, 6)} y={340} tam={100} /></> },
  ]} />;
};
const TuboC: React.FC<{ f: number }> = ({ f }) => {
  const c = 'tubo', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'trent3', c0: cam(1.1, 0.55, 0.5), c1: cam(1.5, 0.6, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="BEARING CHAMBER" sub="DEEP INSIDE THE HOT SECTION" op={pop(g, 8)} /></> },
    { de: q(c, 1), img: 'trent3', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.94}><Tubo g={g} desloc={0} /></Tela><Rotulo x={96} y={110} titulo="OIL FEED STUB PIPE" sub="A FEW CENTIMETRES LONG" op={pop(g, 6)} /></> },
    { de: q(c, 2), img: 'trent3', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.94}><Tubo g={g} desloc={L(g, [10, 60], [0, 1])} /></Tela> },
    { de: q(c, 4), img: 'trent3', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.94}><Tubo g={g} desloc={1} zoom={1} /></Tela><Numero x={110} y={150} v="~100" un="NON-CONFORMING PIPES" op={pop(g, 10)} cor={AMAR} tam={110} /></> },
    { de: q(c, 5), img: 'trent1', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.94}><Fadiga g={g} t={L(g, [0, q(c, 8) - q(c, 5)], [0, 0.6])} /></Tela> },
    { de: q(c, 8), img: 'trent1', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.94}><Fadiga g={g} t={L(g, [0, 60], [0.6, 1])} /></Tela> },
  ]} />;
};
const FogoC: React.FC<{ f: number }> = ({ f }) => {
  const c = 'fogo', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqc_nacelle', c0: cam(1.05, 0.5, 0.6), c1: cam(1.4, 0.5, 0.7),
      gr: (g) => <><Fundo op={0.55} /><Rotulo x={96} y={160} titulo="THE CRACK OPENS" sub="OIL SPRAYS AS A FINE MIST" op={pop(g, 8)} acento={K.vermelho} /></> },
    { de: q(c, 1), img: 'oqc_nacelle', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Termometro g={g} v={L(g, [0, q(c, 3) - q(c, 1) - 10], [120, 368])} marcas={[[280, 'OIL SELF-IGNITES ~280°C', AMAR], [365, 'CHAMBER AIR >365°C', K.vermelho]]} titulo="NO SPARK NEEDED" x={1500} /></Tela> },
    { de: q(c, 3), img: 'oqc_motores', c0: cam(1.1, 0.5, 0.5), c1: cam(1.35, 0.55, 0.5),
      fx: (g, P) => { const [x, y] = P(0.55, 0.5); return <Fogo g={g} x={x} y={y} r={90} forca={L(g, [0, 20], [0.2, 0.9])} semente="oil" />; },
      gr: (g) => <><Fundo op={0.45} /><Rotulo x={96} y={160} titulo="FIRE INSIDE THE ENGINE" sub="ILLUSTRATION · ~1 MINUTE, NO WARNING" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 4), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><MotorCorte g={g} foco="ip" /></Tela><Svg><circle cx={1075} cy={420} r={60 + 10 * Math.sin(g * 0.4)} fill="rgba(255,80,40,.35)" /></Svg><Rotulo x={96} y={110} titulo="DRIVE ARM" sub="TURBINE ↔ COMPRESSOR" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 5), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><MotorCorte g={g} foco="ip" solto={L(g, [k0(c, 5, 'let go') - k0(c, 5), k0(c, 5, 'let go') - k0(c, 5) + 12], [0, 1])} /></Tela><Carimbo txt="IT LET GO" op={pop(g, k0(c, 5, 'let go') - k0(c, 5))} y={820} tam={80} /></> },
  ]} />;
};
const Disparo: React.FC<{ f: number }> = ({ f }) => {
  const c = 'disparo', a = ini(c), z = fim(c);
  const tb = q(c, 4) - a; // estouro
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Disco g={g} vel={L(g, [0, 200], [1, 3])} burst={0} /><Curva g={g} p={L(g, [30, tb], [0.4, 1])} /></Tela> },
    { de: q(c, 3), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.93}><Disco g={g} vel={3.4} burst={0} /><Curva g={g} p={L(g, [0, 60], [0.85, 1.02])} /></Tela><Numero x={110} y={130} v="~4 S" un="TO BURST" op={pop(g, 6)} cor={K.vermelho} tam={110} /></> },
    { de: q(c, 4), img: 'trent6', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), flash: true,
      gr: (g) => <><Tela g={g} op={0.95}><Disco g={g} vel={3.4} burst={L(g, [0, 30], [0, 1], (t) => t)} /></Tela><Carimbo txt="3 PIECES" op={pop(g, 8)} y={200} tam={90} /></> },
    { de: q(c, 5), img: 'trent1', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.75} /><Numero x={960} y={200} a="center" v="~160 KG" un="DISC (CAPTAIN'S ESTIMATE)" op={pop(g, 6)} tam={130} />
        <Numero x={960} y={420} a="center" v="TENS OF MJ" un="KINETIC ENERGY" op={pop(g, k0(c, 5, 'tens') - k0(c, 5))} cor={K.laranja} tam={120} /></> },
    { de: q(c, 6), img: 'oqc_motores', c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.5, 0.5), flash: true,
      gr: (g) => <><Escurece op={0.8} /><Cartao img={ok('dano_motor', 'oqc_motores')} x={330} y={110} w={1260} op={pop(g, 4)} g={g} legenda="Engine 2 after landing: uncontained failure" fonte={IM[ok('dano_motor', 'oqc_motores')].fonte} /></> },
  ]} />;
};
const Contencao: React.FC<{ f: number }> = ({ f }) => {
  const c = 'contencao', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'trent_p123', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="BLADE vs DISC" sub="IT'S ALL ABOUT MASS" op={pop(g, 6)} /></> },
    { de: q(c, 1), img: 'trent_p123', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Barras g={g} max={60} itens={[{ t: 'FAN BLADE', v: 5, cor: K.verde, un: 'A FEW KG · CAUGHT', ini: 6 }, { t: 'DISC FRAGMENT', v: 55, cor: K.vermelho, un: '10–20× HEAVIER', ini: q(c, 2) - q(c, 1) }]} /></Tela> },
    { de: q(c, 3), img: 'trent1', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Passos x={110} y={260} f={g} op={1} itens={[{ n: '1', t: 'INSPECTED', ini: 6, cor: K.verde }, { n: '2', t: 'TRACKED', ini: 18, cor: K.verde }, { n: '3', t: 'REPLACED EARLY', ini: 30, cor: K.verde }]} /></> },
    { de: q(c, 4), img: 'trent3', c0: cam(1.1, 0.6, 0.5), c1: cam(1.5, 0.62, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Manchete txt={<>NOBODY WAS WATCHING<br /><span style={{ color: K.vermelho }}>A TINY OIL PIPE</span></>} op={pop(g, 6)} y={360} tam={96} /></> },
  ]} />;
};
const Quatro: React.FC<{ f: number }> = ({ f }) => {
  const c = 'quatro', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.1, 0.5, 0.5), c1: cam(1.3, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.5} /><Rotulo x={96} y={160} titulo="BUILT TO CLIMB ON 3" sub="ONE ENGINE OUT = TRAINED EMERGENCY" op={pop(g, 8)} acento={K.verde} /></> },
    { de: q(c, 2), img: 'sia_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="A ROUTINE RETURN" sub="IF THE ENGINE HAD SIMPLY STOPPED" op={pop(g, 6)} acento={K.verde} /></> },
    { de: q(c, 3), img: 'oqa_baixo', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.9}><A380Topo g={g} frag={L(g, [10, 60], [0, 1])} cx={1000} cy={500} s={1.05} /></Tela><Rotulo x={96} y={110} titulo="WHERE THE PIECES WENT" op={pop(g, 6)} acento={AMAR} /></> },
  ]} />;
};
const Asa: React.FC<{ f: number }> = ({ f }) => {
  const c = 'asa', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_baixo', c0: cam(1.2, 0.72, 0.45), c1: cam(1.6, 0.75, 0.45),
      gr: (g) => <><Fundo op={0.5} /><Rotulo x={96} y={160} titulo="LEFT WING" sub="FULL OF FUEL" op={pop(g, 6)} acento={K.laranja} /></> },
    { de: q(c, 1), img: 'oqa_baixo', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><CaixaAsa g={g} furo={L(g, [8, 20], [0, 1])} carga={0} /></Tela><Rotulo x={96} y={110} titulo="THROUGH THE FRONT SPAR" sub="THE MAIN BEAM OF THE WING" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 2), img: 'oqa_syd', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><CaixaAsa g={g} furo={1} carga={0} /><line x1={575} y1={L(g, [0, 25], [700, 300])} x2={575} y2={700} stroke={AMAR} strokeWidth={6} strokeDasharray="12 8" opacity={L(g, [0, 8], [0, 1])} /></Tela><Rotulo x={96} y={110} titulo="IN THE FRONT · OUT THE TOP" sub="THROUGH A FUEL TANK · ILLUSTRATION" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 3), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.45, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Carimbo txt="NO EXPLOSION" op={pop(g, 8)} cor={K.verde} tam={92} y={380} /></> },
    { de: q(c, 4), img: 'oqd_noite', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.93}>
        <rect x={360} y={260} width={520} height={420} rx={16} fill="none" stroke="#d6dde3" strokeWidth={4} />
        <rect x={364} y={360} width={512} height={316} rx={12} fill="rgba(255,190,60,.55)" />
        <rect x={364} y={264} width={512} height={96} fill="rgba(124,200,255,.12)" />
        <Tx x={620} y={320} s={28} mono a="middle" cor={K.azul}>VERY LITTLE VAPOUR</Tx><Tx x={620} y={540} s={36} a="middle" cor="#3a2a00">LIQUID FUEL</Tx>
        <Tx x={1000} y={380} s={44} cor={K.branco} op={pop(g, 10)}>FUEL BURNS ONLY</Tx><Tx x={1000} y={440} s={44} cor={K.laranja} op={pop(g, 18)}>WHEN MIXED WITH AIR</Tx>
      </Tela></> },
    { de: q(c, 5), img: 'oqa_syd', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.92}><A380Topo g={g} frag={1} danos={L(g, [6, 60], [0, 1])} cx={1000} cy={500} s={1.05} /></Tela><Rotulo x={96} y={110} titulo="WHERE THE WIRES RUN" op={pop(g, 6)} acento={K.vermelho} /></> },
  ]} />;
};
const Estrutura: React.FC<{ f: number }> = ({ f }) => {
  const c = 'estrutura', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_lax', c0: cam(1.1, 0.5, 0.5), c1: cam(1.35, 0.45, 0.55),
      gr: (g) => <><Fundo op={0.6} /><Manchete txt={<>SHOULDN'T THE WING<br /><span style={{ color: K.vermelho }}>HAVE FOLDED?</span></>} op={pop(g, 6)} y={340} tam={100} /></> },
    { de: q(c, 1), img: 'oqa_lax', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.92}><Barras g={g} max={1.6} itens={[{ t: 'WORST LOAD IT WILL EVER SEE', v: 1, cor: K.azul, un: '1.0×', ini: 6 }, { t: 'WHAT IT MUST CARRY WITHOUT BREAKING', v: 1.5, cor: K.verde, un: '1.5×', ini: 30 }]} /></Tela> },
    { de: q(c, 3), img: 'oqa_lax', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.92}><CaixaAsa g={g} furo={1} carga={L(g, [q(c, 4) - q(c, 3), q(c, 4) - q(c, 3) + 15], [0, 1])} /></Tela> },
    { de: q(c, 5), img: 'oqa_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="STRENGTH TO SPARE" sub="THE DANGER WAS EVERYTHING ELSE" op={pop(g, 6)} acento={K.verde} /></> },
  ]} />;
};
const Sistemas: React.FC<{ f: number }> = ({ f }) => {
  const c = 'sistemas', a = ini(c), z = fim(c);
  const r = (i: number) => q(c, i) - q(c, 2);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'qantas_a380', c0: cam(1.1, 0.5, 0.5), c1: cam(1.4, 0.4, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Rotulo x={96} y={160} titulo="WIRING BUNDLES" sub="BEHIND THE LEADING EDGE" op={pop(g, 6)} /></> },
    { de: q(c, 2), img: 'oqb_sin', c0: cam(1.05, 0.6, 0.5), c1: cam(1.25, 0.65, 0.5),
      gr: (g) => <><Fundo op={0.75} /><Falhas g={g} itens={[['HYDRAULICS · 1 OF 2 PARTLY LOST', 6], ['POWER FROM ENGINES 1 & 2', 26], ['LEFT SLATS', r(3)], ['AILERONS · SPOILERS (PART)', r(3) + 20], ['LEFT WING BRAKES', r(4)], ['ANTI-SKID REDUCED', r(4) + 18], ['NORMAL GEAR EXTENSION', r(4) + 36], ['FUEL LEAKS · TRAPPED FUEL', r(5)], ['FUEL JETTISON', r(5) + 30]]} /></> },
    { de: q(c, 6), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="ENGINES 1 & 4: DEGRADED MODE" sub="RUNNING · NOT FULLY CONTROLLED" op={pop(g, 6)} acento={AMAR} /></> },
  ]} />;
};
const Cabine: React.FC<{ f: number }> = ({ f }) => {
  const c = 'cabine', a = ini(c), z = fim(c);
  const pil = ['CAPTAIN', 'FIRST OFFICER', 'SECOND OFFICER', 'CHECK CAPTAIN', 'SUPERVISING CHECK CAPTAIN'];
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.88} /><div style={{ position: 'absolute', top: 230, width: 1920, display: 'flex', justifyContent: 'center', gap: 26 }}>{pil.map((p, i) => <div key={p} style={{ opacity: pop(g, 8 + i * 8), width: 300, height: 300, background: K.painel, borderRadius: 12, border: `3px solid ${i < 3 ? K.laranja : AMAR}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 90, color: K.branco }}>{i + 1}</div><div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: K.cinza, textAlign: 'center', padding: 10 }}>{p}</div></div>)}</div>
        <Rotulo x={960 - 330} y={620} titulo="FIVE PILOTS · A CHECK FLIGHT" op={pop(g, 50)} /></> },
    { de: q(c, 1), img: ok('cockpit', 'oqb_sin'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.7} /><Painel x={110} y={260} w={820} op={pop(g, 6)} acento={K.vermelho}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: K.branco }}>CHECKLIST: MOVE FUEL</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: K.vermelho, opacity: L(g, [q(c, 2) - q(c, 1), q(c, 2) - q(c, 1) + 10], [0, 1]) }}>THAT TANK IS LEAKING</div></Painel></> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Manchete txt={<><span style={{ color: K.cinza }}>NOT WHAT FAILED</span><br /><span style={{ color: K.verde }}>WHAT STILL WORKS</span></>} op={pop(g, 6)} y={340} tam={100} /></> },
    { de: q(c, 4), img: 'sia_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Svg><Mapa g={g} p={1} falha={1} espera={L(g, [6, 20], [0, 1])} /></Svg> },
  ]} />;
};
const Esperar: React.FC<{ f: number }> = ({ f }) => {
  const c = 'esperar', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqb_sin', c0: cam(1.05, 0.4, 0.5), c1: cam(1.3, 0.35, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Manchete txt={<>WHY NOT LAND<br /><span style={{ color: AMAR }}>RIGHT AWAY?</span></>} op={pop(g, 6)} y={340} tam={110} /></> },
    { de: q(c, 2), img: 'sia_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.88} /><Painel x={260} y={300} w={640} op={pop(g, 6)} acento={K.verde}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: K.verde }}>FUEL: PLENTY</div><div style={{ fontFamily: MONO, fontSize: 24, color: K.cinza, letterSpacing: 3 }}>TIME THEY COULD AFFORD</div></Painel>
        <Painel x={1000} y={300} w={660} op={pop(g, q(c, 3) - q(c, 2))} acento={K.vermelho}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: K.vermelho }}>A HIDDEN FAILURE</div><div style={{ fontFamily: MONO, fontSize: 24, color: K.cinza, letterSpacing: 3 }}>WHAT THEY COULDN'T AFFORD</div></Painel></> },
    { de: q(c, 4), img: 'oqa_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="FUEL → INFORMATION" sub="THE RIGHT TRADE" op={pop(g, 6)} acento={K.verde} /></> },
  ]} />;
};
const Controle: React.FC<{ f: number }> = ({ f }) => {
  const c = 'controle', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_lax', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Manchete txt={<>CAN IT STILL FLY<br /><span style={{ color: AMAR }}>SLOW ENOUGH TO LAND?</span></>} op={pop(g, 6)} y={340} tam={96} /></> },
    { de: q(c, 1), img: 'oqa_lax', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Perfil g={g} semSlat={L(g, [q(c, 2) - q(c, 1), q(c, 2) - q(c, 1) + 10], [0, 1])} curva={L(g, [q(c, 2) - q(c, 1) + 20, q(c, 2) - q(c, 1) + 60], [0, 1])} /></Tela> },
    { de: q(c, 3), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="CONTROLLABILITY CHECK" sub="UP HIGH · ROOM TO RECOVER" op={pop(g, 6)} /></> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Carimbo txt="IT FLEW" op={pop(g, k0(c, 4, 'flew') - k0(c, 4))} cor={K.verde} tam={110} y={380} /></> },
    { de: q(c, 5), img: 'oqa_lax', c0: cam(1.1, 0.5, 0.5), c1: cam(1.3, 0.6, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="ONLY IF THEY CAME IN FAST" op={pop(g, 6)} acento={AMAR} /></> },
  ]} />;
};
const Peso: React.FC<{ f: number }> = ({ f }) => {
  const c = 'peso', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Manchete txt={<span style={{ color: AMAR }}>WEIGHT</span>} op={pop(g, 6)} y={380} tam={150} /></> },
    { de: q(c, 1), img: 'oqb_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="8 HOURS TO SYDNEY" sub="TANKS NEARLY FULL" op={pop(g, 6)} /></> },
    { de: q(c, 2), img: 'oqb_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Barras g={g} max={450} itens={[{ t: 'MAXIMUM LANDING WEIGHT', v: 391, cor: K.azul, un: '~391 T', ini: 6 }, { t: 'QF32 AT TOUCHDOWN (APPROX.)', v: 431, cor: K.vermelho, un: '~+40 T', ini: q(c, 4) - q(c, 2) }]} /></Tela> },
    { de: q(c, 5), img: 'oqb_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Tx x={960} y={330} s={110} a="middle" op={pop(g, 6)}>E = ½ · m · v²</Tx><Tx x={960} y={430} s={28} mono a="middle" cor={K.cinza} op={pop(g, 16)}>EVERY JOULE BECOMES HEAT IN THE BRAKES</Tx></Tela> },
    { de: q(c, 6), img: 'oqb_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Barras g={g} max={1.7} itens={[{ t: 'NORMAL A380 LANDING · 391 T · ~131 KT', v: 0.89, cor: K.azul, un: '~0.9 GJ', ini: 6 }, { t: 'QF32 · ~431 T · ~166 KT', v: 1.57, cor: K.vermelho, un: '~1.6 GJ', ini: q(c, 7) - q(c, 6) + 10 }]} /></Tela> },
    { de: q(c, 8), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Passos x={110} y={240} f={g} op={1} itens={[{ n: '2×', t: 'THE ENERGY', ini: 4, cor: K.vermelho }, { n: '½', t: 'THE BRAKES ON ONE SIDE', ini: 20, cor: K.vermelho }, { n: '✕', t: 'NO LEFT SLATS', ini: 36, cor: AMAR }, { n: '1', t: 'THRUST REVERSER', ini: 52, cor: AMAR }]} /></> },
  ]} />;
};
const Conta: React.FC<{ f: number }> = ({ f }) => {
  const c = 'conta', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'qantas_a380', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Rotulo x={96} y={160} titulo="LANDING PERFORMANCE COMPUTER" sub="EVERY FAILURE TYPED IN" op={pop(g, 6)} /></> },
    { de: q(c, 1), img: 'qantas_a380', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.85} /><Carimbo txt="NO ANSWER" op={pop(g, 6)} tam={110} y={380} /></> },
    { de: q(c, 2), img: 'oqd_noite', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="SIMPLIFY · RUN IT AGAIN" sub="KEEP THE FAILURES THAT MATTER MOST" op={pop(g, 6)} acento={AMAR} /></> },
    { de: q(c, 3), img: 'sia_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Pista g={g} p={0} previsto={L(g, [q(c, 4) - q(c, 3), q(c, 4) - q(c, 3) + 12], [0, 1])} /></Tela> },
    { de: q(c, 5), img: 'oqa_syd', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Barras g={g} max={110} y={380} itens={[{ t: 'MARGIN', v: 100, cor: AMAR, un: '~100 M', ini: 4 }]} /><Barras g={g} max={110} y={570} itens={[{ t: 'ONE A380', v: 73, cor: K.azul, un: '73 M', ini: 20 }]} /></Tela> },
  ]} />;
};
const Pouso: React.FC<{ f: number }> = ({ f }) => {
  const c = 'pouso', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_lax', c0: cam(1.05, 0.5, 0.5), c1: cam(1.4, 0.6, 0.55),
      gr: (g) => <><Fundo op={0.45} /><Mostrador x={1600} y={300} v={L(g, [0, 40], [0, 166])} max={200} un="KNOTS" titulo="APPROACH" op={pop(g, 4)} red={150} />
        <Rotulo x={96} y={160} titulo="~35 KT FASTER THAN NORMAL" op={pop(g, k0(c, 0, 'thirty five') - k0(c, 0))} acento={K.vermelho} /></> },
    { de: q(c, 2), img: 'sia_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}><Pista g={g} p={L(g, [0, q(c, 3) - q(c, 2) + 70], [0.05, 1], Easing.out(Easing.cubic))} real={L(g, [q(c, 3) - q(c, 2) + 60, q(c, 3) - q(c, 2) + 75], [0, 1])} /></Tela> },
    { de: q(c, 4), img: 'oqa_sin', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.92}><Termometro g={g} v={L(g, [0, 40], [100, 900])} max={1000} marcas={[[900, 'BRAKES: 900°C', K.vermelho]]} titulo="AND STILL CLIMBING" x={1400} /></Tela> },
    { de: q(c, 5), img: 'oqa_sin', c0: cam(1.05, 0.5, 0.7), c1: cam(1.3, 0.5, 0.75),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="TYRES WENT FLAT" sub="HEAT PLUGS MELT BEFORE A TYRE CAN BURST" op={pop(g, 6)} acento={AMAR} /></> },
  ]} />;
};
const Motor1: React.FC<{ f: number }> = ({ f }) => {
  const c = 'motor1', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqc_motores', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.45, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Carimbo txt="ENGINE 1 KEPT RUNNING" op={pop(g, k0(c, 0, 'engine one') - k0(c, 0))} tam={74} y={330} cor={AMAR} /></> },
    { de: q(c, 1), img: 'oqc_motores', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.85} /><div style={{ position: 'absolute', left: 260, top: 300 }}><Linha ok={false} t="FUEL LEVER → OFF" o={pop(g, 6)} /><Linha ok={false} t="FIRE SWITCH" o={pop(g, k0(c, 1, 'fire') - k0(c, 1))} /></div></> },
    { de: q(c, 2), img: 'qantas_a380', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Tela g={g} op={0.93}>
        <rect x={260} y={420} width={300} height={120} rx={12} fill={K.painel} stroke={K.branco} strokeWidth={3} /><Tx x={410} y={492} s={30} a="middle">FLIGHT DECK</Tx>
        <rect x={1360} y={420} width={300} height={120} rx={12} fill={K.painel} stroke={K.branco} strokeWidth={3} /><Tx x={1510} y={480} s={28} a="middle">ENGINE 1</Tx><Tx x={1510} y={515} s={20} mono a="middle" cor={K.cinza}>FUEL VALVE</Tx>
        <line x1={560} y1={480} x2={L(g, [0, 30], [560, 1360])} y2={480} stroke={K.laranja} strokeWidth={8} strokeDasharray="1 0" />
        <g opacity={L(g, [30, 40], [0, 1])}><line x1={930} y1={440} x2={990} y2={520} stroke={K.vermelho} strokeWidth={10} /><line x1={990} y1={440} x2={930} y2={520} stroke={K.vermelho} strokeWidth={10} /><Tx x={960} y={590} s={32} a="middle" cor={K.vermelho}>WIRES CUT BY DEBRIS</Tx></g>
      </Tela> },
    { de: q(c, 3), img: 'oqa_sin', c0: cam(1.05, 0.5, 0.6), c1: cam(1.3, 0.4, 0.65),
      fx: (g, P) => { const [x, y] = P(0.3, 0.62); return <Brilho x={x} y={y} r={160} cor="#ff6a2a" op={0.5 + 0.2 * Math.sin(g * 0.2)} />; },
      gr: (g) => <><Fundo op={0.5} /><Passos x={110} y={200} f={g} op={1} itens={[{ n: '1', t: 'A RUNNING ENGINE', ini: 6, cor: K.laranja }, { n: '2', t: 'FUEL ON THE GROUND', ini: 22, cor: K.laranja }, { n: '3', t: 'BRAKES AT 900°C', ini: 38, cor: K.vermelho }]} /></> },
    { de: q(c, 4), img: ok('espuma', 'oqb_sin'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="NO SLIDES" sub="FOAM ON THE FUEL · EVERYONE STAYS SEATED" op={pop(g, 6)} acento={AMAR} /></> },
    { de: q(c, 5), img: 'oqa_syd', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="ONE DOOR · ONE SET OF STAIRS" sub="ABOUT AN HOUR" op={pop(g, 6)} /></> },
    { de: q(c, 6), img: 'oqc_motores', c0: cam(1.1, 0.5, 0.5), c1: cam(1.35, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Numero x={110} y={300} v="~3 HOURS" un="FOAM INTO THE INTAKE" op={pop(g, 8)} tam={150} cor={AMAR} /></> },
  ]} />;
};
const Depois: React.FC<{ f: number }> = ({ f }) => {
  const c = 'depois', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_sin', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Numero x={110} y={260} v="0" un="INJURED ON BOARD" op={pop(g, 6)} tam={200} cor={K.verde} /><Numero x={110} y={500} v="469" un="WALKED OFF" op={pop(g, 22)} tam={120} /></> },
    { de: q(c, 1), img: ok('batam', 'sia_sin'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={160} titulo="BATAM ISLAND" sub="DEBRIS FELL HERE" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 2), img: 'trent3', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Tela g={g} op={0.94}><Tubo g={g} desloc={L(g, [10, 40], [1, 0.4])} rotulo={false} /></Tela><Numero x={110} y={160} v="0.5 → 0.7 MM" un="NEW MINIMUM WALL" op={pop(g, 8)} cor={K.verde} tam={110} /></> },
    { de: q(c, 3), img: 'trent_p123', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.65} /><Rotulo x={96} y={160} titulo="IP TURBINE OVERSPEED PROTECTION" sub="SHUTS THE ENGINE DOWN BEFORE BURST SPEED" op={pop(g, 6)} acento={K.verde} /></> },
    { de: q(c, 4), img: 'oqa_baixo', c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.45),
      gr: (g) => <><Fundo op={0.4} /><Rotulo x={96} y={160} titulo="VH-OQA" sub="REPAIRED · BACK IN THE AIR" op={pop(g, 6)} acento={K.verde} /></> },
  ]} />;
};
const Final: React.FC<{ f: number }> = ({ f }) => {
  const c = 'final', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z + 20} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Passos x={110} y={220} f={g} op={1} itens={[{ n: '1', t: 'LIQUID FUEL NEEDS AIR', ini: k0(c, 1) , cor: K.verde }, { n: '2', t: 'THE WING HAD STRENGTH TO SPARE', ini: k0(c, 1, 'wing held'), cor: K.verde }, { n: '3', t: 'THE CREW USED WHAT STILL WORKED', ini: k0(c, 2), cor: K.verde }]} /></> },
    { de: q(c, 3), img: 'trent3', c0: cam(1.1, 0.6, 0.5), c1: cam(1.4, 0.6, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Manchete txt={<><span style={{ color: K.vermelho }}>½ MM</span> vs A WHOLE AIRPLANE</>} op={pop(g, 6)} y={380} tam={96} /></> },
    { de: q(c, 4), img: 'sr71', c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5),
      gr: (g) => <><AbsoluteFill style={{ background: 'rgba(5,7,10,.6)', opacity: L(g, [0, 15], [0, 1]) }} />
        <div style={{ position: 'absolute', top: 300, width: 1920, textAlign: 'center', opacity: pop(g, 40) }}>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: K.laranja }}>NEXT ON CROSSWIND</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: K.branco, letterSpacing: -3, lineHeight: 1.05, marginTop: 18 }}>THE MACH 3 JET<br /><span style={{ color: K.laranja }}>STARTED BY TWO V8s</span></div>
        </div></> },
  ]} />;
};

const CENAS: Record<string, React.FC<{ f: number }>> = { gancho: Gancho, crenca: Crenca, motor: Motor, tubo: TuboC, fogo: FogoC, disparo: Disparo, contencao: Contencao, quatro: Quatro, asa: Asa, estrutura: Estrutura, sistemas: Sistemas, cabine: Cabine, esperar: Esperar, controle: Controle, peso: Peso, conta: Conta, pouso: Pouso, motor1: Motor1, depois: Depois, final: Final };

// ---------- legenda ----------
const DEST = ['A380', 'engine', 'disc', 'turbine', 'pipe', 'oil', 'fire', 'crack', 'fatigue', 'wing', 'spar', 'fuel', 'tank', 'wires', 'slats', 'brakes', 'weight', 'tonnes', 'energy', 'joules', 'physics', 'runway', 'metres', 'millimetre', 'Qantas', 'Rolls', 'Royce', 'Trent', 'Changi', 'Singapore', 'Batam', 'subscribe', 'burst', 'load', 'compressor', 'speed', 'squared', 'Mach'];
const ESCRITA: [RegExp, string][] = [[/A three eighty/g, 'A380'], [/Q F thirty two/g, 'QF32'], [/Qantas flight thirty two/g, 'Qantas Flight 32'], [/Rolls Royce/g, 'Rolls-Royce'], [/Trent nine hundred/g, 'Trent 900'], [/seventy six thousand pounds/g, '76,000 pounds'], [/two hundred and eighty degrees Celsius/g, '280 °C'], [/three hundred and sixty five/g, '365 °C'], [/November fourth, twenty ten/g, 'November 4, 2010'], [/four hundred and sixty nine/g, '469'], [/a hundred and sixty kilograms/g, '160 kg'], [/three hundred and ninety one tonnes/g, '391 tonnes'], [/forty tonnes/g, '40 tonnes'], [/nine hundred million joules/g, '900 million joules'], [/one point six billion joules/g, '1.6 billion joules'], [/thirty five knots/g, '35 knots'], [/a hundred and sixty six knots/g, '166 knots'], [/a hundred and fifty metres/g, '150 metres'], [/a hundred metres/g, '100 metres'], [/A hundred metres/g, '100 metres'], [/seventy three metres/g, '73 metres'], [/runway twenty center/g, 'runway 20C'], [/nine hundred degrees Celsius/g, '900 °C'], [/nine hundred degrees/g, '900 °C'], [/half a millimetre/g, 'half a millimetre'], [/seven tenths/g, '0.7 mm'], [/VH O Q A/g, 'VH-OQA'], [/ten percent/g, '10%'], [/twenty percent/g, '20%'], [/eight hour/g, '8-hour'], [/twenty five cars/g, '25 cars'], [/one and a half times/g, '1.5 times'], [/anti skid/g, 'anti-skid']];
const Legenda: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30; const falas = BL.flatMap((b) => b.falas);
  const mm = falas.find((x) => t >= x.t - 0.05 && t < x.t + x.d + 0.25);
  if (!mm) return null;
  const ps = ESCRITA.reduce((s, [r, v]) => s.replace(r, v), mm.txt).split(' ');
  const pd: number[][] = []; for (let i = 0; i < ps.length; i += 7) pd.push([i, Math.min(ps.length, i + 7)]);
  if (pd.length > 1 && pd[pd.length - 1][1] - pd[pd.length - 1][0] < 3) { const u = pd.pop()!; pd[pd.length - 1][1] = u[1]; }
  const tot = ps.reduce((s, p) => s + p.length + 1, 0); let acc = 0;
  const iniP = ps.map((p) => { const v = acc; acc += p.length + 1; return mm.t + (mm.d * v) / tot; });
  const at = [...pd].reverse().find((pc) => t >= iniP[pc[0]] - 0.05) ?? pd[0];
  return (
    <div style={{ position: 'absolute', bottom: 64, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -0.5, padding: '0 180px', boxSizing: 'border-box', textShadow: '0 3px 18px rgba(0,0,0,.95), 0 0 3px #000' }}>
      {ps.slice(at[0], at[1]).map((p, j) => { const i = at[0] + j; const s = Math.min(1, spring({ frame: f - iniP[i] * 30, fps: 30, config: { damping: 14, stiffness: 220 } }));
        const d = DEST.some((x) => p.replace(/[.,!?…:]/g, '').toLowerCase() === x.toLowerCase());
        return <span key={i} style={{ display: 'inline-block', marginRight: 13, color: d ? K.laranja : K.branco, opacity: 0.25 + 0.75 * s, transform: `translateY(${(1 - s) * 10}px)` }}>{p}</span>; })}
    </div>
  );
};

export const CW07_FRAMES = Math.ceil((tempos as any).total * 30);
export const Crosswind07Doc: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.max(0, BL.findIndex((b) => f < Math.round(b.fim * 30)));
  const b = BL[k]; const Comp = CENAS[b.cena];
  const a = Math.round(b.ini * 30), z = Math.round(b.fim * 30);
  const veu = Math.max(k ? L(f, [a, a + 8], [1, 0]) : 0, L(f, [z - 8, z], [0, 1]));
  return (
    <AbsoluteFill style={{ background: '#05070a', overflow: 'hidden' }}>
      {Comp ? <Comp f={f} /> : null}
      <AbsoluteFill style={{ background: '#05070a', opacity: veu * 0.85 }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,.5) 100%)' }} />
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: 'overlay' }}><Img src={staticFile(`fx/grain${f % 4}.png`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></AbsoluteFill>
      <Legenda f={f} />
      <AbsoluteFill style={{ background: '#000', opacity: L(f, [0, 10], [1, 0]) }} />
    </AbsoluteFill>
  );
};
