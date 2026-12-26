import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  LogOut,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  DSA_CHALLENGES_BY_ID,
  type SupportedLanguage,
} from '../../data/dsaChallenges';
import {
  executeJavaChallenge,
  type ExecutionResponse,
} from '../../services/codeExecution';
import { JavaEditor } from './JavaEditor';
import { ProblemPanel } from './ProblemPanel';
import { TestResults } from './TestResults';

interface CodeWorkspaceProps {
  onLeaveWorkstation: () => void;
}

const DRAFT_STORAGE_KEY = 'sarthak_os_dsa_drafts_v1';

interface PersistedDrafts {
  selectedChallengeId: string;
  language: SupportedLanguage;
  drafts: Record<string, string>;
  passedChallenges: string[];
}

function loadPersisted(): PersistedDrafts {
  if (typeof window === 'undefined') {
    return {
      selectedChallengeId: 'two-sum',
      language: 'java',
      drafts: {},
      passedChallenges: [],
    };
  }
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return {
        selectedChallengeId: 'two-sum',
        language: 'java',
        drafts: {},
        passedChallenges: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedDrafts>;
    return {
      selectedChallengeId: parsed.selectedChallengeId || 'two-sum',
      language: 'java',
      drafts: parsed.drafts || {},
      passedChallenges: Array.isArray(parsed.passedChallenges)
        ? parsed.passedChallenges
        : [],
    };
  } catch {
    return {
      selectedChallengeId: 'two-sum',
      language: 'java',
      drafts: {},
      passedChallenges: [],
    };
  }
}

function savePersisted(data: PersistedDrafts) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy failures
  }
}

export function CodeWorkspace({ onLeaveWorkstation }: CodeWorkspaceProps) {
  const [persisted, setPersisted] = useState<PersistedDrafts>(() =>
    loadPersisted()
  );
  const [running, setRunning] = useState(false);
  const [response, setResponse] = useState<ExecutionResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const challenge =
    DSA_CHALLENGES_BY_ID[persisted.selectedChallengeId] ??
    DSA_CHALLENGES_BY_ID['two-sum'];

  const code =
    persisted.drafts[challenge.id] ?? challenge.starterCode[persisted.language];

  useEffect(() => {
    savePersisted(persisted);
  }, [persisted]);

  const updateCode = (next: string) => {
    setPersisted((prev) => ({
      ...prev,
      drafts: { ...prev.drafts, [challenge.id]: next },
    }));
  };

  const handleReset = () => {
    setPersisted((prev) => {
      const nextDrafts = { ...prev.drafts };
      delete nextDrafts[challenge.id];
      return { ...prev, drafts: nextDrafts };
    });
    setResponse(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleRunCode = async () => {
    if (running) return;
    setRunning(true);
    const res = await executeJavaChallenge(code, challenge);
    setResponse(res);
    setRunning(false);

    if (
      res.outcome === 'SUCCESS' &&
      res.results.length > 0 &&
      res.results.every((r) => r.passed)
    ) {
      setPersisted((prev) => ({
        ...prev,
        passedChallenges: prev.passedChallenges.includes(challenge.id)
          ? prev.passedChallenges
          : [...prev.passedChallenges, challenge.id],
      }));
    }
  };

  const allSamplePassed =
    Boolean(response?.outcome === 'SUCCESS') &&
    Boolean(response?.results.length) &&
    Boolean(response?.results.every((r) => r.passed));

  return (
    <div
      role="dialog"
      aria-label="Sarthak.Code DSA Workstation"
      className="fixed inset-2 z-50 flex flex-col overflow-hidden border border-[#161719] bg-[#121316] text-[#f6f3ed] shadow-[0_32px_90px_rgba(0,0,0,0.65)] sm:inset-4"
    >
      {/* Top Workstation Navigation */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/14 bg-[#1a1c20] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="bg-[#d95427] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#f6f3ed]">
              SARTHAK.CODE
            </span>
            <span className="font-display text-sm font-bold text-[#f6f3ed]">
              {challenge.number} / {challenge.title}
            </span>
          </div>
          <span className="border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#f6f3ed]/80 uppercase">
            Java 21 (Sandbox)
          </span>
          <span className="font-mono text-[10px] text-[#d95427] uppercase">
            {challenge.difficulty}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={running}
            onClick={() => void handleRunCode()}
            className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c] disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{running ? 'Running...' : 'Run Code'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1.5 font-mono text-[10px] text-[#f6f3ed]/85 uppercase hover:border-white/50"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#78c091]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1.5 font-mono text-[10px] text-[#f6f3ed]/85 uppercase hover:border-white/50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onLeaveWorkstation}
            className="inline-flex items-center gap-1.5 border border-white/30 bg-white/[0.06] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#f6f3ed] uppercase hover:border-[#d95427] hover:bg-[#d95427]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>[E] Leave Workstation</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Problem Panel (Left) + Code Editor & Test Results (Right) */}
      <div className="grid flex-1 overflow-hidden lg:grid-cols-12">
        {/* Left: Warm Paper Problem Statement */}
        <aside className="h-64 overflow-hidden border-b border-white/15 lg:col-span-5 lg:h-full lg:border-r lg:border-b-0">
          <ProblemPanel
            challenge={challenge}
            onSelectChallenge={(id) => {
              setPersisted((p) => ({ ...p, selectedChallengeId: id }));
              setResponse(null);
            }}
            allSamplePassed={allSamplePassed}
          />
        </aside>

        {/* Right: Dark Graphite CodeMirror Editor + Independent Sample Test Runner */}
        <div className="flex h-full flex-col overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#16181c] px-4 py-1.5 font-mono text-[10px] text-[#f6f3ed]/50">
            <span>Solution.java · Auto-saved locally</span>
            <span>Ctrl/Cmd + Enter to Run</span>
          </div>

          <div className="min-h-[210px] flex-1 overflow-hidden">
            <JavaEditor
              value={code}
              onChange={updateCode}
              onRunShortcut={() => void handleRunCode()}
            />
          </div>

          <div className="h-[210px] shrink-0 overflow-hidden sm:h-[225px]">
            <TestResults
              sampleTests={challenge.sampleTests}
              running={running}
              response={response}
              onRunAgain={() => void handleRunCode()}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
