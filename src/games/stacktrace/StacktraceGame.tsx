import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { arcadeAudio } from '../sound';
import { useArcadeStore } from '../../store/arcadeStore';
import { useWindowStore } from '../../store/useWindowStore';
import { evaluateStacktraceRound } from './ChallengeEngine';
import {
  STACKTRACE_CHALLENGES,
  type Difficulty,
  type StacktraceChallenge,
} from './challenges';

interface StacktraceGameProps {
  difficultyFilter: 'All' | Difficulty;
  onExit: () => void;
  onProgressChange: () => void;
}

type Phase = 'line-select' | 'fix-select' | 'feedback' | 'summary';

export function StacktraceGame({
  difficultyFilter,
  onExit,
  onProgressChange,
}: StacktraceGameProps) {
  const pushToast = useWindowStore((s) => s.pushToast);
  const soundMuted = useArcadeStore((s) => s.progress.soundMuted);
  const toggleMuted = useArcadeStore((s) => s.toggleMuted);
  const updateProgress = useArcadeStore((s) => s.updateProgress);

  const deck = useMemo<StacktraceChallenge[]>(() => {
    if (difficultyFilter === 'All') return STACKTRACE_CHALLENGES;
    return STACKTRACE_CHALLENGES.filter((c) => c.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('line-select');
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [cleared, setCleared] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const [pickedFixId, setPickedFixId] = useState<string | null>(null);
  const [lineCorrect, setLineCorrect] = useState<boolean | null>(null);
  const [fixCorrect, setFixCorrect] = useState<boolean | null>(null);
  const [roundPoints, setRoundPoints] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  const challenge = deck[index];
  const [secondsLeft, setSecondsLeft] = useState(
    () => deck[0]?.timeLimitSec ?? 45
  );

  useEffect(() => {
    if (phase === 'feedback' || phase === 'summary' || paused || !challenge) {
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          arcadeAudio.playFail();
          setTimedOut(true);
          setLineCorrect(false);
          setFixCorrect(false);
          setStreak(0);
          setLives((l) => Math.max(0, l - 1));
          setRoundPoints(0);
          setPhase('feedback');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, paused, challenge]);

  const handleRestart = () => {
    arcadeAudio.playClick();
    setIndex(0);
    setPhase('line-select');
    setPaused(false);
    setScore(0);
    setStreak(0);
    setLives(3);
    setCleared(0);
    setHintUsed(false);
    setPickedLine(null);
    setPickedFixId(null);
    setLineCorrect(null);
    setFixCorrect(null);
    setRoundPoints(0);
    setTimedOut(false);
    setSecondsLeft(deck[0]?.timeLimitSec ?? 45);
  };

  const handleLineClick = (lineNo: number) => {
    if (phase !== 'line-select' || paused || !challenge) return;
    setPickedLine(lineNo);
    const isHit = lineNo === challenge.buggyLineNumber;
    if (isHit) {
      arcadeAudio.playClick();
    } else {
      arcadeAudio.playHit();
    }
    setLineCorrect(isHit);
    setPhase('fix-select');
  };

  const handleFixSelect = (fixId: string) => {
    if (phase !== 'fix-select' || paused || !challenge) return;
    setPickedFixId(fixId);
    const isFixHit = fixId === challenge.correctFixId;
    setFixCorrect(isFixHit);

    const isLineHit = lineCorrect === true;
    const evalOut = evaluateStacktraceRound({
      challenge,
      lineHit: isLineHit,
      fixHit: isFixHit,
      timedOut: false,
      secondsRemaining: secondsLeft,
      hintUsed,
      currentStreak: streak,
      currentLives: lives,
    });

    if (evalOut.correct) {
      arcadeAudio.playSuccess();
      setRoundPoints(evalOut.roundPoints);
      setScore((s) => s + evalOut.roundPoints);
      setStreak(evalOut.nextStreak);
      setCleared((c) => c + 1);
    } else if (isFixHit) {
      // Patch right even if line miss: partial credit without losing life
      arcadeAudio.playClick();
      const partial = Math.max(50, Math.round(challenge.basePoints * 0.6) - (hintUsed ? 25 : 0));
      setRoundPoints(partial);
      setScore((s) => s + partial);
      setStreak((st) => st + 1);
      setCleared((c) => c + 1);
    } else {
      arcadeAudio.playFail();
      setRoundPoints(0);
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
    }
    setPhase('feedback');
  };

  const handleNext = () => {
    const outOfLives = lives <= 0;
    if (outOfLives || index + 1 >= deck.length) {
      const wonAll = !outOfLives && cleared > 0 && index + 1 >= deck.length;
      const flawless = !outOfLives && lives === 3 && cleared === deck.length && deck.length > 0;
      const prev = updateProgress((curr) => ({
        ...curr,
        stacktraceBest: Math.max(curr.stacktraceBest, score),
        stacktraceClearedCount: curr.stacktraceClearedCount + cleared,
        stacktraceWins: curr.stacktraceWins + (wonAll ? 1 : 0),
        unlockedAchievements: flawless
          ? Array.from(new Set([...curr.unlockedAchievements, 'perfect-run']))
          : curr.unlockedAchievements,
        recentRuns: [
          {
            id: `st-${Date.now()}`,
            game: 'STACKTRACE' as const,
            score,
            summary: `${cleared}/${deck.length} incidents (${difficultyFilter})`,
            playedAt: new Date().toISOString(),
          },
          ...curr.recentRuns,
        ].slice(0, 8),
      }));
      if (score > 0 && score >= prev.stacktraceBest) {
        pushToast('Stacktrace Best Updated', `New high score: ${score} pts`, 'accent');
      }
      onProgressChange();
      setPhase('summary');
      return;
    }

    const nextChallenge = deck[index + 1];
    setIndex(index + 1);
    setPhase('line-select');
    setHintUsed(false);
    setPickedLine(null);
    setPickedFixId(null);
    setLineCorrect(null);
    setFixCorrect(null);
    setRoundPoints(0);
    setTimedOut(false);
    setSecondsLeft(nextChallenge.timeLimitSec);
  };

  if (!challenge) {
    return (
      <div className="p-8 text-center font-mono text-xs text-[#f6f3ed]/70">
        No challenges for selected filter.
      </div>
    );
  }

  if (phase === 'summary') {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#141517] p-6 text-center text-[#f6f3ed]">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#d95427] uppercase">
          {lives <= 0 ? 'System Down — Game Over' : 'Incident Report Complete'}
        </p>
        <h3 className="font-display mt-2 text-3xl font-bold text-[#f6f3ed]">
          {score} PTS
        </h3>
        <p className="mt-2 font-mono text-xs text-[#f6f3ed]/65">
          Resolved {cleared} of {deck.length} production incidents ({difficultyFilter}) · {lives} integrity left
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 border border-[#d95427] bg-[#d95427] px-4 py-2 font-mono text-xs font-medium text-[#f6f3ed] uppercase hover:bg-[#be441c]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onExit}
            className="border border-white/25 px-4 py-2 font-mono text-xs text-[#f6f3ed] uppercase hover:bg-white/10"
          >
            Back to Arcade
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#141517] text-[#f6f3ed]">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 bg-[#1c1e21] px-4 py-2.5 font-mono text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-[#d95427] px-1.5 py-0.5 text-[10px] font-semibold text-[#f6f3ed]">
            {challenge.incidentCode}
          </span>
          <span className="text-[#f6f3ed]/70">
            {index + 1}/{deck.length}
          </span>
          <span className="border border-white/15 px-1.5 py-0.5 text-[10px] uppercase">
            {challenge.difficulty}
          </span>
          <span className="text-[#f6f3ed]">SCORE {score}</span>
          <span className="inline-flex items-center gap-1 text-[#d95427]">
            <Heart className="h-3 w-3" /> {lives}
          </span>
          {streak > 1 && <span className="text-[#e5be6a]">STREAK x{streak}</span>}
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
          <span
            className={`inline-flex items-center gap-1 border px-2 py-0.5 ${
              secondsLeft <= 10
                ? 'border-[#d95427] text-[#d95427]'
                : 'border-white/20 text-[#f6f3ed]'
            }`}
          >
            <Timer className="h-3 w-3" />
            {secondsLeft}s
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1 border border-white/20 px-2 py-0.5 text-[10px] uppercase hover:bg-white/10"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="border border-white/20 px-2 py-0.5 text-[10px] uppercase hover:bg-white/10"
          >
            Reset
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

      {/* Main Playfield */}
      <div className="os-scroll-dark relative flex-1 overflow-y-auto p-4 sm:p-5">
        {paused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#141517]/92">
            <p className="font-display text-2xl font-bold uppercase tracking-wider">
              Simulation Paused
            </p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="mt-4 inline-flex items-center gap-2 border border-[#d95427] bg-[#d95427] px-4 py-2 font-mono text-xs uppercase"
            >
              <Play className="h-3.5 w-3.5" />
              Resume Investigation
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] tracking-wider text-[#d95427] uppercase">
              {challenge.service} · {challenge.topic}
            </p>
            <h3 className="font-display mt-0.5 text-xl font-bold text-[#f6f3ed]">
              {challenge.title}
            </h3>
          </div>

          {!hintUsed && phase !== 'feedback' && (
            <button
              type="button"
              onClick={() => setHintUsed(true)}
              className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-[#f6f3ed]/80 uppercase hover:border-[#d95427] hover:text-[#d95427]"
            >
              <Lightbulb className="h-3 w-3" />
              Hint (-40 pts)
            </button>
          )}
        </div>

        {/* Log Snippet */}
        <div className="mt-3 flex items-start gap-2 border border-[#d95427]/45 bg-[#d95427]/10 px-3 py-2 font-mono text-[11px] leading-relaxed text-[#f6f3ed]/90">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d95427]" />
          <span>{challenge.logOutput}</span>
        </div>

        {hintUsed && (
          <div className="mt-2.5 border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[11px] text-[#f6f3ed]/80">
            <span className="text-[#d95427]">HINT:</span> {challenge.hint}
          </div>
        )}

        {/* Step 1: Code Inspection */}
        <div className="mt-4 border border-white/15 bg-[#0e0f11]">
          <div className="flex items-center justify-between border-b border-white/12 px-3 py-1.5 font-mono text-[10px] text-[#f6f3ed]/55 uppercase">
            <span>Step 01 — Click the buggy line</span>
            {lineCorrect !== null && (
              <span className={lineCorrect ? 'text-[#78c091]' : 'text-[#d95427]'}>
                {lineCorrect
                  ? `Line ${challenge.buggyLineNumber} identified (+60)`
                  : `Bug was on line ${challenge.buggyLineNumber}`}
              </span>
            )}
          </div>
          <div className="divide-y divide-white/[0.04] font-mono text-xs">
            {challenge.codeLines.map((line, i) => {
              const lineNo = i + 1;
              const isPicked = pickedLine === lineNo;
              const isBuggy = lineNo === challenge.buggyLineNumber;
              const showAnswer = phase !== 'line-select';

              let rowClass = 'hover:bg-white/[0.07] cursor-pointer';
              if (showAnswer && isBuggy) rowClass = 'bg-[#d95427]/22';
              else if (showAnswer && isPicked && !isBuggy)
                rowClass = 'bg-white/10 line-through opacity-75';
              else if (showAnswer) rowClass = 'opacity-75 cursor-default';

              return (
                <button
                  key={lineNo}
                  type="button"
                  disabled={phase !== 'line-select'}
                  onClick={() => handleLineClick(lineNo)}
                  className={`flex w-full items-start gap-3 px-3 py-2 text-left transition-colors ${rowClass}`}
                >
                  <span className="w-5 shrink-0 select-none text-[#f6f3ed]/35">
                    {lineNo}
                  </span>
                  <code className="whitespace-pre-wrap break-all text-[#f6f3ed]/90">
                    {line}
                  </code>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Fix */}
        {(phase === 'fix-select' || phase === 'feedback') && (
          <div className="mt-4">
            <p className="mb-2 font-mono text-[10px] tracking-wider text-[#f6f3ed]/55 uppercase">
              Step 02 — Apply the correct patch
            </p>
            <div className="grid gap-2">
              {challenge.fixOptions.map((opt) => {
                const isSelected = pickedFixId === opt.id;
                const isCorrectOpt = opt.id === challenge.correctFixId;

                let style =
                  'border-white/15 bg-white/[0.03] hover:border-[#d95427] hover:bg-white/[0.06]';
                if (phase === 'feedback') {
                  if (isCorrectOpt) {
                    style = 'border-[#78c091] bg-[#78c091]/14';
                  } else if (isSelected) {
                    style = 'border-[#d95427] bg-[#d95427]/16';
                  } else {
                    style = 'border-white/10 opacity-50';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={phase !== 'fix-select'}
                    onClick={() => handleFixSelect(opt.id)}
                    className={`border p-3 text-left transition-colors ${style}`}
                  >
                    <p className="font-display text-xs font-semibold text-[#f6f3ed]">
                      {opt.id.toUpperCase()}. {opt.label}
                    </p>
                    <code className="mt-1 block font-mono text-[11px] break-all text-[#f6f3ed]/70">
                      {opt.code}
                    </code>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Post-Mortem Feedback */}
        {phase === 'feedback' && (
          <div className="mt-4 border border-white/20 bg-[#1c1e21] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase">
                {fixCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#78c091]" />
                    <span className="text-[#78c091]">
                      Incident Resolved (+{roundPoints} pts)
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[#d95427]" />
                    <span className="text-[#d95427]">
                      {timedOut ? 'SLA Timer Expired' : 'Patch Failed Verification'}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="border border-[#d95427] bg-[#d95427] px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#f6f3ed] uppercase hover:bg-[#be441c]"
              >
                {lives <= 0
                  ? 'View Game Over Summary'
                  : index + 1 >= deck.length
                    ? 'View Summary'
                    : 'Next Incident'}
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#f6f3ed]/80">
              {challenge.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

