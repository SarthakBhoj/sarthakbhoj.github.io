import { useState } from 'react';
import { AlertCircle, ArrowUpRight, Split } from 'lucide-react';
import { PROFILE } from '../../data/profile';

export function LeetCodePanel() {
  const [selectedName, setSelectedName] = useState<'all' | string>('all');

  const accounts =
    selectedName === 'all'
      ? PROFILE.leetcode
      : PROFILE.leetcode.filter((a) => a.name === selectedName);

  return (
    <div className="space-y-5">
      {/* Header & Profile Selector */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#273747] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#E88745] uppercase">
            Station 04 // Algorithmic Coding Profiles
          </p>
          <h3 className="font-display mt-1 text-2xl font-bold text-[#f3ebdb]">
            LeetCode Terminal
          </h3>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-[#9bb0c7]">
            <Split className="h-3 w-3 text-[#E88745]" />
            Both accounts are displayed strictly independently — statistics are never merged.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Both Separate' },
            ...PROFILE.leetcode.map((acc) => ({ id: acc.name, label: acc.name })),
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setSelectedName(btn.id)}
              className={`border px-2.5 py-1.5 font-mono text-[10px] uppercase transition-colors ${
                selectedName === btn.id
                  ? 'border-[#E88745] bg-[#E88745] font-bold text-[#101821]'
                  : 'border-[#273747] bg-[#141f2b] text-[#D9C9A9] hover:border-[#E88745]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Independent Profile Cards */}
      <div className={`grid gap-4 ${accounts.length === 2 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
        {accounts.map((acc, idx) => (
          <article
            key={acc.name}
            className="flex flex-col justify-between border border-[#273747] bg-[#141f2b] p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3 border-b border-[#273747] pb-4">
                <div>
                  <span className="font-mono text-[9px] font-bold text-[#E88745] uppercase">
                    Independent Account 0{idx + 1}
                  </span>
                  <h4 className="font-display mt-1 text-2xl font-bold text-[#f3ebdb]">
                    {acc.name}
                  </h4>
                  <p className="mt-1 font-mono text-[10px] text-[#78889a] break-all">
                    {acc.url}
                  </p>
                </div>

                <a
                  href={acc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-3.5 py-2 font-mono text-[10px] font-bold text-[#101821] uppercase hover:bg-[#f2985c]"
                >
                  <span>Open {acc.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-4 flex items-start gap-2.5 border border-[#273747] bg-[#101821] p-3.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E88745]" />
                <div className="space-y-1 text-xs leading-relaxed text-[#9bb0c7]">
                  <p className="font-mono text-[10px] font-semibold text-[#D9C9A9] uppercase">
                    Live Statistics Unavailable In-Browser
                  </p>
                  <p>
                    Real-time LeetCode solve metrics cannot be fetched directly from a static frontend due to cross-origin restrictions (`leetcode.com/graphql`). Open the external profile link above to inspect live activity directly.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#273747] pt-3 font-mono text-[9px] text-[#6d7e8f] uppercase">
              <span>No credentials requested</span>
              <span>Separate profile tracking</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
