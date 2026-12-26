import { ArrowUpRight, Shield, Users } from 'lucide-react';
import { LEADERSHIP_EXHIBITS } from '../../data/personalArchive';
import type { DestinationJumpTarget } from '../../types/personalArchive';

interface LeadershipPanelProps {
  activeExhibitId: 'lead-cosa' | 'lead-gdg';
  onSelectExhibit: (id: 'lead-cosa' | 'lead-gdg') => void;
  onNavigateDestination: (target: DestinationJumpTarget) => void;
}

export function LeadershipPanel({
  activeExhibitId,
  onSelectExhibit,
  onNavigateDestination,
}: LeadershipPanelProps) {
  const active =
    LEADERSHIP_EXHIBITS.find((l) => l.id === activeExhibitId) ??
    LEADERSHIP_EXHIBITS[0];

  return (
    <div className="grid gap-5 md:grid-cols-12">
      {/* Left Navigation Banner Stack */}
      <div className="space-y-3 md:col-span-4">
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#8d9baa] uppercase">
          Leadership Exhibits
        </p>
        {LEADERSHIP_EXHIBITS.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectExhibit(item.id)}
              className={`w-full border p-4 text-left transition-colors ${
                isSelected
                  ? 'border-[#E88745] bg-[#16212e]'
                  : 'border-[#273747] bg-[#121c27] hover:border-[#3e5872]'
              }`}
            >
              <span className="font-mono text-[9px] font-bold text-[#E88745] uppercase">
                Command Station {item.index}
              </span>
              <h3 className="font-display mt-1 text-base font-bold text-[#f3ebdb]">
                {item.role}
              </h3>
              <p className="mt-1 font-mono text-[10px] text-[#9bb0c7]">
                {item.organizationShort}
              </p>
            </button>
          );
        })}

        <div className="border border-[#273747] bg-[#101821] p-3 font-mono text-[9px] leading-relaxed text-[#78889a]">
          Presented strictly from verified student leadership records — no synthetic team sizes or event attendance metrics.
        </div>
      </div>

      {/* Right Main Leadership Command Board */}
      <div className="flex flex-col justify-between border border-[#273747] bg-[#141f2b] p-5 md:col-span-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273747] pb-3">
            <span className="inline-flex items-center gap-1.5 bg-[#E88745] px-2 py-0.5 font-mono text-[10px] font-bold text-[#101821] uppercase">
              <Users className="h-3 w-3" /> Verified Role · {active.role}
            </span>
            <span className="font-mono text-[10px] text-[#5cd0c3] uppercase">
              Student Community
            </span>
          </div>

          <div>
            <h3 className="font-display text-2xl font-bold text-[#f3ebdb]">
              {active.organization}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#D9C9A9]/90">
              {active.summary}
            </p>
          </div>

          <div className="border border-[#273747] bg-[#101821]/80 p-4">
            <h4 className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E88745] uppercase">
              <Shield className="h-3.5 w-3.5" /> Core Responsibilities
            </h4>
            <ul className="mt-3 divide-y divide-[#273747]">
              {active.responsibilities.map((resp, idx) => (
                <li
                  key={resp}
                  className="flex items-start gap-3 py-2.5 text-xs leading-relaxed text-[#D9C9A9]"
                >
                  <span className="font-mono text-[10px] text-[#E88745]">
                    0{idx + 1}
                  </span>
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#273747] pt-4">
          {active.destinations.map((dest) => (
            <button
              key={dest.label}
              type="button"
              onClick={() => onNavigateDestination(dest)}
              className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#16212e] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
            >
              <span>{dest.label}</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
