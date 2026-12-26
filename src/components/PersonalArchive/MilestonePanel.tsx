import { ArrowUpRight, Award, Box } from 'lucide-react';
import { MILESTONE_EXHIBITS } from '../../data/personalArchive';
import type { DestinationJumpTarget } from '../../types/personalArchive';

interface MilestonePanelProps {
  focusGroup: 'milestone-foundations' | 'milestone-systems';
  onNavigateDestination: (target: DestinationJumpTarget) => void;
}

export function MilestonePanel({
  focusGroup,
  onNavigateDestination,
}: MilestonePanelProps) {
  const ordered =
    focusGroup === 'milestone-systems'
      ? [...MILESTONE_EXHIBITS.slice(2), ...MILESTONE_EXHIBITS.slice(0, 2)]
      : MILESTONE_EXHIBITS;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273747] pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#E88745] uppercase">
            Sculptural Voxel Monoliths · Verified Achievements Only
          </p>
          <p className="mt-1 text-xs text-[#9bb0c7]">
            Abstract architectural monoliths represent verified milestones without inventing external certificates, scores, or statistics.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {ordered.map((ms) => (
          <article
            key={ms.id}
            className="flex flex-col justify-between border border-[#273747] bg-[#141f2b] p-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase">
                <span className="inline-flex items-center gap-1 bg-[#273747] px-2 py-0.5 font-bold text-[#D9C9A9]">
                  <Award className="h-3 w-3 text-[#E88745]" /> {ms.code} · {ms.category}
                </span>
                <span className="text-[#5cd0c3]">{ms.verifiedStatus}</span>
              </div>

              <h3 className="font-display mt-3 text-lg font-bold text-[#f3ebdb]">
                {ms.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#D9C9A9]/88">
                {ms.description}
              </p>

              <ul className="mt-3 space-y-1.5 border-t border-[#273747] pt-3">
                {ms.supportingFacts.map((fact) => (
                  <li
                    key={fact}
                    className="flex items-start gap-2 font-mono text-[10px] text-[#9bb0c7]"
                  >
                    <span className="text-[#E88745]">■</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 flex items-start gap-2 border border-[#273747] bg-[#101821] px-2.5 py-2 font-mono text-[9px] text-[#78889a]">
                <Box className="mt-0.5 h-3 w-3 shrink-0 text-[#E88745]" />
                <span>{ms.artifactNote}</span>
              </p>
            </div>

            {ms.destinations.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#273747] pt-3">
                {ms.destinations.map((dest) => (
                  <button
                    key={dest.label}
                    type="button"
                    onClick={() => onNavigateDestination(dest)}
                    className="inline-flex items-center gap-1 border border-[#E88745] bg-[#16212e] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
                  >
                    <span>{dest.label}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
