import { useWorldStore } from '../../systems/useWorldStore';
import { ARCADE_STATIONS_BY_ID } from './ArcadeCollisions';
import { ArcadeInteraction } from './ArcadeInteraction';
import { ArcadeScoreboard } from './ArcadeScoreboard';
import { PacketRunCabinet } from './PacketRunCabinet';
import { StacktraceCabinet } from './StacktraceCabinet';

export function ArcadeSectorScene() {
  const nearbyStation = useWorldStore((s) => s.nearbyArcadeStation);
  const arcadeMachineState = useWorldStore((s) => s.arcadeMachineState);
  const arcadeExitNearby = useWorldStore((s) => s.arcadeExitNearby);

  const showLabels = arcadeMachineState === 'exploring';

  return (
    <group>
      <ArcadeInteraction />

      {/* Brutalist Underground Arcade Atmospheric Lighting */}
      <color attach="background" args={['#111316']} />
      <fog attach="fog" args={['#111316', 16, 36]} />

      <ambientLight intensity={0.42} color="#f5efe6" />
      <hemisphereLight args={['#f6f3ed', '#191b1f', 0.36]} />
      <directionalLight
        position={[4, 10, 6]}
        intensity={1.15}
        color="#fff6e9"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Focused spotlights illuminating the two machines and scoreboard */}
      <pointLight position={[-4.4, 4.2, -1.8]} intensity={2.4} distance={10} color="#ffaa7a" />
      <pointLight position={[4.4, 4.2, -1.8]} intensity={2.4} distance={10} color="#ffaa7a" />
      <pointLight position={[0, 4.4, -5.2]} intensity={2.0} distance={11} color="#f6f3ed" />

      {/* Dark Graphite Terrazzo / Concrete Arcade Floor (21m x 19m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 19]} />
        <meshStandardMaterial color="#21242a" roughness={0.84} metalness={0.12} />
      </mesh>
      <gridHelper args={[20, 20, '#d95427', '#2f333b']} position={[0, 0.004, 0]} />

      {/* Floor Data Pathway Strips guiding from Entrance to both Cabinets */}
      <mesh position={[-2.2, 0.009, 1.8]} rotation={[0, 0.42, 0]}>
        <boxGeometry args={[0.08, 0.008, 7.6]} />
        <meshStandardMaterial color="#d95427" emissive="#d95427" emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[2.2, 0.009, 1.8]} rotation={[0, -0.42, 0]}>
        <boxGeometry args={[0.08, 0.008, 7.6]} />
        <meshStandardMaterial color="#d95427" emissive="#d95427" emissiveIntensity={0.65} />
      </mesh>

      {/* Enclosure Walls */}
      <mesh position={[0, 3.2, -9.3]} receiveShadow>
        <boxGeometry args={[21, 6.4, 0.5]} />
        <meshStandardMaterial color="#1a1c21" roughness={0.88} />
      </mesh>
      <mesh position={[-10.4, 3.2, 0]} receiveShadow>
        <boxGeometry args={[0.5, 6.4, 19]} />
        <meshStandardMaterial color="#1a1c21" roughness={0.88} />
      </mesh>
      <mesh position={[10.4, 3.2, 0]} receiveShadow>
        <boxGeometry args={[0.5, 6.4, 19]} />
        <meshStandardMaterial color="#1a1c21" roughness={0.88} />
      </mesh>

      {/* South Entrance Portal with Exit Threshold */}
      <mesh position={[-5.9, 3.2, 9.3]} receiveShadow>
        <boxGeometry args={[9.2, 6.4, 0.5]} />
        <meshStandardMaterial color="#1a1c21" roughness={0.88} />
      </mesh>
      <mesh position={[5.9, 3.2, 9.3]} receiveShadow>
        <boxGeometry args={[9.2, 6.4, 0.5]} />
        <meshStandardMaterial color="#1a1c21" roughness={0.88} />
      </mesh>
      <mesh position={[0, 5.1, 9.3]} receiveShadow>
        <boxGeometry args={[3.6, 2.6, 0.5]} />
        <meshStandardMaterial color="#d95427" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.015, 8.2]}>
        <boxGeometry args={[3.4, 0.02, 1.4]} />
        <meshStandardMaterial
          color="#161719"
          emissive={arcadeExitNearby ? '#d95427' : '#3a3530'}
          emissiveIntensity={arcadeExitNearby ? 0.75 : 0.2}
        />
      </mesh>
      <mesh position={[0, 3.85, 8.95]}>
        <boxGeometry args={[3.6, 0.2, 0.15]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={arcadeExitNearby ? 1.5 : 0.65}
        />
      </mesh>

      {/* Structural Vault Ceiling Rib Beams */}
      {[-6.5, -2.5, 1.5, 5.5].map((zPos, i) => (
        <mesh key={i} position={[0, 6.0, zPos]}>
          <boxGeometry args={[20.8, 0.35, 0.45]} />
          <meshStandardMaterial color="#15171b" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 6.4, 0]}>
        <boxGeometry args={[21, 0.4, 19]} />
        <meshStandardMaterial color="#131518" roughness={0.92} />
      </mesh>

      {/* Machine 01 — STACKTRACE Cabinet */}
      <StacktraceCabinet
        meta={ARCADE_STATIONS_BY_ID['stacktrace']}
        highlighted={nearbyStation === 'stacktrace'}
        showLabel={showLabels}
      />

      {/* Machine 02 — PACKET RUN Cabinet */}
      <PacketRunCabinet
        meta={ARCADE_STATIONS_BY_ID['packet-run']}
        highlighted={nearbyStation === 'packet-run'}
        showLabel={showLabels}
      />

      {/* Central Scoreboard Monolith */}
      <ArcadeScoreboard
        meta={ARCADE_STATIONS_BY_ID['scoreboard']}
        highlighted={nearbyStation === 'scoreboard'}
        showBoardScreen={showLabels}
      />
    </group>
  );
}
