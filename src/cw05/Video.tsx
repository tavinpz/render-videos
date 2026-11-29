import React from 'react';
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/800.css';
import tempos from '../../public/cw05/tempos.json';
import { Ambiente, Camera, Estudio, Pos } from '../u2/tres';
import { C, Carimbo, CenaProps, Fala, Item, L, MONO, Painel, Rot, SANS, Seta, T, janela, pop } from '../u2/lib';
import { Radio, SVG, U } from '../u2/lib';
import { CarrinhoAG330, CarrinhoAr, CeuAlto, Mangueira, MotorCorte, NAC_X_PARTIDA, NAC_Z, Rampa, SR71Model, SR_ALT } from './tres';

// ======================= Crosswind #05 · Why the SR-71 Needed Two Buick V8s to Start (3D, padrão estúdio) =======================
type V3 = [number, number, number];
const marca = (cena: string, i: number, palavra?: string) => {
  const b = (tempos as any).blocos.find((x: any) => x.cena === cena);
  const f = b.falas[i]; let t = f.t;
  if (palavra) { const k = f.txt.toLowerCase().indexOf(palavra.toLowerCase()); if (k >= 0) t += (f.d * k) / (f.txt.length + 1); }
  return Math.round((t - b.ini) * 30);
};
const sm = (t: number) => t * t * (3 - 2 * t);
const lin = (t: number) => t;
const lerpV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const Fx: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill><SVG>{children}</SVG></AbsoluteFill>;
const Ilu = () => <text x={1856} y={52} textAnchor="end" fill="#c9d2dc" fontFamily={MONO} fontSize={18} letterSpacing={4} opacity={0.45}>3D RECONSTRUCTION · ILLUSTRATIVE</text>;
const Guia: React.FC<{ x: number; y: number; x2: number; y2: number; txt: string; sub?: string; op: number; cor?: string }> = ({ x, y, x2, y2, txt, sub, op, cor = C.laranja }) => op <= 0 ? null : (
  <g opacity={op}>
    <circle cx={x} cy={y} r={7} fill={cor} /><circle cx={x} cy={y} r={14 + 4 * Math.sin(op * 6)} fill="none" stroke={cor} strokeWidth={2} opacity={0.6} />
    <polyline points={`${x},${y} ${x2},${y2} ${x2 + (x2 > x ? 60 : -60)},${y2}`} fill="none" stroke={cor} strokeWidth={2.5} />
    <T x={x2 + (x2 > x ? 72 : -72)} y={y2 + 12} s={34} w={900} a={x2 > x ? 'start' : 'end'}>{txt}</T>
    {sub && <T x={x2 + (x2 > x ? 72 : -72)} y={y2 + 46} s={22} mono a={x2 > x ? 'start' : 'end'} cor="#b8c2cc">{sub}</T>}
  </g>
);
// mostrador com unidade e faixa vermelha
const Medidor: React.FC<{ x: number; y: number; v: number; max: number; un: string; titulo?: string; op?: number; r?: number; red?: number; cor?: string; marcaV?: number }> = ({ x, y, v, max, un, titulo, op = 1, r = 110, red, cor = C.laranja, marcaV }) => {
  if (op <= 0) return null;
  const a0 = 150, a1 = 390, ang = (q: number) => a0 + (a1 - a0) * Math.min(1.08, q / max);
  const p = (an: number, rr: number) => [x + rr * Math.cos((an * Math.PI) / 180), y + rr * Math.sin((an * Math.PI) / 180)];
  const arco = (q0: number, q1: number, rr: number) => { const [xa, ya] = p(ang(q0), rr), [xb, yb] = p(ang(q1), rr); return `M${xa},${ya} A${rr},${rr} 0 ${ang(q1) - ang(q0) > 180 ? 1 : 0} 1 ${xb},${yb}`; };
  const a = ang(v);
  const alem = red !== undefined && v > red;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r + 16} fill="rgba(8,12,18,.9)" stroke={alem ? C.vermelho : '#2c3743'} strokeWidth={alem ? 5 : 3} />
      {red !== undefined && <path d={arco(red, max, r - 10)} stroke={C.vermelho} strokeWidth={12} fill="none" opacity={0.85} />}
      {Array.from({ length: 9 }, (_, i) => { const an = a0 + ((a1 - a0) * i) / 8; const [x1, y1] = p(an, r - 4); const [x2, y2] = p(an, r - 22); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8f99a5" strokeWidth={4} />; })}
      {marcaV !== undefined && (() => { const [x1, y1] = p(ang(marcaV), r + 2); const [x2, y2] = p(ang(marcaV), r - 30); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.verde} strokeWidth={6} />; })()}
      <line x1={x} y1={y} x2={p(a, r - 18)[0]} y2={p(a, r - 18)[1]} stroke={alem ? C.vermelho : cor} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill={alem ? C.vermelho : cor} />
      <text x={x} y={y + 58} textAnchor="middle" fill={alem ? C.vermelho : '#f3f5f7'} fontFamily={MONO} fontWeight={800} fontSize={38}>{Math.round(v).toLocaleString('en-US')}</text>
      <text x={x} y={y + 84} textAnchor="middle" fill="#8f99a5" fontFamily={MONO} fontSize={19} letterSpacing={3}>{un}</text>
      {titulo && <text x={x} y={y - r - 30} textAnchor="middle" fill="#f3f5f7" fontFamily={MONO} fontWeight={800} fontSize={24} letterSpacing={3} style={{ paintOrder: 'stroke' }} stroke="#000" strokeOpacity={0.5} strokeWidth={5}>{titulo}</text>}
    </g>
  );
};

// ---------- o mundo 3D ----------
type Av = { p?: V3; r?: V3; calor?: number; verde?: number; chama?: number; painel?: number; dest?: number } | null;
type Ct = { p: V3; ry?: number; rpm?: number; chama?: number; casca?: number; eixo?: number; dest?: any; cor?: 'buick' | 'chevy' } | null;
const CART_P: V3 = [NAC_X_PARTIDA, 0, NAC_Z + 1.2]; // sonda exatamente sob o painel da nacele direita
const Mundo: React.FC<{ g: number; amb: 'rampa' | 'dia' | 'estudio' | 'alto'; cam: [V3, V3, number?]; av?: Av; cart?: Ct; extra?: React.ReactNode; bloom?: number; treme?: number }> = ({ g, amb, cam, av = {}, cart = null, extra, bloom, treme = 0 }) => {
  const tr: V3 = treme > 0 ? [Math.sin(g * 1.9) * 0.03 * treme, Math.sin(g * 2.7) * 0.025 * treme, 0] : [0, 0, 0];
  return (
    <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} shadows>
      <Ambiente estudio={amb === 'estudio'} />
      <Camera p={[cam[0][0] + tr[0], cam[0][1] + tr[1], cam[0][2]]} alvo={cam[1]} fov={cam[2] ?? 32} />
      {(amb === 'rampa' || amb === 'dia') && <Rampa dia={amb === 'dia'} />}
      {amb === 'estudio' && <Estudio />}
      {amb === 'alto' && <CeuAlto />}
      {av && <group position={av.p ?? [0, 0, 0]} rotation={av.r ?? [0, 0, 0]}><SR71Model calor={av.calor} verde={av.verde} chama={av.chama} painel={av.painel} t={g / 30} destaqueMotor={av.dest} trem={amb !== 'alto'} /></group>}
      {cart && <group position={cart.p} rotation={[0, cart.ry ?? -Math.PI / 2, 0]}><CarrinhoAG330 g={g} rpm={cart.rpm} chama={cart.chama} casca={cart.casca ?? 1} eixo={cart.eixo} destaque={cart.dest} cor={cart.cor} /></group>}
      {extra}
      <Pos bloom={bloom} />
    </ThreeCanvas>
  );
};

// ---------- 1. gancho ----------
const S1: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('gancho', i, p);
  const t = g / 30;
  const liga = L(g, [ts[1] + 40, ts[2]], [0, 1]);
  const rpm = 900 + 3900 * L(g, [ts[2] - 10, ts[2] + 50], [0, 1]) * (0.97 + 0.03 * Math.sin(g / 3));
  const chama = L(g, [ts[2], ts[2] + 12], [0, 1]) * (0.75 + 0.25 * Math.sin(g * 1.3));
  // planos: A frente baixa (0..ts1) · B carrinho chegando (ts1..ts2) · C bem perto das chamas (ts2..ts3) · D aberto (ts3..)
  let cam: [V3, V3, number];
  if (g < ts[1]) cam = [lerpV([24, 1.7, 15], [19, 1.3, 11.5], sm(L(g, [0, ts[1]], [0, 1], lin))), [2, 2.4, 0], 34];
  else if (g < ts[2]) cam = [[NAC_X_PARTIDA + 9 - t * 0.05, 1.4, NAC_Z + 9], [NAC_X_PARTIDA, 0.9, NAC_Z + 1.5], 34];
  else if (g < ts[3]) cam = [[NAC_X_PARTIDA + 3.4, 0.7, NAC_Z + 5.2 - (g - ts[2]) * 0.006], [NAC_X_PARTIDA - 0.2, 0.7, NAC_Z + 1.6], 40];
  else cam = [lerpV([-26, 5, 26], [-30, 7, 22], sm(L(g, [ts[3], D], [0, 1], lin))), [-2, 2, 2], 34];
  const cx = CART_P[0] - 14 * (1 - sm(liga));
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={cam} av={{ painel: L(g, [ts[1], ts[1] + 30], [0, 1]), chama: g > ts[3] + 60 ? 0.0 : 0 }} cart={g >= ts[1] - 5 ? { p: [cx, 0, CART_P[2]], rpm: g > ts[2] - 10 ? rpm : 800, chama, eixo: L(g, [ts[2] - 30, ts[2] - 10], [0, 0.25]) } : null} treme={g > ts[2] ? 0.6 : 0} bloom={1.0} />
      <Fx>
        <Rot x={110} y={110} txt="LOCKHEED SR-71 BLACKBIRD" sub="FASTEST JET EVER BUILT" op={janela(g, 6, ts[1])} tam={44} />
        <T x={1812} y={120} s={64} w={900} a="end" op={janela(g, m(0, 'More than three'), ts[1])}>MACH <tspan fill={C.laranja}>3.2</tspan></T>
        <Guia x={980} y={660} x2={1180} y2={420} txt="2 × BUICK V8" sub="FROM A 1960s MUSCLE CAR" op={janela(g, m(1, 'two Buick'), ts[2])} />
        <Medidor x={1690} y={330} v={g > ts[2] - 10 ? rpm : 800} max={6000} red={4900} un="RPM" titulo="BUICKS" op={janela(g, ts[2], ts[3] + 6)} />
        <T x={110} y={160} s={70} w={900} op={janela(g, ts[2], m(2, 'Flames'))}>NO <tspan fill={C.vermelho}>MUFFLERS</tspan></T>
        <T x={110} y={160} s={70} w={900} op={janela(g, m(2, 'Flames'), ts[3])}>OPEN <tspan fill={C.laranja}>HEADERS</tspan></T>
        <Carimbo g={g} ini={ts[3] + 6} txt="THE ONLY WAY IT STARTS" x={960} y={260} fim={ts[4] + 4} tam={56} />
        <g opacity={janela(g, ts[4], D + 10)}>
          <T x={960} y={230} s={76} w={900} a="middle">OUTRUNS MISSILES</T>
          <T x={960} y={320} s={76} w={900} a="middle" op={L(g, [m(4, "couldn't"), m(4, "couldn't") + 10], [0, 1])}>CAN'T <tspan fill={C.vermelho}>START ITSELF</tspan></T>
        </g>
        <g opacity={L(g, [m(4, 'reason') + 10, m(4, 'reason') + 30], [0, 1])}><T x={960} y={480} s={110} w={900} a="middle" cor={C.laranja}>WHY?</T></g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 2. título ----------
const S2: React.FC<CenaProps> = ({ g }) => {
  const a = 0.7 + g * 0.004, s = pop(g, 4);
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="estudio" cam={[[Math.cos(a) * 44, 6 + g * 0.01, Math.sin(a) * 44], [0, 2.2, 0], 30]} av={{}} cart={{ p: CART_P }} bloom={0.8} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', paddingTop: 140, opacity: s, transform: `scale(${0.95 + 0.05 * s})` }}>
        <div style={{ fontFamily: MONO, color: C.laranja, fontSize: 28, letterSpacing: 12, marginBottom: 18 }}>CROSSWIND</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, color: '#fff', fontSize: 98, letterSpacing: -3, textAlign: 'center', lineHeight: 1, textShadow: '0 8px 40px rgba(0,0,0,.8)' }}>WHY THE SR-71 NEEDED<br />TWO BUICK V8s</div>
        <div style={{ height: 6, width: 760 * L(g, [10, 40], [0, 1]), background: C.laranja, marginTop: 26, borderRadius: 3 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 3. como um jato liga ----------
const S3: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('normal', i, p);
  const rpm = L(g, [ts[1] + 30, ts[2]], [0, 2600]) + L(g, [ts[2] + 40, ts[3]], [0, 1800]);
  const fogo = L(g, [m(2, 'light it'), m(2, 'light it') + 12], [0, 1]);
  const a = -0.5 + g * 0.0018;
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="estudio" cam={[[Math.cos(a) * 11, 3.4, Math.sin(a) * 11 + 2], [0, 1.6, 0], 32]} av={null}
        extra={<group position={[0, 1.6, 0]}><MotorCorte g={g} rpm={rpm} fogo={fogo} ar={L(g, [ts[1] + 30, ts[1] + 60], [0, 1])} /></group>} bloom={0.9} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(4,8,14,.0) 55%, rgba(4,8,14,.75) 100%)', opacity: janela(g, ts[3], D + 10) }} />
      <Fx>
        <T x={960} y={150} s={70} w={900} a="middle" op={janela(g, 4, ts[1])}>HOW DOES A JET <tspan fill={C.laranja}>START?</tspan></T>
        <g opacity={janela(g, ts[1], ts[3])}>
          {[['1', 'SPIN THE COMPRESSOR', ts[1] + 20, C.azul], ['2', 'ADD FUEL · LIGHT IT', m(2, 'add fuel'), C.laranja], ['3', 'TURBINE KEEPS IT SPINNING', m(2, 'spin the turbine'), C.verde]].map(([n, tx, ini, cor], i) => (
            <g key={n as string} opacity={L(g, [ini as number, (ini as number) + 10], [0, 1])} transform={`translate(110,${170 + i * 80})`}>
              <circle cx={24} cy={-12} r={26} fill="rgba(8,12,18,.9)" stroke={cor as string} strokeWidth={3} /><text x={24} y={0} textAnchor="middle" fill={cor as string} fontFamily={MONO} fontWeight={800} fontSize={32}>{n}</text>
              <T x={70} y={0} s={40} w={900}>{tx}</T>
            </g>))}
        </g>
        <g opacity={janela(g, ts[3], D + 10)}>
          <Painel x={1180} y={170} w={630} h={480}>
            <T x={1220} y={240} s={30} mono cor={C.cinza}>WHERE THE PUSH COMES FROM</T>
            <Item x={1230} y={330} txt="AIRLINER · APU IN THE TAIL" ok={true} op={L(g, [m(3, 'airliner'), m(3, 'airliner') + 10], [0, 1])} tam={34} />
            <Item x={1230} y={420} txt="FIGHTER · STARTER ON BOARD" ok={true} op={L(g, [ts[4], ts[4] + 10], [0, 1])} tam={34} />
            <Item x={1230} y={510} txt="SR-71 · NOTHING" ok={false} op={L(g, [ts[5], ts[5] + 10], [0, 1])} tam={34} />
            <T x={1230} y={600} s={28} mono cor={C.laranja} op={L(g, [m(5, 'decision'), m(5, 'decision') + 10], [0, 1])}>…ON PURPOSE</T>
          </Painel>
        </g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 4. o J58 ----------
const S4: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('j58', i, p);
  const A = g < ts[1];
  const t = g / 30;
  const empuxo = L(g, [m(0, 'Thirty two'), m(0, 'Thirty two') + 40], [0, 32500]);
  const rpmJ = L(g, [ts[4], ts[4] + 70], [0, 3200]);
  if (A) {
    return (
      <AbsoluteFill>
        <Mundo g={g} amb="estudio" cam={[[-24 + t * 0.6, 3.2, 18], [-6, 2.3, 3], 26]} av={{ dest: janela(g, 20, ts[1]) * (0.6 + 0.4 * Math.sin(g / 5)) }} bloom={0.8} />
        <Fx>
          <Rot x={110} y={110} txt="PRATT & WHITNEY J58" sub="ONE IN EACH NACELLE" op={janela(g, 6, ts[1])} tam={44} />
          <g opacity={janela(g, m(0, 'Thirty two'), ts[1])}>
            <T x={1812} y={150} s={84} w={900} a="end" cor={C.laranja}>{Math.round(empuxo).toLocaleString('en-US')}</T>
            <T x={1812} y={200} s={30} mono a="end" cor="#c9d2dc">LB OF THRUST · EACH · AFTERBURNER</T>
          </g>
          <Ilu />
        </Fx>
      </AbsoluteFill>
    );
  }
  const k = L(g, [ts[1], D], [0, 1], lin);
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="estudio" cam={[[2 - 3 * k, 2.6 + 0.6 * k, 10.5 - 1.5 * k], [0, 1.6, 0], 34]} av={null}
        extra={<group position={[0, 1.6, 0]}><MotorCorte g={g} rpm={g < ts[4] ? 400 : rpmJ} tubos={janela(g, ts[1] + 30, ts[2] + 20)} ar={janela(g, ts[1], ts[2] + 20)} fogo={0} casca={0.3} /></group>} bloom={0.9} />
      <Fx>
        <g opacity={janela(g, ts[1], ts[2])}>
          <T x={110} y={150} s={52} w={900}>AT MACH 3: <tspan fill={C.azul}>BYPASS TUBES</tspan></T>
          <T x={110} y={205} s={28} mono cor="#c9d2dc" op={L(g, [m(1, 'turbo ramjet'), m(1, 'turbo ramjet') + 10], [0, 1])}>"A TURBO-RAMJET"</T>
        </g>
        <g opacity={janela(g, ts[2], ts[3])}>
          {['HOURS AT EXTREME HEAT', 'HEAVY', 'THICK', 'HARD TO TURN'].map((tx, i) => <T key={tx} x={110} y={170 + i * 70} s={i ? 50 : 40} w={900} cor={i === 3 ? C.vermelho : C.texto} op={L(g, [ts[2] + 20 + i * 40, ts[2] + 30 + i * 40], [0, 1])}>{tx}</T>)}
        </g>
        <g opacity={janela(g, ts[3], ts[4] + 6)}>
          <T x={110} y={170} s={34} mono cor={C.cinza}>TO LIGHT OFF</T>
          {[['CAR AT IDLE', 700, C.azul, ts[3] + 10], ['J58', 3200, C.laranja, m(3, 'more than four')]].map(([n, v, cor, ini], i) => (
            <g key={n as string} opacity={L(g, [ini as number, (ini as number) + 10], [0, 1])}>
              <T x={110} y={250 + i * 100} s={32} mono>{n}</T>
              <rect x={420} y={222 + i * 100} width={(v as number) / 3200 * 900 * L(g, [ini as number, (ini as number) + 30], [0, 1])} height={40} rx={8} fill={cor as string} />
              <T x={430 + (v as number) / 3200 * 900} y={256 + i * 100} s={34} w={900}>{(v as number).toLocaleString('en-US')} RPM</T>
            </g>))}
        </g>
        <Medidor x={1680} y={360} v={rpmJ} max={4000} un="RPM" titulo="J58" marcaV={3200} op={janela(g, ts[4], D + 10)} />
        <T x={1680} y={560} s={34} w={900} a="middle" cor={C.verde} op={janela(g, ts[4] + 70, D + 10)}>SELF-SUSTAINING</T>
        <g opacity={L(g, [ts[5], ts[5] + 12], [0, 1])}><T x={110} y={200} s={120} w={900} cor={C.laranja}>600+ HP</T><T x={115} y={250} s={30} mono cor="#c9d2dc">JUST TO SPIN IT UP</T></g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 5. o peso ----------
const S5: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('peso', i, p);
  const a = 2.2 + g * 0.0025;
  const ciclo = ['WEIGHT', 'FUEL', 'MORE WEIGHT', 'LESS SPEED'];
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="estudio" cam={[[Math.cos(a) * 40, 9, Math.sin(a) * 40], [0, 2, 0], 30]} av={{}} bloom={0.8} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(4,8,14,.8) 0%, rgba(4,8,14,.45) 50%, rgba(4,8,14,0) 75%)' }} />
      <Fx>
        <Rot x={110} y={110} txt="KELLY JOHNSON · LOCKHEED" sub="SKUNK WORKS" op={janela(g, 6, ts[1])} tam={40} />
        <Carimbo g={g} ini={m(0, "He didn't")} txt="NO STARTER ON BOARD" x={600} y={300} fim={ts[1]} tam={50} />
        <g opacity={janela(g, ts[1], ts[2])}>
          {ciclo.map((c, i) => { const an = -Math.PI / 2 + (i * Math.PI) / 2; const x = 480 + Math.cos(an) * 220, y = 520 + Math.sin(an) * 200; const ini = [m(1, 'Weight needs'), m(1, 'fuel.'), m(1, 'More fuel'), m(1, 'costs speed')][i];
            return <g key={c} opacity={L(g, [ini, ini + 10], [0, 1])}><rect x={x - 150} y={y - 38} width={300} height={66} rx={14} fill="rgba(13,20,28,.92)" stroke={i === 3 ? C.vermelho : C.laranja} strokeWidth={3} /><T x={x} y={y + 8} s={32} w={900} a="middle" cor={i === 3 ? C.vermelho : C.texto}>{c}</T></g>; })}
          {[0, 1, 2, 3].map((i) => { const a0 = -Math.PI / 2 + (i * Math.PI) / 2 + 0.45, a1 = a0 + Math.PI / 2 - 0.9; const ini = [m(1, 'fuel.'), m(1, 'More fuel'), m(1, 'costs speed'), m(1, 'costs speed') + 20][i];
            return <path key={i} d={`M${480 + Math.cos(a0) * 230},${520 + Math.sin(a0) * 210} A230,210 0 0 1 ${480 + Math.cos(a1) * 230},${520 + Math.sin(a1) * 210}`} fill="none" stroke="#8f99a5" strokeWidth={4} strokeDasharray="10 8" opacity={L(g, [ini, ini + 10], [0, 1])} />; })}
        </g>
        <g opacity={janela(g, ts[2], ts[3])}>
          <T x={110} y={250} s={34} mono cor={C.cinza}>STARTING POWER</T>
          {[['YOUR CAR', 2, C.azul, m(2, 'your car')], ['J58', 600, C.laranja, m(2, 'needs six')]].map(([n, v, cor, ini], i) => (
            <g key={n as string} opacity={L(g, [ini as number, (ini as number) + 10], [0, 1])}>
              <T x={110} y={340 + i * 110} s={34} mono>{n}</T>
              <rect x={360} y={310 + i * 110} width={Math.max(8, (v as number) / 600 * 560) * L(g, [ini as number, (ini as number) + 30], [0, 1])} height={44} rx={8} fill={cor as string} />
              <T x={380 + Math.max(8, (v as number) / 600 * 560)} y={347 + i * 110} s={36} w={900}>~{v} HP</T>
            </g>))}
          <T x={110} y={620} s={40} w={900} op={L(g, [m(2, 'Build that'), m(2, 'Build that') + 10], [0, 1])}>…CARRIED TO <tspan fill={C.vermelho}>MACH 3</tspan>, EVERY FLIGHT</T>
        </g>
        <g opacity={janela(g, ts[3], ts[4] + 4)}>
          <T x={110} y={250} s={44} w={900}>USED <tspan fill={C.laranja}>ONCE</tspan> PER FLIGHT</T>
          <Item x={110} y={350} txt="ON THE GROUND" ok={true} op={L(g, [m(3, 'on the ground'), m(3, 'on the ground') + 10], [0, 1])} tam={40} />
          <Item x={110} y={430} txt="AT ITS OWN BASE" ok={true} op={L(g, [m(3, 'at a base'), m(3, 'at a base') + 10], [0, 1])} tam={40} />
        </g>
        <g opacity={L(g, [ts[4], ts[4] + 12], [0, 1])}>
          <T x={110} y={300} s={56} w={900}>AIRPLANE → <tspan fill={C.azul}>ENGINES</tspan></T>
          <T x={110} y={390} s={56} w={900} op={L(g, [m(4, 'The base'), m(4, 'The base') + 10], [0, 1])}>BASE → <tspan fill={C.laranja}>THE MUSCLE</tspan></T>
        </g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 6. carrinho de ar não basta ----------
const S6: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('ar', i, p);
  const t = g / 30;
  const quatro = L(g, [ts[2], ts[2] + 40], [0, 1]);
  const pos: V3[] = [[NAC_X_PARTIDA - 1, 0, 9], [NAC_X_PARTIDA + 3, 0, 10], [NAC_X_PARTIDA - 5, 0, 10], [NAC_X_PARTIDA + 7, 0, 9]];
  const alvo: V3 = [NAC_X_PARTIDA, SR_ALT - 1.0, NAC_Z];
  const rpm = g < ts[2] ? L(g, [ts[0] + 40, ts[1] + 40], [0, 1900]) + 60 * Math.sin(g / 4) : L(g, [ts[2] + 40, ts[3]], [1900, 3200]);
  const extra = (
    <group>
      {pos.map((p, i) => (i === 0 || quatro > i / 4) ? <group key={i}>
        <group position={[p[0], p[1] - (i ? (1 - Math.min(1, quatro * 4 - i + 1)) * 0 : 0), p[2]]}><CarrinhoAr /></group>
        <Mangueira a={[p[0], 1.0, p[2] - 0.65]} b={alvo} brilho={janela(g, ts[0] + 30, D) * 0.4} />
      </group> : null)}
    </group>
  );
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={[[NAC_X_PARTIDA + 14 - t * 0.12, 4.2, 22], [NAC_X_PARTIDA, 1.6, 4], 34]} av={{ painel: 1 }} extra={extra} bloom={0.9} />
      <Fx>
        <Rot x={110} y={110} txt="STANDARD AIR CART" sub="COMPRESSED AIR INTO THE STARTER" op={janela(g, 8, ts[2])} tam={42} />
        <Medidor x={1680} y={330} v={Math.max(0, rpm)} max={4000} un="J58 RPM" marcaV={3200} op={janela(g, ts[0] + 30, D + 10)} />
        <Carimbo g={g} ini={m(1, "couldn't")} txt="NOT ENOUGH" x={960} y={260} fim={ts[2]} tam={64} />
        <g opacity={janela(g, ts[2] + 20, ts[3] + 4)}><T x={960} y={220} s={84} w={900} a="middle"><tspan fill={C.laranja}>4 CARTS</tspan> → 1 ENGINE</T><T x={960} y={280} s={30} mono a="middle" cor="#c9d2dc">YEARS LATER, AWAY FROM HOME BASE</T></g>
        <g opacity={L(g, [ts[3], ts[3] + 12], [0, 1])}><T x={960} y={230} s={70} w={900} a="middle">EARLY 1960s: <tspan fill={C.vermelho}>NO TIME</tspan></T></g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 7. o hot rod (os dois Buick) ----------
const S7: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('hotrod', i, p);
  const a = 0.6 + g * 0.003;
  const casca = L(g, [ts[2] - 10, ts[2] + 25], [1, 0]);
  const zoom = L(g, [ts[2], ts[3]], [0, 1]);
  const d = 8.5 - 3 * zoom;
  const rpm = g > ts[4] ? 1500 : 900;
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="estudio" cam={[[Math.cos(a) * d, 3.2 - zoom * 0.8, Math.sin(a) * d], [0, 0.75, 0], 32]} av={null}
        cart={{ p: [0, 0, 0], ry: 0, casca, rpm, dest: { motores: janela(g, ts[2] + 20, ts[3] + 40) * (0.6 + 0.4 * Math.sin(g / 5)) } }} bloom={0.8} />
      <Fx>
        <T x={960} y={170} s={84} w={900} a="middle" op={janela(g, 4, ts[1] + 4)}>FROM THE <tspan fill={C.laranja}>DRAG STRIP</tspan></T>
        <Rot x={110} y={110} txt="AG330 START CART" sub="BUILT BY KURTIS · RACE CAR BUILDERS, CALIFORNIA" op={janela(g, ts[1] + 10, ts[2] + 10)} tam={44} />
        <g opacity={janela(g, ts[2], ts[3] + 10)}>
          <T x={110} y={150} s={58} w={900}>2 × BUICK <tspan fill={C.laranja}>NAILHEAD V8</tspan></T>
          <Item x={110} y={250} txt="401 CUBIC INCHES EACH" ok={null} op={L(g, [m(2, 'Four hundred'), m(2, 'Four hundred') + 10], [0, 1])} tam={40} />
          <Item x={110} y={320} txt="~325 HP APIECE" ok={null} op={L(g, [m(2, 'three hundred'), m(2, 'three hundred') + 10], [0, 1])} tam={40} />
        </g>
        <g opacity={janela(g, ts[3], ts[4] + 4)}>
          <T x={110} y={150} s={40} mono cor="#c9d2dc">SAME ENGINE AS A BUICK WILDCAT · RIVIERA</T>
          <T x={110} y={260} s={120} w={900} cor={C.laranja} op={L(g, [m(3, 'More than six'), m(3, 'More than six') + 10], [0, 1])}>600+ HP</T>
        </g>
        <g opacity={janela(g, ts[4], ts[5] + 4)}>
          <T x={110} y={150} s={56} w={900}>WHY BUICK? <tspan fill={C.laranja}>TORQUE</tspan></T>
          <T x={110} y={280} s={110} w={900} op={L(g, [m(4, 'Around four'), m(4, 'Around four') + 10], [0, 1])}>~445 <tspan fontSize={50}>LB-FT</tspan></T>
          <T x={115} y={330} s={30} mono cor="#c9d2dc" op={L(g, [m(4, 'Exactly'), m(4, 'Exactly') + 10], [0, 1])}>TURN SOMETHING HEAVY FROM A DEAD STOP</T>
        </g>
        {/* chamada para se inscrever dentro da história */}
        <g opacity={janela(g, ts[5], D + 10)} transform={`translate(960,250) scale(${0.9 + 0.1 * pop(g, ts[5])})`}>
          <rect x={-470} y={-70} width={940} height={130} rx={24} fill="rgba(13,20,28,.92)" stroke={C.laranja} strokeWidth={4} />
          <rect x={-440} y={-42} width={190} height={74} rx={14} fill={L(g, [m(5, 'Hit subscribe'), m(5, 'Hit subscribe') + 6], [0, 1]) > 0.5 ? '#3a3f45' : '#e62117'} />
          <T x={-345} y={8} s={28} w={900} a="middle">{L(g, [m(5, 'Hit subscribe'), m(5, 'Hit subscribe') + 6], [0, 1]) > 0.5 ? 'SUBSCRIBED' : 'SUBSCRIBE'}</T>
          <T x={-220} y={-6} s={34} w={900}>IT GETS LOUDER FROM HERE</T>
          <T x={-220} y={34} s={24} mono cor="#c9d2dc">MACHINES THAT MAKE SENSE ONCE YOU SEE WHY</T>
        </g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 8. o caminho da força ----------
const S8: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('caminho', i, p);
  const pul = (a: number, b: number) => janela(g, a, b) * (0.6 + 0.4 * Math.sin(g / 4));
  if (g < ts[3]) {
    const a = -0.9 + g * 0.002;
    return (
      <AbsoluteFill>
        <Mundo g={g} amb="estudio" cam={[[Math.cos(a) * 5.6, 3.1, Math.sin(a) * 5.6], [-0.3, 0.7, 0], 32]} av={null}
          cart={{ p: [0, 0, 0], ry: 0, casca: 0, rpm: 1400, eixo: L(g, [m(3, 'Up comes'), m(3, 'Up comes') + 30], [0, 0.6]), dest: { motores: pul(ts[1], m(1, 'transmission') + 10), cambio: pul(m(1, 'transmission'), m(1, 'belt')), correia: pul(m(1, 'belt'), ts[2] + 6), caixa: pul(ts[2], ts[3]), eixo: pul(m(2, 'Straight up'), D) } }} bloom={0.8} />
        <Fx>
          <T x={960} y={160} s={58} w={900} a="middle" op={janela(g, 4, ts[1])}>CAR ENGINE → <tspan fill={C.laranja}>JET ENGINE</tspan></T>
          {[['V8', ts[1]], ['AUTOMATIC TRANSMISSION', m(1, 'transmission')], ['TOOTHED BELT', m(1, 'belt')], ['GEARBOX · 90°', ts[2]], ['STRAIGHT UP', m(2, 'Straight up')]].map(([tx, ini], i) => (
            <g key={tx as string} opacity={L(g, [ini as number, (ini as number) + 10], [0, 1])}>
              <rect x={110} y={240 + i * 72} width={14} height={48} rx={4} fill={C.laranja} />
              <T x={140} y={278 + i * 72} s={38} w={900}>{tx}</T>
            </g>))}
          <Ilu />
        </Fx>
      </AbsoluteFill>
    );
  }
  // sob a nacele: a sonda sobe pelo painel e encaixa
  const sobe = L(g, [ts[3] + 10, m(3, 'locks') + 10], [0, 1]);
  const k = L(g, [ts[3], D], [0, 1], lin);
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={[[NAC_X_PARTIDA + 4.6 - k * 0.8, 0.55, NAC_Z - 0.6], [NAC_X_PARTIDA, 1.35, NAC_Z + 0.2], 40]} av={{ painel: 1 }} cart={{ p: CART_P, rpm: 900, eixo: 0.1 + sobe * 0.2, dest: { eixo: pul(ts[3], m(3, 'locks') + 20) } }} bloom={0.9} />
      <Fx>
        <Guia x={960} y={430} x2={1220} y2={250} txt="ACCESS PANEL" sub="ABOUT 15 × 30 INCHES" op={janela(g, m(3, 'small panel'), ts[4])} />
        <g opacity={janela(g, m(3, 'drive gear'), ts[4] + 4)}>
          <Painel x={110} y={170} w={560} h={330}>
            <circle cx={390} cy={330} r={110 * pop(g, m(3, 'drive gear'))} fill="none" stroke={C.laranja} strokeWidth={6} />
            {Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * Math.PI * 2 + g * 0.02; return <rect key={i} x={390 + Math.cos(an) * 110 - 9} y={330 + Math.sin(an) * 110 - 9} width={18} height={18} fill={C.laranja} transform={`rotate(${(an * 180) / Math.PI},${390 + Math.cos(an) * 110},${330 + Math.sin(an) * 110})`} opacity={pop(g, m(3, 'drive gear'))} />; })}
            <T x={150} y={240} s={40} w={900}>~3 IN</T><T x={150} y={280} s={24} mono cor="#c9d2dc">DRIVE GEAR</T>
          </Painel>
        </g>
        <g opacity={janela(g, ts[4], ts[5] + 4)}>
          <Item x={110} y={200} txt="3 STEEL PEGS" ok={true} op={L(g, [ts[4], ts[4] + 10], [0, 1])} tam={40} />
          <Item x={110} y={280} txt="3 SWITCHES CLOSED" ok={true} op={L(g, [m(4, 'switches'), m(4, 'switches') + 10], [0, 1])} tam={40} />
          {['PROBE ENGAGED', 'STARTER READY'].map((tx, i) => { const on = g > m(4, i ? 'Starter ready' : 'probe engaged'); return <g key={tx} transform={`translate(${1260},${200 + i * 90})`}><rect x={0} y={-40} width={540} height={66} rx={10} fill={on ? 'rgba(74,222,128,.25)' : 'rgba(13,20,28,.9)'} stroke={on ? C.verde : '#2c3743'} strokeWidth={4} /><T x={270} y={6} s={36} mono a="middle" cor={on ? C.verde : '#58616b'}>{tx}</T></g>; })}
        </g>
        <g opacity={L(g, [ts[5], ts[5] + 12], [0, 1])}>
          <T x={960} y={200} s={70} w={900} a="middle"><tspan fill={C.laranja}>600 HP</tspan> THROUGH A</T>
          <T x={960} y={290} s={70} w={900} a="middle">GEAR THE SIZE OF A <tspan fill={C.laranja}>COASTER</tspan></T>
        </g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 9. a partida ----------
const S9: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('partida', i, p);
  const t = g / 30;
  const rpmB = 900 + 3950 * L(g, [ts[1] + 20, ts[3] + 40], [0, 1]) + 40 * Math.sin(g / 2);
  const rpmJ = 1900 * L(g, [ts[3], D], [0, 1], lin) + 200 * L(g, [ts[1] + 40, ts[3]], [0, 1]);
  const chama = L(g, [ts[3], ts[3] + 10], [0.25, 1]) * (0.75 + 0.25 * Math.sin(g * 1.7)) * (g > ts[1] + 20 ? 1 : 0.2);
  const torque = 715 + 8 * Math.sin(g / 3);
  let cam: [V3, V3, number];
  if (g < ts[3]) cam = [[NAC_X_PARTIDA + 5.5 - t * 0.04, 1.2, NAC_Z + 7.5], [NAC_X_PARTIDA, 1.0, NAC_Z + 1.3], 36];
  else if (g < ts[4]) cam = [[NAC_X_PARTIDA + 2.8, 0.6, NAC_Z + 4.4], [NAC_X_PARTIDA - 0.3, 0.8, NAC_Z + 1.7], 42];
  else cam = [lerpV([-30, 3, 18], [-34, 4, 12], L(g, [ts[4], D], [0, 1], lin)), [-6, 2.2, 2], 30];
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={cam} av={{ painel: 1 }} cart={{ p: CART_P, rpm: rpmB, chama, eixo: 0.3 }} treme={g > ts[3] ? 1 : 0.3} bloom={1.0} />
      <Fx>
        <Radio x={140} y={260} txt="ENGAGE BUICKS" op={janela(g, m(0, 'Engage'), ts[1] + 10, 6)} />
        <g opacity={janela(g, ts[1], ts[3])}>
          <Medidor x={1680} y={330} v={g < ts[1] + 20 ? 0 : torque} max={1000} red={725} un="LB-FT" titulo="TORQUE" cor={C.verde} />
          <T x={1680} y={520} s={26} mono a="middle" cor={C.verde}>HOLD 700–725</T>
        </g>
        <g opacity={janela(g, ts[2], ts[3])}>
          <Item x={110} y={420} txt="TOO MUCH · SHAFT KICKS OUT" ok={false} op={L(g, [ts[2], ts[2] + 10], [0, 1])} tam={36} />
          <Item x={110} y={490} txt="TOO LITTLE · ENGINE OVERHEATS" ok={false} op={L(g, [m(2, 'Too little'), m(2, 'Too little') + 10], [0, 1])} tam={36} />
        </g>
        <Medidor x={1680} y={330} v={rpmB} max={6000} red={4900} un="RPM" titulo="BUICKS" op={janela(g, ts[3], D + 10)} />
        <T x={110} y={170} s={64} w={900} op={janela(g, m(3, 'redline'), ts[4] + 4)}>REDLINE · <tspan fill={C.vermelho}>~4,800 RPM</tspan></T>
        <Medidor x={1340} y={330} v={rpmJ} max={4000} un="RPM" titulo="J58" marcaV={3200} r={90} op={janela(g, ts[4] - 30, D + 10)} />
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 10. o combustível que não pega fogo ----------
const S10: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('fogo', i, p);
  const t = g / 30;
  if (g < ts[2]) {
    const calor = L(g, [m(1, 'skin'), m(1, 'skin') + 40], [0, 1]) * (0.6 + 0.4 * Math.sin(g / 6));
    return (
      <AbsoluteFill>
        <Mundo g={g} amb="alto" cam={[[22 - t * 0.6, 4, 30], [0, 0.5, 0], 34]} av={{ calor, chama: 0.6 }} bloom={1.1} />
        <Fx>
          <T x={960} y={170} s={64} w={900} a="middle" op={janela(g, 4, ts[1])}>SPINNING IS ONLY <tspan fill={C.vermelho}>HALF</tspan></T>
          <Rot x={110} y={110} txt="JP-7 FUEL" sub="MADE FOR MACH 3" op={janela(g, ts[1], ts[2] + 6)} tam={50} />
          <T x={1812} y={140} s={50} w={900} a="end" op={janela(g, m(1, 'skin'), ts[2] + 6)}>SKIN HOTTER THAN <tspan fill={C.laranja}>AN OVEN</tspan></T>
          <Ilu />
        </Fx>
      </AbsoluteFill>
    );
  }
  // teste com o queimador: chama não pega
  const fa = L(g, [ts[2] + 20, ts[2] + 40], [0, 1]);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #121d2a 0%, #05080c 70%)' }}>
      <Fx>
        <T x={960} y={150} s={64} w={900} a="middle" op={pop(g, ts[2])}>BUILT TO BE <tspan fill={C.laranja}>HARD TO LIGHT</tspan></T>
        <g opacity={fa} transform="translate(960,560)">
          {/* béquer com JP-7 */}
          <path d="M-150,-170 L-150,150 Q-150,190 -110,190 L110,190 Q150,190 150,150 L150,-170" fill="rgba(160,200,240,.08)" stroke="#c9d2dc" strokeWidth={5} />
          <rect x={-146} y={-40} width={292} height={226} rx={30} fill="#c9a24a" opacity={0.55} />
          <T x={0} y={90} s={44} w={900} a="middle" cor="#1a1206">JP-7</T>
          {/* queimador */}
          <g transform={`translate(${-330 + 120 * L(g, [ts[2] + 50, ts[2] + 90], [0, 1])},${-150})`}>
            <rect x={-30} y={0} width={60} height={160} rx={8} fill="#5a636e" />
            {[0, 1, 2].map((i) => <path key={i} d={`M0,${-10} Q${-22 + i * 4},${-60 - 10 * Math.sin(g / 3 + i)} 0,${-120 - 16 * Math.sin(g / 2 + i)} Q${22 - i * 4},${-60} 0,-10`} fill={['#6cc0ff', '#9fd6ff', '#ffffff'][i]} opacity={0.7 - i * 0.15} />)}
          </g>
          <T x={0} y={-220} s={42} w={900} a="middle" cor={C.verde} op={L(g, [ts[2] + 110, ts[2] + 125], [0, 1]) * janela(g, ts[2] + 110, ts[3])}>NO FIRE ✓ (THAT'S THE TEST)</T>
        </g>
        <g opacity={L(g, [ts[3], ts[3] + 12], [0, 1])}>
          <rect x={0} y={0} width={1920} height={1080} fill="rgba(5,8,12,.75)" />
          <Item x={420} y={430} txt="MACH 3 · SAFE, STABLE" ok={true} op={L(g, [ts[3], ts[3] + 10], [0, 1])} tam={56} />
          <Item x={420} y={560} txt="ON THE GROUND · WON'T LIGHT" ok={false} op={L(g, [m(3, 'nightmare'), m(3, 'nightmare') + 10], [0, 1])} tam={56} />
          <T x={490} y={650} s={34} mono cor="#c9d2dc" op={L(g, [m(3, 'igniter'), m(3, 'igniter') + 10], [0, 1])}>A NORMAL IGNITER BARELY TOUCHES IT</T>
        </g>
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 11. TEB e o flash verde ----------
const S11: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('teb', i, p);
  const tFlash = m(2, 'And you get');
  const verde = Math.max(L(g, [tFlash, tFlash + 4], [0, 1]) * L(g, [tFlash + 40, tFlash + 90], [1, 0.0]), g > ts[1] && g < ts[2] ? 0 : 0);
  const t = g / 30;
  const A = g < ts[2] - 20;
  if (A) {
    return (
      <AbsoluteFill>
        <Mundo g={g} amb="estudio" cam={[[4.5, 3.2, 8.5], [-0.4, 1.6, 0], 34]} av={null}
          extra={<group position={[0, 1.6, 0]}><MotorCorte g={g} rpm={2600} ar={1} fogo={0} verde={janela(g, ts[1] + 10, ts[2]) * (0.5 + 0.5 * Math.sin(g / 2))} /></group>} bloom={1.0} />
        <Fx>
          <Rot x={110} y={110} txt="TEB · TRIETHYLBORANE" sub="THE BLACKBIRD'S OWN MATCH" op={janela(g, 6, ts[2])} tam={48} />
          <Item x={110} y={300} txt="BURSTS INTO FLAME IN AIR" ok={true} op={janela(g, ts[1], ts[2])} tam={40} />
          <Item x={110} y={380} txt="NO SPARK NEEDED" ok={true} op={janela(g, m(1, 'No spark'), ts[2])} tam={40} />
          <Ilu />
        </Fx>
      </AbsoluteFill>
    );
  }
  const B = g < ts[3];
  const cam: [V3, V3, number] = B ? [[-27 - t * 0.05, 2.6, 9.5], [-14, 2.3, 2.2], 36] : [lerpV([-36, 4, 18], [-38, 5, 14], L(g, [ts[3], D], [0, 1], lin)), [-8, 2.2, 1], 30];
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={cam} av={{ verde, chama: g > tFlash + 60 ? 0.35 : 0, painel: 1 }} cart={{ p: CART_P, rpm: 4700, chama: 0.7, eixo: 0.3 }} treme={verde * 1.5} bloom={1.3} />
      <AbsoluteFill style={{ background: '#2bff6a', mixBlendMode: 'screen', opacity: 0.18 * L(g, [tFlash, tFlash + 3], [0, 1]) * L(g, [tFlash + 3, tFlash + 20], [1, 0]) }} />
      <Fx>
        <T x={1812} y={150} s={64} w={900} a="end" op={janela(g, ts[2] - 10, tFlash + 4)}>~30 CC OF <tspan fill={C.verde}>TEB</tspan></T>
        <T x={960} y={200} s={96} w={900} a="middle" cor={C.verde} op={janela(g, tFlash + 6, ts[3])}>GREEN FLASH</T>
        <g opacity={janela(g, ts[3], D + 10)}>
          <Painel x={110} y={140} w={620} h={360}>
            <T x={150} y={210} s={30} mono cor={C.cinza}>TEB PER ENGINE</T>
            <T x={150} y={290} s={56} w={900}>1 GROUND START</T>
            <T x={150} y={360} s={56} w={900} cor={C.verde}>+ ~16 SHOTS</T>
            <T x={150} y={410} s={26} mono cor="#c9d2dc">AFTERBURNER LIGHTS IN FLIGHT</T>
          </Painel>
        </g>
        <g opacity={janela(g, ts[4], D + 10)} transform="translate(1500,300)">
          <rect x={-170} y={-80} width={340} height={170} rx={18} fill="#0a0d10" stroke="#8f99a5" strokeWidth={4} />
          <T x={0} y={-40} s={22} mono a="middle" cor={C.cinza}>TEB REMAINING</T>
          <T x={0} y={52} s={86} mono a="middle" cor={g > m(4, 'zero') ? C.vermelho : C.verde}>{String(Math.max(0, 16 - Math.floor(L(g, [m(4, 'ticked'), m(4, 'zero')], [0, 16], lin)))).padStart(2, '0')}</T>
        </g>
        <Carimbo g={g} ini={ts[5] + 6} txt="SILVER FIRE SUITS" cor={C.laranja} x={960} y={620} tam={56} />
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 12. Buicks out (e quando o eixo travava) ----------
const S12: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('solta', i, p);
  const rpmJ = g < ts[1] ? L(g, [0, ts[0] + 60], [2600, 3200]) : L(g, [ts[1], ts[3] + 20], [3200, 3950]);
  const preso = g >= ts[2] && g < ts[4] + 40;
  const rpmB = g < ts[1] ? 4800 : preso ? L(g, [ts[3], ts[3] + 60], [1200, 6300]) + 80 * Math.sin(g) : L(g, [ts[1], ts[1] + 30], [4800, 900]);
  const cai = g >= m(1, 'fall free') && g < ts[2] ? L(g, [m(1, 'fall free'), m(1, 'fall free') + 12], [0, 1]) : 0;
  const quebra = g > m(4, 'connecting rod') ? 1 : 0;
  const A = g < ts[2];
  const cam: [V3, V3, number] = A ? [[NAC_X_PARTIDA + 3, 0.65, NAC_Z + 4.6], [NAC_X_PARTIDA, 1.1, NAC_Z + 0.8], 38] : g < ts[5] ? [[NAC_X_PARTIDA + 4.5, 1.0, NAC_Z + 6.4], [NAC_X_PARTIDA, 0.8, NAC_Z + 1.4], 36] : [[-30, 4, 20], [-3, 2, -2], 32];
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={cam} av={{ painel: 1, chama: 0.3 }} cart={{ p: CART_P, rpm: rpmB, chama: preso ? 0.9 : g < ts[1] ? 0.7 : 0.1, eixo: 0.3 - 0.3 * cai, dest: { eixo: preso ? janela(g, ts[2], ts[4]) : 0, motores: quebra * janela(g, m(4, 'connecting rod'), ts[5]) } }} treme={preso ? 1.6 : 0.3} extra={quebra && g < ts[5] ? <pointLight position={[CART_P[0], 1, CART_P[2]]} color="#ff3020" intensity={30} distance={6} /> : null} bloom={1.0} />
      <Fx>
        <Medidor x={1680} y={330} v={rpmJ} max={4500} un="RPM" titulo="J58" marcaV={3200} op={janela(g, 0, ts[2] + 6)} />
        <T x={960} y={250} s={76} w={900} a="middle" cor={C.verde} op={janela(g, ts[0] + 50, ts[1])}>SELF-SUSTAINING</T>
        <Radio x={140} y={260} txt="BUICKS OUT" op={janela(g, m(1, 'Buicks out'), ts[2], 6)} cor={C.verde} />
        <T x={110} y={400} s={40} mono cor="#c9d2dc" op={janela(g, m(1, 'fall free'), ts[2])}>THE SHAFT DROPS FREE</T>
        <g opacity={janela(g, ts[2], ts[4] + 30)}>
          <T x={110} y={150} s={60} w={900}>SUPPOSED TO. <tspan fill={C.vermelho}>NO FREEWHEEL</tspan></T>
          <T x={110} y={215} s={32} mono cor="#c9d2dc" op={L(g, [m(2, 'jet would'), m(2, 'jet would') + 10], [0, 1])}>NOW THE JET DRIVES THE CAR ENGINES</T>
        </g>
        <Medidor x={1680} y={330} v={rpmB} max={6500} red={4900} un="RPM" titulo="BUICKS" op={janela(g, ts[3] - 10, ts[5])} />
        <T x={110} y={410} s={32} mono cor={C.vermelho} op={janela(g, m(3, 'past six'), ts[5])}>J58 IDLE 3,950 RPM → BUICKS 6,000+</T>
        <T x={110} y={320} s={44} w={900} op={janela(g, m(3, 'Crews would'), ts[4])}>SHAKE IT LOOSE. <tspan fill={C.laranja}>FAST.</tspan></T>
        <Carimbo g={g} ini={m(4, 'connecting rod')} txt="THROWN ROD" x={760} y={420} fim={ts[5] + 4} tam={76} />
        <g opacity={L(g, [ts[5], ts[5] + 12], [0, 1])}><T x={960} y={230} s={76} w={900} a="middle">NOW: <tspan fill={C.laranja}>ENGINE #2</tspan></T></g>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 13. depois dos Buick ----------
const S13: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('depois', i, p);
  const a = 0.4 + g * 0.003;
  if (g < ts[2]) {
    const chevy = g > m(1, 'Chevy');
    return (
      <AbsoluteFill>
        <Mundo g={g} amb="estudio" cam={[[Math.cos(a) * 6.5, 3, Math.sin(a) * 6.5], [0, 0.7, 0], 32]} av={null} cart={{ p: [0, 0, 0], ry: 0, casca: 0, rpm: 900, cor: chevy ? 'chevy' : 'buick', dest: { motores: janela(g, m(1, 'Chevy') - 6, m(1, 'Chevy') + 30) } }} bloom={0.8} />
        <Fx>
          <g opacity={janela(g, 4, m(1, 'Chevy'))}>
            <T x={110} y={150} s={52} w={900}>NAILHEADS: <tspan fill={C.vermelho}>OUT OF PRODUCTION</tspan></T>
            <T x={110} y={210} s={30} mono cor="#c9d2dc" op={L(g, [m(0, 'spare parts'), m(0, 'spare parts') + 10], [0, 1])}>MID-1960s · SPARE PARTS GOT SCARCE</T>
          </g>
          <g opacity={janela(g, m(1, 'Chevy'), ts[2] + 6)}>
            <T x={110} y={150} s={60} w={900}>BIG-BLOCK <tspan fill={C.laranja}>CHEVY 454</tspan></T>
            <T x={110} y={215} s={32} mono cor="#c9d2dc" op={L(g, [m(1, 'compressed air'), m(1, 'compressed air') + 10], [0, 1])}>…THEN, AT HOME BASE: COMPRESSED AIR</T>
          </g>
          <Ilu />
        </Fx>
      </AbsoluteFill>
    );
  }
  if (g < ts[3]) {
    const extra = (
      <group>
        <group position={[NAC_X_PARTIDA, SR_ALT - 1.25, NAC_Z]} rotation={[0, g * 0.6, 0]}>
          <mesh><cylinderGeometry args={[0.32, 0.32, 0.3, 24]} /><meshStandardMaterial color="#b9c1c9" metalness={0.9} roughness={0.25} /></mesh>
        </group>
        <Mangueira a={[NAC_X_PARTIDA + 6, 0.3, NAC_Z + 8]} b={[NAC_X_PARTIDA + 0.2, SR_ALT - 1.25, NAC_Z + 0.1]} r={0.16} brilho={0.5} />
        <Mangueira a={[NAC_X_PARTIDA + 8, 0.3, NAC_Z + 7]} b={[NAC_X_PARTIDA - 0.2, SR_ALT - 1.25, NAC_Z - 0.1]} r={0.16} brilho={0.5} />
      </group>
    );
    return (
      <AbsoluteFill>
        <Mundo g={g} amb="rampa" cam={[[NAC_X_PARTIDA + 6, 1.0, NAC_Z + 7], [NAC_X_PARTIDA, 1.2, NAC_Z + 0.5], 36]} av={{ painel: 1 }} extra={extra} bloom={0.9} />
        <Fx>
          <Rot x={110} y={110} txt="AIR TURBINE STARTER" sub="GARRETT AIRESEARCH" op={janela(g, 6, ts[3])} tam={44} />
          <T x={1812} y={150} s={64} w={900} a="end" op={janela(g, m(2, 'sixty'), ts[3])}>60 PSI · <tspan fill={C.azul}>2 HOSES</tspan></T>
          <T x={1812} y={220} s={34} w={900} a="end" cor={C.vermelho} op={janela(g, m(2, 'twist'), ts[3])}>IT COULD TWIST OUT OF THEIR HANDS</T>
          <Ilu />
        </Fx>
      </AbsoluteFill>
    );
  }
  const t = g / 30;
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={[[20 + t * 0.2, 3.2, 26], [-2, 2, 2], 32]} av={{ painel: 1 }} cart={{ p: CART_P, rpm: 4600, chama: 0.8, eixo: 0.3 }} bloom={1.0} treme={0.4} />
      <Fx>
        <T x={960} y={200} s={64} w={900} a="middle" op={pop(g, ts[3] + 6)}>MOST ADVANCED JET ON EARTH</T>
        <T x={960} y={280} s={64} w={900} a="middle" op={pop(g, m(3, 'sound') )}>…STARTED LIKE A <tspan fill={C.laranja}>DRAG RACE</tspan></T>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 14. o vazamento (liga com o #02) ----------
const S14: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('vazamento', i, p);
  const t = g / 30;
  const gotas = (
    <group>
      {Array.from({ length: 26 }, (_, i) => { const x = -10 + (i * 7.31) % 18, z = ((i * 3.7) % 6) - 3; const ph = ((g / 30) * 0.9 + i * 0.37) % 1; return <group key={i}>
        <mesh position={[x, 1.85 - ph * 1.8, z]}><sphereGeometry args={[0.035, 8, 6]} /><meshPhysicalMaterial color="#d8c27a" roughness={0.05} transmission={0.4} /></mesh>
        <mesh position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.35 + ((i * 13) % 7) * 0.08, 24]} /><meshPhysicalMaterial color="#2a2418" roughness={0.02} metalness={0.4} clearcoat={1} /></mesh>
      </group>; })}
    </group>
  );
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="dia" cam={[[14 - t * 0.2, 1.4, 16], [-2, 1.3, 0], 32]} av={{}} extra={gotas} bloom={0.6} />
      <Fx>
        <T x={960} y={170} s={60} w={900} a="middle" op={janela(g, 4, ts[1])}>THE PART THAT <tspan fill={C.laranja}>TIES IT TOGETHER</tspan></T>
        <g opacity={janela(g, ts[1], ts[2])}><Rot x={110} y={110} txt="SAME FUEL: JP-7" sub="LEAKING ON THE RAMP · NOBODY PANICS" tam={46} /></g>
        <g opacity={L(g, [ts[2], ts[2] + 12], [0, 1])}>
          <rect x={360} y={150} width={1200} height={220} rx={22} fill="rgba(13,20,28,.9)" stroke={C.laranja} strokeWidth={4} />
          <T x={960} y={235} s={58} w={900} a="middle">HARD TO START</T>
          <T x={960} y={320} s={58} w={900} a="middle" cor={C.verde} op={L(g, [m(2, 'safe to leak'), m(2, 'safe to leak') + 10], [0, 1])}>= SAFE TO LEAK</T>
        </g>
        <T x={960} y={430} s={30} mono a="middle" cor="#c9d2dc" op={L(g, [m(2, 'We broke'), m(2, 'We broke') + 10], [0, 1])}>▶ WHY THE SR-71 LEAKED FUEL ON THE GROUND</T>
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

// ---------- 15. final ----------
const S15: React.FC<CenaProps> = ({ g, D, ts }) => {
  const m = (i: number, p: string) => marca('final', i, p);
  const t = g / 30;
  const fim = g >= ts[2];
  return (
    <AbsoluteFill>
      <Mundo g={g} amb="rampa" cam={[lerpV([30, 2.4, 20], [26, 1.8, 16], L(g, [0, D], [0, 1], lin)), [2, 2.4, 0], 34]} av={{ painel: 1 }} cart={{ p: CART_P, rpm: 1200, chama: 0.2, eixo: 0.3 }} bloom={0.9} />
      <AbsoluteFill style={{ background: '#05080c', opacity: 0.7 * L(g, [ts[2], ts[2] + 15], [0, 1]) }} />
      <Fx>
        <g opacity={janela(g, 4, ts[1] + 4)}><T x={960} y={190} s={64} w={900} a="middle">2 CAR ENGINES. <tspan fill={C.laranja}>NOT A JOKE.</tspan></T></g>
        <g opacity={janela(g, ts[1], ts[2] + 4)}><T x={960} y={190} s={60} w={900} a="middle">NO EXTRA POUND. <tspan fill={C.laranja}>ANYWHERE.</tspan></T></g>
        {fim && <g opacity={pop(g, ts[2] + 6)}>
          <T x={960} y={420} s={34} mono a="middle" cor={C.laranja}>NEXT ON CROSSWIND</T>
          <T x={960} y={520} s={84} w={900} a="middle">WHY THE A-10 WAS</T>
          <T x={960} y={610} s={84} w={900} a="middle" cor={C.laranja}>DESIGNED BACKWARDS</T>
        </g>}
        <Ilu />
      </Fx>
    </AbsoluteFill>
  );
};

const CENAS: Record<string, React.FC<CenaProps>> = { gancho: S1, titulo: S2, normal: S3, j58: S4, peso: S5, ar: S6, hotrod: S7, caminho: S8, partida: S9, fogo: S10, teb: S11, solta: S12, depois: S13, vazamento: S14, final: S15 };
type Bloco = { cena: string; ini: number; fim: number; falas: Fala[] };

const DEST = ['SR-71', 'Blackbird', 'Buick', 'Buicks', 'V8s', 'V8', 'mufflers', 'Flames', 'start', 'starter', 'compressor', 'turbine', 'J58', 'thrust', 'Kelly', 'Johnson', 'pound', 'weight', 'horsepower', 'nailhead', 'torque', 'Kurtis', 'shaft', 'gear', 'gearbox', 'belt', 'redline', 'JP-7', 'TEB', 'Triethylborane', 'green', 'flash', 'freewheel', 'rod', 'Chevy', 'leak', 'subscribe', 'A-10', 'Mach'];
const ESCRITA: [RegExp, string][] = [[/J fifty eight/g, 'J58'], [/nineteen sixties/g, '1960s'], [/early nineteen sixties/g, 'early 1960s'], [/J P seven/g, 'JP-7'], [/T E B/g, 'TEB'], [/A P U/g, 'APU'], [/R P M/g, 'RPM'], [/P S I/g, 'PSI'], [/C C/g, 'cc'], [/three thousand two hundred/g, '3,200'], [/four thousand eight hundred/g, '4,800'], [/Thirty two thousand five hundred/g, '32,500'], [/six hundred/g, '600'], [/seven hundred/g, '700'], [/four fifty fours/g, '454s'], [/Four hundred and one/g, '401'], [/four oh one/g, '401'], [/four hundred forty five/g, '445'], [/three hundred twenty five/g, '325'], [/thirty C C/g, '30 cc'], [/sixty PSI/g, '60 PSI'], [/A ten/g, 'A-10'], [/Mach three/g, 'Mach 3']];
const escrita = (t: string) => ESCRITA.reduce((a, [r, v]) => a.replace(r, v), t);
const Legenda: React.FC<{ f: number; falas: Fala[] }> = ({ f, falas }) => {
  const t = f / 30;
  const mm = falas.find((x) => t >= x.t - 0.05 && t < x.t + x.d + 0.25);
  if (!mm) return null;
  const ps = escrita(mm.txt).split(' ');
  const pedacos: number[][] = [];
  for (let i = 0; i < ps.length; i += 7) pedacos.push([i, Math.min(ps.length, i + 7)]);
  if (pedacos.length > 1 && pedacos[pedacos.length - 1][1] - pedacos[pedacos.length - 1][0] < 3) { const u = pedacos.pop()!; pedacos[pedacos.length - 1][1] = u[1]; }
  const tot = ps.reduce((s, p) => s + p.length + 1, 0);
  let acc = 0; const iniP = ps.map((p) => { const v = acc; acc += p.length + 1; return mm.t + (mm.d * v) / tot; });
  const atual = [...pedacos].reverse().find((pc) => t >= iniP[pc[0]] - 0.05) ?? pedacos[0];
  return (
    <div style={{ position: 'absolute', bottom: 58, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -0.5, textShadow: '0 4px 22px rgba(0,0,0,.95), 0 0 2px #000', padding: '0 160px', boxSizing: 'border-box' }}>
      {ps.slice(atual[0], atual[1]).map((p, j) => {
        const i = atual[0] + j;
        const s = Math.min(1, spring({ frame: f - iniP[i] * 30, fps: 30, config: { damping: 14, stiffness: 220 } }));
        const dest = DEST.some((d) => p.replace(/[.,!?…:]/g, '').toLowerCase() === d.toLowerCase());
        return <span key={i} style={{ display: 'inline-block', marginRight: 14, color: dest ? C.laranja : C.texto, opacity: 0.22 + 0.78 * s, transform: `translateY(${(1 - s) * 12}px)` }}>{p}</span>;
      })}
    </div>
  );
};

export const CW05_FRAMES = Math.ceil((tempos as any).total * 30);
export const Crosswind05_3D: React.FC<{ n?: number }> = () => {
  const f = useCurrentFrame();
  const X = 10;
  const blocos = (tempos as any).blocos as Bloco[];
  const falas = blocos.flatMap((b) => b.falas);
  const i = blocos.findIndex((b) => f < Math.round(b.fim * 30));
  const k = i < 0 ? blocos.length - 1 : i;
  const b = blocos[k];
  const ini = Math.round(b.ini * 30), fim = Math.round(b.fim * 30);
  const Comp = CENAS[b.cena];
  const ts = b.falas.map((x) => Math.round(x.t * 30) - ini);
  const veu = Math.max(k ? L(f, [ini, ini + X], [1, 0]) : 0, k < blocos.length - 1 ? L(f, [fim - X, fim], [0, 1]) : 0);
  return (
    <AbsoluteFill style={{ background: '#05080c', overflow: 'hidden' }}>
      <AbsoluteFill><Comp g={f - ini} D={fim - ini} ts={ts} /></AbsoluteFill>
      <AbsoluteFill style={{ background: '#05080c', opacity: veu * 0.92 }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: 'overlay' }}><Img src={staticFile(`fx/grain${f % 4}.png`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></AbsoluteFill>
      <Legenda f={f} falas={falas} />
      <AbsoluteFill style={{ background: '#000', opacity: L(f, [0, 10], [1, 0]) }} />
    </AbsoluteFill>
  );
};
