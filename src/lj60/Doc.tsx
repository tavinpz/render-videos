import React from 'react';
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/800.css';
import tempos from '../../public/lj60/tempos.json';

// ======================= Crosswind #06 · Learjet 60 · padrão documentário de TV (molde do #05) =======================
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
const IM: Record<string, { w: number; h: number; fonte: string }> = {
  n722_voo1: { w: 2400, h: 1072, fonte: 'N722BD · PHOTO: MIKE ILLIEN, CC BY-SA 4.0' }, n722_voo2: { w: 2400, h: 1066, fonte: 'N722BD · PHOTO: MIKE ILLIEN, CC BY 4.0' },
  n722_solo3: { w: 2400, h: 1071, fonte: 'N722BD · PHOTO: MIKE ILLIEN, CC BY 4.0' }, n722_solo0: { w: 2400, h: 973, fonte: 'N722BD · PHOTO: MIKE ILLIEN, CC BY 4.0' },
  lj60_expo: { w: 2304, h: 1536, fonte: 'LEARJET 60XR · PHOTO: AEROPRINTS.COM, CC BY-SA 3.0' }, lj60_cauda: { w: 2400, h: 1600, fonte: 'LEARJET 60XR · PHOTO: AEROPRINTS.COM, CC BY-SA 3.0' },
  cvr_lab3: { w: 2400, h: 1601, fonte: 'NTSB VEHICLE RECORDERS LAB · PUBLIC DOMAIN' }, cvr_lab4: { w: 2400, h: 1601, fonte: 'NTSB VEHICLE RECORDERS LAB · PUBLIC DOMAIN' },
  cvr_campo: { w: 1816, h: 2420, fonte: 'NTSB · PUBLIC DOMAIN' },
  g_mergulho: { w: 1920, h: 1080, fonte: 'RECONSTRUCTION · ILLUSTRATIVE' }, g_cauda: { w: 1920, h: 1080, fonte: 'RECONSTRUCTION · ILLUSTRATIVE' }, g_banco: { w: 1920, h: 1080, fonte: 'RECONSTRUCTION · ILLUSTRATIVE' },
  g_gelo: { w: 1920, h: 1080, fonte: 'ILLUSTRATION' }, g_cruzeiro: { w: 1920, h: 1080, fonte: 'RECONSTRUCTION · ILLUSTRATIVE' }, sr71: { w: 1920, h: 1545, fonte: 'ARCHIVE · NASA' },
  grafico_alt: { w: 2400, h: 1547, fonte: '' }, radar: { w: 588, h: 578, fonte: '' }, ntsb_campo: { w: 353, h: 400, fonte: '' },
};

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
          <Img src={staticFile(`lj60/img/${p.img}.jpg`)} style={{ width: '100%', height: '100%', filter: 'contrast(1.08) saturate(1.06)' }} />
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
    <Img src={staticFile(`lj60/img/${img}.jpg`)} style={{ width: '100%', display: 'block', transform: `scale(${1 + g * 0.0006})` }} />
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

// 1. gancho
const Gancho: React.FC<{ f: number }> = ({ f }) => {
  const c = 'gancho', a = ini(c), z = fim(c), t1 = q(c, 1), t2 = q(c, 2), t4 = q(c, 4);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_voo1', c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.45, 0.5),
      gr: (g) => <Rotulo x={96} y={140} titulo="LEARJET 60" sub="MIDSIZE BUSINESS JET · T-TAIL" op={pop(g, 4)} /> },
    { de: t1, img: 'g_mergulho', c0: cam(1.05, 0.45, 0.45), c1: cam(1.25, 0.5, 0.5), flash: true,
      gr: (g) => { const k0 = q(c, 1, 'fell') - t1; return <>
        <Rotulo x={96} y={110} titulo="NOVEMBER 1, 2026" sub="NEAR GREENACRES, FLORIDA" op={pop(g, 2)} />
        <Numero x={1830} y={330} a="right" v={`−${fmt(L(g, [k0, t2 - t1 - 6], [0, 27000], (t) => t))}`} un="FT" op={L(g, [k0, k0 + 8], [0, 1])} cor={K.vermelho} tam={140} />
        <Numero x={1830} y={540} a="right" v="≈ 1 MIN" op={L(g, [q(c, 1, 'one minute') - t1, q(c, 1, 'one minute') - t1 + 8], [0, 1])} cor="#ffd23f" tam={96} /></>; } },
    { de: t2, img: 'n722_voo2', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.9} /><Destrocos g={g} cx={640} cy={540} />
        <Numero x={1830} y={180} a="right" v="TAIL PIECE" op={pop(g, q(c, 2, 'four miles') - t2)} tam={80} />
        <Numero x={1830} y={290} a="right" v="3.8 MI AWAY" op={pop(g, q(c, 2, 'four miles') - t2 + 6)} cor={K.vermelho} tam={80} />
        <Rotulo x={1830} y={460} titulo="NOT AN ACCIDENT OF THE CRASH" op={L(g, [q(c, 3) - t2 + 4, q(c, 3) - t2 + 14], [0, 1])} acento="#ffd23f" lado="d" /></> },
    { de: t4, img: 'g_cauda', c0: cam(1.0, 0.6, 0.45), c1: cam(1.25, 0.55, 0.4), flash: true,
      gr: (g) => <Carimbo txt="BREAKING UP IN THE AIR" op={pop(g, 6)} x={700} y={200} tam={70} /> },
  ]} />;
};

// 2. aposta
const Aposta: React.FC<{ f: number }> = ({ f }) => {
  const c = 'aposta', a = ini(c), z = fim(c), t1 = q(c, 1), t3 = q(c, 3), t4 = q(c, 4);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_solo3', c0: cam(1.1, 0.5, 0.5), c1: cam(1.25, 0.6, 0.5),
      gr: (g) => <><Fundo op={0.7} /><Rotulo x={96} y={380} titulo="9 PEOPLE ON BOARD" sub="IN MEMORY" op={jan(g, 6)} acento={K.cinza} /></> },
    { de: t1, img: 'n722_solo0', c0: cam(1.1, 0.4, 0.5), c1: cam(1.25, 0.45, 0.5),
      gr: (g) => <><Fundo op={0.7} /><Painel x={96} y={330} w={760} op={jan(g, 6)}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.branco }}>PROBABLE CAUSE</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: '#ffd23f' }}>NOT YET NAMED</div>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: K.cinza, marginTop: 10, opacity: L(g, [q(c, 1, 'year or two') - t1, q(c, 1, 'year or two') - t1 + 10], [0, 1]) }}>FINAL REPORT: TYPICALLY 12–24 MONTHS</div>
      </Painel></> },
    { de: t3, img: 'g_cauda', c0: cam(1.0, 0.6, 0.5), c1: cam(1.1, 0.62, 0.45),
      gr: (g) => <><Fundo op={0.75} /><Manchete txt={<>NO RANDOM FAILURES.<br /><span style={{ color: K.laranja }}>ONLY PHYSICS.</span></>} op={jan(g, 4)} y={300} tam={92} />
        <Passos x={420} y={620} f={g} op={L(g, [t4 - t3, t4 - t3 + 8], [0, 1])} itens={['TAIL', 'SPEED', 'ICE', 'LOADS', 'DEBRIS'].map((t, i) => ({ n: `${i + 1}`, t, ini: t4 - t3 + 6 + i * 5, cor: K.laranja })).slice(0, 0)} />
        <div style={{ position: 'absolute', top: 640, width: 1920, display: 'flex', justifyContent: 'center', gap: 18 }}>{['TAIL', 'SPEED', 'ICE', 'LOADS', 'DEBRIS'].map((t, i) => <div key={t} style={{ opacity: pop(g, t4 - t3 + 6 + i * 5), background: K.painel, border: `2px solid ${K.laranja}`, borderRadius: 8, padding: '10px 26px', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: K.branco, letterSpacing: 3 }}>{t}</div>)}</div></> },
  ]} />;
};

// 3. rota
const Rota: React.FC<{ f: number }> = ({ f }) => {
  const c = 'rota', a = ini(c), z = fim(c), t1 = q(c, 1), t2 = q(c, 2), t4 = q(c, 4);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_voo2', c0: cam(1.05, 0.5, 0.5), c1: cam(1.2, 0.55, 0.5),
      gr: (g) => { const p = L(g, [t1 - a, t2 - a + 20], [0, 0.72]); return <><Fundo op={0.6} /><Svg>
        <g opacity={L(g, [t1 - a, t1 - a + 10], [0, 1])}>
          <rect x={96} y={150} width={860} height={150} rx={8} fill={K.painel} />
          <line x1={160} y1={240} x2={880} y2={240} stroke="rgba(255,255,255,.3)" strokeWidth={4} /><line x1={160} y1={240} x2={160 + 720 * p} y2={240} stroke={K.laranja} strokeWidth={6} />
          {([[160, 'AUSTIN, TX'], [700, 'FLORIDA'], [880, 'BAHAMAS']] as [number, string][]).map(([x, n]) => <g key={n}><circle cx={x} cy={240} r={10} fill="#fff" /><Tx x={x} y={200} s={22} mono a="middle">{n}</Tx></g>)}
        </g></Svg></>; } },
    { de: t2, img: 'grafico_alt', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.92} />
        <Cartao img="radar" x={110} y={150} w={560} op={pop(g, 4)} g={g} legenda="Storms over South Florida, minutes before" fonte="NEXRAD · PUBLIC DOMAIN" />
        <Cartao img="grafico_alt" x={760} y={190} w={1050} op={pop(g, 14)} g={g} legenda="Altitude and speed, flight tracking" fonte="CHART: PHOENIX7777, CC BY-SA 4.0" />
        <Rotulo x={110} y={860} titulo="LIGHT CLEAR ICE · MODERATE TURBULENCE" sub="CREW REPORT · REQUEST: CLIMB" op={L(g, [q(c, 2, 'clear ice') - t2, q(c, 2, 'clear ice') - t2 + 10], [0, 1])} acento={K.azul} /></> },
    { de: t4, img: 'g_mergulho', c0: cam(1.1, 0.45, 0.5), c1: cam(1.25, 0.45, 0.55), flash: true,
      gr: (g) => <Carimbo txt="MAYDAY" op={pop(g, 4)} tam={130} /> },
  ]} />;
};

// 4. profundor
const Profundor: React.FC<{ f: number }> = ({ f }) => {
  const c = 'profundor', a = ini(c), z = fim(c), t1 = q(c, 1), t3 = q(c, 3), t4 = q(c, 4), t5 = q(c, 5), t6 = q(c, 6);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'g_cauda', c0: cam(1.0, 0.55, 0.45), c1: cam(1.2, 0.5, 0.35),
      gr: (g) => <Rotulo x={96} y={140} titulo="THE ELEVATOR" sub="FOUND MILES FROM THE CRASH" op={pop(g, 4)} /> },
    { de: t1, img: 'lj60_cauda', c0: cam(1.3, 0.2, 0.32), c1: cam(1.55, 0.18, 0.3),
      gr: (g, P) => <><Chamada p={P(0.1, 0.24)} para={[700, 180]} titulo="T-TAIL" sub="STABILIZER ON TOP OF THE FIN" op={L(g, [6, 24], [0, 1])} />
        <Svg><g opacity={L(g, [q(c, 2) - t1, q(c, 2) - t1 + 10], [0, 1])}><Seta x1={P(0.1, 0.24)[0]} y1={P(0.1, 0.24)[1] + 20} x2={P(0.1, 0.24)[0]} y2={P(0.1, 0.24)[1] + 170} cor={K.vermelho} w={9} />
          <Tx x={P(0.1, 0.24)[0] + 30} y={P(0.1, 0.24)[1] + 140} s={36} cor={K.vermelho}>TAIL PUSHES DOWN</Tx></g></Svg></> },
    { de: t3, img: 'lj60_expo', c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5),
      gr: (g) => <><Fundo op={0.55} /><Rotulo x={96} y={120} titulo="ELEVATOR = HINGED BACK EDGE" op={pop(g, 2)} />
        <Manchete txt={<span style={{ color: K.verde }}>UP ↑ NOSE RISES</span>} op={jan(g, q(c, 4, 'Tilt it up') - t3, q(c, 4, 'Tilt it down') - t3)} y={760} tam={80} />
        <Manchete txt={<span style={{ color: K.vermelho }}>DOWN ↓ NOSE DROPS</span>} op={jan(g, q(c, 4, 'Tilt it down') - t3, t5 - t3)} y={760} tam={80} />
        <Manchete txt={<>THE ONLY WAY TO <span style={{ color: K.laranja }}>PULL THE NOSE UP</span></>} op={jan(g, t5 - t3, t6 - t3)} y={760} tam={70} /></> },
    { de: t6, img: 'g_cauda', c0: cam(1.1, 0.5, 0.4), c1: cam(1.25, 0.5, 0.38),
      gr: (g) => <><Fundo op={0.6} /><Painel x={96} y={700} w={1200} op={jan(g, 8)}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: K.branco }}>"Without it intact, they could not pull out."</div><div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: K.cinza, marginTop: 8 }}>NTSB BOARD MEMBER TOM CHAPMAN · PARAPHRASED</div></Painel></> },
  ]} />;
};

// 5. virada 1
const Virada1: React.FC<{ f: number }> = ({ f }) => {
  const c = 'virada1', a = ini(c), z = fim(c), t1 = q(c, 1), t3 = q(c, 3), tb = q(c, 3, 'Or did');
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'g_cauda', c0: cam(1.15, 0.5, 0.4), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.55} /><Manchete txt={<span style={{ color: '#ffd23f' }}>BUT…</span>} op={pop(g, 2)} y={200} tam={130} />
        <Painel x={360} y={480} w={1200} op={L(g, [t1 - a, t1 - a + 10], [0, 1])}>
          <Linha ok={true} t="SEPARATED IN FLIGHT: PROVEN" o={L(g, [t1 - a, t1 - a + 10], [0, 1])} />
          <Linha ok={false} t="FIRST THING TO FAIL: NOT PROVEN" o={L(g, [q(c, 2) - a, q(c, 2) - a + 10], [0, 1])} />
        </Painel></> },
    { de: t3, img: 'g_mergulho', c0: cam(1.0, 0.5, 0.5), c1: cam(1.15, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.6} />
        <Painel x={170} y={330} w={720} op={pop(g, 2)} acento={K.vermelho}><div style={{ fontFamily: MONO, fontSize: 26, color: K.cinza, letterSpacing: 4 }}>OPTION A</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.vermelho }}>TAIL FAILS</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: K.branco }}>→ DIVE</div></Painel>
        <Painel x={1030} y={330} w={720} op={pop(g, tb - t3)} acento={K.vermelho}><div style={{ fontFamily: MONO, fontSize: 26, color: K.cinza, letterSpacing: 4 }}>OPTION B</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: K.vermelho }}>DIVE</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: K.branco }}>→ TAIL TORN OFF</div></Painel>
        <Manchete txt={<span style={{ color: K.laranja }}>?</span>} op={L(g, [q(c, 4) - t3, q(c, 4) - t3 + 10], [0, 1])} y={720} tam={150} /></> },
  ]} />;
};

// 6. coffin corner (gráfico sobre foto escurecida)
const Corner: React.FC<{ f: number }> = ({ f }) => {
  const c = 'corner', a = ini(c), z = fim(c);
  const g = f - a; const tt = (i: number) => q(c, i) - a; const tw = (i: number, p: string) => q(c, i, p) - a;
  const X0 = 300, X1 = 1500, Y0 = 900, Y1 = 230;
  const ya = (ft: number) => Y0 - (ft - 20000) / 30000 * (Y0 - Y1);
  const stall = (ft: number) => X0 + 120 + Math.pow((ft - 20000) / 30000, 2.2) * 620;
  const mach = (ft: number) => X1 - 60 - Math.pow((ft - 20000) / 30000, 1.6) * 520;
  const pts = (fn: (h: number) => number, ate: number) => Array.from({ length: 41 }, (_, i) => 20000 + i * (ate - 20000) / 40).map((h) => `${fn(h)},${ya(h)}`).join(' ');
  const pS = L(g, [tt(1), tt(1) + 25], [20000, 47500]), pM = L(g, [tt(2), tt(2) + 25], [20000, 47500]); const fl = 41000;
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_voo1', c0: cam(1.3, 0.4, 0.5), c1: cam(1.5, 0.4, 0.5),
      gr: () => <><Escurece op={0.86} /><Svg>
        <Tx x={110} y={140} s={56} op={pop(g, 2)}>THIN AIR = <tspan fill={K.laranja}>NARROW LIMITS</tspan></Tx>
        <line x1={X0} y1={Y0} x2={X1 + 60} y2={Y0} stroke={K.cinza} strokeWidth={3} /><line x1={X0} y1={Y0} x2={X0} y2={Y1 - 40} stroke={K.cinza} strokeWidth={3} />
        <Tx x={X1 + 60} y={Y0 + 50} s={22} mono a="end" cor={K.cinza}>SPEED →</Tx><Tx x={X0 - 20} y={Y1 - 50} s={22} mono a="end" cor={K.cinza}>ALTITUDE ↑</Tx>
        {[25000, 30000, 35000, 40000, 45000].map((h) => <Tx key={h} x={X0 - 16} y={ya(h) + 8} s={20} mono a="end" cor="#6b7783">{h / 1000}K</Tx>)}
        {pS > 20000 && <polyline points={pts(stall, pS)} fill="none" stroke={K.vermelho} strokeWidth={7} />}
        {pM > 20000 && <polyline points={pts(mach, pM)} fill="none" stroke="#ffd23f" strokeWidth={7} />}
        <Tx x={stall(28000) + 20} y={ya(28000)} s={30} cor={K.vermelho} op={L(g, [tt(1) + 10, tt(1) + 20], [0, 1])}>TOO SLOW: STALL</Tx>
        <Tx x={mach(25000) + 24} y={ya(25000)} s={30} cor="#ffd23f" op={L(g, [tt(2) + 10, tt(2) + 20], [0, 1])}>TOO FAST: SHOCK WAVES</Tx>
        <g opacity={L(g, [tt(3), tt(3) + 12], [0, 1])}><polygon points={`${stall(44000)},${ya(44000)} ${mach(44000)},${ya(44000)} ${(stall(47500) + mach(47500)) / 2},${ya(47500)}`} fill="rgba(255,138,42,.35)" stroke={K.laranja} strokeWidth={3} />
          <Tx x={(stall(47000) + mach(47000)) / 2} y={ya(47500) - 24} s={40} a="middle" cor={K.laranja}>COFFIN CORNER</Tx></g>
        <g opacity={L(g, [tt(4), tt(4) + 10], [0, 1])}><line x1={X0} y1={ya(fl)} x2={X1 + 40} y2={ya(fl)} stroke={K.azul} strokeWidth={2} strokeDasharray="8 8" /><Tx x={stall(fl) - 24} y={ya(fl) - 14} s={22} mono a="end" cor={K.azul}>41,000 FT · SPEED OF SOUND ≈ 570 KT</Tx></g>
        <g opacity={L(g, [tt(5), tt(5) + 10], [0, 1])}><line x1={stall(fl)} y1={ya(fl) + 30} x2={mach(fl)} y2={ya(fl) + 30} stroke="#fff" strokeWidth={3} /><Tx x={(stall(fl) + mach(fl)) / 2} y={ya(fl) + 70} s={26} mono a="middle">THE SAFE BAND</Tx></g>
        <Tx x={1856} y={52} s={17} mono a="end" cor={K.cinza} op={0.6}>CHART ILLUSTRATIVE · NOT TO SCALE</Tx>
      </Svg>
      <Painel x={1230} y={170} w={620} op={L(g, [tt(6), tt(6) + 10], [0, 1])}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: K.cinza }}>LEARJET 60 · MAX MACH (MMO)</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: K.branco, opacity: L(g, [tt(8), tt(8) + 10], [0, 1]) }}>0.81 <span style={{ color: K.vermelho }}>→ 0.78</span></div>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: K.cinza, opacity: L(g, [tt(8), tt(8) + 10], [0, 1]) }}>FL370–FL430 · BUFFET MARGIN</div>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: '#ffd23f', marginTop: 10, opacity: L(g, [tt(7), tt(7) + 10], [0, 1]) }}>WING ROOTS: LEARJET 23 (1960s) · SOURCE: AVIATION WEEK</div>
      </Painel></> },
  ]} />;
};

// 7. turbulência e gelo
const Turb: React.FC<{ f: number }> = ({ f }) => {
  const c = 'turbulencia', a = ini(c), z = fim(c), t4 = q(c, 4), t6 = q(c, 6), tn = q(c, 3, 'In a narrow');
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'g_banco', c0: cam(1.25, 0.5, 0.5), c1: cam(1.35, 0.52, 0.48),
      gr: (g) => { const largo = g < tn - a ? 1 : L(g, [tn - a, tn - a + 20], [1, 0.32]); const ag = Math.sin(g * 0.18) * 0.8 + Math.sin(g * 0.47) * 0.35; const cx = 960, w = 900 * largo;
        return <><Fundo op={0.5} lado="d" /><Svg>
          <Tx x={1830} y={150} s={56} a="end" op={pop(g, 2)}>+ <tspan fill="#ffd23f">TURBULENCE</tspan></Tx>
          <Tx x={1830} y={205} s={22} mono a="end" cor={K.cinza} op={L(g, [q(c, 1) - a, q(c, 1) - a + 10], [0, 1])}>"MODERATE": DEFINITE STRAIN AGAINST SEAT BELTS · FAA</Tx>
          <g opacity={L(g, [q(c, 2) - a, q(c, 2) - a + 10], [0, 1])}>
            <rect x={cx - 450} y={830} width={900} height={60} rx={6} fill="rgba(9,12,16,.8)" />
            <rect x={cx - 450} y={830} width={(900 - w) / 2} height={60} fill="rgba(255,90,79,.7)" /><rect x={cx + w / 2} y={830} width={(900 - w) / 2} height={60} fill="rgba(255,210,63,.7)" />
            <Tx x={cx - 440} y={925} s={22} mono cor={K.vermelho}>STALL</Tx><Tx x={cx + 440} y={925} s={22} mono a="end" cor="#ffd23f">MACH LIMIT</Tx>
            <line x1={cx + ag * w * 0.5} y1={815} x2={cx + ag * w * 0.5} y2={905} stroke="#fff" strokeWidth={6} />
            <Tx x={cx} y={800} s={32} a="middle" cor={K.laranja} op={L(g, [q(c, 3) - a, q(c, 3) - a + 10], [0, 1])}>{largo < 0.6 ? 'NARROW BAND: GUSTS REACH THE EDGES' : "WIDE BAND: GUSTS DON'T MATTER"}</Tx>
          </g></Svg></>; } },
    { de: t4, img: 'g_gelo', c0: cam(1.0, 0.5, 0.5), c1: cam(1.2, 0.5, 0.5),
      gr: (g) => <><Rotulo x={96} y={140} titulo="+ CLEAR ICE" sub="CHANGES THE SHAPE THAT MAKES LIFT" op={pop(g, 6)} acento={K.azul} />
        <Painel x={96} y={760} w={900} op={L(g, [t6 - t4, t6 - t4 + 10], [0, 1])} acento="#ffd23f"><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: K.branco }}>NTSB: WEATHER IS <span style={{ color: '#ffd23f' }}>"A MAJOR FOCUS"</span></div></Painel></> },
  ]} />;
};

// 8. Mach tuck (perfil de asa por cima da foto)
const Tuck: React.FC<{ f: number }> = ({ f }) => {
  const c = 'tuck', a = ini(c), z = fim(c);
  const g = f - a; const tt = (i: number) => q(c, i) - a;
  const choque = L(g, [tt(1), tt(2) + 30], [0.45, 0.82]), cl = L(g, [tt(2), tt(3)], [0.36, 0.62]);
  const ox = 160, oy = 600, cw = 900;
  const perfil = Array.from({ length: 61 }, (_, i) => { const x = i / 60; return [x, 5 * 0.12 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4)]; });
  const d = 'M' + perfil.map(([x, y]) => `${ox + x * cw},${oy - y * cw}`).join(' L') + ' L' + [...perfil].reverse().map(([x, y]) => `${ox + x * cw},${oy + y * cw * 0.6}`).join(' L') + 'Z';
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_voo2', c0: cam(1.1, 0.7, 0.5), c1: cam(1.3, 0.75, 0.5),
      gr: () => <><Escurece op={0.82} /><Svg>
        <g opacity={L(g, [tt(1), tt(1) + 10], [0, 1])}>
          <path d={d} fill="#d9dee3" stroke="#fff" strokeWidth={2} />
          <line x1={ox + choque * cw} y1={oy - 90} x2={ox + choque * cw} y2={oy - 330} stroke="#ffd23f" strokeWidth={6} /><Tx x={ox + choque * cw} y={oy - 350} s={28} a="middle" cor="#ffd23f">SHOCK WAVE</Tx>
          <g opacity={L(g, [tt(2), tt(2) + 10], [0, 1])}><Seta x1={ox + cl * cw} y1={oy + 120} x2={ox + cl * cw} y2={oy - 60} cor={K.verde} w={9} /><Tx x={ox + cl * cw} y={oy + 165} s={28} a="middle" cor={K.verde}>CENTER OF LIFT</Tx></g>
          <g opacity={L(g, [tt(3), tt(3) + 10], [0, 1])}><path d={`M${ox + 0.4 * cw - 18},${oy + 60} l18,-30 l18,30 z`} fill={K.laranja} /><Tx x={ox + 0.4 * cw} y={oy + 230} s={22} mono a="middle" cor={K.laranja}>BALANCE POINT</Tx></g>
        </g>
        <Tx x={110} y={930} s={50} op={L(g, [tt(5), tt(5) + 10], [0, 1])}>NOSE DOWN → <tspan fill="#ffd23f">FASTER</tspan> → <tspan fill={K.vermelho}>MORE TUCK</tspan></Tx>
        <Tx x={1856} y={52} s={17} mono a="end" cor={K.cinza} op={0.6}>ILLUSTRATION · NOT TO SCALE</Tx>
      </Svg>
      <Rotulo x={96} y={110} titulo="MACH TUCK" sub="THE NOSE DROPS ON ITS OWN" op={pop(g, 4)} />
      <Painel x={1240} y={180} w={600} op={L(g, [tt(6), tt(6) + 10], [0, 1])} acento={K.verde}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.verde }}>MACH TRIM</div><div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: K.cinza }}>AUTO NOSE-UP TRIM AS SPEED BUILDS</div></Painel>
      <Rotulo x={1830} y={420} titulo="ON THIS FLIGHT? NOT YET KNOWN" op={L(g, [tt(7), tt(7) + 10], [0, 1])} acento="#ffd23f" lado="d" /></> },
  ]} />;
};

// 9. números
const Numeros: React.FC<{ f: number }> = ({ f }) => {
  const c = 'numeros', a = ini(c), z = fim(c), t4 = q(c, 4);
  const g0 = f - a, tt = (i: number) => q(c, i) - a;
  const vs = L(g0, [tt(1), tt(1) + 15, tt(2), tt(2) + 15, tt(3), tt(3) + 15], [0, 10000, 10000, 20000, 20000, 22000]);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'g_mergulho', c0: cam(1.1, 0.4, 0.5), c1: cam(1.35, 0.35, 0.55),
      gr: (g) => <><Fundo op={0.6} lado="d" />
        <Mostrador x={1560} y={400} v={vs} max={25000} un="FT / MIN" titulo="DESCENT" op={L(g, [tt(1), tt(1) + 8], [0, 1])} red={20000} />
        <Rotulo x={1830} y={600} titulo="+ OVERSPEED" op={L(g, [q(c, 2, 'overspeed') - a, q(c, 2, 'overspeed') - a + 8], [0, 1])} acento="#ffd23f" lado="d" />
        <Rotulo x={1830} y={690} titulo="+ 60° BANK" op={L(g, [q(c, 3, 'sixty degree') - a, q(c, 3, 'sixty degree') - a + 8], [0, 1])} acento={K.vermelho} lado="d" />
        <Rotulo x={96} y={110} titulo="CREW-REPORTED DESCENT RATES" sub="NTSB · ATC AUDIO" op={pop(g, 2)} /></> },
    { de: t4, img: 'g_mergulho', c0: cam(1.35, 0.35, 0.55), c1: cam(1.5, 0.3, 0.6),
      gr: (g) => <><Escurece op={0.5} /><Numero x={960} y={300} a="center" v="≈ 250 MPH" op={jan(g, 4, tt(6) - (t4 - a))} tam={170} /><Manchete txt={<span style={{ fontFamily: MONO, fontSize: 34, letterSpacing: 6, color: K.cinza }}>STRAIGHT DOWN · VERTICAL ONLY</span>} op={jan(g, 10, tt(6) - (t4 - a))} y={540} />
        <Numero x={960} y={300} a="center" v="27,000 FT / ~1 MIN" op={L(g, [tt(6) - (t4 - a), tt(6) - (t4 - a) + 10], [0, 1])} tam={120} cor={K.branco} />
        <Manchete txt={<span style={{ fontFamily: MONO, fontSize: 34, letterSpacing: 6, color: '#ffd23f' }}>≈ 300 MPH AVERAGE, STRAIGHT DOWN</span>} op={L(g, [tt(6) - (t4 - a) + 6, tt(6) - (t4 - a) + 16], [0, 1])} y={500} /></> },
  ]} />;
};

// 10. inclinação: vetor de sustentação sobre a reconstrução de frente
const Banco: React.FC<{ f: number }> = ({ f }) => {
  const c = 'banco', a = ini(c), z = fim(c); const g0 = f - a, tt = (i: number) => q(c, i) - a;
  const ang = Math.PI / 3; const cx = 960, cy = 560, Lv = 300;
  // o avião da imagem está rolado com a asa esquerda (tela) para cima: sustentação aponta para cima-direita
  const lx = cx + Math.sin(ang) * Lv, ly = cy - Math.cos(ang) * Lv;
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'g_banco', c0: cam(1.0, 0.5, 0.5), c1: cam(1.12, 0.52, 0.5),
      gr: () => <><Svg>
        <g opacity={L(g0, [tt(1), tt(1) + 10], [0, 1])}><Seta x1={cx} y1={cy} x2={lx} y2={ly} cor={K.verde} w={10} /><Tx x={lx + 20} y={ly} s={36} cor={K.verde}>LIFT</Tx></g>
        <g opacity={L(g0, [tt(2) + 10, tt(2) + 20], [0, 1])}><line x1={cx} y1={cy} x2={cx} y2={cy - Math.cos(ang) * Lv} stroke="#fff" strokeWidth={7} strokeDasharray="14 9" /><Tx x={cx - 20} y={cy - Math.cos(ang) * Lv - 18} s={36} a="end">UP: 50%</Tx></g>
      </Svg>
      <Rotulo x={96} y={110} titulo="60° BANK" sub="A WING LIFTS AT A RIGHT ANGLE TO ITSELF" op={pop(g0, 2)} />
      <Numero x={1830} y={640} a="right" v="2 G" op={L(g0, [tt(3), tt(3) + 10], [0, 1])} cor="#ffd23f" tam={150} />
      <Painel x={96} y={760} w={760} op={L(g0, [tt(4), tt(4) + 10], [0, 1])} acento={K.vermelho}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: K.vermelho }}>PULL → TIGHTER TURN</div>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.branco, marginTop: 8, opacity: L(g0, [tt(5), tt(5) + 10], [0, 1]) }}>1) ROLL LEVEL  2) THEN PULL</div>
      </Painel></> },
  ]} />;
};

// 11. cargas
const Carga: React.FC<{ f: number }> = ({ f }) => {
  const c = 'carga', a = ini(c), z = fim(c); const g0 = f - a, tt = (i: number) => q(c, i) - a;
  const b1 = L(g0, [tt(1), tt(1) + 20], [0, 1]), b2 = L(g0, [tt(2), tt(2) + 30], [0, 1]); const bx = 200, by = 860, H = 120;
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'lj60_expo', c0: cam(1.0, 0.55, 0.5), c1: cam(1.15, 0.65, 0.45),
      gr: () => <><Fundo op={0.8} /><Svg>
        <Tx x={110} y={150} s={56} op={pop(g0, 2)}>AIR FORCE ∝ <tspan fill={K.laranja}>SPEED²</tspan></Tx>
        <g opacity={b1}><rect x={bx} y={by - H * b1} width={120} height={H * b1} fill={K.cinza} rx={4} /><Tx x={bx + 60} y={by + 40} s={24} mono a="middle">1× SPEED</Tx><Tx x={bx + 60} y={by - H - 14} s={34} a="middle">1×</Tx>
          <rect x={bx + 260} y={by - 4 * H * b2} width={120} height={4 * H * b2} fill={K.vermelho} rx={4} /><Tx x={bx + 320} y={by + 40} s={24} mono a="middle" op={b2}>2× SPEED</Tx><Tx x={bx + 320} y={by - 4 * H * b2 - 14} s={40} a="middle" cor={K.vermelho} op={b2}>4× FORCE</Tx></g>
      </Svg>
      <Painel x={1150} y={220} w={680} op={L(g0, [tt(5), tt(5) + 10], [0, 1])} acento="#ffd23f">
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: K.cinza }}>TRANSPORT-CATEGORY DESIGN · 14 CFR 25</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: K.branco }}>2.5 G <span style={{ fontSize: 30, color: K.cinza }}>LIMIT</span></div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: '#ffd23f' }}>+50% MARGIN</div>
      </Painel>
      <Rotulo x={1830} y={640} titulo="THE TAIL CARRIES A BIG SHARE" op={L(g0, [tt(6), tt(6) + 10], [0, 1])} acento={K.vermelho} lado="d" />
      <Painel x={700} y={880} w={1100} op={L(g0, [tt(4), tt(4) + 10], [0, 1]) * L(g0, [tt(5), tt(5) + 10], [1, 0])}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: K.branco }}>TOO GENTLE: <span style={{ color: K.vermelho }}>GROUND</span> · TOO HARD: <span style={{ color: K.vermelho }}>STRUCTURE</span></div></Painel></> },
  ]} />;
};

// 12. flutter
const Flutter: React.FC<{ f: number }> = ({ f }) => {
  const c = 'flutter', a = ini(c), z = fim(c); const g0 = f - a, tt = (i: number) => q(c, i) - a;
  const ox = 1060, oy = 600, W = 760;
  const onda = Array.from({ length: 180 }, (_, i) => { const t = i / 179; const k = g0 < tt(3) ? 0.25 : Math.min(1, 0.25 * Math.exp(t * 3 * L(g0, [tt(3), tt(4) + 30], [0.2, 1]))); return `${ox + t * W},${oy - Math.sin(t * 40 - g0 * 0.3) * 110 * k}`; }).join(' ');
  const treme = g0 >= tt(3) ? Math.sin(g0 * 1.6) * Math.min(6, 0.3 * Math.exp((g0 - tt(3)) / 60)) : 0;
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'g_cauda', c0: cam(1.1, 0.45, 0.4), c1: cam(1.3, 0.42, 0.35),
      gr: () => <><Fundo op={0.55} lado="d" /><Rotulo x={96} y={110} titulo="FLUTTER" sub="WHEN AIR FEEDS A VIBRATION" op={pop(g0, tt(1))} />
        <Rotulo x={96} y={250} titulo="EVERY STRUCTURE HAS A NATURAL FREQUENCY" op={L(g0, [tt(2), tt(2) + 10], [0, 1])} acento={K.azul} />
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${treme}px)` }}><Svg><g opacity={L(g0, [tt(3), tt(3) + 10], [0, 1])}>
          <rect x={ox - 30} y={oy - 190} width={W + 60} height={380} rx={8} fill="rgba(9,12,16,.75)" />
          <polyline points={onda} fill="none" stroke={K.vermelho} strokeWidth={5} /><Tx x={ox} y={oy - 150} s={22} mono cor={K.cinza}>AMPLITUDE GROWS EVERY CYCLE</Tx></g></Svg></div>
        <Painel x={96} y={760} w={820} op={L(g0, [tt(5), tt(5) + 10], [0, 1])} acento={K.vermelho}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.branco }}>1959 · 1960: <span style={{ color: K.vermelho }}>2 LOCKHEED ELECTRAS</span></div></Painel>
        <Rotulo x={96} y={370} titulo="CERTIFIED FLUTTER-FREE BEYOND MAX DIVE SPEED" op={L(g0, [tt(6), tt(6) + 10], [0, 1])} acento={K.verde} />
        <Rotulo x={1830} y={150} titulo="PAST THAT SPEED? DAMAGED BEFORE?" sub="OPEN QUESTIONS" op={L(g0, [tt(7), tt(7) + 10], [0, 1])} acento="#ffd23f" lado="d" /></> },
  ]} />;
};

// 13. virada 2: a distância
const Virada2: React.FC<{ f: number }> = ({ f }) => {
  const c = 'virada2', a = ini(c), z = fim(c), t1 = q(c, 1), t4 = q(c, 4), t7 = q(c, 7), t8 = q(c, 8), t9 = q(c, 9);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_voo2', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.92} /><Destrocos g={g - (t1 - a)} cx={620} cy={560} />
        <Rotulo x={96} y={110} titulo="THE STRANGEST CLUE: DISTANCE" op={pop(g, 2)} />
        <Cartao img="ntsb_campo" x={1440} y={230} w={380} op={pop(g, q(c, 3) - a)} g={g} legenda="NTSB investigator at the impact site" fonte="NTSB · PUBLIC DOMAIN" /></> },
    { de: t4, img: 'g_mergulho', c0: cam(1.0, 0.5, 0.5), c1: cam(1.15, 0.5, 0.45),
      gr: (g) => { const X0 = 200, Y0 = 900; const tt = (i: number) => q(c, i) - t4;
        const leve = (h: number, cor: string, off: number) => { const n = Math.max(2, Math.floor(L(g, [tt(5) + off, tt(6) + 60 + off], [2, 60]))); return <polyline points={Array.from({ length: n }, (_, i) => `${X0 + 120 + i * 18 + Math.sin(i / 3) * 8},${Y0 - h + i * (h / 60)}`).join(' ')} fill="none" stroke={cor} strokeWidth={6} strokeDasharray="12 8" />; };
        return <><Escurece op={0.72} /><Svg>
          <line x1={X0} y1={Y0} x2={1800} y2={Y0} stroke={K.cinza} strokeWidth={3} /><Tx x={1800} y={Y0 + 44} s={22} mono a="end" cor={K.cinza}>DISTANCE →</Tx>
          <g opacity={pop(g, 4)}><polyline points={Array.from({ length: 30 }, (_, i) => `${X0 + 80 + i * 4},${Y0 - 600 + i * 20}`).join(' ')} fill="none" stroke="#fff" strokeWidth={8} /><Tx x={X0 + 210} y={Y0 - 560} s={32}>HEAVY JET: ALMOST STRAIGHT DOWN</Tx></g>
          <g opacity={L(g, [tt(5), tt(5) + 10], [0, 1])}>{leve(560, K.vermelho, 0)}{leve(400, '#ff9a8a', 20)}<Tx x={980} y={Y0 - 330} s={32} cor={K.vermelho}>LIGHT TAIL PIECE: SLOWS, TUMBLES, DRIFTS</Tx></g>
          <Tx x={980} y={Y0 - 260} s={34} cor="#ffd23f" op={L(g, [tt(6), tt(6) + 10], [0, 1])}>HIGHER SEPARATION → FARTHER DRIFT</Tx>
          {Array.from({ length: 5 }, (_, i) => <Seta key={i} x1={300 + ((g * 6 + i * 300) % 1400)} y1={300 + i * 40} x2={380 + ((g * 6 + i * 300) % 1400)} y2={300 + i * 40} cor={K.azul} w={4} op={0.6} />)}
          <Tx x={1856} y={52} s={17} mono a="end" cor={K.cinza} op={0.6}>ILLUSTRATION · NOT TO SCALE</Tx>
        </Svg></>; } },
    { de: t7, img: 'n722_voo2', c0: cam(1.0, 0.5, 0.5), c1: cam(1.0, 0.5, 0.5),
      gr: (g) => <><Escurece op={0.92} /><Destrocos g={g + 90} cx={620} cy={560} spread={L(g, [q(c, 7, 'two and a half') - t7, q(c, 7, 'two and a half') - t7 + 12], [0, 1])} vento={L(g, [t8 - t7, t8 - t7 + 12], [0, 1])} />
        <Painel x={1240} y={300} w={600} op={L(g, [t8 - t7, t8 - t7 + 10], [0, 1])}><div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: K.cinza }}>WIND DATA + RADAR TRACK</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: K.branco }}>→ WHEN EACH <span style={{ color: K.laranja }}>PIECE LEFT</span></div></Painel>
        <Painel x={1240} y={620} w={600} op={L(g, [t9 - t7, t9 - t7 + 10], [0, 1])} acento={K.verde}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: K.verde }}>CAUSE</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.branco }}>OR</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: K.vermelho }}>RESULT?</div></Painel></> },
  ]} />;
};

// 14. gravador (fotos reais do NTSB)
const Caixa: React.FC<{ f: number }> = ({ f }) => {
  const c = 'caixa', a = ini(c), z = fim(c), t1 = q(c, 1), t3 = q(c, 3);
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'cvr_campo', c0: cam(1.0, 0.5, 0.45), c1: cam(1.15, 0.5, 0.4),
      gr: (g) => <Rotulo x={96} y={110} titulo="COCKPIT VOICE RECORDER" sub="RECOVERED AT THE IMPACT SITE" op={pop(g, 4)} /> },
    { de: t1, img: 'cvr_lab3', c0: cam(1.0, 0.5, 0.5), c1: cam(1.2, 0.5, 0.55),
      gr: (g) => <Rotulo x={96} y={110} titulo="NTSB LAB · WASHINGTON, D.C." op={pop(g, 4)} acento={K.azul} /> },
    { de: t3, img: 'cvr_lab4', c0: cam(1.0, 0.5, 0.5), c1: cam(1.15, 0.45, 0.5),
      gr: (g) => <><Fundo op={0.6} lado="d" /><Painel x={1180} y={640} w={660} op={pop(g, 4)}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: K.cinza }}>PRELIMINARY REPORT</div>
        <Linha ok={true} t="FACTS" o={1} /><Linha ok={false} t="NO CAUSE" o={L(g, [8, 18], [0, 1])} />
      </Painel></> },
  ]} />;
};

// 15. fecho
const Fecho: React.FC<{ f: number }> = ({ f }) => {
  const c = 'fecho', a = ini(c), z = fim(c); const g0 = f - a, tt = (i: number) => q(c, i) - a;
  const itens = ['NEAR THE TOP OF ITS RANGE', 'NARROW SPEED BAND · ICE · TURBULENCE', '22,000 FT/MIN DIVE', 'TAIL BREAKING UP BEFORE IMPACT'];
  return <Planos f={f} fimCena={z} planos={[
    { de: a, img: 'n722_voo1', c0: cam(1.1, 0.6, 0.5), c1: cam(1.3, 0.65, 0.5),
      gr: () => <><Fundo op={0.8} />
        <div style={{ position: 'absolute', left: 96, top: 140, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: K.cinza, opacity: pop(g0, 2) }}>WHAT THE EVIDENCE SAYS SO FAR</div>
        <div style={{ position: 'absolute', left: 96, top: 190 }}>{itens.map((t, i) => <Linha key={t} ok={null} t={`${i + 1}. ${t}`} o={L(g0, [tt(i + 1), tt(i + 1) + 10], [0, 1])} />)}</div>
        <Rotulo x={96} y={560} titulo="WHAT CAME FIRST? STILL OPEN." op={L(g0, [tt(4), tt(4) + 10], [0, 1])} acento="#ffd23f" />
        <div style={{ position: 'absolute', left: 96, top: 720, opacity: L(g0, [tt(5), tt(5) + 10], [0, 1]), display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ background: '#cc0000', borderRadius: 40, padding: '14px 40px', fontFamily: SANS, fontWeight: 900, fontSize: 34, color: '#fff' }}>SUBSCRIBE</div>
          <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.cinza }}>FOR THE REPORT BREAKDOWN</div></div></> },
  ]} />;
};

// 16. final → SR-71
const Final: React.FC<{ f: number }> = ({ f }) => {
  const c = 'final', a = ini(c), z = fim(c);
  return <Planos f={f} fimCena={z + 20} planos={[
    { de: a, img: 'sr71', c0: cam(1.0, 0.5, 0.5), c1: cam(1.1, 0.5, 0.5),
      gr: (g) => <><AbsoluteFill style={{ background: 'rgba(5,7,10,.6)', opacity: L(g, [0, 15], [0, 1]) }} />
        <div style={{ position: 'absolute', top: 330, width: 1920, textAlign: 'center', opacity: pop(g, 8) }}>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: K.laranja }}>NEXT ON CROSSWIND</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: K.branco, letterSpacing: -3, lineHeight: 1.05, marginTop: 18 }}>THE JET BUILT<br /><span style={{ color: K.vermelho }}>TO LEAK</span></div>
        </div></> },
  ]} />;
};

const CENAS: Record<string, React.FC<{ f: number }>> = { gancho: Gancho, aposta: Aposta, rota: Rota, profundor: Profundor, virada1: Virada1, corner: Corner, turbulencia: Turb, tuck: Tuck, numeros: Numeros, banco: Banco, carga: Carga, flutter: Flutter, virada2: Virada2, caixa: Caixa, fecho: Fecho, final: Final };

// ---------- legenda (mesma do canal, acabamento mais limpo) ----------
const DEST = ['Learjet', 'NTSB', 'elevator', 'tail', 'coffin', 'corner', 'tuck', 'trim', 'flutter', 'Mayday', 'ice', 'turbulence', 'stall', 'overspeed', 'physics', 'recorder', 'dive', 'subscribe', 'miles', 'cause', 'result', 'J58', 'JP-7', 'TEB', 'Triethylborane', 'torque', 'nailhead', 'Kurtis', 'gear', 'gearbox', 'belt', 'shaft', 'redline', 'green', 'flash', 'rod', 'Chevy', 'leak', 'subscribe', 'A-10', 'weight', 'horsepower', 'Kelly', 'Johnson', 'SR-71', 'Blackbird', 'Buick', 'Buicks', 'V8s', 'V8', 'mufflers', 'Flames', 'start', 'starter', 'compressor', 'turbine', 'APU', 'push', 'decision', 'Mach'];
const ESCRITA: [RegExp, string][] = [[/Learjet sixty/g, 'Learjet 60'], [/Learjet twenty three/g, 'Learjet 23'], [/N T S B/g, 'NTSB'], [/twenty seven thousand feet/g, '27,000 feet'], [/twenty two thousand feet/g, '22,000 feet'], [/ten thousand feet/g, '10,000 feet'], [/Then twenty thousand/g, 'Then 20,000'], [/forty one thousand feet/g, '41,000 feet'], [/five hundred and seventy knots/g, '570 knots'], [/thirty seven and forty three thousand feet/g, '37,000 and 43,000 feet'], [/point eight one/g, '0.81'], [/point seven eight/g, '0.78'], [/nineteen sixties/g, '1960s'], [/two hundred and fifty miles per hour/g, '250 mph'], [/three hundred miles per hour/g, '300 mph'], [/sixty degree/g, '60-degree'], [/two and a half G/g, '2.5 G'], [/fifty percent/g, '50%'], [/nineteen fifty nine and nineteen sixty/g, '1959 and 1960'], [/one point three and three point eight miles/g, '1.3 and 3.8 miles'], [/two and a half miles/g, '2.5 miles'], [/T tail/g, 'T-tail'], [/nose up/g, 'nose-up'], [/flutter free/g, 'flutter-free'], [/Two G/g, '2 G'], [/November first/g, 'November 1']];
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

export const CW06DOC_FRAMES = Math.ceil((tempos as any).total * 30);
export const Crosswind06Doc: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.max(0, BL.findIndex((b) => f < Math.round(b.fim * 30)));
  const b = BL[k]; const Comp = CENAS[b.cena];
  const a = Math.round(b.ini * 30), z = Math.round(b.fim * 30);
  const veu = Math.max(k ? L(f, [a, a + 8], [1, 0]) : 0, L(f, [z - 8, z], [0, 1]));
  return (
    <AbsoluteFill style={{ background: '#05070a', overflow: 'hidden' }}>
      {Comp ? <Comp f={f} /> : null}
      <AbsoluteFill style={{ background: '#05070a', opacity: veu * 0.85 }} />
      {/* acabamento de cinema: vinheta, tom e grão */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,.5) 100%)' }} />
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: 'overlay' }}><Img src={staticFile(`fx/grain${f % 4}.png`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></AbsoluteFill>
      <Legenda f={f} />
      <AbsoluteFill style={{ background: '#000', opacity: L(f, [0, 10], [1, 0]) }} />
    </AbsoluteFill>
  );
};
