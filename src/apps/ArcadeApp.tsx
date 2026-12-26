import { useState } from 'react';
import { Bug, Cpu, Gamepad2, Play, Trophy } from 'lucide-react';
import { PacketRunGame } from '../games/packetrun/PacketRunGame';
import { StacktraceGame } from '../games/stacktrace/StacktraceGame';
import type { Difficulty } from '../games/stacktrace/challenges';
import { loadArcadeProgress } from '../games/storage';

type ArcadeView = 'hub' | 'stacktrace' | 'packetrun';

export function ArcadeApp() {
  const [view, setView] = useState<ArcadeView>('hub');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [progress, setProgress] = useState(() => loadArcadeProgress());

  const refreshProgress = () => setProgress(loadArcadeProgress());

  if (view === 'stacktrace') {
    return (
      <StacktraceGame
        difficultyFilter={difficulty}
        onExit={() => {
          refreshProgress();
          setView('hub');
        }}
        onProgressChange={refreshProgress}
      />
    );
  }

  if (view === 'packetrun') {
    return (
      <PacketRunGame
        onExit={() => {
          refreshProgress();
          setView('hub');
        }}
        onProgressChange={refreshProgress}
      />
    );
  }

  return (
    <div className="studio-grid-dark min-h-full bg-[#111316] text-[#f6f3ed]">
      {/* Tactile Hardware Cartridge Bay Header (inspired by Direction 03) */}
      <header className="relative border-b border-white/14 bg-[#1a1c20] px-6 py-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#d95427] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#f6f3ed] uppercase">
              <Gamepad2 className="h-3 w-3" />
              Cartridge Bay / 03
            </div>
            <h1 className="font-display mt-3 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              SARTHAK ARCADE
            </h1>
            <p className="mt-1 font-mono text-xs text-[#f6f3ed]/60">
              &ldquo;Take a break from debugging.&rdquo; — Local high scores
              saved automatically.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 font-mono text-[11px]">
            <div className="border border-white/16 bg-[#111316] px-3 py-2">
              <p className="flex items-center gap-1.5 text-[9px] text-[#f6f3ed]/45 uppercase">
                <Trophy className="h-3 w-3 text-[#d95427]" />
                Stacktrace Best
              </p>
              <p className="mt-0.5 text-lg font-semibold text-[#f6f3ed]">
                {progress.stacktraceBest}
              </p>
            </div>
            <div className="border border-white/16 bg-[#111316] px-3 py-2">
              <p className="flex items-center gap-1.5 text-[9px] text-[#f6f3ed]/45 uppercase">
                <Trophy className="h-3 w-3 text-[#d95427]" />
                Packet Run Best
              </p>
              <p className="mt-0.5 text-lg font-semibold text-[#f6f3ed]">
                {progress.packetRunBest}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Hardware Cartridge Slots */}
      <div className="grid gap-5 p-6 sm:p-8 lg:grid-cols-2">
        {/* Cartridge A: STACKTRACE */}
        <article className="relative flex flex-col justify-between border-2 border-[#d95427] bg-[#191b1f] p-5 shadow-[6px_6px_0px_rgba(217,84,39,0.22)]">
          {/* Corner hardware ticks */}
          <span className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#d95427]" />
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#d95427] uppercase">
                CART-A // Incident Sim
              </span>
              <Bug className="h-5 w-5 text-[#d95427]" />
            </div>
            <h2 className="font-display mt-3 text-2xl font-bold tracking-tight">
              STACKTRACE
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-[#f6f3ed]/55">
              Java &amp; Spring Boot Debugging Game
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#f6f3ed]/78">
              Examine realistic logs and Java source snippets, click the exact
              buggy line, and apply the right fix before the SLA timer expires.
            </p>

            {/* Recessed mini preview bar */}
            <div className="mt-4 border border-white/12 bg-[#0d0e10] px-3 py-2 font-mono text-[10px] text-[#f6f3ed]/65">
              <span className="text-[#d95427]">ERR</span> NullPointerException · 12 cases · Lives, Hints &amp; Streaks
            </div>

            <div className="mt-4">
              <p className="mb-1.5 font-mono text-[10px] tracking-wider text-[#f6f3ed]/45 uppercase">
                Difficulty
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
                      difficulty === lvl
                        ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                        : 'border-white/18 text-[#f6f3ed]/70 hover:border-white/45'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setView('stacktrace')}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 border border-[#d95427] bg-[#d95427] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
          >
            <Play className="h-3.5 w-3.5" />
            Insert &amp; Start Stacktrace
          </button>
        </article>

        {/* Cartridge B: PACKET RUN */}
        <article className="relative flex flex-col justify-between border-2 border-white/25 bg-[#191b1f] p-5 shadow-[6px_6px_0px_rgba(246,243,237,0.1)]">
          <span className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#78c091]" />
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#78c091] uppercase">
                CART-B // 2D Network Canvas
              </span>
              <Cpu className="h-5 w-5 text-[#78c091]" />
            </div>
            <h2 className="font-display mt-3 text-2xl font-bold tracking-tight">
              PACKET RUN
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-[#f6f3ed]/55">
              Subnet Routing Arcade
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#f6f3ed]/78">
              Guide a live data packet across 3 progressively tighter network
              subnets. Collect gold cache tokens, dodge patrolling timeout
              scanners, and hit the SRV node before TTL expires.
            </p>

            {/* Miniature dot-matrix screen preview */}
            <div className="mt-4 flex items-center justify-between border border-white/12 bg-[#0d0e10] px-3 py-2 font-mono text-[10px] text-[#f6f3ed]/70">
              <span>WASD / Arrows · P Pause · Mobile D-pad</span>
              <span className="text-[#78c091]">
                {progress.packetRunHighestLevel > 0
                  ? `LVL-0${progress.packetRunHighestLevel}`
                  : '3 LVLS'}
              </span>
            </div>

            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2 flex-1 ${
                    i % 4 === 0
                      ? 'bg-[#d95427]'
                      : i % 3 === 0
                        ? 'bg-[#e5be6a]/75'
                        : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setView('packetrun')}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 border border-[#f6f3ed] bg-[#f6f3ed] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#111316] uppercase transition-colors hover:border-[#d95427] hover:bg-[#d95427] hover:text-[#f6f3ed]"
          >
            <Play className="h-3.5 w-3.5" />
            Insert &amp; Start Packet Run
          </button>
        </article>
      </div>
    </div>
  );
}
