import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface ArchitectureConsoleProps {
  highlighted: boolean;
  active: boolean;
}

const NODE_RING_POSITIONS: Array<[number, number, number]> = [
  [0, 0.28, -0.78],
  [0.74, 0.22, -0.24],
  [0.46, 0.34, 0.62],
  [-0.46, 0.34, 0.62],
  [-0.74, 0.22, -0.24],
];

export function ArchitectureConsole({ highlighted, active }: ArchitectureConsoleProps) {
  const haloRef = useRef<THREE.Group>(null);
  const pulsePacketRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (haloRef.current) {
      haloRef.current.rotation.y += delta * (active ? 0.55 : 0.25);
      haloRef.current.position.y = 1.24 + Math.sin(t * 1.4) * 0.035;
    }
    if (pulsePacketRef.current) {
      const a = t * (active ? 2.4 : 1.1);
      pulsePacketRef.current.position.set(Math.cos(a) * 0.85, 1.18 + Math.sin(a * 2) * 0.04, Math.sin(a) * 0.55);
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity = highlighted
        ? 0.55 + Math.sin(t * 5) * 0.2
        : active
          ? 0.65
          : 0.22;
    }
  });

  const accentHex = highlighted || active ? '#ff7242' : '#d95427';

  return (
    <group position={[0, 0, 0]}>
      {/* Stepped concrete foundation plinth */}
      <mesh position={[0, 0.12, 0.15]} receiveShadow castShadow>
        <boxGeometry args={[4.4, 0.24, 3.9]} />
        <meshStandardMaterial color="#25282e" roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Main brutalist table monolith */}
      <mesh position={[0, 0.58, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.9, 0.7, 2.9]} />
        <meshStandardMaterial color="#343840" roughness={0.78} metalness={0.14} />
      </mesh>

      {/* Recessed architectural stone frame bezel */}
      <mesh position={[0, 0.96, 0]} receiveShadow castShadow>
        <boxGeometry args={[4.05, 0.08, 3.05]} />
        <meshStandardMaterial color="#181a1e" roughness={0.5} metalness={0.42} />
      </mesh>

      {/* Illuminated projection glass deck */}
      <mesh position={[0, 1.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.55, 2.55]} />
        <meshStandardMaterial
          color="#121417"
          emissive={accentHex}
          emissiveIntensity={active ? 0.28 : highlighted ? 0.22 : 0.09}
          roughness={0.25}
          metalness={0.6}
        />
      </mesh>

      {/* Grid guide ribs on projection surface */}
      {[-1.1, 0, 1.1].map((gx) => (
        <mesh key={gx} position={[gx, 1.012, 0]}>
          <boxGeometry args={[0.015, 0.01, 2.45]} />
          <meshStandardMaterial
            color="#d95427"
            emissive="#d95427"
            emissiveIntensity={highlighted ? 1.1 : 0.4}
          />
        </mesh>
      ))}
      {[-0.75, 0, 0.75].map((gz) => (
        <mesh key={gz} position={[0, 1.012, gz]}>
          <boxGeometry args={[3.45, 0.01, 0.015]} />
          <meshStandardMaterial
            color="#d95427"
            emissive="#d95427"
            emissiveIntensity={highlighted ? 1.1 : 0.4}
          />
        </mesh>
      ))}

      {/* Angled South operator control deck (facing incoming visitor at +Z) */}
      <group position={[0, 0.76, 1.68]} rotation={[-0.48, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.14, 0.65]} />
          <meshStandardMaterial color="#1f2227" roughness={0.62} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0.075, -0.02]}>
          <boxGeometry args={[2.18, 0.02, 0.42]} />
          <meshStandardMaterial
            color="#121417"
            emissive={accentHex}
            emissiveIntensity={highlighted ? 0.45 : 0.18}
          />
        </mesh>
        {/* Anodized orange execute bar */}
        <mesh position={[0.72, 0.09, 0.12]}>
          <boxGeometry args={[0.42, 0.025, 0.1]} />
          <meshStandardMaterial
            color="#d95427"
            emissive="#d95427"
            emissiveIntensity={highlighted ? 1.5 : 0.7}
          />
        </mesh>
      </group>

      {/* Suspended holographic graph cluster */}
      <group ref={haloRef} position={[0, 1.24, 0]}>
        {/* Central orchestrator core */}
        <mesh>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color="#f6f3ed"
            emissive="#d95427"
            emissiveIntensity={highlighted || active ? 1.2 : 0.55}
            wireframe
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.85, 0.012, 8, 48]} />
          <meshStandardMaterial
            color="#d95427"
            emissive="#d95427"
            emissiveIntensity={highlighted ? 1.1 : 0.5}
          />
        </mesh>

        {/* Satellite service nodes + radial conduit struts */}
        {NODE_RING_POSITIONS.map(([nx, ny, nz], idx) => (
          <group key={idx} position={[nx, ny * 0.45, nz]}>
            <mesh>
              <boxGeometry args={[0.18, 0.12, 0.18]} />
              <meshStandardMaterial
                color="#e8e2d7"
                emissive={idx === 0 ? '#d95427' : '#58606e'}
                emissiveIntensity={highlighted ? 0.85 : 0.35}
                roughness={0.35}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Traveling holographic packet */}
      <mesh ref={pulsePacketRef} position={[0.85, 1.18, 0]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#fff3eb" emissive="#ff6b35" emissiveIntensity={2.0} />
      </mesh>

      {/* Architectural signage header above console when approaching */}
      {!active && (
        <Html position={[0, 2.15, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
          <div className="pointer-events-none select-none border border-[#161719] bg-[#161719]/92 px-3 py-1.5 text-center shadow-[3px_3px_0px_rgba(217,84,39,0.5)]">
            <p className="font-mono text-[8px] tracking-[0.22em] text-[#ff7a4d] uppercase">
              SECTOR 04 // PRIMARY INSTRUMENT
            </p>
            <p className="font-display text-[11px] font-bold tracking-[0.06em] text-[#f6f3ed] uppercase">
              Architecture Simulator
            </p>
          </div>
        </Html>
      )}

      {/* Proximity Ring on floor */}
      <mesh position={[0, 0.015, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.95, 3.08, 64]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color="#d95427"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
