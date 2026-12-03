// Pawslated v4 — "3D macio" + camada de gráficos (doc 106). Sem contorno preto; lente, bloom leve, tom neutro, cor suave.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import "@fontsource/nunito/900.css";
import "@fontsource/nunito/800.css";
import { LensBlur } from "../paw3/lensblur";
import { GradeEffect } from "../paw3/grade";
import { KnockWorld, Tempos } from "./world56";
import { DarkWorld } from "./world58";
import { GoodBoyWorld, YawnWorld } from "./world5960";
import { CryWorld } from "./world57";
import { JealousWorld } from "./world61";
import { GoneWorld } from "./world62";

const fwd = new THREE.Vector3();
const Inner: React.FC<{ T: Tempos }> = ({ T }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl, size } = useThree();
  const world = useMemo(() => { const e = (T as any).ep; return (e === 62 ? new GoneWorld(T) : e === 61 ? new JealousWorld(T) : e === 57 ? new CryWorld(T) : e === 58 ? new DarkWorld(T) : e === 59 ? new GoodBoyWorld(T) : e === 60 ? new YawnWorld(T) : new KnockWorld(T)) as KnockWorld; }, [T]);
  const fx = useMemo(() => ({
    lens: new LensBlur({ maxCoC: 18, nearScale: 1.1 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.35, luminanceThreshold: 0.9, luminanceSmoothing: 0.25, mipmapBlur: true }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect({ ky: [0.02, 0.12, 0.27, 0.53, 0.78, 0.92, 1], sat: [1.0, 1.08, 1.02], tintS: [0.012, 0.004], tintM: [-0.004, 0.006], tintH: [-0.01, 0.006], vig: [0.1, 0.55] } as any, 1),
  }), []);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NoToneMapping; scene.background = new THREE.Color([57, 58, 60].includes((T as any).ep) ? "#0E1428" : "#E9DCC8"); }, [gl, scene, T]);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new EffectPass(camera, fx.lens.pre)); c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => composer.render(dt), 1);
  const cam = camera as THREE.PerspectiveCamera;
  const s = world.update(f, cam);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, s.focus().sub(cam.position).dot(fwd));
  fx.lens.cInf = 7;
  return <primitive object={world.root} dispose={null} />;
};

// ---------------------------------------------------------------- camada de gráficos
const FONT = "Nunito, Arial Rounded MT Bold, sans-serif";
const INK = "#20182E", YEL = "#FFD447", RED = "#FF5A4E", GRN = "#5BD08A", BLU = "#6FB6FF";
const stroke = (w: number, c = INK) => { const s: string[] = []; for (let a = 0; a < 16; a++) s.push(`${(Math.cos((a / 16) * Math.PI * 2) * w).toFixed(1)}px ${(Math.sin((a / 16) * Math.PI * 2) * w).toFixed(1)}px 0 ${c}`); return s.join(",") + `,0 ${w + 3}px 0 ${c}`; };
const pop = (t: number, t0: number) => interpolate(t, [t0, t0 + 0.1, t0 + 0.18], [0.5, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const on = (t: number, a: number, b: number) => t >= a && t < b;

const Pill: React.FC<{ t: number; a: number; b: number; txt: string; dot?: string; y?: number; x?: number }> = ({ t, a, b, txt, dot = RED, y = 318, x = 540 }) => on(t, a, b) ? (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(t, a)})`, background: "rgba(24,20,40,0.78)", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 2,
    padding: "12px 28px 13px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap", boxShadow: "0 6px 18px rgba(0,0,0,0.25)" }}>
    <span style={{ width: 18, height: 18, borderRadius: 9, background: dot, opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) }} />{txt}</div>) : null;

const Boom: React.FC<{ t: number; a: number; b: number; txt: string; x?: number; y?: number; rot?: number; size?: number; col?: string }> = ({ t, a, b, txt, x = 540, y = 400, rot = -6, size = 120, col = YEL }) => {
  if (!on(t, a, b)) return null;
  const sh = Math.max(0, 1 - (t - a) / 0.25) * 8;
  return <div style={{ position: "absolute", left: x + Math.sin(t * 90) * sh, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${pop(t, a)})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color: col, textShadow: stroke(9), whiteSpace: "nowrap", lineHeight: 1 }}>{txt}</div>;
};

const Badge: React.FC<{ t: number; a: number; b: number; x: number; y?: number; label: string; children: React.ReactNode }> = ({ t, a, b, x, y = 430, label, children }) => on(t, a, b) ? (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(t, a)})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ width: 150, height: 150, borderRadius: 75, background: "#fff", boxShadow: "0 8px 22px rgba(0,0,0,0.28)", display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff", textShadow: stroke(4), letterSpacing: 1 }}>{label}</div>
  </div>) : null;

const Steps = () => <svg width="96" height="96" viewBox="0 0 96 96">{[[26, 62, -12], [60, 34, 12]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="11" ry="17" fill={INK} /><circle cy="-24" r="7" fill={INK} /></g>)}</svg>;
const Gate = () => <svg width="96" height="96" viewBox="0 0 96 96">{[18, 36, 54, 72].map((x) => <rect key={x} x={x - 4} y="22" width="8" height="58" rx="4" fill={INK} />)}<rect x="10" y="36" width="76" height="7" rx="3" fill={INK} /><rect x="10" y="62" width="76" height="7" rx="3" fill={INK} /></svg>;
const Breath = () => <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round"><path d="M12 34 H60 a12 12 0 1 0 -12 -12" /><path d="M12 52 H76 a12 12 0 1 1 -12 12" /><path d="M12 70 H40" /></svg>;

const Houses: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (!on(t, a, b)) return null;
  const u = interpolate(t, [a + 0.2, b - 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const H = (x: number, c: string) => <g transform={`translate(${x} 70)`}><rect x="-38" y="-10" width="76" height="62" rx="8" fill={c} /><path d="M-48 -6 L0 -52 L48 -6 Z" fill="#8A5A44" /><rect x="-10" y="22" width="20" height="30" rx="4" fill={INK} /></g>;
  return <div style={{ position: "absolute", left: 540, top: 500, transform: `translate(-50%,-50%) scale(${1.15 * pop(t, a)})`, background: "rgba(255,255,255,0.94)", borderRadius: 36, padding: "26px 34px 18px", boxShadow: "0 10px 26px rgba(0,0,0,0.25)", textAlign: "center" }}>
    <svg width="620" height="150" viewBox="0 0 620 150">{H(70, "#E9B7A0")}{H(240, "#F3D9A6")}{H(410, "#B8D3C9")}<g transform="translate(560 72)"><circle r="40" fill={YEL} /><text y="14" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="40" fill={INK}>YOU</text></g>
      <line x1="70" y1="135" x2="560" y2="135" stroke="#CFC3B4" strokeWidth="8" strokeLinecap="round" strokeDasharray="2 18" /><circle cx={70 + 490 * u} cy="135" r="14" fill={RED} /></svg>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: INK, marginTop: 4 }}>3 HOUSES AWAY</div></div>;
};

const Hertz: React.FC<{ t: number; a: number; mid: number; b: number }> = ({ t, a, mid, b }) => {
  if (!on(t, a, b)) return null;
  const g1 = interpolate(t, [a + 0.15, mid], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const g2 = interpolate(t, [mid, mid + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const Bar = ({ h, c, lab, val, k }: { h: number; c: string; lab: string; val: string; k: number }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: 190 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK, opacity: k > 0.05 ? 1 : 0 }}>{val}</div>
      <div style={{ width: 120, height: 300, display: "flex", alignItems: "flex-end", background: "#EFE8DE", borderRadius: 22 }}><div style={{ width: 120, height: 300 * h * k, background: c, borderRadius: 22 }} /></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: INK }}>{lab}</div></div>);
  return <div style={{ position: "absolute", left: 540, top: 600, transform: `translate(-50%,-50%) scale(${1.2 * pop(t, a)})`, background: "rgba(255,255,255,0.95)", borderRadius: 40, padding: "26px 46px 20px", boxShadow: "0 10px 26px rgba(0,0,0,0.25)" }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#8C7F70", textAlign: "center", marginBottom: 10 }}>HIGHEST SOUND YOU CAN HEAR</div>
    <div style={{ display: "flex", gap: 40, justifyContent: "center" }}>
      <Bar h={0.44} c={BLU} lab="YOU" val="20 kHz" k={g2} /><Bar h={1} c={YEL} lab="ME" val="45 kHz" k={g1} /></div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#9A8E80", textAlign: "center", marginTop: 10 }}>Heffner, 1983 · Behavioral Neuroscience</div></div>;
};

const HI = new Set(["KNOCK", "INTRUDER", "THREE", "HOUSES", "FOOTSTEPS", "GATE", "BREATHING", "TWICE", "QUIET", "STRANGER", "BOX", "FINE", "FORTY-FIVE", "THOUSAND", "TWENTY", "NOTHING", "NEXT"]);
const Overlay56: React.FC<{ T: Tempos }> = ({ T }) => {
  const f = useCurrentFrame(); const t = f / 30;
  const fr = (k: string) => T.frases.find((x) => x.k === k)!;
  const wt = (k: string, re: RegExp) => (T.palavras.find((w) => w.k === k && re.test(w.w)) ?? T.palavras.find((w) => w.k === k)!).t0;
  const w = T.palavras.find((x) => t >= x.t0 - 0.03 && t < x.t1 + 0.1) ?? null;
  const word = w ? w.w.replace(/[.,?!]/g, "").toUpperCase() : "";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Boom t={t} a={0} b={fr("up").t0} txt="KNOCK KNOCK!" y={420} size={118} col="#FFFFFF" />
      <Pill t={t} a={fr("up").t0} b={fr("houses").t0} txt="INTRUDER ALERT" />
      <Houses t={t} a={fr("houses").t0} b={fr("steps").t0} />
      <Pill t={t} a={fr("steps").t0} b={fr("warn").t0} txt="WHAT I HEAR" dot={BLU} />
      <Badge t={t} a={wt("steps", /Footsteps/)} b={fr("warn").t0} x={250} label="STEPS"><Steps /></Badge>
      <Badge t={t} a={wt("steps", /Gate/)} b={fr("warn").t0} x={540} label="GATE"><Gate /></Badge>
      <Badge t={t} a={wt("steps", /Breathing/)} b={fr("warn").t0} x={830} label="BREATH"><Breath /></Badge>
      <Boom t={t} a={wt("warn", /warned/)} b={fr("quiet").t0} txt="WOOF!" x={720} y={430} rot={8} />
      <Boom t={t} a={wt("warn", /Twice/)} b={fr("quiet").t0} txt="WOOF!" x={380} y={560} rot={-8} size={100} />
      <Pill t={t} a={wt("warn", /Twice/)} b={fr("quiet").t0} txt="WARNINGS: 2" dot={YEL} />
      <Boom t={t} a={fr("quiet").t0 + 0.1} b={fr("open").t0} txt="SHHH!" x={760} y={420} rot={6} size={104} col="#FFFFFF" />
      <Boom t={t} a={wt("open", /knocked/) - 0.05} b={wt("open", /opened/)} txt="KNOCK KNOCK!" y={420} size={104} col="#FFFFFF" />
      <Pill t={t} a={wt("open", /opened/)} b={fr("box").t0} txt="DOOR: OPEN" dot={GRN} />
      <Pill t={t} a={fr("box").t0} b={fr("fine").t0} txt="STRANGER + BOX" />
      <Boom t={t} a={wt("box", /box/)} b={fr("fine").t0} txt="?!" x={300} y={560} rot={-10} size={150} col={YEL} />
      <Pill t={t} a={fr("fine").t0} b={fr("hz").t0} txt="MOOD: BETRAYED" dot={BLU} />
      <Hertz t={t} a={fr("hz").t0} mid={wt("hz", /forty/)} b={fr("nothing").t0} />
      <Boom t={t} a={wt("nothing", /bark/)} b={fr("next").t0} txt="WOOF!" x={360} y={430} rot={-8} />
      <Pill t={t} a={wt("nothing", /not$/)} b={fr("next").t0} txt="NOT NOTHING" dot={RED} />
      <Boom t={t} a={T.total - 0.38} b={T.total + 1} txt="KNOCK KNOCK!" y={420} size={118} col="#FFFFFF" />
      {word && <div style={{ position: "absolute", top: 1085, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 98, color: HI.has(word) ? YEL : "#fff", textShadow: stroke(8), transform: `scale(${pop(t, w!.t0)})` }}>{word}</div>}
    </AbsoluteFill>
  );
};


const Eye = ({ x = false }: { x?: boolean }) => <svg width="100" height="100" viewBox="0 0 100 100"><path d="M8 50 Q50 12 92 50 Q50 88 8 50 Z" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" /><circle cx="50" cy="50" r="14" fill={INK} />{x && <line x1="14" y1="86" x2="86" y2="14" stroke={RED} strokeWidth="10" strokeLinecap="round" />}</svg>;
const Bulb = ({ on }: { on: boolean }) => <svg width="70" height="90" viewBox="0 0 70 90"><circle cx="35" cy="34" r="26" fill={on ? YEL : "#3A3F5C"} stroke={INK} strokeWidth="5" /><rect x="22" y="58" width="26" height="18" rx="4" fill="#9A9AA8" stroke={INK} strokeWidth="5" />{on && [0, 1, 2, 3, 4].map((i) => <line key={i} x1={35 + Math.cos(-Math.PI * (0.1 + i * 0.2)) * 32} y1={34 + Math.sin(-Math.PI * (0.1 + i * 0.2)) * 32} x2={35 + Math.cos(-Math.PI * (0.1 + i * 0.2)) * 40} y2={34 + Math.sin(-Math.PI * (0.1 + i * 0.2)) * 40} stroke={INK} strokeWidth="4" strokeLinecap="round" />)}</svg>;
const DarkStudy: React.FC<{ t: number; a: number; mid: number; b: number }> = ({ t, a, mid, b }) => {
  if (!on(t, a, b)) return null;
  const g1 = interpolate(t, [a + 0.2, a + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const g2 = interpolate(t, [mid, mid + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const Col = ({ onb, h, k, lab }: { onb: boolean; h: number; k: number; lab: string }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 200 }}>
      <div style={{ width: 120, height: 260, display: "flex", alignItems: "flex-end", background: "#EFE8DE", borderRadius: 22 }}><div style={{ width: 120, height: 260 * h * k, background: onb ? "#9DB0C8" : RED, borderRadius: 22 }} /></div>
      <Bulb on={onb} /><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: INK }}>{lab}</div></div>);
  return <div style={{ position: "absolute", left: 540, top: 610, transform: `translate(-50%,-50%) scale(${1.15 * pop(t, a)})`, background: "rgba(255,255,255,0.95)", borderRadius: 40, padding: "24px 44px 18px", boxShadow: "0 10px 26px rgba(0,0,0,0.35)" }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: "#8C7F70", textAlign: "center", marginBottom: 12 }}>FORBIDDEN FOOD TAKEN</div>
    <div style={{ display: "flex", gap: 36, justifyContent: "center" }}><Col onb={true} h={0.3} k={g1} lab="LIGHTS ON" /><Col onb={false} h={1} k={g2} lab="LIGHTS OFF" /></div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#9A8E80", textAlign: "center", marginTop: 10 }}>Kaminski, Pitsch & Tomasello, 2013 · Animal Cognition</div></div>;
};
const HI58 = new Set(["LIGHTS", "OFF", "RULES", "LEAVE", "LEFT", "WATCH", "DARK", "CAN'T", "THIS", "2013", "GERMANY", "FORBIDDEN", "MORE", "BAD", "EXACTLY", "SAUSAGE"]);
const Overlay58: React.FC<{ T: Tempos }> = ({ T }) => {
  const f = useCurrentFrame(); const t = f / 30;
  const fr = (k: string) => T.frases.find((x) => x.k === k)!;
  const wt = (k: string, re: RegExp) => (T.palavras.find((w) => w.k === k && re.test(w.w)) ?? T.palavras.find((w) => w.k === k)!).t0;
  const w = T.palavras.find((x) => t >= x.t0 - 0.03 && t < x.t1 + 0.1) ?? null;
  const word = w ? w.w.replace(/[.,?!]/g, "").toUpperCase() : "";
  const alt = Math.sin((t - fr("watched").t0) * 7) > 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Boom t={t} a={0.02} b={0.7} txt="CLICK!" y={430} size={120} col="#FFFFFF" />
      <Pill t={t} a={0.3} b={fr("leave").t0} txt="LIGHTS: OFF" dot={BLU} />
      <Pill t={t} a={fr("leave").t0} b={fr("left").t0} txt="RULE: LEAVE IT" dot={RED} />
      <Pill t={t} a={fr("left").t0} b={fr("watched").t0} txt="STATUS: GOOD BOY" dot={GRN} />
      <Pill t={t} a={fr("watched").t0} b={fr("dark").t0} txt="WATCHING YOU WATCH ME" dot={YEL} />
      <Badge t={t} a={fr("watched").t0 + 0.1} b={fr("dark").t0} x={alt ? 300 : 780} y={470} label={alt ? "YOU" : "SAUSAGE"}><Eye /></Badge>
      <Boom t={t} a={wt("dark", /out/)} b={fr("cantsee").t0} txt="CLICK!" x={540} y={430} size={120} col="#FFFFFF" />
      <Badge t={t} a={fr("cantsee").t0} b={fr("this").t0} x={540} y={470} label="YOU: CAN'T SEE"><Eye x /></Badge>
      <Pill t={t} a={fr("this").t0} b={fr("study").t0} txt="MISSION: SAUSAGE" dot={YEL} />
      <DarkStudy t={t} a={fr("study").t0} mid={wt("more", /dark/) - 0.6} b={fr("bad").t0} />
      <Boom t={t} a={wt("more", /food/)} b={wt("more", /food/) + 0.6} txt="NOM!" x={760} y={1000} rot={10} size={100} />
      <Pill t={t} a={fr("bad").t0} b={fr("know").t0} txt="NOT BAD. SMART." dot={GRN} />
      <Badge t={t} a={fr("know").t0 + 0.1} b={fr("yours").t0} x={540} y={470} label="YOUR VIEW"><Eye x /></Badge>
      <Pill t={t} a={fr("yours").t0} b={fr("end").t0} txt="PLATE: EMPTY" dot={RED} />
      <Boom t={t} a={wt("yours", /sausage/)} b={fr("end").t0} txt="?" x={800} y={520} rot={10} size={170} col={YEL} />
      <Pill t={t} a={fr("end").t0} b={T.total + 1} txt="LIGHTS: OFF" dot={BLU} />
      {word && <div style={{ position: "absolute", top: 1085, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 98, color: HI58.has(word) ? YEL : "#fff", textShadow: stroke(8), transform: `scale(${pop(t, w!.t0)})` }}>{word}</div>}
    </AbsoluteFill>
  );
};

const Check = () => <svg width="96" height="96" viewBox="0 0 96 96"><path d="M18 50 L40 72 L80 26" fill="none" stroke={GRN} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const XMark = () => <svg width="96" height="96" viewBox="0 0 96 96"><path d="M24 24 L72 72 M72 24 L24 72" fill="none" stroke={RED} strokeWidth="13" strokeLinecap="round" /></svg>;
const useT = (T: Tempos) => { const t = useCurrentFrame() / 30; const fr = (k: string) => T.frases.find((x) => x.k === k)!;
  const wt = (k: string, re: RegExp) => (T.palavras.find((w) => w.k === k && re.test(w.w)) ?? T.palavras.find((w) => w.k === k)!).t0;
  const w = T.palavras.find((x) => t >= x.t0 - 0.03 && t < x.t1 + 0.1) ?? null; return { t, fr, wt, w, word: w ? w.w.replace(/[.,?!]/g, "").toUpperCase() : "" }; };
const Cap: React.FC<{ t: number; w: any; word: string; hi: Set<string> }> = ({ t, w, word, hi }) => word ? <div style={{ position: "absolute", top: 1085, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 98, color: hi.has(word) ? YEL : "#fff", textShadow: stroke(8), transform: `scale(${pop(t, w.t0)})` }}>{word}</div> : null;
const Card: React.FC<{ t: number; a: number; b: number; title: string; src: string; children: React.ReactNode }> = ({ t, a, b, title, src, children }) => on(t, a, b) ? (
  <div style={{ position: "absolute", left: 540, top: 600, transform: `translate(-50%,-50%) scale(${1.15 * pop(t, a)})`, background: "rgba(255,255,255,0.95)", borderRadius: 40, padding: "24px 40px 18px", boxShadow: "0 10px 26px rgba(0,0,0,0.3)", minWidth: 560 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: "#8C7F70", textAlign: "center", marginBottom: 12 }}>{title}</div>{children}
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#9A8E80", textAlign: "center", marginTop: 10 }}>{src}</div></div>) : null;
const HBar: React.FC<{ lab: string; h: number; k: number; c: string }> = ({ lab, h, k, c }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "10px 0" }}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: INK, width: 250, textAlign: "right" }}>{lab}</div>
    <div style={{ width: 300, height: 54, background: "#EFE8DE", borderRadius: 18 }}><div style={{ width: 300 * h * k, height: 54, background: c, borderRadius: 18 }} /></div></div>);
const HI59 = new Set(["GOOD", "BOY", "MEAN", "PHONE", "FLAT", "WORD", "VOICE", "2016", "BRAINS", "REWARD", "HAPPY", "NOTHING", "AGAIN", "HIGHER", "HAPPIER"]);
const Overlay59: React.FC<{ T: Tempos }> = ({ T }) => {
  const { t, fr, wt, w, word } = useT(T);
  const g = (a: number) => interpolate(t, [a, a + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wag = interpolate(t, [fr("higher").t0, fr("end").t0 - 0.1], [0.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <Pill t={t} a={0.05} b={fr("phone").t0} txt="YOUR TONE: FLAT" dot={RED} />
    <Pill t={t} a={fr("phone").t0} b={fr("word").t0} txt="OWNER: ON PHONE" dot={BLU} />
    <Boom t={t} a={fr("flat").t0 + 0.1} b={fr("word").t0} txt="meh." x={760} y={460} rot={8} size={110} col="#FFFFFF" />
    <Badge t={t} a={fr("word").t0} b={fr("study").t0} x={330} label="THE WORD"><Check /></Badge>
    <Badge t={t} a={fr("voice").t0} b={fr("study").t0} x={750} label="THE VOICE"><XMark /></Badge>
    <Card t={t} a={fr("study").t0} b={fr("alone").t0} title="DOG REWARD CENTER" src="Andics et al., 2016 · Science">
      <HBar lab="PRAISE + HAPPY VOICE" h={1} k={g(wt("praise", /happy/))} c={YEL} /><HBar lab="PRAISE + FLAT VOICE" h={0.12} k={g(fr("study").t0 + 0.3)} c="#9DB0C8" /></Card>
    <Boom t={t} a={wt("alone", /Nothing/)} b={fr("again").t0} txt="NOTHING." y={460} size={110} col="#FFFFFF" />
    <Pill t={t} a={fr("again").t0} b={fr("look").t0} txt="TRY #2" dot={YEL} />
    <Pill t={t} a={fr("look").t0} b={fr("higher").t0} txt="PHONE: DOWN" dot={GRN} />
    {on(t, fr("higher").t0, fr("end").t0) && <div style={{ position: "absolute", left: 900, top: 380, width: 70, height: 420, background: "rgba(255,255,255,0.9)", borderRadius: 35, display: "flex", alignItems: "flex-end", boxShadow: "0 8px 20px rgba(0,0,0,0.25)" }}><div style={{ width: 70, height: 420 * wag, background: GRN, borderRadius: 35 }} /><div style={{ position: "absolute", top: -50, left: -40, width: 150, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff", textShadow: stroke(4) }}>WAGS</div></div>}
    <Boom t={t} a={wt("higher", /Happier/)} b={fr("end").t0} txt="WAG WAG!" x={430} y={440} rot={-8} size={100} />
    <Pill t={t} a={fr("end").t0} b={T.total + 1} txt="YOUR TONE: ?" dot={YEL} />
    <Cap t={t} w={w} word={word} hi={HI59} /></AbsoluteFill>);
};
const HI60 = new Set(["DON'T", "LATE", "YAWNED", "HAVE", "TIRED", "SNACKS", "2008", "LONDON", "TWENTY-NINE", "TWENTY-ONE", "FAKE", "REAL", "YOU", "AGAIN"]);
const Overlay60: React.FC<{ T: Tempos }> = ({ T }) => {
  const { t, fr, wt, w, word } = useT(T);
  const n = Math.round(interpolate(t, [wt("back", /yawned/) - 0.4, fr("fake").t0 - 0.1], [0, 21], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <Boom t={t} a={0.02} b={fr("late").t0} txt="YAAAWN!" y={420} size={120} col="#FFFFFF" />
    <Pill t={t} a={0.4} b={fr("late").t0} txt="CONTAGION ALERT" dot={RED} />
    <Boom t={t} a={wt("late", /yawned/)} b={fr("tired").t0} txt="YAWN!" x={760} y={430} rot={8} size={110} />
    <Pill t={t} a={fr("tired").t0} b={fr("guard").t0} txt="ENERGY: FULL" dot={GRN} />
    <Pill t={t} a={fr("guard").t0} b={fr("study").t0} txt="JOB: GUARD SNACKS" dot={YEL} />
    <Card t={t} a={fr("study").t0} b={fr("fake").t0} title="DOGS THAT YAWNED BACK" src="Joly-Mascheroni, Senju & Shepherd, 2008 · Biology Letters">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 46px)", gap: 10, justifyContent: "center" }}>{Array.from({ length: 29 }, (_, i) => <div key={i} style={{ width: 46, height: 46, borderRadius: 23, background: i < n ? YEL : "#E4DCCF" }} />)}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK, textAlign: "center", marginTop: 12 }}>{n} OF 29</div></Card>
    <Badge t={t} a={fr("fake").t0} b={fr("real").t0} x={330} label="FAKE YAWN"><XMark /></Badge>
    <Badge t={t} a={wt("fake", /work/)} b={fr("stop").t0} x={750} label="REAL YAWN"><Check /></Badge>
    <Pill t={t} a={fr("stop").t0} b={fr("end").t0} txt="SIDE-EYE: ON" dot={BLU} />
    <Boom t={t} a={T.total - 0.45} b={T.total + 1} txt="YAAAWN!" y={420} size={120} col="#FFFFFF" />
    <Cap t={t} w={w} word={word} hi={HI60} /></AbsoluteFill>);
};

const BallI = () => <svg width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="34" fill={RED} stroke={INK} strokeWidth="7" /><path d="M20 38 Q48 54 76 38" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /></svg>;
const HI57 = new Set(["SOUND", "LAUGHING", "COUCH", "FACE", "BAD", "QUIET", "WRONG", "BALL", "NOTHING", "HEAD", "HAND", "START", "2012", "CRYING", "MOST", "STRANGERS", "STRANGER", "STAYING", "STOPS"]);
const Overlay57: React.FC<{ T: Tempos }> = ({ T }) => {
  const { t, fr, wt, w, word } = useT(T);
  const n = Math.round(interpolate(t, [wt("study", /crying/), fr("most").t0 + 0.5], [0, 15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <Boom t={t} a={0.02} b={fr("laugh").t0} txt="sniff..." y={430} size={112} col="#FFFFFF" rot={-4} />
    <Pill t={t} a={0.4} b={fr("laugh").t0} txt="SOUND: UNKNOWN" dot={YEL} />
    <Pill t={t} a={fr("laugh").t0} b={fr("couch").t0} txt="NOT LAUGHING" dot={RED} />
    <Boom t={t} a={fr("laugh").t0 + 0.15} b={fr("couch").t0} txt="?" x={790} y={470} rot={10} size={170} col={YEL} />
    <Pill t={t} a={fr("couch").t0} b={fr("badday").t0} txt="YOU: ON THE COUCH" dot={BLU} />
    <Boom t={t} a={wt("couch", /face/)} b={fr("badday").t0} txt="sniff..." x={330} y={470} rot={-8} size={92} col="#FFFFFF" />
    <Pill t={t} a={fr("badday").t0} b={fr("quiet").t0} txt="BAD DAY = ???" dot={YEL} />
    <Pill t={t} a={fr("quiet").t0} b={fr("ball").t0} txt="QUIET = WRONG" dot={RED} />
    <Pill t={t} a={fr("ball").t0} b={fr("nothing").t0} txt="PLAN A: BALL" dot={GRN} />
    <Badge t={t} a={wt("ball", /ball/) - 0.15} b={fr("nothing").t0} x={810} y={470} label="FIXES ALL"><BallI /></Badge>
    <Boom t={t} a={fr("nothing").t0} b={fr("head").t0} txt="NOTHING." y={440} size={112} col="#FFFFFF" />
    <Pill t={t} a={fr("head").t0} b={fr("hand").t0} txt="PLAN B: MY HEAD" dot={YEL} />
    <Boom t={t} a={wt("hand", /moves/) - 0.1} b={fr("start").t0} txt="PAT!" x={770} y={450} rot={8} size={118} />
    <Pill t={t} a={fr("start").t0} b={fr("study").t0} txt="IT'S WORKING" dot={GRN} />
    <Boom t={t} a={fr("start").t0 + 0.15} b={fr("study").t0} txt="WAG WAG!" x={380} y={470} rot={-8} size={96} />
    <Card t={t} a={fr("study").t0} b={fr("me").t0} title="DOGS THAT WENT TO THE CRYING PERSON" src="Custance & Mayer, 2012 · Animal Cognition">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 50px)", gap: 12, justifyContent: "center" }}>{Array.from({ length: 18 }, (_, i) => <div key={i} style={{ width: 50, height: 50, borderRadius: 25, background: i < n ? YEL : "#E4DCCF" }} />)}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: INK, textAlign: "center", marginTop: 12 }}>{n} OF 18</div></Card>
    <Pill t={t} a={wt("most", /even/)} b={fr("me").t0} txt="EVEN TO STRANGERS" dot={BLU} />
    <Pill t={t} a={fr("me").t0} b={fr("stay").t0} txt="ME: NOT A STRANGER" dot={YEL} />
    <Boom t={t} a={fr("stay").t0} b={fr("end").t0} txt="STAYING." y={440} size={118} col="#FFFFFF" />
    <Pill t={t} a={fr("end").t0} b={T.total + 1} txt="ON DUTY" dot={GRN} />
    <Boom t={t} a={T.total - 0.45} b={T.total + 1} txt="sniff..." y={430} size={112} col="#FFFFFF" rot={-4} />
    <Cap t={t} w={w} word={word} hi={HI57} /></AbsoluteFill>);
};

const HI61 = new Set(["WHO", "THAT", "ANOTHER", "DOG", "TOUCHED", "MY", "ELEVEN", "NINE", "PUSH", "HERE", "2014", "FAKE", "SEVENTY-EIGHT", "PERCENT", "FOUR", "SNAPPED", "TOY", "AGAIN"]);
const Overlay61: React.FC<{ T: Tempos }> = ({ T }) => {
  const { t, fr, wt, w, word } = useT(T);
  const g = (a: number) => interpolate(t, [a, a + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pats = Math.round(interpolate(t, [fr("count").t0, wt("count", /Eleven/) + 0.2], [3, 11], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <Pill t={t} a={0.05} b={fr("smell").t0} txt="RIVAL DETECTED" dot={RED} />
    <Boom t={t} a={0.25} b={fr("smell").t0} txt="?!" x={800} y={470} rot={10} size={160} col={YEL} />
    <Pill t={t} a={fr("smell").t0} b={fr("pet").t0} txt="SCENT: NOT ME" dot={YEL} />
    <Boom t={t} a={fr("smell").t0 + 0.1} b={fr("pet").t0} txt="SNIFF SNIFF" x={380} y={470} rot={-8} size={92} col="#FFFFFF" />
    <Pill t={t} a={fr("pet").t0} b={fr("count").t0} txt="CRIME IN PROGRESS" dot={RED} />
    <Pill t={t} a={fr("count").t0} b={fr("mine").t0} txt={`PATS: ${pats}`} dot={YEL} />
    <Boom t={t} a={fr("count").t0 + 0.1} b={fr("mine").t0} txt="PAT PAT PAT" x={420} y={470} rot={-6} size={96} />
    <Pill t={t} a={fr("mine").t0} b={fr("push").t0} txt="MY PATS: 9" dot={BLU} />
    <Pill t={t} a={fr("push").t0} b={fr("study").t0} txt="PLAN: PUSH IN" dot={GRN} />
    <Boom t={t} a={wt("push", /Right/)} b={fr("study").t0} txt="BONK!" x={760} y={470} rot={8} size={124} />
    <Card t={t} a={fr("study").t0} b={fr("snap").t0} title="DOGS THAT PUSHED IN WHEN OWNER PETTED..." src="Harris & Prouvost, 2014 · PLOS ONE">
      <HBar lab="FAKE DOG 78%" h={0.78} k={g(fr("most").t0 - 0.2)} c={YEL} /><HBar lab="PUMPKIN 42%" h={0.42} k={g(fr("study").t0 + 0.9)} c="#9DB0C8" /><HBar lab="BOOK 22%" h={0.22} k={g(fr("study").t0 + 0.4)} c="#9DB0C8" /></Card>
    <Badge t={t} a={fr("snap").t0} b={fr("fake").t0} x={800} y={470} label="1 IN 4 SNAPPED"><XMark /></Badge>
    <Boom t={t} a={wt("snap", /snapped/)} b={fr("fake").t0} txt="SNAP!" x={360} y={470} rot={-8} size={112} col={RED} />
    <Pill t={t} a={fr("fake").t0} b={fr("end").t0} txt="RIVAL: A TOY" dot={BLU} />
    <Boom t={t} a={wt("fake", /Didn't/)} b={fr("end").t0} txt="squeak." x={720} y={480} rot={6} size={92} col="#FFFFFF" />
    <Pill t={t} a={fr("end").t0} b={T.total + 1} txt="RIVAL DETECTED" dot={RED} />
    <Cap t={t} w={w} word={word} hi={HI61} /></AbsoluteFill>);
};

const VBar: React.FC<{ lab: string; h: number; k: number; c: string }> = ({ lab, h, k, c }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 170 }}><div style={{ width: 110, height: 250, display: "flex", alignItems: "flex-end", background: "#EFE8DE", borderRadius: 22 }}><div style={{ width: 110, height: 250 * h * k, background: c, borderRadius: 22 }} /></div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: INK }}>{lab}</div></div>);
const HI62 = new Set(["EXACTLY", "LONG", "GONE", "THIRTY", "SMALL", "TWO", "HOURS", "FULL", "WIGGLE", "SWEDISH", "TIMED", "2011", "HOW"]);
const Overlay62: React.FC<{ T: Tempos }> = ({ T }) => {
  const { t, fr, wt, w, word } = useT(T);
  const g = (a: number) => interpolate(t, [a, a + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mm = Math.floor(interpolate(t, [0, fr("t30").t0], [107, 120], { extrapolateRight: "clamp" }));
  const clock = `${Math.floor(mm / 60)}H ${String(mm % 60).padStart(2, "0")}M`;
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <Pill t={t} a={0.02} b={fr("t30").t0} txt={`ALONE: ${clock}`} dot={RED} />
    <Boom t={t} a={0.02} b={wt("hook", /long/)} txt="TICK TOCK" y={440} size={104} col="#FFFFFF" rot={-5} />
    <Pill t={t} a={fr("t30").t0} b={fr("t2").t0} txt="GONE: 30 MIN" dot={BLU} />
    <Boom t={t} a={wt("t30", /Small/)} b={fr("t2").t0} txt="wag." x={770} y={470} rot={8} size={96} col="#FFFFFF" />
    <Pill t={t} a={fr("t2").t0} b={fr("study").t0} txt="GONE: 2 HOURS" dot={YEL} />
    <Boom t={t} a={wt("t2", /Full/)} b={fr("study").t0} txt="WAG WAG WAG!" y={450} rot={-6} size={104} />
    <Card t={t} a={fr("study").t0} b={fr("end").t0} title="HOW HARD DOGS GREETED THE OWNER" src="Rehn & Keeling, 2011 · Applied Animal Behaviour Science">
      <div style={{ display: "flex", gap: 18, justifyContent: "center" }}><VBar lab="30 MIN" h={0.42} k={g(fr("study").t0 + 0.15)} c="#9DB0C8" /><VBar lab="2 HOURS" h={0.95} k={g(fr("study").t0 + 0.5)} c={YEL} /><VBar lab="4 HOURS" h={1} k={g(fr("study").t0 + 0.85)} c={YEL} /></div></Card>
    <Pill t={t} a={fr("end").t0} b={T.total + 1} txt="TIMER: RUNNING" dot={RED} />
    <Boom t={t} a={wt("end", /How/)} b={T.total + 1} txt="?" x={800} y={480} rot={10} size={170} col={YEL} />
    <Cap t={t} w={w} word={word} hi={HI62} /></AbsoluteFill>);
};

export const Paw4: React.FC<{ pasta: string; tempos: Tempos }> = ({ tempos }) => (
  <AbsoluteFill style={{ background: "#E9DCC8" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 34, near: 0.05, far: 60 }}>
      <Inner T={tempos} />
    </ThreeCanvas>
    {(() => { const e = (tempos as any).ep; return e === 62 ? <Overlay62 T={tempos} /> : e === 61 ? <Overlay61 T={tempos} /> : e === 57 ? <Overlay57 T={tempos} /> : e === 58 ? <Overlay58 T={tempos} /> : e === 59 ? <Overlay59 T={tempos} /> : e === 60 ? <Overlay60 T={tempos} /> : <Overlay56 T={tempos} />; })()}
  </AbsoluteFill>
);
