import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { HANGAR_PROJECTS, type HangarProjectId } from '../data/hangarProjects';
import { getStudioMaterials } from '../materials';
import { useWorldStore } from '../systems/useWorldStore';
import { HangarExhibit } from './HangarExhibits';

export const HANGAR_EXIT_POINT: [number, number, number] = [0, 0, 22.8];
export const HANGAR_EXIT_RADIUS = 3.8;

/**
 * Independent lazy-loaded 3D exhibition hall for Milestone 02: Project Hangar.
 * Reuses getStudioMaterials() and keeps its own local proximity sensor for the
 * 6 project installations + exit threshold without disturbing the campus world.
 */
export function ProjectHangarHall() {
  const mat = useMemo(() => getStudioMaterials(), []);
  const { camera } = useThree();
  const accum = useRef(0);
  const exitNearby = useWorldStore((s) => s.hangarExitNearby);
  const modalOpen = Boolean(useWorldStore((s) => s.activeExhibitId));

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current < 0.08) return;
    accum.current = 0;

    const state = useWorldStore.getState();
    if (state.sceneArea !== 'hangar' || state.travelPhase !== 'idle') return;

    const px = camera.position.x;
    const pz = camera.position.z;

    let closestId: HangarProjectId | null = null;
    let closestDist = Infinity;

    for (const proj of HANGAR_PROJECTS) {
      const [ix, , iz] = proj.installation.interactionPoint;
      const dist = Math.hypot(px - ix, pz - iz);
      if (dist <= proj.installation.interactionRadius && dist < closestDist) {
        closestDist = dist;
        closestId = proj.id;
      }
    }

    if (closestId !== state.nearbyExhibitId) {
      state.setNearbyExhibit(closestId);
    }

    const distExit = Math.hypot(
      px - HANGAR_EXIT_POINT[0],
      pz - HANGAR_EXIT_POINT[2]
    );
    const isNearExit = distExit <= HANGAR_EXIT_RADIUS && !closestId;
    if (isNearExit !== state.hangarExitNearby) {
      state.setHangarExitNearby(isNearExit);
    }
  });

  return (
    <group name="project-hangar-interior">
      {/* Controlled Architectural Interior Atmosphere */}
      <color attach="background" args={['#1d1f23']} />
      <fog attach="fog" args={['#1d1f23', 32, 85]} />

      {/* Warm Brutalist Gallery Lighting Rig */}
      <hemisphereLight args={['#f5ede0', '#2b2d32', 0.92]} />
      <directionalLight
        position={[14, 24, 18]}
        intensity={1.55}
        color="#fff2dd"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
      />
      <directionalLight position={[-14, 14, -18]} intensity={0.45} color="#b9c8db" />

      {/* Main Hall Concrete Floor Slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={mat.groundStone}>
        <planeGeometry args={[40, 56]} />
      </mesh>

      {/* Central Illuminated Burnt-Orange Exhibition Spine */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -2]} material={mat.graphite}>
        <planeGeometry args={[3.4, 48]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, -2]} material={mat.accentOrangeEmissive}>
        <planeGeometry args={[0.16, 46]} />
      </mesh>

      {/* Cross Walkways connecting Left and Right Exhibits */}
      {[11, -3, -17].map((rz) => (
        <mesh key={rz} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, rz]} material={mat.concreteWarm}>
          <planeGeometry args={[12.5, 2.2]} />
        </mesh>
      ))}

      {/* Hall Perimeter Brutalist Concrete Walls */}
      <mesh position={[-19.2, 5.5, 0]} receiveShadow material={mat.concreteIvory}>
        <boxGeometry args={[1.6, 11, 56]} />
      </mesh>
      <mesh position={[19.2, 5.5, 0]} receiveShadow material={mat.concreteIvory}>
        <boxGeometry args={[1.6, 11, 56]} />
      </mesh>
      <mesh position={[0, 5.5, -26.2]} receiveShadow material={mat.concreteDark}>
        <boxGeometry args={[40, 11, 1.8]} />
      </mesh>

      {/* North Focal Feature Wall with Burnt-Orange Architectural Datum */}
      <mesh position={[0, 5.6, -25.1]} material={mat.accentOrangeEmissive}>
        <boxGeometry args={[0.35, 8.6, 0.25]} />
      </mesh>

      {/* South Entrance / Exit Wall & Portal Arch */}
      <mesh position={[-11.8, 5.5, 25.8]} material={mat.concreteDark}>
        <boxGeometry args={[16, 11, 1.4]} />
      </mesh>
      <mesh position={[11.8, 5.5, 25.8]} material={mat.concreteDark}>
        <boxGeometry args={[16, 11, 1.4]} />
      </mesh>
      <mesh position={[0, 8.4, 25.8]} material={mat.graphite}>
        <boxGeometry args={[8.4, 5.2, 1.6]} />
      </mesh>
      <mesh
        position={[0, 5.75, 25.0]}
        material={exitNearby ? mat.accentOrangeEmissive : mat.accentOrange}
      >
        <boxGeometry args={[7.8, 0.28, 0.2]} />
      </mesh>

      {/* Exit Threshold Floor Ring + Label */}
      <mesh
        position={[0, 0.03, 22.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={exitNearby ? mat.accentOrangeEmissive : mat.accentOrange}
      >
        <ringGeometry args={[1.35, 1.6, 32]} />
      </mesh>
      {!modalOpen && (
        <Html position={[0, 4.4, 24.4]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
          <div className="border border-[#d95427] bg-[#151618]/92 px-3 py-1 font-mono text-[10px] tracking-widest text-[#f6f3ed] uppercase">
            EXIT TO CAMPUS
          </div>
        </Html>
      )}

      {/* 6 Structural Ceiling Portal Ribs + Skylight Strips */}
      {[-20, -11.5, -3, 5.5, 14, 22].map((rz, i) => (
        <group key={i} position={[0, 0, rz]}>
          <mesh position={[-17.4, 5.4, 0]} castShadow material={mat.graphite}>
            <boxGeometry args={[1.4, 10.8, 1.1]} />
          </mesh>
          <mesh position={[17.4, 5.4, 0]} castShadow material={mat.graphite}>
            <boxGeometry args={[1.4, 10.8, 1.1]} />
          </mesh>
          <mesh position={[0, 10.6, 0]} castShadow material={mat.graphite}>
            <boxGeometry args={[37.2, 1.0, 1.2]} />
          </mesh>
          <mesh position={[0, 10.05, 0]} material={mat.warmGlow}>
            <boxGeometry args={[12.5, 0.14, 0.45]} />
          </mesh>
        </group>
      ))}

      {/* Six Unique Project Installations */}
      {HANGAR_PROJECTS.map((proj) => (
        <HangarExhibit key={proj.id} project={proj} />
      ))}
    </group>
  );
}
