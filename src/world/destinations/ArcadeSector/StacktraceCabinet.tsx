import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { ArcadeStationMeta } from './ArcadeCollisions';

export function StacktraceCabinet({
  meta,
  highlighted,
  showLabel,
}: {
  meta: ArcadeStationMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringMat.current) {
      ringMat.current.opacity = highlighted ? 0.65 + Math.sin(t * 5) * 0.2 : 0.2;
    }
    if (pulseRef.current) {
      pulseRef.current.scale.x = 0.8 + Math.sin(t * 3.5) * 0.2;
    }
  });

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      {/* Heavy Graphite Plinth & Lower Cabinet */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 1.1, 1.25]} />
        <meshStandardMaterial color="#1a1d22" roughness={0.78} metalness={0.18} />
      </mesh>

      {/* Side Trim Stripes (burnt orange debugging stripe) */}
      <mesh position={[-0.735, 1.15, 0]}>
        <boxGeometry args={[0.03, 2.1, 1.05]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 0.85 : 0.28}
        />
      </mesh>
      <mesh position={[0.735, 1.15, 0]}>
        <boxGeometry args={[0.03, 2.1, 1.05]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 0.85 : 0.28}
        />
      </mesh>

      {/* Angled Control Deck (keyboard/debug buttons motif) */}
      <mesh position={[0, 1.08, 0.58]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[1.42, 0.16, 0.52]} />
        <meshStandardMaterial color="#272b33" roughness={0.62} />
      </mesh>
      {[-0.4, -0.15, 0.15, 0.4].map((bx, i) => (
        <mesh key={i} position={[bx, 1.18, 0.62]}>
          <cylinderGeometry args={[0.05, 0.055, 0.05, 12]} />
          <meshStandardMaterial
            color={i === 0 ? '#d95427' : '#e8e2d7'}
            emissive={i === 0 ? '#d95427' : '#000000'}
            emissiveIntensity={highlighted ? 0.8 : 0.25}
          />
        </mesh>
      ))}

      {/* Upper Screen Housing & Angled Terminal CRT */}
      <mesh position={[0, 1.75, -0.12]} castShadow>
        <boxGeometry args={[1.42, 1.18, 0.96]} />
        <meshStandardMaterial color="#1f2329" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.72, 0.36]} rotation={[-0.14, 0, 0]}>
        <planeGeometry args={[1.18, 0.86]} />
        <meshStandardMaterial
          color="#101214"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 0.38 : 0.18}
          roughness={0.25}
        />
      </mesh>
      {/* Animated terminal trace line on bezel */}
      <mesh ref={pulseRef} position={[0, 1.88, 0.4]} rotation={[-0.14, 0, 0]}>
        <boxGeometry args={[0.85, 0.045, 0.01]} />
        <meshStandardMaterial color="#ff936b" emissive="#d95427" emissiveIntensity={1.6} />
      </mesh>

      {/* Overhead Lit Marquee Box */}
      <mesh position={[0, 2.48, 0.1]} castShadow>
        <boxGeometry args={[1.45, 0.32, 0.72]} />
        <meshStandardMaterial color="#16181c" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.48, 0.47]}>
        <planeGeometry args={[1.28, 0.22]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 1.15 : 0.65}
        />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.95, 0.1]} center distanceFactor={9} zIndexRange={[10, 0]}>
          <div
            className={`pointer-events-none select-none border px-2.5 py-1 text-center ${
              highlighted
                ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]'
                : 'border-[#161719] bg-[#161719]/92 text-[#f6f3ed]'
            }`}
          >
            <p className="font-mono text-[8px] tracking-[0.18em] text-[#ff7a4d] uppercase">
              CAB-01 // INCIDENT SIM
            </p>
            <p className="font-display text-xs font-bold uppercase whitespace-nowrap">
              STACKTRACE
            </p>
          </div>
        </Html>
      )}

      {/* Approach Floor Ring */}
      <mesh position={[0, 0.015, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.58, 40]} />
        <meshBasicMaterial
          ref={ringMat}
          color="#d95427"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
