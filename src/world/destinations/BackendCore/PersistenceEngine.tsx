import { Html } from '@react-three/drei';
import type { BackendStationMeta } from './BackendCollisions';

export function PersistenceEngine({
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
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.96, 1.5]} />
        <meshStandardMaterial color="#272a30" roughness={0.85} />
      </mesh>

      {/* Stacked Database Cylinder Platter Stack (PostgreSQL / JPA / Transactions) */}
      {[1.18, 1.56, 1.94].map((y, idx) => (
        <group key={idx} position={[0, y, -0.15]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.58, 0.58, 0.26, 24]} />
            <meshStandardMaterial
              color={idx === 1 ? '#363b45' : '#e8e2d7'}
              roughness={0.62}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.59, 0.018, 8, 32]} />
            <meshStandardMaterial
              color="#d95427"
              emissive="#d95427"
              emissiveIntensity={highlighted ? 1.2 : 0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Front JPA Transaction Console Slab */}
      <mesh position={[0, 1.12, 0.52]} rotation={[-0.4, 0, 0]} castShadow>
        <boxGeometry args={[1.15, 0.08, 0.42]} />
        <meshStandardMaterial
          color="#16181c"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 0.5 : 0.18}
        />
      </mesh>

      {showLabel && (
        <Html position={[0, 2.55, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div className={`pointer-events-none select-none border px-2.5 py-1 text-center ${highlighted ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]' : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'}`}>
            <p className="font-mono text-[8px] text-[#d95427] uppercase">{meta.code}</p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">{meta.title}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
