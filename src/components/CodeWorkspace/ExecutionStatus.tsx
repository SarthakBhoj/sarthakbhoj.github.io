import { AlertTriangle, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import type { ExecutionResponse } from '../../services/codeExecution';

interface ExecutionStatusProps {
  running: boolean;
  response: ExecutionResponse | null;
}

export function ExecutionStatus({ running, response }: ExecutionStatusProps) {
  if (running) {
    return (
      <div className="flex items-center gap-2 font-mono text-[11px] text-[#e5be6a]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span>Compiling &amp; executing Java 21 in sandbox...</span>
      </div>
    );
  }

  if (!response) {
    return (
      <span className="font-mono text-[10px] text-[#f6f3ed]/50 uppercase">
        Ready · Click Run Code to compile &amp; test against 3 sample cases
      </span>
    );
  }

  const passedCount = response.results.filter((r) => r.passed).length;
  const totalCount = response.results.length;

  if (response.outcome === 'COMPILATION_ERROR') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#d95427]">
        <XCircle className="h-3.5 w-3.5" />
        COMPILATION FAILED
      </span>
    );
  }

  if (response.outcome === 'TIME_LIMIT_EXCEEDED') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#e5be6a]">
        <Clock className="h-3.5 w-3.5" />
        TIME LIMIT EXCEEDED
      </span>
    );
  }

  if (response.outcome === 'SERVICE_UNAVAILABLE') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#e5be6a]">
        <AlertTriangle className="h-3.5 w-3.5" />
        SANDBOX UNAVAILABLE
      </span>
    );
  }

  if (response.outcome === 'RUNTIME_ERROR') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#d95427]">
        <AlertTriangle className="h-3.5 w-3.5" />
        RUNTIME ERROR ({passedCount}/{totalCount} passed)
      </span>
    );
  }

  const allPass = totalCount > 0 && passedCount === totalCount;
  return (
    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
      <span
        className={`inline-flex items-center gap-1.5 font-semibold ${
          allPass ? 'text-[#78c091]' : 'text-[#d95427]'
        }`}
      >
        {allPass ? (
          <CheckCircle2 className="h-3.5 w-3.5" />
        ) : (
          <XCircle className="h-3.5 w-3.5" />
        )}
        {passedCount} / {totalCount} TESTS PASSED
      </span>
      {response.execTimeMs !== null && (
        <span className="text-[10px] text-[#f6f3ed]/50">
          {response.execTimeMs}ms · {response.providerName}
        </span>
      )}
    </div>
  );
}
