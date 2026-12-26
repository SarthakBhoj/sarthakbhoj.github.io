import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Compass,
  Gamepad2,
  TerminalSquare,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { PROFILE } from '../../data/profile';
import {
  ALL_APP_ORDER,
  APP_REGISTRY,
  useWindowStore,
} from '../../store/useWindowStore';
import { useWorldStore } from '../../world/systems/useWorldStore';

type OpenMenuKey = 'file' | 'edit' | 'view' | 'apps' | null;

function formatClock(date: Date) {
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `PUNE — ${time}`;
}

export function MenuBar() {
  const [now, setNow] = useState(() => new Date());
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [openMenu, setOpenMenu] = useState<OpenMenuKey>(null);
  const barRef = useRef<HTMLElement>(null);

  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const windows = useWindowStore((s) => s.windows);
  const showDesktopIntro = useWindowStore((s) => s.showDesktopIntro);
  const openApp = useWindowStore((s) => s.openApp);
  const resetWindows = useWindowStore((s) => s.resetWindows);
  const minimizeAll = useWindowStore((s) => s.minimizeAll);
  const restoreAll = useWindowStore((s) => s.restoreAll);
  const toggleDesktopIntro = useWindowStore((s) => s.toggleDesktopIntro);
  const pushToast = useWindowStore((s) => s.pushToast);
  const setViewMode = useWorldStore((s) => s.setViewMode);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [openMenu]);

  const copyLink = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      pushToast(`Copied ${label}`, value);
    } catch {
      pushToast(label, value);
    }
    setOpenMenu(null);
  };

  const activeTitle =
    (activeWindowId && windows[activeWindowId]?.title) || null;

  const menuBtn = (key: OpenMenuKey) =>
    `px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
      openMenu === key
        ? 'bg-[#161719] text-[#f6f3ed]'
        : 'text-[#161719]/80 hover:bg-[#161719]/10 hover:text-[#161719]'
    }`;

  const itemCls =
    'flex w-full items-center justify-between px-3 py-1.5 text-left font-mono text-[11px] text-[#161719] transition-colors hover:bg-[#161719] hover:text-[#f6f3ed]';

  return (
    <header
      ref={barRef}
      className="fixed inset-x-0 top-0 z-50 flex h-[34px] items-center justify-between border-b border-[#161719]/20 bg-[#f6f3ed]/96 px-3 select-none"
    >
      <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={() => {
            setOpenMenu(null);
            openApp('about');
          }}
          className="mr-1 flex shrink-0 items-center gap-2 pr-2 font-display text-xs font-bold tracking-tight text-[#161719]"
        >
          <span className="flex h-5 w-5 items-center justify-center bg-[#161719] font-mono text-[10px] font-semibold text-[#f6f3ed]">
            S/
          </span>
          <span className="hidden tracking-wider uppercase sm:inline">
            {PROFILE.osName}
          </span>
        </button>

        {/* File */}
        <div className="relative">
          <button
            type="button"
            className={menuBtn('file')}
            onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
          >
            File
          </button>
          {openMenu === 'file' && (
            <div className="absolute top-full left-0 mt-px w-52 border border-[#161719] bg-[#f6f3ed] py-1 shadow-[4px_4px_0px_rgba(21,22,24,0.16)]">
              <button type="button" className={itemCls} onClick={() => { openApp('projects'); setOpenMenu(null); }}>
                <span>01 Workshop</span><span className="opacity-45">LAB</span>
              </button>
              <button type="button" className={itemCls} onClick={() => { openApp('workbench'); setOpenMenu(null); }}>
                <span>02 Workbench</span><span className="opacity-45">SYS</span>
              </button>
              <button type="button" className={itemCls} onClick={() => { openApp('resume'); setOpenMenu(null); }}>
                <span>Resume</span><span className="opacity-45">CV</span>
              </button>
              <button type="button" className={itemCls} onClick={() => { openApp('contact'); setOpenMenu(null); }}>
                <span>Contact Desk</span><span className="opacity-45">MSG</span>
              </button>
              <div className="my-1 h-px bg-[#161719]/12" />
              <button
                type="button"
                className={itemCls}
                onClick={() => {
                  resetWindows();
                  pushToast('Studio Reset', 'All windows cleared.');
                  setOpenMenu(null);
                }}
              >
                <span>Reset Studio</span>
              </button>
            </div>
          )}
        </div>

        {/* Edit */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            className={menuBtn('edit')}
            onClick={() => setOpenMenu(openMenu === 'edit' ? null : 'edit')}
          >
            Edit
          </button>
          {openMenu === 'edit' && (
            <div className="absolute top-full left-0 mt-px w-52 border border-[#161719] bg-[#f6f3ed] py-1 shadow-[4px_4px_0px_rgba(21,22,24,0.16)]">
              <button type="button" className={itemCls} onClick={() => void copyLink('GitHub URL', PROFILE.github)}>
                <span>Copy GitHub URL</span>
              </button>
              <button type="button" className={itemCls} onClick={() => void copyLink('LinkedIn URL', PROFILE.linkedin)}>
                <span>Copy LinkedIn URL</span>
              </button>
              <button type="button" className={itemCls} onClick={() => void copyLink('Studio URL', window.location.origin)}>
                <span>Copy Studio URL</span>
              </button>
            </div>
          )}
        </div>

        {/* View */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            className={menuBtn('view')}
            onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
          >
            View
          </button>
          {openMenu === 'view' && (
            <div className="absolute top-full left-0 mt-px w-52 border border-[#161719] bg-[#f6f3ed] py-1 shadow-[4px_4px_0px_rgba(21,22,24,0.16)]">
              <button type="button" className={itemCls} onClick={() => { toggleDesktopIntro(); setOpenMenu(null); }}>
                <span>{showDesktopIntro ? 'Hide Wall Title' : 'Show Wall Title'}</span>
              </button>
              <button type="button" className={itemCls} onClick={() => { minimizeAll(); setOpenMenu(null); }}>
                <span>Minimize All</span>
              </button>
              <button type="button" className={itemCls} onClick={() => { restoreAll(); setOpenMenu(null); }}>
                <span>Restore Minimized</span>
              </button>
            </div>
          )}
        </div>

        {/* Applications */}
        <div className="relative">
          <button
            type="button"
            className={menuBtn('apps')}
            onClick={() => setOpenMenu(openMenu === 'apps' ? null : 'apps')}
          >
            Apps
          </button>
          {openMenu === 'apps' && (
            <div className="absolute top-full left-0 mt-px w-56 border border-[#161719] bg-[#f6f3ed] py-1 shadow-[4px_4px_0px_rgba(21,22,24,0.16)]">
              {ALL_APP_ORDER.map((id) => {
                const def = APP_REGISTRY[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className={`${itemCls} ${id === 'arcade' ? 'text-[#d95427] font-medium' : ''}`}
                    onClick={() => {
                      openApp(id);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{def.label}</span>
                    <span className="opacity-50">{def.windowTag}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {activeTitle && (
          <>
            <span className="hidden h-3 w-px bg-[#161719]/20 md:inline-block" />
            <span className="hidden truncate font-mono text-[10px] tracking-[0.14em] text-[#5a5751] uppercase md:inline-block">
              {activeTitle}
            </span>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setViewMode('world')}
          className="inline-flex items-center gap-1.5 border border-[#161719] bg-[#161719] px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:border-[#d95427] hover:bg-[#d95427]"
        >
          <Compass className="h-3 w-3" />
          <span className="hidden sm:inline">3D World</span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          <button
            type="button"
            title="Engineering Workbench"
            aria-label="Open Engineering Workbench"
            onClick={() => openApp('workbench')}
            className="flex h-6 w-6 items-center justify-center text-[#161719]/75 transition-colors hover:bg-[#161719] hover:text-[#f6f3ed]"
          >
            <Wrench className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Sarthak Arcade"
            aria-label="Open Sarthak Arcade"
            onClick={() => openApp('arcade')}
            className="flex h-6 w-6 items-center justify-center text-[#d95427] transition-colors hover:bg-[#d95427] hover:text-[#f6f3ed]"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Terminal"
            aria-label="Open Terminal"
            onClick={() => openApp('terminal')}
            className="flex h-6 w-6 items-center justify-center text-[#161719]/75 transition-colors hover:bg-[#161719] hover:text-[#f6f3ed]"
          >
            <TerminalSquare className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Studio status"
            aria-label="Studio status"
            onClick={() =>
              pushToast('Sarthak.OS Online', PROFILE.statusLabel, 'accent')
            }
            className="flex h-6 w-6 items-center justify-center text-[#161719]/75 transition-colors hover:bg-[#161719] hover:text-[#f6f3ed]"
          >
            <Bell className="h-3.5 w-3.5" />
          </button>
        </div>

        <span
          className={`hidden items-center gap-1 font-mono text-[10px] tracking-wider sm:inline-flex ${
            online ? 'text-[#45423d]' : 'text-[#d95427]'
          }`}
        >
          {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
        </span>

        <time
          dateTime={now.toISOString()}
          className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#161719] sm:text-[11px]"
        >
          {formatClock(now)}
        </time>
      </div>
    </header>
  );
}
