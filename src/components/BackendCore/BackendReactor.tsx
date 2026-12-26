import { useState } from 'react';
import { Activity, AlertOctagon, ArrowUpRight, Play } from 'lucide-react';
import {
  executeReactorPipeline,
  type ReactorScenarioId,
} from '../../simulation/requestPipeline';
import type { HangarProjectId } from '../../world/data/hangarProjects';
import { useWorldStore } from '../../world/systems/useWorldStore';
import { RequestTrace } from './RequestTrace';

const SCENARIOS: Array<{
  id: ReactorScenarioId;
  badge: string;
  label: string;
  repoHint?: { projectId: HangarProjectId; repoName: string };
}> = [
  {
    id: 'post-order',
    badge: 'DEMO',
    label: 'POST /api/orders',
  },
  {
    id: 'get-user',
    badge: 'DEMO',
    label: 'GET /api/users/101',
  },
  {
    id: 'emas-employees',
    badge: 'REPO PATTERN',
    label: 'GET /api/v1/employees (emas-backend)',
    repoHint: { projectId: 'emas-backend', repoName: 'emas-backend' },
  },
  {
    id: 'ironwall-login',
    badge: 'REPO PATTERN',
    label: 'POST /auth/login (IronWall-Backend)',
    repoHint: { projectId: 'ironwall-backend', repoName: 'IronWall-Backend' },
  },
];

export function BackendReactor() {
  const [scenarioId, setScenarioId] = useState<ReactorScenarioId>('post-order');
  const [faultMode, setFaultMode] = useState<'none' | 'unauthorized' | 'validation-error'>('none');

  const exitBackendConsole = useWorldStore((s) => s.exitBackendConsole);
  const completeExitingBackend = useWorldStore((s) => s.completeExitingBackend);
  const enterHangar = useWorldStore((s) => s.enterHangar);
  const openExhibit = useWorldStore((s) => s.openExhibit);

  const output = executeReactorPipeline(scenarioId, faultMode);
  const activeMeta = SCENARIOS.find((s) => s.id === scenarioId);

  const handleOpenRepoExhibit = (projectId: HangarProjectId) => {
    exitBackendConsole();
    completeExitingBackend();
    enterHangar();
    openExhibit(projectId);
  };

  return (
    <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:p-5">
      {/* Execution Mode Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#161719] bg-[#161719] px-4 py-3 text-[#f6f3ed]">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#d95427] px-2 py-0.5 font-mono text-[9px] font-bold text-white uppercase">
              EDUCATIONAL SIMULATION
            </span>
            <span className="border border-[#f6f3ed]/30 px-2 py-0.5 font-mono text-[9px] text-[#a39e93] uppercase">
              Real API Execution: Unavailable (No Live Backend Configured)
            </span>
          </div>
          <h3 className="mt-1.5 font-display text-base font-bold uppercase">
            Spring Boot Reactor — Central Request Execution Simulator
          </h3>
          <p className="font-mono text-[10px] text-[#d6d1c7]">
            Deterministic multi-layer simulator showing how an incoming HTTP request flows across Gateway, Security Filter, Controller, Service, Repository & Datastore.
          </p>
        </div>
        <Activity className="h-7 w-7 text-[#d95427]" />
      </div>

      {/* Scenario & Fault Selector */}
      <div className="grid gap-3 border border-[#161719]/25 bg-[#f2eee6] p-3.5 md:grid-cols-12">
        <div className="space-y-2 md:col-span-7">
          <p className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
            Select Simulated API Flow
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioId(sc.id)}
                className={`border px-2.5 py-1.5 text-left font-mono text-[10px] transition-colors ${
                  scenarioId === sc.id
                    ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                    : 'border-[#161719]/35 bg-[#fbf9f4] text-[#161719] hover:border-[#161719]'
                }`}
              >
                <span className="mr-1.5 bg-[#d95427] px-1 text-[8px] font-bold text-white">
                  {sc.badge}
                </span>
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 md:col-span-5">
          <p className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
            Inject Pipeline Condition
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'none', label: 'Normal Flow' },
                { id: 'unauthorized', label: 'Missing JWT (401)' },
                { id: 'validation-error', label: 'Bad @Valid DTO (400)' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFaultMode(f.id)}
                className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[9px] font-bold uppercase ${
                  faultMode === f.id
                    ? f.id === 'none'
                      ? 'border-[#0f766e] bg-[#0f766e] text-white'
                      : 'border-[#b91c1c] bg-[#b91c1c] text-white'
                    : 'border-[#161719]/35 bg-[#fbf9f4] text-[#161719]'
                }`}
              >
                {f.id === 'none' ? (
                  <Play className="h-2.5 w-2.5" />
                ) : (
                  <AlertOctagon className="h-2.5 w-2.5" />
                )}
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Request & Response Payloads + Optional Verified Repo Link */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="border border-[#161719]/25 bg-[#fbf9f4] p-3 md:col-span-6">
          <p className="font-mono text-[9px] font-bold text-[#d95427] uppercase">
            Incoming Simulated Request
          </p>
          <pre className="mt-1.5 overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {output.requestPayloadSummary}
          </pre>
        </div>

        <div className="border border-[#161719]/25 bg-[#fbf9f4] p-3 md:col-span-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9px] font-bold text-[#161719] uppercase">
              Simulated Final Response
            </p>
            <span
              className={`px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                output.outcome === 'SUCCESS'
                  ? 'bg-[#0f766e] text-white'
                  : 'bg-[#b91c1c] text-white'
              }`}
            >
              HTTP {output.httpStatus}
            </span>
          </div>
          <pre className="mt-1.5 overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {output.responsePayloadSummary}
          </pre>
        </div>
      </div>

      {/* Full Animated 7-Stage Pipeline Trace */}
      <RequestTrace steps={output.steps} title={output.title} />

      {activeMeta?.repoHint && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-[#0f766e]/50 bg-[#0f766e]/8 p-3 font-mono text-[10px]">
          <span>
            <strong className="text-[#0f766e]">Verified Repository Link:</strong> Flow reflects verified module structure of{' '}
            <strong>{activeMeta.repoHint.repoName}</strong> (simulated payloads above are educational examples).
          </span>
          <button
            type="button"
            onClick={() => handleOpenRepoExhibit(activeMeta.repoHint!.projectId)}
            className="inline-flex items-center gap-1 bg-[#0f766e] px-3 py-1 font-bold text-white uppercase hover:bg-[#0b5d57]"
          >
            Open in Project Hangar <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
