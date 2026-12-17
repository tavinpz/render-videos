import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { CHAO } from './Objetos';

// Figurantes no mesmo traço do Ben (cabeça arredondada, olho grande). Personagens próprios e genéricos.
type T = { haut: string; haar: string; top: string; hose: string; s: number; stil: 'dutt' | 'kurz' | 'lang' | 'glatze' | 'muetze' | 'zopf'; brille?: boolean; bart?: boolean; verband?: boolean; ranzen?: boolean };
export const TYP: Record<string, T> = {
  oma: { haut: '#eec3a0', haar: '#d9dde0', top: '#7a4f86', hose: '#4a4157', s: 0.88, stil: 'dutt', brille: true },
  omav: { haut: '#eec3a0', haar: '#d9dde0', top: '#7a4f86', hose: '#4a4157', s: 0.88, stil: 'dutt', brille: true, verband: true },
  opa: { haut: '#e8b893', haar: '#e4e6e8', top: '#5c7355', hose: '#4c4a3c', s: 0.95, stil: 'glatze', brille: true, bart: true },
  mann: { haut: '#d9a074', haar: '#2b211b', top: '#3f5f86', hose: '#2f3640', s: 1, stil: 'kurz', bart: true },
  frau: { haut: '#c98d62', haar: '#3a2118', top: '#b5483f', hose: '#33404f', s: 0.95, stil: 'lang' },
  lena: { haut: '#f0b98c', haar: '#7a4f30', top: '#2f7f86', hose: '#33404f', s: 0.94, stil: 'zopf' },
  lenav: { haut: '#f0b98c', haar: '#7a4f30', top: '#2f7f86', hose: '#33404f', s: 0.94, stil: 'zopf', verband: true },
  kind: { haut: '#f2c49d', haar: '#8a5a2e', top: '#e2b33c', hose: '#3b5f8a', s: 0.66, stil: 'zopf' },
  junge: { haut: '#dba57a', haar: '#2f2119', top: '#3f9b5a', hose: '#4a5560', s: 0.66, stil: 'kurz', ranzen: true },
  arbeiter: { haut: '#b97d52', haar: '#1f1814', top: '#2f63a3', hose: '#2f63a3', s: 1, stil: 'muetze', bart: true },
  nachbar: { haut: '#eab08a', haar: '#8c8f92', top: '#8a6a3a', hose: '#3a3f45', s: 1, stil: 'glatze' },
  helfer: { haut: '#dca37a', haar: '#33251c', top: '#d63b2f', hose: '#26313d', s: 1, stil: 'muetze' },
};

export const Fig: React.FC<{ typ: string; x: number; y: number; k?: number; h?: string; ol?: number; fala?: number; arm?: number; sitzt?: boolean; kalt?: boolean; seed?: number }> = ({ typ, x, y, k = 1, h = 'n', ol = 0, fala = 0, arm = 0, sitzt, kalt, seed = 0 }) => {
  const f = useCurrentFrame(); const t = TYP[typ] || TYP.mann; const K = k * t.s;
  const resp = Math.sin(f / 17 + seed * 2) * 3, ciclo = (f + seed * 41) % 110, pisca = ciclo < 5 ? 1 - Math.abs(ciclo - 2) / 2.5 : 0;
  const ang = h === 'm' ? 1.22 : 1, ab = ang * (1 - 0.92 * pisca), sob = { m: -20, p: -13, s: 5, c: 8, n: 0 }[h] ?? 0, trem = h === 'm' ? Math.sin(f * 1.8 + seed) * 1.4 : 0;
  const mx = 106 + arm * 96, my = -176 - arm * 168, ab2 = Math.min(1, fala * 1.5);
  return (
    <g transform={`translate(${x + trem} ${y + (sitzt ? 100 * K : 0)}) scale(${K})`}>
      <ellipse cx={0} cy={sitzt ? -100 : 4} rx={128} ry={20} fill="#000" opacity={0.35} />
      {sitzt ? <g><path d="M-70 -170 Q-120 -120 -30 -108 L70 -108 Q120 -120 70 -170 Z" fill={t.hose} /><rect x={-92} y={-128} width={70} height={30} rx={14} fill="#2a2320" /><rect x={30} y={-128} width={70} height={30} rx={14} fill="#2a2320" /></g>
        : <g><rect x={-54} y={-158} width={46} height={150} rx={16} fill={t.hose} /><rect x={8} y={-158} width={46} height={150} rx={16} fill={t.hose} /><rect x={-66} y={-30} width={62} height={32} rx={13} fill="#2a2320" /><rect x={4} y={-30} width={62} height={32} rx={13} fill="#2a2320" /></g>}
      <g transform={`translate(0 ${resp})`}>
        {t.ranzen && <rect x={-128} y={-330} width={110} height={150} rx={22} fill="#c2453a" />}
        {t.stil === 'lang' && <path d="M-104 -480 Q-132 -330 -84 -290 L84 -290 Q132 -330 104 -480 Z" fill={t.haar} />}
        <path d={`M-92 -304 Q-136 -250 -112 -158`} stroke={t.top} strokeWidth={44} strokeLinecap="round" fill="none" /><circle cx={-112} cy={-172} r={24} fill={t.haut} />
        <path d="M-102 -326 Q-110 -342 -68 -344 L68 -344 Q110 -342 102 -326 L88 -150 Q0 -134 -88 -150 Z" fill={t.top} /><path d="M-102 -326 L-88 -150 Q-60 -144 -40 -141 L-54 -344 L-68 -344 Q-110 -342 -102 -326 Z" fill="#000" opacity={0.16} />
        <path d={`M92 -304 Q${130 + arm * 30} ${-250 - arm * 40} ${mx} ${my + 14}`} stroke={t.top} strokeWidth={44} strokeLinecap="round" fill="none" /><circle cx={mx} cy={my} r={24} fill={t.haut} />
        {t.verband && <path d={`M${98 + arm * 60} ${-250 - arm * 70} L${mx - 2} ${my - 8}`} stroke="#f7f4ec" strokeWidth={52} strokeLinecap="butt" />}
        <rect x={-25} y={-372} width={50} height={40} rx={14} fill={t.haut} />
        {kalt && <rect x={-62} y={-374} width={124} height={44} rx={20} fill="#3f6f9a" />}
        <g transform={`rotate(${ol * 4} 0 -360) translate(${ol * 6} 0)`}>
          <circle cx={-98} cy={-436} r={20} fill={t.haut} /><circle cx={98} cy={-436} r={20} fill={t.haut} />
          <rect x={-96} y={-546} width={192} height={202} rx={88} fill={t.haut} /><path d="M-96 -460 Q-96 -350 -10 -345 Q-70 -372 -74 -470 Z" fill="#000" opacity={0.09} />
          {t.stil === 'dutt' && <g><circle cx={0} cy={-592} r={44} fill={t.haar} /><path d="M-102 -450 Q-112 -566 0 -570 Q112 -566 102 -450 Q92 -512 0 -520 Q-92 -512 -102 -450 Z" fill={t.haar} /></g>}
          {(t.stil === 'kurz' || t.stil === 'lang') && <path d="M-102 -462 Q-114 -576 0 -580 Q114 -576 102 -462 Q92 -520 30 -522 Q-50 -520 -102 -462 Z" fill={t.haar} />}
          {t.stil === 'zopf' && <g><path d="M-102 -455 Q-114 -576 0 -580 Q114 -576 102 -455 Q80 -530 0 -528 Q-80 -530 -102 -455 Z" fill={t.haar} /><path d="M94 -500 Q160 -480 134 -370 Q110 -400 96 -440 Z" fill={t.haar} /></g>}
          {t.stil === 'glatze' && <g><path d="M-100 -420 Q-112 -500 -88 -512 L-86 -440 Z" fill={t.haar} /><path d="M100 -420 Q112 -500 88 -512 L86 -440 Z" fill={t.haar} /></g>}
          {(t.stil === 'muetze' || kalt) && <g><path d="M-104 -496 Q-108 -606 0 -610 Q108 -606 104 -496 Z" fill={kalt ? '#8a3b5c' : t.top} /><rect x={-110} y={-514} width={220} height={30} rx={12} fill="#000" opacity={0.28} /></g>}
          {[-41, 41].map((ex, i) => <g key={i}>
            <ellipse cx={ex} cy={-440} rx={25} ry={28 * ab} fill="#fff" />{ab > 0.25 && <g><circle cx={ex + ol * 9} cy={-438} r={h === 'm' ? 9 : 12} fill="#3a2a1e" /><circle cx={ex + ol * 9 + 4} cy={-443} r={3.5} fill="#fff" /></g>}
            <rect x={ex - 27} y={-488 + (h === 'm' ? -14 : h === 'p' ? -6 : 0)} width={54} height={11} rx={5} fill={t.haar === '#d9dde0' || t.haar === '#e4e6e8' ? '#a9adb0' : t.haar} transform={`rotate(${i ? -sob : sob} ${ex} -482)`} /></g>)}
          {t.brille && <g fill="none" stroke="#4a4f55" strokeWidth={6}><circle cx={-41} cy={-440} r={34} /><circle cx={41} cy={-440} r={34} /><line x1={-8} y1={-442} x2={8} y2={-442} /></g>}
          {t.bart && <path d="M-72 -398 Q-66 -340 0 -338 Q66 -340 72 -398 Q40 -376 0 -378 Q-40 -376 -72 -398 Z" fill={t.haar} opacity={0.92} />}
          <path d="M-4 -420 Q9 -398 -7 -392" stroke="#000" strokeOpacity={0.28} strokeWidth={5} fill="none" strokeLinecap="round" />
          {ab2 > 0.14 ? <ellipse cx={0} cy={-366} rx={18 + ab2 * 5} ry={5 + ab2 * 14} fill="#4a1616" /> : <path d={h === 's' ? 'M-24 -372 Q0 -352 24 -372' : h === 'm' || h === 'p' ? 'M-22 -360 Q0 -374 22 -360' : 'M-19 -366 L19 -366'} stroke="#5a2018" strokeWidth={6} fill="none" strokeLinecap="round" />}
        </g>
      </g>
    </g>
  );
};

// Multidão sentada ao fundo (estação, abrigo)
export const Menge: React.FC<{ y?: number; n?: number; h?: string; kalt?: boolean }> = ({ y = CHAO + 30, n = 9, h = 'p', kalt }) => (
  <g opacity={0.97}>{Array.from({ length: n }).map((_, i) => <Fig key={i} typ={['mann', 'frau', 'opa', 'lena', 'nachbar', 'kind', 'oma', 'junge', 'arbeiter'][(i * 4 + 1) % 9]} x={130 + i * (1700 / Math.max(1, n - 1))} y={y + (i % 2) * 34} k={0.5 + (i % 2) * 0.05} h={i % 4 === 0 ? 'm' : h} sitzt ol={random(`mo${i}`) * 2 - 1} seed={i} kalt={kalt} />)}</g>
);

export const Wagen: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-150 -210 L170 -210 L130 -60 L-120 -60 Z" fill="#c9d2d6" opacity={0.5} stroke="#8d989c" strokeWidth={8} />{[-90, -40, 10, 60, 110].map((q) => <line key={q} x1={q} y1={-206} x2={q - 4} y2={-64} stroke="#8d989c" strokeWidth={5} />)}{[-170, -130, -95].map((q) => <line key={q} x1={-140} y1={q} x2={150} y2={q} stroke="#8d989c" strokeWidth={5} />)}<path d="M-150 -210 L-220 -260" stroke="#c2453a" strokeWidth={16} strokeLinecap="round" /><path d="M-110 -60 L-120 -24 L130 -24" stroke="#8d989c" strokeWidth={9} fill="none" />{[-100, 110].map((q) => <g key={q} transform={`translate(${q} -8) rotate(${f * 14})`}><circle r={22} fill="#2a2320" /><rect x={-3} y={-20} width={6} height={40} fill="#8d989c" /></g>)}</g>
);
