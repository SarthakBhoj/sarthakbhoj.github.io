import { useState } from 'react';
import { Box, Code2, Cpu, AlertTriangle } from 'lucide-react';
import {
  JAVA_CLASS_OBJECT_DEMO,
  JAVA_TOPICS,
  type EvidenceTag,
} from '../../data/backendCore/javaTopics';

export function EvidencePill({ tag }: { tag: EvidenceTag }) {
  const style =
    tag === 'BUILT'
      ? 'border-[#0f766e]/50 bg-[#0f766e]/10 text-[#0f766e]'
      : tag === 'PRACTICED'
        ? 'border-[#d95427]/50 bg-[#d95427]/10 text-[#d95427]'
        : 'border-[#5a5751]/40 bg-[#161719]/8 text-[#4a4741]';
  return (
    <span className={`border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase ${style}`}>
      {tag}
    </span>
  );
}

export function JavaExplorer() {
  const [selectedId, setSelectedId] = useState(JAVA_TOPICS[0].id);
  const [selectedInstanceIdx, setSelectedInstanceIdx] = useState(0);

  const selected = JAVA_TOPICS.find((t) => t.id === selectedId) ?? JAVA_TOPICS[0];
  const activeInstance =
    JAVA_CLASS_OBJECT_DEMO.instances[selectedInstanceIdx] ??
    JAVA_CLASS_OBJECT_DEMO.instances[0];

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden lg:grid-cols-12">
      {/* Topic Selector */}
      <div className="divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719] bg-[#f2eee6] lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3.5 py-2.5">
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#d95427] uppercase">
            SYS-01 // 13 Java Foundations
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5a5751]">
            Click any concept to inspect code, JVM/Heap behavior & common pitfalls
          </p>
        </div>

        {JAVA_TOPICS.map((t) => {
          const active = t.id === selected.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors ${
                active
                  ? 'border-l-4 border-l-[#d95427] bg-[#fbf9f4]'
                  : 'hover:bg-[#eae5db]'
              }`}
            >
              <div className="min-w-0">
                <p className="font-mono text-[8px] text-[#6d6960] uppercase">{t.group}</p>
                <p className="truncate font-display text-xs font-bold text-[#161719]">
                  {t.title}
                </p>
              </div>
              <EvidencePill tag={t.evidence} />
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:col-span-8 lg:p-5">
        <div className="border-b border-[#161719]/20 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="bg-[#161719] px-2 py-0.5 font-mono text-[9px] text-[#f6f3ed] uppercase">
              {selected.group}
            </span>
            <EvidencePill tag={selected.evidence} />
          </div>
          <h3 className="mt-2 font-display text-xl font-bold text-[#161719]">
            {selected.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#2b2a27]">
            {selected.explanation}
          </p>
        </div>

        {/* Code + Illustrative Output */}
        <div className="grid gap-3 md:grid-cols-12">
          <div className="border border-[#161719] bg-[#161719] text-[#f6f3ed] md:col-span-7">
            <div className="flex items-center justify-between border-b border-[#f6f3ed]/15 px-3 py-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[9px] text-[#ff865c] uppercase">
                <Code2 className="h-3 w-3" /> Illustrative Java Example
              </span>
              <span className="font-mono text-[8px] text-[#a39e93] uppercase">
                Demo Reference
              </span>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-[#ece8e0]">
              {selected.code}
            </pre>
          </div>

          <div className="flex flex-col border border-[#161719]/30 bg-[#fbf9f4] md:col-span-5">
            <div className="border-b border-[#161719]/15 bg-[#eae5db] px-3 py-1.5 font-mono text-[9px] font-bold text-[#5a5751] uppercase">
              Expected Behavior (Illustrative — Not Live Run)
            </div>
            <pre className="flex-1 overflow-x-auto p-3 font-mono text-[10px] leading-relaxed text-[#161719]">
              {selected.illustrativeOutput}
            </pre>
          </div>
        </div>

        {/* Mistakes & JVM / Memory Notes */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="border border-[#b91c1c]/35 bg-[#b91c1c]/6 p-3">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-bold text-[#b91c1c] uppercase">
              <AlertTriangle className="h-3.5 w-3.5" /> Common Mistake
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
              {selected.commonMistake}
            </p>
          </div>

          <div className="border border-[#161719]/25 bg-[#fbf9f4] p-3">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-bold text-[#0f766e] uppercase">
              <Cpu className="h-3.5 w-3.5" /> Time & Memory Consideration
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
              {selected.complexityOrMemoryNote}
            </p>
          </div>
        </div>

        {/* Related Concepts */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#161719]/15 pt-2.5">
          <span className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
            Related Concepts:
          </span>
          {selected.relatedIds.map((rid) => {
            const rel = JAVA_TOPICS.find((t) => t.id === rid);
            if (!rel) return null;
            return (
              <button
                key={rid}
                type="button"
                onClick={() => setSelectedId(rid)}
                className="border border-[#161719]/35 bg-[#fbf9f4] px-2 py-0.5 font-mono text-[10px] text-[#161719] hover:border-[#d95427] hover:text-[#d95427]"
              >
                {rel.title}
              </button>
            );
          })}
        </div>

        {/* Interactive Class Blueprint vs Object Heap Visualization */}
        <div className="border border-[#161719] bg-[#f2eee6] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2">
            <div className="flex items-center gap-1.5">
              <Box className="h-4 w-4 text-[#d95427]" />
              <span className="font-display text-xs font-bold text-[#161719] uppercase">
                Class Blueprint vs. Heap Instances Visualizer
              </span>
            </div>
            <div className="flex gap-1.5">
              {JAVA_CLASS_OBJECT_DEMO.instances.map((inst, idx) => (
                <button
                  key={inst.varName}
                  type="button"
                  onClick={() => setSelectedInstanceIdx(idx)}
                  className={`border px-2 py-0.5 font-mono text-[10px] ${
                    idx === selectedInstanceIdx
                      ? 'border-[#d95427] bg-[#d95427] text-white'
                      : 'border-[#161719]/40 bg-[#f6f3ed] text-[#161719]'
                  }`}
                >
                  Instance `{inst.varName}`
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="border border-[#161719]/30 bg-[#fbf9f4] p-3">
              <p className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
                Metaspace Blueprint: `class {JAVA_CLASS_OBJECT_DEMO.className}`
              </p>
              <div className="mt-2 space-y-1 font-mono text-[10px]">
                {JAVA_CLASS_OBJECT_DEMO.fields.map((f) => (
                  <p key={f.name} className="text-[#161719]">
                    <span className="text-[#d95427]">{f.modifier}</span> {f.type} {f.name};
                  </p>
                ))}
                <div className="border-t border-[#161719]/15 pt-1 text-[#5a5751]">
                  {JAVA_CLASS_OBJECT_DEMO.methods.map((m) => (
                    <p key={m}>+ {m}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="border border-[#d95427] bg-[#161719] p-3 text-[#f6f3ed]">
              <div className="flex items-center justify-between font-mono text-[9px]">
                <span className="text-[#ff865c] uppercase">
                  Stack Ref: `{activeInstance.varName}`
                </span>
                <span className="text-[#a39e93]">{activeInstance.heapAddress}</span>
              </div>
              <div className="mt-2 space-y-1 font-mono text-[10px]">
                {Object.entries(activeInstance.values).map(([k, v]) => (
                  <p key={k}>
                    <span className="text-[#9e998e]">{k} =</span>{' '}
                    <span className="text-[#f6f3ed]">{v}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
