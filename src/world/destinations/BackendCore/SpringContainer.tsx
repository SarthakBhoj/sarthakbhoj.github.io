import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BackendStationMeta } from './BackendCollisions';

export function SpringContainer({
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
      pulseRef.current.position.y = 1.45 + Math.sin(state.clock.elapsedTime * 2.2) * 0.28;
    }
  });

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      {/* ApplicationContext cage plinth */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 1.1, 1.5]} />
        <meshStandardMaterial color="#2a2d34" roughness={0.82} />
      </mesh>
      {/* Container vertical struts */}
      {[
        [-0.72, -0.45],
        [0.72, -0.45],
        [-0.72, 0.45],
        [0.72, 0.45],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.65, z]} castShadow>
          <boxGeometry args={[0.1, 1.1, 0.1]} />
          <meshStandardMaterial color="#181b20" metalness={0.45} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[1.64, 0.12, 1.08]} />
        <meshStandardMaterial color="#363a42" roughness={0.7} />
      </mesh>

      {/* Stacked DI Beans: Repository -> Service -> Controller */}
      {[1.32, 1.65, 1.98].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.16, 16]} />
          <meshStandardMaterial
            color={idx === 1 ? '#e8e2d7' : '#23262c'}
            emissive="#d95427"
            emissiveIntensity={highlighted ? 0.65 : idx === 1 ? 0.3 : 0.12}
          />
        </mesh>
      ))}

      {/* Traveling injection bus node */}
      <mesh ref={pulseRef} position={[0.45, 1.5, 0.3]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#fff3eb" emissive="#ff6b35" emissiveIntensity={1.6} />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.58, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className={`pointer-events-none select-none border px-2.5 py-1 text-center ${highlighted ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]' : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'}`}>
            <p className="font-mono text-[8px] text-[#d95427] uppercase">{meta.code}</p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">{meta.title}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
