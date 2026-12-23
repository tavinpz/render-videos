import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Balao, CHAO, H, Janela, Livros, Luminaria, Mesa, P, Peao, Planta, Prateleira, Quadro, SANS, SLAB, Tapete, Trofeu, W, Papel } from '../tc/lib';
import '@fontsource/anton/400.css';

// Two Childhoods v3 "every type of X" (09/12/2026). Uma cena por vez, cheia de tela; corte seco a cada <= 3,2 s;
// câmera sempre andando; estudo falado em cima da cena (chip pequeno, nunca cartão parado).
// tempos.json: { total, beats: [{ t, d, txt, v, shots }], secoes: [{ t0, t1, n, nome, look }] }
type Ator = { r: string; look?: string; br?: string; hu?: string; x?: number; ol?: [number, number]; lag?: boolean; olhao?: boolean; id?: number; incl?: number };
type V = Record<string, any>;
type Beat = { t: number; d: number; txt: string; v: V; shots: { t: number; alvo: number | 'w' | 'v' }[] };
type Sec = { t0: number; t1: number; n: number; nome: string; look: string };
export type TemposTC3 = { total: number; beats: Beat[]; secoes: Sec[]; fim?: { t: number; titulo: string; looks?: string[] } };

export const ANTON = '"Anton", "Inter", sans-serif';
export const INK = '#1B1B1F';
// Visual de cada tipo de pai/mãe: cor da roupa + acessório. O filho é sempre coral (o mesmo personagem do canal).
export const LOOK: Record<string, { cor: string; ac?: string; coque?: boolean; oculos?: boolean; velho?: boolean }> = {
  spy: { cor: '#3A4A5E', ac: 'chapeu', oculos: true }, sgt: { cor: '#5E6B2E', ac: 'quepe' }, tiger: { cor: '#8E3B8E', oculos: true, coque: true },
  silent: { cor: '#7D8590', coque: true }, food: { cor: '#E6A23C', ac: 'avental', coque: true }, bubble: { cor: '#8E7CC3', ac: 'capacete' },
  hand: { cor: '#7A2E2E' }, warm: { cor: '#3E9A78', coque: true }, mom: { cor: '#D35D8C', coque: true }, dad: { cor: '#2F6FA8' },
  golden: { cor: '#E5B53A', ac: 'coroa' }, scape: { cor: '#6B6F7A' }, lost: { cor: '#A9B4C2' }, fixer: { cor: '#3E9A8F', ac: 'gravata' },
  clown: { cor: '#F07B3F', ac: 'nariz' }, parent: { cor: '#6C5B7B', coque: true }, boss: { cor: '#2C3E50', ac: 'gravata' }, partner: { cor: '#4DA56D' },
  therapist: { cor: '#9B7653', oculos: true, velho: true }, kid: { cor: P.coral }, adult: { cor: P.coral }, old: { cor: '#7D8590', velho: true, oculos: true },
  sib: { cor: '#3F82C7' }, baby: { cor: '#F4B91E' }, c1: { cor: '#3F82C7' }, c2: { cor: '#4DA56D' }, c3: { cor: '#E6A23C' }, c4: { cor: '#D35D8C' }, c5: { cor: '#8E7CC3' }, c6: { cor: '#7D8590' },
  // 17/12/2026 (tc014–tc018)
  volcano: { cor: '#3B3B47', coque: true }, faraway: { cor: '#2F6FA8', ac: 'megafone' }, sixpm: { cor: '#7D8590', ac: 'gravata' }, smiler: { cor: '#D35D8C', coque: true, oculos: true }, sorry: { cor: '#8E7CC3' }, sideline: { cor: '#E6A23C', ac: 'bone' }, loop: { cor: '#3E9A78', coque: true },
  borrower: { cor: '#4DA56D', ac: 'bone' }, score: { cor: '#E5B53A', ac: 'coroa' }, leak: { cor: '#D35D8C', ac: 'laco' }, kidding: { cor: '#F07B3F', ac: 'nariz' }, parttime: { cor: '#3F82C7', ac: 'fones' }, mainchar: { cor: '#8E3B8E', ac: 'estrela' }, faded: { cor: '#A9B4C2' },
  lawyer: { cor: '#2C3E50', ac: 'gravata', oculos: true }, crier: { cor: '#D35D8C', ac: 'megafone', coque: true }, collapse: { cor: '#7FA7C9', coque: true }, mini: { cor: '#E6A23C' }, repair: { cor: '#5E6B2E', ac: 'capacete' }, detective: { cor: '#3A4A5E', ac: 'chapeu' }, warmth: { cor: '#3E9A78', coque: true },
  popular: { cor: '#E5B53A', ac: 'coroa' }, straight: { cor: '#3F82C7', oculos: true }, bullied: { cor: '#7D8590', oculos: true }, quiet: { cor: '#8E7CC3', ac: 'fones' }, newkid: { cor: '#4DA56D', ac: 'bone' }, you: { cor: P.coral },
  // 23/12/2026 (tc019, tc020)
  amnesiac: { cor: '#A9B4C2', coque: true }, martyr: { cor: '#7FA7C9', coque: true }, gifter: { cor: '#E6A23C', ac: 'laco' }, calendar: { cor: '#2C3E50', ac: 'gravata', oculos: true }, press: { cor: '#D35D8C', ac: 'megafone', coque: true }, diagnosis: { cor: '#3E9A8F', oculos: true }, owner: { cor: '#2F6FA8' },
  audition: { cor: '#E5B53A', ac: 'estrela' }, weather: { cor: '#3B3B47', ac: 'laco' }, empty: { cor: '#7D8590', ac: 'capuz' }, nurse: { cor: '#3E9A78', ac: 'avental', coque: true }, warroom: { cor: '#7A2E2E', coque: true }, goodkid: { cor: '#8E7CC3', ac: 'laco' }, calm: { cor: '#4DA56D' },
  threat: { cor: '#7A2E2E', coque: true }, money: { cor: '#4DA56D', ac: 'gravata' }, farm: { cor: '#E6A23C', ac: 'avental', coque: true }, fine: { cor: '#7FA7C9', coque: true }, hero: { cor: '#2F6FA8', ac: 'bone' }, grown: { cor: P.coral }, santa: { cor: '#C0392B', ac: 'gorro' },
};
const ALT: Record<string, number> = { P: 440, K: 285, A: 405, Z: 410, B: 425, T: 395, S: 300, Y: 215, O: 400 };
const TIPO: Record<string, any> = { P: 'pai', K: 'sam', A: 'sam', Z: 'filho', B: 'pai', T: 'pai', S: 'filho', Y: 'sam', O: 'pai' };

// ---------- acessórios (desenhados sobre a cabeça do peão) ----------
const Acessorio: React.FC<{ ac?: string; x: number; topo: number; rh: number; cor: string }> = ({ ac, x, topo, rh, cor }) => {
  if (!ac) return null;
  const cx = x, cy = topo + rh;
  if (ac === 'quepe') return <g><path d={`M ${cx - rh * 1.05} ${cy - rh * 0.45} Q ${cx} ${cy - rh * 1.65} ${cx + rh * 1.05} ${cy - rh * 0.45} Z`} fill="#4A5524" stroke={INK} strokeWidth={4} /><path d={`M ${cx - rh * 1.25} ${cy - rh * 0.42} L ${cx + rh * 1.25} ${cy - rh * 0.42}`} stroke={INK} strokeWidth={rh * 0.16} strokeLinecap="round" /><circle cx={cx} cy={cy - rh * 0.95} r={rh * 0.13} fill="#F4B91E" /></g>;
  if (ac === 'chapeu') return <g><ellipse cx={cx} cy={cy - rh * 0.55} rx={rh * 1.45} ry={rh * 0.2} fill="#2B3440" stroke={INK} strokeWidth={4} /><path d={`M ${cx - rh * 0.8} ${cy - rh * 0.55} L ${cx - rh * 0.7} ${cy - rh * 1.45} Q ${cx} ${cy - rh * 1.7} ${cx + rh * 0.7} ${cy - rh * 1.45} L ${cx + rh * 0.8} ${cy - rh * 0.55} Z`} fill="#2B3440" stroke={INK} strokeWidth={4} /><rect x={cx - rh * 0.78} y={cy - rh * 0.8} width={rh * 1.56} height={rh * 0.2} fill="#8B1E1E" /></g>;
  if (ac === 'capacete') return <g><path d={`M ${cx - rh * 1.1} ${cy - rh * 0.2} A ${rh * 1.1} ${rh * 1.15} 0 0 1 ${cx + rh * 1.1} ${cy - rh * 0.2} Z`} fill="#F4B91E" stroke={INK} strokeWidth={4} /><path d={`M ${cx} ${cy - rh * 1.3} L ${cx} ${cy - rh * 0.25}`} stroke={INK} strokeWidth={4} /></g>;
  if (ac === 'coroa') return <path d={`M ${cx - rh * 0.7} ${cy - rh * 0.8} l 0 ${-rh * 0.75} l ${rh * 0.35} ${rh * 0.4} l ${rh * 0.35} ${-rh * 0.55} l ${rh * 0.35} ${rh * 0.55} l ${rh * 0.35} ${-rh * 0.4} l 0 ${rh * 0.75} Z`} fill="#F4B91E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  if (ac === 'nariz') return <circle cx={cx} cy={cy + rh * 0.25} r={rh * 0.22} fill="#E5533D" stroke={INK} strokeWidth={3} />;
  if (ac === 'avental') return <path d={`M ${cx - rh * 0.6} ${topo + rh * 2.3} L ${cx + rh * 0.6} ${topo + rh * 2.3} L ${cx + rh * 0.9} ${topo + rh * 4.6} L ${cx - rh * 0.9} ${topo + rh * 4.6} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={0.95} />;
  if (ac === 'gravata') return <path d={`M ${cx} ${topo + rh * 2.1} l ${-rh * 0.18} ${rh * 0.3} l ${rh * 0.18} ${rh * 1.3} l ${rh * 0.18} ${-rh * 1.3} Z`} fill="#C0392B" stroke={INK} strokeWidth={3} />;
  if (ac === 'gorro') return <g><path d={`M ${cx - rh * 1.02} ${cy - rh * 0.5} Q ${cx - rh * 0.5} ${cy - rh * 1.9} ${cx + rh * 1.35} ${cy - rh * 1.35} Q ${cx + rh * 0.75} ${cy - rh * 1.2} ${cx + rh * 1.02} ${cy - rh * 0.5} Z`} fill="#D7261E" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><rect x={cx - rh * 1.15} y={cy - rh * 0.72} width={rh * 2.3} height={rh * 0.4} rx={rh * 0.2} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><circle cx={cx + rh * 1.4} cy={cy - rh * 1.3} r={rh * 0.24} fill="#FFFFFF" stroke={INK} strokeWidth={4} /></g>;
  if (ac === 'bone') return <g><path d={`M ${cx - rh * 1.02} ${cy - rh * 0.42} Q ${cx} ${cy - rh * 1.75} ${cx + rh * 1.02} ${cy - rh * 0.42} Z`} fill="#D7261E" stroke={INK} strokeWidth={4} /><path d={`M ${cx + rh * 0.2} ${cy - rh * 0.44} Q ${cx + rh * 1.2} ${cy - rh * 0.62} ${cx + rh * 1.7} ${cy - rh * 0.28} Q ${cx + rh * 1} ${cy - rh * 0.22} ${cx + rh * 0.2} ${cy - rh * 0.34} Z`} fill="#A81B15" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle cx={cx} cy={cy - rh * 1.1} r={rh * 0.09} fill="#A81B15" stroke={INK} strokeWidth={3} /></g>;
  if (ac === 'laco') return <g transform={`translate(${cx + rh * 0.45} ${cy - rh * 0.95})`}><path d={`M 0 0 L ${-rh * 0.55} ${-rh * 0.34} L ${-rh * 0.55} ${rh * 0.34} Z M 0 0 L ${rh * 0.55} ${-rh * 0.34} L ${rh * 0.55} ${rh * 0.34} Z`} fill="#F4B91E" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle r={rh * 0.15} fill="#F4B91E" stroke={INK} strokeWidth={4} /></g>;
  if (ac === 'capuz') return <path d={`M ${cx - rh * 1.12} ${cy + rh * 0.75} Q ${cx - rh * 1.35} ${cy - rh * 1.25} ${cx} ${cy - rh * 1.25} Q ${cx + rh * 1.35} ${cy - rh * 1.25} ${cx + rh * 1.12} ${cy + rh * 0.75} Q ${cx + rh * 0.98} ${cy - rh * 0.55} ${cx} ${cy - rh * 0.6} Q ${cx - rh * 0.98} ${cy - rh * 0.55} ${cx - rh * 1.12} ${cy + rh * 0.75} Z`} fill={cor} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  if (ac === 'fones') return <g><path d={`M ${cx - rh * 1.02} ${cy} Q ${cx - rh * 1.05} ${cy - rh * 1.3} ${cx} ${cy - rh * 1.3} Q ${cx + rh * 1.05} ${cy - rh * 1.3} ${cx + rh * 1.02} ${cy}`} fill="none" stroke={INK} strokeWidth={rh * 0.2} /><rect x={cx - rh * 1.25} y={cy - rh * 0.3} width={rh * 0.4} height={rh * 0.75} rx={rh * 0.16} fill="#F4B91E" stroke={INK} strokeWidth={4} /><rect x={cx + rh * 0.85} y={cy - rh * 0.3} width={rh * 0.4} height={rh * 0.75} rx={rh * 0.16} fill="#F4B91E" stroke={INK} strokeWidth={4} /></g>;
  if (ac === 'estrela') return <path transform={`translate(${cx} ${cy - rh * 1.45}) scale(${rh / 34})`} d="M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 23 L 0 12 L -17 23 L -11 4 L -26 -8 L -7 -8 Z" fill="#F4B91E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  if (ac === 'megafone') return <g transform={`translate(${cx + rh * 0.95} ${cy + rh * 0.45}) rotate(-12)`}><path d={`M 0 ${-rh * 0.2} L ${rh * 1.1} ${-rh * 0.62} L ${rh * 1.1} ${rh * 0.62} L 0 ${rh * 0.2} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><rect x={rh * 1.02} y={-rh * 0.7} width={rh * 0.2} height={rh * 1.4} rx={rh * 0.08} fill="#E5533D" stroke={INK} strokeWidth={4} /><rect x={rh * 0.2} y={rh * 0.2} width={rh * 0.22} height={rh * 0.5} rx={rh * 0.08} fill="#E5533D" stroke={INK} strokeWidth={4} /></g>;
  return null;
};

export const Pessoa: React.FC<{ a: Ator; g: number; base?: number; esc?: number }> = ({ a, g, base = CHAO, esc = 1 }) => {
  const look = LOOK[a.look || (a.r === 'K' || a.r === 'A' || a.r === 'Y' ? 'kid' : a.r === 'Z' ? 'partner' : a.r === 'B' ? 'boss' : a.r === 'T' ? 'therapist' : 'parent')] || LOOK.parent;
  const h = (ALT[a.r] || 330) * esc, x = a.x ?? 960, rh = h * 0.2;
  const seed = (a.id ?? 0) * 31 + x;
  const pisca = (g + seed) % 97 < 4 ? 1 : 0, bob = Math.sin(g / 11 + seed) * 5;
  return (
    <g transform={`translate(0 ${bob})`}>
      <Peao x={x} base={base} h={h} tipo={TIPO[a.r] || 'pai'} cor={look.cor} humor={a.hu || 'neutro'} bracos={a.br || 'baixo'} g={g + seed}
        olhar={a.ol || [0, 0.1]} pisca={pisca} lagrima={a.lag} olhao={a.olhao} coque={look.coque} oculos={look.oculos} velho={look.velho || a.r === 'O'} incl={a.incl || 0} />
      <Acessorio ac={look.ac} x={x} topo={base - h} rh={rh} cor={look.cor} />
    </g>
  );
};

// ---------- cenários (cheios de tela) ----------
const Parede: React.FC<{ cor: string; cor2: string; chao?: string; chao2?: string; noite?: boolean }> = ({ cor, cor2, chao = '#B98557', chao2 = '#9C6C43', noite }) => (
  <g>
    <defs><radialGradient id={'pw' + cor} cx="50%" cy="30%" r="85%"><stop offset="0%" stopColor={cor2} /><stop offset="100%" stopColor={cor} /></radialGradient>
      <linearGradient id={'pc' + chao} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={chao} /><stop offset="100%" stopColor={chao2} /></linearGradient></defs>
    <rect x={-400} y={-300} width={W + 800} height={CHAO + 300} fill={`url(#pw${cor})`} />
    <rect x={-400} y={CHAO - 26} width={W + 800} height={26} fill="#FFFFFF" opacity={0.9} />
    <rect x={-400} y={CHAO} width={W + 800} height={H - CHAO + 300} fill={`url(#pc${chao})`} />
    {[0, 1, 2].map((i) => <rect key={i} x={-400} y={CHAO + 70 + i * 86} width={W + 800} height={3} fill="#000" opacity={0.1} />)}
    <rect x={-400} y={CHAO} width={W + 800} height={12} fill="#000" opacity={0.12} />
    {noite && <rect x={-400} y={-300} width={W + 800} height={H + 600} fill="#121A40" opacity={0.28} />}
  </g>
);
const Cama: React.FC<{ x: number }> = ({ x }) => (
  <g><ellipse cx={x + 210} cy={CHAO + 8} rx={250} ry={16} fill="#000" opacity={0.18} />
    <rect x={x} y={CHAO - 250} width={30} height={250} rx={8} fill={P.madeiraEsc} /><rect x={x + 30} y={CHAO - 120} width={390} height={70} rx={14} fill="#FFFFFF" />
    <rect x={x + 120} y={CHAO - 140} width={300} height={70} rx={18} fill="#5B8FD6" /><rect x={x + 40} y={CHAO - 160} width={110} height={44} rx={18} fill="#F3EEE4" />
    <rect x={x + 30} y={CHAO - 50} width={390} height={50} fill={P.madeira} /><rect x={x + 410} y={CHAO - 170} width={26} height={170} rx={8} fill={P.madeiraEsc} /></g>
);
const Sofa: React.FC<{ x: number; cor?: string }> = ({ x, cor = '#E2A54A' }) => (
  <g><ellipse cx={x + 260} cy={CHAO + 8} rx={290} ry={16} fill="#000" opacity={0.18} />
    <rect x={x} y={CHAO - 250} width={520} height={150} rx={40} fill={cor} /><rect x={x - 30} y={CHAO - 170} width={80} height={150} rx={30} fill={cor} /><rect x={x + 470} y={CHAO - 170} width={80} height={150} rx={30} fill={cor} />
    <rect x={x + 30} y={CHAO - 130} width={460} height={90} rx={24} fill={cor} /><rect x={x + 30} y={CHAO - 130} width={460} height={90} rx={24} fill="#000" opacity={0.08} />
    <rect x={x + 20} y={CHAO - 40} width={20} height={40} fill={P.madeiraEsc} /><rect x={x + 480} y={CHAO - 40} width={20} height={40} fill={P.madeiraEsc} /></g>
);
const Bancada: React.FC<{ x: number; larg: number }> = ({ x, larg }) => (
  <g><rect x={x} y={CHAO - 200} width={larg} height={200} fill="#F1EDE4" /><rect x={x} y={CHAO - 214} width={larg} height={22} rx={6} fill="#6B7A8F" />
    {Array.from({ length: Math.floor(larg / 150) }).map((_, i) => <g key={i}><rect x={x + 14 + i * 150} y={CHAO - 180} width={130} height={160} rx={8} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth={4} /><rect x={x + 70 + i * 150} y={CHAO - 120} width={20} height={6} rx={3} fill="#8A8F99" /></g>)}
    {Array.from({ length: Math.floor(larg / 150) }).map((_, i) => <rect key={'u' + i} x={x + 14 + i * 150} y={CHAO - 620} width={130} height={150} rx={8} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth={4} />)}
  </g>
);
const Geladeira: React.FC<{ x: number }> = ({ x }) => (
  <g><rect x={x} y={CHAO - 430} width={190} height={430} rx={16} fill="#E9EEF2" stroke="#C5CDD6" strokeWidth={5} /><path d={`M ${x} ${CHAO - 290} l 190 0`} stroke="#C5CDD6" strokeWidth={5} /><rect x={x + 160} y={CHAO - 400} width={10} height={70} rx={5} fill="#9AA5B1" /><rect x={x + 160} y={CHAO - 260} width={10} height={90} rx={5} fill="#9AA5B1" />
    <rect x={x + 30} y={CHAO - 410} width={50} height={60} fill="#FFFFFF" transform={`rotate(-6 ${x + 55} ${CHAO - 380})`} /><rect x={x + 90} y={CHAO - 380} width={46} height={40} fill="#FFE27A" /></g>
);
const Pendente: React.FC<{ x: number }> = ({ x }) => <g><path d={`M ${x} -300 L ${x} 150`} stroke="#3B4A5E" strokeWidth={5} /><path d={`M ${x - 70} 210 Q ${x} 120 ${x + 70} 210 Z`} fill="#2F3B4C" /><ellipse cx={x} cy={214} rx={26} ry={10} fill="#FFE27A" /><path d={`M ${x - 60} 214 L ${x - 220} 700 L ${x + 220} 700 L ${x + 60} 214 Z`} fill="#FFE27A" opacity={0.1} /></g>;
const MesaJantar: React.FC<{ x: number; larg: number }> = ({ x, larg }) => (
  <g><ellipse cx={x + larg / 2} cy={CHAO + 10} rx={larg * 0.6} ry={18} fill="#000" opacity={0.18} />
    <rect x={x} y={CHAO - 210} width={larg} height={34} rx={10} fill={P.madeira} /><rect x={x} y={CHAO - 210} width={larg} height={10} rx={5} fill={P.madeiraCla} />
    <rect x={x + 30} y={CHAO - 176} width={22} height={176} fill={P.madeiraEsc} /><rect x={x + larg - 52} y={CHAO - 176} width={22} height={176} fill={P.madeiraEsc} />
    {[0.2, 0.5, 0.8].map((k, i) => <g key={i}><ellipse cx={x + larg * k} cy={CHAO - 214} rx={60} ry={13} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth={3} /><ellipse cx={x + larg * k} cy={CHAO - 218} rx={26} ry={6} fill={i === 1 ? '#6FBF73' : '#E8A25A'} /></g>)}
  </g>
);
const Escrivaninha: React.FC<{ x: number; tela?: string; g: number }> = ({ x, tela, g }) => (
  <g><Mesa x={x} lado="b" larg={420} />
    <rect x={x + 120} y={CHAO - 330} width={210} height={140} rx={10} fill="#2D3643" /><rect x={x + 132} y={CHAO - 318} width={186} height={112} rx={4} fill="#BFE0F7" />
    {tela ? <text x={x + 225} y={CHAO - 252} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={tela.length > 12 ? 18 : 24} fill="#17304B">{tela}</text>
      : <path d={`M ${x + 148} ${CHAO - 290} l 120 0 M ${x + 148} ${CHAO - 268} l 150 0 M ${x + 148} ${CHAO - 246} l 90 0`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
    <rect x={x + 205} y={CHAO - 190} width={40} height={40} fill="#2D3643" /><rect x={x + 150} y={CHAO - 160} width={150} height={10} rx={5} fill="#2D3643" />
    <rect x={x + 340} y={CHAO - 200} width={44} height={50} rx={8} fill="#E5533D" /><path d={`M ${x + 350} ${CHAO - 212} q 6 -18 0 -30 M ${x + 368} ${CHAO - 212} q 6 -18 0 -30`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5 + 0.3 * Math.sin(g / 8)} /></g>
);
const Cidade: React.FC<{ x: number; y: number; noite?: boolean }> = ({ x, y, noite }) => (
  <g><rect x={x - 12} y={y - 12} width={444} height={324} rx={14} fill="#FFFFFF" /><rect x={x} y={y} width={420} height={300} fill={noite ? '#1E2A55' : '#9AD6F7'} />
    {[[0, 160], [70, 110], [150, 190], [220, 80], [310, 140], [370, 170]].map(([dx, hh], i) => <g key={i}><rect x={x + dx} y={y + 300 - hh} width={62} height={hh} fill={noite ? '#33406E' : '#6F8FB0'} />{Array.from({ length: Math.floor(hh / 30) }).map((_, k) => <rect key={k} x={x + dx + 12} y={y + 300 - hh + 12 + k * 30} width={12} height={12} fill={noite ? '#FFE27A' : '#DDEFFB'} opacity={noite && (k + i) % 3 === 0 ? 0.3 : 0.9} />)}</g>)}
    <path d={`M ${x + 210} ${y} l 0 300 M ${x} ${y + 150} l 420 0`} stroke="#fff" strokeWidth={8} /></g>
);
const Porta: React.FC<{ x: number; aberta?: boolean }> = ({ x, aberta }) => (
  <g><rect x={x - 14} y={CHAO - 520} width={268} height={520} fill="#FFFFFF" /><rect x={x} y={CHAO - 506} width={240} height={506} fill={aberta ? '#BFE6FF' : '#8B5A3C'} />
    {aberta ? <path d={`M ${x} ${CHAO - 506} L ${x + 90} ${CHAO - 470} L ${x + 90} ${CHAO + 20} L ${x} ${CHAO}`} fill="#8B5A3C" /> : <><rect x={x + 30} y={CHAO - 470} width={180} height={190} rx={8} fill="#000" opacity={0.1} /><rect x={x + 30} y={CHAO - 250} width={180} height={210} rx={8} fill="#000" opacity={0.1} /><circle cx={x + 205} cy={CHAO - 250} r={12} fill="#F4B91E" /></>}
    <rect x={x - 120} y={CHAO - 400} width={14} height={400} fill={P.madeiraEsc} /><path d={`M ${x - 150} ${CHAO - 400} l 74 0`} stroke={P.madeiraEsc} strokeWidth={12} strokeLinecap="round" /><path d={`M ${x - 140} ${CHAO - 396} q -8 90 20 120 l 30 -120 Z`} fill="#C0392B" /></g>
);
const Lousa: React.FC<{ x: number; txt?: string }> = ({ x, txt }) => (
  <g><rect x={x - 16} y={226} width={792} height={392} rx={16} fill={P.madeira} /><rect x={x} y={242} width={760} height={360} rx={6} fill="#2E5C46" />
    <text x={x + 380} y={398} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={Math.min(96, 1060 / Math.max(1, (txt || 'TEST').length))} fill="#F4F1E8" opacity={0.92}>{txt || 'TEST'}</text></g>
);

const SETS: Record<string, { cor: string; cor2: string; chao?: string; chao2?: string }> = {
  bedroom: { cor: '#9DBFE6', cor2: '#C9DDF3' }, kitchen: { cor: '#F2C860', cor2: '#FCE5A8' }, living: { cor: '#A8D5BA', cor2: '#D4EEDC' },
  office: { cor: '#C9CED6', cor2: '#E7EAEE', chao: '#8C939E', chao2: '#727A86' }, dinner: { cor: '#E9A07F', cor2: '#F7CDB6' }, hall: { cor: '#D9C4E8', cor2: '#EFE3F6' },
  school: { cor: '#F3E3B5', cor2: '#FBF1D6' }, therapy: { cor: '#CFE3D8', cor2: '#EAF4EE' }, apart: { cor: '#B9C6E4', cor2: '#DDE5F4', chao: '#7E6A5A', chao2: '#65544A' },
};
export const Cenario: React.FC<{ s: string; n?: boolean; g: number; tela?: string; lousa?: string; aberta?: boolean }> = ({ s, n, g, tela, lousa, aberta }) => {
  const c = SETS[s] || SETS.living;
  const el: React.ReactNode[] = [<Parede key="p" cor={c.cor} cor2={c.cor2} chao={c.chao} chao2={c.chao2} noite={n} />];
  if (s === 'bedroom') el.push(<Janela key="j" x={1380} y={250} lado="b" noite={n} />, <Cama key="c" x={120} />, <Prateleira key="pr" x={700} y={420} lado="b" larg={260}><Livros x={20} lado="b" n={5} /><Trofeu x={200} lado="b" /></Prateleira>, <Planta key="pl" x={1780} g={g} />);
  if (s === 'kitchen') el.push(<Bancada key="b" x={60} larg={760} />, <Janela key="j" x={1000} y={230} lado="a" noite={n} />, <Geladeira key="f" x={1560} />, <Pendente key="pd" x={1100} />);
  if (s === 'living') el.push(<Janela key="j" x={1420} y={230} lado="b" noite={n} />, <Quadro key="q" x={260} y={300} cor="#7B61B5" />, <Quadro key="q2" x={420} y={330} cor="#F28B66" />, <Sofa key="s" x={640} />, <Luminaria key="l" x={1300} lado="b" />, <Tapete key="t" x={900} larg={900} lado="b" />, <Planta key="pl" x={140} g={g} />);
  if (s === 'office') el.push(<Cidade key="cd" x={1260} y={180} noite={n} />, <Escrivaninha key="e" x={300} tela={tela} g={g} />, <Planta key="pl" x={1780} g={g} />, <rect key="r" x={880} y={260} width={120} height={120} rx={60} fill="#FFFFFF" stroke="#2D3643" strokeWidth={8} />, <path key="rp" d={`M 940 320 l 0 -40 M 940 320 l ${28 * Math.cos(g / 40)} ${28 * Math.sin(g / 40)}`} stroke="#2D3643" strokeWidth={6} strokeLinecap="round" />);
  if (s === 'dinner') el.push(<Pendente key="pd" x={960} />, <Quadro key="q" x={300} y={280} />, <Janela key="j" x={1480} y={230} lado="a" noite={n} />, <MesaJantar key="m" x={520} larg={880} />);
  if (s === 'hall') el.push(<Porta key="pt" x={1300} aberta={aberta} />, <Quadro key="q" x={300} y={300} cor="#3E9A8F" />, <Planta key="pl" x={180} g={g} />);
  if (s === 'school') el.push(<Lousa key="ls" x={580} txt={lousa} />, <Planta key="pl" x={1780} g={g} />);
  if (s === 'therapy') el.push(<Janela key="j" x={1440} y={240} lado="b" />, <Sofa key="s" x={200} cor="#7FA7C9" />, <Prateleira key="pr" x={900} y={380} lado="b" larg={300}><Livros x={20} lado="b" n={5} /></Prateleira>, <Planta key="pl" x={1300} g={g} />);
  if (s === 'apart') el.push(<Cidade key="cd" x={1180} y={200} noite={n} />, <Sofa key="s" x={180} cor="#5C6B8A" />, <Luminaria key="l" x={900} lado="b" />);
  return <g>{el}</g>;
};

// ---------- objetos que entram por cima (pop) ----------
const pop = (g: number, t0: number, d = 9) => { const x = Math.min(1, Math.max(0, (g - t0) / d)); return x <= 0 ? 0 : 1 - Math.pow(1 - x, 3) + 0.16 * Math.sin(Math.PI * x); };
export const Celular: React.FC<{ x: number; y: number; txt?: string; pin?: boolean; g: number }> = ({ x, y, txt, pin, g }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(g / 7) * 3})`}>
    <rect x={-70} y={-130} width={140} height={260} rx={22} fill="#1F2630" stroke={INK} strokeWidth={5} /><rect x={-58} y={-108} width={116} height={210} rx={8} fill={pin ? '#DDEBD5' : '#FFFFFF'} />
    {pin ? <><path d="M -58 -20 L 58 10 M -20 -108 L 10 102 M -58 60 L 58 40" stroke="#FFFFFF" strokeWidth={10} /><path d="M 0 -64 a 22 22 0 0 1 22 22 c 0 18 -22 40 -22 40 c 0 0 -22 -22 -22 -40 a 22 22 0 0 1 22 -22 Z" fill="#E5533D" stroke={INK} strokeWidth={3} /><circle cx={0} cy={-42} r={8} fill="#fff" /></>
      : (() => { // texto grande, quebrado em até 4 linhas
        const ws = (txt || '...').split(' '), ls: string[] = []; ws.forEach((w) => { if (ls.length && (ls[ls.length - 1] + ' ' + w).length <= 8) ls[ls.length - 1] += ' ' + w; else ls.push(w); });
        const tam = Math.min(30, 156 / Math.max(3, ...ls.map((q) => q.length))), hb = ls.length * tam * 1.12 + 22;
        return <><rect x={-52} y={-94} width={104} height={hb} rx={12} fill="#DCE8F7" />{ls.map((q, i) => <text key={i} x={0} y={-94 + 11 + tam * 0.86 + i * tam * 1.12} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={tam} fill="#17304B">{q}</text>)}
          {hb < 130 && <rect x={-18} y={-94 + hb + 14} width={70} height={30} rx={10} fill="#3F82C7" opacity={0.85} />}</>; })()}
  </g>
);
export const Diario: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => (
  <g transform={`translate(${x} ${y}) rotate(${-8 + Math.sin(g / 9) * 2})`}><rect x={-70} y={-50} width={140} height={100} rx={8} fill="#C0392B" stroke={INK} strokeWidth={5} /><path d="M 0 -50 L 0 50" stroke={INK} strokeWidth={4} /><rect x={-60} y={-40} width={54} height={80} fill="#FBF3E4" /><rect x={6} y={-40} width={54} height={80} fill="#FBF3E4" /><path d="M -52 -24 l 38 0 M -52 -8 l 30 0 M 14 -24 l 38 0 M 14 -8 l 26 0" stroke="#17304B" strokeWidth={3} /><text x={0} y={-62} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={20} fill={INK}>DIARY</text></g>
);
export const Prancheta: React.FC<{ x: number; y: number; txt?: string }> = ({ x, y, txt }) => (
  <g transform={`translate(${x} ${y}) rotate(6)`}><rect x={-60} y={-80} width={120} height={160} rx={8} fill="#B07A45" stroke={INK} strokeWidth={5} /><rect x={-48} y={-64} width={96} height={134} fill="#FFFFFF" /><rect x={-22} y={-90} width={44} height={20} rx={6} fill="#8A8F99" stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={-40} y={-50 + i * 28} width={14} height={14} fill="none" stroke={INK} strokeWidth={3} /><path d={`M -38 ${-44 + i * 28} l 5 6 l 9 -12`} stroke={i < 2 ? '#2F7D56' : '#E5533D'} strokeWidth={4} fill="none" /><path d={`M -18 ${-43 + i * 28} l 50 0`} stroke="#9AA5B1" strokeWidth={4} /></g>)}
    {txt && <text x={0} y={108} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={26} fill={INK} stroke="#FFFFFF" strokeWidth={7} paintOrder="stroke">{txt}</text>}</g>
);
export const Nota: React.FC<{ x: number; y: number; txt: string; g: number }> = ({ x, y, txt, g }) => (
  <g><Papel x={x} y={y} nota={txt} rot={-6 + Math.sin(g / 10) * 2} larg={Math.max(120, Math.min(190, txt.length * 20))} cor="#C0392B" /><ellipse cx={x} cy={y - 6} rx={Math.max(70, Math.min(100, txt.length * 11))} ry={46} fill="none" stroke="#E5533D" strokeWidth={6} transform={`rotate(-10 ${x} ${y})`} /></g>
);
export const Prato: React.FC<{ x: number; y: number; cheio?: boolean }> = ({ x, y, cheio = true }) => (
  <g><ellipse cx={x} cy={y} rx={90} ry={24} fill="#FFFFFF" stroke={INK} strokeWidth={4} />{cheio && <><circle cx={x - 20} cy={y - 10} r={16} fill="#3E8E4E" /><circle cx={x + 4} cy={y - 14} r={18} fill="#4DA56D" /><circle cx={x + 26} cy={y - 8} r={14} fill="#3E8E4E" /></>}</g>
);
export const Pote: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g><rect x={x - 60} y={y - 120} width={120} height={130} rx={20} fill="#DDEFFB" opacity={0.85} stroke={INK} strokeWidth={4} /><rect x={x - 66} y={y - 136} width={132} height={24} rx={8} fill="#E5533D" stroke={INK} strokeWidth={4} />
    {Array.from({ length: n }).map((_, i) => <circle key={i} cx={x - 30 + (i % 3) * 30} cy={y - 20 - Math.floor(i / 3) * 30} r={13} fill="#C98B4B" stroke="#8A5A2B" strokeWidth={3} />)}
    <text x={x} y={y + 40} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={22} fill={INK}>{n} LEFT</text></g>
);
export const Relogio: React.FC<{ x: number; y: number; txt: string }> = ({ x, y, txt }) => (
  <g><rect x={x - Math.max(110, txt.length * 18 + 34)} y={y - 46} width={Math.max(220, txt.length * 36 + 68)} height={92} rx={18} fill="#1F2630" stroke="#FFFFFF" strokeWidth={5} /><text x={x} y={y + 22} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={700} fontSize={58} fill="#FF5A4E">{txt}</text></g>
);
export const Coracao: React.FC<{ x: number; y: number; s?: number; cor?: string }> = ({ x, y, s = 1, cor = '#E5533D' }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 30 C -60 -10 -40 -60 0 -30 C 40 -60 60 -10 0 30 Z" fill={cor} stroke={INK} strokeWidth={4} />
);
export const Carimbo2: React.FC<{ x: number; y: number; txt: string; cor?: string }> = ({ x, y, txt, cor = '#E5533D' }) => {
  const larg = txt.length * 40 + 60;
  return <g transform={`translate(${x} ${y}) rotate(-10)`}><rect x={-larg / 2} y={-50} width={larg} height={100} rx={12} fill="#FFFFFF" stroke={cor} strokeWidth={9} /><text x={0} y={24} textAnchor="middle" fontFamily={ANTON} fontSize={70} fill={cor} letterSpacing={3}>{txt}</text></g>;
};
export const Interroga: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => <text x={x} y={y + Math.sin(g / 6) * 6} textAnchor="middle" fontFamily={ANTON} fontSize={120} fill="#E5533D" stroke={INK} strokeWidth={4}>?</text>;
export const Gota: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => <path transform={`translate(${x} ${y + ((g * 2) % 30)})`} d="M 0 -26 Q 18 0 0 14 Q -18 0 0 -26 Z" fill="#7CC8F5" stroke={INK} strokeWidth={3} />;
export const Raios: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => <g>{[0, 1, 2].map((i) => <path key={i} d={`M ${x + i * 26 - 26} ${y} l 8 -30`} stroke="#E5533D" strokeWidth={8} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(g / 3 + i)} />)}</g>;

// ---- 17/12/2026: grito, presente, moedas, cadeado, árvore e carteiras ----
export const Grito: React.FC<{ x: number; y: number; g: number; dir?: number }> = ({ x, y, g, dir = 1 }) => <g>{[0, 1, 2].map((i) => { const k = ((g / 9 + i / 3) % 1), R = 40 + k * 170; return <path key={i} d={`M ${x + dir * R * 0.8} ${y - R * 0.6} Q ${x + dir * R * 1.35} ${y} ${x + dir * R * 0.8} ${y + R * 0.6}`} fill="none" stroke="#E5533D" strokeWidth={15 - k * 8} strokeLinecap="round" opacity={1 - k} />; })}</g>;
export const Presente: React.FC<{ x: number; y: number; s?: number; cor?: string }> = ({ x, y, s = 1, cor = '#D7261E' }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-60} y={-80} width={120} height={80} rx={6} fill={cor} stroke={INK} strokeWidth={5} /><rect x={-68} y={-104} width={136} height={30} rx={6} fill={cor} stroke={INK} strokeWidth={5} /><rect x={-12} y={-104} width={24} height={104} fill="#F4B91E" stroke={INK} strokeWidth={4} /><path d="M 0 -104 Q -46 -150 -50 -116 Q -44 -100 0 -104 Q 46 -150 50 -116 Q 44 -100 0 -104 Z" fill="#F4B91E" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>;
export const Moedas: React.FC<{ x: number; y: number; txt?: string }> = ({ x, y, txt }) => <g><rect x={x - 105} y={y - 60} width={210} height={104} rx={10} fill="#8FC79A" stroke={INK} strokeWidth={5} /><rect x={x - 90} y={y - 46} width={180} height={76} rx={6} fill="none" stroke="#2F7D56" strokeWidth={4} /><text x={x} y={y + 14} textAnchor="middle" fontFamily={ANTON} fontSize={Math.min(56, 300 / Math.max(3, (txt || '$').length) )} fill="#1F5B3C">{txt || '$'}</text></g>;
export const Cadeado: React.FC<{ x: number; y: number }> = ({ x, y }) => <g><path d={`M ${x - 34} ${y - 10} l 0 -34 a 34 34 0 0 1 68 0 l 0 34`} fill="none" stroke={INK} strokeWidth={15} /><rect x={x - 56} y={y - 14} width={112} height={88} rx={14} fill="#F4B91E" stroke={INK} strokeWidth={5} /><circle cx={x} cy={y + 22} r={11} fill={INK} /><rect x={x - 5} y={y + 24} width={10} height={26} rx={4} fill={INK} /></g>;
export const Arvore: React.FC<{ x: number; g: number }> = ({ x, g }) => <g><ellipse cx={x} cy={CHAO + 6} rx={150} ry={16} fill="#000" opacity={0.18} /><rect x={x - 20} y={CHAO - 60} width={40} height={60} fill={P.madeiraEsc} />{[[150, 50, 190], [120, 185, 170], [88, 305, 150]].map(([w, b, h], i) => <path key={i} d={`M ${x - w} ${CHAO - b} L ${x} ${CHAO - b - h} L ${x + w} ${CHAO - b} Z`} fill={i % 2 ? '#378055' : '#2F7D56'} stroke="#235F41" strokeWidth={4} strokeLinejoin="round" />)}
  {[[-90, 80], [-30, 100], [50, 78], [100, 70], [-60, 210], [10, 220], [66, 206], [-30, 330], [34, 336]].map(([dx, dy], i) => <circle key={i} cx={x + dx} cy={CHAO - dy} r={12} fill={['#E5533D', '#F4B91E', '#3F82C7'][i % 3]} opacity={0.65 + 0.35 * Math.sin(g / 8 + i * 2)} />)}
  <path transform={`translate(${x} ${CHAO - 470})`} d="M 0 -30 L 8 -9 L 30 -9 L 13 5 L 19 26 L 0 14 L -19 26 L -13 5 L -30 -9 L -8 -9 Z" fill="#F4B91E" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><Presente x={x - 170} y={CHAO} s={0.8} /><Presente x={x + 165} y={CHAO} s={0.65} cor="#3F82C7" /></g>;
const Carteiras: React.FC = () => <g>{[230, 960, 1690].map((x, i) => <g key={i}><rect x={x - 120} y={CHAO + 62} width={240} height={24} rx={8} fill={P.madeiraCla} stroke={P.madeiraEsc} strokeWidth={4} /><rect x={x - 100} y={CHAO + 86} width={16} height={130} fill="#6B7280" /><rect x={x + 84} y={CHAO + 86} width={16} height={130} fill="#6B7280" /><rect x={x - 46} y={CHAO + 44} width={84} height={18} rx={4} fill={['#E5533D', '#3F82C7', '#F4B91E'][i]} /></g>)}</g>;

// ---------- quadro de quem é quem (abertura, recaps e fim) ----------
const Lineup: React.FC<{ tipos: { nome: string; look: string }[]; on?: number; g: number; titulo?: string; desde: number }> = ({ tipos, on, g, titulo, desde }) => {
  const n = tipos.length, larg = 1800 / n, h = n > 6 ? 470 : 520;
  return (
    <g>
      <rect x={-400} y={-300} width={W + 800} height={H + 600} fill="#FFFFFF" />
      {titulo && (() => { const p = titulo.split(' '); return <text x={960} y={185} textAnchor="middle" fontFamily={ANTON} fontSize={140} fill={INK} letterSpacing={2}>{p.map((w, i) => <tspan key={i} fill={/YOU/.test(w) ? '#D7261E' : INK}>{w + (i < p.length - 1 ? ' ' : '')}</tspan>)}</text>; })()}
      {tipos.map((t, i) => {
        const x = 60 + larg * (i + 0.5), s = pop(g, desde + i * 4, 10), apaga = typeof on === 'number' && on !== i;
        if (s <= 0) return null;
        return (
          <g key={i} opacity={apaga ? 0.22 : 1} transform={`translate(${x} 960) scale(${s * (on === i ? 1.1 : 1)}) translate(${-x} -960)`}>
            {on === i && <circle cx={x} cy={700} r={290} fill="#FFE27A" opacity={0.55} />}
            <Pessoa a={{ r: 'P', look: t.look, x, br: 'baixo', hu: on === i ? 'raiva' : 'neutro', id: i }} g={g} base={960} esc={h / 440} />
            <rect x={x - larg * 0.47} y={850} width={larg * 0.94} height={80} rx={8} fill={INK} />
            <text x={x} y={908} textAnchor="middle" fontFamily={ANTON} fontSize={Math.min(52, (larg * 0.86) / (t.nome.length * 0.5))} fill="#FFFFFF" letterSpacing={1}>{t.nome}</text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- chips de tela (fora da câmera) ----------
const Placa: React.FC<{ n: number; nome: string; g: number; t0: number }> = ({ n, nome, g, t0 }) => {
  const s = pop(g, t0, 8), grande = g - t0 < 70;
  if (s <= 0) return null;
  const x = grande ? 960 : 40, y = grande ? 860 : 40, k = grande ? 1 : 0.55, larg = Math.max(grande ? 840 : 420, nome.length * 37 + 70);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <rect x={grande ? -larg / 2 : 0} y={0} width={larg} height={150} rx={14} fill={INK} />
      <text x={grande ? -larg / 2 + 30 : 30} y={58} fontFamily={SANS} fontWeight={900} fontSize={34} fill="#F4B91E" letterSpacing={8}>TYPE {n}</text>
      <text x={grande ? -larg / 2 + 30 : 30} y={128} fontFamily={ANTON} fontSize={72} fill="#FFFFFF" letterSpacing={2}>{nome.toUpperCase()}</text>
    </g>
  );
};
const Chip: React.FC<{ txt: string; sub?: string; g: number; t0: number }> = ({ txt, sub, g, t0 }) => {
  const s = pop(g, t0, 8); if (s <= 0) return null;
  const larg = Math.max(txt.length * 46, (sub || '').length * 17) + 80;
  return (
    <g transform={`translate(${1880 - larg / 2} 150) scale(${s}) rotate(${-2 + Math.sin(g / 12)})`}>
      <rect x={-larg / 2 + 8} y={-70 + 10} width={larg} height={sub ? 160 : 120} rx={18} fill="#000" opacity={0.2} />
      <rect x={-larg / 2} y={-70} width={larg} height={sub ? 160 : 120} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <text x={0} y={20} textAnchor="middle" fontFamily={ANTON} fontSize={84} fill="#D7261E">{txt}</text>
      {sub && <text x={0} y={70} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={28} fill={INK}>{sub}</text>}
    </g>
  );
};
const Fonte: React.FC<{ txt: string }> = ({ txt }) => (
  <g><rect x={40} y={1004} width={txt.length * 15 + 40} height={48} rx={10} fill="#FFFFFF" opacity={0.92} stroke={INK} strokeWidth={3} /><text x={60} y={1036} fontFamily={SANS} fontWeight={800} fontSize={24} fill={INK}>{txt}</text></g>
);
const Idade: React.FC<{ n: string; g: number; t0: number }> = ({ n, g, t0 }) => {
  const s = pop(g, t0, 8); if (s <= 0) return null;
  return <g transform={`translate(1800 940) scale(${s})`}><circle r={86} fill="#FFFFFF" stroke={INK} strokeWidth={7} /><text y={-22} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={24} fill={INK} letterSpacing={5}>AGE</text><text y={46} textAnchor="middle" fontFamily={ANTON} fontSize={78} fill="#D7261E">{n}</text></g>;
};

// ---------- composição ----------
export const TC3Video: React.FC<{ pasta: string; tempos: TemposTC3 }> = ({ tempos }) => {
  const f = useCurrentFrame(), t = f / 30, g = f;
  const B = tempos.beats;
  let i = B.length - 1; while (i > 0 && B[i].t > t) i--;
  const b = B[i], v = b.v || {};
  let k = b.shots.length - 1; while (k > 0 && b.shots[k].t > t) k--;
  const shot = b.shots[k], ts = shot.t, desdeShot = (t - ts) * 30, desdeBeat = (t - b.t) * 30;
  // herança de pops dentro do mesmo beat: aparecem no início do beat (ou no tempo pedido "@s")
  const atores: Ator[] = (v.a || []).map((a: Ator, n: number) => ({ id: n, ...a }));
  const sec = tempos.secoes.find((s) => t >= s.t0 && t < s.t1);
  // câmera
  let S = 1, cx = 960, cy = 540;
  const dir = (Math.round(ts * 10) % 2 ? 1 : -1), drift = dir * desdeShot * 1.6;
  if (v.lin) { S = 1 + 0.1 * Math.min(1.6, desdeShot / 90); cx = 960 + drift * 0.5; }
  else if (shot.alvo === 'w' || shot.alvo === 'v') { S = (shot.alvo === 'v' ? 1.28 : 1.1) + 0.12 * Math.min(1.6, desdeShot / 90); cx = 960 + (shot.alvo === 'v' ? Math.sin(ts * 3) * 120 : 0) + drift; cy = 560; }
  else {
    const a = atores[shot.alvo as number];
    const fala = v.b && typeof shot.alvo === 'number' && v.b.i !== shot.alvo ? atores[v.b.i] : null;
    if (a && fala) { const x1 = a.x ?? 960, x2 = fala.x ?? 960; S = Math.min(1.5, 1500 / (Math.abs(x1 - x2) + 560)) + 0.1 * Math.min(1.6, desdeShot / 90); cx = (x1 + x2) / 2 + drift * 0.5; cy = CHAO - 230; }
    else if (a) { const h = ALT[a.r] || 330; S = 1.6 + 0.14 * Math.min(1.6, desdeShot / 90); cx = (a.x ?? 960) + drift * 0.6; cy = CHAO - h * 0.6; const viz = atores.filter((q) => q !== a && Math.abs((q.x ?? 960) - cx) < 1000)[0]; if (viz) cx += Math.sign((viz.x ?? 960) - cx) * 90; }
  }
  const half = 960 / S; cx = Math.max(half - 200, Math.min(1920 - half + 200, cx));
  const camT = `translate(960 540) scale(${S}) translate(${-cx} ${-cy})`;
  const scr = (x: number, y: number) => [(x - cx) * S + 960, (y - cy) * S + 540];
  // pops
  const pops: string[] = v.pop || [];
  const tp = (s: string) => { const m = s.match(/@([\d.]+)$/); return m ? b.t * 30 + parseFloat(m[1]) * 30 : b.t * 30 + 4; };
  const limpa = (s: string) => s.replace(/@[\d.]+$/, '');
  const mundo: React.ReactNode[] = [], tela: React.ReactNode[] = [];
  pops.forEach((p0, n) => {
    const p = limpa(p0), t0 = tp(p0), s = pop(g, t0); if (s <= 0) return;
    const [nome, ...resto] = p.split(':'); const arg = resto.join(':');
    const ref = atores[0] || { x: 960, r: 'P' }, ax = (atores.find((a) => a.r !== 'P') || ref).x ?? 960;
    const wrap = (x: number, y: number, node: React.ReactNode) => <g key={n} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{node}</g>;
    if (nome === 'phone' || nome === 'pin') { const [px, py] = arg.includes('|') ? arg.split('|').slice(1).map(Number) : [ax + 150, CHAO - 330]; mundo.push(wrap(px, py, <Celular x={px} y={py} txt={arg.split('|')[0]} pin={nome === 'pin'} g={g} />)); }
    else if (nome === 'diary') mundo.push(wrap((ref.x ?? 960) + 170, CHAO - 260, <Diario x={(ref.x ?? 960) + 170} y={CHAO - 260} g={g} />));
    else if (nome === 'clip') mundo.push(wrap((ref.x ?? 960) - 190, CHAO - 250, <Prancheta x={(ref.x ?? 960) - 190} y={CHAO - 250} txt={arg} />));
    else if (nome === 'nota') mundo.push(wrap((ref.x ?? 960) + 190, CHAO - 300, <Nota x={(ref.x ?? 960) + 190} y={CHAO - 300} txt={arg} g={g} />));
    else if (nome === 'prato') mundo.push(wrap(ax + 130, CHAO - 150, <Prato x={ax + 130} y={CHAO - 150} cheio={arg !== 'vazio'} />));
    else if (nome === 'pote') mundo.push(wrap(1500, CHAO - 214, <Pote x={1500} y={CHAO - 214} n={Number(arg || 3)} />));
    else if (nome === 'relogio') tela.push(wrap(960, 96, <Relogio x={960} y={96} txt={arg} />));
    else if (nome === 'trofeu') mundo.push(wrap(ax - 160, CHAO - 210, <g transform={`translate(${ax - 160} ${CHAO - 160}) scale(1.6)`}><Trofeu x={0} lado="a" /></g>));
    else if (nome === 'coracao') mundo.push(wrap(ax, CHAO - 460, <Coracao x={ax} y={CHAO - 460 + Math.sin(g / 6) * 8} s={1.4} />));
    else if (nome === 'interroga') mundo.push(<Interroga key={n} x={ax + 120} y={CHAO - 420} g={g} />);
    else if (nome === 'suor') mundo.push(<Gota key={n} x={ax + 70} y={CHAO - 330} g={g} />);
    else if (nome === 'grito') { const d = arg === 'e' ? -1 : 1, h0 = ALT[ref.r] || 400; mundo.push(<Grito key={n} x={(ref.x ?? 960) + d * h0 * 0.16} y={CHAO - h0 * 0.74} g={g - t0} dir={d} />); }
    else if (nome === 'presente') mundo.push(wrap(arg ? Number(arg) : ax - 190, CHAO, <Presente x={arg ? Number(arg) : ax - 190} y={CHAO} s={1.2} />));
    else if (nome === 'moeda') mundo.push(wrap((ref.x ?? 960) + 230, CHAO - 250, <Moedas x={(ref.x ?? 960) + 230} y={CHAO - 250} txt={arg} />));
    else if (nome === 'cadeado') mundo.push(wrap(ax + 150, CHAO - 330, <Cadeado x={ax + 150} y={CHAO - 330} />));
    else if (nome === 'raiva') mundo.push(<Raios key={n} x={(ref.x ?? 960) + 60} y={CHAO - 380} g={g} />);
    else if (nome === 'stamp') tela.push(wrap(960, 830, <Carimbo2 x={960} y={830} txt={arg} cor={arg === 'OK' || arg === 'YES' ? '#2F7D56' : '#E5533D'} />));
    else if (nome === 'num') { const [a1, a2] = arg.split('|'); tela.push(<Chip key={n} txt={a1} sub={a2} g={g} t0={t0} />); }
    else if (nome === 'fonte') tela.push(<Fonte key={n} txt={arg} />);
    else if (nome === 'idade') tela.push(<Idade key={n} n={arg} g={g} t0={t0} />);
  });
  // balão (em coordenadas de tela, apontando para quem fala)
  let balao: React.ReactNode = null;
  if (v.b && !v.lin) {
    const a = atores[v.b.i] || atores[0];
    if (a) {
      const h = ALT[a.r] || 330, [hx, hy] = scr(a.x ?? 960, CHAO - h + h * 0.18);
      const linhas: string[] = v.b.l, larg = Math.max(...linhas.map((s) => s.length)) * 44 * 0.635 + 64;
      const bx0 = Math.max(larg / 2 + 30, Math.min(1890 - larg / 2, hx + (hx > 960 ? -larg * 0.35 : larg * 0.35)));
      const fimPlaca = 50 + 0.55 * Math.max(420, (sec?.nome.length || 0) * 37 + 70);
      const topo = sec && sec.n > 0 && g - sec.t0 * 30 >= 70 && bx0 - larg / 2 < fimPlaca; // placa do tipo no canto: o balão nunca fica embaixo dela
      const bx = topo && hx > 380 ? Math.max(bx0, fimPlaca + 12 + larg / 2) : bx0;
      const by = Math.max(topo && hx <= 380 ? 215 : pops.some((p0) => /^relogio/.test(p0)) ? 215 : 120, Math.min(hy - 140, 360));
      const s = pop(g, b.t * 30 + 2, 8);
      balao = s > 0 ? <g transform={`translate(${bx} ${by}) scale(${s}) translate(${-bx} ${-by})`}><Balao x={bx} y={by} linhas={linhas} ponta={[hx, hy]} tam={44} pensa={v.b.pensa} dest={v.b.dest || []} /></g> : null;
    }
  }
  // seção (placa do tipo)
  const placa = sec && sec.n > 0 && !v.lin ? <Placa n={sec.n} nome={sec.nome} g={g} t0={sec.t0 * 30} /> : null;
  const fim = tempos.fim && t >= tempos.fim.t;
  return (
    <AbsoluteFill style={{ background: '#FFFFFF' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {v.lin ? <g transform={`translate(960 540) scale(${S}) translate(-960 -540)`}><Lineup tipos={v.lin.tipos} on={v.lin.on} g={g} titulo={v.lin.titulo} desde={v.lin.desde !== undefined ? Math.round((v.lin.desde) * 30) : b.t * 30} />{v.b && <Balao x={960} y={300} linhas={v.b.l} ponta={[960, 500]} tam={44} />}</g>
          : <g transform={camT}>
            <Cenario s={v.s || 'living'} n={v.n} g={g} tela={v.tela} lousa={(v.pop || []).some((q: string) => q.startsWith('num:')) ? ' ' : v.lousa} aberta={v.aberta} />
            {v.natal && <Arvore x={v.natal === true ? 1420 : Number(v.natal)} g={g} />}
            {atores.map((a, n) => <Pessoa key={n} a={a} g={g} />)}
            {mundo}{v.s === 'school' && v.carteiras && <Carteiras />}
          </g>}
        {balao}
        {tela}
        {placa}
        {fim && <g>
          <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" />
          <defs><pattern id="fimDots" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform={`translate(${(g * 1.5) % 80} ${(g * 0.8) % 80})`}><circle cx="20" cy="20" r="9" fill="#E9E4F2" /><circle cx="60" cy="60" r="9" fill="#F6E3D8" /></pattern></defs>
          <rect x={0} y={0} width={W} height={H} fill="url(#fimDots)" />
          <text x={960} y={128} textAnchor="middle" fontFamily={ANTON} fontSize={100} fill={INK}>WATCH <tspan fill="#D7261E">NEXT</tspan></text>
          <rect x={150} y={172} width={740} height={416} rx={24} fill="#F1F1F1" stroke={INK} strokeWidth={6} strokeDasharray="22 14" />
          <rect x={1030} y={172} width={740} height={416} rx={24} fill="#F1F1F1" stroke={INK} strokeWidth={6} strokeDasharray="22 14" />
          {(tempos.fim?.looks || ['spy', 'sgt', 'tiger', 'silent', 'food', 'warm']).map((lk: string, n: number) => <g key={n} transform={`translate(0 ${-Math.abs(Math.sin(g / 9 + n)) * 26})`}><Pessoa a={{ r: 'P', look: lk, x: 360 + n * 240, hu: 'feliz', br: (Math.floor(g / 20) + n) % 2 ? 'festa' : 'baixo', id: n }} g={g} base={1080} esc={0.6} /></g>)}
        </g>}
      </svg>
    </AbsoluteFill>
  );
};
