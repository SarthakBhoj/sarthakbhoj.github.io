import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ListFilter } from 'lucide-react';
import { TIMELINE_ENTRIES } from '../../data/personalArchive';
import type { DestinationJumpTarget } from '../../types/personalArchive';

interface TimelinePanelProps {
  initialStageId?: string | null;
  onNavigateDestination: (target: DestinationJumpTarget) => void;
}

export function TimelinePanel({
  initialStageId,
  onNavigateDestination,
}: TimelinePanelProps) {
  const [selectedId, setSelectedId] = useState(
    initialStageId && TIMELINE_ENTRIES.some((t) => t.id === initialStageId)
      ? initialStageId
      : TIMELINE_ENTRIES[0].id
  );
  const [overviewMode, setOverviewMode] = useState(false);

  useEffect(() => {
    if (initialStageId && TIMELINE_ENTRIES.some((t) => t.id === initialStageId)) {
      setSelectedId(initialStageId);
    }
  }, [initialStageId]);

  const activeIdx = TIMELINE_ENTRIES.findIndex((t) => t.id === selectedId);
  const active = TIMELINE_ENTRIES[activeIdx] ?? TIMELINE_ENTRIES[0];

  const stepBy = (delta: number) => {
    const nextIdx = (activeIdx + delta + TIMELINE_ENTRIES.length) % TIMELINE_ENTRIES.length;
    setSelectedId(TIMELINE_ENTRIES[nextIdx].id);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Stage Stepper vs Full 8-Stage Overview */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273747] pb-3">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#9bb0c7] uppercase">
          Editable Progression Sequence · 8 Narrative Chapters
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOverviewMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
              overviewMode
                ? 'border-[#E88745] bg-[#E88745] font-bold text-[#101821]'
                : 'border-[#273747] bg-[#16212e] text-[#D9C9A9] hover:border-[#E88745]'
            }`}
          >
            <ListFilter className="h-3 w-3" />
            <span>{overviewMode ? 'Back to Stage Focus' : 'Full Timeline Overview'}</span>
          </button>
        </div>
      </div>

      {overviewMode ? (
        <div className="grid gap-3 md:grid-cols-2">
          {TIMELINE_ENTRIES.map((stage) => {
            const current = stage.id === active.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  setSelectedId(stage.id);
                  setOverviewMode(false);
                }}
                className={`border p-3.5 text-left transition-colors ${
                  current
                    ? 'border-[#E88745] bg-[#16212e]'
                    : 'border-[#273747] bg-[#121c27] hover:border-[#E88745]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase">
                  <span className="font-bold text-[#E88745]">
                    Stage {stage.stepNumber} · {stage.narrativeChapter}
                  </span>
                  {stage.statusNote && (
                    <span className="text-[#5cd0c3]">{stage.statusNote}</span>
                  )}
                </div>
                <p className="font-display mt-1 text-sm font-bold text-[#f3ebdb]">
                  {stage.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9bb0c7]">
                  {stage.summary}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          {/* Illuminated Runway Selector Strip */}
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {TIMELINE_ENTRIES.map((stage) => {
              const selected = stage.id === active.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  className={`border px-2 py-2 text-center font-mono transition-colors ${
                    selected
                      ? 'border-[#E88745] bg-[#E88745] text-[#101821]'
                      : 'border-[#273747] bg-[#121c27] text-[#D9C9A9] hover:border-[#E88745]/65'
                  }`}
                >
                  <span className="block text-[11px] font-bold">{stage.stepNumber}</span>
                  <span className="mt-0.5 block truncate text-[8px] opacity-80 uppercase">
                    {stage.title.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Focused Timeline Stage Card */}
          <div className="border border-[#273747] bg-[#141f2b] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                <span className="bg-[#E88745] px-2 py-0.5 font-bold text-[#101821]">
                  Stage {active.stepNumber}
                </span>
                <span className="border border-[#273747] bg-[#101821] px-2 py-0.5 text-[#E88745]">
                  {active.narrativeChapter}
                </span>
                {active.statusNote && (
                  <span className="border border-[#5cd0c3]/40 px-2 py-0.5 text-[#5cd0c3]">
                    {active.statusNote}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous timeline stage"
                  onClick={() => stepBy(-1)}
                  className="border border-[#273747] bg-[#101821] p-1 text-[#D9C9A9] hover:border-[#E88745]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next timeline stage"
                  onClick={() => stepBy(1)}
                  className="border border-[#273747] bg-[#101821] p-1 text-[#D9C9A9] hover:border-[#E88745]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <h3 className="font-display mt-3 text-2xl font-bold text-[#f3ebdb]">
              {active.title}
            </h3>
            <p className="mt-1 font-mono text-xs text-[#E88745]">{active.context}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#D9C9A9]/90">
              {active.summary}
            </p>

            <div className="mt-4">
              <p className="font-mono text-[9px] tracking-[0.16em] text-[#8d9baa] uppercase">
                Technologies & Projects in This Period
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {active.technologiesOrProjects.map((tech) => (
                  <span
                    key={tech}
                    className="border border-[#273747] bg-[#101821] px-2.5 py-1 font-mono text-[10px] text-[#D9C9A9]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {active.destinations.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#273747] pt-4">
                <span className="font-mono text-[9px] text-[#8d9baa] uppercase">
                  Jump To Destination:
                </span>
                {active.destinations.map((dest) => (
                  <button
                    key={dest.label}
                    type="button"
                    onClick={() => onNavigateDestination(dest)}
                    className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745]/12 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
                  >
                    <span>{dest.label}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
