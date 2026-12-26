import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { getStudioMaterials } from '../../materials';
import { useWorldStore } from '../../systems/useWorldStore';
import { Chair } from './Chair';
import { Desk } from './Desk';
import { Monitor } from './Monitor';
import { WorkstationInteraction } from './WorkstationInteraction';

/**
 * Modular 3D programming laboratory scene for Sector 03 — DSA Workstation.
 */
export function DSAWorkstationScene() {
  const mat = useMemo(() => getStudioMaterials(), []);
  const exitNear = useWorldStore((s) => s.workstationExitNearby);
  const seated = useWorldStore((s) => s.seatedState !== 'standing');

  return (
    <group name="dsa-workstation-interior">
      {/* Warm architectural concrete daylight outside window */}
      <color attach="background" args={['#1a1c20']} />
      <fog attach="fog" args={['#1a1c20', 18, 46]} />

      {/* Controlled contrast lighting: bright daylight on left window, darker screen wall */}
      <hemisphereLight args={['#f5ede0', '#24262b', 0.85]} />
      <directionalLight
        position={[-16, 12, 6]}
        intensity={1.7}
        color="#fff0d8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-1.1, 1.65, -4.1]} intensity={1.4} distance={5.5} color="#ffd7a8" />

      {/* Concrete Stone Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={mat.groundStone}>
        <planeGeometry args={[14, 14]} />
      </mesh>
      {/* Subtle Under-Desk Rug / Zone Mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -3.2]} receiveShadow material={mat.concreteDark}>
        <planeGeometry args={[4.8, 3.6]} />
      </mesh>

      {/* North Screen Backdrop Wall (Dark Graphite for Monitor Readability) */}
      <mesh position={[0, 2.6, -6.6]} receiveShadow material={mat.concreteDark}>
        <boxGeometry args={[14, 5.2, 0.6]} />
      </mesh>
      {/* Wall-Mounted Architectural Schematic Frame behind monitors */}
      <mesh position={[0, 3.15, -6.24]} material={mat.graphite}>
        <boxGeometry args={[3.4, 1.35, 0.08]} />
      </mesh>
      <mesh position={[-1.55, 3.15, -6.18]} material={mat.accentOrange}>
        <boxGeometry args={[0.12, 1.35, 0.05]} />
      </mesh>

      {/* West Wall — Large Architectural Picture Window + Exterior Concrete Fin */}
      <mesh position={[-6.6, 0.55, 0]} receiveShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.6, 1.1, 14]} />
      </mesh>
      <mesh position={[-6.6, 4.55, 0]} receiveShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.6, 1.3, 14]} />
      </mesh>
      <mesh position={[-6.6, 2.5, -5.2]} material={mat.concreteIvory}>
        <boxGeometry args={[0.6, 2.9, 3.6]} />
      </mesh>
      <mesh position={[-6.6, 2.5, 5.2]} material={mat.concreteIvory}>
        <boxGeometry args={[0.6, 2.9, 3.6]} />
      </mesh>
      <mesh position={[-6.55, 2.5, 0]} material={mat.glassDark}>
        <boxGeometry args={[0.08, 2.8, 6.8]} />
      </mesh>
      {/* Exterior sunlit concrete wall visible through window */}
      <mesh position={[-10.5, 2.6, 0]} receiveShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.8, 7.5, 16]} />
      </mesh>
      <mesh position={[-9.9, 2.6, -1.8]} material={mat.accentOrange}>
        <boxGeometry args={[0.22, 6.8, 0.45]} />
      </mesh>

      {/* East Wall — Technical Bookshelf & Framed System Diagrams */}
      <mesh position={[6.6, 2.6, 0]} receiveShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.6, 5.2, 14]} />
      </mesh>
      <group position={[5.9, 0, 0]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow material={mat.graphite}>
          <boxGeometry args={[0.85, 2.6, 4.2]} />
        </mesh>
        {[0.55, 1.15, 1.75, 2.35].map((sy, i) => (
          <group key={i} position={[-0.08, sy, 0]}>
            <mesh material={mat.concreteWarm}>
              <boxGeometry args={[0.72, 0.06, 3.9]} />
            </mesh>
            <mesh position={[0, 0.19, -0.8 + i * 0.4]} material={i === 1 ? mat.accentOrange : mat.concreteIvory}>
              <boxGeometry args={[0.42, 0.3, 0.72]} />
            </mesh>
            <mesh position={[0, 0.17, 0.9 - i * 0.2]} material={mat.concreteDark}>
              <boxGeometry args={[0.42, 0.26, 0.54]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ceiling & Recessed Skylight Strip */}
      <mesh position={[0, 5.2, 0]} material={mat.concreteDark}>
        <boxGeometry args={[14, 0.35, 14]} />
      </mesh>
      <mesh position={[-1.4, 5.0, -1.2]} material={mat.warmGlow}>
        <boxGeometry args={[4.6, 0.08, 1.4]} />
      </mesh>

      {/* South Exit Wall & Threshold */}
      <mesh position={[-4.2, 2.6, 6.6]} material={mat.concreteDark}>
        <boxGeometry args={[5.6, 5.2, 0.6]} />
      </mesh>
      <mesh position={[4.2, 2.6, 6.6]} material={mat.concreteDark}>
        <boxGeometry args={[5.6, 5.2, 0.6]} />
      </mesh>
      <mesh position={[0, 4.2, 6.6]} material={mat.graphite}>
        <boxGeometry args={[2.8, 2.0, 0.7]} />
      </mesh>
      <mesh
        position={[0, 0.025, 5.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={exitNear ? mat.accentOrangeEmissive : mat.accentOrange}
      >
        <ringGeometry args={[0.95, 1.15, 32]} />
      </mesh>
      {!seated && (
        <Html position={[0, 3.1, 6.1]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
          <div className="border border-[#d95427] bg-[#151618]/92 px-2.5 py-1 font-mono text-[9px] tracking-widest text-[#f6f3ed] uppercase">
            EXIT TO CAMPUS
          </div>
        </Html>
      )}

      {/* Main Focal Centerpiece: Desk + Monitors + Chair */}
      <Desk />
      <Monitor />
      <Chair />

      <WorkstationInteraction />
    </group>
  );
}
