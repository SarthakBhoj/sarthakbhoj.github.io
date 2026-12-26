import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { APP_REGISTRY, useWindowStore } from '../../store/useWindowStore';
import type { WindowState } from '../../types/os';

interface WindowFrameProps {
  win: WindowState;
  children: ReactNode;
}

export function WindowFrame({ win, children }: WindowFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximizeWindow = useWindowStore((s) => s.toggleMaximizeWindow);
  const updateWindowPosition = useWindowStore((s) => s.updateWindowPosition);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const dragOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    winX: number;
    winY: number;
  } | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isActive = activeWindowId === win.id;
  const isDark = win.theme === 'graphite' || win.theme === 'arcade';
  const tag =
    win.kind === 'app' && win.appId
      ? APP_REGISTRY[win.appId].windowTag
      : 'LAB';

  const handleTitleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.isMaximized) return;
    if ((e.target as HTMLElement).closest('button')) return;

    focusWindow(win.id);
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      winX: win.position.x,
      winY: win.position.y,
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (!dragOrigin.current) return;
      const dx = moveEvent.clientX - dragOrigin.current.pointerX;
      const dy = moveEvent.clientY - dragOrigin.current.pointerY;
      updateWindowPosition(
        win.id,
        dragOrigin.current.winX + dx,
        dragOrigin.current.winY + dy
      );
    };

    const onPointerUp = () => {
      dragOrigin.current = null;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const geometryStyle =
    isMobile || win.isMaximized
      ? {
          left: isMobile ? 6 : 12,
          top: isMobile ? 42 : 44,
          width: isMobile ? 'calc(100vw - 12px)' : 'calc(100vw - 24px)',
          height: isMobile ? 'calc(100dvh - 118px)' : 'calc(100dvh - 124px)',
        }
      : {
          left: win.position.x,
          top: win.position.y,
          width: win.size.width,
          height: win.size.height,
        };

  return (
    <motion.section
      role="dialog"
      aria-label={win.title}
      aria-hidden={win.isMinimized}
      style={{
        ...geometryStyle,
        zIndex: win.zIndex,
        pointerEvents: win.isMinimized ? 'none' : 'auto',
      }}
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, scale: 0.98, y: 12 }
      }
      animate={
        win.isMinimized
          ? prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.92, y: 90 }
          : prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, y: 0 }
      }
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.98, y: 10 }
      }
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      onPointerDown={() => focusWindow(win.id)}
      className={`fixed flex flex-col overflow-hidden border ${
        isDark
          ? 'border-[#161719] bg-[#151618] text-[#f6f3ed]'
          : 'border-[#161719] bg-[#f6f3ed] text-[#161719]'
      } ${
        isActive
          ? win.theme === 'arcade'
            ? 'border-t-2 border-t-[#d95427] shadow-[0_26px_64px_rgba(0,0,0,0.42)]'
            : 'shadow-[0_24px_60px_rgba(21,22,24,0.28)]'
          : 'opacity-[0.97] shadow-[0_12px_30px_rgba(21,22,24,0.16)]'
      }`}
    >
      {/* Architectural Title Bar */}
      <div
        onPointerDown={handleTitleBarPointerDown}
        onDoubleClick={() => {
          if (!isMobile) toggleMaximizeWindow(win.id);
        }}
        className={`flex h-10 shrink-0 items-center justify-between border-b px-3 select-none ${
          isDark
            ? 'border-white/12 bg-[#1c1e21]'
            : 'border-[#161719]/16 bg-[#ece8e0]'
        } ${
          isMobile || win.isMaximized
            ? 'cursor-default'
            : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        {/* Left: Tag + Title + Subtitle */}
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`shrink-0 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${
              win.theme === 'arcade'
                ? 'bg-[#d95427] text-[#f6f3ed]'
                : isDark
                  ? 'bg-white/12 text-[#f6f3ed]'
                  : isActive
                    ? 'bg-[#161719] text-[#f6f3ed]'
                    : 'bg-[#161719]/15 text-[#161719]'
            }`}
          >
            {tag}
          </span>
          <h2 className="font-display truncate text-xs font-semibold tracking-tight sm:text-[13px]">
            {win.title}
          </h2>
          <span
            className={`hidden truncate font-mono text-[10px] uppercase tracking-wider sm:inline-block ${
              isDark ? 'text-[#f6f3ed]/45' : 'text-[#7f7a71]'
            }`}
          >
            / {win.subtitle}
          </span>
        </div>

        {/* Right: Minimal Geometric Window Controls */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={`Minimize ${win.title}`}
            onClick={(e) => {
              e.stopPropagation();
              minimizeWindow(win.id);
            }}
            className={`flex h-6 w-6 items-center justify-center transition-colors focus-visible:ring-1 focus-visible:ring-[#d95427] focus-visible:outline-none ${
              isDark
                ? 'text-[#f6f3ed]/70 hover:bg-white/12 hover:text-[#f6f3ed]'
                : 'text-[#161719]/70 hover:bg-[#161719]/12 hover:text-[#161719]'
            }`}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          {!isMobile && (
            <button
              type="button"
              aria-label={
                win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`
              }
              onClick={(e) => {
                e.stopPropagation();
                toggleMaximizeWindow(win.id);
              }}
              className={`flex h-6 w-6 items-center justify-center transition-colors focus-visible:ring-1 focus-visible:ring-[#d95427] focus-visible:outline-none ${
                isDark
                  ? 'text-[#f6f3ed]/70 hover:bg-white/12 hover:text-[#f6f3ed]'
                  : 'text-[#161719]/70 hover:bg-[#161719]/12 hover:text-[#161719]'
              }`}
            >
              {win.isMaximized ? (
                <Minimize2 className="h-3 w-3" />
              ) : (
                <Maximize2 className="h-3 w-3" />
              )}
            </button>
          )}
          <button
            type="button"
            aria-label={`Close ${win.title}`}
            onClick={(e) => {
              e.stopPropagation();
              closeWindow(win.id);
            }}
            className={`flex h-6 w-6 items-center justify-center transition-colors focus-visible:ring-1 focus-visible:ring-[#d95427] focus-visible:outline-none ${
              isDark
                ? 'text-[#f6f3ed]/70 hover:bg-[#d95427] hover:text-[#f6f3ed]'
                : 'text-[#161719]/70 hover:bg-[#d95427] hover:text-[#f6f3ed]'
            }`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Window Body */}
      <div
        className={`flex-1 overflow-x-hidden overflow-y-auto ${
          isDark ? 'os-scroll-dark' : 'os-scroll'
        }`}
      >
        {children}
      </div>
    </motion.section>
  );
}
