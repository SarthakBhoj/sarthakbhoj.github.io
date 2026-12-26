import * as THREE from 'three';

export type VoxelMaterialKey =
  | 'graphiteBasalt'
  | 'slateStone'
  | 'sandstone'
  | 'steelPanel'
  | 'roadCobble'
  | 'roadAccent'
  | 'woodTimber'
  | 'darkFoliage'
  | 'lanternEmissive'
  | 'windowWarm'
  | 'windowCool'
  | 'waterSurface';

/**
 * Generates a deterministic 16x16 pixel-art CanvasTexture with NearestFilter
 * so every voxel block has tactile indie craft without external PNGs.
 */
function makePixelBlockTexture(
  baseHex: string,
  variance: number,
  pattern: 'stone' | 'brick' | 'metal' | 'cobble' | 'wood' | 'leaves' | 'sand' | 'glow',
  seedOffset: number
): THREE.CanvasTexture {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(baseHex);
  const br = Math.round(base.r * 255);
  const bg = Math.round(base.g * 255);
  const bb = Math.round(base.b * 255);

  const hash = (x: number, y: number) => {
    const n = Math.sin((x + seedOffset * 13) * 127.1 + (y + seedOffset * 7) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let delta = (hash(x, y) - 0.5) * variance * 255;

      if (pattern === 'brick') {
        const mortar = y === 0 || y === 8 || (y < 8 ? x === 0 || x === 8 : x === 4 || x === 12);
        if (mortar) delta -= 22;
      } else if (pattern === 'metal') {
        if (x === 0 || y === 0 || x === 15 || y === 15) delta -= 18;
        if (x === 4 || x === 11) delta += 10;
      } else if (pattern === 'cobble') {
        if ((x % 5 === 0 || y % 5 === 0) && hash(x, y) > 0.25) delta -= 18;
      } else if (pattern === 'wood') {
        const plank = y === 0 || y === 5 || y === 10 || y === 15;
        delta += Math.sin(x * 0.55 + y * 2) * 8;
        if (plank) delta -= 24;
      } else if (pattern === 'leaves') {
        if (hash(x, y) > 0.65) delta += 18;
        if (hash(x + 3, y + 5) < 0.2) delta -= 22;
      } else if (pattern === 'stone' || pattern === 'sand') {
        if (x === 0 || y === 0) delta += 8;
        if (x === 15 || y === 15) delta -= 10;
      } else if (pattern === 'glow') {
        const dx = Math.abs(x - 7.5);
        const dy = Math.abs(y - 7.5);
        if (Math.max(dx, dy) > 5.5) delta -= 35;
        else delta += 20;
      }

      const r = Math.max(0, Math.min(255, Math.round(br + delta)));
      const g = Math.max(0, Math.min(255, Math.round(bg + delta)));
      const b = Math.max(0, Math.min(255, Math.round(bb + delta)));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type VoxelMaterialMap = Record<VoxelMaterialKey, THREE.MeshStandardMaterial>;

let cachedVoxelMaterials: VoxelMaterialMap | null = null;
const cachedTextures: THREE.CanvasTexture[] = [];

export function getVoxelMaterials(): VoxelMaterialMap {
  if (cachedVoxelMaterials) return cachedVoxelMaterials;

  // Calibrated Dark-But-Readable Palette:
  // Ground sits at readable mid-charcoal (~4.5% linear), walkable roads noticeably lighter (~11.5% linear),
  // architectural walls darker rich slate/graphite so paths & edges read crisply without brightening into day.
  const texGraphite = makePixelBlockTexture('#2c3d4f', 0.08, 'brick', 1);
  const texSlate = makePixelBlockTexture('#233242', 0.1, 'stone', 2);
  const texSand = makePixelBlockTexture('#D9C9A9', 0.09, 'sand', 3);
  const texSteel = makePixelBlockTexture('#4f6478', 0.09, 'metal', 4);
  const texCobble = makePixelBlockTexture('#4d6278', 0.11, 'cobble', 5);
  const texOrange = makePixelBlockTexture('#E88745', 0.08, 'metal', 6);
  const texWood = makePixelBlockTexture('#7a573e', 0.1, 'wood', 7);
  const texLeaves = makePixelBlockTexture('#244340', 0.12, 'leaves', 8);
  const texLantern = makePixelBlockTexture('#E88745', 0.1, 'glow', 9);
  const texWinWarm = makePixelBlockTexture('#f0c689', 0.08, 'glow', 10);
  const texWinCool = makePixelBlockTexture('#6c97bd', 0.08, 'glow', 11);

  cachedTextures.push(
    texGraphite,
    texSlate,
    texSand,
    texSteel,
    texCobble,
    texOrange,
    texWood,
    texLeaves,
    texLantern,
    texWinWarm,
    texWinCool
  );

  cachedVoxelMaterials = {
    graphiteBasalt: new THREE.MeshStandardMaterial({
      map: texGraphite,
      roughness: 0.88,
      metalness: 0.06,
    }),
    slateStone: new THREE.MeshStandardMaterial({
      map: texSlate,
      roughness: 0.84,
      metalness: 0.1,
    }),
    sandstone: new THREE.MeshStandardMaterial({
      map: texSand,
      roughness: 0.86,
      metalness: 0.04,
    }),
    steelPanel: new THREE.MeshStandardMaterial({
      map: texSteel,
      roughness: 0.5,
      metalness: 0.42,
    }),
    roadCobble: new THREE.MeshStandardMaterial({
      map: texCobble,
      roughness: 0.9,
      metalness: 0.05,
    }),
    roadAccent: new THREE.MeshStandardMaterial({
      map: texOrange,
      color: '#E88745',
      emissive: '#E88745',
      emissiveIntensity: 0.45,
      roughness: 0.48,
      metalness: 0.22,
    }),
    woodTimber: new THREE.MeshStandardMaterial({
      map: texWood,
      roughness: 0.86,
      metalness: 0.04,
    }),
    darkFoliage: new THREE.MeshStandardMaterial({
      map: texLeaves,
      roughness: 0.9,
      metalness: 0.02,
    }),
    lanternEmissive: new THREE.MeshStandardMaterial({
      map: texLantern,
      color: '#E88745',
      emissive: '#E88745',
      emissiveIntensity: 1.45,
      roughness: 0.3,
    }),
    windowWarm: new THREE.MeshStandardMaterial({
      map: texWinWarm,
      color: '#f2cb91',
      emissive: '#E88745',
      emissiveIntensity: 0.72,
      roughness: 0.25,
    }),
    windowCool: new THREE.MeshStandardMaterial({
      map: texWinCool,
      color: '#73a0c7',
      emissive: '#4d7aa3',
      emissiveIntensity: 0.42,
      roughness: 0.25,
    }),
    waterSurface: new THREE.MeshStandardMaterial({
      color: '#13314a',
      emissive: '#173854',
      emissiveIntensity: 0.36,
      roughness: 0.16,
      metalness: 0.52,
      transparent: true,
      opacity: 0.88,
    }),
  };

  return cachedVoxelMaterials;
}

export function disposeVoxelMaterials(): void {
  if (!cachedVoxelMaterials) return;
  for (const mat of Object.values(cachedVoxelMaterials)) {
    mat.dispose();
  }
  for (const tex of cachedTextures) {
    tex.dispose();
  }
  cachedTextures.length = 0;
  cachedVoxelMaterials = null;
}
