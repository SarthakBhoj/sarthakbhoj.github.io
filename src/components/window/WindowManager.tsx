import { AnimatePresence } from 'framer-motion';
import { AboutMeApp } from '../../apps/AboutMeApp';
import { ArcadeApp } from '../../apps/ArcadeApp';
import { ContactApp } from '../../apps/ContactApp';
import { DevJournalApp } from '../../apps/DevJournalApp';
import { GitHubApp } from '../../apps/GitHubApp';
import { JourneyApp } from '../../apps/JourneyApp';
import { LeetCodeApp } from '../../apps/LeetCodeApp';
import { LinkedInApp } from '../../apps/LinkedInApp';
import { ProjectsApp } from '../../apps/ProjectsApp';
import { ResumeApp } from '../../apps/ResumeApp';
import { StackApp } from '../../apps/StackApp';
import { TerminalApp } from '../../apps/TerminalApp';
import { WorkbenchApp } from '../../apps/WorkbenchApp';
import { PROJECTS } from '../../data/projects';
import { useGitHubData } from '../../hooks/useGitHubData';
import { useWindowStore } from '../../store/useWindowStore';
import type { WindowState } from '../../types/os';
import { ProjectDetailView } from '../projects/ProjectDetailView';
import { WindowFrame } from './WindowFrame';

function RepoDetailWindowBody({ repoId }: { repoId: string }) {
  const { reposByName } = useGitHubData();
  const project = PROJECTS.find((p) => p.id === repoId);

  if (!project) {
    return (
      <div className="p-6 font-mono text-xs text-[#5a5751]">
        Repository dossier not found.
      </div>
    );
  }

  return (
    <ProjectDetailView
      project={project}
      liveRepo={reposByName[project.repoName.toLowerCase()]}
    />
  );
}

function renderWindowContent(win: WindowState) {
  if (win.kind === 'repo-detail' && win.repoId) {
    return <RepoDetailWindowBody repoId={win.repoId} />;
  }

  switch (win.appId) {
    case 'about':
      return <AboutMeApp />;
    case 'projects':
      return <ProjectsApp />;
    case 'workbench':
      return <WorkbenchApp />;
    case 'journal':
      return <DevJournalApp />;
    case 'stack':
      return <StackApp />;
    case 'journey':
      return <JourneyApp />;
    case 'github':
      return <GitHubApp />;
    case 'leetcode':
      return <LeetCodeApp />;
    case 'arcade':
      return <ArcadeApp />;
    case 'terminal':
      return <TerminalApp />;
    case 'resume':
      return <ResumeApp />;
    case 'contact':
      return <ContactApp />;
    case 'linkedin':
      return <LinkedInApp />;
    default:
      return null;
  }
}

export function WindowManager() {
  const windows = useWindowStore((s) => s.windows);
  const openWindows = Object.values(windows).filter((w) => w.isOpen);

  return (
    <main aria-label="Open Application Windows" className="relative z-20">
      <AnimatePresence>
        {openWindows.map((win) => (
          <WindowFrame key={win.id} win={win}>
            {renderWindowContent(win)}
          </WindowFrame>
        ))}
      </AnimatePresence>
    </main>
  );
}
