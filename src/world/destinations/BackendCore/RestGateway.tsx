import { Html } from '@react-three/drei';
import type { BackendStationMeta } from './BackendCollisions';

export function RestGateway({
  meta,
  highlighted,
  showLabel,
}: {
  meta: BackendStationMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      {/* Foundation podium */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 0.5, 1.65]} />
        <meshStandardMaterial color="#25282e" roughness={0.85} />
      </mesh>
      {/* Twin brutalist API ingress pylons */}
      <mesh position={[-0.78, 1.55, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 2.1, 0.9]} />
        <meshStandardMaterial color="#e8e2d7" roughness={0.78} />
      </mesh>
      <mesh position={[0.78, 1.55, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 2.1, 0.9]} />
        <meshStandardMaterial color="#e8e2d7" roughness={0.78} />
      </mesh>
      {/* Top gateway arch beam */}
      <mesh position={[0, 2.55, -0.2]} castShadow>
        <boxGeometry args={[2.1, 0.34, 0.96]} />
        <meshStandardMaterial color="#181a1f" roughness={0.65} />
      </mesh>
      {/* Orange HTTP method bus bars */}
      {[1.1, 1.48, 1.86].map((y, idx) => (
        <mesh key={idx} position={[0, y, -0.18]}>
          <boxGeometry args={[1.05, 0.08, 0.14]} />
          <meshStandardMaterial
            color="#d95427"
            emissive="#d95427"
            emissiveIntensity={highlighted ? 1.25 : 0.45}
          />
        </mesh>
      ))}
      {/* Front terminal shelf */}
      <mesh position={[0, 0.85, 0.46]} rotation={[-0.38, 0, 0]} castShadow>
        <boxGeometry args={[1.35, 0.1, 0.48]} />
        <meshStandardMaterial color="#181a1f" emissive="#d95427" emissiveIntensity={highlighted ? 0.38 : 0.15} />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.95, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className={`pointer-events-none select-none border px-2.5 py-1 text-center ${highlighted ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]' : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'}`}>
            <p className="font-mono text-[8px] text-[#d95427] uppercase">{meta.code}</p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">{meta.title}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
