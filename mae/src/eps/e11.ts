// Roteiro 2 · "Nessa cidade, a mãe pode entrar em greve." (public/mm/r2/roteiro.json)
// Falas: 0 narr gancho · 1 mãe megafone · 2 narr hora um · 3 pai cueca · 4 mãe "pergunta pra tua mãe" · 5 vó celular
// 6 narr hora três/miojo · 7 bombeiro · 8 Davi "em greve" · 9 bombeiro "a minha também" · 10 narr cidade parou · 11 homem salsinha
// 12 mãe exigências · 13 pai absurdo · 14 pai "tá bom" · 15 narr pai em greve · 16 narr ninguém percebeu · 17 mãe "ele mora aqui?" · 18 CTA
import type { Ep, ActSpec, PropSpec } from "../motor/spec";
import tempos from "./e11_tempos.json";
import { face, wide } from "./h";

const MAE = [1, 4, 12, 17], PAI = [3, 13, 14], BOMB = [7, 9];
const CH = { x: 0.6, z: -1.4 };                                    // cadeira de praia na calçada
const cadeira: PropSpec = { k: "cadeiraPraia", x: CH.x, z: CH.z + 0.05 };
const isopor: PropSpec = { k: "isopor", x: CH.x + 0.62, z: CH.z + 0.1 };
const faixaM = (rise?: PropSpec["rise"]): PropSpec => ({ k: "faixaMae", x: CH.x, y: 1.45, z: 3.08, ...(rise ? { rise } : {}) });
const maeSentada = (ex: ActSpec["ex"], extra: Partial<ActSpec> = {}): ActSpec => ({ who: "maeGreve", x: CH.x, z: CH.z, mode: "sit", ex, fala: MAE, ...extra });
const MW = { x: 0.4, z: 0.6 };                                     // mesa da cozinha
const microondas = (queimado = false, from?: PropSpec["from"], to?: PropSpec["to"]): PropSpec => ({ k: queimado ? "microondasQueimado" : "microondas", x: 2.7, y: 0.98, z: 3.62, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const portaCoz = (abre?: PropSpec["yawTo"]): PropSpec => ({ k: "porta", x: -4.47, z: 0.1, yaw: Math.PI / 2, ...(abre ? { yawTo: abre } : {}) });
const pais = (n: number, x0: number, dx: number, z: number, ex: ActSpec["ex"], walk?: ActSpec["walk"]): ActSpec[] => Array.from({ length: n }, (_, i) => ({ who: "cliente", v: i, x: x0 + i * dx, z: z + (i % 2) * 0.35, ex, ...(walk ? { walk } : {}), shake: i % 3 === 0 ? 0.25 : 0 }));
const cestas = (n: number, x0: number, dx: number, z: number, drift?: PropSpec["drift"]): PropSpec[] => Array.from({ length: n }, (_, i) => ({ k: "cesta", x: x0 + i * dx, y: 0.72, z: z + (i % 2) * 0.35 - 0.32, s: 0.8, ...(drift ? { drift } : {}) }));

export const E11: Ep = {
  id: "e11", tempos,
  shots: [
    // 0 · gancho: close da mãe com avental, cara fechada; câmera sobe devagar até o olho
    { at: 0, set: "frente", light: "day", dof: 10,
      cam: { ...face(CH.x, CH.z - 0.2, 1.42, { az: -10, hf: 0.4 }), p2: [CH.x - 0.42, 1.52, CH.z - 2.85], dur: 1.6, mao: 0.006 },
      acts: [{ who: "maeMeme", x: CH.x, z: CH.z - 0.2, ex: [[0, "stern"], [[0, 0.55, 1], "angry"]], shake: 0.2 }] },
    // 1 · ela arranca o avental e joga no chão (o avental voa até a calçada)
    { at: [0, 0.6, 1], set: "frente", light: "day", kick: [[0, 0.92, 1]],
      cam: { p: [CH.x + 0.7, 1.25, CH.z - 4.4], l: [CH.x - 0.25, 0.85, CH.z - 0.5], fov: 44, p2: [CH.x + 0.55, 1.2, CH.z - 3.9], dur: 1.2 },
      props: [{ k: "avental", x: CH.x, y: 1.05, z: CH.z - 0.35, voo: { at: [0, 0.62, 1], dur: 0.38, para: [CH.x - 0.7, 0.02, CH.z - 1.0], alt: 0.5, giro: 7 } }],
      acts: [{ who: "maeGreve", x: CH.x, z: CH.z - 0.2, ex: "angry", arms: "up" }],
      fx: [{ k: "puff", x: CH.x - 0.7, y: 0.15, z: CH.z - 1.0, w: 0.8, at: [0, 0.98, 1] }] },
    // 2 · "A partir de hoje… NINGUÉM tem mãe!" no megafone, contra-plongée
    { at: 1, set: "frente", light: "day", kick: [1, [1, 0.55, 1]],
      cam: { p: [CH.x + 0.35, 0.75, CH.z - 1.7], l: [CH.x, 1.6, CH.z - 0.2], fov: 34, p2: [CH.x + 0.45, 0.7, CH.z - 1.4], dur: 2.2, mao: 0.008 },
      props: [{ k: "avental", x: CH.x - 0.7, y: 0.02, z: CH.z - 1.0, pitch: -1.5 }],
      acts: [{ who: "maeGreve", x: CH.x, z: CH.z - 0.2, ex: "yell", prop: "megafone", fala: MAE, shake: 0.5 }],
      fx: [{ k: "ring", x: CH.x + 0.7, y: 1.35, z: CH.z - 0.3, w: 0.9, at: [1, 0.5, 1], dur: 0.5 }] },
    // 3 · a faixa desce no muro e ela senta na cadeira de praia de óculos escuro (plano aberto, grua descendo)
    { at: [1, 0.72, 1], set: "frente", light: "day", flash: true,
      cam: { p: [CH.x, 3.4, -8.6], l: [CH.x, 1.3, 0.6], fov: 44, p2: [CH.x - 0.3, 1.5, -7.4], l2: [CH.x, 1.2, 0.6], dur: 1.6 },
      props: [cadeira, isopor, faixaM([[1, 0.75, 1], 1.4, 0]), { k: "avental", x: CH.x - 0.7, y: 0.02, z: CH.z - 1.0, pitch: -1.5 }],
      acts: [maeSentada("sly", { rise: [[1, 0.75, 1], 0.25, 0] })] },
    // 4 · "Hora um." pai de toalha entra no quarto pingando
    { at: 2, set: "quarto", light: "day",
      cam: { p: [-0.9, 1.45, -1.6], l: [-0.9, 1.05, 2.6], fov: 44, p2: [-0.85, 1.4, -1.2], dur: 1.6 },
      acts: [{ who: "paiToalha", x: -0.9, z: 3.0, ex: "nervous", walk: [0, -1, 1.3] }],
      fx: [{ k: "puff", x: -0.9, y: 0.1, z: 2.6, w: 0.5, at: [2, 0.3] }] },
    // 5 · "Amor, cadê minha cueca?"
    { at: 3, set: "quarto", light: "day",
      cam: { ...face(-0.9, 2.0, 1.44, { az: 14, hf: 0.36 }), p2: [-0.9 + 0.62, 1.46, 2.0 - 2.55], dur: 1.6 },
      acts: [{ who: "paiToalha", x: -0.9, z: 2.0, ex: [[3, "nervous"], [[3, 0.5, 1], "sad"]], arms: "hips", fala: PAI }] },
    // 6 · "Pergunta pra tua mãe." (nem tira o óculos)
    { at: 4, set: "frente", light: "day",
      cam: { ...face(CH.x, CH.z, 0.95, { az: -16, hf: 0.38, d: 2.4 }), p2: [CH.x - 0.62, 1.02, CH.z - 2.15], dur: 1.4 },
      props: [cadeira, isopor, faixaM()],
      acts: [maeSentada("sly", { tilt: 6 })] },
    // 7 · o celular toca: a vó na sala dela, também de óculos escuro na rede… no sofá
    { at: [4, 1, 1], set: "sala", light: "day",
      cam: { p: [1.0, 1.15, 0.2], l: [1.5, 1.0, 3.4], fov: 30, p2: [1.15, 1.1, 0.7], dur: 2.4 },
      acts: [{ who: "voPraia", x: 1.5, z: 3.4, y: 0.06, mode: "sit", ex: [[[4, 1, 1], "neutral"], [5, "sly"]], prop: "celular", fala: [5] }] },
    // 8 · "Hora três. O Davi fez miojo no micro-ondas…"
    { at: 6, set: "cozinha", light: "day",
      cam: { p: [0.4, 1.6, 0.2], l: [2.3, 1.0, 3.5], fov: 34, p2: [0.9, 1.4, 1.0], dur: 2.0 },
      props: [microondas(), portaCoz()],
      acts: [{ who: "davi", x: 1.85, z: 3.0, ex: [[6, "smile"], [[6, 0.35, 1], "sly"]], look: 1 }] },
    // 9 · "…com o garfo dentro." faíscas no vidro
    { at: [6, 0.7, 1], set: "cozinha", light: "day", tint: "#2a2340",
      cam: { p: [2.6, 1.3, 1.35], l: [2.7, 1.12, 3.6], fov: 32, p2: [2.62, 1.28, 1.7], dur: 1.2, mao: 0.006 },
      props: [microondas()],
      fx: [{ k: "stars", x: 2.62, y: 1.15, z: 3.38, w: 0.35, at: [6, 0.75, 1], dur: 0.45 }, { k: "burst", x: 2.62, y: 1.15, z: 3.38, w: 0.3, at: [6, 0.9, 1], dur: 0.3 }] },
    // 10 · BOOM: clarão, fumaça, o Davi cai
    { at: [6, 1, 1], set: "cozinha", light: "day", flash: true, kick: [[6, 1, 1]],
      cam: wide(2.3, 0.9, 3.0, { d: 4.2, fov: 46, h: 1.5, az: -6 }),
      props: [microondas(true), portaCoz()],
      acts: [{ who: "daviFuligem", x: 2.1, z: 2.7, ex: [[[6, 1, 1], "shock"], [[6, 1.1, 1], "dazed"]], shake: 0.7, lean: [[[6, 1, 1], 0], [[6, 1.03, 1], -0.22]] }],
      fx: [{ k: "burst", x: 2.65, y: 1.2, z: 3.4, w: 2.2, at: [6, 1, 1], dur: 0.35 }, { k: "puff", x: 2.4, y: 1.3, z: 3.2, w: 2.6, at: [6, 1, 1], dur: 1.0 }] },
    // 11 · o bombeiro arromba a porta: "Cadê a mãe de vocês?!"
    { at: [7, -0.3], set: "cozinha", light: "day", kick: [[7, -0.2]],
      cam: { p: [-0.6, 1.5, -3.9], l: [-4.2, 1.15, -0.3], fov: 46, p2: [-0.8, 1.45, -3.5], dur: 1.6 },
      props: [{ k: "vao", x: -4.48, z: -0.375 }, portaCoz([[7, -0.25], Math.PI / 2, Math.PI / 2 - 1.6, 0.14])],
      acts: [{ who: "bombeiro", x: -4.25, z: -0.8, ex: "yell", walk: [1, -0.15, 1.1], fala: BOMB, from: [7, -0.16] }],
      fx: [{ k: "puff", x: -4.2, y: 1.0, z: -0.8, w: 1.4, at: [7, -0.2], dur: 0.6 }] },
    // 12 · "Em greve." (preto de fuligem, tossindo fumaça)
    { at: 8, set: "cozinha", light: "day",
      cam: { ...face(2.3, 2.7, 0.88, { az: 8, hf: 0.42, d: 2.0 }), p2: [2.3 + 0.25, 0.92, 2.7 - 1.75], dur: 1.2 },
      acts: [{ who: "daviFuligem", x: 2.3, z: 2.7, ex: "dazed", shake: 0.3 }],
      fx: [{ k: "puff", x: 2.4, y: 0.9, z: 2.6, w: 0.45, at: [8, 0.2], dur: 0.6 }, { k: "puff", x: 2.25, y: 1.05, z: 2.5, w: 0.35, at: [8, 0.6, 1], dur: 0.5 }] },
    // 13 · "Puta merda… a minha também." (tira o capacete, olho cheio d'água)
    { at: 9, set: "cozinha", light: "day", tint: "#1d2240", dof: 12,
      cam: { ...face(-1.4, 1.2, 1.44, { az: -10, hf: 0.4 }), p2: [-1.4 - 0.4, 1.47, 1.2 - 2.4], dur: 2.4, mao: 0.004 },
      acts: [{ who: "bombeiro", x: -1.4, z: 1.2, ex: "sad", fala: BOMB, to: [9, 0.25, 1] }, { who: "bombeiroSem", x: -1.4, z: 1.2, ex: [[[9, 0.25, 1], "sad"], [[9, 0.55, 1], "cry"]], fala: BOMB, from: [9, 0.25, 1] }] },
    // 14 · "No segundo dia, a cidade parou." (grua subindo na rua: pais parados no meio da rua com roupa suja)
    { at: 10, set: "rua", light: "day",
      cam: { p: [0.3, 1.4, -6.5], l: [0, 1.0, 3], fov: 50, p2: [0.5, 5.0, -9.5], l2: [0, 0.8, 3], dur: 2.6 },
      props: [...cestas(3, -1.0, 1.0, 0.0), ...cestas(3, -1.4, 1.2, 3.0)],
      acts: [...pais(3, -1.0, 1.0, 0.0, "dazed"), ...pais(3, -1.4, 1.2, 3.0, "sad").map((a, i) => ({ ...a, v: i + 3 }))] },
    // 15 · "Qual desses é a salsinha, DESGRAÇA?!"
    { at: 11, set: "mercado", light: "day", kick: [[11, 0.6, 1]],
      cam: { p: [0.2, 0.9, -2.4], l: [0, 1.55, 0.6], fov: 34, p2: [0.15, 0.85, -1.9], dur: 2.0, mao: 0.008 },
      acts: [{ who: "cliente", v: 3, x: 0, z: 0.6, ex: [[11, "cry"], [[11, 0.55, 1], "yell"]], arms: "up", prop: "macos", fala: [11], shake: 0.6 },
        { who: "cliente", v: 4, x: 1.3, z: 4.0, ex: "dazed" }] },
    // 16 · fila de pais com cesta de roupa no portão dela; ela nem olha
    { at: [11, 0.78, 1], set: "frente", light: "day",
      cam: { p: [4.6, 1.45, -2.6], l: [-2.0, 0.95, -1.7], fov: 46, p2: [4.1, 1.45, -2.55], dur: 1.4 },
      props: [cadeira, isopor, faixaM(), ...Array.from({ length: 5 }, (_, i) => ({ k: "cesta", x: -0.3 - i * 1.0, y: 0.72, z: -2.55, s: 0.8 }))],
      acts: [maeSentada("sly"), ...Array.from({ length: 5 }, (_, i): ActSpec => ({ who: "cliente", v: i, x: -0.3 - i * 1.0, z: -2.25, ex: i % 2 ? "sad" : "dazed" }))] },
    // 17 · mesa de negociação na cozinha, de noite: as exigências
    { at: 12, set: "cozinha", light: "night", tint: "#1b2440", dof: 9,
      cam: { p: [0.4, 1.55, -3.2], l: [0.4, 1.05, 1.2], fov: 46, p2: [0.4, 1.45, -2.7], dur: 2.0 },
      props: [{ k: "contrato", x: 0.75, y: 0.82, z: 0.65 }, { k: "carimbo", x: 0.2, y: 0.82, z: 0.55 }],
      acts: [{ who: "maeGreve", x: -0.25, z: 1.35, ex: "stern", arms: "hips", fala: MAE }, { who: "pai", x: 1.0, z: 1.5, y: 0.14, mode: "sit", ex: "nervous" }] },
    // 18 · "…E quem sujar, lava." (close, dedo apontado)
    { at: [12, 0.55, 1], set: "cozinha", light: "night", tint: "#1b2440",
      cam: { ...face(-0.25, 1.35, 1.42, { az: 12, hf: 0.38 }), p2: [-0.25 + 0.5, 1.47, 1.35 - 2.5], dur: 1.5 },
      acts: [{ who: "maeGreve", x: -0.25, z: 1.35, ex: "angry", arms: "point", fala: MAE }] },
    // 19 · "Isso é um absurdo!"
    { at: 13, set: "cozinha", light: "night", tint: "#1b2440", kick: [[13, 0.1]],
      cam: { ...face(1.0, 1.5, 0.14 + 0.95, { az: -8, hf: 0.38, d: 2.4 }), p2: [1.0 - 0.3, 1.14, 1.5 - 2.1], dur: 1.0 },
      acts: [{ who: "pai", x: 1.0, z: 1.5, y: 0.14, mode: "sit", ex: "angry", fala: PAI, shake: 0.4 }] },
    // 20 · ela levanta e vai embora (de costas pra ele)
    { at: [13, 1, 1], set: "cozinha", light: "night", tint: "#1b2440",
      cam: { p: [0.4, 1.5, -3.4], l: [0.3, 1.0, 1.2], fov: 48, p2: [0.3, 1.45, -3.1], dur: 1.0 },
      props: [{ k: "contrato", x: 0.75, y: 0.82, z: 0.65 }, { k: "carimbo", x: 0.2, y: 0.82, z: 0.55 }],
      acts: [{ who: "maeGreve", x: -0.25, z: 1.35, ex: "stern", walk: [-1, 0, 1.4] }, { who: "pai", x: 1.0, z: 1.5, y: 0.14, mode: "sit", ex: "shock" }] },
    // 21 · "TÁ BOM, CARALHO, TÁ BOM!" (desesperado, braços pra cima)
    { at: [14, -0.15], set: "cozinha", light: "night", tint: "#1b2440", kick: [[14, 0.05]],
      cam: { ...face(1.0, 1.5, 1.44, { az: 6, hf: 0.42 }), p2: [1.0 + 0.2, 1.5, 1.5 - 2.3], dur: 1.2, mao: 0.01 },
      acts: [{ who: "pai", x: 1.0, z: 1.5, ex: "cry", arms: "up", fala: PAI, shake: 0.8 }] },
    // 22 · assina chorando: o carimbo desce no papel (ACEITO)
    { at: [14, 0.85, 1], set: "cozinha", light: "night", tint: "#1b2440", kick: [[14, 1, 1]],
      cam: { p: [0.75, 1.75, -0.7], l: [0.75, 0.85, 0.66], fov: 34, p2: [0.75, 1.6, -0.45], dur: 0.9 },
      props: [{ k: "contrato", x: 0.75, y: 0.82, z: 0.65 }, { k: "carimbo", x: 0.75, y: 1.3, z: 0.62, voo: { at: [14, 0.88, 1], dur: 0.14, para: [0.75, 0.825, 0.62], alt: 0 } },
        { k: "marcaCarimbo", x: 0.75, y: 0.825, z: 0.62, from: [14, 1, 1] }],
      fx: [{ k: "burst", x: 0.75, y: 0.9, z: 0.62, w: 0.5, at: [14, 1, 1], dur: 0.3 }] },
    // 23 · "Uma semana depois, o pai entrou em greve." (a faixa dele desce; óculos escuro, cadeira de praia)
    { at: 15, set: "frente", light: "day", leg: 660,
      cam: { p: [CH.x, 1.3, -6.6], l: [CH.x, 1.25, 1.0], fov: 46, p2: [CH.x, 1.15, -5.6], dur: 2.4 },
      props: [cadeira, isopor, { k: "faixaPai", x: CH.x, y: 1.5, z: 3.08, rise: [[15, 0.45, 1], 1.6, 0] }],
      acts: [{ who: "paiGreve", x: CH.x, z: CH.z, mode: "sit", ex: "sly" }] },
    // 24 · "Ninguém percebeu." (silêncio; a mãe passa com a cesta, o Davi passa com o miojo, ninguém olha)
    { at: 16, set: "frente", light: "day", dof: 10, leg: 660,
      cam: { p: [CH.x, 1.3, -7.4], l: [CH.x, 1.0, -1.0], fov: 46, p2: [CH.x, 1.25, -7.0], dur: 3.0 },
      props: [cadeira, isopor, { k: "faixaPai", x: CH.x, y: 1.5, z: 3.08 }, { k: "cesta", x: CH.x - 1.6, y: 0.72, z: -2.95, s: 0.8, drift: [1.0, 0, 0] }],
      acts: [{ who: "paiGreve", x: CH.x, z: CH.z, mode: "sit", ex: [[16, "sly"], [[16, 0.6, 1], "sad"]] },
        { who: "maeMeme", x: CH.x - 1.6, z: -2.65, ex: "neutral", walk: [1, 0, 1.0] }, { who: "davi", x: CH.x + 1.4, z: -2.0, ex: "neutral", walk: [-1, 0, 0.9] }] },
    // 25 · "Ué… ele mora aqui?"
    { at: 17, set: "frente", light: "day",
      cam: { ...face(-0.3, -2.3, 1.42, { az: 18, hf: 0.38 }), p2: [-0.3 + 0.7, 1.47, -2.3 - 2.55], dur: 1.6 },
      props: [{ k: "cesta", x: -0.3, y: 0.72, z: -2.65, s: 0.8 }],
      acts: [{ who: "maeMeme", x: -0.3, z: -2.3, ex: [[17, "neutral"], [[17, 0.45, 1], "sly"]], look: 1, tilt: -8, fala: MAE }] },
    // 26 · CTA e loop: volta ao close do 1º quadro
    { at: 18, set: "frente", light: "day", leg: 420,
      cam: { ...face(CH.x, CH.z - 0.2, 1.42, { az: -10, hf: 0.4 }), p2: [CH.x - 0.47, 1.47, CH.z - 2.95], dur: 2.2 },
      acts: [{ who: "maeMeme", x: CH.x, z: CH.z - 0.2, ex: "stern" }] },
  ],
};
