import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCw } from 'lucide-react';
import type { SampleTestCase } from '../../data/dsaChallenges';
import type { ExecutionResponse } from '../../services/codeExecution';
import { ExecutionStatus } from './ExecutionStatus';

interface TestResultsProps {
  sampleTests: SampleTestCase[];
  running: boolean;
  response: ExecutionResponse | null;
  onRunAgain: () => void;
}

export function TestResults({
  sampleTests,
  running,
  response,
  onRunAgain,
}: TestResultsProps) {
  const [expandedId, setExpandedId] = useState<number | null>(1);

  return (
    <div className="flex h-full flex-col border-t border-white/15 bg-[#15171a] text-[#f6f3ed]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 bg-[#1b1d21] px-4 py-2">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#f6f3ed]/70 uppercase">
            Test Results
          </span>
          <ExecutionStatus running={running} response={response} />
        </div>

        <button
          type="button"
          disabled={running}
          onClick={onRunAgain}
          className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-[#f6f3ed]/85 uppercase hover:border-[#d95427] hover:text-[#d95427] disabled:opacity-40"
        >
          <RotateCw className="h-3 w-3" />
          <span>Run Again</span>
        </button>
      </div>

      {/* Results Body */}
      <div className="os-scroll-dark flex-1 space-y-2 overflow-y-auto p-3 sm:px-4">
        {/* Error / Compiler Diagnostics */}
        {response && response.errorMessage && (
          <div className="border border-[#d95427]/60 bg-[#d95427]/10 p-3 font-mono text-[11px] text-[#f6f3ed]">
            <p className="font-semibold text-[#d95427]">{response.errorMessage}</p>
            {response.compilerOutput && (
              <pre className="mt-2 max-h-28 overflow-auto whitespace-pre-wrap text-[10px] text-[#f6f3ed]/85">
                {response.compilerOutput}
              </pre>
            )}
          </div>
        )}

        {/* Per-Case Cards (render expected cases before run, or actual results after run) */}
        <div className="grid gap-1.5 sm:grid-cols-3">
          {(response && response.results.length > 0
            ? response.results
            : sampleTests.map((t) => ({
                id: t.id,
                label: t.label,
                inputDisplay: t.inputDisplay,
                expectedDisplay: t.expectedDisplay,
                actualDisplay: null as string | null,
                passed: null as boolean | null,
                error: undefined,
              }))
          ).map((item) => {
            const open = expandedId === item.id;
            const statusText =
              item.passed === true
                ? 'PASSED'
                : item.passed === false
                  ? 'FAILED'
                  : 'PENDING';
            const badgeColor =
              item.passed === true
                ? 'text-[#78c091]'
                : item.passed === false
                  ? 'text-[#d95427]'
                  : 'text-[#f6f3ed]/45';

            return (
              <div
                key={item.id}
                className="border border-white/14 bg-[#101215]"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : item.id)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left font-mono text-[10px]"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#f6f3ed]">
                    {open ? (
                      <ChevronDown className="h-3 w-3 text-[#d95427]" />
                    ) : (
                      <ChevronRight className="h-3 w-3 text-[#f6f3ed]/50" />
                    )}
                    {item.label}
                  </span>
                  <span className={`font-semibold ${badgeColor}`}>{statusText}</span>
                </button>

                {open && (
                  <div className="space-y-1 border-t border-white/10 px-3 py-2 font-mono text-[10px] text-[#f6f3ed]/80">
                    <p className="break-all">
                      <span className="text-[#f6f3ed]/45">IN : </span>
                      {item.inputDisplay}
                    </p>
                    <p>
                      <span className="text-[#f6f3ed]/45">EXP: </span>
                      <span className="text-[#78c091]">{item.expectedDisplay}</span>
                    </p>
                    {item.actualDisplay !== null && (
                      <p>
                        <span className="text-[#f6f3ed]/45">OUT: </span>
                        <span
                          className={
                            item.passed ? 'text-[#78c091]' : 'text-[#d95427]'
                          }
                        >
                          {item.actualDisplay}
                        </span>
                      </p>
                    )}
                    {item.error && (
                      <p className="text-[#d95427]">ERR: {item.error}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {response?.runtimeOutput && (
          <div className="border border-white/10 bg-[#101215] px-3 py-2 font-mono text-[10px] text-[#f6f3ed]/75">
            <span className="text-[#f6f3ed]/45 uppercase">Stdout: </span>
            <pre className="mt-1 whitespace-pre-wrap">{response.runtimeOutput}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
