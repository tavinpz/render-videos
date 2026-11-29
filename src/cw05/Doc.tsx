import React from 'react';
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/800.css';
import tempos from '../../public/cw05/tempos.json';

// ======================= Crosswind #05 v2 · padrão documentário de TV =======================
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
  gA_c: { w: 1920, h: 1079, fonte: 'RECONSTRUCTION' }, gB_c: { w: 1920, h: 1080, fonte: 'RECONSTRUCTION' }, gC_c: { w: 1920, h: 1080, fonte: 'RECONSTRUCTION' },
  ia_apu: { w: 1920, h: 1080, fonte: 'ILLUSTRATION' }, ia_caca: { w: 1920, h: 1080, fonte: 'ILLUSTRATION' }, ia_corte: { w: 1920, h: 1080, fonte: 'ILLUSTRATION · GENERIC TURBOJET' },
  nasa_decolagem: { w: 1920, h: 1545, fonte: 'ARCHIVE · NASA' }, nasa_pos_combustor: { w: 1920, h: 1536, fonte: 'ARCHIVE · NASA' }, nasa_rampa_vapor: { w: 1920, h: 1536, fonte: 'ARCHIVE · NASA' },
  nasa_tanker: { w: 1920, h: 1540, fonte: 'ARCHIVE · NASA' }, nasa_topo: { w: 1920, h: 1546, fonte: 'ARCHIVE · NASA' }, nasa_voo_lado: { w: 1920, h: 1536, fonte: 'ARCHIVE · NASA' },
  usaf_carrinho: { w: 1920, h: 1230, fonte: 'ARCHIVE · U.S. AIR FORCE · AG330 START CART' },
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
    const c: Cam = { z: p.c0.z + (p.c1.z - p.c0.z) * pr, x: p.c0.x + (p.c1.x - p.c0.x) * pr, y: p.c0.y + (p.c1.y - p.c0.y) * pr };
    const { S, tx, ty } = camera(p.img, c); const { w, h } = IM[p.img];
    const P: Pt = (nx, ny) => [tx + nx * w * S, ty + ny * h * S];
    const g = f - p.de;
    return (
      <AbsoluteFill key={i} style={{ opacity: op }}>
        <div style={{ position: 'absolute', left: tx, top: ty, width: w * S, height: h * S }}>
          <Img src={staticFile(`cw05/img/${p.img}.jpg`)} style={{ width: '100%', height: '100%', filter: 'contrast(1.08) saturate(1.06)' }} />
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
// 1. gancho
const Gancho: React.FC<{ f: number }> = ({ f }) => {
  const c = 'gancho', a = ini(c), z = fim(c);
  const t1 = q(c, 1), t1v8 = q(c, 1, 'carrying'), t2 = q(c, 2), t2f = q(c, 2, 'Flames'), t3 = q(c, 3), t4 = q(c, 4), t4c = q(c, 4, "couldn't"), t4r = q(c, 4, 'reason');
  const planos: Plano[] = [
    { de: a, img: 'nasa_pos_combustor', c0: { z: 1.05, x: 0.5, y: 0.5 }, c1: { z: 1.2, x: 0.55, y: 0.5 },
      gr: (g) => <>
        <Rotulo x={96} y={820} titulo="LOCKHEED SR-71 BLACKBIRD" sub="THE FASTEST JET EVER BUILT" op={jan(g, 10, t1 - a)} />
        <Numero x={1840} y={110} v="MACH 3.2" op={jan(g, q(c, 0, 'More than') - a, t1 - a)} a="right" tam={120} cor={K.laranja} />
      </> },
    { de: t1, img: 'gA_c', c0: { z: 1.0, x: 0.5, y: 0.5 }, c1: { z: 1.12, x: 0.62, y: 0.55 },
      fx: (g, P) => <Fogo g={g} x={P(0.84, 0.58)[0]} y={P(0.84, 0.58)[1]} r={70} dir={0} forca={0.55} semente="ga" /> },
    { de: t1v8, img: 'usaf_carrinho', c0: { z: 1.0, x: 0.5, y: 0.5 }, c1: { z: 1.25, x: 0.57, y: 0.52 },
      gr: (g, P) => <Chamada p={P(0.57, 0.53)} para={[1250, 250]} titulo="2 × BUICK V8" sub="FROM A 1960s MUSCLE CAR" op={L(g, [14, 34], [0, 1])} /> },
    { de: t2, img: 'gC_c', c0: { z: 1.05, x: 0.45, y: 0.6 }, c1: { z: 1.3, x: 0.5, y: 0.64 }, flash: true,
      fx: (g, P) => <><Fogo g={g} x={P(0.47, 0.63)[0]} y={P(0.47, 0.63)[1]} r={95} dir={Math.PI} forca={1} semente="gc1" /><Fogo g={g + 9} x={P(0.5, 0.69)[0]} y={P(0.5, 0.69)[1]} r={70} dir={Math.PI * 0.95} forca={0.9} semente="gc2" /></>,
      gr: (g) => <>
        <Rotulo x={96} y={120} titulo="NO MUFFLERS" op={jan(g, 4, t2f - t2 + 4)} acento={K.vermelho} />
        <Rotulo x={96} y={120} titulo="OPEN HEADERS · FLAMES" op={jan(g, t2f - t2, t3 - t2 + 6)} />
        <Mostrador x={1680} y={260} v={L(g, [0, 50], [900, 4800]) + 30 * Math.sin(g / 2)} max={6000} red={4900} un="RPM" titulo="BUICKS" op={jan(g, 6, t3 - t2 + 6)} />
      </> },
    { de: t3, img: 'gA_c', c0: { z: 1.35, x: 0.66, y: 0.55 }, c1: { z: 1.15, x: 0.55, y: 0.52 },
      fx: (g, P) => <Fogo g={g} x={P(0.84, 0.58)[0]} y={P(0.84, 0.58)[1]} r={80} dir={0} forca={0.7} semente="gd" />,
      gr: (g) => <Manchete txt={<>THE <span style={{ color: K.laranja }}>ONLY</span> WAY IT STARTS</>} op={jan(g, 10, t4 - t3 + 4)} y={120} tam={88} /> },
    { de: t4, img: 'nasa_topo', c0: { z: 1.0, x: 0.5, y: 0.45 }, c1: { z: 1.15, x: 0.5, y: 0.4 },
      gr: (g) => <>
        <Manchete txt="OUTRUNS MISSILES" op={jan(g, 6, t4r - t4 + 6)} y={120} tam={92} />
        <Manchete txt={<>CAN'T <span style={{ color: K.vermelho }}>START ITSELF</span></>} op={jan(g, t4c - t4, t4r - t4 + 6)} y={230} tam={92} />
      </> },
    { de: t4r + 10, img: 'nasa_rampa_vapor', c0: { z: 1.2, x: 0.6, y: 0.5 }, c1: { z: 1.35, x: 0.62, y: 0.5 },
      gr: (g) => <Manchete txt={<span style={{ color: K.laranja }}>WHY?</span>} op={pop(g, 6)} y={380} tam={190} /> },
  ];
  return <Planos f={f} planos={planos} fimCena={z} />;
};

// 2. título
const Titulo: React.FC<{ f: number }> = ({ f }) => {
  const a = ini('titulo'), z = fim('titulo'), g = f - a, s = pop(g, 4);
  return (
    <AbsoluteFill>
      <Planos f={f} fimCena={z} planos={[{ de: a, img: 'nasa_voo_lado', c0: { z: 1.0, x: 0.5, y: 0.5 }, c1: { z: 1.12, x: 0.52, y: 0.5 } }]} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,.35) 100%)' }} />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 120, opacity: s }}>
        <div style={{ fontFamily: MONO, color: K.laranja, fontSize: 26, letterSpacing: 14 }}>CROSSWIND</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, color: K.branco, fontSize: 96, letterSpacing: -3, textAlign: 'center', lineHeight: 1, marginTop: 14, textShadow: '0 10px 50px rgba(0,0,0,.8)' }}>WHY THE SR-71 NEEDED<br />TWO BUICK V8s</div>
        <div style={{ height: 5, width: 720 * L(g, [10, 40], [0, 1]), background: K.laranja, marginTop: 24 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 3. como um jato liga
const Normal: React.FC<{ f: number }> = ({ f }) => {
  const c = 'normal', a = ini(c), z = fim(c);
  const t1 = q(c, 1), t2 = q(c, 2), tFuel = q(c, 2, 'add fuel'), tTurb = q(c, 2, 'spin the turbine'), t3 = q(c, 3), tApu = q(c, 3, 'A P U'), t4 = q(c, 4), t5 = q(c, 5), tDec = q(c, 5, 'decision');
  const planos: Plano[] = [
    { de: a, img: 'ia_corte', c0: { z: 1.0, x: 0.5, y: 0.5 }, c1: { z: 1.05, x: 0.5, y: 0.5 },
      gr: (g) => <Manchete txt={<>HOW DOES A JET <span style={{ color: K.laranja }}>START?</span></>} op={jan(g, 4, t1 - a + 4)} y={80} tam={84} /> },
    { de: t1, img: 'ia_corte', c0: { z: 1.35, x: 0.3, y: 0.48 }, c1: { z: 1.5, x: 0.32, y: 0.47 },
      fx: (g, P) => <Ar g={g} x0={P(0.04, 0)[0]} x1={P(0.46, 0)[0]} y0={P(0, 0.3)[1]} y1={P(0, 0.6)[1]} vel={L(g, [0, 60], [0.2, 1])} op={L(g, [6, 20], [0, 1])} />,
      gr: (g, P) => <>
        <Chamada p={P(0.3, 0.33)} para={[1180, 170]} titulo="COMPRESSOR" sub="MUST ALREADY BE SPINNING" op={L(g, [10, 30], [0, 1])} acento={K.azul} />
        <Passos x={96} y={720} f={g} op={1} itens={[{ n: '1', t: 'SPIN THE COMPRESSOR', ini: 20, cor: K.azul }]} />
      </> },
    { de: t2, img: 'ia_corte', c0: { z: 1.3, x: 0.6, y: 0.47 }, c1: { z: 1.4, x: 0.66, y: 0.47 },
      fx: (g, P) => <>
        <Ar g={g + 400} x0={P(0.1, 0)[0]} x1={P(0.82, 0)[0]} y0={P(0, 0.33)[1]} y1={P(0, 0.56)[1]} quente={L(g, [tFuel - t2, tFuel - t2 + 20], [0, 1])} />
        <Brilho x={P(0.55, 0.45)[0]} y={P(0.55, 0.45)[1]} r={160} cor="#ff7a2a" op={L(g, [tFuel - t2 + 10, tFuel - t2 + 30], [0, 0.9]) * (0.85 + 0.15 * Math.sin(g / 2))} />
      </>,
      gr: (g, P) => <>
        <Passos x={96} y={600} f={g} op={1} itens={[{ n: '1', t: 'SPIN THE COMPRESSOR', ini: -20, cor: K.azul }, { n: '2', t: 'ADD FUEL · LIGHT IT', ini: tFuel - t2, cor: K.laranja }, { n: '3', t: 'TURBINE KEEPS IT GOING', ini: tTurb - t2, cor: K.verde }]} />
        <Chamada p={P(0.75, 0.4)} para={[1500, 140]} titulo="TURBINE" sub="DRIVES THE COMPRESSOR" op={L(g, [tTurb - t2 + 6, tTurb - t2 + 26], [0, 1])} acento={K.verde} />
      </> },
    { de: t3, img: 'ia_corte', c0: { z: 1.05, x: 0.5, y: 0.5 }, c1: { z: 1.0, x: 0.5, y: 0.5 },
      gr: (g) => <Manchete txt={<>EVERY JET NEEDS <span style={{ color: K.laranja }}>A PUSH</span></>} op={jan(g, 6, tApu - t3 - 30)} y={90} tam={84} /> },
    { de: tApu - 30, img: 'ia_apu', c0: { z: 1.05, x: 0.55, y: 0.4 }, c1: { z: 1.3, x: 0.62, y: 0.36 },
      fx: (g, P) => <Brilho x={P(0.63, 0.34)[0]} y={P(0.63, 0.34)[1]} r={60} cor="#ffd9a8" op={0.35 + 0.15 * Math.sin(g / 3)} />,
      gr: (g, P) => <Chamada p={P(0.63, 0.34)} para={[1300, 640]} titulo="APU" sub="SMALL ENGINE IN THE TAIL" op={L(g, [24, 44], [0, 1])} /> },
    { de: t4, img: 'ia_caca', c0: { z: 1.05, x: 0.45, y: 0.5 }, c1: { z: 1.2, x: 0.42, y: 0.45 },
      gr: (g) => <Rotulo x={96} y={820} titulo="FIGHTERS" sub="STARTER ON BOARD · PRESS A BUTTON" op={jan(g, 8)} /> },
    { de: t5, img: 'nasa_rampa_vapor', c0: { z: 1.1, x: 0.5, y: 0.55 }, c1: { z: 1.3, x: 0.58, y: 0.55 },
      gr: (g) => <Painel x={1180} y={180} w={640} op={L(g, [4, 16], [0, 1])} slide={40}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: K.cinza }}>WHERE THE PUSH COMES FROM</div>
        <Linha ok={true} t="AIRLINER · APU" o={1} />
        <Linha ok={true} t="FIGHTER · ON-BOARD STARTER" o={1} />
        <Linha ok={false} t="SR-71 · NOTHING" o={L(g, [14, 24], [0, 1])} />
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: K.laranja, marginTop: 18, opacity: L(g, [tDec - t5, tDec - t5 + 10], [0, 1]) }}>…ON PURPOSE</div>
      </Painel> },
  ];
  return <Planos f={f} planos={planos} fimCena={z} />;
};

const CENAS: Record<string, React.FC<{ f: number }>> = { gancho: Gancho, titulo: Titulo, normal: Normal };

// ---------- legenda (mesma do canal, acabamento mais limpo) ----------
const DEST = ['SR-71', 'Blackbird', 'Buick', 'Buicks', 'V8s', 'V8', 'mufflers', 'Flames', 'start', 'starter', 'compressor', 'turbine', 'APU', 'push', 'decision', 'Mach'];
const ESCRITA: [RegExp, string][] = [[/nineteen sixties/g, '1960s'], [/A P U/g, 'APU']];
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

export const CW05DOC_FRAMES = Math.ceil((tempos as any).total * 30);
export const Crosswind05Doc: React.FC = () => {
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
