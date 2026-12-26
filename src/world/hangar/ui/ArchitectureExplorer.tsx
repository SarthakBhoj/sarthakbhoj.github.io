import { useState } from 'react';
import {
  AlertCircle,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ArchNode, HangarProject } from '../../data/hangarProjects';

interface ArchitectureExplorerProps {
  project: HangarProject;
}

const LAYER_STYLES: Record<ArchNode['layer'], string> = {
  Client: 'border-[#f6f3ed]/45 bg-[#22252a] text-[#f6f3ed]',
  Gateway: 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]',
  Backend: 'border-[#d95427]/80 bg-[#1a1c20] text-[#f6f3ed]',
  'ML / AI': 'border-[#e5be6a]/70 bg-[#1f1c17] text-[#f6f3ed]',
  Service: 'border-[#f6f3ed]/35 bg-[#1c1f24] text-[#f6f3ed]',
  Database: 'border-[#78c091]/70 bg-[#15201a] text-[#f6f3ed]',
};

export function ArchitectureExplorer({ project }: ArchitectureExplorerProps) {
  const { nodes, edges } = project.architecture;
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const isEdgeHighlighted = (from: string, to: string) => {
    const focus = hoveredId ?? selectedId;
    return from === focus || to === focus;
  };

  return (
    <div className="space-y-4">
      {/* Partial Architecture Disclosure */}
      {project.isPartialArchitecture && (
        <div className="flex items-start gap-2.5 border border-[#e5be6a]/45 bg-[#e5be6a]/10 px-3.5 py-2.5 font-mono text-[11px] text-[#f6f3ed]/90">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e5be6a]" />
          <div>
            <span className="font-semibold text-[#e5be6a] uppercase">
              Partial Architectural Overview — Verified Components Only
            </span>
            <p className="mt-0.5 text-[10px] text-[#f6f3ed]/70">
              {project.evidenceNote}
            </p>
          </div>
        </div>
      )}

      {/* Diagram + Inspector Grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Interactive SVG + Node Canvas */}
        <div className="flex flex-col border border-white/16 bg-[#111316] lg:col-span-7">
          {/* Toolbar */}
          <div className="flex items-center justify-between border-b border-white/12 bg-[#181a1e] px-3 py-2 font-mono text-[10px] text-[#f6f3ed]/70 uppercase">
            <span>Click any node to inspect · {nodes.length} components</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Zoom out diagram"
                onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                className="border border-white/18 p-1 hover:border-[#d95427] hover:text-[#f6f3ed]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 text-[10px]">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                aria-label="Zoom in diagram"
                onClick={() => setZoom((z) => Math.min(1.35, +(z + 0.15).toFixed(2)))}
                className="border border-white/18 p-1 hover:border-[#d95427] hover:text-[#f6f3ed]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Fit diagram to view"
                onClick={() => setZoom(1)}
                className="inline-flex items-center gap-1 border border-white/18 px-2 py-1 text-[9px] hover:border-[#d95427]"
              >
                <Maximize2 className="h-3 w-3" />
                Fit
              </button>
            </div>
          </div>

          {/* Scrollable Interactive Canvas */}
          <div className="os-scroll-dark studio-grid-dark relative h-[340px] overflow-auto p-3">
            <div
              className="relative mx-auto origin-top-left transition-transform duration-150"
              style={{
                width: 640,
                height: 315,
                transform: `scale(${zoom})`,
              }}
            >
              {/* Directional SVG Edges */}
              <svg
                viewBox="0 0 640 315"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id={`arrow-${project.id}`}
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3.5, 0 7" fill="rgba(246,243,237,0.45)" />
                  </marker>
                  <marker
                    id={`arrow-hi-${project.id}`}
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3.5, 0 7" fill="#d95427" />
                  </marker>
                </defs>

                {edges.map((edge) => {
                  const a = nodeMap.get(edge.from);
                  const b = nodeMap.get(edge.to);
                  if (!a || !b) return null;
                  const hi = isEdgeHighlighted(edge.from, edge.to);
                  const dx = b.x - a.x;
                  const dy = b.y - a.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const sx = a.x + (dx / len) * 68;
                  const sy = a.y + (dy / len) * 28;
                  const ex = b.x - (dx / len) * 70;
                  const ey = b.y - (dy / len) * 30;
                  const mx = (sx + ex) / 2;
                  const my = (sy + ey) / 2;

                  return (
                    <g key={`${edge.from}-${edge.to}`}>
                      <line
                        x1={sx}
                        y1={sy}
                        x2={ex}
                        y2={ey}
                        stroke={hi ? '#d95427' : 'rgba(246,243,237,0.28)'}
                        strokeWidth={hi ? 2 : 1.2}
                        markerEnd={`url(#${hi ? `arrow-hi-${project.id}` : `arrow-${project.id}`})`}
                      />
                      <rect
                        x={mx - 38}
                        y={my - 9}
                        width="76"
                        height="16"
                        fill="#111316"
                        stroke={hi ? 'rgba(217,84,39,0.6)' : 'rgba(255,255,255,0.12)'}
                        strokeWidth="0.8"
                      />
                      <text
                        x={mx}
                        y={my + 2}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontFamily="IBM Plex Mono"
                        fill={hi ? '#f6f3ed' : 'rgba(246,243,237,0.65)'}
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Clickable Architectural Component Nodes */}
              {nodes.map((node) => {
                const isSel = node.id === selectedId;
                const isHov = node.id === hoveredId;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      left: node.x - 74,
                      top: node.y - 30,
                      width: 148,
                    }}
                    className={`absolute border px-2.5 py-2 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-[#d95427] ${
                      LAYER_STYLES[node.layer]
                    } ${
                      isSel
                        ? 'ring-2 ring-[#d95427] shadow-[0_0_0_4px_rgba(217,84,39,0.16)]'
                        : isHov
                          ? 'border-[#f6f3ed]'
                          : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    <p className="font-mono text-[8px] tracking-widest opacity-70 uppercase">
                      {node.layer}
                    </p>
                    <p className="font-display mt-0.5 truncate text-xs font-bold">
                      {node.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Component Detail Inspector */}
        <div className="flex flex-col justify-between border border-white/16 bg-[#17191d] p-4 lg:col-span-5">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="border-b border-white/12 pb-3">
                <span className="bg-[#d95427] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#f6f3ed] uppercase">
                  {selectedNode.layer}
                </span>
                <h4 className="font-display mt-2 text-xl font-bold text-[#f6f3ed]">
                  {selectedNode.name}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#f6f3ed]/80">
                  {selectedNode.responsibility}
                </p>
              </div>

              <div>
                <p className="font-mono text-[9px] tracking-[0.18em] text-[#f6f3ed]/50 uppercase">
                  Technologies
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {selectedNode.technologies.map((t) => (
                    <span
                      key={t}
                      className="border border-white/15 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-[#f6f3ed]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.18em] text-[#78c091] uppercase">
                    Inputs
                  </p>
                  <ul className="mt-1 space-y-1 text-[11px] text-[#f6f3ed]/78">
                    {selectedNode.inputs.map((inp) => (
                      <li key={inp}>→ {inp}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-mono text-[9px] tracking-[0.18em] text-[#e5be6a] uppercase">
                    Outputs
                  </p>
                  <ul className="mt-1 space-y-1 text-[11px] text-[#f6f3ed]/78">
                    {selectedNode.outputs.map((out) => (
                      <li key={out}>← {out}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <p className="font-mono text-[9px] tracking-[0.18em] text-[#f6f3ed]/50 uppercase">
                  Dependencies
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#f6f3ed]/80">
                  {selectedNode.dependencies.length > 0
                    ? selectedNode.dependencies.join(' · ')
                    : 'Terminal data store / independent leaf'}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
