import { useState } from 'react';
import { ArrowUpRight, BookOpen, GitBranch, Layers } from 'lucide-react';
import { SYSTEM_CONCEPTS, type SystemConcept } from '../../data/systemConcepts';
import { useArchitectureStore } from '../../store/architectureStore';
import { useWorldStore } from '../../world/systems/useWorldStore';
import type { HangarProjectId } from '../../world/data/hangarProjects';

interface ConceptInspectorProps {
  initialConceptId?: string | null;
  onAppliedTemplate: () => void;
}

const GROUPS: Array<'All' | SystemConcept['group']> = [
  'All',
  'Networking',
  'Caching',
  'Databases',
  'Distributed Systems',
  'Reliability',
  'Microservices',
];

export function ConceptInspector({
  initialConceptId,
  onAppliedTemplate,
}: ConceptInspectorProps) {
  const [group, setGroup] = useState<'All' | SystemConcept['group']>('All');
  const [selectedId, setSelectedId] = useState<string>(
    initialConceptId ?? SYSTEM_CONCEPTS[0].id
  );

  const loadTemplate = useArchitectureStore((s) => s.loadTemplate);
  const exitLabConsole = useWorldStore((s) => s.exitLabConsole);
  const completeExitingLab = useWorldStore((s) => s.completeExitingLab);
  const enterHangar = useWorldStore((s) => s.enterHangar);
  const openExhibit = useWorldStore((s) => s.openExhibit);

  const filtered =
    group === 'All'
      ? SYSTEM_CONCEPTS
      : SYSTEM_CONCEPTS.filter((c) => c.group === group);

  const selected =
    SYSTEM_CONCEPTS.find((c) => c.id === selectedId) ?? filtered[0] ?? SYSTEM_CONCEPTS[0];

  const handleJumpToProjectHangar = (projectId: HangarProjectId) => {
    exitLabConsole();
    completeExitingLab();
    enterHangar();
    openExhibit(projectId);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#f6f3ed]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719] bg-[#eae5db] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#d95427]" />
          <div>
            <h3 className="font-display text-xs font-bold text-[#161719] uppercase">
              System Design Concept Inspector
            </h3>
            <p className="font-mono text-[9px] text-[#5a5751]">
              13 core architectural patterns · Educational templates & verified Sarthak repo links
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`border px-2 py-0.5 font-mono text-[9px] uppercase ${
                group === g
                  ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                  : 'border-[#161719]/25 bg-[#f6f3ed] text-[#4a4741] hover:border-[#161719]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
        <div className="divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719]/25 bg-[#f2eee6] md:col-span-4 md:border-r md:border-b-0">
          {filtered.map((concept) => {
            const active = concept.id === selected.id;
            return (
              <button
                key={concept.id}
                type="button"
                onClick={() => setSelectedId(concept.id)}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-l-4 border-l-[#d95427] bg-[#fbf9f4]'
                    : 'hover:bg-[#eae5db]'
                }`}
              >
                <div>
                  <p className="font-mono text-[9px] text-[#d95427] uppercase">
                    {concept.group}
                  </p>
                  <p className="font-display text-xs font-bold text-[#161719]">
                    {concept.title}
                  </p>
                </div>
                {concept.realRepoConnection && (
                  <span className="border border-[#0f766e]/50 bg-[#0f766e]/10 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#0f766e] uppercase">
                    Repo
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto p-5 md:col-span-8">
          <div className="max-w-2xl space-y-4">
            <div className="border-b border-[#161719]/20 pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="bg-[#161719] px-2 py-0.5 font-mono text-[9px] text-[#f6f3ed] uppercase">
                  {selected.group}
                </span>
                <span className="font-mono text-[9px] text-[#6d6960] uppercase">
                  Concept Reference
                </span>
              </div>
              <h4 className="mt-2 font-display text-xl font-bold text-[#161719]">
                {selected.title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2b2a27]">
                {selected.explanation}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="border border-[#161719]/20 bg-[#fbf9f4] p-3">
                <p className="font-mono text-[9px] font-bold tracking-wider text-[#d95427] uppercase">
                  Problem It Addresses
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
                  {selected.problem}
                </p>
              </div>
              <div className="border border-[#161719]/20 bg-[#fbf9f4] p-3">
                <p className="font-mono text-[9px] font-bold tracking-wider text-[#161719] uppercase">
                  How It Works
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
                  {selected.howItWorks}
                </p>
              </div>
              <div className="border border-[#161719]/20 bg-[#fbf9f4] p-3">
                <p className="font-mono text-[9px] font-bold tracking-wider text-[#0f766e] uppercase">
                  When To Use
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
                  {selected.whenToUse}
                </p>
              </div>
              <div className="border border-[#161719]/20 bg-[#fbf9f4] p-3">
                <p className="font-mono text-[9px] font-bold tracking-wider text-[#b45309] uppercase">
                  Key Trade-Offs
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
                  {selected.tradeoffs}
                </p>
              </div>
            </div>

            {/* Educational Template vs Verified Repo Link */}
            <div className="space-y-2.5 border-t border-[#161719]/20 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border border-[#161719]/25 bg-[#ece7dd] p-3">
                <div>
                  <p className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
                    Educational Architecture Template
                  </p>
                  <p className="font-display text-xs font-bold text-[#161719]">
                    Load interactive canvas example related to {selected.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    loadTemplate(selected.relatedTemplateId);
                    onAppliedTemplate();
                  }}
                  className="inline-flex items-center gap-1.5 border border-[#161719] bg-[#161719] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#f6f3ed] uppercase hover:bg-[#d95427] hover:border-[#d95427]"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Open Template in Simulator
                </button>
              </div>

              {selected.realRepoConnection && (
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#0f766e]/50 bg-[#0f766e]/8 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <GitBranch className="h-3.5 w-3.5 text-[#0f766e]" />
                      <span className="font-mono text-[9px] font-bold text-[#0f766e] uppercase">
                        Actual Sarthak Repository Connection —{' '}
                        {selected.realRepoConnection.repoName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#161719]">
                      {selected.realRepoConnection.note}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleJumpToProjectHangar(selected.realRepoConnection!.projectId)
                    }
                    className="inline-flex shrink-0 items-center gap-1 border border-[#0f766e] bg-[#0f766e] px-3 py-1.5 font-mono text-[10px] font-semibold text-white uppercase hover:bg-[#0b5e57]"
                  >
                    Inspect Exhibit in Project Hangar
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
