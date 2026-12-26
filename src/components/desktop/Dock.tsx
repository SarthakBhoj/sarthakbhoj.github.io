import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Braces,
  FileText,
  FolderGit2,
  FolderKanban,
  Gamepad2,
  GitBranch,
  LayoutGrid,
  Layers,
  Mail,
  Milestone,
  TerminalSquare,
  User,
  Wrench,
} from 'lucide-react';
import {
  ALL_APP_ORDER,
  APP_REGISTRY,
  PRIMARY_DOCK_ORDER,
  useWindowStore,
} from '../../store/useWindowStore';
import type { AppId, WindowId, WindowState } from '../../types/os';

const ICONS: Record<AppId, typeof User> = {
  about: User,
  projects: FolderKanban,
  workbench: Wrench,
  arcade: Gamepad2,
  journal: BookOpen,
  stack: Layers,
  journey: Milestone,
  github: GitBranch,
  leetcode: Braces,
  terminal: TerminalSquare,
  resume: FileText,
  contact: Mail,
  linkedin: User,
};

export function Dock() {
  const prefersReducedMotion = useReducedMotion();
  const launcherRef = useRef<HTMLDivElement>(null);

  const windows = useWindowStore((s) => s.windows);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const launcherOpen = useWindowStore((s) => s.launcherOpen);
  const toggleLauncher = useWindowStore((s) => s.toggleLauncher);
  const setLauncherOpen = useWindowStore((s) => s.setLauncherOpen);
  const openApp = useWindowStore((s) => s.openApp);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

  useEffect(() => {
    if (!launcherOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (launcherRef.current && !launcherRef.current.contains(e.target as Node)) {
        setLauncherOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLauncherOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [launcherOpen, setLauncherOpen]);

  const handleDockClick = (id: WindowId) => {
    const win = windows[id];
    if (!win || !win.isOpen) {
      openApp(id as AppId);
      return;
    }
    if (win.isMinimized) {
      focusWindow(id);
      return;
    }
    if (activeWindowId === id) {
      minimizeWindow(id);
      return;
    }
    focusWindow(id);
  };

  const minimizedRepoWindows: WindowState[] = Object.values(windows).filter(
    (w) => w.kind === 'repo-detail' && w.isOpen && w.isMinimized
  );

  return (
    <div
      ref={launcherRef}
      className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex flex-col items-center px-3"
    >
      {/* Compact All Apps Architectural Directory Popover */}
      <AnimatePresence>
        {launcherOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Application Directory"
            className="pointer-events-auto mb-2.5 w-[min(420px,calc(100vw-24px))] border border-[#161719] bg-[#f6f3ed] p-3.5 shadow-[0_20px_50px_rgba(21,22,24,0.3)]"
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-[#161719]/20 pb-2">
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#161719] uppercase">
                Studio Directory
              </span>
              <span className="font-mono text-[9px] text-[#5a5751] uppercase">
                {ALL_APP_ORDER.length} Modules
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ALL_APP_ORDER.map((id) => {
                const def = APP_REGISTRY[id];
                const Icon = ICONS[id];
                const isOpen = windows[id]?.isOpen;
                const isArcade = id === 'arcade';

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openApp(id)}
                    className={`flex items-center gap-2 border px-2.5 py-2 text-left transition-colors ${
                      isArcade
                        ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed] hover:bg-[#be441c]'
                        : isOpen
                          ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                          : 'border-[#161719]/15 bg-[#ece8e0]/60 text-[#161719] hover:border-[#161719] hover:bg-[#f6f3ed]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-mono truncate text-[10px] font-medium uppercase">
                      {def.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {minimizedRepoWindows.length > 0 && (
              <div className="mt-3 border-t border-[#161719]/15 pt-2.5">
                <p className="mb-1.5 font-mono text-[9px] tracking-wider text-[#5a5751] uppercase">
                  Minimized Dossiers
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {minimizedRepoWindows.map((win) => (
                    <button
                      key={win.id}
                      type="button"
                      onClick={() => focusWindow(win.id)}
                      className="inline-flex items-center gap-1.5 border border-[#161719]/25 bg-[#ece8e0] px-2 py-1 font-mono text-[10px] text-[#161719] hover:border-[#d95427]"
                    >
                      <FolderGit2 className="h-3 w-3 text-[#d95427]" />
                      <span>{win.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slim Matte-Graphite Dock — ZERO Horizontal Scrollbar */}
      <nav
        aria-label="Application Dock"
        className="pointer-events-auto flex items-center gap-1 border border-[#161719] bg-[#151618]/96 px-2 py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.3)] sm:gap-1.5"
      >
        {PRIMARY_DOCK_ORDER.map((id) => {
          const def = APP_REGISTRY[id];
          const Icon = ICONS[id];
          const win = windows[id];
          const isOpen = Boolean(win?.isOpen);
          const isActive = isOpen && !win.isMinimized && activeWindowId === id;
          const isArcade = id === 'arcade';

          return (
            <motion.button
              key={id}
              type="button"
              aria-label={`${def.label}${
                win?.isMinimized ? ' (Minimized)' : isOpen ? ' (Open)' : ''
              }`}
              onClick={() => handleDockClick(id)}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ duration: 0.14 }}
              className={`group relative flex flex-col items-center outline-none focus-visible:ring-1 focus-visible:ring-[#d95427] ${
                id === 'github' ? 'hidden sm:flex' : 'flex'
              }`}
            >
              <span className="pointer-events-none absolute -top-9 hidden border border-[#161719] bg-[#f6f3ed] px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap text-[#161719] uppercase opacity-0 shadow-[2px_2px_0px_rgba(21,22,24,0.25)] transition-opacity group-hover:opacity-100 sm:block">
                {def.label}
              </span>

              <span
                className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                  isArcade
                    ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed] group-hover:bg-[#be441c]'
                    : isActive
                      ? 'border-[#f6f3ed]/90 bg-[#f6f3ed] text-[#161719]'
                      : 'border-white/12 bg-white/[0.04] text-[#f6f3ed]/82 group-hover:border-white/35 group-hover:bg-white/12 group-hover:text-[#f6f3ed]'
                }`}
              >
                <Icon className="h-[16px] w-[16px] stroke-[1.75]" />
              </span>

              <span
                className={`mt-1 h-[2px] w-4 transition-colors ${
                  isOpen
                    ? win.isMinimized
                      ? 'bg-[#8a867d]'
                      : isActive
                        ? 'bg-[#d95427]'
                        : 'bg-[#f6f3ed]/65'
                    : 'bg-transparent'
                }`}
              />
            </motion.button>
          );
        })}

        <span className="mx-0.5 h-6 w-px bg-white/15" />

        <motion.button
          type="button"
          aria-expanded={launcherOpen}
          aria-label="Toggle All Applications Directory"
          onClick={toggleLauncher}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          transition={{ duration: 0.14 }}
          className="group relative flex flex-col items-center outline-none focus-visible:ring-1 focus-visible:ring-[#d95427]"
        >
          <span className="pointer-events-none absolute -top-9 hidden border border-[#161719] bg-[#f6f3ed] px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap text-[#161719] uppercase opacity-0 shadow-[2px_2px_0px_rgba(21,22,24,0.25)] transition-opacity group-hover:opacity-100 sm:block">
            All Apps
          </span>
          <span
            className={`flex h-9 w-9 items-center justify-center border transition-colors ${
              launcherOpen
                ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                : 'border-white/14 bg-white/[0.04] text-[#f6f3ed]/85 group-hover:border-white/40 group-hover:text-[#f6f3ed]'
            }`}
          >
            <LayoutGrid className="h-[16px] w-[16px] stroke-[1.75]" />
          </span>
          <span
            className={`mt-1 h-[2px] w-4 ${
              launcherOpen || minimizedRepoWindows.length > 0
                ? 'bg-[#d95427]'
                : 'bg-transparent'
            }`}
          />
        </motion.button>
      </nav>
    </div>
  );
}
