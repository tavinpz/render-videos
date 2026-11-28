// Roteiro 3 · "Nessa cidade, a criança pode processar a mãe." (public/mm/r3/roteiro.json)
// Falas: 0 narr gancho · 1 juíza abre o processo · 2 Davi "na volta a gente compra" · 3 Davi prova B (dois e meio) · 4 Davi "Prova C"
// 5 gravação da mãe · 6 homem da plateia · 7 juíza "a ré quer se defender?" · 8 mãe "Davi. Lucas. Dos Santos." · 9 Davi retira
// 10 juíza "Arquivado!" · 11 narr "ninguém tinha reparado na juíza" · 12 vó "me deve uma louça de 1998" · 13 mãe "Mas mãe…"
// 14 vó "Mas mãe é o PIIII! Vai lavar!" · 15 CTA
import type { Ep, ActSpec, PropSpec } from "../motor/spec";
import tempos from "./e12_tempos.json";
import { face, wide } from "./h";

const MAE = [5, 8, 13], DAVI = [2, 3, 4, 9], JUIZA = [1, 7, 10, 12, 14];
const DV = { x: -1.7, z: 1.5, y: 0.5 }, MA = { x: 1.7, z: 1.5 }, JZ = { x: 0, z: 4.2, y: 0.5 };
const davi = (ex: ActSpec["ex"], extra: Partial<ActSpec> = {}): ActSpec => ({ who: "daviTerno", ...DV, ex, fala: DAVI, ...extra });
const mae = (ex: ActSpec["ex"], extra: Partial<ActSpec> = {}): ActSpec => ({ who: "maeMeme", ...MA, ex, fala: MAE, ...extra });
const juiza = (ex: ActSpec["ex"], extra: Partial<ActSpec> = {}): ActSpec => ({ who: "juiza", ...JZ, ex, fala: JUIZA, ...extra });
const plateia = (sx: 1 | -1, ex: ActSpec["ex"], extra: Partial<ActSpec> = {}): ActSpec[] =>
  [-1.0, -0.1, 0.8, 1.7, 2.6].flatMap((z, i) => [
    { who: "cliente" as const, v: i + (sx > 0 ? 0 : 3), x: sx * 3.9, z, y: 0.11, mode: "sit" as const, ex, ...extra },
    ...(i % 2 ? [] : [{ who: "cliente" as const, v: i + 6, x: sx * 4.75, z: z + 0.4, y: 0.11, mode: "sit" as const, ex, ...extra }]),
  ]);
const cel: PropSpec = { k: "celular", x: -1.5, y: 0.825, z: 0.75, s: 1.3, yaw: 0.3 };

export const E12: Ep = {
  id: "e12", tempos,
  shots: [
    // 0 · gancho: o Davi de terno, em pé na cadeira, cara de advogado; câmera chega perto
    { at: 0, set: "tribunal", light: "warm", dof: 10,
      cam: { ...face(DV.x, DV.z, DV.y + 0.88, { az: 8, hf: 0.42, d: 2.4 }), p2: [DV.x + 0.28, 1.43, DV.z - 2.1], dur: 1.8, mao: 0.005 },
      acts: [davi([[0, "stern"], [[0, 0.5, 1], "sly"]])] },
    // 1 · "E o Davi processou." plano geral do tribunal
    { at: [0, 0.62, 1], set: "tribunal", light: "warm", flash: true,
      cam: { p: [0, 1.9, -7.4], l: [0, 1.5, 2.4], fov: 50, p2: [0, 1.75, -6.4], dur: 1.8 },
      acts: [juiza("stern", { prop: "martelo" }), davi("sly"), mae("stern", { arms: "hips" }), ...plateia(1, "neutral"), ...plateia(-1, "neutral")] },
    // 2 · "Processo número 4025: Davi contra Mãe." (contra-plongée na juíza; martelo bate no fim)
    { at: 1, set: "tribunal", light: "warm",
      cam: { p: [0.4, 1.3, 1.0], l: [0, 2.0, 4.2], fov: 38, p2: [0.3, 1.32, 1.4], dur: 2.5 },
      acts: [juiza("stern", { prop: "martelo" })] },
    // 2b · "…Davi contra Mãe." (os dois lados, plano de duelo)
    { at: [1, 0.6, 1], set: "tribunal", light: "warm",
      cam: { p: [0, 1.5, -6.2], l: [0, 1.15, 1.4], fov: 50, p2: [0, 1.45, -5.8], dur: 1.0 },
      acts: [davi("stern", { look: 1 }), mae("stern", { arms: "hips", look: -1 })] },
    // 2c · o martelo bate
    { at: [1, 0.86, 1], set: "tribunal", light: "warm", kick: [[1, 0.9, 1]],
      cam: { p: [0.3, 1.35, 1.3], l: [0, 1.95, 4.2], fov: 36 },
      acts: [juiza("stern", { prop: [[[1, 0.86, 1], "martelo"], [[1, 0.9, 1], "martelo2"]] })] },
    // 3 · "Excelência! A ré disse: na volta a gente compra."
    { at: 2, set: "tribunal", light: "warm",
      cam: { ...face(DV.x, DV.z, DV.y + 0.88, { az: -12, hf: 0.4, d: 2.4 }), p2: [DV.x - 0.6, 1.45, DV.z - 2.1], dur: 2.2 },
      acts: [davi([[2, "yell"], [[2, 0.3, 1], "stern"]], { arms: "point" })] },
    // 4 · "Nunca voltou. Nunca comprou." (a mãe de braço cruzado, olhar mortal)
    { at: [2, 0.62, 1], set: "tribunal", light: "warm", dof: 10,
      cam: { ...face(MA.x, MA.z, 1.42, { az: 10, hf: 0.4 }), p2: [MA.x + 0.4, 1.47, MA.z - 2.6], dur: 2.2, mao: 0.004 },
      acts: [mae([[[2, 0.62, 1], "stern"], [[2, 0.85, 1], "angry"]], { arms: "hips", look: -1 })] },
    // 5 · "Prova B!" (em pé na cadeira, braços pra cima)
    { at: 3, set: "tribunal", light: "warm", kick: [3],
      cam: wide(DV.x, 1.15, DV.z, { d: 3.6, fov: 44, h: 1.25, az: 12, p2d: 3.1, dur: 2.0 }),
      acts: [davi("yell", { arms: "up", hop: 0.05 })] },
    // 6 · "…e parou no dois e meio!" (plateia da esquerda chocada)
    { at: [3, 0.5, 1], set: "tribunal", light: "warm",
      cam: { p: [-1.4, 1.35, -1.8], l: [-4.3, 0.9, 1.2], fov: 46, p2: [-1.6, 1.3, -1.4], dur: 1.6 },
      acts: plateia(-1, [[[3, 0.5, 1], "neutral"], [[3, 0.62, 1], "shock"]], { shake: 0.3 }) },
    // 7 · "Isso é golpe, excelência!"
    { at: [3, 0.8, 1], set: "tribunal", light: "warm", kick: [[3, 0.85, 1]],
      cam: { ...face(DV.x, DV.z, DV.y + 0.88, { az: 6, hf: 0.44, d: 2.2 }), roll: -0.06 },
      acts: [davi("yell", { arms: "point", shake: 0.5 })] },
    // 8 · "Uuuuuh!" (plateia da direita, mãos na boca)
    { at: [3, 1, 1], set: "tribunal", light: "warm",
      cam: { p: [1.4, 1.35, -1.8], l: [4.3, 0.9, 1.2], fov: 46, p2: [1.6, 1.3, -1.4], dur: 1.2 },
      acts: plateia(1, "shock", { arms: "cover" }) },
    // 9 · "Prova C." (o Davi bota o celular na mesa)
    { at: [4, -0.25], set: "tribunal", light: "warm",
      cam: { p: [-1.6, 1.55, -0.6], l: [-1.65, 0.95, 1.0], fov: 40, p2: [-1.6, 1.45, -0.3], dur: 1.2 },
      props: [{ ...cel, rise: [[4, -0.15], 0.45, 0] }],
      acts: [davi("sly")] },
    // 10 · a gravação: "Se eu for aí e eu achar, cê vai ver!" (close no celular, notas saindo)
    { at: 5, set: "tribunal", light: "warm", tint: "#2a1d3a", dof: 8,
      cam: { p: [-1.45, 1.25, -0.25], l: [-1.5, 0.83, 0.75], fov: 34, p2: [-1.47, 1.15, -0.05], dur: 1.6, mao: 0.004 },
      props: [cel], fx: [{ k: "note", x: -1.45, y: 1.0, z: 0.75, w: 0.25, at: [5, 0.1], dur: 1.2 }] },
    // 11 · …a mãe ouve a própria voz e concorda, orgulhosa
    { at: [5, 0.55, 1], set: "tribunal", light: "warm",
      cam: { ...face(MA.x, MA.z, 1.42, { az: -6, hf: 0.42 }), p2: [MA.x - 0.3, 1.47, MA.z - 2.5], dur: 1.2 },
      acts: [mae("sly", { arms: "hips", tilt: 8 })] },
    // 12 · "Ô desgraça…" (homem da plateia)
    { at: 6, set: "tribunal", light: "warm",
      cam: { ...face(3.9, 0.8, 1.06, { az: -12, hf: 0.38, d: 2.2, dy: 0.2 }), p2: [3.9 - 0.3, 1.3, 0.8 - 1.9], dur: 1.2 },
      acts: [{ who: "cliente", v: 2, x: 3.9, z: 0.8, y: 0.11, mode: "sit", ex: "shock", fala: [6] }] },
    // 13 · "A ré quer se defender?"
    { at: 7, set: "tribunal", light: "warm",
      cam: wide(0, 1.75, JZ.z, { d: 4.0, fov: 40, h: 1.7, p2d: 3.5, dur: 1.4 }),
      acts: [juiza("stern", { prop: "martelo", look: 1 })] },
    // 14 · silêncio: ela levanta devagar e tira o chinelo (contra-plongée, câmera subindo)
    { at: [7, 1, 1], set: "tribunal", light: "warm", tint: "#1d1530", dof: 12,
      cam: { p: [1.55, 0.75, -0.4], l: [1.7, 1.75, 1.5], fov: 40, p2: [1.6, 0.95, -0.1], dur: 1.6, mao: 0.004 },
      acts: [mae([[[7, 1, 1], "stern"], [[8, -0.2], "angry"]], { prop: [[[7, 1, 1], "none"], [[8, -0.35], "chinelo"]] })],
      fx: [{ k: "stars", x: 2.0, y: 2.1, z: 1.45, w: 0.4, at: [8, -0.35], dur: 0.4 }] },
    // 15 · "Davi. Lucas. Dos Santos." (close, um nome por vez)
    { at: [8, 0.2], set: "tribunal", light: "warm", tint: "#1d1530",
      cam: { ...face(MA.x, MA.z, 1.42, { az: 4, hf: 0.42 }), p2: [MA.x + 0.12, 1.47, MA.z - 2.3], dur: 2.0 },
      kick: [[8, 0.33, 1], [8, 0.66, 1]],
      acts: [mae("angry", { prop: "chinelo", shake: 0.2 })] },
    // 16 · "Retiro o processo, excelência!" (instantâneo, chorando)
    { at: 9, set: "tribunal", light: "warm",
      cam: { ...face(DV.x, DV.z, DV.y + 0.88, { az: -8, hf: 0.44, d: 2.2 }) },
      acts: [davi("cry", { shake: 0.8, arms: "cover" })] },
    // 17 · "Arquivado!" (martelo)
    { at: 10, set: "tribunal", light: "warm", flash: true, kick: [[10, 0.2, 1]],
      cam: { p: [0.25, 1.4, 1.2], l: [0, 1.95, 4.2], fov: 36 },
      acts: [juiza("stern", { prop: [[10, "martelo"], [[10, 0.18, 1], "martelo2"]] })] },
    // 18 · "Mas ninguém tinha reparado na juíza." (dolly lento até ela; ela tira o óculos escuro)
    { at: 11, set: "tribunal", light: "warm", tint: "#241a36", dof: 12,
      cam: { p: [0, 1.8, -1.5], l: [0, 1.85, 4.2], fov: 32, p2: [0, 1.9, 0.9], dur: 2.6, mao: 0.004 },
      acts: [{ who: "juiza", ...JZ, ex: "neutral", to: [11, 0.72, 1] }, { who: "juizaVo", ...JZ, ex: "sly", from: [11, 0.72, 1] }],
      fx: [{ k: "stars", x: 0, y: 2.6, z: 4.1, w: 0.8, at: [11, 0.72, 1], dur: 0.8 }] },
    // 19 · "E você, mocinha…" (é a vó)
    { at: 12, set: "tribunal", light: "warm",
      cam: { ...face(JZ.x, JZ.z, JZ.y + 1.42, { az: -6, hf: 0.4, d: 3.0 }), p2: [-0.35, 1.97, JZ.z - 2.7], dur: 2.0 },
      acts: [{ who: "juizaVo", ...JZ, ex: "sly", arms: "point", fala: JUIZA }] },
    // 20 · "…ainda me deve uma louça de 1998." (a mãe gela)
    { at: [12, 0.55, 1], set: "tribunal", light: "warm",
      cam: { ...face(MA.x, MA.z, 1.42, { az: 8, hf: 0.42 }), p2: [MA.x + 0.25, 1.47, MA.z - 2.4], dur: 2.2 },
      acts: [mae([[[12, 0.55, 1], "shock"], [[12, 0.85, 1], "nervous"]], { prop: "chinelo" })] },
    // 21 · "Mas mãe…" (encolhe, voz fininha)
    { at: 13, set: "tribunal", light: "warm", leg: 320,
      cam: { p: [MA.x, 1.4, MA.z - 2.6], l: [MA.x, 1.05, MA.z], fov: 34 },
      acts: [mae("sad", { arms: "cover", s: [[13, 1], [[13, 0.3, 1], 0.72]] })] },
    // 22 · "Mas mãe é o PIIII!" (martelo, tremida)
    { at: 14, set: "tribunal", light: "warm", flash: true, kick: [[14, 0.08], [14, 0.3, 1]],
      cam: { ...face(JZ.x, JZ.z, JZ.y + 1.42, { az: 4, hf: 0.46, d: 2.6 }), roll: 0.05, mao: 0.012 },
      acts: [{ who: "juizaVo", ...JZ, ex: "yell", prop: [[14, "martelo"], [[14, 0.28, 1], "martelo2"]], fala: JUIZA, shake: 0.6 }] },
    // 23 · "Vai lavar!" (a mãe sai encolhida por trás das mesas)
    { at: [14, 0.68, 1], set: "tribunal", light: "warm",
      cam: { p: [0.2, 1.55, -3.0], l: [0.2, 1.0, 2.4], fov: 46, p2: [0.0, 1.55, -2.8], dur: 1.2 },
      acts: [{ who: "maeMeme", x: 1.7, z: 2.45, ex: "sad", s: 0.72, walk: [-1, 0, 1.5] }, davi("shock"), { who: "juizaVo", ...JZ, ex: "stern", arms: "point" }] },
    // 24 · CTA e loop: volta ao close do 1º quadro
    { at: 15, set: "tribunal", light: "warm", leg: 420,
      cam: { ...face(DV.x, DV.z, DV.y + 0.88, { az: 8, hf: 0.42, d: 2.4 }), p2: [DV.x + 0.33, 1.43, DV.z - 2.38], dur: 2.4 },
      acts: [davi("stern")] },
  ],
};
