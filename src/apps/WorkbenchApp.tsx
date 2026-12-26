import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Network,
  Play,
  RotateCcw,
  Server,
} from 'lucide-react';
import { LEETCODE_SNAPSHOTS } from '../data/leetcode';
import {
  DEV_JOURNAL_ENTRIES,
  SPRING_LAB_ENTRIES,
  SYSTEM_DESIGN_NODES,
} from '../data/workbench';
import { useWindowStore } from '../store/useWindowStore';
import type { WorkbenchStatus } from '../types/os';

type WorkbenchTab = 'spring' | 'dsa' | 'design' | 'journal';

function StatusTag({ status }: { status: WorkbenchStatus }) {
  const styles: Record<WorkbenchStatus, string> = {
    IMPLEMENTED: 'border-[#161719] bg-[#161719] text-[#f6f3ed]',
    PRACTICED: 'border-[#2f6f4e] bg-[#2f6f4e]/12 text-[#2f6f4e]',
    EXPLORING: 'border-[#d95427] bg-[#d95427]/12 text-[#d95427]',
  };
  return (
    <span
      className={`border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider uppercase ${styles[status]}`}
    >
      {status}
    </span>
  );
}

// ── Interactive DSA Step-Through Visualizers ────────────────────────────────
const TWO_SUM_ARR = [2, 5, 7, 11, 15, 19];
const TWO_SUM_TARGET = 18;
const TWO_SUM_STEPS = [
  { l: 0, r: 5, sum: 21, note: 'sum = 2 + 19 = 21 > 18 -> decrement right pointer (R--).' },
  { l: 0, r: 4, sum: 17, note: 'sum = 2 + 15 = 17 < 18 -> increment left pointer (L++).' },
  { l: 1, r: 4, sum: 20, note: 'sum = 5 + 15 = 20 > 18 -> decrement right pointer (R--).' },
  { l: 1, r: 3, sum: 16, note: 'sum = 5 + 11 = 16 < 18 -> increment left pointer (L++).' },
  { l: 2, r: 3, sum: 18, note: 'MATCH: arr[2] + arr[3] = 7 + 11 = 18. Return indices [2, 3].', found: true },
];

const BS_ARR = [4, 9, 14, 21, 29, 36, 48, 55];
const BS_TARGET = 36;
const BS_STEPS = [
  { lo: 0, hi: 7, mid: 3, note: 'arr[3] = 21 < 36 -> discard left half (lo = mid + 1 = 4).' },
  { lo: 4, hi: 7, mid: 5, note: 'MATCH: arr[5] = 36 == target. Return index 5.', found: true },
];

function DsaVisualizer() {
  const [algo, setAlgo] = useState<'two-pointers' | 'binary-search'>('two-pointers');
  const [stepIdx, setStepIdx] = useState(0);
  const [auto, setAuto] = useState(false);

  const openApp = useWindowStore((s) => s.openApp);

  const totalSteps =
    algo === 'two-pointers' ? TWO_SUM_STEPS.length : BS_STEPS.length;

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= totalSteps) {
          setAuto(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [auto, totalSteps]);

  const switchAlgo = (next: 'two-pointers' | 'binary-search') => {
    setAlgo(next);
    setStepIdx(0);
    setAuto(false);
  };

  const tp = TWO_SUM_STEPS[Math.min(stepIdx, TWO_SUM_STEPS.length - 1)];
  const bs = BS_STEPS[Math.min(stepIdx, BS_STEPS.length - 1)];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => switchAlgo('two-pointers')}
            className={`border px-3 py-1.5 font-mono text-[10px] font-medium uppercase ${
              algo === 'two-pointers'
                ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                : 'border-[#161719]/25 bg-[#f6f3ed] text-[#161719]'
            }`}
          >
            Two Pointers
          </button>
          <button
            type="button"
            onClick={() => switchAlgo('binary-search')}
            className={`border px-3 py-1.5 font-mono text-[10px] font-medium uppercase ${
              algo === 'binary-search'
                ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                : 'border-[#161719]/25 bg-[#f6f3ed] text-[#161719]'
            }`}
          >
            Binary Search
          </button>
        </div>

        <StatusTag status="PRACTICED" />
      </div>

      {/* Interactive Array Trace Board */}
      <div className="border border-[#161719] bg-[#151618] p-5 text-[#f6f3ed]">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#f6f3ed]/65 uppercase">
          <span>
            {algo === 'two-pointers'
              ? `Sorted Array · Target Sum = ${TWO_SUM_TARGET}`
              : `Sorted Array · Search Target = ${BS_TARGET}`}
          </span>
          <span>
            Step {stepIdx + 1} / {totalSteps}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {(algo === 'two-pointers' ? TWO_SUM_ARR : BS_ARR).map((val, idx) => {
            const isActiveTP = algo === 'two-pointers' && (idx === tp.l || idx === tp.r);
            const isFoundTP = algo === 'two-pointers' && tp.found && isActiveTP;
            const isInRangeBS =
              algo === 'binary-search' && idx >= bs.lo && idx <= bs.hi;
            const isMidBS = algo === 'binary-search' && idx === bs.mid;
            const isFoundBS = algo === 'binary-search' && bs.found && isMidBS;

            let cellStyle = 'border-white/15 bg-white/[0.04] text-[#f6f3ed]/55';
            if (isFoundTP || isFoundBS) {
              cellStyle = 'border-[#78c091] bg-[#78c091]/20 text-[#f6f3ed]';
            } else if (isActiveTP || isMidBS) {
              cellStyle = 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]';
            } else if (isInRangeBS) {
              cellStyle = 'border-white/35 bg-white/[0.08] text-[#f6f3ed]';
            }

            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <span className="h-4 font-mono text-[9px] font-semibold text-[#d95427]">
                  {algo === 'two-pointers'
                    ? idx === tp.l && idx === tp.r
                      ? 'L/R'
                      : idx === tp.l
                        ? 'L'
                        : idx === tp.r
                          ? 'R'
                          : ''
                    : idx === bs.mid
                      ? 'MID'
                      : idx === bs.lo
                        ? 'LO'
                        : idx === bs.hi
                          ? 'HI'
                          : ''}
                </span>
                <div
                  className={`flex h-12 w-12 items-center justify-center border font-mono text-sm font-semibold transition-colors ${cellStyle}`}
                >
                  {val}
                </div>
                <span className="font-mono text-[9px] text-[#f6f3ed]/35">
                  [{idx}]
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-5 border-t border-white/12 pt-3 font-mono text-[11px] text-[#f6f3ed]/85">
          {algo === 'two-pointers' ? tp.note : bs.note}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => { setAuto(false); setStepIdx((s) => Math.max(0, s - 1)); }}
            className="inline-flex items-center gap-1 border border-white/25 px-2.5 py-1 font-mono text-[10px] uppercase disabled:opacity-35"
          >
            <ChevronLeft className="h-3 w-3" /> Prev
          </button>
          <button
            type="button"
            disabled={stepIdx + 1 >= totalSteps}
            onClick={() => { setAuto(false); setStepIdx((s) => Math.min(totalSteps - 1, s + 1)); }}
            className="inline-flex items-center gap-1 border border-white/25 px-2.5 py-1 font-mono text-[10px] uppercase disabled:opacity-35"
          >
            Next <ChevronRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx + 1 >= totalSteps) setStepIdx(0);
              setAuto((a) => !a);
            }}
            className="inline-flex items-center gap-1 border border-[#d95427] bg-[#d95427] px-2.5 py-1 font-mono text-[10px] uppercase"
          >
            <Play className="h-3 w-3" /> {auto ? 'Stop' : 'Auto Run'}
          </button>
          <button
            type="button"
            onClick={() => { setAuto(false); setStepIdx(0); }}
            className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] uppercase"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* Separate Verified LeetCode Practice Snapshots */}
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.values(LEETCODE_SNAPSHOTS).map((snap) => (
          <div
            key={snap.username}
            className="border border-[#161719]/25 bg-[#ece8e0]/65 p-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-sm font-bold text-[#161719]">
                {snap.username}
              </p>
              <span className="font-mono text-[10px] text-[#d95427]">
                {snap.totalSolved} solved
              </span>
            </div>
            <p className="mt-1 font-mono text-[9px] text-[#5a5751] uppercase">
              Snapshot {snap.snapshotDate} · Kept Separate
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {snap.topTopics.slice(0, 5).map((t) => (
                <span
                  key={t.tagName}
                  className="border border-[#161719]/15 bg-[#f6f3ed] px-1.5 py-0.5 font-mono text-[9px] text-[#161719]"
                >
                  {t.tagName} ({t.problemsSolved})
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => openApp('leetcode')}
        className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#d95427] uppercase hover:underline"
      >
        <span>Open full independent LeetCode ledgers</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function WorkbenchApp() {
  const [tab, setTab] = useState<WorkbenchTab>('spring');
  const [springId, setSpringId] = useState(SPRING_LAB_ENTRIES[0].id);
  const [nodeId, setNodeId] = useState(SYSTEM_DESIGN_NODES[2].id);

  const openApp = useWindowStore((s) => s.openApp);

  const activeSpring =
    SPRING_LAB_ENTRIES.find((e) => e.id === springId) ?? SPRING_LAB_ENTRIES[0];
  const activeNode =
    SYSTEM_DESIGN_NODES.find((n) => n.id === nodeId) ?? SYSTEM_DESIGN_NODES[0];

  const tabs: { id: WorkbenchTab; label: string; icon: typeof Server }[] = [
    { id: 'spring', label: 'Spring Boot Lab', icon: Server },
    { id: 'dsa', label: 'DSA Arena', icon: Cpu },
    { id: 'design', label: 'System Design', icon: Network },
    { id: 'journal', label: 'Dev Journal', icon: BookOpen },
  ];

  return (
    <div className="flex h-full flex-col bg-[#f6f3ed]">
      {/* Workbench Header + Blueprint Tabs */}
      <header className="border-b border-[#161719] bg-[#151618] px-5 pt-4 text-[#f6f3ed]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#d95427] uppercase">
              Station 02 / Engineering Workbench
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold tracking-tight">
              Research, Patterns &amp; Architecture
            </h1>
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[9px] text-[#f6f3ed]/60 uppercase">
            <span>Status Key:</span>
            <span className="text-[#f6f3ed]">Implemented</span>·
            <span className="text-[#78c091]">Practiced</span>·
            <span className="text-[#d95427]">Exploring</span>
          </div>
        </div>

        <nav className="flex flex-wrap gap-1" aria-label="Workbench Sections">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 border border-b-0 px-3.5 py-2 font-mono text-[10px] font-medium tracking-wider uppercase transition-colors ${
                tab === id
                  ? 'border-[#f6f3ed] bg-[#f6f3ed] text-[#161719]'
                  : 'border-white/15 bg-white/[0.04] text-[#f6f3ed]/70 hover:text-[#f6f3ed]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Active Studio Surface */}
      <div className="studio-grid-bg os-scroll flex-1 overflow-y-auto p-5 sm:p-7">
        {tab === 'spring' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="divide-y divide-[#161719]/15 border-y border-[#161719] lg:col-span-5">
              {SPRING_LAB_ENTRIES.map((entry) => {
                const isSelected = entry.id === activeSpring.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSpringId(entry.id)}
                    className={`flex w-full flex-col gap-1 p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#161719] text-[#f6f3ed]'
                        : 'bg-transparent text-[#161719] hover:bg-[#ece8e0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          isSelected ? 'text-[#d95427]' : 'text-[#5a5751]'
                        }`}
                      >
                        {entry.index}
                      </span>
                      <span className="font-mono text-[9px] uppercase opacity-70">
                        {entry.status}
                      </span>
                    </div>
                    <p className="font-display text-sm font-bold">
                      {entry.title}
                    </p>
                    <p
                      className={`font-mono text-[10px] ${
                        isSelected ? 'text-[#f6f3ed]/60' : 'text-[#5a5751]'
                      }`}
                    >
                      {entry.repoRef}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#161719]">
                  {activeSpring.title}
                </h2>
                <StatusTag status={activeSpring.status} />
              </div>

              <p className="text-sm leading-relaxed text-[#45423d]">
                {activeSpring.summary}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {activeSpring.keyAnnotations.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#161719]/20 bg-[#ece8e0] px-2 py-0.5 font-mono text-[10px] text-[#161719]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <pre className="os-scroll-dark overflow-x-auto border border-[#161719] bg-[#151618] p-4 font-mono text-[11px] leading-relaxed text-[#f6f3ed]/90">
                <code>{activeSpring.snippet}</code>
              </pre>

              <p className="border-l-2 border-[#d95427] bg-[#ece8e0]/70 px-3 py-2 text-xs text-[#45423d]">
                {activeSpring.note}
              </p>
            </div>
          </div>
        )}

        {tab === 'dsa' && <DsaVisualizer />}

        {tab === 'design' && (
          <div className="space-y-6">
            <p className="text-xs text-[#5a5751]">
              Select any architectural component below to inspect its verified
              responsibility and repository mapping.
            </p>

            {/* Interactive Schematic Component Grid */}
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SYSTEM_DESIGN_NODES.map((node, idx) => {
                const isSelected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setNodeId(node.id)}
                    className={`flex flex-col justify-between border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#d95427] bg-[#151618] text-[#f6f3ed]'
                        : 'border-[#161719]/25 bg-[#f6f3ed] text-[#161719] hover:border-[#161719]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[9px] font-semibold tracking-wider uppercase ${
                          isSelected ? 'text-[#d95427]' : 'text-[#5a5751]'
                        }`}
                      >
                        0{idx + 1} · {node.layer}
                      </span>
                      <span
                        className={`font-mono text-[9px] uppercase ${
                          node.status === 'EXPLORING'
                            ? 'text-[#d95427]'
                            : isSelected
                              ? 'text-[#f6f3ed]/65'
                              : 'text-[#5a5751]'
                        }`}
                      >
                        {node.status}
                      </span>
                    </div>
                    <p className="font-display mt-3 text-base font-bold">
                      {node.label}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Node Specification */}
            <div className="border border-[#161719] bg-[#ece8e0]/65 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-3">
                <div>
                  <p className="font-mono text-[10px] text-[#d95427] uppercase">
                    {activeNode.layer} — {activeNode.repoRef}
                  </p>
                  <h3 className="font-display mt-0.5 text-xl font-bold text-[#161719]">
                    {activeNode.label}
                  </h3>
                </div>
                <StatusTag status={activeNode.status} />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#45423d]">
                {activeNode.responsibility}
              </p>

              <ul className="mt-3 space-y-1.5 text-xs text-[#161719]/90">
                {activeNode.details.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="font-mono text-[#d95427]">—</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'journal' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs text-[#5a5751]">
                Recent verified repository audits &amp; learning notes.
              </p>
              <button
                type="button"
                onClick={() => openApp('journal')}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#d95427] uppercase hover:underline"
              >
                <span>Open Full Dev Journal</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#161719]/15 border-y border-[#161719]">
              {DEV_JOURNAL_ENTRIES.slice(0, 4).map((entry) => (
                <article key={entry.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#d95427]">
                      {entry.code} · {entry.category}
                    </span>
                    <StatusTag status={entry.status} />
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-[#161719]">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#45423d]">
                    {entry.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
