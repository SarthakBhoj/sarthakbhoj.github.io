import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Globe,
  Maximize2,
  Server,
} from 'lucide-react';
import type { GitHubRepoApiItem, ProjectRepository } from '../../types/os';

interface ProjectDetailViewProps {
  project: ProjectRepository;
  liveRepo?: GitHubRepoApiItem;
  onPopOut?: () => void;
}

const MOTIF_HEADERS: Record<
  ProjectRepository['motif'],
  { label: string; headerBg: string; headerText: string; badge: string }
> = {
  blueprint: {
    label: 'MULTI-SERVICE / AI',
    headerBg: 'bg-[#151618]',
    headerText: 'text-[#f6f3ed]',
    badge: 'bg-[#d95427] text-[#f6f3ed]',
  },
  security: {
    label: 'SECURITY CORE',
    headerBg: 'bg-[#1f2124]',
    headerText: 'text-[#f6f3ed]',
    badge: 'border border-[#f6f3ed]/40 text-[#f6f3ed]',
  },
  enterprise: {
    label: 'ENTERPRISE API',
    headerBg: 'bg-[#ece8e0]',
    headerText: 'text-[#161719]',
    badge: 'bg-[#161719] text-[#f6f3ed]',
  },
  mobility: {
    label: 'ANDROID / MAPS',
    headerBg: 'bg-[#e6e1d7]',
    headerText: 'text-[#161719]',
    badge: 'border border-[#161719] text-[#161719]',
  },
  safety: {
    label: 'HYBRID / SAFETY',
    headerBg: 'bg-[#1c1a19]',
    headerText: 'text-[#f6f3ed]',
    badge: 'bg-[#d95427] text-[#f6f3ed]',
  },
  access: {
    label: 'ACCESSIBILITY / MOBILE',
    headerBg: 'bg-[#f6f3ed]',
    headerText: 'text-[#161719]',
    badge: 'border border-[#d95427] text-[#d95427]',
  },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function EditableSlot({ fieldName }: { fieldName: string }) {
  return (
    <p className="border border-dashed border-[#161719]/25 bg-[#ece8e0]/50 px-3 py-2 font-mono text-[11px] text-[#5a5751]">
      Not documented in repository. Editable in{' '}
      <code className="text-[#161719]">src/data/projects.ts -&gt; {fieldName}</code>
    </p>
  );
}

export function ProjectDetailView({
  project,
  liveRepo,
  onPopOut,
}: ProjectDetailViewProps) {
  const demoUrl = liveRepo?.homepage?.trim() || project.liveDemoUrl;
  const motif = MOTIF_HEADERS[project.motif];

  return (
    <div className="min-h-full bg-[#f6f3ed]">
      {/* Distinct Project Dossier Masthead */}
      <header className={`${motif.headerBg} ${motif.headerText} border-b border-[#161719] p-6 sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[#d95427]">
              /{project.number}
            </span>
            <span className={`px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase ${motif.badge}`}>
              {motif.label}
            </span>
            <span className="font-mono text-[10px] opacity-65 uppercase">
              {project.descriptionSource}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onPopOut && (
              <button
                type="button"
                onClick={onPopOut}
                className="inline-flex items-center gap-1.5 border border-current/25 px-2.5 py-1 font-mono text-[10px] uppercase transition-colors hover:border-[#d95427] hover:bg-[#d95427] hover:text-[#f6f3ed]"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Pop Out</span>
              </button>
            )}
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-1 font-mono text-[10px] font-medium text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-current/30 px-2.5 py-1 font-mono text-[10px] uppercase hover:bg-current/10"
              >
                <Globe className="h-3 w-3" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>

        <h3 className="font-display mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
          {project.name}
        </h3>
        <p className="mt-1.5 text-sm opacity-80">{project.tagline}</p>

        {/* Live Telemetry Bar */}
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-current/15 pt-3 font-mono text-[10px] uppercase opacity-80">
          <span>Stars: {liveRepo ? liveRepo.stargazers_count : '—'}</span>
          <span>Forks: {liveRepo ? liveRepo.forks_count : '—'}</span>
          <span>Branch: {liveRepo?.default_branch ?? project.defaultBranch}</span>
          <span>
            Updated: {liveRepo ? formatDate(liveRepo.pushed_at || liveRepo.updated_at) : '—'}
          </span>
          {project.verifiedStatus && (
            <span className="text-[#d95427]">Status: {project.verifiedStatus}</span>
          )}
        </div>
      </header>

      {/* Body Sections */}
      <div className="studio-grid-bg space-y-7 p-6 sm:p-7">
        {/* Technical Flow Diagram */}
        <section>
          <p className="mb-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
            System Flow Architecture
          </p>
          <div className="overflow-x-auto border border-[#161719] bg-[#f6f3ed] p-4">
            <div className="flex min-w-max items-center gap-2">
              {project.architectureFlow.map((node, idx) => (
                <div key={node.label} className="flex items-center gap-2">
                  <div
                    className={`min-w-[126px] border px-3 py-2.5 ${
                      node.accent
                        ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                        : 'border-[#161719] bg-[#ece8e0] text-[#161719]'
                    }`}
                  >
                    <p className="font-mono text-[9px] opacity-65">
                      0{idx + 1}
                    </p>
                    <p className="font-display text-xs font-bold">
                      {node.label}
                    </p>
                    <p
                      className={`mt-0.5 font-mono text-[9px] ${
                        node.accent ? 'text-[#f6f3ed]/85' : 'text-[#5a5751]'
                      }`}
                    >
                      {node.sublabel}
                    </p>
                  </div>
                  {idx < project.architectureFlow.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#161719]/55" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* System Overview & Problem Statement */}
        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h4 className="border-b border-[#161719] pb-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#161719] uppercase">
              System Overview
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-[#45423d] sm:text-sm">
              {project.overview}
            </p>
          </section>

          <section>
            <h4 className="border-b border-[#161719] pb-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#161719] uppercase">
              Problem Statement
            </h4>
            <div className="mt-3">
              {project.problemStatement ? (
                <p className="text-xs leading-relaxed text-[#45423d] sm:text-sm">
                  {project.problemStatement}
                </p>
              ) : (
                <EditableSlot fieldName="problemStatement" />
              )}
            </div>
          </section>
        </div>

        {/* Backend Design & Database Design */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="border border-[#161719]/20 bg-[#ece8e0]/45 p-4">
            <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#161719] uppercase">
              <Server className="h-3.5 w-3.5 text-[#d95427]" />
              Backend Design
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#45423d]">
              {project.backendDesign.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#d95427]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-[#161719]/20 bg-[#ece8e0]/45 p-4">
            <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#161719] uppercase">
              <Database className="h-3.5 w-3.5 text-[#d95427]" />
              Database Design
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#45423d]">
              {project.databaseDesign.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#161719]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Architecture Notes & Core Modules */}
        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h4 className="border-b border-[#161719]/25 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Architecture Highlights
            </h4>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#45423d]">
              {project.architectureSummary.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="font-mono text-[#d95427]">—</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="border-b border-[#161719]/25 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Core Modules
            </h4>
            <ul className="mt-3 space-y-1.5 font-mono text-[11px] leading-relaxed text-[#161719]/85">
              {project.importantModules.map((mod) => (
                <li key={mod} className="border-l border-[#161719]/25 pl-2.5">
                  {mod}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Technical Stack */}
        <section>
          <h4 className="mb-2.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
            Verified Stack
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="border border-[#161719]/20 bg-[#ece8e0] px-2.5 py-1 font-mono text-[10px] font-medium text-[#161719]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Technical Challenges & My Contribution (Editable slots) */}
        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h4 className="border-b border-[#161719]/25 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Technical Challenges
            </h4>
            <div className="mt-2.5">
              {project.technicalChallenges ? (
                <p className="text-xs leading-relaxed text-[#45423d]">
                  {project.technicalChallenges}
                </p>
              ) : (
                <EditableSlot fieldName="technicalChallenges" />
              )}
            </div>
          </section>

          <section>
            <h4 className="border-b border-[#161719]/25 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              My Contribution
            </h4>
            <div className="mt-2.5">
              {project.myContribution ? (
                <p className="text-xs leading-relaxed text-[#45423d]">
                  {project.myContribution}
                </p>
              ) : (
                <EditableSlot fieldName="myContribution" />
              )}
            </div>
          </section>
        </div>

        {/* Footer Audit Note */}
        <div className="border-l-2 border-[#d95427] bg-[#ece8e0]/65 px-3.5 py-2.5 font-mono text-[11px] text-[#45423d]">
          {project.editableNote}
          {!demoUrl && (
            <span className="block pt-1 text-[#7f7a71]">
              Live demonstration URL is not currently configured.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
