import React from 'react';
import { random } from 'remotion';
import { AB, W, H } from './Objetos';
import { Ben, Humor } from './Teste';

// Episódio "Eingeschneit: 48 Stunden im Auto". Cenas completas (fundo próprio, sem a Sala do bunker).

export const Neve: React.FC<{ f: number; n?: number; vel?: number; op?: number }> = ({ f, n = 90, vel = 1, op = 0.9 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const sx = (random(`ax${i}`) * (W + 200) + Math.sin((f + i * 17) / 22) * 30 - f * 0.6 * vel) % (W + 200);
      const sy = ((random(`ay${i}`) * H + f * (1.6 + random(`av${i}`) * 2.2) * vel) % (H + 40)) - 20;
      return <circle key={i} cx={sx < -100 ? sx + W + 200 : sx} cy={sy} r={2.5 + random(`ar${i}`) * 4} fill="#fff" opacity={op} />;
    })}
  </g>
);

// Céu noturno, faixa da autobahn, montes de neve, fila de carros e caminhões parados
export const Bahn: React.FC<{ f: number; noite?: number; luzes?: number; quer?: boolean; helfer?: boolean; raeum?: number; trocken?: boolean }> = ({ f, noite = 1, luzes = 1, quer, helfer, raeum = 0, trocken }) => (
  <g>
    <rect width={W} height={H} fill={noite ? '#0d1626' : '#8fa6bd'} />
    <rect y={380} width={W} height={H - 380} fill={trocken ? (noite ? '#22302a' : '#7f9a6a') : noite ? '#c9d4e0' : '#eef3f7'} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-200 + i * 700} 400 Q${150 + i * 700} ${300 - i * 20} ${500 + i * 700} 400 Z`} fill={noite ? '#1a2638' : '#b9c8d6'} />)}
    <path d={`M0 560 L${W} 470 L${W} 760 L0 980 Z`} fill={trocken ? (noite ? '#2c3236' : '#6b7377') : noite ? '#8e9aa8' : '#cfd8e1'} />
    <path d={`M0 760 L${W} 600`} stroke="#ffffff" strokeWidth={8} strokeDasharray="60 50" opacity={0.5} />
    {Array.from({ length: 7 }).map((_, i) => {
      const x = 1750 - i * 270, y = 520 + i * 42, s = 0.55 + i * 0.09;
      const lkw = i % 3 === 1;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {lkw ? <g><rect x={-260} y={-260} width={420} height={210} rx={10} fill="#d7dde3" stroke="#6b7884" strokeWidth={6} /><rect x={170} y={-200} width={120} height={150} rx={14} fill="#c2453a" /><rect x={200} y={-185} width={70} height={55} fill="#1d2a38" /></g>
            : <g><path d="M-170 -60 Q-160 -150 -60 -160 L80 -160 Q150 -150 170 -60 Z" fill={['#3b78c2', '#7a2f2f', '#4b5563', '#2f6f4f'][i % 4]} /><rect x={-190} y={-70} width={380} height={70} rx={18} fill={['#2f63a3', '#6a2626', '#3c444f', '#275d42'][i % 4]} /><rect x={-110} y={-150} width={190} height={70} rx={10} fill="#1d2a38" /></g>}
          {!trocken && <path d={`M${lkw ? -270 : -190} ${lkw ? -258 : -150} Q0 ${lkw ? -300 : -200} ${lkw ? 300 : 190} ${lkw ? -258 : -150}`} fill="#f4f8fb" />}
          {[-120, 110].map((wx) => <circle key={wx} cx={wx} cy={0} r={34} fill="#1b1f24" />)}
          {!trocken && <rect x={-200} y={-10} width={400} height={40} fill="#e7eef4" />}
          {luzes > 0 && <g opacity={0.9 * luzes * (lkw ? 1 : 0.8 + 0.2 * Math.sin(f / 7 + i))}><circle cx={-180} cy={-40} r={12} fill="#ff3a2a" /><circle cx={170} cy={-40} r={12} fill="#ff3a2a" /></g>}
        </g>
      );
    })}
    {quer && <g transform="translate(330 640) rotate(-18) scale(0.95)"><rect x={-320} y={-220} width={520} height={220} rx={10} fill="#e9edf1" stroke="#6b7884" strokeWidth={6} /><rect x={200} y={-170} width={140} height={170} rx={16} fill="#2f5fa3" /><text x={-60} y={-90} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={60} fill="#9aa6b2">SPEDITION</text></g>}
    {raeum > 0 && <g transform={`translate(${W + 300 - raeum * 900} 470)`}><rect x={-200} y={-200} width={360} height={200} rx={12} fill="#f08a1c" /><rect x={60} y={-170} width={90} height={70} fill="#1d2a38" /><path d="M-260 -10 L-200 -120 L-200 0 Z" fill="#c9cfd5" /><circle cx={-110} cy={0} r={40} fill="#1b1f24" /><circle cx={90} cy={0} r={40} fill="#1b1f24" />{f % 16 < 8 && <circle cx={0} cy={-215} r={20} fill="#ffb020" />}</g>}
    {helfer && <g transform="translate(980 760)"><circle cx={0} cy={-190} r={34} fill="#e2a877" /><rect x={-40} y={-156} width={80} height={130} rx={18} fill="#d63b2f" /><rect x={-40} y={-120} width={80} height={14} fill="#f4f4f4" /><rect x={50} y={-140} width={60} height={70} rx={8} fill="#c9a26a" /></g>}
    {!trocken && <Neve f={f} n={110} />}
  </g>
);

// Vista de frente do carro: capô, para-brisa com neve nas bordas, Ben no banco do motorista
export const AutoFront: React.FC<{ f: number; boca: number; humor?: Humor; schnee?: number; licht?: number; motor?: boolean; dampf?: boolean; gesto?: number; apontar?: number; maoCabeca?: boolean; olhar?: number }> = ({ f, boca, humor = 'neutro', schnee = 0.3, licht = 0.5, motor, dampf, gesto = 0, apontar = 0, maoCabeca, olhar = 0 }) => {
  const vib = motor ? Math.sin(f * 2.1) * 1.2 : 0;
  return (
    <g>
      <rect width={W} height={H} fill="#0d1626" />
      <rect y={700} width={W} height={H - 700} fill="#c9d4e0" />
      <g transform={`translate(0 ${vib})`}>
        {/* carroceria */}
        <path d="M260 1080 L300 640 Q320 560 420 540 L1500 540 Q1600 560 1620 640 L1660 1080 Z" fill="#3b78c2" />
        <path d="M430 560 L560 190 Q580 150 640 150 L1280 150 Q1340 150 1360 190 L1490 560 Z" fill="#2f63a3" />
        {/* para-brisa */}
        <path d="M480 540 L600 210 L1320 210 L1440 540 Z" fill="#14202e" />
        <g clipPath="url(#vidroAuto)">
          <clipPath id="vidroAuto"><path d="M480 540 L600 210 L1320 210 L1440 540 Z" /></clipPath>
          <rect x={480} y={210} width={960} height={330} fill={`rgba(255,190,110,${0.08 + 0.18 * licht})`} />
          <g transform="translate(960 935)"><Ben x={0} y={0} k={1.3} humor={humor} fala={boca} gesto={gesto} apontar={apontar} maoCabeca={maoCabeca} olhar={olhar} /></g>
          {/* volante */}
          <ellipse cx={960} cy={560} rx={210} ry={70} fill="none" stroke="#11161c" strokeWidth={26} />
          {/* neve acumulada nas bordas do vidro */}
          <path d={`M480 540 L${480 + 80 * schnee} ${540 - 330 * schnee} L${600 + 30 * schnee} 210 L600 210 Z`} fill="#eef4f9" opacity={0.95} />
          <path d={`M1440 540 L${1440 - 80 * schnee} ${540 - 330 * schnee} L${1320 - 30 * schnee} 210 L1320 210 Z`} fill="#eef4f9" opacity={0.95} />
          <rect x={480} y={540 - 110 * schnee} width={960} height={110 * schnee + 4} fill="#eef4f9" opacity={0.96} />
          {dampf && Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={520 + random(`dx${i}`) * 880} cy={230 + random(`dy${i}`) * 280} r={14 + random(`dr${i}`) * 30} fill="#dfe9f2" opacity={0.22} />)}
        </g>
        <path d="M480 540 L600 210 L1320 210 L1440 540 Z" fill="none" stroke="#1f4f86" strokeWidth={18} />
        {/* teto com neve */}
        <path d={`M560 190 Q760 ${150 - 70 * schnee} 960 ${140 - 90 * schnee} Q1160 ${150 - 70 * schnee} 1360 190 Z`} fill="#f4f8fb" />
        {/* capô e neve */}
        <path d={`M300 640 Q960 ${560 - 60 * schnee} 1620 640 L1620 ${700 + 30 * schnee} Q960 ${640 - 40 * schnee} 300 ${700 + 30 * schnee} Z`} fill="#f4f8fb" />
        {/* faróis e grade */}
        <rect x={330} y={760} width={260} height={90} rx={30} fill={licht > 0.2 ? '#ffe9a8' : '#cfd6dc'} />
        <rect x={1330} y={760} width={260} height={90} rx={30} fill={licht > 0.2 ? '#ffe9a8' : '#cfd6dc'} />
        <rect x={700} y={780} width={520} height={110} rx={20} fill="#1b2633" />
        <rect x={860} y={920} width={200} height={50} rx={6} fill="#f2f2f2" /><text x={960} y={958} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={34} fill="#22303a">B · EN 72</text>
        {/* neve na frente do para-choque */}
        <path d={`M200 ${1080 - 120 * schnee} Q960 ${960 - 160 * schnee} 1720 ${1080 - 120 * schnee} L1720 1080 L200 1080 Z`} fill="#f4f8fb" />
        {/* limpadores */}
        <line x1={720} y1={530} x2={980} y2={470} stroke="#0d1218" strokeWidth={10} strokeLinecap="round" />
        <line x1={1080} y1={530} x2={1330} y2={470} stroke="#0d1218" strokeWidth={10} strokeLinecap="round" />
      </g>
      {motor && Array.from({ length: 4 }).map((_, i) => { const c = ((f + i * 17) % 68) / 68; return <ellipse key={i} cx={1680 + c * 160} cy={1000 - c * 220} rx={40 + c * 80} ry={26 + c * 40} fill="#e9eef3" opacity={(1 - c) * 0.5} />; })}
      <Neve f={f} n={80} />
    </g>
  );
};

// Escapamento atrás do carro com a neve subindo (perigo de CO)
export const Auspuff: React.FC<{ x: number; y: number; f: number; zu: number; frei?: boolean }> = ({ x, y, f, zu, frei }) => {
  const nz = frei ? 0 : zu;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-520} y={-420} width={1040} height={360} rx={30} fill="#7a2f2f" />
      <rect x={-500} y={-90} width={1000} height={60} rx={16} fill="#5e2323" />
      <rect x={-460} y={-380} width={220} height={90} rx={14} fill="#ff4a3a" opacity={0.9} /><rect x={240} y={-380} width={220} height={90} rx={14} fill="#ff4a3a" opacity={0.9} />
      <rect x={-140} y={-300} width={280} height={70} rx={8} fill="#f2f2f2" />
      {[-380, 380].map((wx) => <g key={wx}><circle cx={wx} cy={0} r={95} fill="#1b1f24" /><circle cx={wx} cy={0} r={40} fill="#59626b" /></g>)}
      <rect x={180} y={-40} width={150} height={44} rx={22} fill="#8d969e" stroke="#4b535a" strokeWidth={5} />
      <ellipse cx={330} cy={-18} rx={14} ry={22} fill="#1b1f24" />
      {!frei && nz < 0.9 && Array.from({ length: 4 }).map((_, i) => { const c = ((f + i * 15) % 60) / 60; return <ellipse key={i} cx={360 + c * 140} cy={-30 - c * 160} rx={30 + c * 60} ry={20 + c * 30} fill="#dfe6ec" opacity={(1 - c) * 0.6 * (1 - nz)} />; })}
      <path d={`M-620 ${140} L-620 ${80 - 160 * nz} Q0 ${40 - 200 * nz} 620 ${80 - 160 * nz} L620 140 Z`} fill="#f4f8fb" />
      {frei && <path d="M260 80 Q330 -60 420 80 Z" fill="#c9d4e0" />}
    </g>
  );
};

export const Tank: React.FC<{ x: number; y: number; s?: number; pct: number; val?: string }> = ({ x, y, s = 1, pct, val }) => {
  const a = -150 + 120 * pct;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={230} fill="#11171a" stroke="#4a585b" strokeWidth={10} />
      <path d="M-170 -100 A200 200 0 0 1 170 -100" stroke="#3a4446" strokeWidth={26} fill="none" />
      <path d="M-170 -100 A200 200 0 0 1 -110 -160" stroke="#d63b2f" strokeWidth={26} fill="none" />
      <text x={-185} y={-30} fontFamily={AB} fontWeight={900} fontSize={44} fill="#f3ead8">E</text>
      <text x={160} y={-30} fontFamily={AB} fontWeight={900} fontSize={44} fill="#f3ead8">F</text>
      <line x1={0} y1={40} x2={0} y2={-170} stroke="#ff6a3a" strokeWidth={12} strokeLinecap="round" transform={`rotate(${a + 90})`} />
      <circle cy={40} r={22} fill="#8d969e" />
      <path d="M-40 120 h50 v70 h-50 z M10 130 l30 20 v40" stroke="#f3ead8" strokeWidth={8} fill="none" />
      {val && <text x={0} y={-60} textAnchor="middle" fontFamily={AB} fontWeight={900} fontSize={60} fill="#f3ead8">{val}</text>}
    </g>
  );
};
