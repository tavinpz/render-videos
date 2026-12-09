import React from 'react';
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/800.css';
import tempos from '../../public/mh370/tempos.json';
import IMJ from '../../public/mh370/img/im.json';

// ======================= Crosswind #08 · MH370 · padrão documentário de TV (molde do #05/#06) =======================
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
          <Img src={staticFile(`mh370/img/${p.img}.jpg`)} style={{ width: '100%', height: '100%', filter: 'contrast(1.08) saturate(1.06)' }} />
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
    <Img src={staticFile(`mh370/img/${img}.jpg`)} style={{ width: '100%', display: 'block', transform: `scale(${1 + g * 0.0006})` }} />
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


// ======================= gráficos do #08 (MH370) =======================
const AM = '#ffd23f';
// mapa equiretangular simplificado do Oceano Índico (ilustrativo)
const LX = (lon: number) => 100 + (lon - 40) * (1720 / 90);
const LY = (lat: number) => 100 - (lat - 25) * (880 / 70);
const pts = (a: [number, number][]) => a.map(([la, lo]) => `${LX(lo)},${LY(la)}`).join(' ');
const TERRAS: [number, number][][] = [
  [[-10.5, 142.5], [-12, 136.5], [-14.5, 129.5], [-20, 119], [-22, 114], [-26, 113.5], [-31.5, 115.5], [-35, 117], [-34, 123.5], [-31.5, 131], [-33, 135.5], [-36, 140], [-38.5, 145], [-30, 153], [-20, 149], [-12, 143]],
  [[6.5, 100.3], [5.5, 100.4], [2.5, 101.5], [1.3, 103.8], [2.5, 104.2], [6, 102.5], [7, 100.6]],
  [[5.5, 95.3], [2, 98.5], [-2, 100.5], [-5.8, 105.8], [-3.5, 105.9], [1, 104], [3.5, 99.5], [5.6, 96]],
  [[-6, 105.5], [-6.8, 106], [-8.5, 114.5], [-8.7, 116], [-7.5, 112.5], [-6.5, 108]],
  [[22, 69], [21, 72.8], [15, 73.8], [8.1, 77.5], [10, 79.8], [16, 82], [21.5, 87], [22.5, 89]],
  [[8, 79.7], [6, 80.2], [6.8, 81.8], [9.8, 80.2]],
  [[-12, 49.3], [-16, 50.4], [-25, 47.1], [-25.3, 44.5], [-21, 43.5], [-15.5, 44.5]],
  [[12, 44], [11, 51], [2, 46], [-4.5, 39.8], [-10.5, 40.5], [-25, 35.5], [-34, 26], [-34, 18], [-20, 13], [-5, 12], [5, 10], [12, 15]],
  [[25, 56], [22, 59.5], [17, 55], [13, 45], [25, 37], [25, 50]],
  [[16, 97.5], [13, 98.5], [10, 98.6], [7.8, 98.3], [8.5, 100], [13.5, 100.2], [17, 102], [21, 106], [16, 108.5], [10.5, 107], [8.6, 104.8], [12, 109], [16, 108.3], [21.5, 108], [23, 113]],
];
const SAT: [number, number] = [0, 64.5];
const Oceano: React.FC<{ g: number; op?: number; children?: React.ReactNode }> = ({ g, op = 1, children }) => (
  <g opacity={op}>
    <rect x={0} y={0} width={1920} height={1080} fill="#061320" />
    {Array.from({ length: 10 }, (_, i) => <line key={'lo' + i} x1={LX(40 + i * 10)} y1={0} x2={LX(40 + i * 10)} y2={1080} stroke="rgba(120,160,200,.08)" />)}
    {Array.from({ length: 8 }, (_, i) => <line key={'la' + i} x1={0} y1={LY(20 - i * 10)} x2={1920} y2={LY(20 - i * 10)} stroke="rgba(120,160,200,.08)" />)}
    {TERRAS.map((p, i) => <polygon key={i} points={pts(p)} fill="#1a2a37" stroke="#3d566b" strokeWidth={2} />)}
    {children}
    <Tx x={1860} y={870} s={16} mono a="end" cor={K.cinza}>SIMPLIFIED MAP · ILLUSTRATION</Tx>
  </g>
);
// anel de distância em volta do ponto sob o satélite (raio em graus ~ aproximação)
const Anel: React.FC<{ r: number; op: number; cor?: string; w?: number; prog?: number; label?: string }> = ({ r, op, cor = K.laranja, w = 3, prog = 1, label }) => {
  const cx = LX(SAT[1]), cy = LY(SAT[0]); const rx = r * (1720 / 90), ry = r * (880 / 70);
  const C = 2 * Math.PI * Math.max(rx, ry);
  return <g opacity={op}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={cor} strokeWidth={w} strokeDasharray={`${C * prog} ${C}`} />
    {label && <Tx x={cx + rx * 0.62} y={cy + ry * 0.8} s={20} mono cor={cor}>{label}</Tx>}</g>;
};
const Satelite: React.FC<{ g: number; x?: number; y?: number; s?: number }> = ({ g, x = LX(SAT[1]), y = 130, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-12} width={50} height={24} fill="#2e5d8a" stroke="#9cc6ef" /><rect x={20} y={-12} width={50} height={24} fill="#2e5d8a" stroke="#9cc6ef" />
    <rect x={-18} y={-18} width={36} height={36} rx={4} fill="#d6dde3" /><circle cx={0} cy={26} r={10} fill="#d6dde3" />
    <circle cx={0} cy={0} r={60 + (g % 40) * 2} fill="none" stroke={K.azul} strokeWidth={2} opacity={1 - (g % 40) / 40} />
  </g>
);
// rota estilizada (KL -> IGARI -> volta -> Andaman -> sul)
const ROTA: [number, number][] = [[2.75, 101.7], [6.9, 103.6], [6.5, 102], [5.3, 100.2], [6.6, 96.5], [5.5, 93.5], [-5, 93.5], [-20, 93], [-35, 92]];
const Rota: React.FC<{ p: number; ate?: number; cor?: string }> = ({ p, ate = ROTA.length, cor = K.laranja }) => {
  const a = ROTA.slice(0, ate); const d = a.map(([la, lo], i) => `${i ? 'L' : 'M'}${LX(lo)},${LY(la)}`).join(' ');
  return <path d={d} fill="none" stroke={cor} strokeWidth={6} strokeDasharray={4000} strokeDashoffset={4000 * (1 - p)} strokeLinecap="round" />;
};
const Ponto: React.FC<{ la: number; lo: number; t: string; cor?: string; op?: number; lado?: 'e' | 'd' }> = ({ la, lo, t, cor = '#fff', op = 1, lado = 'd' }) => (
  <g opacity={op}><circle cx={LX(lo)} cy={LY(la)} r={9} fill={cor} /><Tx x={LX(lo) + (lado === 'd' ? 16 : -16)} y={LY(la) + 8} s={22} mono a={lado === 'd' ? 'start' : 'end'} cor={cor}>{t}</Tx></g>
);
// onda (Doppler)
const Doppler: React.FC<{ g: number; aprox: number }> = ({ g, aprox }) => {
  const cx = 960 + aprox * 260;
  return <g>{Array.from({ length: 9 }, (_, i) => { const r = ((g * 3 + i * 40) % 360); const off = aprox * r * 0.45; return <circle key={i} cx={cx - off} cy={470} r={r} fill="none" stroke={K.azul} strokeWidth={3} opacity={1 - r / 360} />; })}
    <path d={`M${cx - 40},470 L${cx + 50},470 M${cx + 20},450 L${cx + 50},470 L${cx + 20},490`} stroke="#fff" strokeWidth={6} fill="none" />
    <Tx x={300} y={470} s={30} a="middle" cor={K.verde}>HIGHER ↑</Tx><Tx x={1620} y={470} s={30} a="middle" cor={K.vermelho}>LOWER ↓</Tx></g>;
};
// planeio: triângulo altura x distância
const Planeio: React.FC<{ g: number; p: number }> = ({ g, p }) => {
  const x0 = 220, y0 = 300, H = 300, W = 1480;
  return <g>
    <line x1={x0} y1={y0 + H} x2={x0 + W} y2={y0 + H} stroke="#3d566b" strokeWidth={4} />
    <line x1={x0} y1={y0} x2={x0} y2={y0 + H} stroke={AM} strokeWidth={4} strokeDasharray="10 8" />
    <Tx x={x0 - 20} y={y0 + H / 2} s={34} a="end" cor={AM}>10 KM</Tx>
    <line x1={x0} y1={y0} x2={x0 + W * p} y2={y0 + H * p} stroke={K.laranja} strokeWidth={6} />
    <g transform={`translate(${x0 + W * p},${y0 + H * p})`}><path d="M24,0 L-24,-9 L-16,0 L-24,9 Z" fill="#fff" /></g>
    <Tx x={x0 + W / 2} y={y0 + H + 60} s={40} a="middle" cor={K.laranja} op={L(p, [0.8, 1], [0, 1])}>~170 KM OF GLIDE (THEORY)</Tx>
    <Tx x={x0 + W / 2} y={y0 - 30} s={26} mono a="middle" cor={K.cinza}>~17 KM FORWARD FOR EVERY 1 KM DOWN</Tx>
  </g>;
};
// profundidade
const Fundo4k: React.FC<{ g: number; p: number }> = ({ g, p }) => {
  const y0 = 140, H = 680; const Y = (m: number) => y0 + H * (m / 4500);
  return <g>
    <defs><linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d4b7a" /><stop offset="0.12" stopColor="#062a45" /><stop offset="0.5" stopColor="#020c16" /><stop offset="1" stopColor="#000" /></linearGradient></defs>
    <rect x={600} y={y0} width={720} height={H} fill="url(#mar)" />
    {[[3, 'RADIO · A FEW METRES', K.azul], [300, 'SUNLIGHT · A FEW HUNDRED METRES', AM], [4000, 'THE WRECK · ~4,000 M', K.vermelho]].map(([m, t, c]) => <g key={t as string} opacity={L(p, [0, 1], [0, 1])}>
      <line x1={600} y1={Y(m as number)} x2={1320} y2={Y(m as number)} stroke={c as string} strokeWidth={3} strokeDasharray="10 8" /><Tx x={1340} y={Y(m as number) + 10} s={28} cor={c as string}>{t as string}</Tx></g>)}
    <Tx x={580} y={Y(4000) + 10} s={34} a="end" cor="#fff" op={L(p, [0.5, 1], [0, 1])}>~400× SURFACE PRESSURE</Tx>
  </g>;
};
// faixa do sonar sobre o fundo
const Varredura: React.FC<{ g: number; n?: number; larg?: number }> = ({ g, n = 1, larg = 220 }) => (
  <g>
    <rect x={160} y={180} width={1600} height={640} fill="#1b1812" />
    {Array.from({ length: 160 }, (_, i) => <circle key={i} cx={160 + random('s' + i) * 1600} cy={180 + random('t' + i) * 640} r={2 + random('u' + i) * 5} fill="#3a3322" />)}
    {Array.from({ length: n }, (_, k) => { const y = 260 + k * (larg + 20); const x = 160 + ((g * 6 + k * 300) % 1600); return <g key={k}>
      <rect x={160} y={y} width={x - 160} height={larg} fill="rgba(255,200,90,.18)" />
      <rect x={x - 60} y={y + larg / 2 - 10} width={70} height={20} rx={10} fill={AM} />
    </g>; })}
    <g transform="translate(1180,360)"><rect x={-10} y={-6} width={26} height={12} fill="#fff" /><rect x={16} y={-6} width={80} height={12} fill="#000" opacity={0.6} /></g>
  </g>
);

// ======================= cenas do #08 =======================
const k0 = (c: string, i: number, w?: string) => q(c, i, w) - ini(c);
const ok = (k: string, alt: string) => (IM[k] ? k : alt);
const R7 = [31, 33, 35.5, 38, 40.5, 42.5, 44];
const Gancho: React.FC<{ f: number }> = ({ f }) => {
  const c = 'gancho', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('ocean_shield', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="RIGHT NOW" sub="SOUTHERN INDIAN OCEAN · DEC 2026" op={pop(g, 6)} /></> },
    { de: q(c, 0, 'robots'), img: ok('auv', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Numero x={110} y={300} v="~4 KM" un="DOWN · IN THE DARK" op={pop(g, 6)} cor={AM} tam={150} /></> },
    { de: q(c, 1), img: ok('mro1', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.55, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Rotulo x={96} y={140} titulo="MH370 · BOEING 777 · 9M-MRO" sub="239 PEOPLE · 8 MARCH 2014" op={pop(g, 6)} /></> },
    { de: q(c, 2), img: ok('mro_cor', 'mro1'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Svg><Oceano g={g}>{R7.map((r, i) => <Anel key={i} r={r} op={L(g, [k0(c, 2, 'seven') - k0(c, 2) + i * 5, k0(c, 2, 'seven') - k0(c, 2) + i * 5 + 8], [0, 1])} />)}<Satelite g={g} /><Tx x={960} y={1000 - 120} s={34} a="middle" cor={AM} op={pop(g, k0(c, 2, 'seven') - k0(c, 2))}>7 RADIO MESSAGES · A FEW DOZEN BYTES EACH</Tx></Oceano></Svg> },
    { de: q(c, 3), img: ok('area_v5', 'mro1'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.85} /><Passos x={110} y={260} f={g} op={1} itens={[{ n: '12', t: 'YEARS', ini: 4, cor: AM }, { n: '3', t: 'SEARCHES', ini: 16, cor: AM }, { n: '0', t: 'WRECK', ini: 28, cor: K.vermelho }]} /></> },
    { de: q(c, 4), img: ok('mro_zrh', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Manchete txt={<>WHY MH370 IS SO HARD TO FIND<br /><span style={{ color: K.laranja, fontSize: 80 }}>EXPLAINED BY PHYSICS</span></>} op={pop(g, 6)} y={330} tam={96} /></> },
  ]} />;
};
const Apagou: React.FC<{ f: number }> = ({ f }) => {
  const c = 'apagou', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('mro_772', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="KUALA LUMPUR → BEIJING" sub="JUST AFTER 1 AM LOCAL TIME" op={pop(g, 6)} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Svg><Oceano g={g}><Rota p={L(g, [0, 40], [0, 0.12])} ate={2} /><Ponto la={2.75} lo={101.7} t="KL" lado="e" /><g opacity={L(g, [40, 50], [0, 1])}><circle cx={LX(103.6)} cy={LY(6.9)} r={26} fill="none" stroke={K.vermelho} strokeWidth={4} /><Tx x={LX(103.6) + 34} y={LY(6.9) - 20} s={26} cor={K.vermelho}>TRANSPONDER OFF</Tx></g></Oceano></Svg> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Svg><Oceano g={g}><Rota p={L(g, [0, 120], [0.12, 0.45])} ate={6} cor={K.vermelho} /><Ponto la={2.75} lo={101.7} t="KL" lado="e" /><Tx x={LX(96)} y={LY(12)} s={26} mono a="middle" cor={K.vermelho} op={pop(g, 20)}>MILITARY RADAR</Tx></Oceano></Svg> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <Svg><Oceano g={g}><Rota p={0.45} ate={6} cor={K.vermelho} /><circle cx={LX(93.5)} cy={LY(5.5)} r={40 + (g % 30)} fill="none" stroke={K.vermelho} strokeWidth={3} opacity={1 - (g % 30) / 30} /><Tx x={LX(93.5) - 30} y={LY(5.5) + 70} s={28} a="end" cor="#fff" op={pop(g, 30)}>LAST RADAR CONTACT</Tx></Oceano></Svg> },
    { de: q(c, 4), img: ok('mro_cor', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.6} /><Manchete txt={<>IT WAS STILL TALKING</>} op={pop(g, k0(c, 4, 'still') - k0(c, 4))} y={380} tam={110} /></> },
  ]} />;
};
const SateliteC: React.FC<{ f: number }> = ({ f }) => {
  const c = 'satelite', a = ini(c), z = fim(c);
  const Hs: React.FC<{ g: number; fase: number }> = ({ g, fase }) => {
    const sx = 960, sy = 200, gx = 1500, gy = 760, px = 420, py = 700;
    const t = (g % 60) / 60; const ida = fase === 0 ? t : 1;
    return <Svg><rect x={0} y={0} width={1920} height={1080} fill="#061320" /><Grade />
      <Satelite g={g} x={sx} y={sy} /><Tx x={sx} y={sy - 70} s={22} mono a="middle" cor={K.azul}>INMARSAT · 35,786 KM UP</Tx>
      <rect x={gx - 40} y={gy - 30} width={80} height={60} fill="#3d566b" /><Tx x={gx} y={gy + 60} s={22} mono a="middle">GROUND STATION</Tx>
      <path d={`M${px - 40},${py} L${px + 40},${py - 8} L${px + 44},${py + 4} L${px - 40},${py + 10} Z`} fill="#fff" /><Tx x={px} y={py + 60} s={22} mono a="middle">MH370</Tx>
      <line x1={gx} y1={gy} x2={sx} y2={sy} stroke="rgba(124,200,255,.3)" strokeWidth={3} strokeDasharray="8 8" /><line x1={sx} y1={sy} x2={px} y2={py} stroke="rgba(124,200,255,.3)" strokeWidth={3} strokeDasharray="8 8" />
      {fase >= 0 && <circle cx={t < 0.5 ? gx + (sx - gx) * t * 2 : sx + (px - sx) * (t - 0.5) * 2} cy={t < 0.5 ? gy + (sy - gy) * t * 2 : sy + (py - sy) * (t - 0.5) * 2} r={10} fill={AM} />}
      <Tx x={1500} y={600} s={34} a="middle" cor={AM} op={L(g, [6, 14], [0, 1])}>“ARE YOU STILL THERE?”</Tx>
      {fase > 0 && <Tx x={420} y={600} s={40} a="middle" cor={K.verde} op={L(g, [20, 28], [0, 1])}>“YES.”</Tx>}
    </Svg>;
  };
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('subsat', 'mro1'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} /><line x1={LX(SAT[1])} y1={160} x2={LX(SAT[1])} y2={LY(0)} stroke={K.azul} strokeDasharray="6 8" strokeWidth={2} /><circle cx={LX(SAT[1])} cy={LY(0)} r={10} fill={K.azul} /><Tx x={LX(SAT[1]) + 20} y={LY(0) - 14} s={22} mono cor={K.azul}>POINT BELOW THE SATELLITE</Tx></Oceano></Svg> },
    { de: q(c, 1), img: ok('mro_cor', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="SATCOM" sub="DATA AND PHONE CALLS" op={pop(g, 6)} acento={K.azul} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Hs g={g} fase={1} /> },
    { de: q(c, 3), img: ok('mro_zrh', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.75} /><div style={{ position: 'absolute', left: 260, top: 280 }}><Linha ok={false} t="NO POSITION" o={pop(g, 6)} /><Linha ok={false} t="NO SPEED" o={pop(g, 14)} /><Linha ok={false} t="NO ALTITUDE" o={pop(g, 22)} /></div></> },
    { de: q(c, 4), img: ok('bto_diag', 'mro1'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.85} /><Numero x={960} y={300} a="center" v="7" un="HANDSHAKES · ~6 HOURS" op={pop(g, 6)} tam={260} cor={AM} /></> },
  ]} />;
};
const Bto: React.FC<{ f: number }> = ({ f }) => {
  const c = 'bto', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Tela g={g} op={0.95}><Tx x={960} y={420} s={120} a="middle" op={pop(g, 6)}>299,792 KM/S</Tx><Tx x={960} y={500} s={28} mono a="middle" cor={K.cinza} op={pop(g, 14)}>FAST · BUT NOT INFINITELY FAST</Tx></Tela> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Tela g={g} op={0.95}><Satelite g={g} x={960} y={200} /><line x1={1500} y1={760} x2={960} y2={200} stroke={AM} strokeWidth={4} /><line x1={960} y1={200} x2={420} y2={700} stroke={AM} strokeWidth={4} strokeDasharray="12 8" /></Tela><Numero x={960} y={760} a="center" v={`${(L(g, [0, 90], [0, 0.24], (t) => t)).toFixed(6)} S`} un="ROUND TRIP" op={pop(g, 4)} tam={90} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Painel x={260} y={330} w={620} op={pop(g, 4)} acento={K.vermelho}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: K.branco }}>LONGER DELAY</div><div style={{ fontFamily: MONO, fontSize: 26, color: K.cinza }}>FARTHER AWAY</div></Painel><Painel x={1020} y={330} w={620} op={pop(g, 20)} acento={K.verde}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: K.branco }}>SHORTER DELAY</div><div style={{ fontFamily: MONO, fontSize: 26, color: K.cinza }}>CLOSER</div></Painel></> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} /><Anel r={R7[3]} op={1} prog={L(g, [10, 60], [0, 1])} label="ONE DISTANCE = ONE RING" /></Oceano></Svg> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} />{R7.map((r, i) => <Anel key={i} r={r} op={L(g, [i * 7, i * 7 + 8], [0, 1])} label={i === 6 ? '7TH ARC' : undefined} cor={i === 6 ? K.vermelho : K.laranja} />)}</Oceano></Svg> },
    { de: q(c, 5), img: ok('bto_diag', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5), gr: (g) => <><Escurece op={0.85} /><Cartao img={ok('bto_diag', 'oqa_dec')} x={420} y={110} w={1080} op={pop(g, 4)} g={g} legenda="The handshake rings, as analysed after the search began" fonte={IM[ok('bto_diag', 'oqa_dec')].fonte} /></> },
  ]} />;
};
const NorteSul: React.FC<{ f: number }> = ({ f }) => {
  const c = 'norte_sul', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} /><Anel r={44} op={1} cor={K.vermelho} />
      <g opacity={L(g, [q(c, 1) - a, q(c, 1) - a + 10], [0, 1])}><path d={`M${LX(93.5)},${LY(5.5)} C${LX(96)},${LY(14)} ${LX(98)},${LY(20)} ${LX(102)},${LY(26)}`} stroke={K.azul} strokeWidth={6} fill="none" strokeDasharray="14 10" /><Tx x={LX(100)} y={LY(18)} s={32} cor={K.azul}>NORTH?</Tx>
        <path d={`M${LX(93.5)},${LY(5.5)} C${LX(93)},${LY(-10)} ${LX(92.5)},${LY(-25)} ${LX(92)},${LY(-36)}`} stroke={AM} strokeWidth={6} fill="none" strokeDasharray="14 10" /><Tx x={LX(95)} y={LY(-24)} s={32} cor={AM}>SOUTH?</Tx></g>
      <Tx x={960} y={1000 - 130} s={32} a="middle" cor="#fff" op={pop(g, q(c, 2) - a)}>BOTH PATHS FIT THE DISTANCES</Tx></Oceano></Svg> },
  ]} />;
};
const Bfo: React.FC<{ f: number }> = ({ f }) => {
  const c = 'bfo', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Tela g={g} op={0.95}><Doppler g={g} aprox={1} /></Tela><Rotulo x={96} y={110} titulo="THE DOPPLER EFFECT" op={pop(g, 4)} acento={K.azul} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Tela g={g} op={0.95}><Doppler g={g} aprox={-1} /></Tela><Rotulo x={96} y={110} titulo="RADIO DOES IT TOO" op={pop(g, 4)} acento={K.azul} /></> },
    { de: q(c, 2), img: ok('bfo_comp', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Numero x={960} y={330} a="center" v="168 → 252 HZ" un="RECORDED FREQUENCY OFFSETS" op={pop(g, 4)} tam={120} cor={AM} /></> },
    { de: q(c, 3), img: ok('subsat', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} y={130} /><line x1={LX(SAT[1])} y1={LY(1.6)} x2={LX(SAT[1])} y2={LY(-1.6)} stroke={AM} strokeWidth={6} /><circle cx={LX(SAT[1])} cy={LY(1.6 * Math.sin(g * 0.06))} r={14} fill={AM} /><Tx x={LX(SAT[1]) + 30} y={LY(0) + 8} s={28} cor={AM}>DAILY NORTH–SOUTH WOBBLE</Tx></Oceano></Svg> },
    { de: q(c, 4), img: ok('bfo_comp', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5), gr: (g) => <><Escurece op={0.85} />{IM['bfo_comp'] ? <Cartao img="bfo_comp" x={420} y={110} w={1080} op={pop(g, 4)} g={g} legenda="Measured vs predicted frequency: north and south routes" fonte={IM['bfo_comp'].fonte} /> : null}</> },
    { de: q(c, 5), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} /><Anel r={44} op={1} cor={K.vermelho} /><path d={`M${LX(93.5)},${LY(5.5)} C${LX(93)},${LY(-10)} ${LX(92.5)},${LY(-25)} ${LX(92)},${LY(-36)}`} stroke={AM} strokeWidth={7} fill="none" strokeDasharray={1400} strokeDashoffset={1400 * (1 - L(g, [0, 60], [0, 1]))} /><Carimbo txt="SOUTH" op={pop(g, 30)} cor={AM} x={1350} y={300} tam={90} /></Oceano></Svg> },
  ]} />;
};
const Setimo: React.FC<{ f: number }> = ({ f }) => {
  const c = 'setimo', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('mro_cor', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="HOURS OF FLIGHT SOUTH" sub="AUTOPILOT OR CONTROL? UNKNOWN" op={pop(g, 6)} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Numero x={960} y={260} a="center" v="00:19 UTC" un="AIRCRAFT LOGS ON BY ITSELF" op={pop(g, 4)} tam={150} cor={AM} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Mostrador x={960} y={480} v={L(g, [0, 60], [12, 0])} max={100} un="FUEL %" titulo="ENGINES" op={pop(g, 4)} red={10} /></> },
    { de: q(c, 3), img: ok('mro_zrh', 'mro1'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.6, 0.5), gr: (g) => <><Fundo op={0.65} /><Passos x={110} y={220} f={g} op={1} itens={[{ n: '1', t: 'ENGINES RUN DRY', ini: 4, cor: K.vermelho }, { n: '2', t: 'GENERATORS STOP', ini: k0(c, 3, 'generators') - k0(c, 3), cor: K.vermelho }, { n: '3', t: 'APU STARTS', ini: k0(c, 3, 'small backup') - k0(c, 3), cor: AM }, { n: '4', t: 'SATELLITE BOX WAKES UP', ini: k0(c, 3, 'wakes') - k0(c, 3), cor: K.verde }]} /></> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Numero x={960} y={300} a="center" v="01:15 UTC" un="GROUND CALLS · NO ANSWER" op={pop(g, k0(c, 4, 'hour later') - k0(c, 4))} tam={140} cor={K.vermelho} /></> },
    { de: q(c, 5), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} /><Anel r={44} op={1} cor={K.vermelho} w={6} label="7TH ARC · OUT OF FUEL" /></Oceano></Svg> },
  ]} />;
};
const Faixa: React.FC<{ f: number }> = ({ f }) => {
  const c = 'faixa', a = ini(c), z = fim(c);
  const Band: React.FC<{ g: number; w: number; seg?: number }> = ({ g, w, seg = 0 }) => <Svg><Oceano g={g}><Satelite g={g} /><Anel r={44} op={1} cor={K.vermelho} w={w} />{seg > 0 && <Anel r={44} op={seg} cor={AM} w={w + 8} prog={0.12} />}</Oceano></Svg>;
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Band g={g} w={4} /> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Band g={g} w={4} seg={L(g, [10, 30], [0, 1])} /><Rotulo x={96} y={110} titulo="FUEL MATH → A FEW HUNDRED KM" op={pop(g, 6)} acento={AM} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Band g={g} w={L(g, [0, 120], [4, 40])} /><Rotulo x={96} y={110} titulo="HOW FAR FROM THE LINE?" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 3), img: ok('mro1', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="NOBODY FLYING" sub="SPIRAL DOWN · CLOSE TO THE ARC" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 4), img: ok('mro_772', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="SOMEONE GLIDING IT" sub="100+ KM FROM THE ARC" op={pop(g, 6)} acento={AM} /></> },
    { de: q(c, 5), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Band g={g} w={40} /><Rotulo x={96} y={110} titulo="NOT A LINE · A BAND" op={pop(g, 6)} acento={AM} /></> },
  ]} />;
};
const PlaneioC: React.FC<{ f: number }> = ({ f }) => {
  const c = 'planeio', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Tela g={g} op={0.95}><Planeio g={g} p={L(g, [10, q(c, 2) - a + 60], [0, 1])} /></Tela> },
    { de: q(c, 3), img: ok('mro_cor', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="LAST MESSAGES: FAST DESCENT" sub="POINTS TO A CRASH NEAR THE ARC" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.88} /><Painel x={260} y={330} w={620} op={pop(g, 4)} acento={K.vermelho}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: K.branco }}>CLOSE IN</div><div style={{ fontFamily: MONO, fontSize: 26, color: K.cinza }}>A DIVE</div></Painel><Painel x={1020} y={330} w={620} op={pop(g, 20)} acento={AM}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: K.branco }}>FAR OUT</div><div style={{ fontFamily: MONO, fontSize: 26, color: K.cinza }}>A GLIDE</div></Painel></> },
  ]} />;
};
const Destrocos2: React.FC<{ f: number }> = ({ f }) => {
  const c = 'destrocos', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.92} /><Numero x={960} y={360} a="center" v="JULY 2015" op={pop(g, 4)} tam={150} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><circle cx={LX(55.5)} cy={LY(-21.1)} r={14} fill={AM} /><circle cx={LX(55.5)} cy={LY(-21.1)} r={30 + (g % 30)} fill="none" stroke={AM} strokeWidth={3} opacity={1 - (g % 30) / 30} /><Tx x={LX(55.5) + 26} y={LY(-21.1) + 8} s={30} cor={AM}>RÉUNION · FLAPERON</Tx></Oceano></Svg> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}>{[[-21.1, 55.5], [-20.3, 57.5], [-25, 33], [-21, 35.3], [-16, 50.2], [-24.8, 47.6], [-8, 39.5], [-6, 39.2], [-29, 31.5], [-20.4, 57.7], [-17.5, 49.5], [-22.5, 43.3]].map(([la, lo], i) => <circle key={i} cx={LX(lo)} cy={LY(la)} r={10} fill={AM} opacity={pop(g, i * 4)} />)}<Tx x={960} y={1000 - 130} s={32} a="middle" cor={AM} op={pop(g, 30)}>20+ PIECES CONFIRMED OR LIKELY · POSITIONS ILLUSTRATIVE</Tx></Oceano></Svg> },
    { de: q(c, 4), img: ok('reuniao', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="FLOAT TESTS" sub="WIND + CURRENT = DRIFT" op={pop(g, 6)} acento={K.azul} /></> },
    { de: q(c, 5), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Anel r={44} op={1} cor={K.vermelho} /><path d={`M${LX(55.5)},${LY(-21.1)} C${LX(70)},${LY(-30)} ${LX(85)},${LY(-36)} ${LX(92)},${LY(-35)}`} stroke={K.azul} strokeWidth={6} fill="none" strokeDasharray={1600} strokeDashoffset={1600 * (1 - L(g, [6, 80], [0, 1]))} /><Tx x={LX(72)} y={LY(-36)} s={28} cor={K.azul} op={pop(g, 40)}>RUN THE OCEAN BACKWARDS</Tx></Oceano></Svg> },
  ]} />;
};
const Agua: React.FC<{ f: number }> = ({ f }) => {
  const c = 'agua', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('p3c', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Manchete txt="SO WHY NOT JUST LOOK?" op={pop(g, 2)} y={400} tam={100} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Tela g={g} op={0.95}><Fundo4k g={g} p={L(g, [0, 120], [0, 1])} /></Tela> },
    { de: q(c, 3), img: ok('sonar_ops', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="ONLY SOUND TRAVELS" sub="THE SEARCH = LISTENING TO ECHOES" op={pop(g, 6)} acento={K.azul} /></> },
  ]} />;
};
const Pinger: React.FC<{ f: number }> = ({ f }) => {
  const c = 'pinger', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('pinckney', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="UNDERWATER LOCATOR BEACONS" sub="1 PING PER SECOND" op={pop(g, 6)} acento={K.azul} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Mostrador x={640} y={480} v={L(g, [0, 120], [30, 0])} max={30} un="DAYS OF BATTERY" titulo="BEACON" op={pop(g, 4)} red={5} /><Numero x={1150} y={380} v="~2 KM" un="RANGE" op={pop(g, 20)} tam={130} cor={AM} /></> },
    { de: q(c, 2), img: ok('ocean_shield', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="TOWED PINGER LOCATORS · 2014" sub="A PHONE RINGING SOMEWHERE IN A CITY" op={pop(g, 6)} /></> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.95} /><Manchete txt={<span style={{ color: K.cinza }}>SILENCE</span>} op={pop(g, 6)} y={400} tam={130} /></> },
  ]} />;
};
const Sonar: React.FC<{ f: number }> = ({ f }) => {
  const c = 'sonar', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('sonar_ops', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Manchete txt="SONAR" op={pop(g, 2)} y={400} tam={150} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Svg><Varredura g={g} /></Svg><Rotulo x={96} y={90} titulo="SIDE-SCAN SONAR" sub="ILLUSTRATION" op={pop(g, 6)} acento={AM} /></> },
    { de: q(c, 2), img: ok('sonar_cat3', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5), gr: (g) => <><Escurece op={0.85} />{IM['sonar_cat3'] ? <Cartao img="sonar_cat3" x={460} y={110} w={1000} op={pop(g, 4)} g={g} legenda="A real sonar contact from the MH370 search (not the aircraft)" fonte={IM['sonar_cat3'].fonte} /> : null}</> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Tela g={g} op={0.95}><Fundo4k g={g} p={1} /></Tela><Numero x={110} y={160} v="~100 M" un="ABOVE THE BOTTOM" op={pop(g, 6)} tam={110} cor={AM} /></> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Svg><Varredura g={g} larg={120} n={2} /></Svg><Rotulo x={96} y={90} titulo="CLOSER = NARROWER" sub="A FEW KM PER PASS AT BEST" op={pop(g, 6)} acento={AM} /></> },
  ]} />;
};
const Frequencia: React.FC<{ f: number }> = ({ f }) => {
  const c = 'frequencia', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('sonar_ops', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="A CRUEL TRADE-OFF" op={pop(g, 4)} acento={K.vermelho} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Tela g={g} op={0.95}><Barras g={g} max={10} itens={[{ t: 'HIGH FREQUENCY · SHARPNESS', v: 9, cor: K.verde, un: 'SHARP', ini: 4 }, { t: 'HIGH FREQUENCY · RANGE', v: 2, cor: K.vermelho, un: 'SHORT', ini: 30 }]} /></Tela> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Tela g={g} op={0.95}><Barras g={g} max={10} itens={[{ t: 'LOW FREQUENCY · SHARPNESS', v: 2.5, cor: K.vermelho, un: 'BLURRY', ini: 20 }, { t: 'LOW FREQUENCY · RANGE', v: 9, cor: K.verde, un: 'FAR', ini: 4 }]} /></Tela> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Manchete txt={<>WIDE <span style={{ color: K.cinza }}>OR</span> SHARP</>} op={pop(g, 4)} y={400} tam={130} /></> },
    { de: q(c, 4), img: ok('seabed_auv', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Passos x={110} y={260} f={g} op={1} itens={[{ n: '1', t: 'WIDE FIRST PASS', ini: 4, cor: AM }, { n: '2', t: 'CLOSE SECOND LOOK', ini: 24, cor: K.verde }]} /></> },
  ]} />;
};
const FundoC: React.FC<{ f: number }> = ({ f }) => {
  const c = 'fundo', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('bati3d', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.5} /><Rotulo x={96} y={140} titulo="NOT A FLAT FLOOR" sub="SEARCH AREA BATHYMETRY" op={pop(g, 4)} acento={AM} /></> },
    { de: q(c, 1), img: ok('bati_perfil', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.5, 0.5), gr: (g) => <><Escurece op={0.75} />{IM['bati_perfil'] ? <Cartao img="bati_perfil" x={360} y={140} w={1200} op={pop(g, 4)} g={g} legenda="Ridges and valleys along one survey line" fonte={IM['bati_perfil'].fonte} /> : null}</> },
    { de: q(c, 2), img: ok('bati3d', 'oqa_dec'), c0: cam(1.3, 0.4, 0.5), c1: cam(1.6, 0.45, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="A DEBRIS FIELD" sub="SOME OF IT IN A SONAR SHADOW" op={pop(g, 6)} acento={K.vermelho} /></> },
    { de: q(c, 3), img: ok('bati3d', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.85} /><Numero x={960} y={330} a="center" v="~278,000 KM²" un="SEAFLOOR MAPPED IN DETAIL" op={pop(g, 4)} tam={130} cor={AM} /></> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.92} /><Manchete txt={<>MARS IS BETTER MAPPED<br /><span style={{ color: K.laranja }}>THAN THIS SEAFLOOR</span></>} op={pop(g, 4)} y={360} tam={96} /></> },
  ]} />;
};
const Robos: React.FC<{ f: number }> = ({ f }) => {
  const c = 'robos', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('auv', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="ROBOT SUBMARINES" sub="SEVERAL AT ONCE · NO CABLE" op={pop(g, 6)} acento={AM} /></> },
    { de: q(c, 1), img: ok('seabed_auv', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="DAYS UNDERWATER" sub="FOLLOW THE SEAFLOOR · SURFACE TO RECHARGE" op={pop(g, 6)} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Svg><Varredura g={g} n={3} larg={160} /></Svg><Numero x={110} y={70} v="~1,000 KM²/DAY" un="CLAIMED MAX, 2018" op={pop(g, 6)} tam={80} cor={AM} /></> },
    { de: q(c, 3), img: ok('ocean_shield', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="WEATHER WINDOW" sub="A FEW MONTHS A YEAR" op={pop(g, 6)} acento={K.vermelho} /></> },
  ]} />;
};
const Escala: React.FC<{ f: number }> = ({ f }) => {
  const c = 'escala', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Tela g={g} op={0.95}><Barras g={g} max={130} itens={[{ t: '2014–2017 · AUSTRALIA-LED', v: 120, cor: K.azul, un: '~120,000 KM²', ini: q(c, 1) - a }, { t: '2018 · OCEAN INFINITY', v: 112, cor: K.azul, un: '100,000+ KM²', ini: q(c, 2) - a }, { t: '2025–26 · NEW DEAL', v: 7.6, cor: AM, un: '~7,600 KM²', ini: q(c, 4) - a }]} /></Tela> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Numero x={960} y={280} a="center" v="$70M" un="ONLY IF THEY FIND IT" op={pop(g, 4)} tam={180} cor={K.verde} /></> },
    { de: q(c, 4), img: ok('sonar_cat3', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.25, 0.5, 0.5), gr: (g) => <><Fundo op={0.7} /><Passos x={110} y={240} f={g} op={1} itens={[{ n: '!', t: 'HUNDREDS OF TARGETS', ini: 4, cor: AM }, { n: '⚓', t: 'OLD SHIPWRECKS', ini: k0(c, 4, 'shipwrecks') - k0(c, 4), cor: K.azul }, { n: '✕', t: 'NOT THE AIRPLANE', ini: k0(c, 4, 'None') - k0(c, 4), cor: K.vermelho }]} /></> },
    { de: q(c, 5), img: ok('ocean_shield', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Numero x={110} y={240} v="6 DEC 2026" un="BACK IN THE WATER" op={pop(g, 4)} tam={120} /><Numero x={110} y={420} v="~7,500 KM²" un="LEFT IN THIS AREA" op={pop(g, 24)} tam={100} cor={AM} /></> },
  ]} />;
};
const Porque: React.FC<{ f: number }> = ({ f }) => {
  const c = 'porque', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('area_v5', 'oqa_dec'), c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Manchete txt="SO WHY IS IT SO HARD?" op={pop(g, 2)} y={400} tam={100} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.88} /><Passos x={110} y={220} f={g} op={1} itens={[{ n: '±', t: 'RING MEASUREMENT ERROR', ini: 4, cor: AM }, { n: '±', t: 'FUEL UNCERTAINTY', ini: k0(c, 1, 'fuel') - k0(c, 1), cor: AM }, { n: '?', t: 'DIVE OR GLIDE', ini: k0(c, 1, 'last minutes') - k0(c, 1), cor: K.vermelho }]} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} /><Anel r={44} op={1} cor={K.vermelho} w={L(g, [0, 90], [12, 48])} /></Oceano></Svg> },
    { de: q(c, 3), img: ok('bati3d', 'oqa_dec'), c0: cam(1.1, 0.5, 0.5), c1: cam(1.4, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Carimbo txt="YOU CAN FLY RIGHT PAST IT" op={pop(g, 10)} cor={AM} tam={66} y={380} /></> },
    { de: q(c, 4), img: ok('area_drift', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="MAYBE ALREADY SEARCHED" sub="WHAT SOME EXPERTS NOW SUSPECT" op={pop(g, 6)} acento={AM} /></> },
  ]} />;
};
const SeAchar: React.FC<{ f: number }> = ({ f }) => {
  const c = 'se_achar', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: ok('mro_zrh', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Manchete txt="ANYTHING LEFT TO READ?" op={pop(g, 2)} y={400} tam={96} /></> },
    { de: q(c, 1), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><div style={{ position: 'absolute', left: 260, top: 260 }}><Linha ok={true} t="MASSIVE IMPACT" o={pop(g, 6)} /><Linha ok={true} t="INTENSE FIRE" o={pop(g, 24)} /><Linha ok={true} t="DEEP-OCEAN PRESSURE" o={pop(g, 42)} /></div><Rotulo x={1100} y={300} titulo="FLIGHT RECORDERS" sub="ARMOURED · INSULATED MEMORY" op={pop(g, 10)} acento={K.verde} /></> },
    { de: q(c, 2), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Numero x={110} y={200} v="AF447" un="ATLANTIC · 2009" op={pop(g, 4)} tam={130} /><Numero x={110} y={400} v="~2 YEARS · ~4 KM" un="TO FIND IT" op={pop(g, 24)} tam={100} cor={AM} /></> },
    { de: q(c, 3), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <><Escurece op={0.9} /><Carimbo txt="STILL READABLE" op={pop(g, 6)} cor={K.verde} tam={100} y={380} /></> },
    { de: q(c, 4), img: ok('mro_cor', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <Fundo op={0.6} /> },
  ]} />;
};
const Final: React.FC<{ f: number }> = ({ f }) => {
  const c = 'final', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z + 20} planos={[
    { de: a, img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5), gr: (g) => <Svg><Oceano g={g}><Satelite g={g} />{R7.map((r, i) => <Anel key={i} r={r} op={0.5} />)}<Anel r={44} op={1} cor={K.vermelho} w={30} /></Oceano></Svg> },
    { de: q(c, 2), img: ok('bati3d', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Manchete txt={<>A LINE BECOMES A BAND<br /><span style={{ color: K.azul }}>THE DEEP DOES THE REST</span></>} op={pop(g, 4)} y={360} tam={90} /></> },
    { de: q(c, 3), img: ok('auv', 'oqa_dec'), c0: cam(1.05, 0.5, 0.5), c1: cam(1.3, 0.5, 0.5), gr: (g) => <><Fundo op={0.6} /><Rotulo x={96} y={140} titulo="THE ROBOTS ARE DOWN THERE NOW" op={pop(g, 6)} acento={AM} /></> },
    { de: q(c, 4), img: 'oqa_dec', c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5),
      gr: (g) => <><AbsoluteFill style={{ background: 'rgba(5,7,10,.6)', opacity: L(g, [0, 15], [0, 1]) }} />
        <div style={{ position: 'absolute', top: 300, width: 1920, textAlign: 'center', opacity: pop(g, 20) }}>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: K.laranja }}>WATCH NEXT ON CROSSWIND</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: K.branco, letterSpacing: -3, lineHeight: 1.05, marginTop: 18 }}>HOW A CRIPPLED A380<br /><span style={{ color: K.laranja }}>LANDED ANYWAY</span></div>
        </div></> },
  ]} />;
};

const CENAS: Record<string, React.FC<{ f: number }>> = { gancho: Gancho, apagou: Apagou, satelite: SateliteC, bto: Bto, norte_sul: NorteSul, bfo: Bfo, setimo: Setimo, faixa: Faixa, planeio: PlaneioC, destrocos: Destrocos2, agua: Agua, pinger: Pinger, sonar: Sonar, frequencia: Frequencia, fundo: FundoC, robos: Robos, escala: Escala, porque: Porque, se_achar: SeAchar, final: Final };

// ---------- legenda ----------
const DEST = ['MH370', 'satellite', 'ring', 'rings', 'arc', 'Doppler', 'sonar', 'sound', 'fuel', 'glide', 'debris', 'flaperon', 'robots', 'seabed', 'ocean', 'Inmarsat', 'handshake', 'handshakes', 'light', 'pressure', 'recorders', 'A380', 'engine', 'disc', 'turbine', 'pipe', 'oil', 'fire', 'crack', 'fatigue', 'wing', 'spar', 'fuel', 'tank', 'wires', 'slats', 'brakes', 'weight', 'tonnes', 'energy', 'joules', 'physics', 'runway', 'metres', 'millimetre', 'Qantas', 'Rolls', 'Royce', 'Trent', 'Changi', 'Singapore', 'Batam', 'subscribe', 'burst', 'load', 'compressor', 'speed', 'squared', 'Mach'];
const ESCRITA: [RegExp, string][] = [[/flight three seventy/g, 'Flight 370'], [/seven seven seven/g, '777'], [/twenty fourteen/g, '2014'], [/twenty fifteen/g, '2015'], [/twenty eighteen/g, '2018'], [/twenty twenty six/g, '2026'], [/two thousand nine/g, '2009'], [/Twenty two thousand miles/g, '22,000 miles'], [/Two hundred and thirty nine/g, '239'], [/nineteen minutes past midnight/g, '00:19'], [/A P U/g, 'APU'], [/four four seven/g, '447'], [/two hundred and seventy eight thousand/g, '278,000'], [/a hundred and twenty thousand/g, '120,000'], [/seven and a half thousand/g, '7,500'], [/seven thousand/g, '7,000'], [/a hundred and seventy/g, '170'], [/December sixth/g, 'December 6'], [/March eighth/g, 'March 8'], [/four hundred times/g, '400 times'], [/Reunion/g, 'Réunion'],[/A three eighty/g, 'A380'], [/Q F thirty two/g, 'QF32'], [/Qantas flight thirty two/g, 'Qantas Flight 32'], [/Rolls Royce/g, 'Rolls-Royce'], [/Trent nine hundred/g, 'Trent 900'], [/seventy six thousand pounds/g, '76,000 pounds'], [/two hundred and eighty degrees Celsius/g, '280 °C'], [/three hundred and sixty five/g, '365 °C'], [/November fourth, twenty ten/g, 'November 4, 2010'], [/four hundred and sixty nine/g, '469'], [/a hundred and sixty kilograms/g, '160 kg'], [/three hundred and ninety one tonnes/g, '391 tonnes'], [/forty tonnes/g, '40 tonnes'], [/nine hundred million joules/g, '900 million joules'], [/one point six billion joules/g, '1.6 billion joules'], [/thirty five knots/g, '35 knots'], [/a hundred and sixty six knots/g, '166 knots'], [/a hundred and fifty metres/g, '150 metres'], [/a hundred metres/g, '100 metres'], [/A hundred metres/g, '100 metres'], [/seventy three metres/g, '73 metres'], [/runway twenty center/g, 'runway 20C'], [/nine hundred degrees Celsius/g, '900 °C'], [/nine hundred degrees/g, '900 °C'], [/half a millimetre/g, 'half a millimetre'], [/seven tenths/g, '0.7 mm'], [/VH O Q A/g, 'VH-OQA'], [/ten percent/g, '10%'], [/twenty percent/g, '20%'], [/eight hour/g, '8-hour'], [/twenty five cars/g, '25 cars'], [/one and a half times/g, '1.5 times'], [/anti skid/g, 'anti-skid']];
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

export const CW08_FRAMES = Math.ceil((tempos as any).total * 30);
export const Crosswind08Doc: React.FC = () => {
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
