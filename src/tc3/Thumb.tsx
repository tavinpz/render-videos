import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ANTON, Arvore, Celular, Cenario, Coracao, Grito, INK, Nota, Pessoa, Prancheta, Raios, Gota } from './Video';
import { CHAO } from '../tc/lib';
import '@fontsource/anton/400.css';

// Capas do Two Childhoods v3, no molde do Insomniac Explains (doc 125): fundo branco, traço preto grosso,
// pergunta em Anton com a palavra do espectador em vermelho, fileira de tipos com etiqueta de 1 palavra.
// v = a (fileira de tipos) | b (cena de ação, 1–2 palavras) | c (close num detalhe com número).
const RED = '#D7261E';
const Defs = () => <defs><filter id="ct" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d" /><feFlood floodColor="#1B1B1F" /><feComposite in2="d" operator="in" result="o" /><feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>;
const Titulo: React.FC<{ txt: string; y?: number; tam?: number; x?: number; anchor?: string }> = ({ txt, y = 150, tam = 150, x = 640, anchor = 'middle' }) => {
  const p = txt.split(' ');
  return <text x={x} y={y} textAnchor={anchor as any} fontFamily={ANTON} fontSize={tam} fill={INK} letterSpacing={1}>{p.map((w, i) => <tspan key={i} fill={/^\*/.test(w) ? RED : INK}>{w.replace(/^\*/, '') + (i < p.length - 1 ? ' ' : '')}</tspan>)}</text>;
};
const Fileira: React.FC<{ tipos: { nome: string; look: string; br?: string; hu?: string }[]; y?: number; alt?: number; r?: string }> = ({ tipos, y = 660, alt = 330, r = 'P' }) => {
  const n = tipos.length, larg = 1220 / n, esc = alt / ({ P: 440, S: 300, A: 405 } as any)[r];
  return (
    <g>
      {tipos.map((t, i) => {
        const x = 30 + larg * (i + 0.5);
        return (
          <g key={i}>
            <g filter="url(#ct)"><Pessoa a={{ r, look: t.look, x, br: t.br || 'baixo', hu: t.hu || 'raiva', id: i }} g={0} base={y} esc={esc} /></g>
            <rect x={x - larg * 0.47} y={y - 92} width={larg * 0.94} height={70} rx={6} fill={INK} />
            <text x={x} y={y - 38} textAnchor="middle" fontFamily={ANTON} fontSize={Math.min(50, (larg * 0.86) / (t.nome.length * 0.52))} fill="#FFFFFF">{t.nome}</text>
          </g>
        );
      })}
    </g>
  );
};

// ---- 17/12/2026 (tc014–tc018): no máximo 4 personagens GRANDES, texto de 1 a 3 palavras, canto inferior direito livre para a duração (doc 146) ----
// Cena em coordenadas do vídeo (1920x1080); z = zoom, cx/cy = centro do quadro. Texto vermelho com contorno branco.
const Cena: React.FC<{ s: string; n?: boolean; z?: number; cx?: number; cy?: number; lousa?: string; aberta?: boolean; children: React.ReactNode; fora?: React.ReactNode; txt: string; tx?: number; ty?: number; tam?: number; anchor?: string; cor?: string }> =
  ({ s, n, z = 1.7, cx = 960, cy = 560, lousa, aberta, children, fora, txt, tx = 50, ty = 1010, tam = 250, anchor = 'start', cor = RED }) => (
    <g transform="scale(0.6667)"><g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`}><Cenario s={s} n={n} g={0} lousa={lousa} aberta={aberta} /><g filter="url(#ct)">{children}</g></g>{fora}
      <text x={tx} y={ty} textAnchor={anchor as any} fontFamily={ANTON} fontSize={tam} fill={cor} stroke="#FFFFFF" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke">{txt}</text></g>);
const Quatro: React.FC<{ txt: string; tam?: number; r?: string; tipos: { nome: string; look: string; br?: string; hu?: string }[] }> = ({ txt, tam = 170, r = 'P', tipos }) => (
  <g><rect width={1280} height={720} fill="#FFFFFF" />
    {tipos.map((t, i) => { const x = 160 + i * 320, esc = 505 / ({ P: 440, S: 300, A: 405, Z: 410, O: 400 } as any)[r]; return <g key={i}><g filter="url(#ct)"><Pessoa a={{ r, look: t.look, x, br: t.br || 'baixo', hu: t.hu || 'raiva', id: i }} g={0} base={i === 3 ? 780 : 780} esc={esc} /></g>
      <rect x={x - 146} y={548} width={292} height={88} rx={8} fill={INK} /><text x={x} y={616} textAnchor="middle" fontFamily={ANTON} fontSize={Math.min(68, 262 / (t.nome.length * 0.5))} fill="#FFFFFF">{t.nome}</text></g>; })}
    <Titulo txt={txt} y={152} tam={Math.min(150, tam)} /></g>);
const Cao: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-120} y={-130} width={240} height={250} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={9} /><rect x={-98} y={-108} width={196} height={180} fill="#BFE6A8" /><path d="M -62 -70 Q -100 -50 -86 10 Q -64 14 -52 -24 Z M 62 -70 Q 100 -50 86 10 Q 64 14 52 -24 Z" fill="#8A5A2B" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={-14} rx={62} ry={64} fill="#D79A55" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={14} rx={34} ry={28} fill="#F6E3C8" /><circle cx={-22} cy={-26} r={9} fill={INK} /><circle cx={22} cy={-26} r={9} fill={INK} /><ellipse cx={0} cy={0} rx={13} ry={9} fill={INK} /><path d="M -14 18 Q 0 32 14 18" stroke={INK} strokeWidth={5} fill="none" /><path d="M -8 24 q 8 26 16 0 z" fill="#E5533D" /><text x={0} y={108} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill={INK}>BISCUIT</text></g>;

const EPS: Record<string, Record<string, React.FC>> = {
  yelling: {
    a: () => <Quatro txt="WHO RAISED *YOU?" tipos={[{ nome: 'VOLCANO', look: 'volcano', hu: 'raiva' }, { nome: '6 PM', look: 'sixpm', hu: 'triste' }, { nome: 'SMILER', look: 'smiler', hu: 'riso' }, { nome: 'SIDELINE', look: 'sideline', hu: 'raiva' }]} />,
    b: () => <Cena s="hall" aberta z={1.75} cx={930} cy={580} txt="WHO LEFT THIS?!" tam={235}><Pessoa a={{ r: 'P', look: 'volcano', x: 640, hu: 'raiva', br: 'aponta', olhao: true }} g={0} esc={1.15} /><Grito x={760} y={CHAO - 360} g={5} /><Pessoa a={{ r: 'K', x: 1260, hu: 'choque', br: 'medo', olhao: true, ol: [-0.7, -0.4] }} g={0} /></Cena>,
    c: () => <Cena s="office" z={2.1} cx={960} cy={520} txt="AT 32?!" tam={330} fora={<g><rect x={1340} y={120} width={520} height={250} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={12} /><text x={1600} y={300} textAnchor="middle" fontFamily={ANTON} fontSize={170} fill={INK}>SLAM</text></g>}><Pessoa a={{ r: 'A', x: 820, hu: 'choque', olhao: true, br: 'medo', ol: [0.7, -0.2] }} g={0} /><Gota x={915} y={CHAO - 340} g={0} /></Cena>,
  },
  fakefriend: {
    a: () => <Quatro r="Z" txt="WHO IS *FAKE?" tam={190} tipos={[{ nome: 'BORROWER', look: 'borrower', hu: 'riso' }, { nome: 'SCORE', look: 'score', hu: 'raiva' }, { nome: 'THE LEAK', look: 'leak', hu: 'riso' }, { nome: 'KIDDING', look: 'kidding', hu: 'riso' }]} />,
    b: () => <Cena s="living" z={1.6} cx={960} cy={560} txt="ONLY HALF." tam={290} fora={<g>{[300, 740, 1180, 1620].map((x, i) => <g key={i}><circle cx={x} cy={120} r={84} fill={i < 2 ? '#2F9E5B' : RED} stroke="#FFFFFF" strokeWidth={14} />{i < 2 ? <path d={`M ${x - 38} 122 l 28 30 l 50 -62`} fill="none" stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${x - 32} 88 l 64 64 m 0 -64 l -64 64`} stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" />}</g>)}</g>}>{['c2', 'c1', 'score', 'leak'].map((l, i) => <Pessoa key={i} a={{ r: 'Z', look: l, x: 548 + i * 275, hu: i < 2 ? 'riso' : 'neutro', id: i }} g={0} esc={1.05} />)}</Cena>,
    c: () => <Cena s="apart" n z={2.0} cx={900} cy={520} txt="NOT INVITED." tam={280} fora={<g transform="translate(1480 430) scale(2.9) rotate(5)"><rect x={-92} y={-130} width={184} height={236} rx={20} fill="#1F2630" stroke="#FFFFFF" strokeWidth={5} /><rect x={-80} y={-116} width={160} height={206} rx={8} fill="#F7CDB6" />{['c4', 'c1', 'c2', 'score'].map((l, i) => <g key={i}><Pessoa a={{ r: 'Z', look: l, x: -57 + i * 38, hu: 'riso', id: i }} g={0} base={78} esc={0.31} /></g>)}</g>}><Pessoa a={{ r: 'A', x: 760, hu: 'triste', lag: true, ol: [0.8, 0.1] }} g={0} /></Cena>,
  },
  canttell: {
    a: () => <Quatro txt="WHICH IS *YOURS?" tipos={[{ nome: 'LAWYER', look: 'lawyer', hu: 'raiva' }, { nome: 'COLLAPSER', look: 'collapse', hu: 'triste' }, { nome: 'REPAIR', look: 'repair', hu: 'raiva' }, { nome: 'DETECTIVE', look: 'detective', hu: 'neutro' }]} />,
    b: () => <Cena s="apart" n z={2.1} cx={920} cy={520} txt={"I'M FINE."} tam={320} fora={<g transform="translate(1500 420) scale(3.1) rotate(6)"><Celular x={0} y={0} txt="MOM" g={0} /><circle cx={-28} cy={64} r={18} fill="#E5533D" /><circle cx={28} cy={64} r={18} fill="#4DA56D" /></g>}><Pessoa a={{ r: 'A', x: 780, hu: 'feliz', lag: true, ol: [0.8, 0.1] }} g={0} /></Cena>,
    c: () => <Cena s="dinner" z={1.75} cx={930} cy={570} txt="YOU TOLD ME." tam={260} fora={<g transform="translate(1030 330) scale(2.6) rotate(4)"><Prancheta x={0} y={0} /></g>}><Pessoa a={{ r: 'P', look: 'lawyer', x: 610, hu: 'raiva', br: 'aponta' }} g={0} esc={1.12} /><Pessoa a={{ r: 'K', x: 1290, hu: 'choque', br: 'medo', lag: true, ol: [-0.7, -0.3] }} g={0} esc={1.1} /></Cena>,
  },
  class: {
    a: () => <Quatro r="S" txt="WHICH WERE *YOU?" tipos={[{ nome: 'POPULAR', look: 'popular', hu: 'riso' }, { nome: 'STRAIGHT A', look: 'straight', hu: 'neutro' }, { nome: 'CLOWN', look: 'clown', hu: 'riso' }, { nome: 'QUIET', look: 'quiet', hu: 'triste' }]} />,
    b: () => <g><g transform="scale(0.6667)"><svg x={0} y={0} width={960} height={1080} viewBox="480 250 515 580" preserveAspectRatio="xMidYMid slice"><Cenario s="school" lousa=" " g={0} /><g filter="url(#ct)"><Pessoa a={{ r: 'S', look: 'popular', x: 735, hu: 'riso', br: 'festa' }} g={0} esc={1.25} /></g></svg><svg x={960} y={0} width={960} height={1080} viewBox="480 250 515 580" preserveAspectRatio="xMidYMid slice"><Cenario s="apart" n g={0} /><g filter="url(#ct)"><Pessoa a={{ r: 'Z', look: 'popular', x: 735, hu: 'triste', lag: true }} g={0} /></g></svg>
      <rect x={948} y={0} width={24} height={1080} fill="#FFFFFF" /><text x={480} y={1020} textAnchor="middle" fontFamily={ANTON} fontSize={320} fill={INK} stroke="#FFFFFF" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke">13</text><text x={1330} y={1020} textAnchor="middle" fontFamily={ANTON} fontSize={320} fill={RED} stroke="#FFFFFF" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke">23</text></g></g>,
    c: () => <Cena s="school" lousa=" " z={2.0} cx={900} cy={570} txt="THEY LIKED YOU." tam={240} fora={<g>{[[1180, 200, 3.4], [1480, 380, 4.4], [1740, 170, 3]].map(([x, y, k], i) => <Coracao key={i} x={x} y={y} s={k} />)}</g>}><Pessoa a={{ r: 'S', look: 'quiet', x: 730, hu: 'choque', olhao: true, ol: [0.8, -0.3] }} g={0} esc={1.35} /></Cena>,
  },
  lies: {
    a: () => <Quatro txt="WHICH *LIE?" tam={200} tipos={[{ nome: "I'M LEAVING", look: 'threat', hu: 'raiva' }, { nome: 'NO MONEY', look: 'money', hu: 'neutro' }, { nome: 'THE FARM', look: 'farm', hu: 'riso' }, { nome: 'SANTA', look: 'santa', hu: 'riso' }]} />,
    b: () => <Cena s="kitchen" z={2.0} cx={900} cy={530} txt="NO FARM." tam={320} fora={<g transform="rotate(6 1440 400)"><Cao x={1440} y={400} s={2.5} /></g>}><Pessoa a={{ r: 'A', x: 760, hu: 'triste', lag: true, olhao: true, ol: [0.8, 0] }} g={0} /></Cena>,
    c: () => <Cena s="hall" aberta z={1.8} cx={1010} cy={590} txt="84%" tam={380} ty={420}><Pessoa a={{ r: 'P', look: 'threat', x: 1260, hu: 'neutro', br: 'mao' }} g={0} esc={1.1} /><Pessoa a={{ r: 'Y', x: 900, hu: 'triste', lag: true, br: 'medo', ol: [0.8, -0.6] }} g={0} esc={1.35} /></Cena>,
  },
  nothing: {
    a: () => <Quatro r="O" txt="WHICH IS *YOURS?" tipos={[{ nome: 'AMNESIAC', look: 'amnesiac', hu: 'choque' }, { nome: 'MARTYR', look: 'martyr', hu: 'triste' }, { nome: 'GIFT SHOP', look: 'gifter', hu: 'riso' }, { nome: 'EXPIRED', look: 'calendar', hu: 'raiva' }]} />,
    b: () => <Cena s="kitchen" z={1.75} cx={960} cy={570} txt="WANT EGGS?" tam={280}><Pessoa a={{ r: 'P', look: 'martyr', x: 690, hu: 'riso', br: 'mao' }} g={0} esc={1.12} /><Pessoa a={{ r: 'K', x: 1240, hu: 'choque', olhao: true, br: 'medo', ol: [-0.7, -0.3] }} g={0} esc={1.15} /></Cena>,
    c: () => <Cena s="dinner" z={1.85} cx={960} cy={550} txt="LET IT GO." tam={290}><Pessoa a={{ r: 'O', look: 'calendar', x: 720, hu: 'raiva', br: 'mao' }} g={0} esc={1.1} /><Pessoa a={{ r: 'A', x: 1220, hu: 'triste', lag: true, ol: [-0.7, -0.1] }} g={0} /></Cena>,
  },
  love: {
    a: () => <Quatro r="Z" txt="WHO DO YOU *PICK?" tam={165} tipos={[{ nome: 'WINNER', look: 'golden', hu: 'riso' }, { nome: 'STORM', look: 'weather', hu: 'raiva' }, { nome: 'NURSE', look: 'nurse', hu: 'triste' }, { nome: 'QUIET', look: 'goodkid', hu: 'neutro' }]} />,
    b: () => <Cena s="apart" n z={2.1} cx={920} cy={520} txt="5 HOURS." tam={320} fora={<g transform="translate(1500 420) scale(3.1) rotate(6)"><Celular x={0} y={0} txt="SEEN" g={0} /></g>}><Pessoa a={{ r: 'A', x: 780, hu: 'choque', olhao: true, br: 'medo', ol: [0.8, 0.1] }} g={0} /></Cena>,
    c: () => <Cena s="dinner" z={1.8} cx={960} cy={560} txt="NO SPARK?" tam={290} fora={<Coracao x={1000} y={210} s={4} />}><Pessoa a={{ r: 'Z', look: 'calm', x: 700, hu: 'feliz', br: 'mao' }} g={0} esc={1.05} /><Pessoa a={{ r: 'A', x: 1230, hu: 'neutro', ol: [0.8, -0.2] }} g={0} esc={1.05} /></Cena>,
  },
  strict: {
    a: () => <g><rect width={1280} height={720} fill="#FFFFFF" /><Titulo txt="WHICH WAS *YOURS?" y={160} tam={156} />
      <Fileira tipos={[{ nome: 'SPY', look: 'spy' }, { nome: 'SERGEANT', look: 'sgt' }, { nome: 'TIGER', look: 'tiger' }, { nome: 'SILENT', look: 'silent', hu: 'neutro' }, { nome: 'FOOD', look: 'food' }, { nome: 'BUBBLE', look: 'bubble', hu: 'choque' }]} y={690} alt={380} /></g>,
    b: () => <g transform="scale(0.6667)"><g transform="translate(-520 -560) scale(1.75)"><Cenario s="office" g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'A', x: 640, hu: 'choque', olhao: true, br: 'medo', ol: [0.6, -0.2] }} g={0} /></g><Gota x={730} y={CHAO - 330} g={0} /></g>
      <g transform="translate(1330 470) scale(2.3) translate(-980 -330)"><Celular x={980} y={330} txt="WHERE ARE YOU" pin g={0} /></g>
      <g transform="translate(1420 150) scale(1.4)"><rect x={-180} y={-60} width={360} height={110} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={6} /><text x={0} y={18} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={900} fontSize={44} fill={INK}>MOM</text></g>
      <text x={1880} y={1010} textAnchor="end" fontFamily={ANTON} fontSize={260} fill={RED} stroke="#FFFFFF" strokeWidth={14} paintOrder="stroke">AT 30?!</text></g>,
    c: () => <g transform="scale(0.6667)"><g transform="translate(-300 -420) scale(1.55)"><Cenario s="kitchen" g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'P', look: 'tiger', x: 600, hu: 'raiva', br: 'aponta' }} g={0} /><Pessoa a={{ r: 'K', x: 1180, hu: 'triste', olhao: true, br: 'medo', ol: [-0.6, 0.2] }} g={0} /></g><Raios x={660} y={CHAO - 380} g={4} /></g>
      <g transform="translate(1000 560) scale(3) translate(-930 -330)"><Nota x={930} y={330} txt="98%" g={0} /></g>
      <rect x={0} y={0} width={1920} height={200} fill="#FFFFFF" /><Titulo txt="WHY NOT *100?" x={960} y={175} tam={190} /></g>,
  },
  roles: {
    a: () => <g><rect width={1280} height={720} fill="#FFFFFF" /><Titulo txt="WHICH WERE *YOU?" y={160} tam={156} />
      <Fileira r="S" tipos={[{ nome: 'GOLDEN', look: 'golden', hu: 'riso' }, { nome: 'SCAPEGOAT', look: 'scape', hu: 'triste' }, { nome: 'INVISIBLE', look: 'lost', hu: 'neutro' }, { nome: 'FIXER', look: 'fixer', hu: 'neutro' }, { nome: 'CLOWN', look: 'clown', hu: 'riso' }]} y={690} alt={400} /></g>,
    b: () => <g transform="scale(0.6667)"><g transform="translate(-420 -470) scale(1.6)"><Cenario s="dinner" g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'P', look: 'parent', x: 700, hu: 'riso', br: 'abraco' }} g={0} /><Pessoa a={{ r: 'S', look: 'golden', x: 1000, hu: 'riso', br: 'festa' }} g={0} /><Pessoa a={{ r: 'S', look: 'scape', x: 1330, hu: 'triste', lag: true }} g={0} /></g></g>
      <rect x={1120} y={0} width={800} height={1080} fill="#000" opacity={0.35} />
      <text x={60} y={1010} fontFamily={ANTON} fontSize={200} fill={RED} stroke="#FFFFFF" strokeWidth={14} paintOrder="stroke">THE FAVORITE</text></g>,
    c: () => <g transform="scale(0.6667)"><g transform="translate(-700 -600) scale(1.9)"><Cenario s="living" g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'S', look: 'golden', x: 820, hu: 'riso' }} g={0} /><Pessoa a={{ r: 'S', look: 'scape', x: 1180, hu: 'triste', lag: true }} g={0} /></g></g>
      <rect x={0} y={0} width={1920} height={230} fill="#FFFFFF" /><Titulo txt="ONLY *1 CROWN." x={960} y={195} tam={200} /></g>,
  },
  siblings: {
    a: () => <g><rect width={1280} height={720} fill="#FFFFFF" /><Titulo txt="WHICH ONE ARE *YOU?" y={160} tam={150} />
      <Fileira r="S" tipos={[{ nome: 'OLDEST', look: 'c1', hu: 'raiva' }, { nome: 'MIDDLE', look: 'c2', hu: 'triste' }, { nome: 'YOUNGEST', look: 'baby', hu: 'riso' }, { nome: 'ONLY', look: 'c3', hu: 'neutro' }, { nome: 'FAVORITE', look: 'golden', hu: 'riso' }, { nome: 'RIVAL', look: 'c4', hu: 'raiva' }]} y={690} alt={400} /></g>,
    b: () => <g transform="scale(0.6667)"><g transform="translate(-420 -470) scale(1.6)"><Cenario s="dinner" g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'S', look: 'c1', x: 660, hu: 'raiva', br: 'aponta' }} g={0} /><Pessoa a={{ r: 'S', look: 'c2', x: 1000, hu: 'triste', lag: true }} g={0} /><Pessoa a={{ r: 'S', look: 'baby', x: 1330, hu: 'riso', br: 'festa' }} g={0} /></g></g>
      <text x={60} y={1010} fontFamily={ANTON} fontSize={230} fill={RED} stroke="#FFFFFF" strokeWidth={14} paintOrder="stroke">NOT FAIR!</text></g>,
    c: () => <g transform="scale(0.6667)"><g transform="translate(-520 -560) scale(1.75)"><Cenario s="apart" n g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'S', look: 'c2', x: 700, hu: 'triste', lag: true, ol: [0.7, 0.5] }} g={0} /></g></g>
      <g transform="translate(1300 600) scale(2.3) translate(-980 -330)"><Celular x={980} y={330} txt="0 MESSAGES" g={0} /></g>
      <rect x={0} y={0} width={1920} height={230} fill="#FFFFFF" /><Titulo txt="*MIDDLE KID." x={960} y={200} tam={210} /></g>,
  },
  calling: {
    a: () => <g><rect width={1280} height={720} fill="#FFFFFF" /><Titulo txt="ARE *YOU ONE?" y={160} tam={156} />
      <Fileira r="A" tipos={[{ nome: 'TIRED', look: 'adult', hu: 'triste' }, { nome: 'JUDGED', look: 'c1', hu: 'raiva' }, { nome: 'DIFFERENT', look: 'c2', hu: 'neutro' }, { nome: 'SWAMPED', look: 'c3', hu: 'choque' }, { nome: 'HURT', look: 'c4', hu: 'triste' }, { nome: 'FADING', look: 'c6', hu: 'neutro' }]} y={690} alt={400} /></g>,
    b: () => <g transform="scale(0.6667)"><g transform="translate(-560 -560) scale(1.75)"><Cenario s="apart" n g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'A', x: 700, hu: 'neutro', ol: [0.7, 0.5] }} g={0} /></g></g>
      <g transform="translate(1330 470) scale(2.3) translate(-980 -330)"><Celular x={980} y={330} txt="MOM CALLING" g={0} /><circle cx={950} cy={420} r={14} fill="#E5533D" /><circle cx={1010} cy={420} r={14} fill="#4DA56D" /></g>
      <text x={1880} y={1010} textAnchor="end" fontFamily={ANTON} fontSize={230} fill={RED} stroke="#FFFFFF" strokeWidth={14} paintOrder="stroke">DECLINED.</text></g>,
    c: () => <g transform="scale(0.6667)"><g transform="translate(-520 -560) scale(1.75)"><Cenario s="kitchen" n g={0} />
      <g filter="url(#ct)"><Pessoa a={{ r: 'O', look: 'old', x: 700, hu: 'triste', lag: true, ol: [0.7, 0.6] }} g={0} /></g></g>
      <g transform="translate(1300 600) scale(2.3) translate(-980 -330)"><Celular x={980} y={330} txt="LAST CALL" g={0} /></g>
      <rect x={0} y={0} width={1920} height={230} fill="#FFFFFF" /><Titulo txt="*94 DAYS." x={960} y={200} tam={210} /></g>,
  },
};

export const TC3Thumb: React.FC<{ ep: string; v: string }> = ({ ep, v }) => {
  const C = (EPS[ep] || EPS.strict)[v] || EPS.strict.a;
  return <AbsoluteFill style={{ background: '#FFFFFF' }}><svg width={1280} height={720} viewBox="0 0 1280 720"><Defs /><C /></svg></AbsoluteFill>;
};
