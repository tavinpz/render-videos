import React from 'react';
import { random } from 'remotion';
import { AB, ip } from './Objetos';

// Objetos do episódio "Blackout bei -10 Grad" (frio, grill, CO). Todos desenhados em volta de (x, y) com escala s.

export const Thermo: React.FC<{ x: number; y: number; s?: number; pct: number; val: string; f: number; t0: number; sobe?: boolean }> = ({ x, y, s = 1, pct, val, f, t0, sobe }) => {
  const de = sobe ? Math.max(0, pct - 0.12) : Math.min(0.95, pct + 0.14);
  const p = ip(f, t0 + 4, t0 + 46, de, pct);
  const H = 520, top = -H - 40;
  const frio = pct < 0.3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={top - 30} width={140} height={H + 140} rx={40} fill="#e9eef0" stroke="#7d8b8e" strokeWidth={8} />
      {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={i % 5 === 0 ? -58 : -48} y={top + 10 + i * (H - 20) / 10} width={i % 5 === 0 ? 34 : 22} height={5} fill="#5a6668" />)}
      <rect x={-16} y={top} width={32} height={H} rx={16} fill="#cfd8da" />
      <rect x={-16} y={top + H * (1 - p)} width={32} height={H * p + 20} rx={16} fill="#d63b2f" />
      <circle cx={0} cy={0} r={62} fill="#d63b2f" stroke="#7d8b8e" strokeWidth={8} />
      <circle cx={-18} cy={-18} r={16} fill="#fff" opacity={0.45} />
      {frio && Array.from({ length: 7 }).map((_, i) => (
        <g key={i} transform={`translate(${-60 + random(`tx${i}`) * 120} ${top + random(`ty${i}`) * H}) rotate(${random(`tr${i}`) * 60})`} opacity={0.75}>
          {[0, 60, 120].map((a) => <line key={a} x1={-14} y1={0} x2={14} y2={0} stroke="#eaf6ff" strokeWidth={4} transform={`rotate(${a})`} />)}
        </g>
      ))}
      <g transform={`translate(110 ${top + H * (1 - p) + 10})`}>
        <rect x={0} y={-60} width={val.length * 48 + 60} height={110} rx={18} fill="#10161a" stroke={frio ? '#7cc4f2' : '#f4c64d'} strokeWidth={6} />
        <text x={30} y={22} fontFamily={AB} fontWeight={900} fontSize={84} fill={frio ? '#bfe3fa' : '#f3ead8'}>{val}</text>
      </g>
    </g>
  );
};

export const Grill: React.FC<{ x: number; y: number; s?: number; glut: number; f: number; rauch?: number }> = ({ x, y, s = 1, glut, f, rauch = 0 }) => {
  const fl = 0.75 + 0.25 * Math.sin(f / 3) * Math.sin(f / 7.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glut > 0 && <ellipse cx={0} cy={-300} rx={420} ry={330} fill="#ff8a2a" opacity={0.22 * glut * fl} filter="url(#brilho)" />}
      {[-120, 0, 120].map((dx, i) => <line key={i} x1={dx * 0.5} y1={-210} x2={dx * 1.3} y2={0} stroke="#1c2222" strokeWidth={16} strokeLinecap="round" />)}
      <path d="M-230 -330 Q-220 -170 0 -160 Q220 -170 230 -330 Z" fill="#1d2424" stroke="#0b0f0f" strokeWidth={6} />
      <path d="M-200 -300 Q-150 -200 -60 -186" stroke="#3a4646" strokeWidth={10} fill="none" opacity={0.7} />
      <ellipse cx={0} cy={-330} rx={232} ry={46} fill="#0d1212" />
      {Array.from({ length: 16 }).map((_, i) => {
        const cx = -180 + random(`gx${i}`) * 360, cy = -336 + random(`gy${i}`) * 26;
        const b = glut * (0.55 + 0.45 * Math.sin(f / (3 + random(`gf${i}`) * 4) + i));
        return <circle key={i} cx={cx} cy={cy} r={20 + random(`gr${i}`) * 12} fill={b > 0.15 ? `rgb(${200 + 55 * b},${70 + 90 * b},${20})` : '#3b3b3b'} />;
      })}
      <ellipse cx={0} cy={-336} rx={236} ry={10} fill="none" stroke="#8a9496" strokeWidth={5} />
      {[-160, -80, 0, 80, 160].map((dx) => <line key={dx} x1={dx} y1={-344} x2={dx} y2={-326} stroke="#8a9496" strokeWidth={4} />)}
      {glut > 0 && Array.from({ length: 5 }).map((_, i) => {
        const c = ((f + i * 13) % 50) / 50;
        return <circle key={i} cx={-100 + random(`sx${i}`) * 200 + Math.sin(f / 5 + i) * 10} cy={-350 - c * 260} r={4} fill="#ffcf6a" opacity={(1 - c) * glut} />;
      })}
      {rauch > 0 && Array.from({ length: 6 * rauch }).map((_, i) => {
        const c = ((f * 0.6 + i * 23) % 120) / 120;
        return <ellipse key={`r${i}`} cx={-80 + random(`rx${i}`) * 160 + Math.sin(f / 20 + i) * 40 + c * 60} cy={-380 - c * 420} rx={50 + c * 90} ry={30 + c * 50} fill="#9aa4a6" opacity={(1 - c) * 0.32} filter="url(#suave2)" />;
      })}
    </g>
  );
};

export const Handy: React.FC<{ x: number; y: number; s?: number; val: string; sem?: boolean; f: number }> = ({ x, y, s = 1, val, sem, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-300} width={300} height={600} rx={44} fill="#11171a" stroke="#4a585b" strokeWidth={8} />
    <rect x={-128} y={-262} width={256} height={524} rx={22} fill="#1c2a33" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-104 + i * 26} y={-220 - i * 14} width={18} height={20 + i * 14} rx={3} fill={sem ? '#4a585b' : i < 2 ? '#e8eef0' : '#4a585b'} />)}
    {sem && <g stroke="#ff4a36" strokeWidth={9} strokeLinecap="round"><line x1={-110} y1={-270} x2={-12} y2={-190} /><line x1={-12} y1={-270} x2={-110} y2={-190} /></g>}
    <rect x={20} y={-236} width={86} height={38} rx={8} fill="none" stroke="#e8eef0" strokeWidth={5} />
    <rect x={26} y={-230} width={30} height={26} rx={4} fill="#f2a53a" />
    <text x={0} y={40} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={Math.min(96, 330 / Math.max(1, val.length))} fill="#f3ead8">{val}</text>
    <text x={0} y={120} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={34} fill={sem ? '#ff4a36' : '#9fb0b4'} opacity={sem ? 0.6 + 0.4 * Math.sin(f / 4) : 1}>{sem ? 'KEIN NETZ' : 'AKKU'}</text>
  </g>
);

export const Zahl: React.FC<{ x: number; y: number; s: number; val: string; sub?: string }> = ({ x, y, s, val, sub }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-360} y={-230} width={720} height={460} rx={26} fill="#10161a" stroke="#d63b2f" strokeWidth={10} />
    <text x={0} y={70} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={val.length > 5 ? 170 : 250} fill="#f3ead8">{val}</text>
    {sub && <text x={0} y={170} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={Math.min(60, 830 / sub.length)} fill="#ff6a5a" letterSpacing={1}>{sub}</text>}
  </g>
);

// Sangue: hemácias levando O₂; o CO toma o lugar
export const Blut: React.FC<{ x: number; y: number; f: number; t0: number }> = ({ x, y, f, t0 }) => {
  const k = ip(f, t0 + 20, t0 + 110, 0, 1);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-420} y={-300} width={840} height={600} rx={300} fill="#5a1418" />
      {[[-200, -80], [40, 60], [240, -100], [-120, 150], [200, 170]].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx + Math.sin(f / 18 + i) * 16} ${cy + Math.cos(f / 22 + i) * 10})`}>
          <ellipse rx={110} ry={64} fill="#d63b2f" stroke="#8a1f1a" strokeWidth={6} />
          <ellipse rx={56} ry={26} fill="#a8282a" />
          {[0, 1].map((j) => {
            const co = k > (i * 2 + j) / 10;
            return (
              <g key={j} transform={`translate(${-40 + j * 80} -70)`}>
                <circle r={30} fill={co ? '#3b4446' : '#4aa3e0'} stroke="#fff" strokeWidth={4} />
                <text y={11} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={28} fill="#fff">{co ? 'CO' : 'O₂'}</text>
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};
