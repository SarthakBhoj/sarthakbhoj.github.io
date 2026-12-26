import type { DSAChallenge } from '../data/dsaChallenges';

export type ExecutionOutcome =
  | 'SUCCESS'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED'
  | 'SERVICE_UNAVAILABLE';

export interface TestCaseResult {
  id: number;
  label: string;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  passed: boolean;
  error?: string;
}

export interface ExecutionResponse {
  outcome: ExecutionOutcome;
  providerName: string;
  execTimeMs: number | null;
  compilerOutput: string;
  runtimeOutput: string;
  errorMessage?: string;
  results: TestCaseResult[];
}

const DEFAULT_GODBOLT_URL =
  'https://godbolt.org/api/compiler/java2100/compile';

const MAX_CODE_BYTES = 16 * 1024;
const REQUEST_TIMEOUT_MS = 14000;

interface GodboltLine {
  text: string;
}

interface GodboltResponse {
  code: number;
  timedOut?: boolean;
  didExecute?: boolean;
  execTime?: number;
  stdout?: GodboltLine[];
  stderr?: GodboltLine[];
  buildResult?: {
    code: number;
    timedOut?: boolean;
    stdout?: GodboltLine[];
    stderr?: GodboltLine[];
  };
}

function joinLines(lines?: GodboltLine[]): string {
  if (!lines || lines.length === 0) return '';
  return lines.map((l) => l.text).join('\n');
}

/**
 * Strips a leading `public` modifier on `class Solution` so the sandboxed
 * single-file compiler (`example.java`) compiles cleanly without requiring a
 * separate `Solution.java` file.
 */
function normalizeUserJava(source: string): string {
  return source.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
}

function buildTwoSumHarness(userCode: string, challenge: DSAChallenge): string {
  const normalized = normalizeUserJava(userCode);
  const testInvocations = challenge.sampleTests
    .map(
      (t) => `        try {
            int[] res${t.id} = new Solution().twoSum(${t.javaArgs});
            System.out.println("__CASE_${t.id}_OK__:" + Arrays.toString(res${t.id}));
        } catch (Throwable ex) {
            System.out.println("__CASE_${t.id}_ERR__:" + ex.getClass().getSimpleName() + ": " + ex.getMessage());
        }`
    )
    .join('\n');

  return `import java.util.*;

public class example {
    public static void main(String[] args) {
${testInvocations}
    }
}

${normalized}
`;
}

function buildHarness(userCode: string, challenge: DSAChallenge): string {
  if (challenge.id === 'two-sum') {
    return buildTwoSumHarness(userCode, challenge);
  }
  return normalizeUserJava(userCode);
}

function normalizeArrayOutput(raw: string): string {
  return raw.replace(/\s+/g, '');
}

export async function executeJavaChallenge(
  userCode: string,
  challenge: DSAChallenge
): Promise<ExecutionResponse> {
  const trimmed = userCode.trim();
  if (!trimmed) {
    return {
      outcome: 'COMPILATION_ERROR',
      providerName: 'Validation',
      execTimeMs: null,
      compilerOutput: '',
      runtimeOutput: '',
      errorMessage: 'Code editor is empty. Write a Java Solution class before running.',
      results: [],
    };
  }

  if (new Blob([trimmed]).size > MAX_CODE_BYTES) {
    return {
      outcome: 'COMPILATION_ERROR',
      providerName: 'Validation',
      execTimeMs: null,
      compilerOutput: '',
      runtimeOutput: '',
      errorMessage: 'Submitted source exceeds the 16 KB safety limit.',
      results: [],
    };
  }

  if (!/\bclass\s+Solution\b/.test(trimmed)) {
    return {
      outcome: 'COMPILATION_ERROR',
      providerName: 'Validation',
      execTimeMs: null,
      compilerOutput: '',
      runtimeOutput: '',
      errorMessage: 'Expected `class Solution` declaration in submitted Java source.',
      results: [],
    };
  }

  const endpoint =
    (import.meta.env.VITE_JAVA_EXECUTOR_URL as string | undefined) ||
    DEFAULT_GODBOLT_URL;

  const source = buildHarness(trimmed, challenge);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        source,
        lang: 'java',
        options: {
          compilerOptions: { executorRequest: true },
          executeParameters: { args: [], stdin: '' },
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Sandbox returned HTTP ${res.status}`);
    }

    const data = (await res.json()) as GodboltResponse;
    const compilerStderr = joinLines(data.buildResult?.stderr ?? data.stderr);
    const runtimeStdout = joinLines(data.stdout);
    const runtimeStderr = joinLines(data.stderr);

    if (data.timedOut || data.buildResult?.timedOut) {
      return {
        outcome: 'TIME_LIMIT_EXCEEDED',
        providerName: 'Compiler Explorer (Java 21 Sandbox)',
        execTimeMs: data.execTime ?? null,
        compilerOutput: compilerStderr,
        runtimeOutput: runtimeStdout,
        errorMessage: 'Execution exceeded sandbox time limit (possible infinite loop).',
        results: [],
      };
    }

    const buildFailed =
      (data.buildResult && data.buildResult.code !== 0) ||
      (!data.didExecute && data.code !== 0);

    if (buildFailed) {
      return {
        outcome: 'COMPILATION_ERROR',
        providerName: 'Compiler Explorer (Java 21 Sandbox)',
        execTimeMs: null,
        compilerOutput: compilerStderr || 'Compilation failed.',
        runtimeOutput: '',
        errorMessage: 'Java compilation failed. Review compiler diagnostics below.',
        results: [],
      };
    }

    const results: TestCaseResult[] = challenge.sampleTests.map((t) => {
      const okPrefix = `__CASE_${t.id}_OK__:`;
      const errPrefix = `__CASE_${t.id}_ERR__:`;
      const lines = runtimeStdout.split(/\r?\n/);

      const errLine = lines.find((l) => l.startsWith(errPrefix));
      if (errLine) {
        const msg = errLine.slice(errPrefix.length);
        return {
          id: t.id,
          label: t.label,
          inputDisplay: t.inputDisplay,
          expectedDisplay: t.expectedDisplay,
          actualDisplay: 'Runtime Exception',
          passed: false,
          error: msg,
        };
      }

      const okLine = lines.find((l) => l.startsWith(okPrefix));
      const actual = okLine ? okLine.slice(okPrefix.length).trim() : '(no output)';
      const passed =
        normalizeArrayOutput(actual) === normalizeArrayOutput(t.expectedDisplay);

      return {
        id: t.id,
        label: t.label,
        inputDisplay: t.inputDisplay,
        expectedDisplay: t.expectedDisplay,
        actualDisplay: actual,
        passed,
      };
    });

    const anyRuntimeException =
      results.some((r) => Boolean(r.error)) || (data.code !== 0 && data.didExecute);

    const userLogs = runtimeStdout
      .split(/\r?\n/)
      .filter((l) => !l.startsWith('__CASE_'))
      .join('\n')
      .trim();

    return {
      outcome: anyRuntimeException ? 'RUNTIME_ERROR' : 'SUCCESS',
      providerName: 'Compiler Explorer (Java 21 Sandbox)',
      execTimeMs: data.execTime ?? null,
      compilerOutput: compilerStderr,
      runtimeOutput: userLogs || runtimeStderr,
      errorMessage: anyRuntimeException
        ? runtimeStderr || 'One or more test cases threw a runtime exception.'
        : undefined,
      results,
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      outcome: isAbort ? 'TIME_LIMIT_EXCEEDED' : 'SERVICE_UNAVAILABLE',
      providerName: 'Sandboxed Java Runner',
      execTimeMs: null,
      compilerOutput: '',
      runtimeOutput: '',
      errorMessage: isAbort
        ? 'Execution request timed out after 14s.'
        : `Java execution sandbox unreachable (${err instanceof Error ? err.message : 'network error'}). Configure VITE_JAVA_EXECUTOR_URL or check internet connectivity.`,
      results: [],
    };
  } finally {
    window.clearTimeout(timer);
  }
}
