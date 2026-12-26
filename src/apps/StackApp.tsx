import { STACK_LAYERS } from '../data/profile';

export function StackApp() {
  return (
    <div className="studio-grid-bg min-h-full bg-[#f6f3ed] p-6 sm:p-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-3 border-b border-[#161719] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#5a5751] uppercase">
            Specification 03 / Architecture & Tooling
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] text-[#161719] sm:text-4xl">
            Developer Stack
          </h1>
        </div>
        <p className="max-w-xs font-mono text-[10px] leading-relaxed text-[#5a5751] uppercase sm:text-right">
          Categorized by system layer. No arbitrary percentages or self-assigned
          ratings.
        </p>
      </header>

      {/* Architectural Layer Tables */}
      <div className="mt-7 space-y-8">
        {STACK_LAYERS.map((group) => (
          <section key={group.tier}>
            <div className="mb-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <div className="flex items-center gap-2.5">
                <span
                  className={`px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${
                    group.tier === 'CORE'
                      ? 'bg-[#d95427] text-[#f6f3ed]'
                      : 'bg-[#161719] text-[#f6f3ed]'
                  }`}
                >
                  {group.tier}
                </span>
                <h2 className="font-display text-lg font-bold text-[#161719]">
                  {group.label}
                </h2>
              </div>
              <p className="text-xs text-[#5a5751]">{group.description}</p>
            </div>

            <div className="divide-y divide-[#161719]/15 border-y border-[#161719]">
              {group.entries.map((entry, idx) => (
                <div
                  key={entry.name}
                  className="grid gap-1 py-3.5 transition-colors hover:bg-[#ece8e0]/65 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-2"
                >
                  <div className="flex items-baseline gap-3 sm:col-span-4">
                    <span className="font-mono text-[10px] text-[#7f7a71]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-base font-semibold text-[#161719]">
                      {entry.name}
                    </span>
                  </div>
                  <div className="pl-7 sm:col-span-2 sm:pl-0">
                    <span className="font-mono text-[10px] font-medium tracking-wider text-[#d95427] uppercase">
                      {entry.layer}
                    </span>
                  </div>
                  <div className="pl-7 sm:col-span-6 sm:pl-0">
                    <p className="text-xs leading-relaxed text-[#45423d]">
                      {entry.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

