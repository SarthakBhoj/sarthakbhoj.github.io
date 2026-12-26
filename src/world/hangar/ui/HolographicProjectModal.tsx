import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Cpu,
  ExternalLink,
  GitBranch,
  Globe,
  Layers,
  Shield,
  Workflow,
  X,
} from 'lucide-react';
import { HANGAR_PROJECTS_BY_ID } from '../../data/hangarProjects';
import { useWorldStore } from '../../systems/useWorldStore';
import { ArchitectureExplorer } from './ArchitectureExplorer';
import { WorkflowStepper } from './WorkflowStepper';

type ProjectTab =
  | 'overview'
  | 'architecture'
  | 'workflow'
  | 'implementation'
  | 'challenges'
  | 'links';

const TABS: { id: ProjectTab; label: string; icon: typeof Layers }[] = [
  { id: 'overview', label: 'Overview', icon: Layers },
  { id: 'architecture', label: 'Architecture', icon: Cpu },
  { id: 'workflow', label: 'Workflow', icon: Workflow },
  { id: 'implementation', label: 'Implementation', icon: Shield },
  { id: 'challenges', label: 'Challenges', icon: AlertTriangle },
  { id: 'links', label: 'Links', icon: BookOpen },
];

export function HolographicProjectModal() {
  const prefersReducedMotion = useReducedMotion();
  const activeExhibitId = useWorldStore((s) => s.activeExhibitId);
  const openExhibit = useWorldStore((s) => s.openExhibit);

  const [tab, setTab] = useState<ProjectTab>('overview');

  useEffect(() => {
    setTab('overview');
  }, [activeExhibitId]);

  const project = activeExhibitId ? HANGAR_PROJECTS_BY_ID[activeExhibitId] : null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0e10]/76 p-3 backdrop-blur-[4px] sm:p-6"
          onClick={() => openExhibit(null)}
        >
          <motion.section
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 8 }
            }
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={`${project.name} Holographic Interface`}
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden border border-[#d95427]/75 bg-[#151618] text-[#f6f3ed] shadow-[0_32px_90px_rgba(0,0,0,0.62)]"
          >
            {/* Futuristic Exhibition Header */}
            <header className="border-b border-white/14 bg-[#1b1d21] px-5 pt-4 sm:px-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                    <span className="bg-[#d95427] px-2 py-0.5 font-semibold text-[#f6f3ed]">
                      PROJECT {project.number}
                    </span>
                    <span className="text-[#d95427]">
                      {project.installation.domainLabel}
                    </span>
                    <span className="text-[#f6f3ed]/40">·</span>
                    <span className="text-[#f6f3ed]/65">{project.category}</span>
                  </div>
                  <h2 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    {project.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-1.5 font-mono text-[10px] font-medium text-[#f6f3ed] uppercase hover:bg-[#be441c]"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openExhibit(null)}
                    aria-label="Close project interface"
                    className="flex h-8 w-8 items-center justify-center border border-white/20 text-[#f6f3ed]/75 hover:border-[#d95427] hover:bg-[#d95427] hover:text-[#f6f3ed]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <nav
                aria-label="Project Sections"
                className="mt-4 flex flex-wrap gap-1"
              >
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`inline-flex items-center gap-1.5 border border-b-0 px-3 py-2 font-mono text-[10px] font-medium tracking-wider uppercase transition-colors ${
                      tab === id
                        ? 'border-[#d95427] bg-[#151618] text-[#f6f3ed]'
                        : 'border-white/12 bg-white/[0.03] text-[#f6f3ed]/65 hover:text-[#f6f3ed]'
                    }`}
                  >
                    <Icon className="h-3 w-3 text-[#d95427]" />
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
            </header>

            {/* Tab Content Body */}
            <div className="os-scroll-dark flex-1 overflow-y-auto p-5 sm:p-7">
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-12">
                    <div className="space-y-5 md:col-span-7">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] text-[#d95427] uppercase">
                          Summary
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#f6f3ed]/88">
                          {project.overview.summary}
                        </p>
                      </div>

                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] text-[#f6f3ed]/55 uppercase">
                          Problem Being Addressed
                        </p>
                        {project.overview.problem ? (
                          <p className="mt-2 border-l-2 border-[#d95427] pl-3.5 text-sm leading-relaxed text-[#f6f3ed]/85">
                            {project.overview.problem}
                          </p>
                        ) : (
                          <p className="mt-2 border border-dashed border-white/20 bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-[#f6f3ed]/55">
                            Not explicitly documented in README. Editable slot:{' '}
                            <code>src/world/data/hangarProjects.ts</code>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 md:col-span-5">
                      <div className="border border-white/15 bg-[#1b1d21] p-4">
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#f6f3ed]/55 uppercase">
                          Verification Evidence
                        </p>
                        <p className="mt-1.5 font-mono text-xs text-[#78c091]">
                          {project.verificationStatus}
                        </p>
                        {project.overview.repositoryStatus && (
                          <p className="mt-2 text-xs text-[#f6f3ed]/75">
                            {project.overview.repositoryStatus}
                          </p>
                        )}
                        <p className="mt-2 text-[11px] text-[#f6f3ed]/55">
                          {project.evidenceNote}
                        </p>
                      </div>

                      <div className="border border-white/15 bg-[#1b1d21] p-4">
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#f6f3ed]/55 uppercase">
                          Verified Technologies
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#f6f3ed]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'architecture' && (
                <ArchitectureExplorer project={project} />
              )}

              {tab === 'workflow' && <WorkflowStepper project={project} />}

              {tab === 'implementation' && (
                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    {
                      title: 'Important Modules',
                      items: project.implementation.importantModules,
                      mono: true,
                    },
                    {
                      title: 'Backend Responsibilities',
                      items: project.implementation.backendResponsibilities,
                    },
                    {
                      title: 'API Design',
                      items: project.implementation.apiDesign,
                    },
                    {
                      title: 'Database Design',
                      items: project.implementation.databaseDesign,
                    },
                    {
                      title: 'Security Design',
                      items: project.implementation.securityDesign,
                    },
                    {
                      title: 'Technical Decisions',
                      items: project.implementation.technicalDecisions,
                    },
                  ].map((sec) => (
                    <section
                      key={sec.title}
                      className="border border-white/15 bg-[#1a1c20] p-4"
                    >
                      <h4 className="border-b border-white/12 pb-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#d95427] uppercase">
                        {sec.title}
                      </h4>
                      <ul
                        className={`mt-2.5 space-y-2 text-xs leading-relaxed text-[#f6f3ed]/85 ${
                          sec.mono ? 'font-mono text-[11px]' : ''
                        }`}
                      >
                        {sec.items.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="text-[#d95427]">—</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}

              {tab === 'challenges' && (
                <div className="space-y-4">
                  {project.challenges.map((ch) => (
                    <article
                      key={ch.title}
                      className={`border p-5 ${
                        ch.verifiedFromRepo
                          ? 'border-white/18 bg-[#1a1c20]'
                          : 'border-dashed border-white/25 bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display text-lg font-bold text-[#f6f3ed]">
                          {ch.title}
                        </h4>
                        <span
                          className={`px-2 py-0.5 font-mono text-[9px] uppercase ${
                            ch.verifiedFromRepo
                              ? 'bg-[#78c091]/18 text-[#78c091]'
                              : 'bg-white/10 text-[#f6f3ed]/65'
                          }`}
                        >
                          {ch.verifiedFromRepo ? 'Verified in Source' : 'Editable'}
                        </span>
                      </div>

                      <div className="mt-3 grid gap-3 text-xs leading-relaxed text-[#f6f3ed]/80 md:grid-cols-3">
                        <div>
                          <p className="font-mono text-[9px] text-[#d95427] uppercase">
                            Why It Mattered
                          </p>
                          <p className="mt-1">{ch.reason}</p>
                        </div>
                        <div>
                          <p className="font-mono text-[9px] text-[#78c091] uppercase">
                            Approach
                          </p>
                          <p className="mt-1">{ch.approach}</p>
                        </div>
                        <div>
                          <p className="font-mono text-[9px] text-[#e5be6a] uppercase">
                            Trade-Off
                          </p>
                          <p className="mt-1">{ch.tradeoff}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {tab === 'links' && (
                <div className="space-y-4">
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between border border-[#d95427] bg-[#d95427]/15 p-4 transition-colors hover:bg-[#d95427]/28"
                  >
                    <div>
                      <p className="font-mono text-[10px] text-[#d95427] uppercase">
                        Primary Repository
                      </p>
                      <p className="font-display mt-0.5 text-base font-bold text-[#f6f3ed]">
                        {project.links.github}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-[#f6f3ed]" />
                  </a>

                  {project.links.liveDemo ? (
                    <a
                      href={project.links.liveDemo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between border border-white/20 bg-white/[0.04] p-4 hover:border-[#f6f3ed]"
                    >
                      <div className="flex items-center gap-3">
                        <Globe className="h-4 w-4 text-[#78c091]" />
                        <div>
                          <p className="font-mono text-[10px] text-[#78c091] uppercase">
                            Live Demonstration
                          </p>
                          <p className="font-mono text-xs text-[#f6f3ed]">
                            {project.links.liveDemo}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <div className="border border-dashed border-white/20 bg-white/[0.02] p-4 font-mono text-xs text-[#f6f3ed]/55">
                      Live demonstration URL is not configured for this repository.
                    </div>
                  )}

                  {project.links.docs.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#f6f3ed]/55 uppercase">
                        Repository Documentation
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {project.links.docs.map((doc) => (
                          <a
                            key={doc.url}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between border border-white/15 bg-[#1b1d21] px-4 py-3 font-mono text-xs text-[#f6f3ed] hover:border-[#d95427]"
                          >
                            <span>{doc.label}</span>
                            <ExternalLink className="h-3.5 w-3.5 text-[#d95427]" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Status Bar */}
            <footer className="flex items-center justify-between border-t border-white/12 bg-[#1b1d21] px-5 py-2.5 font-mono text-[10px] text-[#f6f3ed]/55 uppercase">
              <span>Position preserved — close to resume exhibition walk</span>
              <button
                type="button"
                onClick={() => openExhibit(null)}
                className="text-[#f6f3ed] hover:text-[#d95427]"
              >
                [ESC] Resume Walking
              </button>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
