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

// Cena: skyline inteira (com ou sem clarão, onda, nuvem, gás, neve). Ben pequeno na varanda se p.b
export const SkyScene: React.FC<{ f: number; t0: number; boca: number; p: any; humor: Humor }> = ({ f, t0, boca, p, humor }) => {
  const t = f - t0, aus = p.aus !== undefined && t > p.aus * 30, ceu = aus ? 'dunkel' : p.ceu || 'tag';
  const bl = p.blitz ? interpolate(t, [0, 3, 40, 130], [0, 1, 0.9, 0], cl) : 0;
  const onda = p.welle ? interpolate(t, [0, 120], [0, 1], cl) : 0;
  return (
    <g>
      <Skyline f={f} ceu={ceu} licht={p.li ?? (ceu === 'dunkel' ? 0 : 1)} schnee={p.sn ?? (ceu === 'schnee' ? 1 : 0)} nt={!!p.meteor} />
      {p.pilz !== undefined && <Pilz t={t + (p.pilz || 0)} s={p.ps ?? 1.55} y={760} />}
      {p.meteor && (() => { const m = t % 170, mx = 200 + m * 9, my = 90 + m * 2.1; return <g opacity={interpolate(m, [0, 8, 140, 168], [0, 1, 1, 0], cl)}><line x1={mx} y1={my} x2={mx - 720} y2={my - 168} stroke="#fff" strokeWidth={22} opacity={0.85} filter="url(#suave2)" /><circle cx={mx} cy={my} r={60} fill="#ffe9a8" opacity={0.6} filter="url(#suave2)" /><circle cx={mx} cy={my} r={28} fill="#fffdf0" /></g>; })()}
      {p.feuer && <g><ellipse cx={560} cy={860} rx={760} ry={190} fill="#ff7a1a" opacity={0.5 + 0.06 * Math.sin(f / 4)} filter="url(#brilho)" />
        {Array.from({ length: 26 }).map((_, i) => { const x = 40 + i * 46, h = 60 + r(`fl${i}`) * 110 + 22 * Math.sin(f / (2.4 + r(`fm${i}`) * 2) + i); return <path key={i} d={`M${x - 26} 872 Q${x - 30} ${872 - h * 0.5} ${x + 8 * Math.sin(f / 5 + i)} ${872 - h} Q${x + 34} ${872 - h * 0.45} ${x + 26} 872 Z`} fill={i % 3 ? '#ff8a2a' : '#ffc24a'} opacity={0.85} />; })}</g>}
      {p.rauch && Array.from({ length: 10 }).map((_, i) => { const c = ((f * 0.35 + i * 31) % 300) / 300; return <ellipse key={i} cx={(p.rx ?? 420) + c * 620 + i * 12} cy={640 - c * 420} rx={60 + c * 190} ry={40 + c * 110} fill={ceu === 'gas' ? '#b5a83a' : '#3c3838'} opacity={(1 - c) * 0.6} filter="url(#suave2)" />; })}
      {p.wolke && <g opacity={0.82}>{Array.from({ length: 16 }).map((_, i) => <ellipse key={i} cx={-500 + i * 130 + Math.min(1500, t * (p.wv ?? 2.2)) - 500} cy={640 + Math.sin(f / 30 + i) * 16 - (i % 3) * 60} rx={190} ry={120} fill={i % 2 ? '#c3b545' : '#a79a35'} filter="url(#suave2)" />)}</g>}
      {onda > 0 && onda < 1 && <g opacity={1 - onda * 0.5}><ellipse cx={560} cy={720} rx={60 + onda * 1700} ry={20 + onda * 360} fill="none" stroke="#fff" strokeWidth={26} opacity={0.7} filter="url(#suave2)" /></g>}
      <rect y={860} width={W} height={H} fill={ceu === 'schnee' ? '#eef3f7' : '#20262b'} />
      {p.b && (
        <g>
          <rect y={905} width={W} height={18} fill="#8b979c" />{Array.from({ length: 30 }).map((_, i) => <rect key={i} x={i * 68} y={905} width={10} height={200} fill="#6b777c" />)}
          <Ben x={1500} y={1290} k={1.7} humor={humor} olhar={-0.9} gesto={p.g ?? 0} maoCabeca={!!p.m} fala={boca} />
        </g>
      )}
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
        {est === 'zu' && <g><rect x={x} y={y + h * 0.16} width={w} height={h} fill="#e9eff5" /><path d={`M${x} ${y + h * 0.2} Q${x + w / 2} ${y + h * 0.08} ${x + w} ${y + h * 0.2}`} stroke="#fff" strokeWidth={16} fill="none" /></g>}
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
