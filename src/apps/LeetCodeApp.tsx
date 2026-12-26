import { useState } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import { LEETCODE_SNAPSHOTS } from '../data/leetcode';
import { PROFILE } from '../data/profile';
import type { LeetCodeAccountConfig } from '../types/os';

function AccountLedger({ account }: { account: LeetCodeAccountConfig }) {
  const stats = LEETCODE_SNAPSHOTS[account.name];
  const total = stats?.totalSolved ?? null;
  const easyPct = total && stats.easySolved !== null ? (stats.easySolved / total) * 100 : 0;
  const mediumPct = total && stats.mediumSolved !== null ? (stats.mediumSolved / total) * 100 : 0;
  const hardPct = total && stats.hardSolved !== null ? (stats.hardSolved / total) * 100 : 0;

  return (
    <article className="border border-[#161719] bg-[#f6f3ed] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#161719] pb-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#d95427] uppercase">
            Separate Account
          </p>
          <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#161719]">
            {account.name}
          </h3>
          {stats && (
            <p className="mt-1 font-mono text-[10px] text-[#5a5751]">
              Snapshot {stats.snapshotDate} · Manually maintained
            </p>
          )}
        </div>
        <a
          href={account.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 border border-[#161719] bg-[#161719] px-3 py-1.5 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:border-[#d95427] hover:bg-[#d95427]"
        >
          <span>Profile</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {stats ? (
        <div className="mt-4 space-y-5">
          {/* Metric Row */}
          <div className="grid grid-cols-3 divide-x divide-[#161719]/15 border border-[#161719]/20 bg-[#ece8e0]/65">
            <div className="p-3">
              <p className="font-mono text-[9px] tracking-wider text-[#5a5751] uppercase">
                Solved
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-[#161719]">
                {stats.totalSolved ?? '—'}
              </p>
            </div>
            <div className="p-3">
              <p className="font-mono text-[9px] tracking-wider text-[#5a5751] uppercase">
                Acceptance
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-[#161719]">
                {stats.acceptanceRatePercent !== null
                  ? `${stats.acceptanceRatePercent.toFixed(1)}%`
                  : '—'}
              </p>
              {stats.acceptedSubmissions !== null &&
                stats.totalSubmissions !== null && (
                  <p className="font-mono text-[9px] text-[#7f7a71]">
                    {stats.acceptedSubmissions}/{stats.totalSubmissions}
                  </p>
                )}
            </div>
            <div className="p-3">
              <p className="font-mono text-[9px] tracking-wider text-[#5a5751] uppercase">
                Global Rank
              </p>
              <p className="font-mono mt-1.5 text-sm font-semibold text-[#161719]">
                {stats.ranking !== null
                  ? `#${stats.ranking.toLocaleString('en-US')}`
                  : '—'}
              </p>
            </div>
          </div>

          {/* Difficulty Bars */}
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Easy', value: stats.easySolved, pct: easyPct, bar: 'bg-[#2f6f4e]' },
              { label: 'Medium', value: stats.mediumSolved, pct: mediumPct, bar: 'bg-[#b3741e]' },
              { label: 'Hard', value: stats.hardSolved, pct: hardPct, bar: 'bg-[#d95427]' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[#45423d] uppercase">{row.label}</span>
                  <span className="font-semibold text-[#161719]">
                    {row.value ?? '—'}
                  </span>
                </div>
                <div className="mt-1 h-2 bg-[#161719]/10">
                  <div className={`h-full ${row.bar}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Topics */}
          <div className="border-t border-[#161719]/15 pt-3">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#5a5751] uppercase">
              Top Problem-Solving Topics
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {stats.topTopics.map((topic) => (
                <span
                  key={topic.tagName}
                  className="inline-flex items-center gap-1.5 border border-[#161719]/18 bg-[#ece8e0] px-2 py-0.5 font-mono text-[10px] text-[#161719]"
                >
                  <span>{topic.tagName}</span>
                  <span className="text-[#d95427]">{topic.problemsSolved}</span>
                </span>
              ))}
            </div>
          </div>

          <p className="border-t border-dashed border-[#161719]/20 pt-3 text-[11px] leading-relaxed text-[#5a5751]">
            {stats.activityNote}
          </p>
        </div>
      ) : (
        <p className="mt-4 text-xs text-[#5a5751]">
          No snapshot available. Open the profile URL directly or update{' '}
          <code className="font-mono">src/data/leetcode.ts</code>.
        </p>
      )}
    </article>
  );
}

export function LeetCodeApp() {
  const [viewMode, setViewMode] = useState<'both' | string>('both');
  const accounts =
    viewMode === 'both'
      ? PROFILE.leetcode
      : PROFILE.leetcode.filter((a) => a.name === viewMode);

  return (
    <div className="studio-grid-bg min-h-full bg-[#ece8e0]">
      <div className="flex flex-col justify-between gap-3 border-b border-[#161719] bg-[#f6f3ed] px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#5a5751] uppercase">
            Ledger 06 / Algorithm Practice
          </p>
          <p className="font-display text-sm font-bold text-[#161719]">
            Two independent profiles — statistics are never merged.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('both')}
            className={`border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
              viewMode === 'both'
                ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                : 'border-[#161719]/25 bg-transparent text-[#161719] hover:border-[#161719]'
            }`}
          >
            Both
          </button>
          {PROFILE.leetcode.map((acc) => (
            <button
              key={acc.name}
              type="button"
              onClick={() => setViewMode(acc.name)}
              className={`border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                viewMode === acc.name
                  ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                  : 'border-[#161719]/25 bg-transparent text-[#161719] hover:border-[#161719]'
              }`}
            >
              {acc.name}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start gap-2 border border-[#161719]/20 bg-[#f6f3ed] px-3 py-2 text-[11px] text-[#45423d]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d95427]" />
          <p>
            Verified public GraphQL snapshots stored in{' '}
            <code className="font-mono text-[#161719]">src/data/leetcode.ts</code>
            . Live browser calls to leetcode.com are blocked by CORS; no private
            credentials are requested.
          </p>
        </div>

        <div className={`grid gap-4 ${viewMode === 'both' ? 'lg:grid-cols-2' : 'max-w-xl'}`}>
          {accounts.map((acc) => (
            <AccountLedger key={acc.name} account={acc} />
          ))}
        </div>
      </div>
    </div>
  );
}
