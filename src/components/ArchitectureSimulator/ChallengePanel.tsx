import { useState } from 'react';
import { CheckCircle2, Eye, Layers, Play, Target, XCircle } from 'lucide-react';
import { DESIGN_CHALLENGES } from '../../data/designChallenges';
import { COMPONENT_DEF_BY_TYPE } from '../../simulation/componentBehaviors';
import { useArchitectureStore } from '../../store/architectureStore';

interface ChallengePanelProps {
  onReturnToCanvas: () => void;
}

export function ChallengePanel({ onReturnToCanvas }: ChallengePanelProps) {
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const failures = useArchitectureStore((s) => s.failures);
  const simulationResult = useArchitectureStore((s) => s.simulationResult);
  const activeChallengeId = useArchitectureStore((s) => s.activeChallengeId);
  const setActiveChallengeId = useArchitectureStore((s) => s.setActiveChallengeId);
  const loadTemplate = useArchitectureStore((s) => s.loadTemplate);
  const newBlankArchitecture = useArchitectureStore((s) => s.newBlankArchitecture);

  const [showHintId, setShowHintId] = useState<string | null>(null);
  const [showReasoningId, setShowReasoningId] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#f6f3ed]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719] bg-[#eae5db] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-[#d95427]" />
          <div>
            <h3 className="font-display text-xs font-bold text-[#161719] uppercase">
              Architecture Learning Challenges
            </h3>
            <p className="font-mono text-[9px] text-[#5a5751]">
              Evaluated dynamically against your live graph topology, failures, and trace result (learning exercises).
            </p>
          </div>
        </div>
        {activeChallengeId && (
          <button
            type="button"
            onClick={() => setActiveChallengeId(null)}
            className="border border-[#161719]/40 bg-[#f6f3ed] px-2.5 py-1 font-mono text-[9px] uppercase hover:border-[#161719]"
          >
            Clear Active Filter
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {DESIGN_CHALLENGES.map((ch) => {
          const result = ch.validate(nodes, edges, failures, simulationResult);
          const isSelected = activeChallengeId === ch.id;
          const hintVisible = showHintId === ch.id;
          const reasonVisible = showReasoningId === ch.id;

          return (
            <div
              key={ch.id}
              className={`border p-3.5 transition-colors ${
                isSelected
                  ? 'border-[#d95427] bg-[#fbf9f4] shadow-[4px_4px_0px_rgba(217,84,39,0.16)]'
                  : 'border-[#161719]/25 bg-[#fbf9f4]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#161719]/15 pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-[#161719] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#f6f3ed]">
                      CHALLENGE {ch.number}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        result.passed
                          ? 'bg-[#0f766e]/15 text-[#0f766e]'
                          : 'bg-[#161719]/8 text-[#5a5751]'
                      }`}
                    >
                      {result.passed ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Verified on Canvas
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" /> Not Yet Satisfied
                        </>
                      )}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-sm font-bold text-[#161719]">
                    {ch.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#2b2a27]">{ch.objective}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChallengeId(ch.id);
                      if (ch.starterTemplateId) {
                        loadTemplate(ch.starterTemplateId);
                      } else {
                        newBlankArchitecture();
                      }
                      onReturnToCanvas();
                    }}
                    className="inline-flex items-center gap-1 border border-[#161719] bg-[#161719] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#f6f3ed] uppercase hover:bg-[#d95427] hover:border-[#d95427]"
                  >
                    <Play className="h-3 w-3" />
                    {ch.starterTemplateId ? 'Start with Template' : 'Build from Blank'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChallengeId(ch.id);
                      onReturnToCanvas();
                    }}
                    className="inline-flex items-center gap-1 border border-[#161719]/40 bg-[#f6f3ed] px-2.5 py-1 font-mono text-[10px] uppercase hover:border-[#161719]"
                  >
                    <Layers className="h-3 w-3" />
                    Test Current Canvas
                  </button>
                </div>
              </div>

              {/* Allowed / Recommended Components */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[9px] font-semibold text-[#5a5751] uppercase">
                  Focus Blocks:
                </span>
                {ch.allowedTypes.map((t) => (
                  <span
                    key={t}
                    className="border border-[#161719]/25 bg-[#f2eee6] px-1.5 py-0.5 font-mono text-[9px] text-[#161719]"
                  >
                    {COMPONENT_DEF_BY_TYPE[t]?.name ?? t}
                  </span>
                ))}
              </div>

              {/* Live Feedback against current canvas */}
              <div className="mt-2.5 border border-[#161719]/15 bg-[#f2eee6] p-2">
                <p className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
                  Live Graph Evaluation:
                </p>
                <ul className="mt-1 space-y-0.5">
                  {result.feedback.map((msg, i) => (
                    <li
                      key={i}
                      className={`font-mono text-[10px] ${
                        result.passed ? 'text-[#0f766e]' : 'text-[#4a4741]'
                      }`}
                    >
                      {result.passed ? '[PASS]' : '[NEXT]'} {msg}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowHintId(hintVisible ? null : ch.id)}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#d95427] uppercase hover:underline"
                >
                  <Eye className="h-3 w-3" />
                  {hintVisible ? 'Hide Hint' : 'Reveal Hint'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReasoningId(reasonVisible ? null : ch.id)}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#161719] uppercase hover:underline"
                >
                  <Eye className="h-3 w-3" />
                  {reasonVisible ? 'Hide Design Reasoning' : 'Show Design Reasoning'}
                </button>
              </div>

              {hintVisible && (
                <p className="mt-1.5 border-l-2 border-[#d95427] pl-2.5 font-mono text-[10px] text-[#3a3833]">
                  <strong>Hint:</strong> {ch.hint}
                </p>
              )}
              {reasonVisible && (
                <p className="mt-1.5 border-l-2 border-[#0f766e] pl-2.5 font-mono text-[10px] text-[#0f766e]">
                  <strong>Design Reasoning:</strong> {ch.reasoning}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
