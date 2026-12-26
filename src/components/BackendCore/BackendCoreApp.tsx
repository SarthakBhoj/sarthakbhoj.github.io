import { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Boxes,
  Code2,
  Database,
  GitBranch,
  Globe,
  LogOut,
  Network,
  ShieldCheck,
} from 'lucide-react';
import type { BackendStationId } from '../../world/destinations/BackendCore/BackendCollisions';
import { HANGAR_PROJECTS_BY_ID, type HangarProjectId } from '../../world/data/hangarProjects';
import { useWorldStore } from '../../world/systems/useWorldStore';
import { ApiExplorer } from './ApiExplorer';
import { BackendReactor } from './BackendReactor';
import { DependencyInjectionSimulator } from './DependencyInjectionSimulator';
import { JavaExplorer } from './JavaExplorer';
import { JwtSimulator } from './JwtSimulator';
import { MicroserviceExplorer } from './MicroserviceExplorer';
import { PersistenceExplorer } from './PersistenceExplorer';

interface BackendCoreAppProps {
  initialStationId: BackendStationId;
  onExitConsole: () => void;
}

type BackendTabId = BackendStationId | 'verified-repos';

const TABS: Array<{ id: BackendTabId; code: string; label: string; icon: typeof Activity }> = [
  { id: 'reactor', code: '00', label: 'Spring Boot Reactor', icon: Activity },
  { id: 'java-core', code: '01', label: 'Java Core', icon: Code2 },
  { id: 'spring-container', code: '02', label: 'Spring Container', icon: Boxes },
  { id: 'rest-gateway', code: '03', label: 'REST Gateway', icon: Globe },
  { id: 'security-reactor', code: '04', label: 'Security Reactor', icon: ShieldCheck },
  { id: 'persistence-engine', code: '05', label: 'Persistence', icon: Database },
  { id: 'microservice-network', code: '06', label: 'Microservices', icon: Network },
  { id: 'verified-repos', code: 'REPO', label: 'Project Links', icon: GitBranch },
];

const REPO_IDS: HangarProjectId[] = ['emas-backend', 'ironwall-backend', 'trust-match-a'];

export function BackendCoreApp({
  initialStationId,
  onExitConsole,
}: BackendCoreAppProps) {
  const [activeTab, setActiveTab] = useState<BackendTabId>(initialStationId);

  const exitBackendConsole = useWorldStore((s) => s.exitBackendConsole);
  const completeExitingBackend = useWorldStore((s) => s.completeExitingBackend);
  const enterHangar = useWorldStore((s) => s.enterHangar);
  const openExhibit = useWorldStore((s) => s.openExhibit);

  const jumpToHangarExhibit = (id: HangarProjectId) => {
    exitBackendConsole();
    completeExitingBackend();
    enterHangar();
    openExhibit(id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0b1118]/94 p-2 backdrop-blur-xs md:p-4"
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="voxel-dark-console flex h-full w-full flex-col overflow-hidden border-2 border-[#273747] bg-[#101821] text-[#D9C9A9] shadow-[0_28px_72px_rgba(0,0,0,0.65)]">
        {/* Top Facility Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719] bg-[#161719] px-3.5 py-2 text-[#f6f3ed]">
          <div className="flex items-center gap-3">
            <span className="bg-[#d95427] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] text-white uppercase">
              SECTOR 02
            </span>
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-[#ff865c] uppercase">
                Backend Core — Understand the Engine Behind the API
              </p>
              <h2 className="font-display text-sm font-bold text-[#f6f3ed] uppercase">
                Spring Boot Infrastructure Workbench
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitConsole}
            className="inline-flex items-center gap-1.5 border border-[#f6f3ed] bg-[#f6f3ed] px-2.5 py-1 font-mono text-[10px] font-bold text-[#161719] uppercase hover:border-[#d95427] hover:bg-[#d95427] hover:text-white"
          >
            <LogOut className="h-3 w-3" />
            Exit Module
          </button>
        </header>

        {/* Subsystem Station Bar */}
        <nav className="flex flex-wrap gap-1 border-b border-[#161719] bg-[#eae5db] px-3 py-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase transition-colors ${
                  active
                    ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[2px_2px_0px_#d95427]'
                    : 'border-[#161719]/25 bg-[#f6f3ed] text-[#161719] hover:border-[#161719]'
                }`}
              >
                <Icon className="h-3 w-3 text-[#d95427]" />
                <span className="opacity-65">{tab.code}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Subsystem Viewport */}
        <main className="flex-1 overflow-hidden">
          {activeTab === 'reactor' && <BackendReactor />}
          {activeTab === 'java-core' && <JavaExplorer />}
          {activeTab === 'spring-container' && <DependencyInjectionSimulator />}
          {activeTab === 'rest-gateway' && <ApiExplorer />}
          {activeTab === 'security-reactor' && <JwtSimulator />}
          {activeTab === 'persistence-engine' && <PersistenceExplorer />}
          {activeTab === 'microservice-network' && <MicroserviceExplorer />}

          {activeTab === 'verified-repos' && (
            <div className="h-full space-y-4 overflow-y-auto bg-[#101821] p-5 text-[#D9C9A9]">
              <div className="border-b border-[#273747] pb-3">
                <p className="font-mono text-[9px] font-bold text-[#5cd0c3] uppercase">
                  Honest Attribution: Inspected Repositories vs. Educational Simulators
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#D9C9A9]">
                  Verified Backend Project Connections
                </h3>
                <p className="mt-1 text-xs text-[#9aa8b8]">
                  Every project file reference below comes from actual repository inspection. Simulated APIs, demo tables, and example JWT traces in the previous tabs are educational models only.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {REPO_IDS.map((id) => {
                  const proj = HANGAR_PROJECTS_BY_ID[id];
                  return (
                    <div
                      key={proj.id}
                      className="flex flex-col justify-between border border-[#273747] bg-[#16212e] p-4 shadow-[4px_4px_0px_rgba(0,0,0,0.35)]"
                    >
                      <div>
                        <span className="bg-[#273747] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#D9C9A9]">
                          PROJECT {proj.number} · {proj.verificationStatus}
                        </span>
                        <h4 className="mt-2 font-display text-base font-bold text-[#D9C9A9]">
                          {proj.name}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#b4c0cc]">
                          {proj.overview.summary}
                        </p>

                        <div className="mt-3 space-y-1 border-t border-[#273747] pt-2 font-mono text-[9px] text-[#8d9baa]">
                          <p className="font-bold text-[#E88745] uppercase">Verified Modules:</p>
                          {proj.implementation.importantModules.slice(0, 3).map((m, i) => (
                            <p key={i} className="leading-snug">
                              • {m}
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#273747] pt-3">
                        <button
                          type="button"
                          onClick={() => jumpToHangarExhibit(proj.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1 bg-[#E88745] px-3 py-1.5 font-mono text-[10px] font-bold text-[#101821] uppercase hover:bg-[#f09a5e]"
                        >
                          Inspect Exhibit <ArrowUpRight className="h-3 w-3" />
                        </button>
                        <a
                          href={proj.repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 border border-[#273747] px-2.5 py-1.5 font-mono text-[10px] font-bold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
                        >
                          GitHub
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
