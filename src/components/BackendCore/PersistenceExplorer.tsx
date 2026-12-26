import { useState } from 'react';
import { ArrowRight, Table } from 'lucide-react';
import {
  PERSISTENCE_LAYERS,
  PERSISTENCE_TOPICS,
  SQL_DEMO_PRESETS,
} from '../../data/backendCore/persistenceTopics';
import { runSampleSqlPreset } from '../../simulation/persistenceFlow';
import { EvidencePill } from './JavaExplorer';
import { TransactionSimulator } from './TransactionSimulator';

export function PersistenceExplorer() {
  const [selectedTopicId, setSelectedTopicId] = useState(PERSISTENCE_TOPICS[0].id);
  const [selectedLayerId, setSelectedLayerId] = useState(PERSISTENCE_LAYERS[0].id);
  const [selectedPresetId, setSelectedPresetId] = useState(SQL_DEMO_PRESETS[0].id);

  const topic =
    PERSISTENCE_TOPICS.find((t) => t.id === selectedTopicId) ?? PERSISTENCE_TOPICS[0];
  const layer =
    PERSISTENCE_LAYERS.find((l) => l.id === selectedLayerId) ?? PERSISTENCE_LAYERS[0];
  const sqlPreset =
    SQL_DEMO_PRESETS.find((p) => p.id === selectedPresetId) ?? SQL_DEMO_PRESETS[0];
  const sqlResult = runSampleSqlPreset(sqlPreset.id);

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden lg:grid-cols-12">
      {/* Left: 13 Persistence Topics */}
      <div className="divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719] bg-[#f2eee6] lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3.5 py-2.5">
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#d95427] uppercase">
            SYS-05 // Persistence Engine (13 Topics)
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5a5751]">
            JPA, Hibernate ORM, ACID Transactions, PostgreSQL, MySQL & MongoDB
          </p>
        </div>

        {PERSISTENCE_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTopicId(t.id)}
            className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors ${
              t.id === topic.id
                ? 'border-l-4 border-l-[#d95427] bg-[#fbf9f4]'
                : 'hover:bg-[#eae5db]'
            }`}
          >
            <span className="font-display text-xs font-bold text-[#161719]">{t.title}</span>
            <EvidencePill tag={t.evidence} />
          </button>
        ))}
      </div>

      {/* Right Workspace */}
      <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:col-span-8 lg:p-5">
        {/* Selected Topic Excerpt */}
        <div className="border border-[#161719]/25 bg-[#fbf9f4] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#161719] uppercase">
              {topic.title}
            </h3>
            <EvidencePill tag={topic.evidence} />
          </div>
          <p className="mt-1 text-xs text-[#2b2a27]">{topic.summary}</p>
          <pre className="mt-2 overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {topic.codeExcerpt}
          </pre>
        </div>

        {/* Interactive Database Request Trace */}
        <div className="border border-[#161719] bg-[#f2eee6] p-3.5">
          <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-[#d95427] uppercase">
            Controller → Service → Repository → Hibernate/JPA → Database Trace
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {PERSISTENCE_LAYERS.map((l, idx) => (
              <div key={l.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedLayerId(l.id)}
                  className={`border px-2.5 py-1.5 font-mono text-[10px] font-bold ${
                    l.id === layer.id
                      ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                      : 'border-[#161719]/35 bg-[#fbf9f4] text-[#161719]'
                  }`}
                >
                  {l.name}
                </button>
                {idx < PERSISTENCE_LAYERS.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[#6d6960]" />
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 grid gap-3 border border-[#161719]/25 bg-[#fbf9f4] p-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="font-display text-xs font-bold text-[#161719]">{layer.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#2b2a27]">{layer.responsibility}</p>
            </div>
            <pre className="overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0] md:col-span-7">
              {layer.code}
            </pre>
          </div>
        </div>

        {/* Interactive Order ACID Transaction Simulator */}
        <TransactionSimulator />

        {/* Predefined SQL Demonstration (Sample Dataset Only) */}
        <div className="border border-[#161719] bg-[#fbf9f4] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/15 pb-2">
            <div className="flex items-center gap-1.5">
              <Table className="h-4 w-4 text-[#d95427]" />
              <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
                SQL Demonstration (Sample Educational Tables — Not Live DB)
              </h4>
            </div>
            <div className="flex flex-wrap gap-1">
              {SQL_DEMO_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPresetId(p.id)}
                  className={`border px-2 py-0.5 font-mono text-[9px] uppercase ${
                    p.id === sqlPreset.id
                      ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                      : 'border-[#161719]/30 bg-[#f2eee6]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <pre className="mt-2.5 overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {sqlPreset.sql}
          </pre>

          <div className="mt-2.5 overflow-x-auto border border-[#161719]/20">
            <table className="w-full text-left font-mono text-[10px]">
              <thead className="border-b border-[#161719]/20 bg-[#eae5db] uppercase">
                <tr>
                  {sqlResult.columns.map((col) => (
                    <th key={col} className="px-2.5 py-1.5 font-bold text-[#161719]">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#161719]/10 bg-white">
                {sqlResult.rows.map((row, idx) => (
                  <tr key={idx}>
                    {sqlResult.columns.map((col) => (
                      <td key={col} className="px-2.5 py-1.5 text-[#2b2a27]">
                        {String(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 font-mono text-[10px] text-[#5a5751]">
            <strong>Explanation:</strong> {sqlPreset.explanation}
          </p>
        </div>
      </div>
    </div>
  );
}
