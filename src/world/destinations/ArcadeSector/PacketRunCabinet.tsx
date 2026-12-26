import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { ArcadeStationMeta } from './ArcadeCollisions';

export function PacketRunCabinet({
  meta,
  highlighted,
  showLabel,
}: {
  meta: ArcadeStationMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const packetRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringMat.current) {
      ringMat.current.opacity = highlighted ? 0.65 + Math.sin(t * 5) * 0.2 : 0.2;
    }
    if (packetRef.current) {
      packetRef.current.position.x = Math.sin(t * 2.8) * 0.42;
      packetRef.current.position.y = 1.7 + Math.cos(t * 5.6) * 0.1;
    }
  });

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      {/* Twin-wing Network Speed Cabinet Chassis */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 1.04, 1.25]} />
        <meshStandardMaterial color="#23272e" roughness={0.76} />
      </mesh>

      {/* Warm Ivory Front Apron Accent */}
      <mesh position={[0, 0.52, 0.635]}>
        <planeGeometry args={[1.38, 0.72]} />
        <meshStandardMaterial color="#e8e2d7" roughness={0.8} />
      </mesh>

      {/* Control Deck with Joystick + 2 Arcade Action Buttons */}
      <mesh position={[0, 1.06, 0.58]} rotation={[-0.2, 0, 0]} castShadow>
        <boxGeometry args={[1.66, 0.15, 0.54]} />
        <meshStandardMaterial color="#181b20" roughness={0.55} />
      </mesh>
      {/* Joystick stick & orange balltop */}
      <mesh position={[-0.42, 1.22, 0.62]}>
        <cylinderGeometry args={[0.02, 0.02, 0.18, 8]} />
        <meshStandardMaterial color="#d4cfc5" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[-0.42, 1.32, 0.62]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color="#d95427" emissive="#d95427" emissiveIntensity={highlighted ? 1.1 : 0.45} />
      </mesh>
      {[0.25, 0.46].map((bx, i) => (
        <mesh key={i} position={[bx, 1.15, 0.62]}>
          <cylinderGeometry args={[0.055, 0.06, 0.05, 12]} />
          <meshStandardMaterial color={i === 0 ? '#d95427' : '#f6f3ed'} />
        </mesh>
      ))}

      {/* Upper Widescreen Playfield Housing */}
      <mesh position={[0, 1.72, -0.1]} castShadow>
        <boxGeometry args={[1.68, 1.14, 0.96]} />
        <meshStandardMaterial color="#1b1e24" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.7, 0.39]} rotation={[-0.12, 0, 0]}>
        <planeGeometry args={[1.44, 0.84]} />
        <meshStandardMaterial
          color="#13161a"
          emissive="#f59e0b"
          emissiveIntensity={highlighted ? 0.34 : 0.16}
          roughness={0.22}
        />
      </mesh>

      {/* Traveling Data Packet Visual on Screen */}
      <mesh ref={packetRef} position={[0, 1.7, 0.42]}>
        <boxGeometry args={[0.12, 0.12, 0.03]} />
        <meshStandardMaterial color="#fff3eb" emissive="#ff6b35" emissiveIntensity={1.9} />
      </mesh>

      {/* Angled Geometric Marquee Fin */}
      <mesh position={[0, 2.42, 0.08]} castShadow>
        <boxGeometry args={[1.76, 0.28, 0.72]} />
        <meshStandardMaterial color="#15171b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.42, 0.45]}>
        <planeGeometry args={[1.56, 0.18]} />
        <meshStandardMaterial
          color="#f6f3ed"
          emissive="#ff934f"
          emissiveIntensity={highlighted ? 1.1 : 0.5}
        />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.9, 0.1]} center distanceFactor={9} zIndexRange={[10, 0]}>
          <div
            className={`pointer-events-none select-none border px-2.5 py-1 text-center ${
              highlighted
                ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]'
                : 'border-[#161719] bg-[#161719]/92 text-[#f6f3ed]'
            }`}
          >
            <p className="font-mono text-[8px] tracking-[0.18em] text-[#ff7a4d] uppercase">
              CAB-02 // NETWORK SURVIVAL
            </p>
            <p className="font-display text-xs font-bold uppercase whitespace-nowrap">
              PACKET RUN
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
