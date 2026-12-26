import { create } from 'zustand';
import {
  loadArcadeProgress,
  resetArcadeProgress,
  saveArcadeProgress,
  type ArcadeProgress,
} from '../games/storage';

interface ArcadeStore {
  progress: ArcadeProgress;
  refresh: () => void;
  updateProgress: (updater: (prev: ArcadeProgress) => ArcadeProgress) => ArcadeProgress;
  toggleMuted: () => void;
  resetRecords: () => void;
}

export const useArcadeStore = create<ArcadeStore>((set, get) => ({
  progress: loadArcadeProgress(),

  refresh: () => set({ progress: loadArcadeProgress() }),

  updateProgress: (updater) => {
    const next = saveArcadeProgress(updater);
    set({ progress: next });
    return next;
  },

  toggleMuted: () => {
    const next = saveArcadeProgress((prev) => ({
      ...prev,
      soundMuted: !prev.soundMuted,
    }));
    set({ progress: next });
  },

  resetRecords: () => {
    const muted = get().progress.soundMuted;
    const cleared = resetArcadeProgress();
    const next = saveArcadeProgress(() => ({ ...cleared, soundMuted: muted }));
    set({ progress: next });
  },
}));
