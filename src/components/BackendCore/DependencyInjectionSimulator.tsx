import { useEffect, useState } from 'react';
import { ArrowRight, Boxes, Pause, Play, RotateCcw } from 'lucide-react';
import {
  DI_SIMULATION_NODES,
  SPRING_TOPICS,
  type DiNodeSpec,
} from '../../data/backendCore/springTopics';
import { EvidencePill } from './JavaExplorer';

const DI_RESOLUTION_STEPS: Array<{
  step: number;
  activeNode: DiNodeSpec['id'];
  title: string;
  detail: string;
}> = [
  {
    step: 0,
    activeNode: 'container',
    title: '1. Container Scans Packages',
    detail: 'Spring ApplicationContext scans `@RestController`, `@Service`, and `@Repository` bean definitions.',
  },
  {
    step: 1,
    activeNode: 'interface',
    title: '2. Contract Lookup',
    detail: '`NotificationController` constructor requires type `NotificationService` — Spring searches registered beans implementing this interface.',
  },
  {
    step: 2,
    activeNode: 'impl',
    title: '3. Instantiate @Service Bean First',
    detail: 'Container constructs `EmailNotificationService` singleton because no downstream collaborator is unmet.',
  },
  {
    step: 3,
    activeNode: 'controller',
    title: '4. Constructor Injection Completes',
    detail: 'Container invokes `new NotificationController(emailNotificationService)`, injecting the concrete implementation cleanly.',
  },
];

export function DependencyInjectionSimulator() {
  const [selectedDiNode, setSelectedDiNode] = useState<DiNodeSpec['id']>('container');
  const [selectedTopicId, setSelectedTopicId] = useState(SPRING_TOPICS[0].id);
  const [flowStep, setFlowStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (flowStep >= DI_RESOLUTION_STEPS.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = flowStep + 1;
      setFlowStep(next);
      setSelectedDiNode(DI_RESOLUTION_STEPS[next].activeNode);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [playing, flowStep]);

  const activeSpec = DI_SIMULATION_NODES[selectedDiNode];
  const activeStep = DI_RESOLUTION_STEPS[flowStep];
  const selectedTopic =
    SPRING_TOPICS.find((t) => t.id === selectedTopicId) ?? SPRING_TOPICS[0];

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden lg:grid-cols-12">
      {/* Left: Spring Core Concepts */}
      <div className="divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719] bg-[#f2eee6] lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3.5 py-2.5">
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#d95427] uppercase">
            SYS-02 // 9 Spring Core Concepts
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5a5751]">
            IoC ApplicationContext, Beans, Lifecycles & Injection
          </p>
        </div>

        {SPRING_TOPICS.map((t) => {
          const active = t.id === selectedTopic.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTopicId(t.id)}
              className={`w-full px-3.5 py-2.5 text-left transition-colors ${
                active
                  ? 'border-l-4 border-l-[#d95427] bg-[#fbf9f4]'
                  : 'hover:bg-[#eae5db]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold text-[#161719]">
                  {t.title}
                </span>
                <EvidencePill tag={t.evidence} />
              </div>
              <p className="mt-1 line-clamp-2 font-mono text-[10px] text-[#5a5751]">
                {t.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Right: Interactive Dependency Injection Simulator */}
      <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:col-span-8 lg:p-5">
        {/* Topic Detail Strip */}
        <div className="border border-[#161719]/25 bg-[#fbf9f4] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#161719] uppercase">
              {selectedTopic.title}
            </h3>
            <EvidencePill tag={selectedTopic.evidence} />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">
            {selectedTopic.detail}
          </p>
          <pre className="mt-2 overflow-x-auto bg-[#161719] px-3 py-2 font-mono text-[10px] text-[#ece8e0]">
            {selectedTopic.codeExcerpt}
          </pre>
        </div>

        {/* Dependency Injection Simulator */}
        <div className="border-2 border-[#161719] bg-[#f2eee6] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2.5">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4 text-[#d95427]" />
              <div>
                <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
                  Interactive Dependency Injection Simulator (Educational Example)
                </h4>
                <p className="font-mono text-[9px] text-[#5a5751]">
                  Click any node or run animated startup bean resolution
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (flowStep >= DI_RESOLUTION_STEPS.length - 1) {
                    setFlowStep(0);
                    setSelectedDiNode(DI_RESOLUTION_STEPS[0].activeNode);
                  }
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 bg-[#d95427] px-2.5 py-1 font-mono text-[10px] font-bold text-white uppercase hover:bg-[#b8421b]"
              >
                {playing ? (
                  <>
                    <Pause className="h-3 w-3" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" /> Animate Resolution
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setFlowStep(0);
                  setSelectedDiNode('container');
                }}
                className="border border-[#161719]/40 bg-[#f6f3ed] px-2 py-1 font-mono text-[10px] text-[#161719]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Step Banner */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#d95427]/40 bg-[#d95427]/10 px-3 py-2 font-mono text-[10px]">
            <div>
              <strong className="text-[#d95427]">{activeStep.title}:</strong>{' '}
              <span className="text-[#161719]">{activeStep.detail}</span>
            </div>
            <div className="flex gap-1">
              {DI_RESOLUTION_STEPS.map((st) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setFlowStep(st.step);
                    setSelectedDiNode(st.activeNode);
                  }}
                  className={`border px-1.5 py-0.5 text-[9px] font-bold ${
                    st.step === flowStep
                      ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                      : 'border-[#161719]/30 bg-[#f6f3ed]'
                  }`}
                >
                  {st.step + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Graph Diagram */}
          <div className="mt-3 grid items-center gap-2 sm:grid-cols-11">
            <button
              type="button"
              onClick={() => setSelectedDiNode('container')}
              className={`border-2 p-2.5 text-left transition-all sm:col-span-3 ${
                selectedDiNode === 'container'
                  ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                  : 'border-[#161719] bg-[#fbf9f4] text-[#161719]'
              }`}
            >
              <p className="font-mono text-[8px] text-[#d95427] uppercase">IoC Container</p>
              <p className="font-display text-xs font-bold">ApplicationContext</p>
              <p className="mt-1 font-mono text-[9px] opacity-80">Instantiates & wires</p>
            </button>

            <div className="hidden justify-center sm:flex sm:col-span-1">
              <ArrowRight className="h-4 w-4 text-[#d95427]" />
            </div>

            <button
              type="button"
              onClick={() => setSelectedDiNode('impl')}
              className={`border-2 p-2.5 text-left transition-all sm:col-span-3 ${
                selectedDiNode === 'impl'
                  ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                  : 'border-[#161719] bg-[#fbf9f4] text-[#161719]'
              }`}
            >
              <p className="font-mono text-[8px] text-[#d95427] uppercase">@Service Bean</p>
              <p className="font-display text-xs font-bold">EmailNotificationService</p>
              <p className="mt-1 font-mono text-[9px] opacity-80">implements Contract</p>
            </button>

            <div className="hidden justify-center sm:flex sm:col-span-1">
              <ArrowRight className="h-4 w-4 text-[#d95427]" />
            </div>

            <div className="space-y-2 sm:col-span-3">
              <button
                type="button"
                onClick={() => setSelectedDiNode('interface')}
                className={`w-full border-2 p-2 text-left transition-all ${
                  selectedDiNode === 'interface'
                    ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                    : 'border-dashed border-[#161719] bg-[#fbf9f4] text-[#161719]'
                }`}
              >
                <p className="font-mono text-[8px] text-[#d95427] uppercase">Interface</p>
                <p className="font-display text-[11px] font-bold">NotificationService</p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedDiNode('controller')}
                className={`w-full border-2 p-2 text-left transition-all ${
                  selectedDiNode === 'controller'
                    ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                    : 'border-[#161719] bg-[#fbf9f4] text-[#161719]'
                }`}
              >
                <p className="font-mono text-[8px] text-[#d95427] uppercase">
                  @RestController
                </p>
                <p className="font-display text-[11px] font-bold">NotificationController</p>
              </button>
            </div>
          </div>

          {/* Selected Node Inspector */}
          <div className="mt-3 grid gap-3 border border-[#161719]/30 bg-[#fbf9f4] p-3 md:grid-cols-12">
            <div className="space-y-1.5 font-mono text-[10px] md:col-span-6">
              <p className="text-[9px] font-bold text-[#d95427] uppercase">
                {activeSpec.stereotype}
              </p>
              <h5 className="font-display text-sm font-bold text-[#161719]">
                {activeSpec.title}
              </h5>
              <p className="font-sans text-xs text-[#2b2a27]">{activeSpec.responsibility}</p>
              <p className="pt-1 text-[#5a5751]">
                <strong className="text-[#161719]">Managed by:</strong> {activeSpec.createdBy}
              </p>
              <p className="text-[#5a5751]">
                <strong className="text-[#161719]">Dependencies:</strong>{' '}
                {activeSpec.dependsOn.length > 0 ? activeSpec.dependsOn.join(', ') : 'None (root leaf)'}
              </p>
            </div>
            <pre className="overflow-x-auto bg-[#161719] p-3 font-mono text-[10px] leading-relaxed text-[#ece8e0] md:col-span-6">
              {activeSpec.code}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
