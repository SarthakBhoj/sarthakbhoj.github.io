import { Layers } from 'lucide-react';
import { useWorldStore } from '../systems/useWorldStore';

export function WebGLFallback() {
  const setViewMode = useWorldStore((s) => s.setViewMode);

  return (
    <div className="flex h-dvh w-screen flex-col items-center justify-center bg-[#101821] p-6 text-center text-[#D9C9A9]">
      <p className="font-mono text-[10px] tracking-[0.22em] text-[#E88745] uppercase">
        WebGL Unavailable
      </p>
      <h1 className="font-display mt-2 text-3xl font-bold text-[#f3ebdb]">
        SARTHAK.OS — 2D Fallback
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#9fb2c7]">
        This device or browser session does not support WebGL 3D rendering. You
        can explore the full portfolio, project dossiers, workbench, and arcade
        inside the 2D Engineering Atelier.
      </p>
      <button
        type="button"
        onClick={() => setViewMode('atelier')}
        className="mt-6 inline-flex items-center gap-2 border border-[#E88745] bg-[#E88745] px-5 py-2.5 font-mono text-xs font-bold text-[#101821] uppercase hover:bg-[#f2985c]"
      >
        <Layers className="h-4 w-4" />
        Launch 2D Atelier
      </button>
    </div>
  );
}
