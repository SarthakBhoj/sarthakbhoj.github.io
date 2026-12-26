import { ArrowUpRight, Code2, GitBranch, GitFork, RefreshCw, Star } from 'lucide-react';
import { PROFILE, professionalLinks } from '../../data/profile';
import { PROJECTS } from '../../data/projects';
import { useGitHubData } from '../../hooks/useGitHubData';

const REQUIRED_REPO_ORDER = [
  'emas-backend',
  'IronWall-Backend',
  'ParkPartner',
  'SafeGuardHer',
  'Trust-Match-A',
  'WorkAbility',
];

export function GitHubUplinkPanel() {
  const { user, reposByName, isLoading, error, refresh } = useGitHubData();

  const orderedRepos = REQUIRED_REPO_ORDER.map(
    (name) => PROJECTS.find((p) => p.repoName === name)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="space-y-5">
      {/* Header Profile Card */}
      <div className="flex flex-col justify-between gap-4 border border-[#273747] bg-[#141f2b] p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={`${professionalLinks.name} GitHub avatar`}
              className="h-12 w-12 border border-[#E88745]/60 object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center border border-[#E88745]/60 bg-[#101821] text-[#E88745]">
              <GitBranch className="h-5 w-5" />
            </div>
          )}

          <div>
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#E88745] uppercase">
              Station 02 // GitHub Uplink
            </p>
            <h3 className="font-display text-xl font-bold text-[#f3ebdb]">
              {user?.name || professionalLinks.name}{' '}
              <span className="font-mono text-xs font-normal text-[#E88745]">
                @{user?.login || PROFILE.githubUsername}
              </span>
            </h3>
            <p className="mt-0.5 font-mono text-[10px] text-[#9bb0c7]">
              {user
                ? `${user.public_repos} public repositories · ${user.followers} followers (Live GitHub API)`
                : error
                  ? error
                  : 'Showing verified local repository links from src/data/projects.ts'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 border border-[#273747] bg-[#101821] px-3 py-2 font-mono text-[10px] text-[#D9C9A9] uppercase hover:border-[#E88745] disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin text-[#E88745]' : ''}`} />
            <span>{isLoading ? 'Syncing' : 'Refresh API'}</span>
          </button>

          <a
            href={professionalLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-4 py-2 font-mono text-[10px] font-bold text-[#101821] uppercase hover:bg-[#f2985c]"
          >
            <span>Open GitHub Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Six Verified Repositories */}
      <div className="grid gap-3 md:grid-cols-2">
        {orderedRepos.map((repo) => {
          const live = reposByName[repo.repoName.toLowerCase()];
          return (
            <article
              key={repo.id}
              className="flex flex-col justify-between border border-[#273747] bg-[#131d28] p-4 transition-colors hover:border-[#E88745]/70"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[9px] text-[#E88745] uppercase">
                      {repo.category}
                    </p>
                    <h4 className="font-display mt-0.5 text-base font-bold text-[#f3ebdb]">
                      {repo.name}
                    </h4>
                  </div>
                  <a
                    href={live?.html_url || repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 border border-[#273747] bg-[#101821] px-2.5 py-1 font-mono text-[9px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
                  >
                    <span>Repo</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#D9C9A9]/85">
                  {repo.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {repo.primaryLanguages.slice(0, 4).map((lang) => (
                    <span
                      key={lang}
                      className="inline-flex items-center gap-1 border border-[#273747] bg-[#101821] px-2 py-0.5 font-mono text-[9px] text-[#9bb0c7]"
                    >
                      <Code2 className="h-2.5 w-2.5 text-[#E88745]" /> {lang}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#273747] pt-2.5 font-mono text-[9px] text-[#78889a]">
                {live ? (
                  <div className="flex items-center gap-3 text-[#9bb0c7]">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-2.5 w-2.5 text-[#E88745]" /> {live.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-2.5 w-2.5 text-[#5cd0c3]" /> {live.forks_count}
                    </span>
                    {live.language && <span>{live.language}</span>}
                  </div>
                ) : (
                  <span>Local config verified · Live GitHub counts unavailable</span>
                )}
                <span className="truncate text-[#6d7e8f]">{repo.url.replace('https://', '')}</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
