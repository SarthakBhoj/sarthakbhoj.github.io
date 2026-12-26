import * as THREE from 'three';

/**
 * Generates lightweight procedural cast-concrete & architectural stone canvas
 * textures once and reuses shared materials across the entire campus for crisp
 * visual character and high laptop frame rates.
 */
function makeConcreteTexture(
  baseHex: string,
  grainDelta: number,
  tieDots: boolean,
  repeat: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle aggregate noise
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const bright = Math.random() > 0.5;
    ctx.fillStyle = bright
      ? `rgba(255,252,246,${(Math.random() * grainDelta).toFixed(3)})`
      : `rgba(20,20,22,${(Math.random() * grainDelta * 1.15).toFixed(3)})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Formwork panel seams
  ctx.strokeStyle = 'rgba(22, 23, 25, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  if (tieDots) {
    ctx.fillStyle = 'rgba(22, 23, 25, 0.22)';
    const pts = [
      [48, 64],
      [208, 64],
      [48, 192],
      [208, 192],
    ];
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface StudioMaterials {
  concreteIvory: THREE.MeshStandardMaterial;
  concreteWarm: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  groundStone: THREE.MeshStandardMaterial;
  accentOrange: THREE.MeshStandardMaterial;
  accentOrangeEmissive: THREE.MeshStandardMaterial;
  warmGlow: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  glassDark: THREE.MeshStandardMaterial;
  dispose: () => void;
}

let cachedMaterials: StudioMaterials | null = null;

export function getStudioMaterials(): StudioMaterials {
  if (cachedMaterials) return cachedMaterials;

  const ivoryTex = makeConcreteTexture('#d8d2c7', 0.045, true, 1);
  const floorTex = makeConcreteTexture('#bdb7ab', 0.04, false, 18);
  const darkTex = makeConcreteTexture('#2c2e33', 0.035, true, 1);

  const concreteIvory = new THREE.MeshStandardMaterial({
    map: ivoryTex,
    roughness: 0.88,
    metalness: 0.04,
  });

  const concreteWarm = new THREE.MeshStandardMaterial({
    color: '#c9c1b4',
    roughness: 0.86,
    metalness: 0.04,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    map: darkTex,
    roughness: 0.82,
    metalness: 0.12,
  });

  const graphite = new THREE.MeshStandardMaterial({
    color: '#191b1e',
    roughness: 0.56,
    metalness: 0.35,
  });

  const groundStone = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.94,
    metalness: 0.03,
  });

  const accentOrange = new THREE.MeshStandardMaterial({
    color: '#d95427',
    roughness: 0.42,
    metalness: 0.25,
  });

  const accentOrangeEmissive = new THREE.MeshStandardMaterial({
    color: '#d95427',
    emissive: '#d95427',
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  const warmGlow = new THREE.MeshStandardMaterial({
    color: '#fff4df',
    emissive: '#f5dfc0',
    emissiveIntensity: 1.1,
    roughness: 0.25,
  });

  const amberGlow = new THREE.MeshStandardMaterial({
    color: '#e8a258',
    emissive: '#e08b38',
    emissiveIntensity: 1.35,
    roughness: 0.3,
  });

  const glassDark = new THREE.MeshStandardMaterial({
    color: '#20262e',
    roughness: 0.14,
    metalness: 0.72,
    transparent: true,
    opacity: 0.62,
  });

  cachedMaterials = {
    concreteIvory,
    concreteWarm,
    concreteDark,
    graphite,
    groundStone,
    accentOrange,
    accentOrangeEmissive,
    warmGlow,
    amberGlow,
    glassDark,
    dispose: () => {
      ivoryTex.dispose();
      floorTex.dispose();
      darkTex.dispose();
      concreteIvory.dispose();
      concreteWarm.dispose();
      concreteDark.dispose();
      graphite.dispose();
      groundStone.dispose();
      accentOrange.dispose();
      accentOrangeEmissive.dispose();
      warmGlow.dispose();
      amberGlow.dispose();
      glassDark.dispose();
      cachedMaterials = null;
    },
  };

  return cachedMaterials;
}
