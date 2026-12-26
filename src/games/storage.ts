export type AchievementId =
  | 'first-debug'
  | 'bug-hunter'
  | 'packet-delivered'
  | 'network-survivor'
  | 'perfect-run';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
}

export const ARCADE_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-debug',
    title: 'First Debug',
    description: 'Complete at least one STACKTRACE round accurately.',
  },
  {
    id: 'bug-hunter',
    title: 'Bug Hunter',
    description: 'Clear 5 STACKTRACE challenges accurately.',
  },
  {
    id: 'packet-delivered',
    title: 'Packet Delivered',
    description: 'Complete PACKET RUN Level 01 (Local Network).',
  },
  {
    id: 'network-survivor',
    title: 'Network Survivor',
    description: 'Complete all three PACKET RUN network levels.',
  },
  {
    id: 'perfect-run',
    title: 'Perfect Run',
    description: 'Finish a STACKTRACE run or PACKET RUN course without losing a life.',
  },
];

export interface ArcadeRunRecord {
  id: string;
  game: 'STACKTRACE' | 'PACKET RUN';
  score: number;
  summary: string;
  playedAt: string;
}

export interface ArcadeProgress {
  stacktraceBest: number;
  stacktraceClearedCount: number;
  stacktraceWins: number;
  packetRunBest: number;
  packetRunHighestLevel: number;
  packetRunWins: number;
  unlockedAchievements: AchievementId[];
  recentRuns: ArcadeRunRecord[];
  soundMuted: boolean;
}

const STORAGE_KEY = 'sarthak_os_arcade_v1';

export const DEFAULT_ARCADE_PROGRESS: ArcadeProgress = {
  stacktraceBest: 0,
  stacktraceClearedCount: 0,
  stacktraceWins: 0,
  packetRunBest: 0,
  packetRunHighestLevel: 0,
  packetRunWins: 0,
  unlockedAchievements: [],
  recentRuns: [],
  soundMuted: false,
};

const VALID_ACH_IDS = new Set<string>(ARCADE_ACHIEVEMENTS.map((a) => a.id));

export function loadArcadeProgress(): ArcadeProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_ARCADE_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ARCADE_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<ArcadeProgress>;
    return {
      stacktraceBest: Math.max(0, Number(parsed.stacktraceBest) || 0),
      stacktraceClearedCount: Math.max(0, Number(parsed.stacktraceClearedCount) || 0),
      stacktraceWins: Math.max(0, Number(parsed.stacktraceWins) || 0),
      packetRunBest: Math.max(0, Number(parsed.packetRunBest) || 0),
      packetRunHighestLevel: Math.max(0, Number(parsed.packetRunHighestLevel) || 0),
      packetRunWins: Math.max(0, Number(parsed.packetRunWins) || 0),
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? (parsed.unlockedAchievements.filter((id) =>
            VALID_ACH_IDS.has(id)
          ) as AchievementId[])
        : [],
      recentRuns: Array.isArray(parsed.recentRuns)
        ? parsed.recentRuns.slice(0, 8)
        : [],
      soundMuted: Boolean(parsed.soundMuted),
    };
  } catch {
    return { ...DEFAULT_ARCADE_PROGRESS };
  }
}

function writeProgress(next: ArcadeProgress): ArcadeProgress {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / privacy storage failures
    }
  }
  return next;
}

export function saveArcadeProgress(
  updater: (prev: ArcadeProgress) => ArcadeProgress
): ArcadeProgress {
  const prev = loadArcadeProgress();
  const rawNext = updater(prev);
  const achSet = new Set<AchievementId>(rawNext.unlockedAchievements);

  // Enforce deterministic achievement rules strictly from verified counts
  if (rawNext.stacktraceClearedCount >= 1) achSet.add('first-debug');
  if (rawNext.stacktraceClearedCount >= 5) achSet.add('bug-hunter');
  if (rawNext.packetRunHighestLevel >= 1) achSet.add('packet-delivered');
  if (rawNext.packetRunHighestLevel >= 3) achSet.add('network-survivor');

  return writeProgress({
    ...rawNext,
    unlockedAchievements: Array.from(achSet),
  });
}

export function resetArcadeProgress(): ArcadeProgress {
  return writeProgress({ ...DEFAULT_ARCADE_PROGRESS });
}
