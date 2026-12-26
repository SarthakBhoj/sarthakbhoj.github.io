import { useEffect, useState } from 'react';
import { CheckCircle2, Database, Play, RotateCcw, XCircle } from 'lucide-react';
import { simulateOrderTransaction } from '../../simulation/persistenceFlow';

export function TransactionSimulator() {
  const [quantity, setQuantity] = useState(2);
  const [injectFailure, setInjectFailure] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const txResult = simulateOrderTransaction(quantity, injectFailure);

  useEffect(() => {
    setActiveStepIdx(0);
    setPlaying(false);
  }, [quantity, injectFailure]);

  useEffect(() => {
    if (!playing) return;
    if (activeStepIdx >= txResult.steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStepIdx((i) => Math.min(txResult.steps.length - 1, i + 1));
    }, 800);
    return () => window.clearTimeout(timer);
  }, [playing, activeStepIdx, txResult.steps.length]);

  const currentStep = txResult.steps[activeStepIdx] ?? txResult.steps[0];

  return (
    <div className="border-2 border-[#161719] bg-[#f2eee6] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#d95427]" />
          <div>
            <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
              ACID Order Transaction Simulator (`@Transactional`)
            </h4>
            <p className="font-mono text-[9px] text-[#5a5751]">
              Applies strictly within ONE shared relational DB — NOT automatically across separate microservices.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 font-mono text-[10px]">
            Qty:
            <input
              type="number"
              min={1}
              max={20}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-14 border border-[#161719]/40 bg-white px-1.5 py-0.5 font-mono text-xs"
            />
          </label>
          <button
            type="button"
            onClick={() => setInjectFailure((v) => !v)}
            className={`border px-2 py-1 font-mono text-[9px] font-bold uppercase ${
              injectFailure
                ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                : 'border-[#161719]/35 bg-[#fbf9f4] text-[#161719]'
            }`}
          >
            {injectFailure ? 'Fault: ON (Rollback)' : 'Inject Failure'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveStepIdx(0);
              setPlaying(true);
            }}
            className="inline-flex items-center gap-1 bg-[#161719] px-2.5 py-1 font-mono text-[9px] font-bold text-[#f6f3ed] uppercase hover:bg-[#d95427]"
          >
            <Play className="h-3 w-3" /> Run TX
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveStepIdx(0);
            }}
            className="border border-[#161719]/35 bg-[#fbf9f4] p-1"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* 4 Transaction Stages */}
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        {txResult.steps.map((st, idx) => {
          const active = idx === activeStepIdx;
          const rolled = st.status === 'ROLLED_BACK';
          return (
            <button
              key={st.step}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveStepIdx(idx);
              }}
              className={`border p-2.5 text-left transition-colors ${
                active
                  ? rolled
                    ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                    : 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                  : rolled
                    ? 'border-[#b91c1c]/50 bg-[#b91c1c]/10 text-[#b91c1c]'
                    : 'border-[#161719]/30 bg-[#fbf9f4] text-[#161719]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[9px]">
                <span>STEP 0{st.step}</span>
                {rolled ? (
                  <XCircle className="h-3 w-3" />
                ) : (
                  <CheckCircle2 className="h-3 w-3 text-[#0f766e]" />
                )}
              </div>
              <p className="mt-1 font-display text-[11px] font-bold leading-snug">
                {st.title}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid gap-3 border border-[#161719]/25 bg-[#fbf9f4] p-3 md:grid-cols-12">
        <div className="space-y-1.5 font-mono text-[10px] md:col-span-6">
          <p className="font-bold text-[#161719]">
            Orders Table: <span className="font-normal text-[#4a4741]">{currentStep.orderTableSnapshot}</span>
          </p>
          <p className="font-bold text-[#161719]">
            Inventory Table: <span className="font-normal text-[#4a4741]">{currentStep.inventorySnapshot}</span>
          </p>
          <p className="pt-1 font-sans text-xs text-[#2b2a27]">{currentStep.note}</p>
        </div>
        <div className="flex flex-col justify-between gap-2 md:col-span-6">
          <pre className="overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0]">
            {currentStep.sqlAction}
          </pre>
          <div
            className={`border px-2.5 py-1.5 font-mono text-[10px] font-bold ${
              txResult.outcome === 'COMMITTED'
                ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e]'
                : 'border-[#b91c1c] bg-[#b91c1c]/10 text-[#b91c1c]'
            }`}
          >
            {txResult.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
