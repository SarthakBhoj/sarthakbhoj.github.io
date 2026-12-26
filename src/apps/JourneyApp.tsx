import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { JOURNEY_MILESTONES } from '../data/profile';

export function JourneyApp() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState(JOURNEY_MILESTONES[0].id);
  const active =
    JOURNEY_MILESTONES.find((m) => m.id === selectedId) ??
    JOURNEY_MILESTONES[0];

  return (
    <div className="flex min-h-full flex-col bg-[#f6f3ed]">
      {/* Header */}
      <header className="border-b border-[#161719] bg-[#ece8e0] px-6 py-5 sm:px-8">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#5a5751] uppercase">
          Chronology 04 / Academic, Engineering & Leadership Track
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#161719]">
          My Journey
        </h1>
      </header>

      {/* Interactive Architectural Blueprint Ruler Timeline */}
      <div className="border-b border-[#161719]/20 bg-[#f6f3ed] px-4 py-5 sm:px-8">
        <div className="relative overflow-x-auto pb-2">
          <div className="relative flex min-w-[540px] items-start justify-between gap-2">
            {/* Horizontal Drafting Axis */}
            <div className="pointer-events-none absolute top-[18px] right-4 left-4 h-px bg-[#161719]/30" />

            {JOURNEY_MILESTONES.map((milestone) => {
              const isSelected = milestone.id === active.id;
              return (
                <button
                  key={milestone.id}
                  type="button"
                  onClick={() => setSelectedId(milestone.id)}
                  className="group relative z-10 flex flex-1 flex-col items-start text-left outline-none focus-visible:ring-1 focus-visible:ring-[#d95427]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center border font-mono text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                          : 'border-[#161719] bg-[#f6f3ed] text-[#161719] group-hover:bg-[#161719] group-hover:text-[#f6f3ed]'
                      }`}
                    >
                      {milestone.index}
                    </span>
                  </div>
                  <p className="mt-2.5 font-mono text-[9px] tracking-[0.18em] text-[#7f7a71] uppercase">
                    {milestone.phase}
                  </p>
                  <p
                    className={`font-display mt-0.5 text-xs font-semibold leading-snug ${
                      isSelected ? 'text-[#161719]' : 'text-[#5a5751]'
                    }`}
                  >
                    {milestone.category}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Milestone Detail Spread */}
      <div className="studio-grid-bg flex-1 p-6 sm:p-9">
        <motion.div
          key={active.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="grid gap-8 md:grid-cols-12"
        >
          <div className="md:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="bg-[#161719] px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase">
                Stage {active.index} · {active.category}
              </span>
              {active.statusLabel && (
                <span className="border border-[#d95427] px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[#d95427] uppercase">
                  {active.statusLabel}
                </span>
              )}
            </div>

            <h2 className="font-display mt-4 text-3xl leading-tight font-bold tracking-[-0.03em] text-[#161719]">
              {active.title}
            </h2>
            <p className="mt-1 font-mono text-xs text-[#d95427]">
              {active.organization}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#45423d]">
              {active.summary}
            </p>
          </div>

          <aside className="md:col-span-5">
            <h3 className="border-b border-[#161719] pb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#161719] uppercase">
              Verified Notes
            </h3>
            <ul className="mt-3 divide-y divide-[#161719]/12">
              {active.highlights.map((note, idx) => (
                <li
                  key={note}
                  className="flex items-start gap-3 py-3 text-xs leading-relaxed text-[#161719]/90"
                >
                  <span className="font-mono text-[10px] text-[#d95427]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </aside>
        </motion.div>
      </div>
    </div>
  );
}

