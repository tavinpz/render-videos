import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ANTON, Celular, Cenario, INK, Nota, Pessoa, Raios, Gota } from './Video';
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

const EPS: Record<string, Record<string, React.FC>> = {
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
