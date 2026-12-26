import { useEffect, useImperativeHandle, useMemo, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { SARTHAK_AVATAR_CONFIG } from './sarthakAvatarConfig';

export interface SarthakRigRefs {
  root: THREE.Group | null;
  hips: THREE.Group | null;
  torso: THREE.Group | null;
  head: THREE.Group | null;
  eyelidL: THREE.Mesh | null;
  eyelidR: THREE.Mesh | null;
  rightUpperArm: THREE.Group | null;
  rightForearm: THREE.Group | null;
  leftUpperArm: THREE.Group | null;
  leftForearm: THREE.Group | null;
  rightThigh: THREE.Group | null;
  rightShin: THREE.Group | null;
  leftThigh: THREE.Group | null;
  leftShin: THREE.Group | null;
}

/**
 * Generates a crisp 4-band toon gradient map so standard lights carve
 * polished Clash-of-Clans-inspired cel highlights across skin, hair & fabrics.
 */
function createToonGradientTexture(): THREE.DataTexture {
  const data = new Uint8Array([
    82, 82, 92, 255,
    138, 138, 148, 255,
    206, 206, 212, 255,
    255, 252, 246, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Stylized 3D Toon procedural representation of Sarthak modeled directly from
 * his supplied portrait references:
 * - Voluminous wavy black hair sweeping across top & forehead
 * - Signature smoky-translucent rectangular eyeglasses over dark eyebrows
 * - Trimmed moustache & chin/jaw beard over warm olive skin
 * - Midnight-slate zip developer jacket with subtle burnt-orange accent & kalava wrist cord
 *
 * (Temporary procedural rig until an optional custom rigged .glb is assigned in sarthakAvatarConfig.ts)
 */
export const SarthakToonModel = forwardRef<SarthakRigRefs, { opacity?: number }>(
  function SarthakToonModel(_, ref) {
    const root = useRef<THREE.Group>(null);
    const hips = useRef<THREE.Group>(null);
    const torso = useRef<THREE.Group>(null);
    const head = useRef<THREE.Group>(null);
    const eyelidL = useRef<THREE.Mesh>(null);
    const eyelidR = useRef<THREE.Mesh>(null);
    const rightUpperArm = useRef<THREE.Group>(null);
    const rightForearm = useRef<THREE.Group>(null);
    const leftUpperArm = useRef<THREE.Group>(null);
    const leftForearm = useRef<THREE.Group>(null);
    const rightThigh = useRef<THREE.Group>(null);
    const rightShin = useRef<THREE.Group>(null);
    const leftThigh = useRef<THREE.Group>(null);
    const leftShin = useRef<THREE.Group>(null);

    useImperativeHandle(ref, () => ({
      root: root.current,
      hips: hips.current,
      torso: torso.current,
      head: head.current,
      eyelidL: eyelidL.current,
      eyelidR: eyelidR.current,
      rightUpperArm: rightUpperArm.current,
      rightForearm: rightForearm.current,
      leftUpperArm: leftUpperArm.current,
      leftForearm: leftForearm.current,
      rightThigh: rightThigh.current,
      rightShin: rightShin.current,
      leftThigh: leftThigh.current,
      leftShin: leftShin.current,
    }));

    const resources = useMemo(() => {
      const grad = createToonGradientTexture();
      const pal = SARTHAK_AVATAR_CONFIG.palette;

      const skin = new THREE.MeshToonMaterial({ color: pal.skinBase, gradientMap: grad });
      const hair = new THREE.MeshToonMaterial({ color: pal.hairBlack, gradientMap: grad });
      const beard = new THREE.MeshToonMaterial({ color: '#17171b', gradientMap: grad });
      const jacket = new THREE.MeshToonMaterial({ color: pal.jacketMidnight, gradientMap: grad });
      const innerTee = new THREE.MeshToonMaterial({ color: pal.innerTee, gradientMap: grad });
      const orange = new THREE.MeshToonMaterial({
        color: pal.burntOrangeAccent,
        emissive: pal.burntOrangeAccent,
        emissiveIntensity: 0.25,
        gradientMap: grad,
      });
      const trousers = new THREE.MeshToonMaterial({ color: pal.trousersSlate, gradientMap: grad });
      const shoeMat = new THREE.MeshToonMaterial({ color: pal.shoesCharcoal, gradientMap: grad });
      const soleMat = new THREE.MeshToonMaterial({ color: pal.shoesSole, gradientMap: grad });
      const white = new THREE.MeshBasicMaterial({ color: '#f7f4ee' });
      const iris = new THREE.MeshBasicMaterial({ color: pal.eyeBrown });
      const glasses = new THREE.MeshStandardMaterial({
        color: pal.glassesFrame,
        roughness: 0.25,
        metalness: 0.25,
        transparent: true,
        opacity: 0.84,
      });
      const lens = new THREE.MeshPhysicalMaterial({
        color: '#dbe8f5',
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
      });
      const wristCord = new THREE.MeshToonMaterial({
        color: pal.wristThreadOrange,
        gradientMap: grad,
      });

      return {
        grad,
        mats: {
          skin,
          hair,
          beard,
          jacket,
          innerTee,
          orange,
          trousers,
          shoeMat,
          soleMat,
          white,
          iris,
          glasses,
          lens,
          wristCord,
        },
      };
    }, []);

    useEffect(() => {
      return () => {
        resources.grad.dispose();
        for (const m of Object.values(resources.mats)) {
          m.dispose();
        }
      };
    }, [resources]);

    const { mats } = resources;

    // Hair clusters shaped to match Sarthak's signature wavy top volume & brow sweep
    const hairClusters: Array<{ pos: [number, number, number]; scale: [number, number, number]; rot?: [number, number, number] }> = [
      { pos: [0, 0.135, -0.015], scale: [1.12, 0.72, 1.15] },
      { pos: [-0.075, 0.125, 0.055], scale: [0.68, 0.45, 0.65], rot: [0.22, 0.2, 0.35] },
      { pos: [0.075, 0.13, 0.055], scale: [0.7, 0.46, 0.68], rot: [0.2, -0.25, -0.3] },
      { pos: [0.01, 0.13, 0.085], scale: [0.72, 0.36, 0.56], rot: [0.35, 0.12, -0.15] },
      { pos: [-0.115, 0.06, -0.01], scale: [0.38, 0.58, 0.85] },
      { pos: [0.115, 0.06, -0.01], scale: [0.38, 0.58, 0.85] },
      { pos: [0, 0.04, -0.105], scale: [0.95, 0.82, 0.46] },
    ];

    return (
      <group ref={root} name="sarthak-toon-host">
        {/* Pelvis / Hip Pivot at y = 0.86 */}
        <group ref={hips} position={[0, 0.86, 0]}>
          <mesh material={mats.trousers} castShadow>
            <boxGeometry args={[0.29, 0.13, 0.19]} />
          </mesh>

          {/* ── UPPER BODY / TORSO ──────────────────────────────────── */}
          <group ref={torso} position={[0, 0.07, 0]}>
            {/* Midnight-Slate Casual Zip Hoodie / Jacket */}
            <mesh position={[0, 0.24, 0]} material={mats.jacket} castShadow>
              <boxGeometry args={[0.36, 0.48, 0.22]} />
            </mesh>
            {/* Front Inner Charcoal Crew-Neck Tee Reveal */}
            <mesh position={[0, 0.26, 0.104]} material={mats.innerTee}>
              <boxGeometry args={[0.11, 0.42, 0.025]} />
            </mesh>
            {/* Burnt-Orange Signature Vertical Zipper / Trim Details */}
            <mesh position={[-0.06, 0.24, 0.115]} material={mats.orange}>
              <boxGeometry args={[0.022, 0.44, 0.012]} />
            </mesh>
            <mesh position={[0.06, 0.24, 0.115]} material={mats.orange}>
              <boxGeometry args={[0.022, 0.44, 0.012]} />
            </mesh>
            <mesh position={[0.11, 0.35, 0.116]} material={mats.orange}>
              <boxGeometry args={[0.055, 0.024, 0.012]} />
            </mesh>
            {/* Jacket Hood Collar at Back */}
            <mesh position={[0, 0.46, -0.075]} rotation={[0.25, 0, 0]} material={mats.jacket} castShadow>
              <boxGeometry args={[0.31, 0.14, 0.14]} />
            </mesh>

            {/* Neck */}
            <mesh position={[0, 0.52, 0.01]} material={mats.skin} castShadow>
              <cylinderGeometry args={[0.058, 0.065, 0.12, 12]} />
            </mesh>

            {/* ── HEAD & PORTRAIT FEATURES ───────────────────────────── */}
            <group ref={head} position={[0, 0.67, 0.01]}>
              {/* Sculpted Oval Toon Cranium & Jaw */}
              <mesh position={[0, 0.02, 0]} material={mats.skin} castShadow>
                <sphereGeometry args={[0.135, 20, 18]} />
              </mesh>
              <mesh position={[0, -0.055, 0.018]} material={mats.skin} castShadow>
                <sphereGeometry args={[0.112, 16, 14]} />
              </mesh>

              {/* Ears */}
              <mesh position={[-0.136, -0.01, -0.01]} material={mats.skin}>
                <sphereGeometry args={[0.028, 10, 10]} />
              </mesh>
              <mesh position={[0.136, -0.01, -0.01]} material={mats.skin}>
                <sphereGeometry args={[0.028, 10, 10]} />
              </mesh>

              {/* Voluminous Wavy Curly Dark Hair Clusters */}
              {hairClusters.map((hc, idx) => (
                <mesh
                  key={idx}
                  position={hc.pos}
                  scale={hc.scale}
                  rotation={hc.rot}
                  material={mats.hair}
                  castShadow
                >
                  <sphereGeometry args={[0.12, 12, 10]} />
                </mesh>
              ))}

              {/* Expressive Dark Eyebrows */}
              <mesh position={[-0.048, 0.048, 0.126]} rotation={[0, 0, 0.08]} material={mats.beard}>
                <boxGeometry args={[0.046, 0.014, 0.015]} />
              </mesh>
              <mesh position={[0.048, 0.048, 0.126]} rotation={[0, 0, -0.08]} material={mats.beard}>
                <boxGeometry args={[0.046, 0.014, 0.015]} />
              </mesh>

              {/* Warm Eyes + Blinking Eyelids */}
              {[-0.046, 0.046].map((ex, i) => (
                <group key={i} position={[ex, 0.018, 0.118]}>
                  <mesh material={mats.white}>
                    <sphereGeometry args={[0.021, 10, 10]} />
                  </mesh>
                  <mesh position={[0, 0, 0.012]} material={mats.iris}>
                    <sphereGeometry args={[0.013, 10, 10]} />
                  </mesh>
                  <mesh position={[0.004, 0.005, 0.023]} material={mats.white}>
                    <sphereGeometry args={[0.004, 6, 6]} />
                  </mesh>
                  <mesh
                    ref={i === 0 ? eyelidL : eyelidR}
                    position={[0, 0.015, 0.01]}
                    scale={[1, 0.05, 1]}
                    material={mats.skin}
                  >
                    <sphereGeometry args={[0.023, 10, 8]} />
                  </mesh>
                </group>
              ))}

              {/* Signature Clear/Smoky Rectangular Eyeglasses Frame */}
              <group position={[0, 0.018, 0.145]}>
                {/* Left & Right Rectangular Frame Rims (Hollow-style perimeter bars) */}
                {[-0.048, 0.048].map((fx, i) => (
                  <group key={i} position={[fx, 0, 0]}>
                    <mesh material={mats.lens}>
                      <planeGeometry args={[0.062, 0.044]} />
                    </mesh>
                    {/* Top bar */}
                    <mesh position={[0, 0.023, 0]} material={mats.glasses}>
                      <boxGeometry args={[0.068, 0.008, 0.009]} />
                    </mesh>
                    {/* Bottom bar */}
                    <mesh position={[0, -0.023, 0]} material={mats.glasses}>
                      <boxGeometry args={[0.064, 0.007, 0.009]} />
                    </mesh>
                    {/* Outer & Inner vertical bars */}
                    <mesh position={[i === 0 ? -0.032 : 0.032, 0, 0]} material={mats.glasses}>
                      <boxGeometry args={[0.008, 0.05, 0.009]} />
                    </mesh>
                    <mesh position={[i === 0 ? 0.032 : -0.032, 0, 0]} material={mats.glasses}>
                      <boxGeometry args={[0.007, 0.05, 0.009]} />
                    </mesh>
                  </group>
                ))}
                {/* Center Nose Bridge + Side Temples back to ears */}
                <mesh position={[0, 0.014, 0]} material={mats.glasses}>
                  <boxGeometry args={[0.032, 0.008, 0.009]} />
                </mesh>
                <mesh position={[-0.105, 0.012, -0.068]} material={mats.glasses}>
                  <boxGeometry args={[0.008, 0.008, 0.14]} />
                </mesh>
                <mesh position={[0.105, 0.012, -0.068]} material={mats.glasses}>
                  <boxGeometry args={[0.008, 0.008, 0.14]} />
                </mesh>
              </group>

              {/* Sculpted Nose */}
              <mesh position={[0, -0.014, 0.132]} rotation={[0.15, 0, 0]} material={mats.skin}>
                <boxGeometry args={[0.025, 0.038, 0.032]} />
              </mesh>

              {/* Trimmed Moustache & Jaw/Chin Beard (Portrait-accurate silhouette) */}
              <mesh position={[-0.022, -0.048, 0.122]} rotation={[0, 0, 0.16]} material={mats.beard}>
                <boxGeometry args={[0.042, 0.015, 0.02]} />
              </mesh>
              <mesh position={[0.022, -0.048, 0.122]} rotation={[0, 0, -0.16]} material={mats.beard}>
                <boxGeometry args={[0.042, 0.015, 0.02]} />
              </mesh>
              {/* Chin beard patch & side jawline trim */}
              <mesh position={[0, -0.102, 0.072]} material={mats.beard}>
                <sphereGeometry args={[0.072, 14, 12]} />
              </mesh>
              <mesh position={[-0.088, -0.068, 0.035]} rotation={[0, 0, 0.3]} material={mats.beard}>
                <boxGeometry args={[0.032, 0.088, 0.072]} />
              </mesh>
              <mesh position={[0.088, -0.068, 0.035]} rotation={[0, 0, -0.3]} material={mats.beard}>
                <boxGeometry args={[0.032, 0.088, 0.072]} />
              </mesh>

              {/* Confident Warm Smile */}
              <mesh position={[0, -0.072, 0.118]} material={mats.white}>
                <boxGeometry args={[0.046, 0.012, 0.014]} />
              </mesh>
            </group>

            {/* ── LEFT ARM (Stage Right, wearing signature wrist cord) ── */}
            <group ref={leftUpperArm} position={[-0.22, 0.43, 0]}>
              <mesh position={[0, -0.12, 0]} material={mats.jacket} castShadow>
                <cylinderGeometry args={[0.056, 0.048, 0.25, 10]} />
              </mesh>
              <group ref={leftForearm} position={[0, -0.25, 0]}>
                <mesh position={[0, -0.11, 0]} material={mats.jacket} castShadow>
                  <cylinderGeometry args={[0.046, 0.04, 0.23, 10]} />
                </mesh>
                {/* Wrist cuff + Kalava orange/amber cord */}
                <mesh position={[0, -0.215, 0]} material={mats.wristCord}>
                  <cylinderGeometry args={[0.043, 0.043, 0.025, 10]} />
                </mesh>
                <mesh position={[0, -0.26, 0]} material={mats.skin} castShadow>
                  <sphereGeometry args={[0.044, 10, 10]} />
                </mesh>
              </group>
            </group>

            {/* ── RIGHT ARM (Stage Left, Primary Wave & Pointing Arm) ── */}
            <group ref={rightUpperArm} position={[0.22, 0.43, 0]}>
              <mesh position={[0, -0.12, 0]} material={mats.jacket} castShadow>
                <cylinderGeometry args={[0.056, 0.048, 0.25, 10]} />
              </mesh>
              <group ref={rightForearm} position={[0, -0.25, 0]}>
                <mesh position={[0, -0.11, 0]} material={mats.jacket} castShadow>
                  <cylinderGeometry args={[0.046, 0.04, 0.23, 10]} />
                </mesh>
                <mesh position={[0, -0.215, 0]} material={mats.orange}>
                  <cylinderGeometry args={[0.042, 0.042, 0.022, 10]} />
                </mesh>
                {/* Hand + Thumb silhouette for clean wave/point */}
                <group position={[0, -0.265, 0]}>
                  <mesh material={mats.skin} castShadow>
                    <boxGeometry args={[0.052, 0.088, 0.036]} />
                  </mesh>
                  <mesh position={[0.028, 0.01, 0.012]} rotation={[0, 0, -0.45]} material={mats.skin}>
                    <boxGeometry args={[0.02, 0.045, 0.02]} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>

          {/* ── LEGS (Neutral Slate Trousers + Dark Sneakers) ───────── */}
          <group ref={leftThigh} position={[-0.085, -0.05, 0]}>
            <mesh position={[0, -0.18, 0]} material={mats.trousers} castShadow>
              <cylinderGeometry args={[0.068, 0.056, 0.38, 10]} />
            </mesh>
            <group ref={leftShin} position={[0, -0.38, 0]}>
              <mesh position={[0, -0.18, 0]} material={mats.trousers} castShadow>
                <cylinderGeometry args={[0.054, 0.044, 0.36, 10]} />
              </mesh>
              <mesh position={[0, -0.38, 0.035]} material={mats.shoeMat} castShadow>
                <boxGeometry args={[0.095, 0.065, 0.19]} />
              </mesh>
              <mesh position={[0, -0.415, 0.035]} material={mats.soleMat}>
                <boxGeometry args={[0.102, 0.025, 0.2]} />
              </mesh>
            </group>
          </group>

          <group ref={rightThigh} position={[0.085, -0.05, 0]}>
            <mesh position={[0, -0.18, 0]} material={mats.trousers} castShadow>
              <cylinderGeometry args={[0.068, 0.056, 0.38, 10]} />
            </mesh>
            <group ref={rightShin} position={[0, -0.38, 0]}>
              <mesh position={[0, -0.18, 0]} material={mats.trousers} castShadow>
                <cylinderGeometry args={[0.054, 0.044, 0.36, 10]} />
              </mesh>
              <mesh position={[0, -0.38, 0.035]} material={mats.shoeMat} castShadow>
                <boxGeometry args={[0.095, 0.065, 0.19]} />
              </mesh>
              <mesh position={[0, -0.415, 0.035]} material={mats.soleMat}>
                <boxGeometry args={[0.102, 0.025, 0.2]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    );
  }
);
