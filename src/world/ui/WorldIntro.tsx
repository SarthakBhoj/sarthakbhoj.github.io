import { ArrowUpRight, Compass, FileText, GitBranch, Layers, Linkedin, Mail, RotateCcw, Sliders } from 'lucide-react';
import { WELCOME_UI_COPY } from '../../intro/welcomeContent';
import { professionalLinks } from '../../data/profile';
import { useQualityStore } from '../systems/useQualityStore';
import { useWorldStore } from '../systems/useWorldStore';

export function WorldIntro() {
  const phase = useWorldStore((s) => s.phase);
  const enterWorld = useWorldStore((s) => s.enterWorld);
  const replayWelcome = useWorldStore((s) => s.replayWelcome);
  const setViewMode = useWorldStore((s) => s.setViewMode);
  const openQuickAccessStation = useWorldStore((s) => s.openQuickAccessStation);
  const setSettingsOpen = useQualityStore((s) => s.setSettingsOpen);

  if (phase !== 'intro') return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#101821]/92 p-6 text-[#D9C9A9] backdrop-blur-[4px] sm:p-12">
      {/* Top Bar */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#8ba1b8] uppercase">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center bg-[#E88745] font-bold text-[#101821]">
            S/
          </span>
          <span>Sarthak.OS // Dark Voxel World</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 border border-[#273747] bg-[#141f2b] px-2.5 py-1 text-[#D9C9A9] transition-colors hover:border-[#E88745] hover:text-[#E88745]"
          >
            <Sliders className="h-3 w-3 text-[#E88745]" />
            <span>Graphics / Lighting</span>
          </button>
          <button
            type="button"
            onClick={() => enterWorld(true)}
            className="border border-[#3a4f66] px-2.5 py-1 text-[#D9C9A9] transition-colors hover:border-[#E88745] hover:bg-[#E88745] hover:text-[#101821]"
          >
            Skip Intro
          </button>
        </div>
      </div>

      {/* Center Editorial Title */}
      <div className="max-w-2xl">
        <div className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.24em] text-[#E88745] uppercase">
          <span className="inline-block h-1.5 w-1.5 bg-[#E88745]" />
          <span>Midnight Archipelago · 8 Connected Districts</span>
        </div>

        <h1 className="font-display mt-3 text-4xl leading-[0.9] font-bold tracking-[-0.045em] text-[#f3ebdb] sm:text-6xl lg:text-[74px]">
          SARTHAK.OS
          <span className="mt-1.5 block text-2xl font-medium tracking-[-0.02em] text-[#D9C9A9] sm:text-4xl">
            THE ENGINEERING WORLD
          </span>
        </h1>

        <p className="mt-5 max-w-lg border-l-2 border-[#E88745] pl-4 text-sm leading-relaxed text-[#b8c7d9] sm:text-base">
          &ldquo;An engineer&apos;s mind, visualized as an explorable nocturnal voxel landscape.&rdquo;
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => enterWorld(true)}
            className="inline-flex items-center gap-2.5 border border-[#E88745] bg-[#E88745] px-6 py-3 font-mono text-xs font-bold tracking-[0.16em] text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
          >
            <Compass className="h-4 w-4" />
            <span>Enter World</span>
          </button>

          <button
            type="button"
            onClick={replayWelcome}
            className="inline-flex items-center gap-2 border border-[#E88745]/75 bg-[#141f2b] px-5 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{WELCOME_UI_COPY.replayCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('atelier')}
            className="inline-flex items-center gap-2 border border-[#3a4f66] bg-[#1a2634] px-5 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#D9C9A9] uppercase transition-colors hover:border-[#E88745] hover:text-[#f3ebdb]"
          >
            <Layers className="h-3.5 w-3.5 text-[#E88745]" />
            <span>Open 2D Atelier</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Recruiter Quick Access: Direct links without needing to walk the 3D world */}
        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
          <span className="mr-1 text-[#8ba1b8]">Recruiter Quick Access:</span>
          <button
            type="button"
            onClick={() => openQuickAccessStation('resume')}
            className="inline-flex items-center gap-1 border border-[#273747] bg-[#141f2b] px-2.5 py-1.5 text-[#D9C9A9] hover:border-[#E88745] hover:text-[#E88745]"
          >
            <FileText className="h-3 w-3 text-[#E88745]" /> Resume
          </button>
          <a
            href={professionalLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-[#273747] bg-[#141f2b] px-2.5 py-1.5 text-[#D9C9A9] hover:border-[#E88745] hover:text-[#E88745]"
          >
            <Linkedin className="h-3 w-3 text-[#E88745]" /> LinkedIn
          </a>
          <a
            href={professionalLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-[#273747] bg-[#141f2b] px-2.5 py-1.5 text-[#D9C9A9] hover:border-[#E88745] hover:text-[#E88745]"
          >
            <GitBranch className="h-3 w-3 text-[#E88745]" /> GitHub
          </a>
          <button
            type="button"
            onClick={() => openQuickAccessStation('contact')}
            className="inline-flex items-center gap-1 border border-[#E88745]/75 bg-[#E88745]/12 px-2.5 py-1.5 font-semibold text-[#E88745] hover:bg-[#E88745] hover:text-[#101821]"
          >
            <Mail className="h-3 w-3" /> Contact
          </button>
        </div>
      </div>

      {/* Controls Preview Footer */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#273747] pt-4 font-mono text-[10px] tracking-[0.14em] text-[#8ba1b8] uppercase">
        <span><strong className="text-[#f3ebdb]">WASD</strong> Move</span>
        <span><strong className="text-[#f3ebdb]">Mouse</strong> Look (Click canvas)</span>
        <span><strong className="text-[#f3ebdb]">Shift</strong> Sprint</span>
        <span><strong className="text-[#f3ebdb]">E</strong> Interact</span>
        <span><strong className="text-[#f3ebdb]">M</strong> World Atlas</span>
        <span><strong className="text-[#f3ebdb]">ESC</strong> Release Mouse</span>
      </div>
    </div>
  );
}
