import React, { createContext, useContext } from 'react';
import { interpolate, random } from 'remotion';
import { AB, W, H, CHAO, ip } from './Objetos';
import { Ben, Humor } from './Teste';
import { Neve } from './Auto';

// Cenários do lote 18–22/12/2026: cidade, sala, corredor, metrô e rua. Tudo SVG próprio.
// Ambiente (amb) = "<lugar>:<estado>", ex.: "wohn:nacht", "wohn:bruch", "flur", "ubahn", "strasse:asche".
const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const r = (k: string) => random(k);

type Ceu = { a: string; b: string; pred: string; pred2: string; jan: string };
const CEU: Record<string, Ceu> = {
  tag: { a: '#7fb4dc', b: '#dcebf2', pred: '#7f93a6', pred2: '#5f7386', jan: '#b9d4e6' },
  abend: { a: '#27406b', b: '#f2a765', pred: '#3a4763', pred2: '#252f48', jan: '#ffd98a' },
  nacht: { a: '#0a1226', b: '#23365a', pred: '#1b2740', pred2: '#111a2e', jan: '#ffd98a' },
  dunkel: { a: '#070c18', b: '#16233a', pred: '#101a2c', pred2: '#0a111e', jan: '#0d1626' },
  rot: { a: '#1d1016', b: '#c2461f', pred: '#2a171a', pred2: '#170d12', jan: '#26151a' },
  asche: { a: '#4b4740', b: '#8d8474', pred: '#57524a', pred2: '#3e3a35', jan: '#35322d' },
  schnee: { a: '#8ea3b8', b: '#e4ebf1', pred: '#8c9db0', pred2: '#6f8196', jan: '#a9b9c8' },
  gas: { a: '#6a6a2c', b: '#c7bb55', pred: '#7b7638', pred2: '#5a5629', jan: '#8f893f' },
};

export const DorfCtx = createContext(false);
// Cidade pequena: casas com telhado, igreja, morros
const Dorf: React.FC<{ f: number; c: Ceu; y: number; licht: number; schnee: number; ceu: string }> = ({ f, c, y, licht, schnee, ceu }) => {
  const hell = ceu === 'schnee' || ceu === 'tag';
  return (
    <g>
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-300 + i * 560} ${y + 40} Q${80 + i * 560} ${y - 250 - (i % 2) * 70} ${460 + i * 560} ${y + 40} Z`} fill={hell ? '#cfdae4' : c.pred} />)}
      {Array.from({ length: 40 }).map((_, i) => { const x = i * 50 - 20, h = 50 + r(`tr${i}`) * 60; return <path key={i} d={`M${x - 20} ${y - 10} L${x} ${y - 10 - h} L${x + 20} ${y - 10} Z`} fill={hell ? '#6f8791' : c.pred2} />; })}
      <g transform={`translate(1330 ${y + 30})`}><rect x={-36} y={-230} width={72} height={240} fill={hell ? '#b9a48c' : c.pred2} /><path d="M-48 -230 L0 -380 L48 -230 Z" fill={hell ? '#5c6f78' : c.pred} />{schnee > 0 && <path d="M-30 -286 L0 -380 L30 -286 Z" fill="#f4f8fb" opacity={0.9} />}<circle cx={0} cy={-180} r={18} fill={hell ? '#f3ead8' : c.pred} /></g>
      {Array.from({ length: 10 }).map((_, i) => {
        const x = i * 205 - 30 + r(`hx${i}`) * 40, w = 150 + r(`hw${i}`) * 34, h = 96 + r(`hh${i}`) * 34, yy = y + 62 + (i % 2) * 22, wand = hell ? ['#d9c7a8', '#c9b7b0', '#b9c4bd', '#d3b59a'][i % 4] : c.pred2;
        return <g key={`h${i}`}><rect x={x} y={yy - h} width={w} height={h + 60} fill={wand} /><path d={`M${x - 16} ${yy - h} L${x + w / 2} ${yy - h - 84} L${x + w + 16} ${yy - h} Z`} fill={hell ? '#8c4a3a' : '#0b121d'} />{schnee > 0 && <path d={`M${x - 20} ${yy - h + 4} L${x + w / 2} ${yy - h - 94} L${x + w + 20} ${yy - h + 4} L${x + w - 8} ${yy - h - 12} L${x + w / 2} ${yy - h - 62} L${x + 8} ${yy - h - 12} Z`} fill="#f4f8fb" opacity={hell ? 1 : 0.8} />}
          {[0.2, 0.6].map((q) => <rect key={q} x={x + w * q} y={yy - h + 28} width={32} height={36} fill={licht > 0 ? '#ffd98a' : hell ? '#5f7686' : '#0d1626'} opacity={licht > 0 ? 0.95 + 0.05 * Math.sin(f / 9 + i) : 0.9} />)}</g>;
      })}
    </g>
  );
};

// Skyline própria: prédios genéricos, uma torre fina ao fundo
export const Skyline: React.FC<{ f: number; ceu: string; y?: number; licht?: number; schnee?: number; nt?: boolean }> = ({ f, ceu, y = 700, licht = 1, schnee = 0, nt }) => {
  const c = CEU[ceu] || CEU.tag; const dorf = useContext(DorfCtx);
  return (
    <g>
      <defs><linearGradient id={`ceu_${ceu}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.a} /><stop offset="1" stopColor={c.b} /></linearGradient></defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#ceu_${ceu})`} />
      {(ceu === 'nacht' || ceu === 'dunkel') && Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={r(`st${i}`) * W} cy={r(`su${i}`) * 420} r={1.4 + r(`sr${i}`) * 1.8} fill="#fff" opacity={(ceu === 'dunkel' ? 0.9 : 0.45) * (0.6 + 0.4 * Math.sin(f / 20 + i))} />)}
      {ceu === 'tag' && [0, 1, 2].map((i) => <g key={i} transform={`translate(${((i * 760 + f * 0.5) % (W + 500)) - 250} ${120 + i * 70})`} opacity={0.8}><ellipse rx={150} ry={34} fill="#fff" /><ellipse cx={-50} cy={-24} rx={70} ry={38} fill="#fff" /><ellipse cx={40} cy={-30} rx={84} ry={44} fill="#fff" /></g>)}
      {dorf && <Dorf f={f} c={c} y={y} licht={licht} schnee={schnee} ceu={ceu} />}
      {!dorf && Array.from({ length: 22 }).map((_, i) => {
        const w = 70 + r(`aw${i}`) * 70, h = 120 + r(`ah${i}`) * 190, x = i * 92 - 40;
        return <g key={`a${i}`}><rect x={x} y={y - h} width={w} height={h + 400} fill={c.pred} />{schnee > 0 && <rect x={x - 4} y={y - h - 14 * schnee} width={w + 8} height={16 * schnee} rx={7} fill="#f4f8fb" />}</g>;
      })}
      {!nt && !dorf && <g><rect x={1356} y={y - 520} width={12} height={540} fill={c.pred} /><circle cx={1362} cy={y - 380} r={28} fill={c.pred} /><rect x={1359} y={y - 640} width={6} height={130} fill={c.pred} />{ceu === 'nacht' && licht > 0 && <circle cx={1362} cy={y - 636} r={6} fill="#ff4a36" opacity={0.5 + 0.5 * Math.sin(f / 8)} />}</g>}
      {!dorf && Array.from({ length: 13 }).map((_, i) => {
        const w = 130 + r(`bw${i}`) * 60, h = 70 + r(`bh${i}`) * 170, x = i * 158 - 60;
        return (
          <g key={`b${i}`}>
            <rect x={x} y={y - h + 50} width={w} height={h + 400} fill={c.pred2} />
            {schnee > 0 && <rect x={x - 5} y={y - h + 50 - 18 * schnee} width={w + 10} height={20 * schnee} rx={9} fill="#f4f8fb" />}
            {Array.from({ length: 12 }).map((__, j) => {
              const on = r(`bj${i}_${j}`) < 0.62 * licht;
              return <rect key={j} x={x + 18 + (j % 4) * (w - 36) / 4} y={y - h + 78 + Math.floor(j / 4) * 46} width={16} height={24} fill={on ? c.jan : c.pred} opacity={on ? 0.95 : 0.6} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

// Clarão e nuvem distante. t = quadros desde o clarão
export const Pilz: React.FC<{ t: number; x?: number; y?: number; s?: number }> = ({ t, x = 560, y = 700, s = 1 }) => {
  if (t < 0) return null;
  const c = ip(t, 0, 900, 0.35, 1), sobe = ip(t, 0, 700, 60, 430), quente = ip(t, 0, 420, 1, 0.22);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-sobe * 0.5} rx={520 * c} ry={380 * c} fill="#ff9a3a" opacity={0.4 * quente} filter="url(#brilho)" />
      <path d={`M${-46 * c} 40 Q${-30 * c} ${-sobe * 0.5} ${-60 * c} ${-sobe} L${60 * c} ${-sobe} Q${30 * c} ${-sobe * 0.5} ${46 * c} 40 Z`} fill="#6f5348" />
      <ellipse cx={0} cy={10} rx={230 * c} ry={46 * c} fill="#7a6558" opacity={0.9} />
      {Array.from({ length: 13 }).map((_, i) => {
        const a = (i / 13) * Math.PI * 2 + t / 260;
        return <ellipse key={i} cx={Math.cos(a) * 150 * c} cy={-sobe - 20 + Math.sin(a) * 52 * c} rx={84 * c} ry={62 * c} fill={i % 2 ? '#8a6a58' : '#75584b'} />;
      })}
      <ellipse cx={0} cy={-sobe - 26} rx={170 * c} ry={76 * c} fill="#ffb55a" opacity={0.55 * quente} filter="url(#suave2)" />
    </g>
  );
};

// Campo de neve sem fim: tudo enterrado, só a ponta da igreja e o tubo de ar aparecem
const Weite: React.FC<{ f: number; c: Ceu; nacht?: boolean; sol?: boolean }> = ({ f, c, nacht, sol }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={c.b} /><rect x={-200} y={-200} width={W + 400} height={460} fill={c.a} opacity={0.6} />
    {nacht && Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={r(`wa${i}`) * W} cy={r(`wb${i}`) * 520} r={1.5 + r(`wc${i}`) * 2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f / 18 + i)} />)}
    {sol && <g><circle cx={1480} cy={190} r={190} fill="#fff3b0" opacity={0.5} filter="url(#brilho)" /><circle cx={1480} cy={190} r={74} fill="#ffe27a" /></g>}
    <path d={`M-100 640 Q400 520 900 620 T${W + 100} 590 L${W + 100} ${H} L-100 ${H} Z`} fill={nacht ? '#7d93b3' : '#dfe9f1'} />
    <g transform="translate(1180 640)"><path d="M-34 10 L0 -110 L34 10 Z" fill="#5c6f78" /><line x1={0} y1={-110} x2={0} y2={-160} stroke="#3a4a52" strokeWidth={7} /><line x1={-16} y1={-142} x2={16} y2={-142} stroke="#3a4a52" strokeWidth={7} /></g>
    <path d={`M-100 720 Q520 620 1080 700 T${W + 100} 690 L${W + 100} ${H} L-100 ${H} Z`} fill={nacht ? '#94a9c6' : '#eef4f8'} />
    <g transform="translate(1660 740)"><rect x={-16} y={-120} width={32} height={130} fill="#59666c" />{[0, 1, 2].map((i) => { const k = ((f + i * 25) % 75) / 75; return <ellipse key={i} cx={k * 50} cy={-140 - k * 110} rx={18 + k * 34} ry={12 + k * 20} fill="#fff" opacity={(1 - k) * 0.7} />; })}</g>
    <path d={`M-100 830 Q600 760 1200 820 T${W + 100} 800 L${W + 100} ${H} L-100 ${H} Z`} fill={nacht ? '#a9bbd3' : '#fbfdff'} />
    {!nacht && !sol && <Neve f={f} n={110} vel={1.3} />}
  </g>
);

// Cena: skyline inteira (com ou sem clarão, onda, nuvem, gás, neve). Ben pequeno na varanda se p.b
export const SkyScene: React.FC<{ f: number; t0: number; boca: number; p: any; humor: Humor }> = ({ f, t0, boca, p, humor }) => {
  const t = f - t0, aus = p.aus !== undefined && t > p.aus * 30, ceu = aus ? 'dunkel' : p.ceu || 'tag';
  const bl = p.blitz ? interpolate(t, [0, 3, 40, 130], [0, 1, 0.9, 0], cl) : 0;
  const onda = p.welle ? interpolate(t, [0, 120], [0, 1], cl) : 0;
  return (
    <g>
      {p.weit ? <Weite f={f} c={CEU[ceu] || CEU.tag} sol={ceu === 'tag'} /> : <Skyline f={f} ceu={ceu} licht={p.li ?? (ceu === 'dunkel' ? 0 : 1)} schnee={p.sn ?? (ceu === 'schnee' ? 1 : 0)} nt={!!p.meteor} />}
      {p.pilz !== undefined && <Pilz t={t + (p.pilz || 0)} s={p.ps ?? 1.55} y={760} />}
      {p.meteor && (() => { const m = t % 170, mx = 200 + m * 9, my = 90 + m * 2.1; return <g opacity={interpolate(m, [0, 8, 140, 168], [0, 1, 1, 0], cl)}><line x1={mx} y1={my} x2={mx - 720} y2={my - 168} stroke="#fff" strokeWidth={22} opacity={0.85} filter="url(#suave2)" /><circle cx={mx} cy={my} r={60} fill="#ffe9a8" opacity={0.6} filter="url(#suave2)" /><circle cx={mx} cy={my} r={28} fill="#fffdf0" /></g>; })()}
      {p.feuer && <g><ellipse cx={560} cy={860} rx={760} ry={190} fill="#ff7a1a" opacity={0.5 + 0.06 * Math.sin(f / 4)} filter="url(#brilho)" />
        {Array.from({ length: 26 }).map((_, i) => { const x = 40 + i * 46, h = 60 + r(`fl${i}`) * 110 + 22 * Math.sin(f / (2.4 + r(`fm${i}`) * 2) + i); return <path key={i} d={`M${x - 26} 872 Q${x - 30} ${872 - h * 0.5} ${x + 8 * Math.sin(f / 5 + i)} ${872 - h} Q${x + 34} ${872 - h * 0.45} ${x + 26} 872 Z`} fill={i % 3 ? '#ff8a2a' : '#ffc24a'} opacity={0.85} />; })}</g>}
      {p.rauch && Array.from({ length: 10 }).map((_, i) => { const c = ((f * 0.35 + i * 31) % 300) / 300; return <ellipse key={i} cx={(p.rx ?? 420) + c * 620 + i * 12} cy={640 - c * 420} rx={60 + c * 190} ry={40 + c * 110} fill={ceu === 'gas' ? '#b5a83a' : '#3c3838'} opacity={(1 - c) * 0.6} filter="url(#suave2)" />; })}
      {p.wolke && <g opacity={0.82}>{Array.from({ length: 16 }).map((_, i) => <ellipse key={i} cx={-500 + i * 130 + Math.min(1500, t * (p.wv ?? 2.2)) - 500} cy={640 + Math.sin(f / 30 + i) * 16 - (i % 3) * 60} rx={190} ry={120} fill={i % 2 ? '#c3b545' : '#a79a35'} filter="url(#suave2)" />)}</g>}
      {onda > 0 && onda < 1 && <g opacity={1 - onda * 0.5}><ellipse cx={560} cy={720} rx={60 + onda * 1700} ry={20 + onda * 360} fill="none" stroke="#fff" strokeWidth={26} opacity={0.7} filter="url(#suave2)" /></g>}
      {!p.weit && <rect y={860} width={W} height={H} fill={ceu === 'schnee' ? '#eef3f7' : '#20262b'} />}
      {p.b && (
        <g>
          <rect y={905} width={W} height={18} fill="#8b979c" />{Array.from({ length: 30 }).map((_, i) => <rect key={i} x={i * 68} y={905} width={10} height={200} fill="#6b777c" />)}
          <Ben x={1500} y={1290} k={1.7} humor={humor} olhar={-0.9} gesto={p.g ?? 0} maoCabeca={!!p.m} fala={boca} />
        </g>
      )}
      {p.regen && Array.from({ length: 150 }).map((_, i) => { const x = (r(`rg${i}`) * (W + 400) - 200 + f * 2.2) % (W + 400), y = (r(`rh${i}`) * H + f * (26 + r(`rv${i}`) * 16)) % H; return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 46} stroke="#cfe0ea" strokeWidth={3} opacity={0.5} />; })}
      {p.drohne && (() => { const m = (t * 1.6) % 2300, x = -180 + m, y = 250 + 40 * Math.sin(f / 40); return <g transform={`translate(${x} ${y})`}><path d="M-70 0 L70 -6 L92 0 L70 6 Z" fill="#05070a" /><path d="M-40 0 L-86 -54 L-58 -54 L26 -2 Z M-40 0 L-86 54 L-58 54 L26 2 Z" fill="#0b0f14" /><circle cx={-74} cy={0} r={7} fill="#ff4a36" opacity={f % 24 < 12 ? 1 : 0.2} /></g>; })()}
      {(ceu === 'schnee' || p.neve) && <Neve f={f} n={160} vel={p.sv ?? 1.2} />}
      {ceu === 'asche' && Array.from({ length: 80 }).map((_, i) => <circle key={i} cx={(r(`qx${i}`) * W + Math.sin((f + i * 9) / 28) * 24)} cy={(r(`qy${i}`) * H + f * (1.2 + r(`qv${i}`))) % H} r={3 + r(`qr${i}`) * 4} fill="#d6cfbf" opacity={0.8} />)}
      {bl > 0 && <rect width={W} height={H} fill="#fffdf2" opacity={bl} />}
    </g>
  );
};

// Mapa visto de cima: anel da onda de choque andando até "ICH". p.km = distância, p.s0/p.s1 = segundos no começo/fim da fala
export const Karte: React.FC<{ f: number; t0: number; tf: number; p: any }> = ({ f, t0, tf, p }) => {
  const km = p.km ?? 12, s0 = p.s0 ?? 0, s1 = p.s1 ?? 35;
  const seg = interpolate(f, [t0, tf], [s0, s1], cl), raio = Math.min(1, seg / 35) * 640;
  const cx = 620, cy = 540, a = -0.32, ex = cx + Math.cos(a) * 640, ey = cy + Math.sin(a) * 640;
  return (
    <g>
      <rect width={W} height={H} fill="#16232b" />
      {Array.from({ length: 26 }).map((_, i) => <path key={i} d={`M${-100 + r(`kx${i}`) * 400} ${i * 46 - 40} Q${700 + r(`ky${i}`) * 300} ${i * 44 + (r(`kz${i}`) - 0.5) * 240} ${W + 100} ${i * 46 + (r(`kw${i}`) - 0.5) * 160}`} stroke="#22343f" strokeWidth={i % 5 === 0 ? 12 : 5} fill="none" />)}
      {Array.from({ length: 18 }).map((_, i) => <path key={`v${i}`} d={`M${i * 118 - 60} -40 Q${i * 112 + (r(`lx${i}`) - 0.5) * 200} 540 ${i * 120 + (r(`ly${i}`) - 0.5) * 200} ${H + 40}`} stroke="#22343f" strokeWidth={i % 4 === 0 ? 12 : 5} fill="none" />)}
      <path d={`M-60 700 Q400 560 700 640 T1300 560 T${W + 60} 700`} stroke="#2f6f9a" strokeWidth={34} fill="none" opacity={0.8} />
      {[0.34, 0.67, 1].map((q, i) => <circle key={q} cx={cx} cy={cy} r={640 * q} fill="none" stroke="#f4c64d" strokeWidth={4} strokeDasharray="14 16" opacity={0.5 - i * 0.08} />)}
      <circle cx={cx} cy={cy} r={raio} fill="#ff6a3a" opacity={0.18} /><circle cx={cx} cy={cy} r={raio} fill="none" stroke="#fff" strokeWidth={16} opacity={0.9} />
      <circle cx={cx} cy={cy} r={40 + 8 * Math.sin(f / 3)} fill="#ffb02e" /><circle cx={cx} cy={cy} r={22} fill="#fff" />
      <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="#f3ead8" strokeWidth={5} strokeDasharray="10 12" />
      <g transform={`translate(${ex} ${ey})`}><circle r={26 + 6 * Math.sin(f / 5)} fill="#4fd07a" opacity={0.5} /><circle r={17} fill="#4fd07a" stroke="#fff" strokeWidth={5} />
        <rect x={34} y={-92} width={230} height={78} rx={14} fill="#f3ead8" /><text x={149} y={-36} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={50} fill="#22303a">{p.ich || 'ICH'}</text></g>
      <g transform={`translate(${(cx + ex) / 2 - 40} ${(cy + ey) / 2 - 52})`}><text textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={54} fill="#f3ead8" stroke="#16232b" strokeWidth={12} paintOrder="stroke">{km} KM</text></g>
      {!p.semr && <g transform="translate(1600 690)"><rect x={-210} y={-110} width={420} height={200} rx={24} fill="#0c1318" stroke="#ff6a3a" strokeWidth={8} /><text y={36} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={700} fontSize={140} fill="#ff8a4a">{Math.floor(seg)} s</text></g>}
      {p.t && <text x={960} y={215} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={Math.min(64, 1700 / p.t.length)} fill="#fff">{p.t}</text>}
    </g>
  );
};

const Fenster: React.FC<{ f: number; x: number; y: number; w: number; h: number; est: string; id: string }> = ({ f, x, y, w, h, est, id }) => {
  const bruch = est === 'bruch' || est === 'plane';
  const ceu = est === 'bruch' ? 'rot' : est === 'plane' ? 'asche' : est === 'xmas' ? 'nacht' : est === 'xdunkel' ? 'dunkel' : est === 'zu' ? 'schnee' : CEU[est] ? est : 'tag';
  return (
    <g>
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x - 120} ${y - 60}) scale(0.62)`}><Skyline f={f} ceu={ceu} y={780} licht={est === 'dunkel' || est === 'xdunkel' || bruch ? 0 : 1} schnee={ceu === 'schnee' || est.startsWith('x') ? 1 : 0} /></g>
        {(ceu === 'schnee' || est.startsWith('x')) && <g transform={`translate(${x} ${y}) scale(${w / W})`}><Neve f={f} n={70} /></g>}
        {est === 'gas' && <rect x={x} y={y} width={w} height={h} fill="#b9ab3a" opacity={0.45 + 0.12 * Math.sin(f / 22)} />}
        {est === 'zu' && <g><rect x={x} y={y} width={w} height={h} fill="#6f8ba6" /><rect x={x} y={y + h * 0.16} width={w} height={h} fill="#7f9bb5" /><path d={`M${x} ${y + h * 0.2} Q${x + w / 2} ${y + h * 0.08} ${x + w} ${y + h * 0.2}`} stroke="#a9c2d6" strokeWidth={12} fill="none" /></g>}
        {est === 'plane' && <g><rect x={x} y={y} width={w} height={h} fill="#cfd8dc" opacity={0.62} />{[0.2, 0.45, 0.7].map((q) => <path key={q} d={`M${x + w * q} ${y} q${20 * Math.sin(f / 14 + q * 9)} ${h / 2} 0 ${h}`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5} />)}</g>}
      </g>
      {!bruch && <g opacity={0.25}><path d={`M${x + 30} ${y + h} L${x + 150} ${y} L${x + 210} ${y} L${x + 90} ${y + h} Z`} fill="#fff" /></g>}
      {est === 'bruch' && [[0, 0, 110, 0, 0, 150], [w, 0, w - 130, 0, w, 120], [0, h, 160, h, 0, h - 110], [w, h, w - 90, h, w, h - 170], [w / 2 - 70, h, w / 2 + 60, h, w / 2 - 10, h - 90]].map((q, i) => <path key={i} d={`M${x + q[0]} ${y + q[1]} L${x + q[2]} ${y + q[3]} L${x + q[4]} ${y + q[5]} Z`} fill="#d8ecf5" opacity={0.75} stroke="#fff" strokeWidth={3} />)}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#f1ece1" strokeWidth={26} /><rect x={x} y={y} width={w} height={h} fill="none" stroke="#b9ad98" strokeWidth={4} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#f1ece1" strokeWidth={est === 'bruch' ? 0 : 20} />
      <rect x={x - 30} y={y + h + 8} width={w + 60} height={26} rx={6} fill="#e4dccb" />
      {est === 'plane' && [[x - 8, y - 12, w + 16, 24], [x - 8, y + h - 12, w + 16, 24], [x - 12, y, 24, h], [x + w - 12, y, 24, h]].map((q, i) => <rect key={i} x={q[0]} y={q[1]} width={q[2]} height={q[3]} fill="#9aa4a8" />)}
      {est === 'gas' && [[x - 10, y - 10, w + 20, 18], [x - 10, y + h - 8, w + 20, 18], [x - 10, y, 18, h], [x + w - 8, y, 18, h]].map((q, i) => <rect key={i} x={q[0]} y={q[1]} width={q[2]} height={q[3]} fill="#d7b24a" opacity={0.9} />)}
    </g>
  );
};

const Baum: React.FC<{ x: number; y: number; f: number; an: boolean }> = ({ x, y, f, an }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-18} y={-50} width={36} height={56} fill="#5b3b27" />
    {[[0, -40, 170], [0, -150, 140], [0, -250, 104], [0, -335, 66]].map(([cx, cy, w], i) => <path key={i} d={`M${cx - w} ${cy} Q${cx} ${cy + 24} ${cx + w} ${cy} L${cx} ${cy - 160} Z`} fill={i % 2 ? '#2f7048' : '#275f3d'} />)}
    {Array.from({ length: 16 }).map((_, i) => { const yy = -60 - r(`ty${i}`) * 340, l = (1 - (-yy - 40) / 440) * 150; return <circle key={i} cx={(r(`tx${i}`) * 2 - 1) * l} cy={yy} r={12} fill={['#d8453b', '#f4c64d', '#3b78c2'][i % 3]} opacity={an ? 0.75 + 0.25 * Math.sin(f / 6 + i * 2) : 0.5} />; })}
    <path d="M0 -530 l12 26 28 3 -21 19 6 28 -25 -14 -25 14 6 -28 -21 -19 28 -3 Z" fill="#f4c64d" opacity={an ? 1 : 0.55} />
  </g>
);

// Fundo de cada lugar (substitui a parede do bunker em todas as cenas que usam Sala)
export const Ort: React.FC<{ amb: string; f: number; luz: number }> = ({ amb, f, luz }) => {
  const [ort, est = ''] = amb.split(':');
  if (ort === 'wohn') {
    const kalt = ['zu', 'schnee', 'xdunkel', 'dunkel'].includes(est);
    return (
      <g>
        <rect width={W} height={CHAO} fill={est === 'bruch' ? '#7d6256' : kalt ? '#6f7f8c' : '#a88f74'} />
        {Array.from({ length: 24 }).map((_, i) => <rect key={i} x={i * 82} y={0} width={3} height={CHAO} fill="#000" opacity={0.06} />)}
        <Fenster f={f} x={190} y={130} w={560} h={390} est={est || 'tag'} id="fensterA" />
        <rect y={CHAO - 26} width={W} height={26} fill="#efe6d6" opacity={0.8} />
        <rect y={CHAO} width={W} height={H - CHAO} fill="#6b4a30" />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${960 + (i - 6) * 190} ${CHAO} L${960 + (i - 6) * 420} ${H}`} stroke="#4f3520" strokeWidth={5} />)}
        <g transform={`translate(470 ${CHAO - 40})`}><rect x={-190} y={-150} width={380} height={140} rx={10} fill="#e9eef0" />{Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-172 + i * 40} y={-142} width={24} height={124} rx={8} fill="#cfd8da" />)}</g>
        {est.startsWith('x') && <Baum x={1780} y={CHAO + 30} f={f} an={est === 'xmas'} />}
        {est === 'bruch' && Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M0 0 l${10 + r(`sa${i}`) * 26} ${-8 - r(`sb${i}`) * 16} l${6 + r(`sc${i}`) * 12} ${14 + r(`sd${i}`) * 12} Z`} transform={`translate(${120 + r(`se${i}`) * 1100} ${CHAO + 20 + r(`sf${i}`) * 200}) rotate(${r(`sg${i}`) * 360})`} fill="#d8ecf5" opacity={0.85} />)}
        {luz > 0.6 && !kalt && est !== 'bruch' && <ellipse cx={1250} cy={80} rx={620} ry={360} fill="#ffdc9e" opacity={0.3 * luz} filter="url(#brilho)" />}
      </g>
    );
  }
  if (ort === 'flur') return (
    <g>
      <rect width={W} height={CHAO} fill="#8d8370" /><rect y={500} width={W} height={CHAO - 500} fill="#75694f" /><rect y={494} width={W} height={9} fill="#efe6d6" opacity={0.6} />
      {[160, 820, 1480].map((x, i) => <g key={x}><rect x={x} y={170} width={300} height={CHAO - 170} rx={4} fill="#d9cfba" /><rect x={x + 20} y={190} width={260} height={CHAO - 190} fill={['#7a5638', '#6d4c31', '#7a5638'][i]} /><rect x={x + 46} y={230} width={208} height={220} fill="#000" opacity={0.1} /><rect x={x + 46} y={490} width={208} height={260} fill="#000" opacity={0.1} /><circle cx={x + 252} cy={500} r={13} fill="#e2b33c" /></g>)}
      <rect y={CHAO} width={W} height={H - CHAO} fill="#4b4438" /><rect x={240} y={CHAO + 40} width={1440} height={H} fill="#7d2f2a" opacity={0.75} />
      <ellipse cx={960} cy={40} rx={560} ry={330} fill="#ffdc9e" opacity={0.28 * luz} filter="url(#brilho)" />
      {est === 'staub' && Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={r(`fx${i}`) * W} cy={(r(`fy${i}`) * H + f * 0.8) % H} r={2 + r(`fr${i}`) * 4} fill="#e8dfcc" opacity={0.6} />)}
    </g>
  );
  if (ort === 'ubahn') return (
    <g>
      <rect width={W} height={CHAO} fill="#6f8c82" />
      {Array.from({ length: 11 }).map((_, j) => Array.from({ length: 25 }).map((__, i) => <rect key={`${i}_${j}`} x={i * 80 - (j % 2) * 40} y={j * 74} width={76} height={70} rx={4} fill={(i * 7 + j * 3) % 5 === 0 ? '#6d8b80' : '#86a297'} />))}
      {est && <g><rect x={560} y={150} width={800} height={110} rx={8} fill="#1f3f7a" stroke="#f3ead8" strokeWidth={7} /><text x={960} y={228} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={60} fill="#f3ead8">{est.toUpperCase()}</text></g>}
      {[120, 1700].map((x) => <g key={x}><rect x={x} y={0} width={110} height={CHAO + 60} fill="#4f655d" /><rect x={x + 5} y={250} width={100} height={100} rx={10} fill="#1f4fa0" /><text x={x + 55} y={330} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={80} fill="#fff">U</text><rect x={x + 14} y={0} width={20} height={CHAO + 60} fill="#fff" opacity={0.16} /></g>)}
      <rect y={CHAO} width={W} height={H - CHAO} fill="#55524b" /><rect y={CHAO + 190} width={W} height={18} fill="#f3ead8" opacity={0.85} />
      <ellipse cx={960} cy={30} rx={900} ry={240} fill="#fff3c9" opacity={0.3 * luz} filter="url(#brilho)" />
    </g>
  );
  if (ort === 'keller') return (
    <g>
      <rect width={W} height={CHAO} fill="#6b6459" />
      {Array.from({ length: 9 }).map((_, j) => Array.from({ length: 15 }).map((__, i) => <rect key={`${i}_${j}`} x={i * 140 - (j % 2) * 70} y={j * 92} width={134} height={86} rx={4} fill={(i * 5 + j * 3) % 4 === 0 ? '#766e62' : '#7f776a'} />))}
      <rect y={60} width={W} height={30} fill="#8d989c" /><rect y={110} width={W} height={18} fill="#b5573a" />
      <rect x={1560} y={300} width={250} height={CHAO - 300} fill="#4a5a52" stroke="#2c3832" strokeWidth={10} /><rect x={1600} y={340} width={170} height={56} rx={6} fill="#3f9b5a" /><text x={1685} y={382} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={34} fill="#fff">AUSGANG</text><circle cx={1770} cy={560} r={14} fill="#e2b84a" />
      <g><rect x={60} y={420} width={330} height={CHAO - 420} fill="#8a5a32" stroke="#4f3520" strokeWidth={8} />{[500, 600, 700].map((y) => <g key={y}><rect x={60} y={y} width={330} height={14} fill="#4f3520" />{[0, 1, 2, 3].map((i) => <rect key={i} x={84 + i * 76} y={y - 66} width={46} height={66} rx={10} fill={['#d8453b', '#e0a52e', '#6f9a4a', '#b4532f'][(i + y / 100) % 4 | 0]} />)}</g>)}</g>
      <rect y={CHAO} width={W} height={H - CHAO} fill="#5b554b" />
      <line x1={960} y1={0} x2={960} y2={120} stroke="#22262a" strokeWidth={8} /><circle cx={960} cy={140} r={26} fill={est === 'dunkel' ? '#5b5440' : '#ffe9a8'} />
      {est !== 'dunkel' && <ellipse cx={960} cy={170} rx={640} ry={330} fill="#ffe2a0" opacity={0.26 * luz} filter="url(#brilho)" />}
    </g>
  );
  if (ort === 'tunnel') return (
    <g>
      <rect width={W} height={H} fill="#4f6f8c" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${140 + i * 120} ${H} L${140 + i * 120} ${430 + i * 50} Q960 ${-140 + i * 130} ${1780 - i * 120} ${430 + i * 50} L${1780 - i * 120} ${H} Z`} fill={['#86a8c4', '#7397b5', '#5f84a3', '#4a6c8a', '#2b4358'][i]} />)}
      <path d={`M0 ${H} L0 ${CHAO + 30} Q960 ${CHAO - 30} ${W} ${CHAO + 30} L${W} ${H} Z`} fill={est === 'nass' ? '#4d86ad' : '#a9c4d8'} />
      {[[330, 420], [1590, 420]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx={190} ry={170} fill="#ffcf6a" opacity={0.35 + 0.05 * Math.sin(f / 5 + x)} filter="url(#brilho)" /><rect x={x - 12} y={y} width={24} height={44} rx={6} fill="#f3ead8" /><path d={`M${x} ${y - 34} Q${x + 12} ${y - 12} ${x} ${y} Q${x - 12} ${y - 12} ${x} ${y - 34} Z`} fill="#ffb02e" /></g>)}
      {est === 'nass' && Array.from({ length: 26 }).map((_, i) => <line key={i} x1={r(`nx${i}`) * W} y1={(r(`ny${i}`) * 900 + f * 16) % 900} x2={r(`nx${i}`) * W} y2={(r(`ny${i}`) * 900 + f * 16) % 900 + 26} stroke="#dff2fa" strokeWidth={5} strokeLinecap="round" opacity={0.8} />)}
    </g>
  );
  if (ort === 'stollen') return (
    <g>
      <Ort amb="wohn:zu" f={f} luz={luz} />
      {[90, 470, 840, 1270, 1660].map((x, i) => <g key={x}><rect x={x} y={70} width={44} height={CHAO - 20} fill={i % 2 ? '#8a5a32' : '#a06c3e'} stroke="#4f3520" strokeWidth={5} /><rect x={x - 60} y={CHAO + 30} width={164} height={24} fill="#6e4724" /><rect x={x - 70} y={50} width={184} height={30} fill="#6e4724" /></g>)}
      <rect y={14} width={W} height={48} fill="#7a4a28" stroke="#4f3520" strokeWidth={5} /><path d="M930 14 l22 18 l-14 12 l24 18" stroke="#2a1a0e" strokeWidth={7} fill="none" />
    </g>
  );
  if (ort === 'strasse' && est.startsWith('weit')) return <Weite f={f} c={CEU[est === 'weitnacht' ? 'nacht' : 'schnee']} nacht={est === 'weitnacht'} />;
  if (ort === 'strasse') {
    const c = est || 'tag';
    return (
      <g>
        <Skyline f={f} ceu={c} y={620} licht={c === 'nacht' || c === 'abend' ? 1 : 0} schnee={c === 'schnee' ? 1 : 0} />
        <rect y={CHAO - 60} width={W} height={H} fill={c === 'schnee' ? '#eef3f7' : c === 'asche' || c === 'rot' ? '#4c4741' : '#5f676b'} />
        <rect y={CHAO + 60} width={W} height={H} fill={c === 'schnee' ? '#dfe7ee' : '#33393c'} />
        {(c === 'asche' || c === 'rot') && Array.from({ length: 26 }).map((_, i) => <rect key={i} x={r(`dx${i}`) * W} y={CHAO - 50 + r(`dy${i}`) * 110} width={30 + r(`dw${i}`) * 90} height={16 + r(`dh${i}`) * 34} fill={i % 3 ? '#6d635a' : '#8d8071'} transform={`rotate(${(r(`dr${i}`) - 0.5) * 40} ${r(`dx${i}`) * W} ${CHAO})`} />)}
        {c === 'schnee' && <Neve f={f} n={120} />}
        {c === 'asche' && Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={r(`zx${i}`) * W + Math.sin((f + i * 11) / 26) * 20} cy={(r(`zy${i}`) * H + f * (1 + r(`zv${i}`))) % H} r={3 + r(`zr${i}`) * 4} fill="#d6cfbf" opacity={0.8} />)}
      </g>
    );
  }
  return null;
};

// Cena: a janela estoura (p.q = fração da fala em que quebra). Ben se joga no chão se p.lieg
export const Bruch: React.FC<{ f: number; t0: number; tq: number; boca: number; p: any; humor: Humor }> = ({ f, t0, tq, boca, p, humor }) => {
  const t = f - tq, ja = t >= 0, tr = ja ? Math.max(0, 1 - t / 45) : 0;
  return (
    <g transform={`translate(${Math.sin(f * 2.7) * 26 * tr} ${Math.cos(f * 3.3) * 20 * tr})`}>
      <Ort amb={p.flur ? 'flur:staub' : ja ? 'wohn:bruch' : `wohn:${p.est || 'rot'}`} f={f} luz={ja ? 0.4 : 1} />
      {p.lieg
        ? <g transform={`translate(${p.x ?? 1180} ${CHAO + 35}) rotate(-84)`}><Ben x={0} y={0} k={1.35} humor="medo" maoCabeca fala={boca} /></g>
        : <Ben x={p.x ?? 1250} y={920} k={1.15} humor={humor} olhar={-0.9} gesto={ja ? 0.9 : 0.2} maoCabeca={ja} fala={boca} />}
      {ja && t < 60 && !p.flur && Array.from({ length: 60 }).map((_, i) => {
        const v = 14 + r(`gv${i}`) * 30, ang = (r(`ga${i}`) - 0.45) * 1.3;
        return <path key={i} d={`M0 0 l${14 + r(`gb${i}`) * 30} ${-10 - r(`gc${i}`) * 18} l${4 + r(`gd${i}`) * 14} ${20 + r(`ge${i}`) * 14} Z`} transform={`translate(${300 + r(`gx${i}`) * 420 + Math.cos(ang) * v * t} ${160 + r(`gy${i}`) * 340 + Math.sin(ang) * v * t + 0.35 * t * t}) rotate(${t * 14 * (r(`gr${i}`) - 0.5)})`} fill="#dff2fa" stroke="#fff" strokeWidth={2} opacity={0.9} />;
      })}
      {ja && t < 8 && <rect width={W} height={H} fill="#fff" opacity={0.7 * (1 - t / 8)} />}
      {(p.flur || ja) && Array.from({ length: 40 }).map((_, i) => <circle key={`s${i}`} cx={r(`ux${i}`) * W} cy={(r(`uy${i}`) * H + f * 2) % H} r={3 + r(`ur${i}`) * 6} fill="#e8dfcc" opacity={0.5 * Math.min(1, Math.max(0, t / 20))} />)}
    </g>
  );
};

// Corte da casa sendo enterrada: p.hoch = metros de neve; schacht (tubo de ar), tunnel, sonne, wasser (0..1 do vale)
export const Schnitt: React.FC<{ f: number; t0: number; p: any }> = ({ f, t0, p }) => {
  const m = p.hoch ?? 1, M = 44, G0 = 890, hs = ip(f, t0, t0 + 45, Math.max(0, m - Math.min(1.2, m * 0.3)), m) * M, yS = G0 - hs;
  const hx = 700, hw = 330, wand = 150, dach = 130, topo = G0 - wand - dach;
  const ceu = p.sonne ? 'tag' : 'schnee', c = CEU[ceu];
  const onda = (x: number) => yS + Math.sin(x / 160) * Math.min(14, hs * 0.2) - (hs < topo ? 0 : 0);
  const path = Array.from({ length: 41 }).map((_, i) => `${i ? 'L' : 'M'}${i * 50 - 40} ${onda(i * 50 - 40)}`).join(' ') + ` L2000 ${G0} L-40 ${G0} Z`;
  return (
    <g>
      <defs><linearGradient id="schneeT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#8fb0cb" /></linearGradient><linearGradient id="ceuS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.a} /><stop offset="1" stopColor={c.b} /></linearGradient></defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#ceuS)" />
      {p.sonne && <g><circle cx={1500} cy={120} r={150} fill="#fff3b0" opacity={0.5} filter="url(#brilho)" /><circle cx={1500} cy={120} r={62} fill="#ffe27a" /></g>}
      <g transform={`translate(1480 ${G0})`}><rect x={-60} y={-520} width={120} height={520} fill="#b9a48c" /><path d="M-76 -520 L0 -740 L76 -520 Z" fill="#5c6f78" /><line x1={0} y1={-740} x2={0} y2={-790} stroke="#3a4a52" strokeWidth={8} /><line x1={-18} y1={-770} x2={18} y2={-770} stroke="#3a4a52" strokeWidth={8} /></g>
      <path d={path} fill="url(#schneeT)" opacity={0.94} />
      {[4, 8, 12].map((q) => q * M < hs - 20 && <path key={q} d={`M-40 ${G0 - q * M} Q480 ${G0 - q * M - 14} 960 ${G0 - q * M} T1960 ${G0 - q * M}`} stroke="#a9c2d6" strokeWidth={4} strokeDasharray="26 22" fill="none" opacity={0.7} />)}
      <rect x={-200} y={G0} width={W + 400} height={400} fill="#5b4a3a" /><rect x={-200} y={G0} width={W + 400} height={14} fill="#463829" />
      {p.tunnel && <g><path d={`M${hx + hw} ${G0} L${hx + hw} ${G0 - 70} Q${hx + hw + 250} ${G0 - 110} 1420 ${G0 - 70} L1420 ${G0} Z`} fill="#33475a" />{[1080, 1200, 1320].map((x) => <circle key={x} cx={x} cy={G0 - 62} r={9} fill="#ffcf6a" opacity={0.7 + 0.3 * Math.sin(f / 5 + x)} />)}</g>}
      {p.schacht && <g><rect x={hx + 226} y={yS - 46} width={34} height={topo + 60 - yS + 46} fill="#22323f" stroke="#9aa4a8" strokeWidth={6} />{[0, 1, 2].map((i) => { const k = ((f * 1.5 + i * 60) % 180) / 180; return <circle key={i} cx={hx + 243} cy={yS + k * (topo - yS + 40)} r={7} fill="#bfe3fa" opacity={0.9 * (1 - k)} />; })}</g>}
      <g transform={`translate(${hx} ${G0})`}><rect x={0} y={-wand} width={hw} height={wand} fill="#e0cfae" stroke="#5b4a3a" strokeWidth={7} /><path d={`M-24 ${-wand} L${hw / 2} ${-wand - dach} L${hw + 24} ${-wand} Z`} fill="#9a4b38" stroke="#5b2b1d" strokeWidth={7} /><rect x={18} y={-wand + 16} width={hw - 36} height={wand - 22} fill="#3a2f26" /><ellipse cx={hw / 2} cy={-70} rx={130} ry={64} fill="#ffcf6a" opacity={0.42 + 0.05 * Math.sin(f / 5)} />
        {[70, 135, 195, 250].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><circle cx={0} cy={-64 + (i === 1 ? 14 : 0)} r={17} fill={['#f0b98c', '#dba57a', '#c98d62', '#eec3a0'][i]} /><rect x={-17} y={-48 + (i === 1 ? 14 : 0)} width={34} height={i === 1 ? 30 : 44} rx={10} fill={['#e2733a', '#3f9b5a', '#b5483f', '#7a4f86'][i]} /></g>)}</g>
      {p.wasser && <path d={`M-200 ${G0 - 260 * p.wasser + Math.sin(f / 12) * 5} Q480 ${G0 - 260 * p.wasser - 16} 960 ${G0 - 260 * p.wasser + Math.sin(f / 14) * 6} T2100 ${G0 - 260 * p.wasser} L2100 ${G0 + 30} L-200 ${G0 + 30} Z`} fill="#2f7fb8" opacity={0.72} />}
      <g transform="translate(250 0)"><line x1={0} y1={G0} x2={0} y2={G0 - 17 * M} stroke="#22303a" strokeWidth={8} />{[0, 4, 8, 12, 16].map((q) => <g key={q}><line x1={-18} y1={G0 - q * M} x2={18} y2={G0 - q * M} stroke="#22303a" strokeWidth={8} /><text x={-34} y={G0 - q * M + 14} textAnchor="end" fontFamily={AB} fontWeight={900} fontSize={38} fill="#22303a">{q}</text></g>)}
        <g transform={`translate(20 ${yS})`}><path d="M0 0 L40 -44 L330 -44 L330 44 L40 44 Z" fill="#d63b2f" stroke="#7d1f1a" strokeWidth={6} /><text x={186} y={24} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={64} fill="#fff">{String(m < 1 ? Math.round(m * 10) / 10 : Math.round(m)).replace('.', ',')} M</text></g></g>
      {!p.sonne && <Neve f={f} n={130} vel={1.3} />}
    </g>
  );
};

// Coluna militar passando (caminhões verdes) com espera de carros; p.wer = criança acenando
export const Kolonne: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const d = (f - t0) * 7;
  return (
    <g>
      <Ort amb="strasse:abend" f={f} luz={1} />
      {Array.from({ length: 9 }).map((_, i) => { const x = ((d + i * 720) % 6480) - 700; return (
        <g key={i} transform={`translate(${x} ${CHAO + 10 + 3 * Math.sin(f / 2 + i)})`}>
          <ellipse cx={0} cy={6} rx={310} ry={20} fill="#000" opacity={0.3} />
          <path d="M-290 -70 L-290 -300 Q-290 -330 -260 -330 L90 -330 L90 -70 Z" fill="#55633f" stroke="#2f3823" strokeWidth={8} />{[-230, -150, -70, 10].map((q) => <path key={q} d={`M${q} -326 L${q} -76`} stroke="#465235" strokeWidth={8} />)}
          <path d="M104 -70 L104 -270 L200 -270 L262 -170 L290 -160 L290 -70 Z" fill="#616f48" stroke="#2f3823" strokeWidth={8} /><path d="M130 -246 L190 -246 L232 -170 L130 -170 Z" fill="#a9c4d8" />
          <circle cx={284} cy={-110} r={14} fill="#ffe9a8" /><rect x={-300} y={-78} width={600} height={24} fill="#2f3823" />
          {[-210, -110, 200].map((q) => <g key={q} transform={`translate(${q} -42) rotate(${f * 9})`}><circle r={46} fill="#1c1f20" /><circle r={20} fill="#6b777c" /><rect x={-4} y={-18} width={8} height={36} fill="#3a4448" /></g>)}
        </g>); })}
    </g>
  );
};

// Bairro visto de cima: nuvem saindo do trem e andando com o vento. p.q0/q1 = avanço 0..1; p.wind = graus; p.stau = carros parados
export const Plume: React.FC<{ f: number; t0: number; tf: number; p: any }> = ({ f, t0, tf, p }) => {
  const q = ip(f, t0, tf, p.q0 ?? 0, p.q1 ?? 1), a0 = p.w0 ?? p.wind ?? -12, a = ip(f, t0, tf, a0, p.wind ?? -12), gx = 330, gy = 640, L = 1500;
  const hx = 1300, hy = 430;
  return (
    <g>
      <rect width={W} height={H} fill="#243036" />
      {Array.from({ length: 9 }).map((_, j) => Array.from({ length: 15 }).map((__, i) => { const s = `${i}_${j}`; return r(`pa${s}`) < 0.86 && <rect key={s} x={20 + i * 130 + r(`pb${s}`) * 16} y={14 + j * 122 + r(`pc${s}`) * 14} width={74 + r(`pd${s}`) * 26} height={66 + r(`pe${s}`) * 24} rx={6} fill={r(`pf${s}`) < 0.14 ? '#3d5a3c' : ['#4a5a62', '#53646d', '#445259'][(i + j) % 3]} />; }))}
      <path d={`M-40 ${gy + 130} L520 ${gy - 60} L760 ${H + 40}`} stroke="#161d21" strokeWidth={34} fill="none" /><path d={`M-40 ${gy + 130} L520 ${gy - 60} L760 ${H + 40}`} stroke="#8d989c" strokeWidth={10} strokeDasharray="8 14" fill="none" />
      <g transform={`rotate(${a} ${gx} ${gy})`}>{Array.from({ length: 34 }).map((_, i) => { const k = i / 33; return k <= q && <ellipse key={i} cx={gx + k * L} cy={gy + Math.sin(i * 1.9 + f / 26) * (12 + k * 70)} rx={60 + k * 130} ry={40 + k * 120} fill={i % 2 ? '#d1c24a' : '#b3a43a'} opacity={0.5 - k * 0.22} filter="url(#suave2)" />; })}</g>
      {p.stau && Array.from({ length: 9 }).map((_, i) => <rect key={i} x={900 + i * 74} y={590 - i * 8} width={52} height={28} rx={8} fill={['#d8453b', '#e7ebee', '#3b78c2', '#22262a'][i % 4]} stroke="#fff" strokeWidth={3} />)}
      <circle cx={gx} cy={gy} r={30 + 6 * Math.sin(f / 4)} fill="#ff6a3a" stroke="#fff" strokeWidth={6} /><text x={gx} y={gy + 92} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={46} fill="#fff" stroke="#161d21" strokeWidth={10} paintOrder="stroke">ZUG</text>
      <circle cx={hx} cy={hy} r={26} fill="#f28a1d" stroke="#fff" strokeWidth={7} /><text x={hx} y={hy - 44} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={50} fill="#fff" stroke="#161d21" strokeWidth={10} paintOrder="stroke">ICH</text>
      <g transform={`translate(1700 900) rotate(${a})`}><path d="M-110 -14 L50 -14 L50 -46 L120 0 L50 46 L50 14 L-110 14 Z" fill="#f3ead8" stroke="#161d21" strokeWidth={6} /></g><text x={1690} y={1020} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={44} fill="#f3ead8">WIND</text>
      {p.t && <g><rect x={560} y={40} width={800} height={104} rx={12} fill="#22303a" opacity={0.95} /><text x={960} y={112} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={60} fill={p.tc === 'r' ? '#ff6a4a' : '#f4c64d'}>{p.t}</text></g>}
    </g>
  );
};
