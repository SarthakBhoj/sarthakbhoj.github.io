import { DEV_JOURNAL_ENTRIES } from '../data/workbench';
import type { WorkbenchStatus } from '../types/os';

function badgeStyle(status: WorkbenchStatus) {
  if (status === 'IMPLEMENTED') return 'bg-[#161719] text-[#f6f3ed]';
  if (status === 'PRACTICED') return 'bg-[#2f6f4e] text-[#f6f3ed]';
  return 'border border-[#d95427] text-[#d95427]';
}

export function DevJournalApp() {
  return (
    <div
      className="min-h-full bg-[#f6f3ed] p-6 sm:p-9"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(22,23,25,0.06) 31px, rgba(22,23,25,0.06) 32px)',
      }}
    >
      <header className="border-b-2 border-[#161719] pb-4">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#d95427] uppercase">
          Notebook / Dev Journal
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-[#161719]">
          Engineering Field Notes
        </h1>
        <p className="mt-1 text-xs text-[#5a5751]">
          Documenting real architecture observations, repository audits, and
          ongoing study. Editable in{' '}
          <code className="font-mono text-[#161719]">src/data/workbench.ts</code>.
        </p>
      </header>

      <div className="mt-6 space-y-6">
        {DEV_JOURNAL_ENTRIES.map((entry) => (
          <article
            key={entry.id}
            className={`border-l-2 pl-4 sm:pl-5 ${
              entry.isEditable
                ? 'border-dashed border-[#161719]/35 opacity-80'
                : 'border-[#d95427]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                <span className="font-semibold text-[#161719]">{entry.code}</span>
                <span className="text-[#7f7a71]">/</span>
                <span className="text-[#5a5751]">{entry.category}</span>
              </div>
              <span
                className={`px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider uppercase ${badgeStyle(
                  entry.status
                )}`}
              >
                {entry.status}
              </span>
            </div>

            <h2 className="font-display mt-1.5 text-xl font-bold text-[#161719]">
              {entry.title}
            </h2>
            <p className="mt-0.5 font-mono text-[10px] text-[#7f7a71]">
              {entry.context}
            </p>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                entry.isEditable ? 'italic text-[#5a5751]' : 'text-[#35332f]'
              }`}
            >
              {entry.body}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
