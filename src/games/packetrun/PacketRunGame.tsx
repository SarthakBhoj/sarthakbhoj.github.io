import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { arcadeAudio } from '../sound';
import { useArcadeStore } from '../../store/arcadeStore';
import { useWindowStore } from '../../store/useWindowStore';
import {
  calculateLevelClearBonus,
  collectTokens,
  findTileChar,
  isTimeoutTile,
  isWalkableTile,
} from './GameEngine';
import { PACKET_LEVELS } from './levels';

interface PacketRunGameProps {
  onExit: () => void;
  onProgressChange: () => void;
  initialLevelIndex?: number;
}

type GameStatus = 'playing' | 'paused' | 'level-clear' | 'won' | 'gameover';

function findChar(grid: string[], ch: string): { x: number; y: number } {
  for (let y = 0; y < grid.length; y++) {
    const x = grid[y].indexOf(ch);
    if (x !== -1) return { x, y };
  }
  return { x: 1, y: 1 };
}

function collectInitialTokens(grid: string[]): Set<string> {
  const tokens = new Set<string>();
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === 'T') tokens.add(`${x},${y}`);
    }
  }
  return tokens;
}

export function PacketRunGame({
  onExit,
  onProgressChange,
  initialLevelIndex = 0,
}: PacketRunGameProps) {
  const pushToast = useWindowStore((s) => s.pushToast);
  const soundMuted = useArcadeStore((s) => s.progress.soundMuted);
  const toggleMuted = useArcadeStore((s) => s.toggleMuted);
  const updateProgress = useArcadeStore((s) => s.updateProgress);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const safeStartIdx = Math.max(0, Math.min(PACKET_LEVELS.length - 1, initialLevelIndex));
  const [levelIdx, setLevelIdx] = useState(safeStartIdx);
  const [status, setStatus] = useState<GameStatus>('playing');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(PACKET_LEVELS[safeStartIdx].timeLimitSec);
  const [tokensCollected, setTokensCollected] = useState(0);
  const [showTouchPad, setShowTouchPad] = useState(false);
  const [tokensTotal, setTokensTotal] = useState(
    () => collectTokens(PACKET_LEVELS[safeStartIdx]).size
  );

  // Mutable simulation state inside ref for 60fps Canvas loop
  const simRef = useRef((() => {
    const startLvl = PACKET_LEVELS[safeStartIdx];
    const startPos = findTileChar(startLvl, 'S');
    return {
      playerX: startPos.x,
      playerY: startPos.y,
      tokens: collectTokens(startLvl),
      elapsed: 0,
      timeLeft: startLvl.timeLimitSec,
      lives: 3,
      score: 0,
      invulnSec: 0,
      timeoutFlashSec: 0,
      status: 'playing' as GameStatus,
      levelIdx: safeStartIdx,
    };
  })());

  const level = PACKET_LEVELS[levelIdx];

  const loadLevel = useCallback(
    (nextIdx: number, carryScore: number, carryLives: number) => {
      const lvl = PACKET_LEVELS[nextIdx];
      const start = findChar(lvl.grid, 'S');
      const tokens = collectInitialTokens(lvl.grid);
      simRef.current = {
        playerX: start.x,
        playerY: start.y,
        tokens,
        elapsed: 0,
        timeLeft: lvl.timeLimitSec,
        lives: carryLives,
        score: carryScore,
        invulnSec: 0.6,
        timeoutFlashSec: 0,
        status: 'playing',
        levelIdx: nextIdx,
      };
      setLevelIdx(nextIdx);
      setScore(carryScore);
      setLives(carryLives);
      setTimeLeft(lvl.timeLimitSec);
      setTokensCollected(0);
      setTokensTotal(tokens.size);
      setStatus('playing');
    },
    []
  );

  const handleRestart = useCallback(() => {
    arcadeAudio.playClick();
    loadLevel(safeStartIdx, 0, 3);
  }, [loadLevel, safeStartIdx]);

  const movePlayer = useCallback(
    (dx: number, dy: number) => {
      const sim = simRef.current;
      if (sim.status !== 'playing') return;
      const lvl = PACKET_LEVELS[sim.levelIdx];
      const nx = sim.playerX + dx;
      const ny = sim.playerY + dy;
      if (!isWalkableTile(lvl, nx, ny)) return;

      sim.playerX = nx;
      sim.playerY = ny;

      const key = `${nx},${ny}`;
      if (sim.tokens.has(key)) {
        arcadeAudio.playPickup();
        sim.tokens.delete(key);
        sim.score += 50;
        setScore(sim.score);
        setTokensCollected((c) => c + 1);
      }

      if (isTimeoutTile(lvl, nx, ny)) {
        arcadeAudio.playHit();
        sim.timeLeft = Math.max(0, sim.timeLeft - 2.0);
        sim.timeoutFlashSec = 0.45;
        setTimeLeft(Math.ceil(sim.timeLeft));
      }

      if (lvl.grid[ny][nx] === 'G') {
        const clearPoints = calculateLevelClearBonus(sim.timeLeft);
        const total = sim.score + clearPoints;
        sim.score = total;
        setScore(total);

        const nextLevelNumber = sim.levelIdx + 1;
        const clearedFinal = sim.levelIdx + 1 >= PACKET_LEVELS.length;
        const flawless = clearedFinal && sim.lives === 3;
        arcadeAudio.playSuccess();

        const saved = updateProgress((curr) => ({
          ...curr,
          packetRunBest: Math.max(curr.packetRunBest, total),
          packetRunHighestLevel: Math.max(
            curr.packetRunHighestLevel,
            nextLevelNumber
          ),
          packetRunWins: curr.packetRunWins + (clearedFinal ? 1 : 0),
          unlockedAchievements: flawless
            ? Array.from(new Set([...curr.unlockedAchievements, 'perfect-run']))
            : curr.unlockedAchievements,
          recentRuns: clearedFinal
            ? [
                {
                  id: `pr-${Date.now()}`,
                  game: 'PACKET RUN' as const,
                  score: total,
                  summary: `Cleared LVL-0${nextLevelNumber} (${sim.lives} lives left)`,
                  playedAt: new Date().toISOString(),
                },
                ...curr.recentRuns,
              ].slice(0, 8)
            : curr.recentRuns,
        }));
        onProgressChange();

        if (clearedFinal) {
          sim.status = 'won';
          setStatus('won');
          if (total >= saved.packetRunBest) {
            pushToast('Packet Run Best Updated', `Final score: ${total} pts`, 'accent');
          }
        } else {
          sim.status = 'level-clear';
          setStatus('level-clear');
        }
      }
    },
    [onProgressChange, pushToast, updateProgress]
  );

  // Keyboard controls (isolated from 3D world)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'p' || key === 'escape') {
        if (simRef.current.status === 'playing') {
          e.preventDefault();
          e.stopPropagation();
          simRef.current.status = 'paused';
          setStatus('paused');
        } else if (simRef.current.status === 'paused' && key === 'p') {
          e.preventDefault();
          e.stopPropagation();
          simRef.current.status = 'playing';
          setStatus('playing');
        }
        return;
      }
      if (simRef.current.status !== 'playing') return;

      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        e.stopPropagation();
        movePlayer(0, -1);
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        e.stopPropagation();
        movePlayer(0, 1);
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        e.stopPropagation();
        movePlayer(-1, 0);
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        e.stopPropagation();
        movePlayer(1, 0);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [movePlayer]);

  // Main Canvas Animation & Physics Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let timerUiAccum = 0;

    const getScannerPos = (
      elapsed: number,
      s: (typeof PACKET_LEVELS)[number]['scanners'][number]
    ) => {
      const span = s.max - s.min;
      if (span <= 0) return { x: s.axis === 'h' ? s.min : s.lane, y: s.axis === 'h' ? s.lane : s.min };
      const cycle = ((elapsed * s.speed + s.startOffset * span * 2) % (span * 2));
      const pos = cycle <= span ? s.min + cycle : s.max - (cycle - span);
      return s.axis === 'h' ? { x: pos, y: s.lane } : { x: s.lane, y: pos };
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const sim = simRef.current;
      const lvl = PACKET_LEVELS[sim.levelIdx];

      if (sim.status === 'playing') {
        sim.elapsed += dt;
        sim.invulnSec = Math.max(0, sim.invulnSec - dt);
        sim.timeoutFlashSec = Math.max(0, sim.timeoutFlashSec - dt);
        sim.timeLeft = Math.max(0, sim.timeLeft - dt);

        timerUiAccum += dt;
        if (timerUiAccum >= 0.15) {
          timerUiAccum = 0;
          setTimeLeft(Math.ceil(sim.timeLeft));
        }

        if (sim.timeLeft <= 0) {
          arcadeAudio.playFail();
          sim.status = 'gameover';
          setStatus('gameover');
          updateProgress((curr) => ({
            ...curr,
            packetRunBest: Math.max(curr.packetRunBest, sim.score),
            recentRuns: [
              {
                id: `pr-to-${Date.now()}`,
                game: 'PACKET RUN' as const,
                score: sim.score,
                summary: `TTL Expired in ${lvl.code}`,
                playedAt: new Date().toISOString(),
              },
              ...curr.recentRuns,
            ].slice(0, 8),
          }));
          onProgressChange();
        }

        // Scanner collision check
        if (sim.invulnSec <= 0 && sim.status === 'playing') {
          for (const sc of lvl.scanners) {
            const sp = getScannerPos(sim.elapsed, sc);
            const dist = Math.hypot(sp.x - sim.playerX, sp.y - sim.playerY);
            if (dist < 0.62) {
              arcadeAudio.playHit();
              sim.lives -= 1;
              setLives(sim.lives);
              if (sim.lives <= 0) {
                arcadeAudio.playFail();
                sim.status = 'gameover';
                setStatus('gameover');
                updateProgress((curr) => ({
                  ...curr,
                  packetRunBest: Math.max(curr.packetRunBest, sim.score),
                  recentRuns: [
                    {
                      id: `pr-go-${Date.now()}`,
                      game: 'PACKET RUN' as const,
                      score: sim.score,
                      summary: `Dropped in ${lvl.code}`,
                      playedAt: new Date().toISOString(),
                    },
                    ...curr.recentRuns,
                  ].slice(0, 8),
                }));
                onProgressChange();
              } else {
                const start = findChar(lvl.grid, 'S');
                sim.playerX = start.x;
                sim.playerY = start.y;
                sim.invulnSec = 1.4;
              }
              break;
            }
          }
        }
      }

      // Render canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const tile = 44;
          const logicalW = lvl.cols * tile;
          const logicalH = lvl.rows * tile;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (
            canvas.width !== logicalW * dpr ||
            canvas.height !== logicalH * dpr
          ) {
            canvas.width = logicalW * dpr;
            canvas.height = logicalH * dpr;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          // Floor
          ctx.fillStyle = '#121315';
          ctx.fillRect(0, 0, logicalW, logicalH);

          // Tiles
          for (let y = 0; y < lvl.rows; y++) {
            for (let x = 0; x < lvl.cols; x++) {
              const ch = lvl.grid[y][x];
              const px = x * tile;
              const py = y * tile;

              // Subtle PCB grid cell
              ctx.strokeStyle = 'rgba(246, 243, 237, 0.06)';
              ctx.lineWidth = 1;
              ctx.strokeRect(px + 0.5, py + 0.5, tile - 1, tile - 1);

              if (ch === '#') {
                ctx.fillStyle = '#25272b';
                ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
                ctx.strokeStyle = 'rgba(246, 243, 237, 0.14)';
                ctx.strokeRect(px + 2.5, py + 2.5, tile - 5, tile - 5);
                // Diagonal architectural hatch
                ctx.beginPath();
                ctx.moveTo(px + 6, py + tile - 6);
                ctx.lineTo(px + tile - 6, py + 6);
                ctx.strokeStyle = 'rgba(246, 243, 237, 0.08)';
                ctx.stroke();
              } else if (ch === 'S') {
                ctx.strokeStyle = 'rgba(246, 243, 237, 0.45)';
                ctx.strokeRect(px + 6, py + 6, tile - 12, tile - 12);
              } else if (ch === 'X') {
                ctx.fillStyle = sim.timeoutFlashSec > 0 ? 'rgba(217, 84, 39, 0.45)' : 'rgba(217, 84, 39, 0.2)';
                ctx.fillRect(px + 3, py + 3, tile - 6, tile - 6);
                ctx.strokeStyle = 'rgba(217, 84, 39, 0.7)';
                ctx.lineWidth = 1;
                ctx.strokeRect(px + 3.5, py + 3.5, tile - 7, tile - 7);
                ctx.fillStyle = '#ff865c';
                ctx.font = '600 8px "IBM Plex Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('TTL', px + tile / 2, py + tile / 2);
              } else if (ch === 'G') {
                // Destination server
                ctx.fillStyle = 'rgba(120, 192, 145, 0.18)';
                ctx.fillRect(px + 3, py + 3, tile - 6, tile - 6);
                ctx.strokeStyle = '#78c091';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 5, py + 5, tile - 10, tile - 10);
                ctx.fillStyle = '#78c091';
                ctx.font = '600 9px "IBM Plex Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('SRV', px + tile / 2, py + tile / 2);
              }

              // Cache tokens
              if (sim.tokens.has(`${x},${y}`)) {
                ctx.fillStyle = '#e5be6a';
                ctx.beginPath();
                ctx.moveTo(px + tile / 2, py + 13);
                ctx.lineTo(px + tile - 13, py + tile / 2);
                ctx.lineTo(px + tile / 2, py + tile - 13);
                ctx.lineTo(px + 13, py + tile / 2);
                ctx.closePath();
                ctx.fill();
              }
            }
          }

          // Timeout Scanner Hazards
          for (const sc of lvl.scanners) {
            const sp = getScannerPos(sim.elapsed, sc);
            const sx = (sp.x + 0.5) * tile;
            const sy = (sp.y + 0.5) * tile;

            // Subtle patrol lane guide
            ctx.strokeStyle = 'rgba(217, 84, 39, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            if (sc.axis === 'h') {
              ctx.moveTo((sc.min + 0.5) * tile, sy);
              ctx.lineTo((sc.max + 0.5) * tile, sy);
            } else {
              ctx.moveTo(sx, (sc.min + 0.5) * tile);
              ctx.lineTo(sx, (sc.max + 0.5) * tile);
            }
            ctx.stroke();

            // Scanner body
            ctx.fillStyle = '#d95427';
            ctx.fillRect(sx - 11, sy - 11, 22, 22);
            ctx.fillStyle = '#141517';
            ctx.fillRect(sx - 4, sy - 4, 8, 8);
          }

          // Player Data Packet
          const blink = sim.invulnSec > 0 && Math.floor(sim.invulnSec * 12) % 2 === 0;
          if (!blink) {
            const plx = (sim.playerX + 0.5) * tile;
            const ply = (sim.playerY + 0.5) * tile;
            ctx.fillStyle = '#f6f3ed';
            ctx.fillRect(plx - 10, ply - 10, 20, 20);
            ctx.strokeStyle = '#d95427';
            ctx.lineWidth = 2;
            ctx.strokeRect(plx - 10, ply - 10, 20, 20);
            ctx.fillStyle = '#141517';
            ctx.fillRect(plx - 3, ply - 3, 6, 6);
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [onProgressChange, updateProgress]);

  const togglePause = () => {
    if (status === 'playing') {
      simRef.current.status = 'paused';
      setStatus('paused');
    } else if (status === 'paused') {
      simRef.current.status = 'playing';
      setStatus('playing');
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#141517] text-[#f6f3ed]">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 bg-[#1c1e21] px-4 py-2.5 font-mono text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-[#d95427] px-1.5 py-0.5 text-[10px] font-semibold">
            {level.code}
          </span>
          <span className="hidden text-[#f6f3ed]/80 sm:inline">{level.name}</span>
          <span>SCORE {score}</span>
          <span className="text-[#e5be6a]">
            CACHE {tokensCollected}/{tokensTotal}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3 w-3 text-[#d95427]" />
            {lives}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={soundMuted ? 'Unmute audio' : 'Mute audio'}
            className="border border-white/20 p-1 text-[#f6f3ed]/75 hover:text-[#f6f3ed]"
          >
            {soundMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={() => setShowTouchPad((v) => !v)}
            title="Toggle Virtual D-Pad"
            className={`hidden border px-1.5 py-0.5 text-[9px] uppercase sm:inline-flex items-center gap-1 ${
              showTouchPad
                ? 'border-[#d95427] bg-[#d95427] text-white'
                : 'border-white/20 text-[#f6f3ed]/75'
            }`}
          >
            <Gamepad2 className="h-3 w-3" /> Pad
          </button>
          <span
            className={`inline-flex items-center gap-1 border px-2 py-0.5 ${
              timeLeft <= 8
                ? 'border-[#d95427] text-[#d95427]'
                : 'border-white/20 text-[#f6f3ed]'
            }`}
          >
            <Timer className="h-3 w-3" />
            {timeLeft}s
          </span>
          <button
            type="button"
            onClick={togglePause}
            disabled={status !== 'playing' && status !== 'paused'}
            className="inline-flex items-center gap-1 border border-white/20 px-2 py-0.5 text-[10px] uppercase hover:bg-white/10 disabled:opacity-40"
          >
            {status === 'paused' ? (
              <Play className="h-3 w-3" />
            ) : (
              <Pause className="h-3 w-3" />
            )}
            {status === 'paused' ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="border border-white/20 px-2 py-0.5 text-[10px] uppercase hover:bg-white/10"
          >
            Restart
          </button>
          <button
            type="button"
            onClick={onExit}
            className="border border-white/20 px-2 py-0.5 text-[10px] text-[#f6f3ed]/70 uppercase hover:text-[#f6f3ed]"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Canvas Arena */}
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-3 sm:p-4">
        <div className="relative w-full max-w-[616px] border border-white/20 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
          <canvas
            ref={canvasRef}
            className="block h-auto w-full"
            aria-label="Packet Run game arena"
          />

          {/* Overlays */}
          {status === 'paused' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141517]/88">
              <p className="font-display text-2xl font-bold uppercase">Paused</p>
              <button
                type="button"
                onClick={togglePause}
                className="mt-4 border border-[#d95427] bg-[#d95427] px-4 py-2 font-mono text-xs uppercase"
              >
                Resume Packet
              </button>
            </div>
          )}

          {status === 'level-clear' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141517]/90 text-center">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#78c091] uppercase">
                Route Verified
              </p>
              <p className="font-display mt-1 text-2xl font-bold">
                {level.name} Cleared
              </p>
              <p className="mt-1 font-mono text-xs text-[#f6f3ed]/70">
                Score: {score} pts
              </p>
              <button
                type="button"
                onClick={() => loadLevel(levelIdx + 1, score, lives)}
                className="mt-4 border border-[#d95427] bg-[#d95427] px-4 py-2 font-mono text-xs font-medium uppercase hover:bg-[#be441c]"
              >
                Next Subnet ({PACKET_LEVELS[levelIdx + 1]?.code})
              </button>
            </div>
          )}

          {status === 'won' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141517]/92 text-center">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#78c091] uppercase">
                All Subnets Delivered
              </p>
              <p className="font-display mt-1 text-3xl font-bold">
                {score} PTS
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-4 py-2 font-mono text-xs uppercase"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="border border-white/25 px-4 py-2 font-mono text-xs uppercase"
                >
                  Arcade Hub
                </button>
              </div>
            </div>
          )}

          {status === 'gameover' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141517]/92 text-center">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#d95427] uppercase">
                Packet Dropped
              </p>
              <p className="font-display mt-1 text-3xl font-bold">
                {score} PTS
              </p>
              <p className="mt-1 font-mono text-xs text-[#f6f3ed]/60">
                {timeLeft <= 0 ? 'TTL expired before reaching SRV.' : 'Integrity depleted by timeout scanner.'}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-4 py-2 font-mono text-xs uppercase"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Run
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="border border-white/25 px-4 py-2 font-mono text-xs uppercase"
                >
                  Arcade Hub
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Controls Legend + Mobile Touch D-Pad */}
        <div className="mt-4 flex w-full max-w-[616px] flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-[#f6f3ed]/55 uppercase">
            <span>WASD / Arrows: Move</span>
            <span>P: Pause</span>
            <span className="text-[#e5be6a]">◆ Cache +50</span>
            <span className="text-[#ff865c]">TTL -2s</span>
            <span className="text-[#d95427]">■ Scanner</span>
            <span className="text-[#78c091]">SRV Goal +200</span>
          </div>

          <div className={`grid grid-cols-3 gap-1 ${showTouchPad ? '' : 'sm:hidden'}`}>
            <div />
            <button
              type="button"
              aria-label="Move Up"
              onClick={() => movePlayer(0, -1)}
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-white/10 active:bg-[#d95427]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Left"
              onClick={() => movePlayer(-1, 0)}
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-white/10 active:bg-[#d95427]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move Down"
              onClick={() => movePlayer(0, 1)}
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-white/10 active:bg-[#d95427]"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move Right"
              onClick={() => movePlayer(1, 0)}
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-white/10 active:bg-[#d95427]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

