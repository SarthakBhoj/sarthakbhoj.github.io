import { useMemo, useState } from 'react';
import {
  Activity,
  Box,
  Cpu,
  Database,
  Globe,
  Layers,
  Plus,
  Search,
  Server,
  ShieldAlert,
  Workflow,
  Zap,
} from 'lucide-react';
import { COMPONENT_DEFINITIONS } from '../../simulation/componentBehaviors';
import type {
  ComponentCategory,
  ComponentDefinition,
  ComponentTypeId,
} from '../../simulation/simulationTypes';

interface ComponentPaletteProps {
  onAddComponent: (type: ComponentTypeId) => void;
  allowedTypes?: ComponentTypeId[] | null;
}

const CATEGORY_ORDER: ComponentCategory[] = [
  'Entry Points',
  'Networking',
  'Compute & Services',
  'Storage',
  'Messaging & Async',
  'Infrastructure',
];

export function getCategoryIcon(category: ComponentCategory) {
  switch (category) {
    case 'Entry Points':
      return Globe;
    case 'Networking':
      return Workflow;
    case 'Compute & Services':
      return Cpu;
    case 'Storage':
      return Database;
    case 'Messaging & Async':
      return Zap;
    case 'Infrastructure':
      return ShieldAlert;
    default:
      return Box;
  }
}

export function getTypeBadgeColor(category: ComponentCategory): string {
  switch (category) {
    case 'Entry Points':
      return 'border-[#d95427] text-[#d95427] bg-[#d95427]/10';
    case 'Networking':
      return 'border-[#3b82f6]/50 text-[#2563eb] bg-[#3b82f6]/10';
    case 'Compute & Services':
      return 'border-[#161719] text-[#161719] bg-[#161719]/8';
    case 'Storage':
      return 'border-[#0f766e]/50 text-[#0f766e] bg-[#0f766e]/10';
    case 'Messaging & Async':
      return 'border-[#b45309]/50 text-[#b45309] bg-[#f59e0b]/12';
    case 'Infrastructure':
      return 'border-[#5a5751]/50 text-[#4b4842] bg-[#5a5751]/10';
  }
}

export function ComponentPalette({ onAddComponent, allowedTypes }: ComponentPaletteProps) {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<ComponentCategory, ComponentDefinition[]>();
    for (const cat of CATEGORY_ORDER) map.set(cat, []);
    for (const def of COMPONENT_DEFINITIONS) {
      if (
        q &&
        !def.name.toLowerCase().includes(q) &&
        !def.shortDesc.toLowerCase().includes(q) &&
        !def.category.toLowerCase().includes(q)
      ) {
        continue;
      }
      map.get(def.category)?.push(def);
    }
    return map;
  }, [query]);

  const handleDragStart = (e: React.DragEvent, type: ComponentTypeId) => {
    e.dataTransfer.setData('application/sarthak-arch-component', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-[#161719] bg-[#f2eee6]">
      <div className="border-b border-[#161719] px-3 py-2.5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#161719] uppercase">
            Component Library
          </p>
          <span className="font-mono text-[9px] text-[#6d6960]">28 Blocks</span>
        </div>
        <p className="mt-0.5 font-mono text-[9px] text-[#5a5751]">
          Drag onto canvas or click + to insert
        </p>

        <div className="relative mt-2">
          <Search className="pointer-events-none absolute top-1/2 left-2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d6960]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services, DBs, brokers..."
            className="w-full border border-[#161719]/35 bg-[#f8f6f1] py-1 pr-2 pl-7 font-mono text-[11px] text-[#161719] placeholder:text-[#8c877c] focus:border-[#d95427] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {CATEGORY_ORDER.map((cat) => {
          const items = grouped.get(cat) ?? [];
          if (items.length === 0) return null;
          const Icon = getCategoryIcon(cat);
          const isCollapsed = Boolean(collapsed[cat]) && !query.trim();

          return (
            <div key={cat} className="mb-2.5 border border-[#161719]/20 bg-[#f7f4ed]">
              <button
                type="button"
                onClick={() => setCollapsed((p) => ({ ...p, [cat]: !p[cat] }))}
                className="flex w-full items-center justify-between border-b border-[#161719]/15 bg-[#eae5db] px-2.5 py-1.5 text-left hover:bg-[#e2ddd2]"
              >
                <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-[#161719] uppercase">
                  <Icon className="h-3 w-3 text-[#d95427]" />
                  {cat}
                </span>
                <span className="font-mono text-[9px] text-[#6d6960]">
                  {isCollapsed ? `+${items.length}` : `${items.length}`}
                </span>
              </button>

              {!isCollapsed && (
                <div className="divide-y divide-[#161719]/10">
                  {items.map((def) => {
                    const highlightedForChallenge =
                      !allowedTypes || allowedTypes.includes(def.type);
                    return (
                      <div
                        key={def.type}
                        draggable
                        onDragStart={(e) => handleDragStart(e, def.type)}
                        className={`group flex cursor-grab items-start justify-between gap-2 px-2.5 py-2 transition-colors active:cursor-grabbing ${
                          highlightedForChallenge
                            ? 'hover:bg-[#ece6db]'
                            : 'opacity-50 hover:bg-[#ece6db]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-display text-xs font-bold text-[#161719]">
                              {def.name}
                            </span>
                            {allowedTypes?.includes(def.type) && (
                              <span className="bg-[#d95427] px-1 font-mono text-[8px] text-[#f6f3ed] uppercase">
                                Task
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 font-mono text-[9px] leading-tight text-[#5a5751]">
                            {def.shortDesc}
                          </p>
                          <div className="mt-1 flex items-center gap-2 font-mono text-[8px] text-[#7a756c] uppercase">
                            <span>IN:{def.acceptsInput ? '1' : '0'}</span>
                            <span>OUT:{def.providesOutput ? '1' : '0'}</span>
                            <span>{def.defaultProps.latencyMs}ms sim</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddComponent(def.type)}
                          title={`Add ${def.name} to canvas`}
                          className="mt-0.5 shrink-0 border border-[#161719]/40 bg-[#f6f3ed] p-1 text-[#161719] transition-colors hover:border-[#d95427] hover:bg-[#d95427] hover:text-[#f6f3ed]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {query && Array.from(grouped.values()).every((arr) => arr.length === 0) && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Layers className="h-5 w-5 text-[#8c877c]" />
            <p className="mt-2 font-mono text-[11px] text-[#5a5751]">
              No matching components
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-[#161719] bg-[#eae5db] px-3 py-2 font-mono text-[9px] text-[#5a5751]">
        <div className="flex items-center gap-1.5">
          <Server className="h-3 w-3 text-[#d95427]" />
          <span>Latency & availability are educational simulation inputs.</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-[#161719]" />
          <span>Connect right port (OUT) to left port (IN).</span>
        </div>
      </div>
    </aside>
  );
}
