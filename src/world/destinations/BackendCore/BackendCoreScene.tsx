import { useWorldStore } from '../../systems/useWorldStore';
import { BACKEND_STATIONS, BACKEND_STATIONS_BY_ID } from './BackendCollisions';
import { BackendInteraction } from './BackendInteraction';
import { JavaCoreStation } from './JavaCoreStation';
import { MicroserviceNetwork } from './MicroserviceNetwork';
import { PersistenceEngine } from './PersistenceEngine';
import { RestGateway } from './RestGateway';
import { SecurityReactor } from './SecurityReactor';
import { SpringBootReactor } from './SpringBootReactor';
import { SpringContainer } from './SpringContainer';

export function BackendCoreScene() {
  const nearbyStation = useWorldStore((s) => s.nearbyBackendStation);
  const backendConsoleState = useWorldStore((s) => s.backendConsoleState);
  const backendExitNearby = useWorldStore((s) => s.backendExitNearby);

  const showLabels = backendConsoleState === 'exploring';
  const reactorActive = backendConsoleState === 'active' || backendConsoleState === 'entering';

  return (
    <group>
      <BackendInteraction />

      {/* Brutalist Backend Facility Atmospheric Lighting */}
      <color attach="background" args={['#141619']} />
      <fog attach="fog" args={['#141619', 18, 40]} />

      <ambientLight intensity={0.46} color="#f5efe6" />
      <hemisphereLight args={['#f6f3ed', '#22252b', 0.42]} />
      <directionalLight
        position={[6, 12, 7]}
        intensity={1.38}
        color="#fff6e9"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Warm reactor core light & gallery washes */}
      <pointLight position={[0, 4.8, 0]} intensity={3.6} distance={16} color="#ffbc96" />
      <pointLight position={[-6.8, 3.6, 0]} intensity={1.2} distance={12} color="#f0ece3" />
      <pointLight position={[6.8, 3.6, 0]} intensity={1.2} distance={12} color="#f0ece3" />

      {/* Architectural Stone Floor (24m x 24m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#d8d3c8" roughness={0.9} metalness={0.05} />
      </mesh>
      <gridHelper args={[24, 24, '#9a9488', '#c6c0b4']} position={[0, 0.004, 0]} />

      {/* Orange floor data buses linking Reactor to the 6 surrounding subsystems */}
      {BACKEND_STATIONS.filter((s) => s.id !== 'reactor').map((s) => {
        const len = Math.hypot(s.position[0], s.position[2]);
        const ang = Math.atan2(s.position[0], s.position[2]);
        const hot = nearbyStation === s.id || nearbyStation === 'reactor';
        return (
          <mesh
            key={`bus-${s.id}`}
            position={[s.position[0] * 0.5, 0.008, s.position[2] * 0.5]}
            rotation={[0, ang, 0]}
          >
            <boxGeometry args={[0.075, 0.008, len]} />
            <meshStandardMaterial
              color={hot ? '#ff7242' : '#d95427'}
              emissive="#d95427"
              emissiveIntensity={hot ? 1.45 : 0.45}
            />
          </mesh>
        );
      })}

      {/* Brutalist Perimeter Server Enclosure Walls (24m x 24m) */}
      <mesh position={[0, 3.5, -11.8]} receiveShadow>
        <boxGeometry args={[24, 7.0, 0.5]} />
        <meshStandardMaterial color="#272a30" roughness={0.88} />
      </mesh>
      <mesh position={[-11.8, 3.5, 0]} receiveShadow>
        <boxGeometry args={[0.5, 7.0, 24]} />
        <meshStandardMaterial color="#25282e" roughness={0.88} />
      </mesh>
      <mesh position={[11.8, 3.5, 0]} receiveShadow>
        <boxGeometry args={[0.5, 7.0, 24]} />
        <meshStandardMaterial color="#25282e" roughness={0.88} />
      </mesh>

      {/* Wall Server Fin Buttresses */}
      {[-7.5, -3.5, 3.5, 7.5].map((wx, idx) => (
        <group key={`fin-n-${idx}`}>
          <mesh position={[wx, 3.5, -11.35]} castShadow>
            <boxGeometry args={[0.45, 7.0, 0.55]} />
            <meshStandardMaterial color="#1d2025" roughness={0.82} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.8, -11.52]}>
        <boxGeometry args={[17, 0.06, 0.04]} />
        <meshStandardMaterial color="#d95427" emissive="#d95427" emissiveIntensity={0.65} />
      </mesh>

      {/* South Wall with centered exit portal */}
      <mesh position={[-6.9, 3.5, 11.8]} receiveShadow>
        <boxGeometry args={[10.2, 7.0, 0.5]} />
        <meshStandardMaterial color="#272a30" roughness={0.88} />
      </mesh>
      <mesh position={[6.9, 3.5, 11.8]} receiveShadow>
        <boxGeometry args={[10.2, 7.0, 0.5]} />
        <meshStandardMaterial color="#272a30" roughness={0.88} />
      </mesh>
      <mesh position={[0, 5.4, 11.8]} receiveShadow>
        <boxGeometry args={[3.6, 3.2, 0.5]} />
        <meshStandardMaterial color="#272a30" roughness={0.88} />
      </mesh>

      {/* Exit Threshold Pad & Header */}
      <mesh position={[0, 0.015, 10.6]}>
        <boxGeometry args={[3.4, 0.02, 1.4]} />
        <meshStandardMaterial
          color="#161719"
          emissive={backendExitNearby ? '#d95427' : '#3a3530'}
          emissiveIntensity={backendExitNearby ? 0.65 : 0.15}
        />
      </mesh>
      <mesh position={[0, 3.9, 11.45]}>
        <boxGeometry args={[3.6, 0.2, 0.15]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={backendExitNearby ? 1.4 : 0.6}
        />
      </mesh>

      {/* Corner Pillars & Coffered Ceiling Skylight Frame */}
      {[
        [-10.6, -10.6],
        [10.6, -10.6],
        [-10.6, 10.6],
        [10.6, 10.6],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 3.5, cz]} castShadow receiveShadow>
          <boxGeometry args={[1.2, 7.0, 1.2]} />
          <meshStandardMaterial color="#1b1e23" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 7.0, -6]}>
        <boxGeometry args={[24, 0.4, 12]} />
        <meshStandardMaterial color="#181a1f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 7.0, 6]}>
        <boxGeometry args={[24, 0.4, 12]} />
        <meshStandardMaterial color="#181a1f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 6.78, 0]}>
        <cylinderGeometry args={[3.2, 3.2, 0.08, 24]} />
        <meshStandardMaterial color="#f6f3ed" emissive="#fff6e9" emissiveIntensity={0.42} />
      </mesh>

      {/* Central Spring Boot Reactor */}
      <SpringBootReactor
        highlighted={nearbyStation === 'reactor'}
        active={reactorActive}
      />

      {/* Six Unique Surrounding Backend Installations */}
      <JavaCoreStation
        meta={BACKEND_STATIONS_BY_ID['java-core']}
        highlighted={nearbyStation === 'java-core'}
        showLabel={showLabels}
      />
      <SpringContainer
        meta={BACKEND_STATIONS_BY_ID['spring-container']}
        highlighted={nearbyStation === 'spring-container'}
        showLabel={showLabels}
      />
      <RestGateway
        meta={BACKEND_STATIONS_BY_ID['rest-gateway']}
        highlighted={nearbyStation === 'rest-gateway'}
        showLabel={showLabels}
      />
      <SecurityReactor
        meta={BACKEND_STATIONS_BY_ID['security-reactor']}
        highlighted={nearbyStation === 'security-reactor'}
        showLabel={showLabels}
      />
      <PersistenceEngine
        meta={BACKEND_STATIONS_BY_ID['persistence-engine']}
        highlighted={nearbyStation === 'persistence-engine'}
        showLabel={showLabels}
      />
      <MicroserviceNetwork
        meta={BACKEND_STATIONS_BY_ID['microservice-network']}
        highlighted={nearbyStation === 'microservice-network'}
        showLabel={showLabels}
      />
    </group>
  );
}
