import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { HangarProject } from '../data/hangarProjects';
import { getStudioMaterials } from '../materials';
import { useWorldStore } from '../systems/useWorldStore';

interface ExhibitProps {
  project: HangarProject;
}

/**
 * 01 TRUST-MATCH-A — Interconnected verification & ML matching sculpture.
 */
function VerificationMeshArt({ active }: { active: boolean }) {
  const mat = useMemo(() => getStudioMaterials(), []);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const mult = active ? 2.2 : 1;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.45 * mult;
      coreRef.current.rotation.x += delta * 0.15 * mult;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.35 * mult;
    }
  });

  return (
    <group>
      {/* Twin angled structural pylons */}
      <mesh position={[-1.55, 2.2, 0]} rotation={[0, 0, -0.14]} castShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.55, 3.8, 1.0]} />
      </mesh>
      <mesh position={[1.55, 2.2, 0]} rotation={[0, 0, 0.14]} castShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.55, 3.8, 1.0]} />
      </mesh>

      {/* Central Verification Core + Orbiting Ring */}
      <mesh ref={coreRef} position={[0, 2.6, 0]} castShadow material={active ? mat.accentOrangeEmissive : mat.accentOrange}>
        <octahedronGeometry args={[0.72, 0]} />
      </mesh>
      <mesh ref={ringRef} position={[0, 2.6, 0]} material={mat.graphite}>
        <torusGeometry args={[1.28, 0.06, 10, 36]} />
      </mesh>

      {/* Three Satellite Module Slabs (Spring / FastAPI ML / Ollama) */}
      {[
        [-1.35, 3.85, 0.85],
        [0, 4.35, -0.9],
        [1.35, 3.85, 0.85],
      ].map(([sx, sy, sz], idx) => (
        <mesh
          key={idx}
          position={[sx, sy, sz]}
          material={active || idx === 1 ? mat.accentOrangeEmissive : mat.warmGlow}
        >
          <boxGeometry args={[0.85, 0.52, 0.08]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 02 IRONWALL-BACKEND — Security shield monolith & service stacks.
 */
function SecurityShieldArt({ active }: { active: boolean }) {
  const mat = useMemo(() => getStudioMaterials(), []);
  return (
    <group>
      {/* Central Faceted Concrete Shield Wall */}
      <mesh position={[0, 2.5, -0.9]} castShadow receiveShadow material={mat.concreteDark}>
        <boxGeometry args={[3.4, 4.2, 0.55]} />
      </mesh>
      <mesh position={[0, 2.6, -0.58]} material={active ? mat.accentOrangeEmissive : mat.accentOrange}>
        <boxGeometry args={[0.35, 3.6, 0.14]} />
      </mesh>

      {/* Twin Flanking TOTP / Service Pillars */}
      {[-1.55, 1.55].map((sx, idx) => (
        <group key={idx} position={[sx, 1.75, 0.65]}>
          <mesh castShadow material={mat.graphite}>
            <boxGeometry args={[0.75, 2.7, 0.85]} />
          </mesh>
          <mesh position={[0, 0.7, 0.45]} material={active ? mat.accentOrangeEmissive : mat.warmGlow}>
            <boxGeometry args={[0.45, 0.12, 0.06]} />
          </mesh>
          <mesh position={[0, 0.15, 0.45]} material={mat.warmGlow}>
            <boxGeometry args={[0.45, 0.12, 0.06]} />
          </mesh>
        </group>
      ))}

      {/* Central Lock Core */}
      <mesh position={[0, 2.4, 0.25]} castShadow material={mat.concreteIvory}>
        <cylinderGeometry args={[0.68, 0.68, 0.4, 6]} />
      </mesh>
      <mesh position={[0, 2.4, 0.48]} rotation={[Math.PI / 2, 0, 0]} material={active ? mat.accentOrangeEmissive : mat.accentOrange}>
        <torusGeometry args={[0.46, 0.07, 10, 24]} />
      </mesh>
    </group>
  );
}

/**
 * 03 EMAS-BACKEND — Enterprise multi-tower data & QR infrastructure.
 */
function EnterpriseGridArt({ active }: { active: boolean }) {
  const mat = useMemo(() => getStudioMaterials(), []);
  return (
    <group>
      {/* Three Stepped Enterprise Service Towers */}
      {[
        [-1.35, 1.85, 2.9],
        [0, 2.55, 4.3],
        [1.35, 2.15, 3.5],
      ].map(([tx, ty, h], idx) => (
        <group key={idx} position={[tx, ty, -0.35]}>
          <mesh castShadow receiveShadow material={idx === 1 ? mat.concreteIvory : mat.graphite}>
            <boxGeometry args={[0.92, h, 1.1]} />
          </mesh>
          <mesh position={[0, h / 2 + 0.08, 0]} material={active || idx === 1 ? mat.accentOrangeEmissive : mat.warmGlow}>
            <boxGeometry args={[0.96, 0.14, 1.14]} />
          </mesh>
        </group>
      ))}

      {/* Elevated Organizational Conduit Beam */}
      <mesh position={[0, 3.35, 0.45]} castShadow material={mat.graphite}>
        <boxGeometry args={[3.9, 0.32, 0.45]} />
      </mesh>

      {/* QR Matrix Relief Tile on Front Pedestal */}
      <mesh position={[0, 1.15, 1.15]} material={active ? mat.accentOrangeEmissive : mat.warmGlow}>
        <boxGeometry args={[1.4, 1.0, 0.1]} />
      </mesh>
    </group>
  );
}

/**
 * 04 PARKPARTNER — Miniature smart parking environment & navigation pylon.
 */
function ParkingBayArt({ active }: { active: boolean }) {
  const mat = useMemo(() => getStudioMaterials(), []);
  return (
    <group>
      {/* Dark Asphalt Deck on Plinth */}
      <mesh position={[0, 0.52, 0]} receiveShadow material={mat.graphite}>
        <boxGeometry args={[4.4, 0.1, 3.8]} />
      </mesh>

      {/* 3 Painted Ivory Parking Bay Dividers */}
      {[-1.5, -0.5, 0.5, 1.5].map((bx, i) => (
        <mesh key={i} position={[bx, 0.58, 0.35]} material={mat.warmGlow}>
          <boxGeometry args={[0.07, 0.02, 1.75]} />
        </mesh>
      ))}

      {/* Miniature Vehicle Silhouettes in Bay 1 & Bay 3 */}
      {[-1.0, 1.0].map((cx, i) => (
        <group key={i} position={[cx, 0.78, 0.35]}>
          <mesh castShadow material={i === 0 ? mat.concreteIvory : mat.concreteWarm}>
            <boxGeometry args={[0.62, 0.36, 1.15]} />
          </mesh>
          <mesh position={[0, 0.24, -0.05]} material={mat.glassDark}>
            <boxGeometry args={[0.52, 0.22, 0.6]} />
          </mesh>
        </group>
      ))}

      {/* Entry Gate Boom + Burnt-Orange Navigation Pylon */}
      <mesh position={[-1.85, 1.15, 1.45]} castShadow material={mat.concreteDark}>
        <boxGeometry args={[0.25, 1.15, 0.25]} />
      </mesh>
      <mesh position={[-0.75, 1.35, 1.45]} material={active ? mat.accentOrangeEmissive : mat.accentOrange}>
        <boxGeometry args={[2.1, 0.09, 0.09]} />
      </mesh>
      <mesh position={[0, 2.45, -1.25]} castShadow material={mat.concreteIvory}>
        <boxGeometry args={[2.8, 2.4, 0.4]} />
      </mesh>
      <mesh position={[0, 2.55, -1.0]} material={active ? mat.accentOrangeEmissive : mat.amberGlow}>
        <boxGeometry args={[2.2, 1.5, 0.08]} />
      </mesh>
    </group>
  );
}

/**
 * 05 SAFEGUARDHER — Hostel security watchtower & three portal fins.
 */
function SafetyWatchtowerArt({ active }: { active: boolean }) {
  const mat = useMemo(() => getStudioMaterials(), []);
  return (
    <group>
      {/* Protective Flanking Enclosure Wings */}
      <mesh position={[-1.55, 1.6, 0.2]} castShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.55, 2.4, 2.8]} />
      </mesh>
      <mesh position={[1.55, 1.6, 0.2]} castShadow material={mat.concreteIvory}>
        <boxGeometry args={[0.55, 2.4, 2.8]} />
      </mesh>

      {/* Central Safety Watchtower */}
      <mesh position={[0, 2.55, -0.45]} castShadow material={mat.graphite}>
        <boxGeometry args={[1.35, 4.3, 1.35]} />
      </mesh>
      <mesh position={[0, 4.35, -0.45]} material={active ? mat.accentOrangeEmissive : mat.accentOrange}>
        <boxGeometry args={[1.55, 0.35, 1.55]} />
      </mesh>

      {/* Three Portal Columns (Student / Parent / Warden) */}
      {[-0.85, 0, 0.85].map((px, i) => (
        <mesh
          key={i}
          position={[px, 1.65, 1.0]}
          material={i === 1 && active ? mat.accentOrangeEmissive : mat.warmGlow}
        >
          <boxGeometry args={[0.38, 1.75, 0.14]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 06 WORKABILITY — Accessibility acoustic/TTS wave fins & tactile terminal.
 */
function AccessibilityWaveArt({ active }: { active: boolean }) {
  const mat = useMemo(() => getStudioMaterials(), []);
  const heights = [1.2, 2.1, 3.1, 4.0, 3.1, 2.1, 1.2];

  return (
    <group>
      {/* Ascending Acoustic / TextToSpeech Architectural Fins */}
      {heights.map((h, i) => {
        const x = (i - 3) * 0.52;
        return (
          <group key={i} position={[x, 0.48 + h / 2, -0.75]}>
            <mesh castShadow material={i === 3 ? mat.graphite : mat.concreteIvory}>
              <boxGeometry args={[0.28, h, 0.72]} />
            </mesh>
            <mesh
              position={[0, h / 2 - 0.14, 0.38]}
              material={active || i === 3 ? mat.accentOrangeEmissive : mat.warmGlow}
            >
              <boxGeometry args={[0.18, 0.18, 0.06]} />
            </mesh>
          </group>
        );
      })}

      {/* Angled Accessible Tactile Interface Stand */}
      <mesh position={[0, 1.05, 1.05]} castShadow material={mat.graphite}>
        <boxGeometry args={[1.6, 1.15, 0.5]} />
      </mesh>
      <mesh
        position={[0, 1.68, 1.15]}
        rotation={[-0.45, 0, 0]}
        material={active ? mat.accentOrangeEmissive : mat.warmGlow}
      >
        <boxGeometry args={[1.35, 0.85, 0.08]} />
      </mesh>
    </group>
  );
}

export function HangarExhibit({ project }: ExhibitProps) {
  const mat = useMemo(() => getStudioMaterials(), []);
  const nearbyId = useWorldStore((s) => s.nearbyExhibitId);
  const activeId = useWorldStore((s) => s.activeExhibitId);
  const modalOpen = Boolean(activeId);

  const isHighlighted = nearbyId === project.id || activeId === project.id;
  const { position, facingYaw, visualType, domainLabel } = project.installation;

  // Offset interaction pad into the promenade relative to the plinth
  const interactOffsetX = position[0] < 0 ? 4.7 : -4.7;

  return (
    <group position={position} name={`exhibit-${project.id}`}>
      {/* Rotated Exhibit Sculpture & Plinth */}
      <group rotation={[0, facingYaw, 0]}>
        {/* Main Exhibition Pedestal */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow material={mat.graphite}>
          <boxGeometry args={[5.6, 0.48, 5.2]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} receiveShadow material={mat.concreteWarm}>
          <boxGeometry args={[5.0, 0.06, 4.6]} />
        </mesh>

        {/* Illuminated Pedestal Trim when Activated or Nearby */}
        <mesh
          position={[0, 0.49, 2.58]}
          material={isHighlighted ? mat.accentOrangeEmissive : mat.accentOrange}
        >
          <boxGeometry args={[4.8, 0.07, 0.08]} />
        </mesh>

        {/* Domain-Specific Installation Sculpture */}
        {visualType === 'verification-mesh' && <VerificationMeshArt active={isHighlighted} />}
        {visualType === 'security-shield' && <SecurityShieldArt active={isHighlighted} />}
        {visualType === 'enterprise-grid' && <EnterpriseGridArt active={isHighlighted} />}
        {visualType === 'parking-bay' && <ParkingBayArt active={isHighlighted} />}
        {visualType === 'safety-watchtower' && <SafetyWatchtowerArt active={isHighlighted} />}
        {visualType === 'accessibility-wave' && <AccessibilityWaveArt active={isHighlighted} />}
      </group>

      {/* Subtle Crisp Exhibition Placard Floating Above Plinth */}
      {!modalOpen && (
        <Html
          position={[0, 4.95, 0]}
          center
          distanceFactor={15}
          occlude={false}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`w-52 border px-3 py-2 text-left transition-colors ${
              isHighlighted
                ? 'border-[#d95427] bg-[#151618] text-[#f6f3ed]'
                : 'border-[#161719] bg-[#f6f3ed]/94 text-[#161719]'
            }`}
          >
            <div className="flex items-center justify-between font-mono text-[9px] uppercase">
              <span className="font-semibold text-[#d95427]">
                PROJECT {project.number}
              </span>
              <span className="opacity-65">{domainLabel}</span>
            </div>
            <p className="font-display mt-0.5 text-sm font-bold tracking-tight">
              {project.name}
            </p>
          </div>
        </Html>
      )}

      {/* Ground Proximity Interaction Marker in Promenade */}
      <mesh
        position={[interactOffsetX, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={isHighlighted ? mat.accentOrangeEmissive : mat.graphite}
      >
        <ringGeometry args={[1.15, 1.35, 32]} />
      </mesh>
    </group>
  );
}
