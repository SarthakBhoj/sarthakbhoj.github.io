import { Html } from '@react-three/drei';
import { useArcadeStore } from '../../../store/arcadeStore';
import type { ArcadeStationMeta } from './ArcadeCollisions';

export function ArcadeScoreboard({
  meta,
  highlighted,
  showBoardScreen,
}: {
  meta: ArcadeStationMeta;
  highlighted: boolean;
  showBoardScreen: boolean;
}) {
  const progress = useArcadeStore((s) => s.progress);
  const hasAnyScore =
    progress.stacktraceBest > 0 ||
    progress.packetRunBest > 0 ||
    progress.unlockedAchievements.length > 0;

  return (
    <group position={meta.position} rotation={[0, meta.facingYaw, 0]}>
      {/* Brutalist Monument Slab */}
      <mesh position={[0, 1.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 3.5, 0.68]} />
        <meshStandardMaterial color="#1f2228" roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.58, 0]} castShadow>
        <boxGeometry args={[4.65, 0.22, 0.8]} />
        <meshStandardMaterial
          color="#d95427"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 0.9 : 0.35}
        />
      </mesh>

      {/* Recessed Display Frame */}
      <mesh position={[0, 1.9, 0.36]}>
        <planeGeometry args={[3.9, 2.3]} />
        <meshStandardMaterial
          color="#101215"
          emissive="#d95427"
          emissiveIntensity={highlighted ? 0.16 : 0.06}
        />
      </mesh>

      {/* Live Local Scoreboard Texture Overlay (always shows real saved browser records) */}
      {showBoardScreen && (
        <Html
          position={[0, 1.95, 0.38]}
          transform
          distanceFactor={4.8}
          zIndexRange={[8, 0]}
        >
          <div className="pointer-events-none w-[360px] select-none border-2 border-[#d95427] bg-[#121417]/96 p-3.5 text-[#f6f3ed] shadow-lg">
            <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
              <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#ff865c] uppercase">
                SARTHAK ARCADE // LOCAL RECORDS
              </span>
              <span className="font-mono text-[8px] text-white/55 uppercase">
                Browser Storage
              </span>
            </div>

            {!hasAnyScore ? (
              <div className="py-5 text-center">
                <p className="font-display text-sm font-bold text-[#f6f3ed]">
                  NO LOCAL SCORES RECORDED YET
                </p>
                <p className="mt-1 font-mono text-[9px] text-white/60">
                  Play STACKTRACE (left) or PACKET RUN (right) to set personal records.
                </p>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="border border-white/15 bg-[#1b1e23] px-2.5 py-1.5">
                    <p className="font-mono text-[8px] text-white/55 uppercase">
                      Stacktrace Best
                    </p>
                    <p className="font-display text-lg font-bold text-[#ff865c]">
                      {progress.stacktraceBest}
                    </p>
                  </div>
                  <div className="border border-white/15 bg-[#1b1e23] px-2.5 py-1.5">
                    <p className="font-mono text-[8px] text-white/55 uppercase">
                      Packet Run Best
                    </p>
                    <p className="font-display text-lg font-bold text-[#ff865c]">
                      {progress.packetRunBest}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between font-mono text-[9px] text-white/75">
                  <span>
                    Achievements: {progress.unlockedAchievements.length} / 5
                  </span>
                  <span>Runs Logged: {progress.recentRuns.length}</span>
                </div>
              </div>
            )}

            <p className="mt-2 border-t border-white/10 pt-1.5 text-center font-mono text-[8px] tracking-wider text-white/60 uppercase">
              [E] Inspect Full Scoreboard & Achievements
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}
