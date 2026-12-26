import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BackendStationMeta } from './BackendCollisions';

export function JavaCoreStation({
  meta,
  highlighted,
  showLabel,
}: {
  meta: BackendStationMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  const heapRef = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (heapRef.current) {
      heapRef.current.rotation.y += dt * (highlighted ? 0.75 : 0.3);
      heapRef.current.position.y = 1.78 + Math.sin(state.clock.elapsedTime * 1.6) * 0.04;
    }
  });

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 1.1, 1.5]} />
        <meshStandardMaterial color="#2a2d34" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.1, 1.6]} />
        <meshStandardMaterial color="#17191d" roughness={0.45} metalness={0.4} />
      </mesh>
      {/* Twin blueprint class slabs */}
      <mesh position={[-0.45, 1.6, -0.35]} castShadow>
        <boxGeometry args={[0.55, 0.85, 0.18]} />
        <meshStandardMaterial color="#e8e2d7" roughness={0.55} />
      </mesh>
      <mesh position={[0.45, 1.55, -0.35]} castShadow>
        <boxGeometry args={[0.55, 0.75, 0.18]} />
        <meshStandardMaterial color="#181b20" emissive="#d95427" emissiveIntensity={highlighted ? 0.65 : 0.2} />
      </mesh>
      {/* Rotating JVM object instances */}
      <group ref={heapRef} position={[0, 1.78, 0.25]}>
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshStandardMaterial color="#f6f3ed" emissive="#d95427" emissiveIntensity={highlighted ? 0.9 : 0.35} />
        </mesh>
        <mesh position={[0.22, 0.12, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color="#d95427" emissive="#d95427" emissiveIntensity={highlighted ? 1.1 : 0.4} />
        </mesh>
      </group>

      {showLabel && (
        <Html position={[0, 2.45, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className={`pointer-events-none select-none border px-2.5 py-1 text-center ${highlighted ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]' : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'}`}>
            <p className="font-mono text-[8px] text-[#d95427] uppercase">{meta.code}</p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">{meta.title}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
