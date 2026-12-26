import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  DUMMY_JWT_EXAMPLE,
  REJECTION_SCENARIOS,
  SECURITY_TOPICS,
} from '../../data/backendCore/securityTopics';
import {
  simulateAuthenticationFlow,
  type AuthFlowMode,
  type TokenCondition,
} from '../../simulation/authenticationFlow';
import { EvidencePill } from './JavaExplorer';

export function JwtSimulator() {
  const [flowMode, setFlowMode] = useState<AuthFlowMode>('protected-request');
  const [condition, setCondition] = useState<TokenCondition>('valid');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState(SECURITY_TOPICS[0].id);

  // Why Rejected quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [chosenOpt, setChosenOpt] = useState<string | null>(null);

  const sim = simulateAuthenticationFlow(flowMode, condition);

  useEffect(() => {
    setActiveStepIdx(0);
    setPlaying(false);
  }, [flowMode, condition]);

  useEffect(() => {
    if (!playing) return;
    if (activeStepIdx >= sim.steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStepIdx((i) => Math.min(sim.steps.length - 1, i + 1));
    }, 750);
    return () => window.clearTimeout(timer);
  }, [playing, activeStepIdx, sim.steps.length]);

  const activeStep = sim.steps[activeStepIdx] ?? sim.steps[0];
  const selectedTopic =
    SECURITY_TOPICS.find((t) => t.id === selectedTopicId) ?? SECURITY_TOPICS[0];
  const activeQuiz = REJECTION_SCENARIOS[quizIdx] ?? REJECTION_SCENARIOS[0];

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden lg:grid-cols-12">
      {/* Left: 10 Spring Security Concepts + Dummy JWT Anatomy */}
      <div className="flex flex-col divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719] bg-[#f2eee6] lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3.5 py-2.5">
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#d95427] uppercase">
            SYS-04 // Spring Security & JWT Reactor
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5a5751]">
            Educational non-secret JWT simulation + filter chain trace
          </p>
        </div>

        <div className="divide-y divide-[#161719]/12">
          {SECURITY_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTopicId(t.id)}
              className={`flex w-full items-center justify-between px-3.5 py-2 text-left transition-colors ${
                selectedTopic.id === t.id
                  ? 'border-l-4 border-l-[#d95427] bg-[#fbf9f4]'
                  : 'hover:bg-[#eae5db]'
              }`}
            >
              <span className="font-display text-xs font-bold text-[#161719]">{t.title}</span>
              <EvidencePill tag={t.evidence} />
            </button>
          ))}
        </div>

        {/* Dummy JWT Anatomy Box */}
        <div className="bg-[#161719] p-3 text-[#f6f3ed]">
          <p className="font-mono text-[8px] font-bold tracking-wider text-[#ff865c] uppercase">
            Dummy JWT Structure (No Secrets)
          </p>
          <pre className="mt-1.5 overflow-x-auto font-mono text-[9px] leading-relaxed text-[#ece8e0]">
            {`HEADER: ${JSON.stringify(DUMMY_JWT_EXAMPLE.header)}
PAYLOAD: ${JSON.stringify(DUMMY_JWT_EXAMPLE.payload)}
SIGNATURE: ${DUMMY_JWT_EXAMPLE.signatureLabel}`}
          </pre>
        </div>
      </div>

      {/* Right: Interactive Step-Through Simulator + Diagnostic Challenge */}
      <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:col-span-8 lg:p-5">
        {/* Selected Topic Card */}
        <div className="border border-[#161719]/25 bg-[#fbf9f4] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#161719] uppercase">
              {selectedTopic.title}
            </h3>
            <span className="font-mono text-[9px] text-[#0f766e]">
              {selectedTopic.implementationNote}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#2b2a27]">{selectedTopic.summary}</p>
          <pre className="mt-2 overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {selectedTopic.codeExcerpt}
          </pre>
        </div>

        {/* Dual Flow JWT Simulator */}
        <div className="border-2 border-[#161719] bg-[#f2eee6] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#d95427]" />
              <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
                JWT Security Filter Chain Simulator
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFlowMode('login')}
                className={`border px-2 py-1 font-mono text-[9px] font-bold uppercase ${
                  flowMode === 'login'
                    ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                    : 'border-[#161719]/30 bg-[#f6f3ed]'
                }`}
              >
                Flow A: Login & Token Issuance
              </button>
              <button
                type="button"
                onClick={() => setFlowMode('protected-request')}
                className={`border px-2 py-1 font-mono text-[9px] font-bold uppercase ${
                  flowMode === 'protected-request'
                    ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                    : 'border-[#161719]/30 bg-[#f6f3ed]'
                }`}
              >
                Flow B: Protected API Request
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
                Test Token State:
              </span>
              {(
                [
                  { id: 'valid', label: 'Valid' },
                  { id: 'missing', label: 'Missing Token' },
                  { id: 'expired', label: 'Expired Token' },
                  { id: 'bad-signature', label: 'Invalid Sig' },
                  { id: 'wrong-role', label: 'Insufficient Role' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCondition(c.id)}
                  className={`border px-2 py-0.5 font-mono text-[9px] uppercase ${
                    condition === c.id
                      ? 'border-[#d95427] bg-[#d95427] text-white'
                      : 'border-[#161719]/30 bg-[#fbf9f4]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (activeStepIdx >= sim.steps.length - 1) setActiveStepIdx(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 bg-[#161719] px-2.5 py-1 font-mono text-[9px] font-bold text-white uppercase hover:bg-[#d95427]"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? 'Pause' : 'Step / Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveStepIdx(0);
                }}
                className="border border-[#161719]/40 bg-[#f6f3ed] p-1"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Chain Step Buttons */}
          <div className="mt-3 flex flex-wrap items-center gap-1">
            {sim.steps.map((st) => {
              const active = st.index === activeStepIdx;
              const isErr = st.status === 'ERROR';
              return (
                <div key={st.componentId} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveStepIdx(st.index);
                    }}
                    className={`flex items-center gap-1 border px-2 py-1 font-mono text-[9px] ${
                      active
                        ? isErr
                          ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                          : 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                        : isErr
                          ? 'border-[#b91c1c] bg-[#b91c1c]/12 text-[#b91c1c]'
                          : 'border-[#161719]/30 bg-[#fbf9f4] text-[#161719]'
                    }`}
                  >
                    {isErr ? (
                      <XCircle className="h-2.5 w-2.5" />
                    ) : (
                      <CheckCircle2 className="h-2.5 w-2.5 text-[#0f766e]" />
                    )}
                    {st.componentName}
                  </button>
                  {st.index < sim.steps.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-[#6d6960]" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 grid gap-3 border border-[#161719]/25 bg-[#fbf9f4] p-3 md:grid-cols-12">
            <div className="space-y-1.5 font-mono text-[10px] md:col-span-6">
              <p className="text-[9px] font-bold text-[#d95427] uppercase">
                {activeStep.springConcept}
              </p>
              <p className="font-display text-xs font-bold text-[#161719]">
                {activeStep.componentName}
              </p>
              <p className="font-sans text-xs text-[#2b2a27]">{activeStep.responsibility}</p>
              <p className="text-[#5a5751]">
                <strong className="text-[#161719]">I/O:</strong> {activeStep.inputOutput}
              </p>
              <p className="text-[#b91c1c]">
                <AlertTriangle className="mr-1 inline h-3 w-3" />
                {activeStep.commonMistake}
              </p>
            </div>
            <div className="flex flex-col justify-between gap-2 md:col-span-6">
              <pre className="overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
                {activeStep.javaSnippet}
              </pre>
              <div
                className={`border px-2.5 py-1.5 font-mono text-[10px] font-bold ${
                  sim.finalHttpStatus < 300
                    ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e]'
                    : 'border-[#b91c1c] bg-[#b91c1c]/10 text-[#b91c1c]'
                }`}
              >
                Outcome [{sim.finalHttpStatus}]: {sim.finalOutcome}
              </div>
            </div>
          </div>
        </div>

        {/* Security Challenge: Why is this request rejected? */}
        <div className="border border-[#161719] bg-[#fbf9f4] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/15 pb-2">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-[#d95427]" />
              <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
                Security Diagnostic: Why Is This Request Rejected?
              </h4>
            </div>
            <div className="flex gap-1">
              {REJECTION_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setQuizIdx(i);
                    setChosenOpt(null);
                  }}
                  className={`border px-2 py-0.5 font-mono text-[9px] font-bold ${
                    i === quizIdx
                      ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                      : 'border-[#161719]/30 bg-[#f2eee6]'
                  }`}
                >
                  #{i + 1}
                </button>
              ))}
            </div>
          </div>

          <pre className="mt-2.5 overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {activeQuiz.httpSnippet}
          </pre>
          <p className="mt-2 font-display text-xs font-bold text-[#161719]">
            {activeQuiz.question}
          </p>

          <div className="mt-2 space-y-1.5">
            {activeQuiz.options.map((opt) => {
              const picked = chosenOpt === opt.id;
              const isCorrect = opt.id === activeQuiz.correctOptionId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChosenOpt(opt.id)}
                  className={`flex w-full items-center justify-between border px-3 py-1.5 text-left font-mono text-[10px] transition-colors ${
                    picked
                      ? isCorrect
                        ? 'border-[#0f766e] bg-[#0f766e]/12 text-[#0f766e]'
                        : 'border-[#b91c1c] bg-[#b91c1c]/12 text-[#b91c1c]'
                      : 'border-[#161719]/25 bg-[#f2eee6] hover:border-[#161719]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {picked && (
                    <span className="font-bold uppercase">
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {chosenOpt && (
            <p className="mt-2 border-l-2 border-[#d95427] bg-[#f2eee6] p-2 font-mono text-[10px] text-[#161719]">
              <strong>Explanation:</strong> {activeQuiz.explanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
