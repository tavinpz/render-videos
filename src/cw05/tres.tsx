import React, { useMemo } from 'react';
import * as THREE from 'three';
import { texPainel } from '../u2/tres';

// ===== Crosswind #05 · peças 3D (metros). Avião: nariz para +X, cima +Y, asa direita +Z. Chão em y = 0. =====
type V3 = [number, number, number];

// ---------- materiais do Blackbird ----------
let _mat: any = null;
export const matSR = () => {
  if (_mat) return _mat;
  const tf = texPainel('fus'), ta = texPainel('asa');
  _mat = {
    pele: new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, color: '#4a515c', map: tf, metalness: 0.55, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    peleAsa: new THREE.MeshPhysicalMaterial({ color: '#4a515c', map: ta, metalness: 0.55, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.5, side: THREE.DoubleSide }),
    escuro: new THREE.MeshStandardMaterial({ color: '#07080a', metalness: 0.4, roughness: 0.55 }),
    metal: new THREE.MeshStandardMaterial({ color: '#b9c1c9', metalness: 0.9, roughness: 0.28 }),
    titanio: new THREE.MeshStandardMaterial({ color: '#9aa1a8', metalness: 1, roughness: 0.35 }),
    pneu: new THREE.MeshStandardMaterial({ color: '#121314', roughness: 0.85 }),
    vidro: new THREE.MeshPhysicalMaterial({ color: '#2a4a62', metalness: 0.3, roughness: 0.04, clearcoat: 1 }),
    bocal: new THREE.MeshStandardMaterial({ color: '#4a3a33', metalness: 0.85, roughness: 0.4 }),
    amarelo: new THREE.MeshStandardMaterial({ color: '#d9ad2b', metalness: 0.3, roughness: 0.55 }),
    azulMotor: new THREE.MeshStandardMaterial({ color: '#1d4f8c', metalness: 0.5, roughness: 0.35 }),
    ferro: new THREE.MeshStandardMaterial({ color: '#3b3f44', metalness: 0.7, roughness: 0.45 }),
    cromo: new THREE.MeshStandardMaterial({ color: '#e6e9ec', metalness: 1, roughness: 0.12 }),
    cabeca: new THREE.MeshStandardMaterial({ color: '#e8e2d6', metalness: 0.3, roughness: 0.5 }),
  };
  return _mat;
};

// fuselagem por seções com quina (chine): z pontudo dos lados
function corpo(est: { x: number; w: number; h: number; d: number }[], N = 40): THREE.BufferGeometry {
  const pos: number[] = []; const uv: number[] = []; const idx: number[] = [];
  est.forEach((s, k) => {
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2; const c = Math.cos(a), sn = Math.sin(a);
      const z = s.w * Math.sign(c) * Math.pow(Math.abs(c), 2.2);
      const y = sn >= 0 ? s.h * Math.pow(sn, 0.75) : -s.d * Math.pow(-sn, 0.85);
      pos.push(s.x, y, z); uv.push(i / N, k / (est.length - 1));
    }
  });
  for (let k = 0; k < est.length - 1; k++) for (let i = 0; i < N; i++) {
    const a = k * N + i, b = k * N + ((i + 1) % N), c = (k + 1) * N + i, d = (k + 1) * N + ((i + 1) % N);
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// placa de asa: polígono em XZ com espessura pequena (bordas arredondadas por bevel)
function placa(pts: [number, number][], esp: number): THREE.BufferGeometry {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: esp * 0.6, bevelSize: 0.08, bevelSegments: 3, curveSegments: 8 });
  g.rotateX(Math.PI / 2); g.translate(0, esp / 2, 0); // XZ, espessura em Y
  // shape y -> z: rotateX(+90) leva y para z
  return g;
}

export const SR_ALT = 2.5; // eixo do corpo acima do chão
export const NAC_Z = 3.05; // posição das naceles
export const NAC_X_PARTIDA = -4.2; // onde fica a tomada do motor de partida (barriga da nacele)

// ---------- o SR-71 ----------
export const SR71Model: React.FC<{ calor?: number; verde?: number; chama?: number; painel?: number; trem?: boolean; t?: number; destaqueMotor?: number }> = ({ calor = 0, verde = 0, chama = 0, painel = 0, trem = true, t = 0, destaqueMotor = 0 }) => {
  const m = matSR();
  const geo = useMemo(() => {
    const fus = corpo([
      { x: 16.6, w: 0.02, h: 0.02, d: 0.02 }, { x: 15.2, w: 0.35, h: 0.18, d: 0.14 }, { x: 13.2, w: 0.85, h: 0.38, d: 0.3 },
      { x: 10.8, w: 1.35, h: 0.62, d: 0.46 }, { x: 8.6, w: 1.7, h: 0.9, d: 0.55 }, { x: 6.2, w: 1.95, h: 0.9, d: 0.6 },
      { x: 3.0, w: 1.6, h: 0.82, d: 0.62 }, { x: -2, w: 1.3, h: 0.78, d: 0.6 }, { x: -8, w: 1.15, h: 0.64, d: 0.52 },
      { x: -12.5, w: 0.8, h: 0.44, d: 0.38 }, { x: -15.4, w: 0.35, h: 0.2, d: 0.18 }, { x: -16.1, w: 0.05, h: 0.05, d: 0.05 },
    ]);
    // asa delta (meia) com a ponta arredondada e o bordo de fuga reto
    const asaPts: [number, number][] = [[4.5, 0.8], [-1.0, 2.6], [-6.4, 4.6], [-10.6, 7.6], [-11.6, 8.35], [-12.6, 8.45], [-13.7, 8.1], [-14.3, 6.0], [-14.6, 3.0], [-14.6, 0.8]];
    const asa = placa(asaPts, 0.12);
    const asaE = asa.clone(); asaE.scale(1, 1, -1);
    // nacele: torno, cone de entrada até o bocal
    const nacPerfil: [number, number][] = [[0, 0.58], [0.4, 0.74], [1.6, 0.86], [5, 0.92], [10, 0.9], [14, 0.84], [17.2, 0.8], [18.6, 0.78]];
    const nac = new THREE.LatheGeometry(nacPerfil.map(([s, r]) => new THREE.Vector2(r, -s)), 40); nac.rotateZ(-Math.PI / 2); nac.translate(4.2, 0, 0);
    // spike (cone de entrada)
    const spike = new THREE.LatheGeometry([[0, 0], [0.9, 0.18], [1.8, 0.36], [2.6, 0.5], [3.2, 0.56], [3.8, 0.5]].map(([s, r]) => new THREE.Vector2(r, s)), 32); spike.rotateZ(Math.PI / 2); spike.translate(7.6, 0, 0);
    // deriva (vertical, presa na nacele)
    const der = placa([[0, 0], [-2.2, 2.45], [-3.4, 2.5], [-3.9, 0]], 0.08); der.rotateX(-Math.PI / 2); der.translate(-10.9, 0.55, 0);
    return { fus, asa, asaE, nac, spike, der };
  }, []);
  const quente = calor > 0 ? <meshBasicMaterial color="#ff5a1a" transparent opacity={0.45 * calor} depthWrite={false} blending={THREE.AdditiveBlending} /> : null;
  const roda = (x: number, z: number, r: number, w: number, k: string) => (
    <mesh key={k} position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[r, r, w, 28]} /><primitive object={m.pneu} attach="material" /></mesh>
  );
  return (
    <group>
      <group position={[0, SR_ALT, 0]}>
        <mesh geometry={geo.fus} material={m.pele} castShadow receiveShadow />
        {calor > 0 && <mesh geometry={geo.fus} scale={1.004}>{quente}</mesh>}
        <mesh geometry={geo.asa} material={m.peleAsa} position={[0, -0.1, 0]} castShadow receiveShadow />
        <mesh geometry={geo.asaE} material={m.peleAsa} position={[0, -0.1, 0]} castShadow receiveShadow />
        {/* cabines (piloto e RSO) */}
        <mesh position={[9.4, 0.78, 0]} scale={[1.25, 0.42, 0.5]}><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><primitive object={m.vidro} attach="material" /></mesh>
        <mesh position={[7.4, 0.84, 0]} scale={[1.0, 0.3, 0.46]}><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><primitive object={m.vidro} attach="material" /></mesh>
        <mesh position={[8.3, 0.88, 0]} scale={[0.14, 0.22, 0.5]}><boxGeometry args={[1, 1, 1]} /><primitive object={m.escuro} attach="material" /></mesh>
        {/* sonda no nariz */}
        <mesh position={[17.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.04, 1.2, 8]} /><primitive object={m.metal} attach="material" /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, -0.05, s * NAC_Z]}>
            <mesh geometry={geo.nac} material={m.pele} castShadow receiveShadow />
            {destaqueMotor > 0 && <mesh geometry={geo.nac} scale={[1, 1.03, 1.03]}><meshBasicMaterial color="#ff8a2a" transparent opacity={0.4 * destaqueMotor} depthWrite={false} /></mesh>}
            {calor > 0 && <mesh geometry={geo.nac} scale={[1, 1.01, 1.01]}>{quente}</mesh>}
            <mesh geometry={geo.spike} material={m.titanio} castShadow />
            <mesh position={[4.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.6, 0.04, 8, 32]} /><primitive object={m.titanio} attach="material" /></mesh>
            <mesh position={[4.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.58, 32]} /><primitive object={m.escuro} attach="material" /></mesh>
            {/* bocal ejetor (tom de metal queimado) */}
            <mesh position={[-14.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.8, 0.78, 0.6, 32, 1, true]} /><primitive object={m.bocal} attach="material" /></mesh>
            <mesh position={[-14.5, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.7, 32]} /><meshStandardMaterial color="#120c0a" emissive={verde > 0 ? '#38ff6a' : '#ff6a20'} emissiveIntensity={verde > 0 ? 6 * verde : 0.6 * chama} /></mesh>
            {/* deriva inclinada para dentro */}
            <group rotation={[s * -0.26, 0, 0]}><mesh geometry={geo.der} material={m.peleAsa} castShadow /></group>
            {/* painel de acesso do motor de partida (barriga) */}
            <group position={[NAC_X_PARTIDA, -0.9, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.76, 0.38]} /><meshStandardMaterial color={painel > 0 ? '#050505' : '#1a1d22'} side={THREE.DoubleSide} /></mesh>
              {painel > 0 && <mesh position={[0.38, -0.2 * painel, 0]} rotation={[0, 0, -1.3 * painel]}><boxGeometry args={[0.02, 0.38, 0.38]} /><primitive object={m.pele} attach="material" /></mesh>}
            </group>
          </group>
        ))}
      </group>
      {/* chama verde/laranja saindo do bocal */}
      {(verde > 0 || chama > 0) && [-1, 1].map((s) => (
        <group key={'ch' + s} position={[-15.3, SR_ALT - 0.05, s * NAC_Z]}>
          {[0, 1, 2].map((i) => {
            const L = (verde > 0 ? 2.5 + 4 * verde : 1.5 + 2.5 * chama) * (1 - i * 0.22) * (0.9 + 0.15 * Math.sin(t * 40 + i * 2));
            const cor = verde > 0 ? ['#8dffb0', '#2bff6a', '#0c9a3a'][i] : ['#fff2c6', '#ffb347', '#ff5a1a'][i];
            return <mesh key={i} position={[-L / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.55 - i * 0.1, L, 24, 1, true]} /><meshBasicMaterial color={cor} transparent opacity={(verde > 0 ? verde : chama) * (0.55 - i * 0.12)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>;
          })}
          <pointLight color={verde > 0 ? '#3dff7a' : '#ff8a3a'} intensity={(verde > 0 ? 160 * verde : 40 * chama)} distance={30} decay={1.6} position={[-2, 0, 0]} />
        </group>
      ))}
      {/* trem: nariz duplo e principal triplo */}
      {trem && <group>
        <mesh position={[10.2, 1.35, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 2.1, 12]} /><primitive object={m.metal} attach="material" /></mesh>
        {roda(10.2, -0.22, 0.34, 0.2, 'n1')}{roda(10.2, 0.22, 0.34, 0.2, 'n2')}
        {[-1, 1].map((s) => <group key={'tm' + s}>
          <mesh position={[-1.8, 1.4, s * 1.9]} castShadow><cylinderGeometry args={[0.1, 0.1, 2.0, 12]} /><primitive object={m.metal} attach="material" /></mesh>
          {[-0.5, 0, 0.5].map((dz) => roda(-1.8, s * 1.9 + dz, 0.46, 0.24, `m${s}${dz}`))}
        </group>)}
      </group>}
    </group>
  );
};

// ---------- motor V8 nailhead (bloco simplificado, ~0,8 m) ----------
export const V8: React.FC<{ g: number; rpm?: number; chama?: number; cor?: 'buick' | 'chevy'; destaque?: number }> = ({ g, rpm = 0, chama = 0, cor = 'buick', destaque = 0 }) => {
  const m = matSR();
  const bloco = cor === 'buick' ? m.azulMotor : new THREE.MeshStandardMaterial({ color: '#c2551f', metalness: 0.45, roughness: 0.4 });
  const vib = rpm > 0 ? 0.004 * Math.sin(g * 2.3) * Math.min(1, rpm / 3000) : 0;
  return (
    <group position={[0, vib, 0]}>
      <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[0.78, 0.42, 0.46]} /><primitive object={bloco} attach="material" /></mesh>
      <mesh position={[0, 0.02, 0]} castShadow><boxGeometry args={[0.72, 0.16, 0.42]} /><primitive object={m.ferro} attach="material" /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[0, 0.5, s * 0.2]} rotation={[s * 0.62, 0, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.74, 0.22, 0.22]} /><primitive object={bloco} attach="material" /></mesh>
        <mesh position={[0, 0.26, 0]} castShadow><boxGeometry args={[0.7, 0.08, 0.18]} /><primitive object={m.cromo} attach="material" /></mesh>
        {/* coletores abertos: 4 tubos por lado */}
        {[-0.27, -0.09, 0.09, 0.27].map((x, i) => <group key={i} position={[x, 0.06, s * 0.14]}>
          <mesh position={[0, -0.1, s * 0.1]} rotation={[s * 0.9, 0, 0]}><cylinderGeometry args={[0.024, 0.024, 0.3, 10]} /><primitive object={m.cabeca} attach="material" /></mesh>
          {chama > 0 && <mesh position={[0, -0.32, s * 0.32]} rotation={[s * 1.9, 0, 0]}><coneGeometry args={[0.04 + 0.02 * chama, 0.22 + 0.5 * chama * (0.7 + 0.3 * Math.sin(g * 3.1 + i * 1.7 + s)), 10, 1, true]} /><meshBasicMaterial color={i % 2 ? '#ffb347' : '#ff6a1a'} transparent opacity={0.75 * chama} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>}
        </group>)}
      </group>)}
      {/* filtro de ar e carburador */}
      <mesh position={[0, 0.66, 0]}><cylinderGeometry args={[0.2, 0.2, 0.08, 28]} /><primitive object={m.cromo} attach="material" /></mesh>
      {/* polia e ventoinha na frente */}
      <mesh position={[0.44, 0.22, 0]} rotation={[0, 0, Math.PI / 2 + g * rpm * 0.0007]}><cylinderGeometry args={[0.12, 0.12, 0.05, 20]} /><primitive object={m.metal} attach="material" /></mesh>
      {destaque > 0 && <mesh position={[0, 0.35, 0]}><boxGeometry args={[1.0, 0.85, 0.9]} /><meshBasicMaterial color="#ff8a2a" transparent opacity={0.22 * destaque} depthWrite={false} /></mesh>}
      {chama > 0 && <pointLight position={[0, 0, 0]} color="#ff8a3a" intensity={6 * chama} distance={4} />}
    </group>
  );
};

let _placa: THREE.CanvasTexture | null = null;
const placaAG = () => {
  if (_placa) return _placa;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 232; const x = c.getContext('2d')!;
  x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 1024, 232);
  x.fillStyle = '#1a1a1a'; x.font = 'bold 120px Arial'; x.textBaseline = 'middle'; x.fillText('AG330', 30, 92);
  x.font = 'bold 44px Arial'; x.fillText('ENGINE START CART · USAF', 34, 190);
  _placa = new THREE.CanvasTexture(c); _placa.colorSpace = THREE.SRGBColorSpace; _placa.anisotropy = 8; return _placa;
};
// ---------- o carrinho de partida AG330 ----------
// eixo de saída sai do topo em (0, altura, 0); comprimento 3,6 m em X
export const CART_ALT = 1.05;
export const CarrinhoAG330: React.FC<{ g: number; rpm?: number; chama?: number; casca?: number; eixo?: number; destaque?: { motores?: number; cambio?: number; correia?: number; caixa?: number; eixo?: number }; cor?: 'buick' | 'chevy' }> = ({ g, rpm = 0, chama = 0, casca = 1, eixo = 0, destaque = {}, cor = 'buick' }) => {
  const m = matSR();
  const realce = (v = 0) => v > 0 ? <meshBasicMaterial color="#ff8a2a" transparent opacity={0.5 * v} depthWrite={false} /> : null;
  const giro = g * rpm * 0.0007;
  return (
    <group>
      {/* chassi e rodas */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow><boxGeometry args={[3.7, 0.12, 1.9]} /><primitive object={m.amarelo} attach="material" /></mesh>
      {[-1.4, 1.4].flatMap((x) => [-0.88, 0.88].map((z) => <mesh key={`${x}${z}`} position={[x, 0.24, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.24, 0.24, 0.16, 20]} /><primitive object={m.pneu} attach="material" /></mesh>))}
      <mesh position={[2.3, 0.3, 0]} rotation={[0, 0, 0.2]}><boxGeometry args={[1.1, 0.06, 0.08]} /><primitive object={m.ferro} attach="material" /></mesh>
      {/* dois V8 lado a lado */}
      {[-0.48, 0.48].map((z, i) => <group key={z} position={[0.55, 0.42, z]} scale={0.95}><V8 g={g + i * 7} rpm={rpm} chama={chama} cor={cor} destaque={destaque.motores} /></group>)}
      {/* câmbios automáticos */}
      {[-0.48, 0.48].map((z) => <group key={'cb' + z}>
        <mesh position={[-0.35, 0.62, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.18, 0.14, 0.75, 20]} /><primitive object={m.ferro} attach="material" /></mesh>
        {destaque.cambio ? <mesh position={[-0.35, 0.62, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.24, 0.2, 0.85, 20]} />{realce(destaque.cambio)}</mesh> : null}
      </group>)}
      {/* correia dentada unindo os dois */}
      <group position={[-0.82, 0.62, 0]}>
        {[-0.48, 0.48].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2 + giro]}><cylinderGeometry args={[0.2, 0.2, 0.08, 20]} /><primitive object={m.metal} attach="material" /></mesh>)}
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.07, 0.03, 0.96]} /><meshStandardMaterial color={destaque.correia ? '#ff8a2a' : '#151515'} emissive={destaque.correia ? '#ff8a2a' : '#000'} emissiveIntensity={(destaque.correia ?? 0) * 0.8} /></mesh>
        <mesh position={[0, -0.2, 0]}><boxGeometry args={[0.07, 0.03, 0.96]} /><meshStandardMaterial color={destaque.correia ? '#ff8a2a' : '#151515'} emissive={destaque.correia ? '#ff8a2a' : '#000'} emissiveIntensity={(destaque.correia ?? 0) * 0.8} /></mesh>
      </group>
      {/* caixa de 90 graus e o eixo vertical (sonda) */}
      <mesh position={[-1.2, 0.7, 0]} castShadow><boxGeometry args={[0.46, 0.46, 0.46]} /><primitive object={m.ferro} attach="material" /></mesh>
      {destaque.caixa ? <mesh position={[-1.2, 0.7, 0]}><boxGeometry args={[0.62, 0.62, 0.62]} />{realce(destaque.caixa)}</mesh> : null}
      <group position={[-1.2, 0.93 + eixo * 0.9, 0]} rotation={[0, giro, 0]}>
        <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 0.4 + eixo * 0.3, 16]} /><primitive object={m.cromo} attach="material" /></mesh>
        <mesh position={[0, 0.4 + eixo * 0.15, 0]}><cylinderGeometry args={[0.11, 0.11, 0.08, 6]} /><primitive object={m.metal} attach="material" /></mesh>
        {destaque.eixo ? <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.16, 0.16, 0.7 + eixo * 0.4, 16]} />{realce(destaque.eixo)}</mesh> : null}
      </group>
      {/* escapamentos abertos saindo pelos lados (sem silencioso) */}
      {[-1, 1].map((s) => <group key={'ex' + s}>
        {[-0.15, 0.08, 0.31, 0.54, 0.77, 1.0, 1.23, 1.46].map((x, i) => <group key={i} position={[x, 0.42, s * 0.99]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.12, 10]} /><primitive object={m.cromo} attach="material" /></mesh>
          {chama > 0 && <mesh position={[0, -0.04, s * (0.1 + 0.25 * chama)]} rotation={[s * (Math.PI / 2 + 0.35), 0, 0]}><coneGeometry args={[0.05 + 0.03 * chama, 0.2 + 0.7 * chama * (0.65 + 0.35 * Math.sin(g * 2.9 + i * 1.9 + s)), 10, 1, true]} /><meshBasicMaterial color={i % 3 ? '#ff7a1f' : '#ffd27a'} transparent opacity={0.8 * chama} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>}
        </group>)}
        {chama > 0 && <pointLight position={[0.6, 0.35, s * 1.4]} color="#ff7a2a" intensity={14 * chama * (0.8 + 0.2 * Math.sin(g * 1.3))} distance={6} decay={1.5} />}
      </group>)}
      {casca > 0.01 && <group>
        {[-0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2].map((x) => <mesh key={'lv' + x} position={[x, 0.985, 0]}><boxGeometry args={[0.12, 0.03, 1.3]} /><meshStandardMaterial color="#1c1c1c" transparent={casca < 1} opacity={casca} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={'pl' + s} position={[0.2, 0.68, s * 0.975]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[1.4, 0.32]} /><meshStandardMaterial map={placaAG()} transparent opacity={casca} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>)}
      </group>}
      {/* casca (chapas do carrinho), some para mostrar os motores */}
      {casca > 0.01 && <group>
        <mesh position={[0.2, 0.95, 0]} castShadow><boxGeometry args={[3.2, 0.05, 1.9]} /><meshStandardMaterial color="#d9ad2b" metalness={0.3} roughness={0.55} transparent={casca < 1} opacity={casca} /></mesh>
        {[-0.95, 0.95].map((z) => <mesh key={z} position={[0.2, 0.64, z]}><boxGeometry args={[3.2, 0.62, 0.04]} /><meshStandardMaterial color="#cfa327" metalness={0.3} roughness={0.6} transparent={casca < 1} opacity={casca * 0.92} /></mesh>)}
        {/* grade de ventilação e painel de controle */}
        <mesh position={[1.82, 0.66, 0]}><boxGeometry args={[0.04, 0.56, 1.7]} /><meshStandardMaterial color="#222" transparent={casca < 1} opacity={casca} /></mesh>
        <mesh position={[-1.55, 1.1, 0.6]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.3, 0.3, 0.5]} /><meshStandardMaterial color="#2a2d31" transparent={casca < 1} opacity={casca} /></mesh>
        <mesh position={[-1.51, 1.2, 0.6]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.02, 0.06, 0.06]} /><meshStandardMaterial color="#3dff7a" emissive="#3dff7a" emissiveIntensity={eixo > 0.9 ? 4 : 0.2} /></mesh>
      </group>}
    </group>
  );
};

// ---------- carrinho de ar (padrão) ----------
export const CarrinhoAr: React.FC<{ cor?: string }> = ({ cor = '#c9cfd6' }) => {
  const m = matSR();
  return (
    <group>
      <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[2.2, 0.9, 1.3]} /><meshStandardMaterial color={cor} metalness={0.3} roughness={0.55} /></mesh>
      <mesh position={[0, 1.08, 0]}><boxGeometry args={[1.6, 0.06, 1.0]} /><meshStandardMaterial color="#333" /></mesh>
      {[-0.8, 0.8].flatMap((x) => [-0.6, 0.6].map((z) => <mesh key={`${x}${z}`} position={[x, 0.18, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.18, 0.18, 0.12, 16]} /><primitive object={m.pneu} attach="material" /></mesh>))}
    </group>
  );
};

// mangueira curva entre dois pontos
export const Mangueira: React.FC<{ a: V3; b: V3; r?: number; cor?: string; brilho?: number }> = ({ a, b, r = 0.09, cor = '#1b1d20', brilho = 0 }) => {
  const geo = useMemo(() => {
    const meio = new THREE.Vector3((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.1, (a[2] + b[2]) / 2);
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), meio, new THREE.Vector3(...b)]);
    return new THREE.TubeGeometry(c, 30, r, 10, false);
  }, [a.join(), b.join(), r]);
  return <mesh geometry={geo} castShadow><meshStandardMaterial color={cor} roughness={0.7} emissive={brilho > 0 ? '#6cc0ff' : '#000'} emissiveIntensity={brilho} /></mesh>;
};

// ---------- motor a jato em corte (genérico/J58), eixo em X, ~5 m ----------
export const MotorCorte: React.FC<{ g: number; rpm: number; fogo?: number; ar?: number; tubos?: number; verde?: number; esc?: number; casca?: number }> = ({ g, rpm, fogo = 0, ar = 0, tubos = 0, verde = 0, esc = 1, casca = 0.22 }) => {
  const m = matSR();
  const giro = g * rpm * 0.00035;
  const parts = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ y: (Math.random() - 0.5) * 1.3, z: (Math.random() - 0.5) * 1.3, o: Math.random() })), []);
  const estagio = (x: number, r: number, n: number, cor: string, k: number) => (
    <group key={k} position={[x, 0, 0]} rotation={[giro * (k % 2 ? 1 : 1), 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r * 0.35, r * 0.35, 0.08, 20]} /><primitive object={m.metal} attach="material" /></mesh>
      {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return <mesh key={i} position={[0, Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66]} rotation={[a, 0.5, 0]}><boxGeometry args={[0.05, r * 0.62, 0.16]} /><meshStandardMaterial color={cor} metalness={0.85} roughness={0.25} /></mesh>; })}
    </group>
  );
  return (
    <group scale={esc}>
      {/* carcaça transparente */}
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.95, 0.95, 6.2, 48, 1, true]} /><meshPhysicalMaterial color="#9fb3c8" metalness={0.2} roughness={0.15} transparent opacity={casca} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {/* eixo central */}
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 6, 16]} /><primitive object={m.metal} attach="material" /></mesh>
      {/* cone de entrada */}
      <mesh position={[3.1, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.3, 0.7, 24]} /><primitive object={m.titanio} attach="material" /></mesh>
      {/* compressor: 9 estágios que vão afinando */}
      {Array.from({ length: 9 }, (_, i) => estagio(2.6 - i * 0.28, 0.92 - i * 0.035, 22 - i, '#c9d3de', i))}
      {/* câmara de combustão */}
      <mesh position={[-0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.55, 0.16, 12, 32]} /><meshStandardMaterial color="#4a4038" metalness={0.7} roughness={0.4} emissive={verde > 0 ? '#2bff6a' : '#ff6a1a'} emissiveIntensity={verde > 0 ? 5 * verde : 3 * fogo} /></mesh>
      {/* turbina: 2 estágios, tom bronze */}
      {[0, 1].map((i) => estagio(-1.05 - i * 0.3, 0.85, 28, '#b08a5a', 20 + i))}
      {/* pós-combustor */}
      <mesh position={[-2.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.8, 0.85, 1.5, 32, 1, true]} /><meshStandardMaterial color="#3a302a" metalness={0.7} roughness={0.45} side={THREE.DoubleSide} /></mesh>
      {/* tubos de sangria (J58): do compressor direto para o pós-combustor */}
      {tubos > 0 && Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <mesh key={'t' + i} position={[0.3, Math.cos(a) * 1.08, Math.sin(a) * 1.08]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 3.6, 10]} /><meshStandardMaterial color="#6cc0ff" emissive="#6cc0ff" emissiveIntensity={1.4 * tubos} transparent opacity={tubos} /></mesh>; })}
      {/* partículas de ar entrando */}
      {ar > 0 && parts.map((p, i) => { const x = 3.6 - (((p.o + g * 0.012 * (0.4 + rpm / 4000)) % 1) * 7.2); const quente = x < -0.3; return <mesh key={'p' + i} position={[x, p.y * (x > 2.6 ? 1 : 0.6), p.z * (x > 2.6 ? 1 : 0.6)]}><sphereGeometry args={[0.035, 6, 4]} /><meshBasicMaterial color={quente ? (verde > 0 ? '#5dff8a' : '#ffa04a') : '#8fd0ff'} transparent opacity={ar * (quente ? fogo + verde : 1)} /></mesh>; })}
      {(fogo > 0 || verde > 0) && <pointLight position={[-0.4, 0, 0]} color={verde > 0 ? '#3dff7a' : '#ff8a3a'} intensity={30 * Math.max(fogo, verde)} distance={8} />}
    </group>
  );
};

// ---------- rampa à noite (concreto, hangar, holofotes) ----------
const texConcreto = (() => {
  let cache: THREE.CanvasTexture | null = null;
  return () => {
    if (cache) return cache;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d')!;
    x.fillStyle = '#5b5e62'; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 30000; i++) { const v = 70 + Math.random() * 40; x.fillStyle = `rgba(${v},${v},${v + 2},0.35)`; x.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(25,24,22,${0.05 + Math.random() * 0.1})`; x.beginPath(); x.ellipse(Math.random() * 1024, Math.random() * 1024, 20 + Math.random() * 90, 10 + Math.random() * 50, Math.random() * 3, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(20,20,20,0.7)'; x.lineWidth = 3; x.strokeRect(0, 0, 1024, 1024);
    cache = new THREE.CanvasTexture(c); cache.wrapS = cache.wrapT = THREE.RepeatWrapping; cache.repeat.set(40, 40); cache.colorSpace = THREE.SRGBColorSpace; cache.anisotropy = 8;
    return cache;
  };
})();
export const Rampa: React.FC<{ dia?: boolean }> = ({ dia }) => {
  const ceu = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { d: { value: dia ? 1 : 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float d; varying vec3 vP; void main(){ float y = vP.y; vec3 n = mix(vec3(0.09,0.11,0.16), vec3(0.01,0.015,0.03), smoothstep(0.,0.5,y)); vec3 dd = mix(vec3(0.95,0.72,0.5), vec3(0.25,0.42,0.68), smoothstep(0.,0.45,y)); gl_FragColor = vec4(mix(n, dd, d),1.); }',
  }), [dia]);
  const tex = texConcreto();
  return (
    <group>
      <mesh scale={3000} material={ceu}><sphereGeometry args={[1, 32, 16]} /></mesh>
      <fog attach="fog" args={[dia ? '#8a8078' : '#0b0f16', 60, dia ? 900 : 420]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2000, 2000]} /><meshStandardMaterial map={tex} roughness={0.78} metalness={0.05} color={dia ? '#d8d4cc' : '#8a8e94'} /></mesh>
      {/* faixa amarela de taxi */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 9]}><planeGeometry args={[400, 0.25]} /><meshStandardMaterial color="#d6a623" roughness={0.6} /></mesh>
      {/* hangar ao fundo */}
      <group position={[-6, 0, -70]}>
        <mesh position={[0, 9, 0]} receiveShadow><boxGeometry args={[90, 20, 30]} /><meshStandardMaterial color="#20262d" roughness={0.95} /></mesh>
        <mesh position={[0, 7, 15.05]}><planeGeometry args={[60, 15]} /><meshStandardMaterial color="#3a3226" emissive="#ffcf86" emissiveIntensity={dia ? 0.05 : 0.16} /></mesh>
        {[-24, -8, 8, 24].map((x) => <mesh key={x} position={[x, 16, 15.4]}><sphereGeometry args={[0.6, 10, 8]} /><meshStandardMaterial color="#fff" emissive="#ffe2b0" emissiveIntensity={6} /></mesh>)}
      </group>
      {/* torres de luz */}
      {[[-34, 22], [30, 26], [40, -20]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 7, 0]}><cylinderGeometry args={[0.15, 0.2, 14, 8]} /><meshStandardMaterial color="#555" /></mesh>
        <mesh position={[0, 14.2, 0]}><boxGeometry args={[1.6, 0.6, 0.6]} /><meshStandardMaterial color="#fff" emissive="#fff2d0" emissiveIntensity={dia ? 0.3 : 6} /></mesh>
      </group>)}
      <hemisphereLight args={[dia ? '#bcd0ea' : '#3a4a66', '#2a241e', dia ? 1.0 : 0.35]} />
      <spotLight position={[-34, 14, 22]} angle={0.7} penumbra={0.8} intensity={dia ? 0 : 1500} decay={1.6} color="#ffe6c0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <spotLight position={[30, 14, 26]} angle={0.7} penumbra={0.8} intensity={dia ? 0 : 800} decay={1.6} color="#d8e6ff" />
      <spotLight position={[-6, 15, -18]} angle={0.8} penumbra={1} intensity={dia ? 0 : 420} decay={1.6} color="#ffcf86" />
      {dia && <directionalLight position={[-80, 60, 60]} intensity={2.6} color="#ffe3c4" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={300} shadow-bias={-0.0004} />}
    </group>
  );
};

// ---------- céu de altitude (dia, curvatura, chão de nuvens) ----------
export const CeuAlto: React.FC = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float y = vP.y; vec3 c = mix(vec3(0.7,0.8,0.92), vec3(0.1,0.2,0.45), smoothstep(-0.08,0.08,y)); c = mix(c, vec3(0.01,0.015,0.05), smoothstep(0.08,0.5,y)); float s = pow(max(0., dot(vP, normalize(vec3(0.6,0.3,-0.7)))), 300.); c += vec3(1.)*s*3.; gl_FragColor = vec4(c,1.); }',
  }), []);
  return (
    <group>
      <mesh scale={6000} material={mat}><sphereGeometry args={[1, 32, 16]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1200, 0]}><planeGeometry args={[40000, 40000]} /><meshStandardMaterial color="#c9d6e6" roughness={1} /></mesh>
      <fog attach="fog" args={['#9fb2c8', 2000, 12000]} />
      <hemisphereLight args={['#9ec2ff', '#c8d4e2', 0.8]} />
      <directionalLight position={[60, 30, -70]} intensity={3.4} color="#fff4e2" />
    </group>
  );
};
