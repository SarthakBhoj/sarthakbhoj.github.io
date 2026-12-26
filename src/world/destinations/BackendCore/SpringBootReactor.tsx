import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface SpringBootReactorProps {
  highlighted: boolean;
  active: boolean;
}

export function SpringBootReactor({ highlighted, active }: SpringBootReactorProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const floorRingMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speed = active ? 0.9 : highlighted ? 0.55 : 0.25;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += delta * speed;
      outerRingRef.current.rotation.x = Math.sin(t * 0.7) * 0.22;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * speed * 1.4;
      innerRingRef.current.rotation.y -= delta * speed * 0.6;
    }
    if (coreMeshRef.current) {
      coreMeshRef.current.position.y = 2.05 + Math.sin(t * 1.6) * 0.06;
      coreMeshRef.current.rotation.y += delta * 0.45;
    }
    if (floorRingMat.current) {
      floorRingMat.current.opacity = highlighted
        ? 0.58 + Math.sin(t * 5) * 0.2
        : active
          ? 0.7
          : 0.24;
    }
  });

  const emissiveStrength = active ? 1.35 : highlighted ? 1.1 : 0.45;

  return (
    <group position={[0, 0, 0]}>
      {/* Stepped octagonal brutalist reactor pedestal */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.0, 2.2, 0.32, 8]} />
        <meshStandardMaterial color="#23262c" roughness={0.86} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.62, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.62, 1.82, 0.6, 8]} />
        <meshStandardMaterial color="#32363e" roughness={0.78} metalness={0.18} />
      </mesh>

      {/* Top console deck */}
      <mesh position={[0, 0.96, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.7, 1.7, 0.09, 8]} />
        <meshStandardMaterial color="#17191d" roughness={0.48} metalness={0.42} />
      </mesh>

      {/* Anodized orange energy containment core base */}
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 0.04, 24]} />
        <meshStandardMaterial
          color="#161719"
          emissive="#d95427"
          emissiveIntensity={active || highlighted ? 0.55 : 0.22}
        />
      </mesh>

      {/* Four structural vertical pylons bracing overhead collar */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 1.48, 2.35, Math.sin(ang) * 1.48]}
          rotation={[0, -ang, 0]}
          castShadow
        >
          <boxGeometry args={[0.18, 2.75, 0.26]} />
          <meshStandardMaterial color="#1f2228" roughness={0.62} metalness={0.35} />
        </mesh>
      ))}

      {/* Overhead concrete collar bridging the reactor pylons */}
      <mesh position={[0, 3.75, 0]} castShadow>
        <cylinderGeometry args={[1.75, 1.75, 0.24, 8]} />
        <meshStandardMaterial color="#25282e" roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.4, 0.045, 8, 32]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={emissiveStrength}
        />
      </mesh>

      {/* Suspended Spring Boot Reactor core + gyroscopic request rings */}
      <mesh ref={coreMeshRef} position={[0, 2.05, 0]}>
        <icosahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color="#f6f3ed"
          emissive="#d95427"
          emissiveIntensity={emissiveStrength * 0.9}
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>

      <mesh ref={outerRingRef} position={[0, 2.05, 0]}>
        <torusGeometry args={[0.92, 0.025, 10, 48]} />
        <meshStandardMaterial
          color="#e8e2d7"
          emissive="#d95427"
          emissiveIntensity={emissiveStrength * 0.6}
        />
      </mesh>

      <mesh ref={innerRingRef} position={[0, 2.05, 0]}>
        <torusGeometry args={[0.68, 0.02, 10, 40]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#ff7040"
          emissiveIntensity={emissiveStrength}
        />
      </mesh>

      {/* Front operator lectern facing approaching player */}
      <group position={[0, 0.72, 1.78]} rotation={[-0.45, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.35, 0.12, 0.5]} />
          <meshStandardMaterial color="#1d2025" roughness={0.5} metalness={0.38} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[1.1, 0.02, 0.34]} />
          <meshStandardMaterial
            color="#121417"
            emissive="#d95427"
            emissiveIntensity={highlighted ? 0.65 : 0.25}
          />
        </mesh>
      </group>

      {!active && (
        <Html position={[0, 4.35, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className="pointer-events-none select-none border border-[#161719] bg-[#161719]/94 px-3 py-1.5 text-center shadow-[3px_3px_0px_#d95427]">
            <p className="font-mono text-[8px] tracking-[0.2em] text-[#ff7a4d] uppercase">
              SECTOR 02 // CORE ENGINE
            </p>
            <p className="font-display text-xs font-bold tracking-[0.06em] text-[#f6f3ed] uppercase whitespace-nowrap">
              Spring Boot Reactor
            </p>
          </div>
        </Html>
      )}

      {/* Proximity Ring */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.35, 64]} />
        <meshBasicMaterial
          ref={floorRingMat}
          color="#d95427"
          transparent
          opacity={0.24}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
