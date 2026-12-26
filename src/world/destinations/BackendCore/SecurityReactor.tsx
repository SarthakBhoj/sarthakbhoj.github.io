import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BackendStationMeta } from './BackendCollisions';

export function SecurityReactor({
  meta,
  highlighted,
  showLabel,
}: {
  meta: BackendStationMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  const shieldRingRef = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (shieldRingRef.current) {
      shieldRingRef.current.rotation.y += dt * (highlighted ? 0.85 : 0.35);
    }
  });

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      {/* Hexagonal vault pedestal */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.18, 1.1, 6]} />
        <meshStandardMaterial color="#23262c" roughness={0.8} metalness={0.18} />
      </mesh>
      <mesh position={[0, 1.14, 0]} castShadow>
        <cylinderGeometry args={[1.12, 1.12, 0.08, 6]} />
        <meshStandardMaterial color="#15171a" roughness={0.45} metalness={0.45} />
      </mesh>

      {/* Filter chain vertical fins */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 0.72, 1.72, Math.sin(ang) * 0.72]}
          rotation={[0, -ang, 0]}
          castShadow
        >
          <boxGeometry args={[0.12, 1.05, 0.38]} />
          <meshStandardMaterial color="#e8e2d7" roughness={0.68} />
        </mesh>
      ))}

      {/* Rotating JWT verification ring */}
      <mesh ref={shieldRingRef} position={[0, 1.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.035, 8, 6]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#ff6b35"
          emissiveIntensity={highlighted ? 1.4 : 0.55}
        />
      </mesh>

      {/* Central token octahedron */}
      <mesh position={[0, 1.75, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#f6f3ed"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 1.0 : 0.35}
        />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.65, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className={`pointer-events-none select-none border px-2.5 py-1 text-center ${highlighted ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]' : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'}`}>
            <p className="font-mono text-[8px] text-[#d95427] uppercase">{meta.code}</p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">{meta.title}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
