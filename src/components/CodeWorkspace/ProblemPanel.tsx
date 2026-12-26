import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
} from 'lucide-react';
import { DSA_CHALLENGES, type DSAChallenge } from '../../data/dsaChallenges';
import { PROFILE } from '../../data/profile';

interface ProblemPanelProps {
  challenge: DSAChallenge;
  onSelectChallenge: (id: string) => void;
  allSamplePassed: boolean;
}

export function ProblemPanel({
  challenge,
  onSelectChallenge,
  allSamplePassed,
}: ProblemPanelProps) {
  const [revealedHints, setRevealedHints] = useState<number[]>([]);
  const [showApproach, setShowApproach] = useState(false);
  const [showRegistry, setShowRegistry] = useState(false);

  const toggleHint = (idx: number) => {
    setRevealedHints((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="os-scroll-dark flex h-full flex-col justify-between overflow-y-auto bg-[#121c27] p-4 text-[#D9C9A9] sm:p-5">
      <div className="space-y-5">
        {/* Header & Challenge Switcher */}
        <div className="border-b border-[#273747] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
              <span className="bg-[#273747] px-1.5 py-0.5 font-semibold text-[#D9C9A9]">
                {challenge.number}
              </span>
              <span className="border border-[#E88745]/55 bg-[#E88745]/15 px-2 py-0.5 font-semibold text-[#E88745]">
                {challenge.difficulty}
              </span>
              <span className="text-[#8d9baa]">{challenge.topic}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowRegistry((s) => !s)}
              className="inline-flex items-center gap-1 border border-[#273747] bg-[#16212e] px-2 py-1 font-mono text-[9px] font-medium text-[#D9C9A9] uppercase hover:border-[#E88745]"
            >
              <span>Queue ({DSA_CHALLENGES.length})</span>
              {showRegistry ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>

          {showRegistry && (
            <div className="mt-3 divide-y divide-[#273747] border border-[#273747] bg-[#101821]">
              {DSA_CHALLENGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.ready}
                  onClick={() => {
                    onSelectChallenge(item.id);
                    setShowRegistry(false);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left font-mono text-[10px] ${
                    item.id === challenge.id
                      ? 'bg-[#E88745] font-semibold text-[#101821]'
                      : item.ready
                        ? 'text-[#D9C9A9] hover:bg-[#1a2836]'
                        : 'cursor-not-allowed text-[#6f7e8e] opacity-70'
                  }`}
                >
                  <span>
                    {item.number} · {item.title}
                  </span>
                  <span className="text-[9px] uppercase">
                    {item.ready ? item.difficulty : 'Upcoming'}
                  </span>
                </button>
              ))}
            </div>
          )}

          <h2 className="font-display mt-2.5 text-2xl font-bold tracking-tight text-[#D9C9A9]">
            {challenge.title}
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {challenge.relatedTopics.map((topic) => (
              <span
                key={topic}
                className="border border-[#273747] bg-[#16212e] px-2 py-0.5 font-mono text-[9px] text-[#9aa8b8] uppercase"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        {/* Problem Statement */}
        <section>
          <p className="text-sm leading-relaxed text-[#D9C9A9]/90">
            {challenge.statement}
          </p>

          <div className="mt-3 grid gap-2 border border-[#273747] bg-[#101821]/80 p-3 font-mono text-[10px]">
            <div>
              <span className="text-[#8d9baa] uppercase">Input: </span>
              <span className="text-[#D9C9A9]">{challenge.inputFormat}</span>
            </div>
            <div>
              <span className="text-[#8d9baa] uppercase">Output: </span>
              <span className="text-[#D9C9A9]">{challenge.outputFormat}</span>
            </div>
          </div>
        </section>

        {/* Sample Examples */}
        <section className="space-y-2.5">
          <h3 className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#8d9baa] uppercase">
            Sample Cases
          </h3>
          {challenge.examples.map((ex, idx) => (
            <div
              key={idx}
              className="border border-[#273747] bg-[#101821]/85 p-3 font-mono text-[11px]"
            >
              <p className="text-[9px] font-semibold text-[#E88745] uppercase">
                Example {idx + 1}
              </p>
              <p className="mt-1 text-[#D9C9A9]">
                <span className="text-[#8d9baa]">Input: </span>
                {ex.input}
              </p>
              <p className="mt-0.5 text-[#D9C9A9]">
                <span className="text-[#8d9baa]">Output: </span>
                {ex.output}
              </p>
              {ex.explanation && (
                <p className="mt-1 font-sans text-[11px] text-[#9aa8b8]">
                  {ex.explanation}
                </p>
              )}
            </div>
          ))}
        </section>

        {/* Constraints */}
        <section>
          <h3 className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#8d9baa] uppercase">
            Constraints
          </h3>
          <ul className="mt-2 space-y-1 font-mono text-[11px] text-[#b4c0cc]">
            {challenge.constraints.map((c) => (
              <li key={c}>• {c}</li>
            ))}
          </ul>
        </section>

        {/* Progressive Hints (Hidden until requested) */}
        <section className="space-y-2 border-t border-[#273747] pt-4">
          <h3 className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#8d9baa] uppercase">
            <Lightbulb className="h-3.5 w-3.5 text-[#E88745]" />
            <span>Hints (Optional)</span>
          </h3>
          {challenge.hints.map((hint, idx) => {
            const open = revealedHints.includes(idx);
            return (
              <div key={idx} className="border border-[#273747] bg-[#16212e]/70">
                <button
                  type="button"
                  onClick={() => toggleHint(idx)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left font-mono text-[10px] font-medium text-[#D9C9A9] uppercase"
                >
                  <span>Hint {idx + 1}</span>
                  <span>{open ? 'Hide' : 'Reveal'}</span>
                </button>
                {open && (
                  <p className="border-t border-[#273747] px-3 py-2 text-xs leading-relaxed text-[#b4c0cc]">
                    {hint}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        {/* Approach & Complexity Analysis */}
        <section className="border-t border-[#273747] pt-4">
          <button
            type="button"
            onClick={() => setShowApproach((s) => !s)}
            className={`flex w-full items-center justify-between border px-3 py-2 font-mono text-[10px] font-semibold uppercase transition-colors ${
              allSamplePassed
                ? 'border-[#5ea87d] bg-[#5ea87d]/15 text-[#8ad8a9]'
                : 'border-[#273747] bg-[#16212e] text-[#D9C9A9] hover:border-[#E88745]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              {allSamplePassed
                ? 'Approach & Complexity Explanation (Unlocked)'
                : 'Approach & Complexity Breakdown'}
            </span>
            <span>{showApproach ? 'Hide' : 'View'}</span>
          </button>

          {showApproach && (
            <div className="mt-2.5 space-y-3 border border-[#273747] bg-[#101821]/85 p-3.5 text-xs">
              <div>
                <p className="font-mono text-[10px] font-semibold text-[#8d9baa] uppercase">
                  1. {challenge.approach.bruteForce.title}
                </p>
                <p className="mt-1 text-[#b4c0cc]">
                  {challenge.approach.bruteForce.description}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#D9C9A9]">
                  Time: {challenge.approach.bruteForce.timeComplexity} · Space:{' '}
                  {challenge.approach.bruteForce.spaceComplexity}
                </p>
              </div>
              <div className="border-t border-[#273747] pt-2.5">
                <p className="font-mono text-[10px] font-semibold text-[#E88745] uppercase">
                  2. {challenge.approach.optimized.title}
                </p>
                <p className="mt-1 text-[#b4c0cc]">
                  {challenge.approach.optimized.description}
                </p>
                <p className="mt-1 text-[#b4c0cc]">
                  <strong className="text-[#D9C9A9]">Why it works: </strong>
                  {challenge.approach.optimized.whyItWorks}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#8ad8a9]">
                  Time: {challenge.approach.optimized.timeComplexity} · Space:{' '}
                  {challenge.approach.optimized.spaceComplexity}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Separate LeetCode Profiles Section (Never Merged) */}
      <footer className="mt-6 border-t border-[#273747] pt-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-[#8d9baa] uppercase">
            Sarthak LeetCode Profiles (Separate)
          </p>
          <a
            href={challenge.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[9px] text-[#E88745] uppercase hover:underline"
          >
            <span>Problem Link</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {PROFILE.leetcode.map((acc) => (
            <a
              key={acc.name}
              href={acc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border border-[#273747] bg-[#16212e] px-2.5 py-2 font-mono text-[10px] font-medium text-[#D9C9A9] transition-colors hover:border-[#E88745] hover:bg-[#1d2b3b] hover:text-[#E88745]"
            >
              <span className="truncate">{acc.name}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
