import React from 'react';
import { random } from 'remotion';
import { AB, ip, pop } from './Objetos';

// Objetos do episódio "Atomalarm: 14 Tage im Keller" (radiação, fallout, abrigo). Desenhados em volta de (x, y).

// Curva da regra 7-10: a dose cai 10x a cada vez que o tempo multiplica por 7. Pontos aparecem em sequência.
export const Kurve: React.FC<{ x: number; y: number; f: number; t0: number; n?: number }> = ({ x, y, f, t0, n = 4 }) => {
  const P = [['1 h', '100'], ['7 h', '10'], ['49 h', '1'], ['14 T', '0,1']];
  const W2 = 760, H2 = 460;
  const px = (i: number) => -W2 / 2 + 60 + i * (W2 - 120) / 3;
  const py = (i: number) => -H2 / 2 + 40 + i * (H2 - 110) / 3.25;
  const k = ip(f, t0 + 6, t0 + 60, 0, Math.min(n, 4) - 1);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-W2 / 2 - 30} y={-H2 / 2 - 30} width={W2 + 60} height={H2 + 90} rx={22} fill="#10161a" stroke="#4a585b" strokeWidth={8} />
      <line x1={-W2 / 2 + 20} y1={H2 / 2 - 20} x2={W2 / 2} y2={H2 / 2 - 20} stroke="#6b7b7e" strokeWidth={5} />
      <line x1={-W2 / 2 + 20} y1={-H2 / 2} x2={-W2 / 2 + 20} y2={H2 / 2 - 20} stroke="#6b7b7e" strokeWidth={5} />
      <path d={P.slice(0, Math.floor(k) + 1).map((_, i) => `${i ? 'L' : 'M'}${px(i)} ${py(i)}`).join(' ') + ` L${px(Math.floor(k)) + (px(Math.min(3, Math.floor(k) + 1)) - px(Math.floor(k))) * (k % 1)} ${py(Math.floor(k)) + (py(Math.min(3, Math.floor(k) + 1)) - py(Math.floor(k))) * (k % 1)}`} stroke="#ff6a3a" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {P.map(([t, v], i) => (
        <g key={i} opacity={k >= i - 0.05 ? 1 : 0.15}>
          <circle cx={px(i)} cy={py(i)} r={16} fill="#ff6a3a" stroke="#fff" strokeWidth={4} />
          <text x={px(i)} y={py(i) - 32} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={44} fill="#f3ead8">{v} %</text>
          <text x={px(i)} y={H2 / 2 + 34} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={38} fill="#9fb0b4">{t}</text>
        </g>
      ))}
    </g>
  );
};

// Camadas que cortam a radiação pela metade: barras 100 → 50 → 25 → 12 ...
export const Schichten: React.FC<{ x: number; y: number; f: number; t0: number; n?: number; mat?: string }> = ({ x, y, f, t0, n = 4, mat = '6 cm BETON' }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }).map((_, i) => {
      const s = pop(f, t0 + 8 + i * 14, 10);
      return (
        <g key={i} opacity={Math.min(1, s)}>
          <rect x={-330 + i * 70} y={-260} width={52} height={420} rx={6} fill="#8d9799" stroke="#4f5b5d" strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={-304 + i * 70 + (random(`s${i}${j}`) - 0.5) * 30} cy={-220 + j * 80} r={5} fill="#5f6a6c" />)}
        </g>
      );
    })}
    {Array.from({ length: n + 1 }).map((_, i) => {
      const v = Math.round(100 / Math.pow(2, i));
      const vis = i === 0 ? 1 : pop(f, t0 + 8 + (i - 1) * 14 + 6, 8);
      const hh = Math.max(10, 3.2 * v);
      return (
        <g key={`v${i}`} opacity={Math.min(1, vis)}>
          <rect x={-392 + i * 70} y={-50 - hh / 2} width={26} height={hh} rx={6} fill="#ffcf3a" opacity={0.95} />
          {i === 0 && <path d={`M-470 -50 L-400 -50`} stroke="#ffcf3a" strokeWidth={26} />}
          <text x={-379 + i * 70} y={230} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={34} fill="#f3ead8">{v}</text>
        </g>
      );
    })}
    <rect x={-210} y={-370} width={420} height={78} rx={14} fill="#10161a" stroke="#f4c64d" strokeWidth={5} />
    <text x={0} y={-317} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={44} fill="#f4c64d">{mat} = ½</text>
  </g>
);

// Cartela de iodo (Kaliumiodid)
export const Jod: React.FC<{ x: number; y: number; s?: number; f: number; x45?: boolean }> = ({ x, y, s = 1, f, x45 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-170} width={520} height={340} rx={24} fill="#e9eef0" stroke="#8d989a" strokeWidth={8} />
    {Array.from({ length: 8 }).map((_, i) => <g key={i}><circle cx={-180 + (i % 4) * 120} cy={-50 + Math.floor(i / 4) * 130} r={44} fill="#cfd8da" stroke="#a7b2b4" strokeWidth={4} /><circle cx={-180 + (i % 4) * 120} cy={-50 + Math.floor(i / 4) * 130} r={30} fill="#fff" /></g>)}
    <rect x={-260} y={-170} width={520} height={60} rx={20} fill="#3b78c2" />
    <text x={0} y={-126} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={38} fill="#fff">KALIUMIODID 65 mg</text>
    {x45 && <g transform={`rotate(-12) scale(${0.95 + 0.05 * Math.sin(f / 5)})`}><rect x={-230} y={-50} width={460} height={110} rx={16} fill="#d63b2f" stroke="#fff" strokeWidth={6} /><text x={0} y={26} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={58} fill="#fff">ÜBER 45: NEIN</text></g>}
  </g>
);

// Casa em corte: telhado, andares, porão com o Ben (silhueta) e poeira radioativa caindo
export const Haus: React.FC<{ x: number; y: number; s?: number; f: number; staub?: number; kel?: boolean }> = ({ x, y, s = 1, f, staub = 0, kel = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-560} y={0} width={1120} height={300} fill="#5b4a3a" />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={-540 + random(`e${i}`) * 1080} cy={20 + random(`f${i}`) * 260} r={4 + random(`g${i}`) * 6} fill="#4a3c2f" />)}
    <rect x={-560} y={-6} width={1120} height={14} fill="#6b8f4e" />
    <rect x={-260} y={-460} width={520} height={460} fill="#d9cdb8" stroke="#6b5b4b" strokeWidth={8} />
    <path d="M-300 -460 L0 -650 L300 -460 Z" fill="#a8452f" stroke="#6b2b1d" strokeWidth={8} />
    <line x1={-260} y1={-230} x2={260} y2={-230} stroke="#6b5b4b" strokeWidth={8} />
    {[-160, 60].map((wx) => [-400, -170].map((wy) => <rect key={`${wx}${wy}`} x={wx} y={wy} width={100} height={110} fill="#2a3a4c" stroke="#6b5b4b" strokeWidth={6} />))}
    {kel && <g>
      <rect x={-260} y={0} width={520} height={230} fill="#8d9799" stroke="#4f5b5d" strokeWidth={8} />
      <rect x={-240} y={20} width={480} height={190} fill="#3a4746" />
      <ellipse cx={0} cy={60} rx={180} ry={80} fill="#ffcf6a" opacity={0.25} />
      <circle cx={-60} cy={120} r={28} fill="#e2a877" /><rect x={-88} y={146} width={56} height={60} rx={14} fill="#e2733a" />
      <rect x={80} y={150} width={70} height={56} rx={6} fill="#4aa3e0" /><rect x={160} y={160} width={50} height={46} rx={6} fill="#d8453b" />
    </g>}
    {staub > 0 && Array.from({ length: Math.round(130 * staub) }).map((_, i) => {
      const sx = -560 + random(`hx${i}`) * 1120 + Math.sin((f + i * 20) / 30) * 20;
      const sy = ((random(`hy${i}`) * 900 + f * (1.4 + random(`hv${i}`) * 1.4)) % 900) - 1100;
      return <circle key={i} cx={sx} cy={sy} r={4 + random(`hr${i}`) * 6} fill="#c9c2b2" opacity={0.85} />;
    })}
    {staub > 0 && <g>
      <path d="M-300 -462 L0 -652 L300 -462" stroke="#b9b2a2" strokeWidth={14} fill="none" opacity={0.85} />
      <rect x={-560} y={-12} width={1120} height={10} fill="#b9b2a2" opacity={0.85} />
    </g>}
  </g>
);

// Celular com alerta (NINA / Cell Broadcast)
export const Warn: React.FC<{ x: number; y: number; s?: number; f: number; t1?: string; t2?: string }> = ({ x, y, s = 1, f, t1 = 'EXTREME GEFAHR', t2 = 'Sofort ins Gebäude' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={300} ry={360} fill="#ff2a1a" opacity={0.12 + 0.1 * (f % 20 < 10 ? 1 : 0)} />
    <rect x={-170} y={-320} width={340} height={640} rx={46} fill="#11171a" stroke="#4a585b" strokeWidth={8} />
    <rect x={-148} y={-284} width={296} height={570} rx={24} fill="#1c2a33" />
    <rect x={-136} y={-200} width={272} height={260} rx={20} fill={f % 20 < 10 ? '#d63b2f' : '#b02a22'} />
    <path d="M0 -176 L40 -106 L-40 -106 Z" fill="#fff" /><rect x={-4} y={-160} width={8} height={30} fill="#d63b2f" /><circle cx={0} cy={-118} r={5} fill="#d63b2f" />
    <text x={0} y={-50} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={34} fill="#fff">{t1}</text>
    <text x={0} y={10} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={28} fill="#ffe1dc">{t2}</text>
    {[0, 1, 2].map((i) => <rect key={i} x={-120} y={110 + i * 46} width={240 - i * 50} height={18} rx={9} fill="#3a4a54" />)}
  </g>
);
