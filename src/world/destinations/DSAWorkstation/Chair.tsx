import { useMemo } from 'react';
import { getStudioMaterials } from '../../materials';
import { useWorldStore } from '../../systems/useWorldStore';

/**
 * Ergonomic programmer task chair positioned in front of the workstation desk.
 */
export function Chair() {
  const mat = useMemo(() => getStudioMaterials(), []);
  const nearChair = useWorldStore((s) => s.nearWorkstationChair);
  const seatedState = useWorldStore((s) => s.seatedState);
  const active = nearChair || seatedState !== 'standing';

  return (
    <group position={[0, 0, -2.75]} name="workstation-chair">
      {/* 5-Star Pedestal Base */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const angle = (idx / 5) * Math.PI * 2;
        return (
          <mesh
            key={idx}
            position={[Math.sin(angle) * 0.22, 0.06, Math.cos(angle) * 0.22]}
            rotation={[0, angle, 0]}
            castShadow
            material={mat.graphite}
          >
            <boxGeometry args={[0.07, 0.05, 0.46]} />
          </mesh>
        );
      })}

      {/* Pneumatic Lift Column */}
      <mesh position={[0, 0.26, 0]} castShadow material={mat.concreteDark}>
        <cylinderGeometry args={[0.05, 0.06, 0.42, 14]} />
      </mesh>

      {/* Seat Cushion */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow material={mat.graphite}>
        <boxGeometry args={[0.74, 0.1, 0.7]} />
      </mesh>

      {/* Armrests */}
      <mesh position={[-0.4, 0.65, 0.02]} castShadow material={mat.concreteDark}>
        <boxGeometry args={[0.07, 0.28, 0.36]} />
      </mesh>
      <mesh position={[0.4, 0.65, 0.02]} castShadow material={mat.concreteDark}>
        <boxGeometry args={[0.07, 0.28, 0.36]} />
      </mesh>

      {/* Ergonomic Spine & Contoured Backrest */}
      <mesh position={[0, 0.76, 0.36]} rotation={[0.14, 0, 0]} castShadow material={mat.graphite}>
        <boxGeometry args={[0.12, 0.58, 0.08]} />
      </mesh>
      <mesh
        position={[0, 0.98, 0.32]}
        rotation={[-0.08, 0, 0]}
        castShadow
        material={active ? mat.accentOrange : mat.concreteDark}
      >
        <boxGeometry args={[0.68, 0.66, 0.09]} />
      </mesh>

      {/* Proximity Floor Ring Indicator */}
      <mesh
        position={[0, 0.02, 0.35]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={active ? mat.accentOrangeEmissive : mat.graphite}
      >
        <ringGeometry args={[0.72, 0.84, 32]} />
      </mesh>
    </group>
  );
}
