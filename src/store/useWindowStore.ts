import { create } from 'zustand';
import { PROJECTS } from '../data/projects';
import type {
  AppDefinition,
  AppId,
  ToastMessage,
  WindowId,
  WindowState,
} from '../types/os';

export const APP_REGISTRY: Record<AppId, AppDefinition> = {
  about: {
    id: 'about',
    index: '04',
    title: 'About Me',
    label: 'About Me',
    subtitle: 'Monograph / Profile',
    windowTag: 'BIO',
    theme: 'paper',
    defaultSize: { width: 820, height: 590 },
    minSize: { width: 340, height: 380 },
  },
  projects: {
    id: 'projects',
    index: '01',
    title: 'The Workshop',
    label: 'Workshop',
    subtitle: 'Project Laboratory',
    windowTag: '01',
    theme: 'paper',
    defaultSize: { width: 1020, height: 640 },
    minSize: { width: 340, height: 420 },
  },
  workbench: {
    id: 'workbench',
    index: '02',
    title: 'Engineering Workbench',
    label: 'Workbench',
    subtitle: 'Spring · DSA · Design',
    windowTag: '02',
    theme: 'paper',
    defaultSize: { width: 980, height: 630 },
    minSize: { width: 340, height: 420 },
  },
  arcade: {
    id: 'arcade',
    index: '03',
    title: 'Sarthak Arcade',
    label: 'Arcade',
    subtitle: 'Cartridge Bay / 2 Games',
    windowTag: '03',
    theme: 'arcade',
    defaultSize: { width: 960, height: 660 },
    minSize: { width: 340, height: 440 },
  },
  journal: {
    id: 'journal',
    index: '05',
    title: 'Dev Journal',
    label: 'Dev Journal',
    subtitle: 'Field Notes & Audits',
    windowTag: 'LOG',
    theme: 'paper',
    defaultSize: { width: 780, height: 560 },
    minSize: { width: 340, height: 380 },
  },
  stack: {
    id: 'stack',
    index: '06',
    title: 'Developer Stack',
    label: 'Stack',
    subtitle: 'System Specification',
    windowTag: 'STK',
    theme: 'paper',
    defaultSize: { width: 860, height: 580 },
    minSize: { width: 340, height: 400 },
  },
  journey: {
    id: 'journey',
    index: '07',
    title: 'My Journey',
    label: 'Journey',
    subtitle: 'Chronology & Milestones',
    windowTag: 'TRK',
    theme: 'paper',
    defaultSize: { width: 920, height: 560 },
    minSize: { width: 340, height: 400 },
  },
  github: {
    id: 'github',
    index: '08',
    title: 'GitHub',
    label: 'GitHub',
    subtitle: 'Repository Telemetry',
    windowTag: 'GIT',
    theme: 'graphite',
    defaultSize: { width: 940, height: 610 },
    minSize: { width: 340, height: 400 },
  },
  leetcode: {
    id: 'leetcode',
    index: '09',
    title: 'LeetCode',
    label: 'LeetCode',
    subtitle: 'Independent Accounts',
    windowTag: 'DSA',
    theme: 'paper',
    defaultSize: { width: 900, height: 590 },
    minSize: { width: 340, height: 400 },
  },
  terminal: {
    id: 'terminal',
    index: '10',
    title: 'Terminal',
    label: 'Terminal',
    subtitle: 'sarthak@atelier ~ %',
    windowTag: 'SH',
    theme: 'graphite',
    defaultSize: { width: 700, height: 460 },
    minSize: { width: 340, height: 320 },
  },
  resume: {
    id: 'resume',
    index: '11',
    title: 'Resume',
    label: 'Resume',
    subtitle: 'Curriculum Vitae',
    windowTag: 'CV',
    theme: 'paper',
    defaultSize: { width: 680, height: 510 },
    minSize: { width: 340, height: 360 },
  },
  contact: {
    id: 'contact',
    index: '12',
    title: 'Contact',
    label: 'Contact',
    subtitle: 'Direct Channels',
    windowTag: 'MSG',
    theme: 'paper',
    defaultSize: { width: 720, height: 520 },
    minSize: { width: 340, height: 380 },
  },
  linkedin: {
    id: 'linkedin',
    title: 'LinkedIn',
    label: 'LinkedIn',
    subtitle: 'External Profile Overview',
    windowTag: 'IN',
    theme: 'paper',
    defaultSize: { width: 760, height: 560 },
    minSize: { width: 340, height: 380 },
  },
};

export const PRIMARY_DOCK_ORDER: AppId[] = [
  'about',
  'projects',
  'workbench',
  'arcade',
  'terminal',
  'github',
];

export const ALL_APP_ORDER: AppId[] = [
  'projects',
  'workbench',
  'arcade',
  'about',
  'journal',
  'stack',
  'journey',
  'github',
  'leetcode',
  'terminal',
  'resume',
  'contact',
  'linkedin',
];

const MENU_BAR_HEIGHT = 34;
const DOCK_RESERVE = 78;

function getClampedGeometry(
  desiredX: number,
  desiredY: number,
  desiredW: number,
  desiredH: number
) {
  if (typeof window === 'undefined') {
    return { x: desiredX, y: desiredY, width: desiredW, height: desiredH };
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const maxW = Math.max(300, vw - 24);
  const maxH = Math.max(260, vh - MENU_BAR_HEIGHT - DOCK_RESERVE);

  const width = Math.min(desiredW, maxW);
  const height = Math.min(desiredH, maxH);

  const maxX = Math.max(10, vw - width - 10);
  const maxY = Math.max(MENU_BAR_HEIGHT + 8, vh - height - DOCK_RESERVE);

  return {
    x: Math.min(Math.max(10, desiredX), maxX),
    y: Math.min(Math.max(MENU_BAR_HEIGHT + 8, desiredY), maxY),
    width,
    height,
  };
}

function getIntentionalPosition(
  id: AppId | string,
  index: number,
  width: number,
  height: number
) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  if (id === 'terminal') {
    return getClampedGeometry(
      vw - width - 48,
      vh - height - DOCK_RESERVE - 14,
      width,
      height
    );
  }
  if (id === 'arcade') {
    return getClampedGeometry(
      Math.round((vw - width) / 2),
      MENU_BAR_HEIGHT + 22,
      width,
      height
    );
  }
  const offset = (index % 5) * 22 - 26;
  return getClampedGeometry(
    Math.round((vw - width) / 2) + offset,
    Math.round((vh - height - DOCK_RESERVE + MENU_BAR_HEIGHT) / 2) +
      Math.round(offset * 0.45),
    width,
    height
  );
}

function createInitialWindows(): Record<WindowId, WindowState> {
  const entries = {} as Record<WindowId, WindowState>;

  ALL_APP_ORDER.forEach((id, idx) => {
    const def = APP_REGISTRY[id];
    const geom = getIntentionalPosition(
      id,
      idx,
      def.defaultSize.width,
      def.defaultSize.height
    );
    entries[id] = {
      id,
      kind: 'app',
      appId: id,
      title: def.title,
      subtitle: def.subtitle,
      theme: def.theme,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 10 + idx,
      position: { x: geom.x, y: geom.y },
      size: { width: geom.width, height: geom.height },
    };
  });

  return entries;
}

interface WindowStore {
  windows: Record<WindowId, WindowState>;
  activeWindowId: WindowId | null;
  topZIndex: number;
  selectedDesktopIcon: AppId | null;
  showDesktopIntro: boolean;
  launcherOpen: boolean;
  toasts: ToastMessage[];
  setSelectedDesktopIcon: (id: AppId | null) => void;
  setLauncherOpen: (open: boolean) => void;
  toggleLauncher: () => void;
  toggleDesktopIntro: () => void;
  pushToast: (title: string, detail?: string, tone?: 'neutral' | 'accent') => void;
  dismissToast: (id: string) => void;
  openApp: (id: AppId) => void;
  openRepoDetail: (repoId: string) => void;
  closeWindow: (id: WindowId) => void;
  minimizeWindow: (id: WindowId) => void;
  minimizeAll: () => void;
  restoreAll: () => void;
  toggleMaximizeWindow: (id: WindowId) => void;
  focusWindow: (id: WindowId) => void;
  updateWindowPosition: (id: WindowId, x: number, y: number) => void;
  resetWindows: () => void;
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: createInitialWindows(),
  activeWindowId: null,
  topZIndex: 25,
  selectedDesktopIcon: null,
  showDesktopIntro: true,
  launcherOpen: false,
  toasts: [],

  setSelectedDesktopIcon: (id) => set({ selectedDesktopIcon: id }),

  setLauncherOpen: (open) => set({ launcherOpen: open }),

  toggleLauncher: () => set((state) => ({ launcherOpen: !state.launcherOpen })),

  toggleDesktopIntro: () =>
    set((state) => ({ showDesktopIntro: !state.showDesktopIntro })),

  pushToast: (title, detail, tone = 'neutral') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, title, detail, tone }],
    }));
    window.setTimeout(() => {
      get().dismissToast(id);
    }, 3400);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  openApp: (id) =>
    set((state) => {
      const nextZ = state.topZIndex + 1;
      const win = state.windows[id];
      const def = APP_REGISTRY[id];

      const geom = win.isOpen
        ? getClampedGeometry(
            win.position.x,
            win.position.y,
            win.size.width,
            win.size.height
          )
        : getClampedGeometry(
            win.position.x,
            win.position.y,
            def.defaultSize.width,
            def.defaultSize.height
          );

      return {
        topZIndex: nextZ,
        activeWindowId: id,
        selectedDesktopIcon: null,
        launcherOpen: false,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
            position: { x: geom.x, y: geom.y },
            size: { width: geom.width, height: geom.height },
          },
        },
      };
    }),

  openRepoDetail: (repoId) =>
    set((state) => {
      const repo = PROJECTS.find((p) => p.id === repoId);
      if (!repo) return state;

      const winId: WindowId = `repo:${repoId}`;
      const existing = state.windows[winId];
      const nextZ = state.topZIndex + 1;

      if (existing) {
        const geom = getClampedGeometry(
          existing.position.x,
          existing.position.y,
          existing.size.width,
          existing.size.height
        );
        return {
          topZIndex: nextZ,
          activeWindowId: winId,
          launcherOpen: false,
          windows: {
            ...state.windows,
            [winId]: {
              ...existing,
              isOpen: true,
              isMinimized: false,
              zIndex: nextZ,
              position: { x: geom.x, y: geom.y },
              size: { width: geom.width, height: geom.height },
            },
          },
        };
      }

      const openCount = Object.values(state.windows).filter(
        (w) => w.isOpen && w.kind === 'repo-detail'
      ).length;
      const geom = getIntentionalPosition(winId, openCount + 1, 860, 620);

      return {
        topZIndex: nextZ,
        activeWindowId: winId,
        launcherOpen: false,
        windows: {
          ...state.windows,
          [winId]: {
            id: winId,
            kind: 'repo-detail',
            repoId,
            title: `${repo.number} / ${repo.name}`,
            subtitle: 'Repository Dossier',
            theme: 'paper',
            isOpen: true,
            isMinimized: false,
            isMaximized: false,
            zIndex: nextZ,
            position: { x: geom.x, y: geom.y },
            size: { width: geom.width, height: geom.height },
          },
        },
      };
    }),

  closeWindow: (id) =>
    set((state) => {
      const target = state.windows[id];
      if (!target) return state;

      const updated: Record<WindowId, WindowState> = { ...state.windows };
      if (target.kind === 'repo-detail') {
        delete updated[id];
      } else {
        updated[id] = {
          ...target,
          isOpen: false,
          isMinimized: false,
          isMaximized: false,
        };
      }

      const remaining = Object.values(updated)
        .filter((w) => w.isOpen && !w.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex);

      return {
        windows: updated,
        activeWindowId: remaining[0]?.id ?? null,
      };
    }),

  minimizeWindow: (id) =>
    set((state) => {
      const target = state.windows[id];
      if (!target) return state;

      const updated = {
        ...state.windows,
        [id]: {
          ...target,
          isMinimized: true,
        },
      };

      const remaining = Object.values(updated)
        .filter((w) => w.isOpen && !w.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex);

      return {
        windows: updated,
        activeWindowId: remaining[0]?.id ?? null,
      };
    }),

  minimizeAll: () =>
    set((state) => {
      const updated: Record<WindowId, WindowState> = { ...state.windows };
      for (const [key, win] of Object.entries(state.windows)) {
        updated[key as WindowId] = win.isOpen ? { ...win, isMinimized: true } : win;
      }
      return { windows: updated, activeWindowId: null, launcherOpen: false };
    }),

  restoreAll: () =>
    set((state) => {
      let z = state.topZIndex;
      const updated: Record<WindowId, WindowState> = { ...state.windows };
      let lastId: WindowId | null = null;
      for (const [key, win] of Object.entries(state.windows)) {
        if (win.isOpen && win.isMinimized) {
          z += 1;
          updated[key as WindowId] = { ...win, isMinimized: false, zIndex: z };
          lastId = key as WindowId;
        }
      }
      return {
        windows: updated,
        topZIndex: z,
        activeWindowId: lastId ?? state.activeWindowId,
        launcherOpen: false,
      };
    }),

  toggleMaximizeWindow: (id) =>
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      const nextZ = state.topZIndex + 1;
      return {
        topZIndex: nextZ,
        activeWindowId: id,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            isMaximized: !win.isMaximized,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
      };
    }),

  focusWindow: (id) =>
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      if (state.activeWindowId === id && !win.isMinimized) {
        return state;
      }
      const nextZ = state.topZIndex + 1;
      return {
        topZIndex: nextZ,
        activeWindowId: id,
        launcherOpen: false,
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
      };
    }),

  updateWindowPosition: (id, x, y) =>
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      const clamped = getClampedGeometry(x, y, win.size.width, win.size.height);
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            position: { x: clamped.x, y: clamped.y },
          },
        },
      };
    }),

  resetWindows: () =>
    set({
      windows: createInitialWindows(),
      activeWindowId: null,
      topZIndex: 25,
      selectedDesktopIcon: null,
      showDesktopIntro: true,
      launcherOpen: false,
    }),
}));
