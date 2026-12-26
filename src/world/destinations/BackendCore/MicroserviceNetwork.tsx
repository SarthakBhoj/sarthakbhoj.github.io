import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BackendStationMeta } from './BackendCollisions';

export function MicroserviceNetwork({
  meta,
  highlighted,
  showLabel,
}: {
  meta: BackendStationMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (pulseRef.current) {
      const a = state.clock.elapsedTime * (highlighted ? 2.4 : 1.1);
      pulseRef.current.position.set(Math.cos(a) * 0.58, 1.72, Math.sin(a) * 0.38);
    }
  });

  const nodes: Array<[number, number, number]> = [
    [-0.55, 1.48, -0.2],
    [0.55, 1.48, -0.2],
    [0, 1.85, -0.3],
    [-0.38, 1.58, 0.32],
    [0.38, 1.58, 0.32],
  ];

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.1, 1.5]} />
        <meshStandardMaterial color="#2a2d34" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.14, 0]} castShadow>
        <boxGeometry args={[2.08, 0.08, 1.58]} />
        <meshStandardMaterial color="#16181c" roughness={0.48} metalness={0.4} />
      </mesh>

      {/* Connected service cubes + broker ring */}
      {nodes.map(([nx, ny, nz], idx) => (
        <mesh key={idx} position={[nx, ny, nz]} castShadow>
          <boxGeometry args={[0.26, 0.34, 0.26]} />
          <meshStandardMaterial
            color={idx === 2 ? '#d95427' : '#e8e2d7'}
            emissive="#d95427"
            emissiveIntensity={highlighted ? 0.55 : idx === 2 ? 0.45 : 0.14}
          />
        </mesh>
      ))}

      <mesh ref={pulseRef} position={[0.58, 1.72, 0]}>
        <sphereGeometry args={[0.065, 10, 10]} />
        <meshStandardMaterial color="#fff3eb" emissive="#ff6b35" emissiveIntensity={1.8} />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.48, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className={`pointer-events-none select-none border px-2.5 py-1 text-center ${highlighted ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]' : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'}`}>
            <p className="font-mono text-[8px] text-[#d95427] uppercase">{meta.code}</p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">{meta.title}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
