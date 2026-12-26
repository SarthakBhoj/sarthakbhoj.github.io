import { Html } from '@react-three/drei';
import { useWorldStore } from '../../systems/useWorldStore';
import { ArchitectureConsole } from './ArchitectureConsole';
import { LAB_CONCEPT_PLINTHS, type ConceptPlinthMeta } from './LabCollisions';
import { LabInteraction } from './LabInteraction';

function ConceptPlinth({
  meta,
  highlighted,
  showLabel,
}: {
  meta: ConceptPlinthMeta;
  highlighted: boolean;
  showLabel: boolean;
}) {
  return (
    <group position={meta.position} rotation={[0, meta.yaw, 0]}>
      {/* Brutalist concrete plinth base */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 1.1, 1.15]} />
        <meshStandardMaterial color="#2c3037" roughness={0.82} metalness={0.12} />
      </mesh>
      {/* Top bezel */}
      <mesh position={[0, 1.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.08, 1.24]} />
        <meshStandardMaterial color="#17191c" roughness={0.48} metalness={0.4} />
      </mesh>
      {/* Angled schematic display tablet */}
      <mesh position={[0, 1.32, 0.04]} rotation={[-0.36, 0, 0]} castShadow>
        <boxGeometry args={[1.38, 0.52, 0.08]} />
        <meshStandardMaterial color="#121417" roughness={0.35} metalness={0.45} />
      </mesh>
      {/* Glowing schematic screen */}
      <mesh position={[0, 1.33, 0.085]} rotation={[-0.36, 0, 0]}>
        <planeGeometry args={[1.26, 0.4]} />
        <meshStandardMaterial
          color="#17191c"
          emissive={highlighted ? '#ff7242' : '#d95427'}
          emissiveIntensity={highlighted ? 0.55 : 0.2}
          roughness={0.28}
        />
      </mesh>

      {/* Architectural mini-sculpture unique per system domain */}
      {meta.id === 'networking' && (
        <group position={[0, 1.72, -0.2]}>
          {[-0.35, 0, 0.35].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.22, 12]} />
              <meshStandardMaterial color="#f0ece3" emissive="#d95427" emissiveIntensity={highlighted ? 0.6 : 0.15} />
            </mesh>
          ))}
        </group>
      )}
      {meta.id === 'databases' && (
        <group position={[0, 1.72, -0.2]}>
          {[0, 0.11, 0.22].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.07, 20]} />
              <meshStandardMaterial color="#e6e1d7" emissive="#d95427" emissiveIntensity={highlighted ? 0.5 : 0.15} />
            </mesh>
          ))}
        </group>
      )}
      {meta.id === 'caching' && (
        <mesh position={[0, 1.76, -0.2]} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshStandardMaterial color="#f0ece3" emissive="#ff7242" emissiveIntensity={highlighted ? 0.75 : 0.28} wireframe />
        </mesh>
      )}
      {meta.id === 'distributed' && (
        <group position={[0, 1.78, -0.2]}>
          <mesh position={[-0.22, 0, 0]}>
            <octahedronGeometry args={[0.11]} />
            <meshStandardMaterial color="#e6e1d7" emissive="#d95427" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0.22, 0, 0]}>
            <octahedronGeometry args={[0.11]} />
            <meshStandardMaterial color="#e6e1d7" emissive="#d95427" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <octahedronGeometry args={[0.11]} />
            <meshStandardMaterial color="#e6e1d7" emissive="#d95427" emissiveIntensity={highlighted ? 0.8 : 0.3} />
          </mesh>
        </group>
      )}
      {meta.id === 'reliability' && (
        <mesh position={[0, 1.78, -0.2]}>
          <torusGeometry args={[0.18, 0.035, 10, 24]} />
          <meshStandardMaterial color="#f0ece3" emissive="#d95427" emissiveIntensity={highlighted ? 0.85 : 0.3} />
        </mesh>
      )}
      {meta.id === 'microservices' && (
        <group position={[0, 1.76, -0.2]}>
          {[-0.24, 0, 0.24].map((x, idx) => (
            <mesh key={x} position={[x, idx === 1 ? 0.12 : 0, 0]}>
              <boxGeometry args={[0.14, 0.14, 0.14]} />
              <meshStandardMaterial color="#e6e1d7" emissive="#d95427" emissiveIntensity={highlighted ? 0.7 : 0.2} />
            </mesh>
          ))}
        </group>
      )}

      {showLabel && (
        <Html position={[0, 2.28, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div
            className={`pointer-events-none select-none border px-2.5 py-1 text-center transition-colors ${
              highlighted
                ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[3px_3px_0px_#d95427]'
                : 'border-[#161719] bg-[#f6f3ed]/92 text-[#161719]'
            }`}
          >
            <p className="font-mono text-[8px] tracking-[0.18em] text-[#d95427] uppercase">
              {meta.code}
            </p>
            <p className="font-display text-[10px] font-bold uppercase whitespace-nowrap">
              {meta.title}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

export function SystemDesignLabScene() {
  const nearLabConsole = useWorldStore((s) => s.nearLabConsole);
  const nearbyConceptPlinth = useWorldStore((s) => s.nearbyConceptPlinth);
  const labConsoleState = useWorldStore((s) => s.labConsoleState);
  const labExitNearby = useWorldStore((s) => s.labExitNearby);

  const consoleActive = labConsoleState === 'active' || labConsoleState === 'entering';

  return (
    <group>
      <LabInteraction />

      {/* Controlled gallery lighting matching brutalist concrete + warm orange */}
      <color attach="background" args={['#141619']} />
      <fog attach="fog" args={['#141619', 16, 36]} />

      <ambientLight intensity={0.48} color="#f5efe6" />
      <hemisphereLight args={['#f6f3ed', '#22252b', 0.42]} />
      <directionalLight
        position={[5, 11, 6]}
        intensity={1.35}
        color="#fff6e9"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Overhead spotlight over central console */}
      <pointLight position={[0, 4.6, 0.2]} intensity={3.2} distance={14} color="#ffbe98" />
      <pointLight position={[-6.5, 3.8, -1.5]} intensity={1.1} distance={11} color="#f0ece3" />
      <pointLight position={[6.5, 3.8, -1.5]} intensity={1.1} distance={11} color="#f0ece3" />

      {/* Architectural Stone Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#d8d3c8" roughness={0.9} metalness={0.04} />
      </mesh>
      <gridHelper args={[22, 22, '#9a9488', '#c6c0b4']} position={[0, 0.004, 0]} />

      {/* Orange floor data conduit tracks connecting console to plinths */}
      {LAB_CONCEPT_PLINTHS.map((p) => {
        const len = Math.hypot(p.position[0], p.position[2]);
        const angle = Math.atan2(p.position[0], p.position[2]);
        const isHot = nearbyConceptPlinth === p.id;
        return (
          <mesh
            key={`conduit-${p.id}`}
            position={[p.position[0] * 0.5, 0.008, p.position[2] * 0.5]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.06, 0.008, len]} />
            <meshStandardMaterial
              color={isHot ? '#ff7242' : '#d95427'}
              emissive="#d95427"
              emissiveIntensity={isHot ? 1.4 : 0.45}
            />
          </mesh>
        );
      })}

      {/* Four Enclosure Walls (22m × 22m, height 6.4m) */}
      {/* North Wall */}
      <mesh position={[0, 3.2, -10.8]} receiveShadow>
        <boxGeometry args={[22, 6.4, 0.5]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.86} />
      </mesh>
      {/* Wall graphic datum strip on North wall */}
      <mesh position={[0, 3.5, -10.52]}>
        <boxGeometry args={[16, 0.06, 0.04]} />
        <meshStandardMaterial color="#d95427" emissive="#d95427" emissiveIntensity={0.65} />
      </mesh>

      {/* West Wall */}
      <mesh position={[-10.8, 3.2, 0]} receiveShadow>
        <boxGeometry args={[0.5, 6.4, 22]} />
        <meshStandardMaterial color="#272a30" roughness={0.88} />
      </mesh>
      {/* East Wall */}
      <mesh position={[10.8, 3.2, 0]} receiveShadow>
        <boxGeometry args={[0.5, 6.4, 22]} />
        <meshStandardMaterial color="#272a30" roughness={0.88} />
      </mesh>

      {/* South Wall with centered exit portal */}
      <mesh position={[-6.4, 3.2, 10.8]} receiveShadow>
        <boxGeometry args={[9.2, 6.4, 0.5]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.86} />
      </mesh>
      <mesh position={[6.4, 3.2, 10.8]} receiveShadow>
        <boxGeometry args={[9.2, 6.4, 0.5]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.86} />
      </mesh>
      <mesh position={[0, 5.1, 10.8]} receiveShadow>
        <boxGeometry args={[3.6, 2.6, 0.5]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.86} />
      </mesh>

      {/* South Exit Threshold Strip & Header */}
      <mesh position={[0, 0.015, 9.6]}>
        <boxGeometry args={[3.4, 0.02, 1.4]} />
        <meshStandardMaterial
          color="#161719"
          emissive={labExitNearby ? '#d95427' : '#3a3530'}
          emissiveIntensity={labExitNearby ? 0.65 : 0.15}
        />
      </mesh>
      <mesh position={[0, 3.85, 10.45]}>
        <boxGeometry args={[3.6, 0.2, 0.15]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={labExitNearby ? 1.4 : 0.6}
        />
      </mesh>

      {/* Brutalist Structural Pillars (corners & mid-span coffers) */}
      {[
        [-9.6, -9.6],
        [9.6, -9.6],
        [-9.6, 9.6],
        [9.6, 9.6],
        [-9.8, 0],
        [9.8, 0],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 3.2, cz]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 6.4, 1.1]} />
          <meshStandardMaterial color="#1f2227" roughness={0.82} />
        </mesh>
      ))}

      {/* Coffered Ceiling with Skylight Apertures */}
      <mesh position={[0, 6.4, -5.5]}>
        <boxGeometry args={[22, 0.4, 11]} />
        <meshStandardMaterial color="#1a1c20" roughness={0.9} />
      </mesh>
      <mesh position={[0, 6.4, 5.5]}>
        <boxGeometry args={[22, 0.4, 11]} />
        <meshStandardMaterial color="#1a1c20" roughness={0.9} />
      </mesh>
      {/* Overhead luminous skylight louver frame over console */}
      <mesh position={[0, 6.18, 0]}>
        <boxGeometry args={[5.4, 0.08, 4.4]} />
        <meshStandardMaterial
          color="#f6f3ed"
          emissive="#fff6e9"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Central Interactive Architecture Console */}
      <ArchitectureConsole highlighted={nearLabConsole} active={consoleActive} />

      {/* Six Peripheral System Design Concept Plinths */}
      {LAB_CONCEPT_PLINTHS.map((p) => (
        <ConceptPlinth
          key={p.id}
          meta={p}
          highlighted={nearbyConceptPlinth === p.id}
          showLabel={labConsoleState === 'exploring'}
        />
      ))}
    </group>
  );
}
