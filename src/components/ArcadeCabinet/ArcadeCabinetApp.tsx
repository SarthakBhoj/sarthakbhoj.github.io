import { useState } from 'react';
import {
  Award,
  Bug,
  Cpu,
  Gamepad2,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PacketRunGame } from '../../games/packetrun/PacketRunGame';
import { PACKET_LEVELS } from '../../games/packetrun/levels';
import { arcadeAudio } from '../../games/sound';
import { StacktraceGame } from '../../games/stacktrace/StacktraceGame';
import type { Difficulty } from '../../games/stacktrace/challenges';
import { ARCADE_ACHIEVEMENTS } from '../../games/storage';
import { useArcadeStore } from '../../store/arcadeStore';
import type { ArcadeStationId } from '../../world/destinations/ArcadeSector/ArcadeCollisions';

interface ArcadeCabinetAppProps {
  initialStationId: ArcadeStationId;
  onExitArcadeMachine: () => void;
}

export function ArcadeCabinetApp({
  initialStationId,
  onExitArcadeMachine,
}: ArcadeCabinetAppProps) {
  const [station, setStation] = useState<ArcadeStationId>(initialStationId);
  const [screenMode, setScreenMode] = useState<'menu' | 'playing'>('menu');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [packetStartLevel, setPacketStartLevel] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const progress = useArcadeStore((s) => s.progress);
  const refresh = useArcadeStore((s) => s.refresh);
  const toggleMuted = useArcadeStore((s) => s.toggleMuted);
  const resetRecords = useArcadeStore((s) => s.resetRecords);

  const startActiveGame = () => {
    arcadeAudio.playClick();
    setScreenMode('playing');
  };

  if (screenMode === 'playing' && station === 'stacktrace') {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col bg-[#0b0d10]/95 p-2 sm:p-4"
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden border-2 border-[#d95427] bg-[#141517] shadow-[0_28px_72px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between border-b border-white/15 bg-[#101214] px-3.5 py-2 font-mono text-[10px] text-[#f6f3ed]">
            <span className="text-[#ff865c] uppercase">CAB-01 // STACKTRACE</span>
            <button
              type="button"
              onClick={onExitArcadeMachine}
              className="inline-flex items-center gap-1 border border-white/25 px-2 py-0.5 text-[9px] uppercase hover:border-[#d95427] hover:bg-[#d95427]"
            >
              <LogOut className="h-3 w-3" /> Exit to Arcade Room
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <StacktraceGame
              difficultyFilter={difficulty}
              onExit={() => {
                refresh();
                setScreenMode('menu');
              }}
              onProgressChange={refresh}
            />
          </div>
        </div>
      </div>
    );
  }

  if (screenMode === 'playing' && station === 'packet-run') {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col bg-[#0b0d10]/95 p-2 sm:p-4"
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden border-2 border-[#78c091] bg-[#141517] shadow-[0_28px_72px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between border-b border-white/15 bg-[#101214] px-3.5 py-2 font-mono text-[10px] text-[#f6f3ed]">
            <span className="text-[#78c091] uppercase">CAB-02 // PACKET RUN</span>
            <button
              type="button"
              onClick={onExitArcadeMachine}
              className="inline-flex items-center gap-1 border border-white/25 px-2 py-0.5 text-[9px] uppercase hover:border-[#d95427] hover:bg-[#d95427]"
            >
              <LogOut className="h-3 w-3" /> Exit to Arcade Room
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <PacketRunGame
              initialLevelIndex={packetStartLevel}
              onExit={() => {
                refresh();
                setScreenMode('menu');
              }}
              onProgressChange={refresh}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d10]/90 p-3 backdrop-blur-xs md:p-6"
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border-2 border-[#d95427] bg-[#14161a] text-[#f6f3ed] shadow-[0_28px_80px_rgba(0,0,0,0.7)]">
        {/* Cabinet Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#101215] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#d95427] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              SARTHAK ARCADE
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
              DEBUG. PLAY. COMPETE.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMuted}
              className="inline-flex items-center gap-1 border border-white/25 px-2.5 py-1 font-mono text-[10px] uppercase hover:border-[#d95427]"
            >
              {progress.soundMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#d95427]" /> Muted
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#78c091]" /> SFX On
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onExitArcadeMachine}
              className="inline-flex items-center gap-1.5 border border-[#f6f3ed] bg-[#f6f3ed] px-3 py-1 font-mono text-[10px] font-bold text-[#14161a] uppercase hover:border-[#d95427] hover:bg-[#d95427] hover:text-white"
            >
              <LogOut className="h-3 w-3" /> Exit to Arcade
            </button>
          </div>
        </header>

        {/* Cabinet Switcher Strip */}
        <div className="flex flex-wrap gap-1 border-b border-white/15 bg-[#1a1d22] px-4 py-2 font-mono text-[10px]">
          {(
            [
              { id: 'stacktrace', label: '01 STACKTRACE', icon: Bug },
              { id: 'packet-run', label: '02 PACKET RUN', icon: Cpu },
              { id: 'scoreboard', label: 'LOCAL RECORDS & ACHIEVEMENTS', icon: Trophy },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = station === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  arcadeAudio.playClick();
                  setStation(tab.id);
                  setConfirmReset(false);
                }}
                className={`inline-flex items-center gap-1.5 border px-3 py-1 uppercase transition-colors ${
                  active
                    ? 'border-[#d95427] bg-[#d95427] font-bold text-white'
                    : 'border-white/20 bg-[#14161a] text-white/75 hover:border-white/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {station === 'stacktrace' && (
            <div className="grid gap-5 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#ff865c] uppercase">
                    CAB-01 // DEBUGGING ARCADE
                  </p>
                  <h3 className="font-display mt-1 text-3xl font-bold">
                    STACKTRACE
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                    A Spring Boot &amp; Java backend is throwing production errors. Inspect the code and log trace under SLA time pressure, identify the exact buggy line, and patch the root cause.
                  </p>
                </div>

                <div className="border border-white/15 bg-[#1b1e23] p-3.5 font-mono text-[10px] space-y-1.5">
                  <p className="font-bold text-[#ff865c] uppercase">Rules &amp; Scoring</p>
                  <p>• 12 validated incident challenges covering NPEs, REST status codes, @Valid, SQL/JPQL, @Transactional, Exceptions, DI, JPA N+1, Equality &amp; Spring Security.</p>
                  <p>• Base +100..+150 pts · Fast Speed Bonus (up to +50) · Streak Bonus (+20/streak).</p>
                  <p>• 3 System Integrity Lives — failing a patch or letting the SLA timer expire costs 1 life.</p>
                  <p className="text-white/50">
                    Note: Evaluated against validated challenge patches (does not run live Java compilation).
                  </p>
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[10px] font-bold text-white/70 uppercase">
                    Select Difficulty Deck
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['All', 'Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`border px-3 py-1 font-mono text-[10px] uppercase ${
                          difficulty === lvl
                            ? 'border-[#d95427] bg-[#d95427] font-bold text-white'
                            : 'border-white/20 bg-[#1b1e23] text-white/75 hover:border-white/45'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between border border-white/15 bg-[#191c21] p-4 md:col-span-5">
                <div className="space-y-3 font-mono">
                  <div className="border-b border-white/15 pb-2.5">
                    <p className="text-[9px] text-white/55 uppercase">
                      Local Personal Best
                    </p>
                    <p className="font-display mt-0.5 text-3xl font-bold text-[#ff865c]">
                      {progress.stacktraceBest} PTS
                    </p>
                  </div>
                  <p className="text-[10px] text-white/75">
                    Total Incidents Resolved:{' '}
                    <strong className="text-white">{progress.stacktraceClearedCount}</strong>
                  </p>
                  <p className="text-[10px] text-white/75">
                    Full Runs Cleared:{' '}
                    <strong className="text-white">{progress.stacktraceWins}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startActiveGame}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#d95427] px-4 py-3 font-mono text-xs font-bold text-white uppercase hover:bg-[#be441c]"
                >
                  <Play className="h-4 w-4" /> Start Game
                </button>
              </div>
            </div>
          )}

          {station === 'packet-run' && (
            <div className="grid gap-5 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#78c091] uppercase">
                    CAB-02 // NETWORK SURVIVAL GAME
                  </p>
                  <h3 className="font-display mt-1 text-3xl font-bold">
                    PACKET RUN
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                    Navigate a live packet through three escalating subnet topologies to reach the destination server (`SRV`). Collect cache tokens, bypass `TTL` timeout zones (`-2s`), and evade moving firewall scanners.
                  </p>
                </div>

                <div className="border border-white/15 bg-[#1b1e23] p-3.5 font-mono text-[10px] space-y-1.5">
                  <p className="font-bold text-[#78c091] uppercase">Controls &amp; Scoring</p>
                  <p>• Desktop: WASD / Arrow Keys · P or Esc to Pause.</p>
                  <p>• Mobile / Tablet: Responsive on-screen D-Pad + Touch toggle inside arena.</p>
                  <p>• Cache Token (`◆`): +50 pts · Destination Server (`SRV`): +200 + remaining TTL bonus.</p>
                  <p>• Timeout Hazard (`TTL` tile): Drains 2 seconds · Firewall Scanner: Drops 1 life.</p>
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[10px] font-bold text-white/70 uppercase">
                    Starting Level
                  </p>
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    {PACKET_LEVELS.map((lvl, idx) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setPacketStartLevel(idx)}
                        className={`border p-2 text-left font-mono transition-colors ${
                          packetStartLevel === idx
                            ? 'border-[#78c091] bg-[#78c091]/18 text-white'
                            : 'border-white/20 bg-[#1b1e23] text-white/70 hover:border-white/45'
                        }`}
                      >
                        <p className="text-[9px] text-[#78c091] font-bold">{lvl.code}</p>
                        <p className="text-[10px] font-bold">{lvl.name}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between border border-white/15 bg-[#191c21] p-4 md:col-span-5">
                <div className="space-y-3 font-mono">
                  <div className="border-b border-white/15 pb-2.5">
                    <p className="text-[9px] text-white/55 uppercase">
                      Local Personal Best
                    </p>
                    <p className="font-display mt-0.5 text-3xl font-bold text-[#78c091]">
                      {progress.packetRunBest} PTS
                    </p>
                  </div>
                  <p className="text-[10px] text-white/75">
                    Highest Subnet Cleared:{' '}
                    <strong className="text-white">
                      {progress.packetRunHighestLevel > 0
                        ? `Level 0${progress.packetRunHighestLevel}`
                        : 'None yet'}
                    </strong>
                  </p>
                  <p className="text-[10px] text-white/75">
                    Campaign Completions:{' '}
                    <strong className="text-white">{progress.packetRunWins}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startActiveGame}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#d95427] px-4 py-3 font-mono text-xs font-bold text-white uppercase hover:bg-[#be441c]"
                >
                  <Gamepad2 className="h-4 w-4" /> Start Packet Run
                </button>
              </div>
            </div>
          )}

          {station === 'scoreboard' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div>
                  <p className="font-mono text-[9px] text-[#ff865c] uppercase">
                    Local Browser Storage Only — Not a Global Leaderboard
                  </p>
                  <h3 className="font-display text-2xl font-bold">
                    Personal Records &amp; Achievements
                  </h3>
                </div>
                <div>
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1 border border-white/25 px-2.5 py-1 font-mono text-[10px] text-white/75 uppercase hover:border-[#b91c1c] hover:text-[#ff7a7a]"
                    >
                      <Trash2 className="h-3 w-3" /> Reset Records
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          resetRecords();
                          setConfirmReset(false);
                        }}
                        className="bg-[#b91c1c] px-2.5 py-1 font-mono text-[10px] font-bold text-white uppercase"
                      >
                        Confirm Erase
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="border border-white/25 px-2 py-1 font-mono text-[10px] uppercase"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Bests */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="border border-[#d95427]/50 bg-[#1a1d22] p-4">
                  <p className="font-mono text-[9px] text-[#ff865c] uppercase">
                    STACKTRACE Personal Best
                  </p>
                  <p className="font-display mt-1 text-3xl font-bold">
                    {progress.stacktraceBest} PTS
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-white/60">
                    {progress.stacktraceClearedCount} incidents fixed · {progress.stacktraceWins} full clears
                  </p>
                </div>
                <div className="border border-[#78c091]/50 bg-[#1a1d22] p-4">
                  <p className="font-mono text-[9px] text-[#78c091] uppercase">
                    PACKET RUN Personal Best
                  </p>
                  <p className="font-display mt-1 text-3xl font-bold">
                    {progress.packetRunBest} PTS
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-white/60">
                    Highest subnet: LVL-0{progress.packetRunHighestLevel} · {progress.packetRunWins} wins
                  </p>
                </div>
              </div>

              {/* Achievements */}
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold text-white/75 uppercase">
                  Arcade Achievements ({progress.unlockedAchievements.length} / {ARCADE_ACHIEVEMENTS.length})
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {ARCADE_ACHIEVEMENTS.map((ach) => {
                    const unlocked = progress.unlockedAchievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`border p-3 ${
                          unlocked
                            ? 'border-[#d95427] bg-[#d95427]/12'
                            : 'border-white/15 bg-[#191b20] opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xs font-bold">{ach.title}</span>
                          {unlocked ? (
                            <Award className="h-4 w-4 text-[#ff865c]" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-white/40" />
                          )}
                        </div>
                        <p className="mt-1 font-mono text-[9px] leading-snug text-white/70">
                          {ach.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Local Results */}
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold text-white/75 uppercase">
                  Recent Local Runs
                </p>
                {progress.recentRuns.length === 0 ? (
                  <div className="border border-dashed border-white/20 bg-[#191b20] p-4 text-center font-mono text-[10px] text-white/60">
                    No runs recorded in local storage yet. Play either cabinet to populate this log.
                  </div>
                ) : (
                  <div className="divide-y divide-white/10 border border-white/15 bg-[#191b20]">
                    {progress.recentRuns.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[10px]"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.5 text-[8px] font-bold ${
                              r.game === 'STACKTRACE'
                                ? 'bg-[#d95427] text-white'
                                : 'bg-[#78c091] text-[#141517]'
                            }`}
                          >
                            {r.game}
                          </span>
                          <span className="text-white/85">{r.summary}</span>
                        </div>
                        <span className="font-bold text-[#ff865c]">{r.score} PTS</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
