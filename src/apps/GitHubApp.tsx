import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  GitBranch,
  GitFork,
  Loader2,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { useGitHubData } from '../hooks/useGitHubData';
import { useWindowStore } from '../store/useWindowStore';

const TECH_FILTERS = [
  'All',
  'Java',
  'Spring Boot',
  'MongoDB',
  'PostgreSQL',
  'Android',
  'PHP',
  'TypeScript',
  'Python',
] as const;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function GitHubApp() {
  const { user, reposByName, isLoading, error, isRateLimited, lastUpdated, refresh } =
    useGitHubData();
  const openRepoDetail = useWindowStore((s) => s.openRepoDetail);

  const [query, setQuery] = useState('');
  const [techFilter, setTechFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((repo) => {
      const live = reposByName[repo.repoName.toLowerCase()];
      const matchesTech =
        techFilter === 'All' ||
        repo.technologies.some((t) =>
          t.toLowerCase().includes(techFilter.toLowerCase())
        ) ||
        repo.primaryLanguages.some((l) =>
          l.toLowerCase().includes(techFilter.toLowerCase())
        ) ||
        (live?.language?.toLowerCase().includes(techFilter.toLowerCase()) ??
          false);

      const matchesQuery =
        !q ||
        repo.name.toLowerCase().includes(q) ||
        repo.description.toLowerCase().includes(q) ||
        repo.technologies.some((t) => t.toLowerCase().includes(q));

      return matchesTech && matchesQuery;
    });
  }, [query, techFilter, reposByName]);

  return (
    <div className="studio-grid-dark flex h-full flex-col bg-[#151618] text-[#f6f3ed]">
      {/* Telemetry Header */}
      <div className="border-b border-white/14 bg-[#1c1e21] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={`${PROFILE.name} GitHub avatar`}
                className="h-11 w-11 border border-white/25 object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center border border-white/20 bg-white/[0.05]">
                <GitBranch className="h-5 w-5 text-[#d95427]" />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold tracking-tight">
                  {user?.name || PROFILE.name}
                </h3>
                <span className="font-mono text-xs text-[#d95427]">
                  @{user?.login || PROFILE.githubUsername}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] tracking-wider text-[#f6f3ed]/55 uppercase">
                {user
                  ? `${user.public_repos} public repos · ${user.followers} followers · ${user.following} following`
                  : 'Unauthenticated public API endpoint'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5 font-mono text-[10px] uppercase transition-colors hover:border-[#f6f3ed] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin text-[#d95427]" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              <span>Sync</span>
            </button>
            <a
              href={user?.html_url || PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-1.5 font-mono text-[10px] font-medium text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 border border-[#d95427]/50 bg-[#d95427]/12 px-3 py-2 font-mono text-[10px] text-[#f6f3ed]">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d95427]" />
            <div>
              <p>{error}</p>
              {isRateLimited && (
                <p className="mt-0.5 text-[#f6f3ed]/65">
                  Public unauthenticated GitHub limit: 60 req/hr per IP.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1">
            {TECH_FILTERS.map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => setTechFilter(tech)}
                className={`border px-2 py-1 font-mono text-[10px] uppercase transition-colors ${
                  techFilter === tech
                    ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                    : 'border-white/15 text-[#f6f3ed]/70 hover:border-white/40 hover:text-[#f6f3ed]'
                }`}
              >
                {tech}
              </button>
            ))}
          </div>

          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#f6f3ed]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter repos..."
              aria-label="Filter repositories"
              className="w-full border border-white/20 bg-[#151618] py-1 pr-3 pl-8 font-mono text-[11px] text-[#f6f3ed] outline-none focus:border-[#d95427] lg:w-48"
            />
          </label>
        </div>
      </div>

      {/* Repository Table Ledger */}
      <div className="os-scroll-dark flex-1 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-2 font-mono text-[10px] text-[#f6f3ed]/45 uppercase">
          <span>
            {filtered.length} / {PROJECTS.length} repositories
          </span>
          {lastUpdated && (
            <span>
              Synced{' '}
              {lastUpdated.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="p-8 text-center font-mono text-xs text-[#f6f3ed]/50">
            No repositories match your filter.
          </p>
        ) : (
          <div className="divide-y divide-white/12">
            {filtered.map((repo) => {
              const live = reposByName[repo.repoName.toLowerCase()];
              return (
                <article
                  key={repo.id}
                  className="grid gap-3 px-5 py-4 transition-colors hover:bg-white/[0.04] md:grid-cols-12 md:items-center"
                >
                  <div className="min-w-0 md:col-span-6">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] font-semibold text-[#d95427]">
                        {repo.number}
                      </span>
                      <button
                        type="button"
                        onClick={() => openRepoDetail(repo.id)}
                        className="font-display truncate text-left text-base font-bold text-[#f6f3ed] hover:text-[#d95427]"
                      >
                        {repo.name}
                      </button>
                      <span className="border border-white/15 px-1.5 py-0.5 font-mono text-[9px] text-[#f6f3ed]/70 uppercase">
                        {live?.language || repo.primaryLanguages[0]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f6f3ed]/65">
                      {repo.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] text-[#f6f3ed]/60 md:col-span-3 md:justify-center">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-[#d95427]" />
                      {live ? live.stargazers_count : '—'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3 w-3 text-[#d95427]" />
                      {live ? live.forks_count : '—'}
                    </span>
                    <span>
                      {live ? formatDate(live.pushed_at || live.updated_at) : '—'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 md:col-span-3 md:justify-end">
                    <button
                      type="button"
                      onClick={() => openRepoDetail(repo.id)}
                      className="border border-white/25 px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase transition-colors hover:border-[#f6f3ed] hover:bg-[#f6f3ed] hover:text-[#151618]"
                    >
                      Dossier
                    </button>
                    <a
                      href={live?.html_url || repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1.5 font-mono text-[10px] text-[#f6f3ed]/75 uppercase hover:border-[#d95427] hover:text-[#d95427]"
                    >
                      <span>Code</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
