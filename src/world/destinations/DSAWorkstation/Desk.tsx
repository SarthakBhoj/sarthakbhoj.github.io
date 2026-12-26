import { useMemo } from 'react';
import { getStudioMaterials } from '../../materials';

/**
 * Physical programmer desk with mechanical keyboard, mouse, articulated lamp,
 * headphones, technical notebook, computer tower, and cable routing details.
 */
export function Desk() {
  const mat = useMemo(() => getStudioMaterials(), []);

  return (
    <group position={[0, 0, -4.15]} name="workstation-desk">
      {/* Main Architectural Concrete + Graphite Slab Tabletop */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow material={mat.graphite}>
        <boxGeometry args={[4.1, 0.08, 1.45]} />
      </mesh>
      <mesh position={[0, 0.825, 0]} receiveShadow material={mat.concreteWarm}>
        <boxGeometry args={[3.96, 0.02, 1.32]} />
      </mesh>

      {/* Monolithic Desk Side Legs */}
      <mesh position={[-1.88, 0.39, 0]} castShadow receiveShadow material={mat.concreteDark}>
        <boxGeometry args={[0.14, 0.78, 1.28]} />
      </mesh>
      <mesh position={[1.88, 0.39, 0]} castShadow receiveShadow material={mat.concreteDark}>
        <boxGeometry args={[0.14, 0.78, 1.28]} />
      </mesh>
      {/* Rear Modesty / Cable Beam */}
      <mesh position={[0, 0.56, -0.56]} castShadow material={mat.graphite}>
        <boxGeometry args={[3.65, 0.34, 0.06]} />
      </mesh>

      {/* Dark Desk Mat */}
      <mesh position={[0, 0.84, 0.22]} receiveShadow material={mat.graphite}>
        <boxGeometry args={[1.65, 0.01, 0.58]} />
      </mesh>

      {/* Mechanical Keyboard */}
      <group position={[-0.12, 0.86, 0.22]}>
        <mesh castShadow material={mat.concreteDark}>
          <boxGeometry args={[0.68, 0.035, 0.24]} />
        </mesh>
        {/* Keycap block + Burnt-orange ESC accent key */}
        <mesh position={[0.02, 0.022, 0]} material={mat.concreteIvory}>
          <boxGeometry args={[0.56, 0.018, 0.18]} />
        </mesh>
        <mesh position={[-0.29, 0.024, -0.06]} material={mat.accentOrange}>
          <boxGeometry args={[0.04, 0.02, 0.04]} />
        </mesh>
      </group>

      {/* Wireless Mouse */}
      <mesh position={[0.48, 0.865, 0.24]} castShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.11, 0.045, 0.18]} />
      </mesh>

      {/* Articulated Burnt-Orange Desk Lamp (Left Rear) */}
      <group position={[-1.48, 0.84, -0.25]}>
        <mesh position={[0, 0.03, 0]} castShadow material={mat.graphite}>
          <cylinderGeometry args={[0.16, 0.18, 0.06, 20]} />
        </mesh>
        <mesh position={[0.06, 0.34, 0.04]} rotation={[0.15, 0, -0.22]} castShadow material={mat.accentOrange}>
          <boxGeometry args={[0.045, 0.62, 0.045]} />
        </mesh>
        <mesh position={[0.22, 0.64, 0.14]} rotation={[0.25, 0, 0.55]} castShadow material={mat.graphite}>
          <boxGeometry args={[0.04, 0.42, 0.04]} />
        </mesh>
        <mesh position={[0.36, 0.72, 0.18]} rotation={[0.4, 0, -0.45]} castShadow material={mat.accentOrange}>
          <cylinderGeometry args={[0.08, 0.14, 0.14, 16]} />
        </mesh>
        <mesh position={[0.37, 0.66, 0.2]} material={mat.warmGlow}>
          <sphereGeometry args={[0.06, 12, 12]} />
        </mesh>
      </group>

      {/* Headphones Resting on Right Desk Edge */}
      <group position={[1.38, 0.86, 0.24]} rotation={[Math.PI / 2, 0.35, 0]}>
        <mesh material={mat.graphite}>
          <torusGeometry args={[0.14, 0.022, 8, 20, Math.PI]} />
        </mesh>
        <mesh position={[-0.14, -0.02, 0]} material={mat.accentOrange}>
          <cylinderGeometry args={[0.055, 0.055, 0.045, 14]} />
        </mesh>
        <mesh position={[0.14, -0.02, 0]} material={mat.accentOrange}>
          <cylinderGeometry args={[0.055, 0.055, 0.045, 14]} />
        </mesh>
      </group>

      {/* Technical Notebook & Pen */}
      <group position={[-1.08, 0.855, 0.24]} rotation={[0, 0.14, 0]}>
        <mesh castShadow material={mat.concreteIvory}>
          <boxGeometry args={[0.36, 0.03, 0.48]} />
        </mesh>
        <mesh position={[-0.15, 0.018, 0]} material={mat.accentOrange}>
          <boxGeometry args={[0.04, 0.01, 0.48]} />
        </mesh>
      </group>

      {/* Ceramic Studio Mug */}
      <mesh position={[0.92, 0.91, 0.15]} castShadow material={mat.concreteIvory}>
        <cylinderGeometry args={[0.075, 0.07, 0.16, 16]} />
      </mesh>

      {/* Matte-Graphite Workstation Computer Tower (Floor Right) */}
      <group position={[1.54, 0.34, -0.05]}>
        <mesh castShadow receiveShadow material={mat.graphite}>
          <boxGeometry args={[0.42, 0.68, 0.72]} />
        </mesh>
        {/* Front Ventilation Grille + Burnt-Orange Power Indicator */}
        <mesh position={[0, 0.04, 0.365]} material={mat.concreteDark}>
          <boxGeometry args={[0.34, 0.46, 0.02]} />
        </mesh>
        <mesh position={[0.11, 0.28, 0.368]} material={mat.accentOrangeEmissive}>
          <boxGeometry args={[0.09, 0.025, 0.02]} />
        </mesh>
      </group>

      {/* Clean Cable Routing Conduits */}
      <mesh position={[0.85, 0.42, -0.58]} rotation={[0, 0, -0.35]} material={mat.graphite}>
        <cylinderGeometry args={[0.018, 0.018, 0.88, 8]} />
      </mesh>
      <mesh position={[1.45, 0.68, -0.55]} rotation={[0.4, 0, 0]} material={mat.graphite}>
        <cylinderGeometry args={[0.016, 0.016, 0.48, 8]} />
      </mesh>
    </group>
  );
}
