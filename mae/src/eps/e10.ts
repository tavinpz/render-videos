// Roteiro 1 v3 · "Nessa cidade, toda mãe nasce com 47 anos e um chinelo na mão." (parto da vó, berçário, virada da vó)
// Falas (public/mm/r1v3/roteiro.json): 0 narr gancho · 1 vó "Tira logo isso de mim" · 2 médico "Força, dona" · 3 médico "É uma menina"
// 4 mãe porta · 5 narr 1ª palavra · 6 mãe casaco · 7 narr ar e controle · 8 mãe iogurte · 9 mãe engole o choro · 10 médico "Puta que pa"
// 11 mãe "Puta que o quê" · 12 médico "que paz" · 13 narr bombeiros · 14 bombeiro · 15 narr "ninguém percebeu" · 16 vó · 17 mãe "Sim, senhora"
// 18 narr "toda vó já nasce com 90" · 19 narr CTA
import type { Ep, ActSpec } from "../motor/spec";
import tempos from "./e10_tempos.json";
import { face, wide } from "./h";

const MAE = [4, 6, 8, 9, 11, 17], VO = [1, 16], MED = [2, 3, 10, 12];
const BED = { x: 1.8, z: 2.6 };
const vo = (ex: ActSpec["ex"], extra: Partial<ActSpec> = {}): ActSpec => ({ who: "vo", x: BED.x, z: 3.15, y: 0.42, mode: "sit", ex, fala: VO, ...extra });
const bebes = (ex: ActSpec["ex"]): ActSpec[] => [0, 1, 2, 3, 4, 5].map((i) => ({ who: "kid", v: i + 2, x: -0.95 + (i % 3) * 0.95 + (Math.floor(i / 3) ? 0.45 : 0), z: 1.6 + Math.floor(i / 3) * 1.3, y: 0.4, s: 0.55, ex, shake: 0.3 }));
const bercos = [0, 1, 2, 3, 4, 5].map((i) => ({ k: "berco", x: -0.95 + (i % 3) * 0.95 + (Math.floor(i / 3) ? 0.45 : 0), z: 1.45 + Math.floor(i / 3) * 1.3 }));

export const E10: Ep = {
  id: "e10", tempos,
  shots: [
    // 0 · gancho: a mãe (o que vai nascer), de bobe e chinelo erguido; câmera se aproxima de verdade
    { at: 0, set: "maternidade", light: "warm", dof: 10, cam: { ...face(-0.4, 1.0, 1.42, { az: -8, hf: 0.38 }), p2: undefined },
      acts: [{ who: "maeMeme", x: -0.4, z: 1.0, ex: [[0, "stern"], [[0, 0.7, 1], "sly"]], prop: "chinelo" }] },
    // 1 · "…e um chinelo na mão": o chinelo em destaque, câmera passa por ele
    { at: [0, 0.62, 1], set: "maternidade", light: "warm", flash: true, dof: 12,
      cam: { p: [-0.35, 1.95, -1.5], l: [-0.6, 1.9, 1.0], fov: 30, p2: [-0.75, 1.95, -1.3], dur: 1.6 },
      acts: [{ who: "maeMeme", x: -0.4, z: 1.0, ex: "sly", prop: "chinelo" }], fx: [{ k: "stars", x: -0.75, y: 2.3, z: 0.95, w: 0.7, at: [0, 0.65, 1], dur: 0.9 }] },
    // 2 · a vó em trabalho de parto: grua descendo até a cama
    { at: 1, set: "maternidade", light: "warm", kick: [[1, 0.1, 1]],
      cam: { p: [0.2, 3.4, -2.6], l: [1.6, 1.0, 2.6], fov: 34, p2: [0.4, 1.7, -1.6], l2: [1.7, 1.15, 2.7], dur: 2.2 },
      props: [{ k: "cobertor", x: BED.x, y: 0.88, z: 2.35 }],
      acts: [vo("yell", { shake: 0.8 }), { who: "medico", x: 1.0, z: 1.3, ex: "nervous", fala: MED }, { who: "enfermeira", x: 3.2, z: 1.9, ex: "nervous" }] },
    // 3 · "Força, dona! Força!" (médico puxando, corpo vai e volta)
    { at: 2, set: "maternidade", light: "warm",
      cam: { p: [-0.6, 1.5, -0.6], l: [1.3, 1.2, 1.9], fov: 32, p2: [-0.4, 1.4, -0.3], dur: 1.6 },
      props: [{ k: "cobertor", x: BED.x, y: 0.88, z: 2.35 }],
      acts: [{ who: "medico", x: 1.25, z: 1.5, ex: "pained", arms: "hug", fala: MED, lean: [[2, 0], [[2, 0.2, 1], 0.28], [[2, 0.45, 1], 0.05], [[2, 0.7, 1], 0.32], [[2, 0.95, 1], 0.08]] }, vo("pained", { shake: 1 })] },
    // 4 · "É uma menina!" ela sai de baixo do cobertor e sobe na cama; o médico cai pra trás
    { at: 3, set: "maternidade", light: "warm", flash: true, kick: [[3, 0.1]],
      cam: wide(1.6, 1.4, 2.3, { d: 5.2, fov: 34, h: 1.3, az: -14 }),
      props: [{ k: "cobertor", x: BED.x, y: 0.88, z: 2.5, rise: [[3, 0.05], 0, -0.4] }],
      acts: [{ who: "maeMeme", x: BED.x, z: 2.25, y: 0.78, ex: [[3, "shock"], [[3, 0.45], "stern"]], prop: "chinelo", rise: [[3, 0.05], -1.3, 0] },
        { who: "medico", x: 1.0, z: 1.4, ex: "laugh", arms: "up", fala: MED, lean: [[3, 0], [[3, 0.15], -0.3]] }, vo("relief")],
      fx: [{ k: "puff", x: BED.x, y: 1.1, z: 2.1, w: 1.6, at: [3, 0.05] }, { k: "stars", x: BED.x, y: 2.6, z: 2.1, w: 1.2, at: [3, 0.3], dur: 0.8 }] },
    // 5 · "Quem deixou essa porta aberta?!" (em cima da cama, contra-plongée)
    { at: 4, set: "maternidade", light: "warm", kick: [4, [4, 0.55, 1]],
      cam: { p: [1.4, 1.0, -0.2], l: [1.8, 2.35, 2.25], fov: 30, p2: [1.5, 1.05, 0.2], dur: 2.4 },
      props: [{ k: "cobertor", x: BED.x, y: 0.48, z: 2.5 }],
      acts: [{ who: "maeMeme", x: BED.x, z: 2.25, y: 0.78, ex: "yell", prop: "chinelo", fala: MAE, shake: 0.4 }] },
    // 6 · a porta batendo (a enfermeira fecha correndo)
    { at: [4, 0.62, 1], set: "maternidade", light: "warm", kick: [[4, 0.85, 1]],
      cam: { p: [-1.6, 1.4, 1.6], l: [-4.9, 1.15, -0.25], fov: 36 },
      props: [{ k: "porta", x: -4.97, z: 0.2, yaw: Math.PI / 2, yawTo: [[4, 0.7, 1], Math.PI / 2 - 1.2, Math.PI / 2, 0.25] }],
      acts: [{ who: "enfermeira", x: -3.3, z: 0.3, ex: "nervous", walk: [-1, -0.3, 1.2] }] },
    // 7 · "Primeira palavra: fecha a porta. Segunda…" (ela desce da cama e encara o médico)
    { at: 5, set: "maternidade", light: "warm",
      cam: { p: [-0.2, 1.5, -3.2], l: [0.9, 1.2, 1.6], fov: 34, p2: [0.3, 1.45, -2.6], dur: 3 },
      acts: [{ who: "maeMeme", x: 1.5, z: 1.5, ex: "stern", prop: "chinelo", look: -1, hop: 0 }, { who: "medico", x: 0.2, z: 1.3, ex: "smile", fala: MED }],
      props: [{ k: "prancheta", x: 0.42, y: 1.05, z: 1.15 }] },
    // 8 · "Tá frio, menino! Vai pegar um casaco!" (por cima do ombro do médico)
    { at: 6, set: "maternidade", light: "warm",
      cam: { p: [-0.35, 1.75, -0.4], l: [1.5, 1.45, 1.6], fov: 28, p2: [-0.25, 1.7, -0.15], dur: 2 },
      acts: [{ who: "maeMeme", x: 1.5, z: 1.5, ex: "angry", arms: "point", fala: MAE }, { who: "medico", x: 0.05, z: 0.55, ex: "nervous", shake: 1 }] },
    // 9 · "…já tinha desligado o ar…" (contra-plongée no ar-condicionado, ela apontando o chinelo)
    { at: 7, set: "maternidade", light: "warm",
      cam: { p: [0.9, 0.7, 1.2], l: [1.9, 3.1, 4.4], fov: 40, p2: [1.1, 0.8, 1.6], dur: 1.6 },
      acts: [{ who: "maeMeme", x: 1.6, z: 3.0, ex: "stern", prop: "chinelo" }], kick: [[7, 0.42, 1]] },
    // 10 · "…e escondido o controle da TV." (o controle some no avental)
    { at: [7, 0.55, 1], set: "maternidade", light: "warm",
      cam: wide(-3.4, 1.3, 2.4, { d: 3.6, fov: 30, h: 1.5, az: 18 }),
      acts: [{ who: "maeMeme", x: -3.4, z: 2.3, ex: "sly", look: 1 }],
      props: [{ k: "controle", x: -3.9, y: 2.75, z: 2.6, s: 1.4, voo: { at: [7, 0.6, 1], dur: 0.45, para: [-3.4, 1.0, 2.2], alt: 0.4, giro: 9 } }] },
    // 11 · "Quem comeu o último iogurte?!" (frigobar abre com luz)
    { at: 8, set: "maternidade", light: "warm", kick: [[8, 0.3, 1]],
      cam: { p: [-1.2, 1.25, 0.6], l: [-3.35, 1.05, 3.5], fov: 34, p2: [-1.4, 1.2, 1.0], dur: 1.5 },
      props: [{ k: "frigobar", x: -3.7, z: 3.8 }, { k: "frigobarPorta", x: -4.0, z: 3.52, yaw: 0, yawTo: [[8, -0.1], 0, -1.7, 0.3] }],
      acts: [{ who: "maeMeme", x: -2.95, z: 3.2, ex: "yell", fala: MAE, shake: 0.5 }] },
    // 12 · berçário: os bebês chorando
    { at: [8, 0.92, 1], set: "bercario", light: "warm",
      cam: { p: [0.2, 1.8, -3.6], l: [0.2, 0.75, 2.2], fov: 36, p2: [0.2, 1.7, -3.0], dur: 1.5 }, props: bercos, acts: bebes("cry") },
    // 13 · "Engole o choro, que eu te dou motivo!"
    { at: 9, set: "bercario", light: "warm", kick: [9],
      cam: { p: [0.2, 1.25, -1.6], l: [0, 1.55, 1.0], fov: 32, p2: [0.1, 1.25, -1.1], dur: 2 },
      acts: [{ who: "maeMeme", x: 0, z: 1.0, ex: "yell", prop: "chinelo", fala: MAE, shake: 0.6 }] },
    // 14 · silêncio total: todos calados, encarando
    { at: [9, 1.0, 1], set: "bercario", light: "warm", dof: 8,
      cam: { p: [0.2, 1.5, -3.6], l: [0.2, 0.8, 2.2], fov: 34, p2: [0.2, 1.4, -2.8], dur: 2.5 }, props: bercos, acts: bebes("nervous").map((b) => ({ ...b, shake: 0 })) },
    // 15 · "Puta que pa—" (médico cochicha)
    { at: 10, set: "maternidade", light: "warm", cam: wide(-0.65, 1.35, 1.8, { d: 3.6, fov: 26, h: 1.45, az: -38 }),
      acts: [{ who: "medico", x: -0.95, z: 1.8, ex: "nervous", look: 1, fala: MED }, { who: "enfermeira", x: -0.2, z: 1.95, ex: "nervous", look: -1 }] },
    // 16 · "Puta que o quê?" (ela vira devagar; câmera chega perto de verdade)
    { at: [11, -0.6], set: "maternidade", light: "warm", dof: 14, tint: "#2a1d3a",
      cam: { ...face(1.1, 1.6, 1.42, { az: 8, hf: 0.3 }), p2: [1.1 + 0.2, 1.47, 0.1], dur: 2.2, mao: 0.004 },
      acts: [{ who: "maeMeme", x: 1.1, z: 1.6, ex: [[[11, -0.6], "neutral"], [11, "stern"], [[11, 0.6, 1], "angry"]], prop: "chinelo", look: -1, fala: MAE }] },
    // 17 · "…que paz, né. Que paz."
    { at: 12, set: "maternidade", light: "warm", cam: face(-0.95, 1.8, 1.44, { az: -10, hf: 0.4 }),
      acts: [{ who: "medico", x: -0.95, z: 1.8, ex: [[12, "nervous"], [[12, 0.5, 1], "smile"]], shake: 0.4, fala: MED }] },
    // 18 · "Tentaram tirar o chinelo dela. Chamaram três bombeiros…" (entram marchando)
    { at: 13, set: "maternidade", light: "warm",
      cam: wide(-0.4, 1.2, 1.3, { d: 8.5, fov: 34, h: 1.3, az: 4 }),
      acts: [{ who: "maeMeme", x: 1.6, z: 1.6, ex: "stern", prop: "chinelo" },
        ...[0, 1, 2].map((v): ActSpec => ({ who: "bombeiro", v, x: -3.6 + v * 0.8, z: 1.2 - v * 0.1, ex: "stern", walk: [1, 0, 0.7], to: [13, 0.66, 1] }))] },
    // 19 · "…Ela acertou os três." (o chinelo voa três vezes)
    { at: [13, 0.66, 1], set: "maternidade", light: "warm",
      cam: wide(-0.4, 1.2, 1.3, { d: 8.5, fov: 34, h: 1.3, az: 4 }), kick: [[13, 0.75, 1], [13, 0.85, 1], [13, 0.95, 1]],
      acts: [{ who: "maeMeme", x: 1.6, z: 1.6, ex: "yell", arms: "point" },
        ...[0, 1, 2].flatMap((v): ActSpec[] => [
          { who: "bombeiro", v, x: -2.0 + v * 0.8, z: 1.2 - v * 0.1, ex: "shock", to: [13, 0.75 + v * 0.1, 1] },
          { who: "bombeiro", v, x: -2.0 + v * 0.8, z: 1.2 - v * 0.1, ex: "dazed", mode: "fall" as never, from: [13, 0.75 + v * 0.1, 1] }])],
      props: [0, 1, 2].map((v) => ({ k: "chinelo3d", x: 1.4, y: 1.9, z: 1.5, s: 1.6, voo: { at: [13, 0.67 + v * 0.1, 1] as [number, number, 1], dur: 0.09, para: [-2.0 + v * 0.8, 1.5, 1.2 - v * 0.1] as [number, number, number], alt: 0.25 } })),
      fx: [0, 1, 2].map((v) => ({ k: "burst" as const, x: -2.0 + v * 0.8, y: 1.5, z: 1.1, w: 0.9, at: [13, 0.75 + v * 0.1, 1] as [number, number, 1] })) },
    // 20 · "Ô desgraça, acertou de longe!" (no chão, de cima)
    { at: 14, set: "maternidade", light: "warm",
      cam: { p: [-1.1, 2.6, -1.0], l: [-1.2, 0.5, 1.2], fov: 32, p2: [-1.1, 2.4, -0.6], dur: 2 },
      acts: [{ who: "bombeiro", v: 0, x: -2.0, z: 1.2, ex: "cry", mode: "fall" as never, fala: [14] }, { who: "bombeiro", v: 1, x: -1.2, z: 1.1, ex: "dazed", mode: "fall" as never },
        { who: "bombeiro", v: 2, x: -0.4, z: 1.0, ex: "pained", mode: "fall" as never }],
      fx: [{ k: "stars", x: -1.2, y: 0.9, z: 1.0, w: 1.4, at: 14, dur: 2 }] },
    // 21 · "Mas ninguém tinha percebido uma coisa…" (silêncio; câmera vai até a vó)
    { at: 15, set: "maternidade", light: "warm", tint: "#1d1530", dof: 12,
      cam: { p: [0.2, 1.4, -1.6], l: [1.8, 1.2, 3.1], fov: 30, p2: [1.0, 1.3, 0.6], dur: 3.2, mao: 0.005 },
      props: [{ k: "cobertor", x: BED.x, y: 0.88, z: 2.35 }], acts: [vo("sly")] },
    // 22 · "Menina. Abaixa esse chinelo."
    { at: 16, set: "maternidade", light: "warm", cam: face(BED.x, 3.15, 0.42 + 0.95, { az: -6, hf: 0.38, d: 2.6 }),
      props: [{ k: "cobertor", x: BED.x, y: 0.88, z: 2.35 }], acts: [vo("stern", { arms: "point" })] },
    // 23 · "Sim, senhora." (ela encolhe)
    { at: 17, set: "maternidade", light: "warm",
      cam: { p: [1.0, 1.45, -1.2], l: [1.1, 1.05, 1.6], fov: 30 },
      acts: [{ who: "maeMeme", x: 1.1, z: 1.6, ex: "sad", arms: "cover", fala: MAE, s: [[17, 1], [[17, 0.2, 1], 0.72]] }] },
    // 24 · "Toda mãe nasce com 47 anos… mas toda vó já nasce com 90." (a vó de pé, maior, com o chinelo dela)
    { at: 18, set: "maternidade", light: "warm", kick: [[18, 0.55, 1]], flash: true,
      cam: { p: [0.5, 0.8, -2.2], l: [1.2, 1.6, 2.0], fov: 38, p2: [0.6, 0.75, -1.8], dur: 3 },
      acts: [{ who: "vo", x: 1.9, z: 2.2, ex: "sly", prop: "chinelo", s: 1.08 }, { who: "maeMeme", x: 0.7, z: 1.7, ex: "sad", s: 0.72 }],
      fx: [{ k: "stars", x: 2.1, y: 2.6, z: 2.1, w: 1.1, at: [18, 0.55, 1], dur: 0.9 }] },
    // 25 · CTA e loop: volta à mãe do 1º quadro
    { at: 19, set: "maternidade", light: "warm", leg: 420, cam: face(-0.4, 1.0, 1.42, { az: -8, hf: 0.3, fr: 0.72 }),
      acts: [{ who: "maeMeme", x: -0.4, z: 1.0, ex: "stern", prop: "chinelo" }] },
  ],
};
