import { useState } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import {
  executeApiExplorerRequest,
  INITIAL_DEMO_USERS,
  type ApiExplorerResult,
  type DemoUserRecord,
  type HttpMethod,
} from '../../simulation/requestPipeline';
import { RequestTrace } from './RequestTrace';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

const PRESET_REQUESTS: Array<{
  label: string;
  method: HttpMethod;
  endpoint: string;
  queryRole?: string;
  bodyText: string;
}> = [
  { label: 'GET /api/users', method: 'GET', endpoint: '/api/users', bodyText: '' },
  { label: 'GET /api/users/1', method: 'GET', endpoint: '/api/users/1', bodyText: '' },
  {
    label: 'POST /api/users',
    method: 'POST',
    endpoint: '/api/users',
    bodyText: '{\n  "name": "Kabir Verma",\n  "email": "kabir.demo@example.invalid",\n  "role": "EMPLOYEE"\n}',
  },
  {
    label: 'PUT /api/users/1',
    method: 'PUT',
    endpoint: '/api/users/1',
    bodyText: '{\n  "name": "Aarav K. Updated",\n  "email": "aarav.updated@example.invalid",\n  "role": "ADMIN"\n}',
  },
  { label: 'DELETE /api/users/3', method: 'DELETE', endpoint: '/api/users/3', bodyText: '' },
];

export function ApiExplorer() {
  const [users, setUsers] = useState<DemoUserRecord[]>(INITIAL_DEMO_USERS);
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [endpoint, setEndpoint] = useState('/api/users');
  const [queryRole, setQueryRole] = useState('');
  const [authHeader, setAuthHeader] = useState('Bearer DEMO_EDUCATIONAL_TOKEN');
  const [bodyText, setBodyText] = useState('');
  const [result, setResult] = useState<ApiExplorerResult>(() =>
    executeApiExplorerRequest(
      {
        method: 'GET',
        endpoint: '/api/users',
        headers: { authorization: 'Bearer DEMO_EDUCATIONAL_TOKEN' },
        bodyText: '',
      },
      INITIAL_DEMO_USERS
    )
  );

  const sendRequest = () => {
    const out = executeApiExplorerRequest(
      {
        method,
        endpoint,
        queryRole: queryRole.trim() || undefined,
        headers: {
          authorization: authHeader.trim() || undefined,
          contentType: 'application/json',
        },
        bodyText,
      },
      users
    );
    setResult(out);
    setUsers(out.nextUsers);
  };

  return (
    <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:p-5">
      {/* Honest Mode Disclosure Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#161719] bg-[#161719] px-3.5 py-2 text-[#f6f3ed]">
        <div>
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#ff865c] uppercase">
            SYS-03 // REST Gateway — Educational API Simulator
          </p>
          <p className="font-mono text-[10px] text-[#d6d1c7]">
            Simulated Responses Only (in-memory educational store) — does NOT hit deployed production services.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setUsers(INITIAL_DEMO_USERS);
            setResult(
              executeApiExplorerRequest(
                {
                  method: 'GET',
                  endpoint: '/api/users',
                  headers: { authorization: 'Bearer DEMO_EDUCATIONAL_TOKEN' },
                  bodyText: '',
                },
                INITIAL_DEMO_USERS
              )
            );
          }}
          className="inline-flex items-center gap-1 border border-[#f6f3ed]/40 px-2.5 py-1 font-mono text-[9px] text-[#f6f3ed] uppercase hover:border-[#d95427] hover:bg-[#d95427]"
        >
          <RotateCcw className="h-3 w-3" /> Reset Demo DB
        </button>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[9px] font-bold text-[#5a5751] uppercase">
          Sample Endpoints:
        </span>
        {PRESET_REQUESTS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setMethod(p.method);
              setEndpoint(p.endpoint);
              setQueryRole(p.queryRole ?? '');
              setBodyText(p.bodyText);
            }}
            className="border border-[#161719]/30 bg-[#fbf9f4] px-2 py-1 font-mono text-[10px] text-[#161719] hover:border-[#d95427] hover:text-[#d95427]"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Request Builder */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 border border-[#161719]/30 bg-[#f2eee6] p-3.5 lg:col-span-6">
          <p className="font-mono text-[10px] font-bold text-[#161719] uppercase">
            Request Configuration
          </p>

          <div className="grid grid-cols-12 gap-2">
            <select
              aria-label="HTTP Method"
              value={method}
              onChange={(e) => setMethod(e.target.value as HttpMethod)}
              className="col-span-3 border border-[#161719] bg-white px-2 py-1.5 font-mono text-xs font-bold text-[#d95427]"
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="text"
              aria-label="Endpoint URL"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              className="col-span-6 border border-[#161719] bg-white px-2.5 py-1.5 font-mono text-xs text-[#161719]"
            />
            <button
              type="button"
              onClick={sendRequest}
              className="col-span-3 inline-flex items-center justify-center gap-1 bg-[#d95427] px-2.5 py-1.5 font-mono text-[10px] font-bold text-white uppercase hover:bg-[#b8421b]"
            >
              <Send className="h-3 w-3" /> Send
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-mono text-[9px] text-[#5a5751]">
                Query Param `role` (optional GET)
              </label>
              <input
                type="text"
                value={queryRole}
                onChange={(e) => setQueryRole(e.target.value)}
                placeholder="ADMIN / EMPLOYEE"
                className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] text-[#5a5751]">
                Header `Authorization`
              </label>
              <input
                type="text"
                value={authHeader}
                onChange={(e) => setAuthHeader(e.target.value)}
                className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9px] text-[#5a5751]">
              JSON Request Body (used by POST / PUT / PATCH)
            </label>
            <textarea
              rows={4}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder='{"name":"Alex Demo","email":"alex@example.invalid","role":"EMPLOYEE"}'
              className="mt-0.5 w-full border border-[#161719]/35 bg-white p-2 font-mono text-[11px]"
            />
          </div>
        </div>

        {/* Simulated Response Viewer */}
        <div className="flex flex-col border border-[#161719]/30 bg-[#161719] text-[#f6f3ed] lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#f6f3ed]/15 px-3.5 py-2">
            <span className="font-mono text-[10px] font-bold text-[#ff865c] uppercase">
              Simulated HTTP Response
            </span>
            <span
              className={`px-2 py-0.5 font-mono text-[10px] font-bold ${
                result.statusCode < 300
                  ? 'bg-[#0f766e] text-white'
                  : 'bg-[#b91c1c] text-white'
              }`}
            >
              {result.statusCode} {result.statusText}
            </span>
          </div>
          <pre className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[#ece8e0]">
            {JSON.stringify(result.responseBody, null, 2)}
          </pre>
          <div className="border-t border-[#f6f3ed]/15 bg-[#202328] px-3 py-1.5 font-mono text-[9px] text-[#b4afa4]">
            Current Educational Demo Store Rows: {users.map((u) => `#${u.id}:${u.name}`).join(' · ')}
          </div>
        </div>
      </div>

      {/* Synchronized Animated Request Trace */}
      <RequestTrace steps={result.steps} title="REST Gateway Layer Execution Trace" />
    </div>
  );
}
