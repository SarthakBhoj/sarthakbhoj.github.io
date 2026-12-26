import { ArrowUpRight, GraduationCap, MapPin } from 'lucide-react';
import { EDUCATION_EXHIBITS } from '../../data/personalArchive';
import type { DestinationJumpTarget } from '../../types/personalArchive';

interface EducationPanelProps {
  activeExhibitId: 'edu-karad' | 'edu-rscoe';
  onSelectExhibit: (id: 'edu-karad' | 'edu-rscoe') => void;
  onNavigateDestination: (target: DestinationJumpTarget) => void;
}

export function EducationPanel({
  activeExhibitId,
  onSelectExhibit,
  onNavigateDestination,
}: EducationPanelProps) {
  const entry =
    EDUCATION_EXHIBITS.find((e) => e.id === activeExhibitId) ?? EDUCATION_EXHIBITS[0];

  return (
    <div className="space-y-6">
      {/* Connected Two-Stage Academic Progression Switcher */}
      <div className="grid gap-3 md:grid-cols-2">
        {EDUCATION_EXHIBITS.map((edu) => {
          const selected = edu.id === entry.id;
          return (
            <button
              key={edu.id}
              type="button"
              onClick={() => onSelectExhibit(edu.id)}
              className={`flex flex-col border p-4 text-left transition-colors ${
                selected
                  ? 'border-[#E88745] bg-[#16212e]'
                  : 'border-[#273747] bg-[#121c27] hover:border-[#3e5872]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2 font-mono text-[10px] uppercase">
                <span className="text-[#E88745]">
                  Stage {edu.index} · {edu.stageLabel}
                </span>
                <span
                  className={`border px-1.5 py-0.5 text-[9px] font-semibold ${
                    edu.status === 'Completed'
                      ? 'border-[#5cd0c3]/50 bg-[#5cd0c3]/10 text-[#5cd0c3]'
                      : 'border-[#E88745]/50 bg-[#E88745]/10 text-[#E88745]'
                  }`}
                >
                  {edu.status}
                </span>
              </div>
              <p className="font-display mt-2 text-base font-bold text-[#f3ebdb]">
                {edu.institution}
              </p>
              <p className="mt-0.5 text-xs text-[#9bb0c7]">{edu.qualification}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Institution Dossier */}
      <div className="grid gap-6 border border-[#273747] bg-[#141f2b] p-5 md:grid-cols-12">
        <div className="space-y-4 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
            <span className="inline-flex items-center gap-1 bg-[#E88745] px-2 py-0.5 font-bold text-[#101821]">
              <GraduationCap className="h-3 w-3" /> {entry.status}
            </span>
            <span className="inline-flex items-center gap-1 text-[#9bb0c7]">
              <MapPin className="h-3 w-3 text-[#E88745]" /> {entry.location}
            </span>
          </div>

          <div>
            <h3 className="font-display text-2xl font-bold text-[#f3ebdb]">
              {entry.institution}
            </h3>
            <p className="mt-1 font-mono text-xs text-[#E88745]">
              {entry.qualification}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#D9C9A9]/90">
            {entry.summary}
          </p>

          <p className="border-l-2 border-[#E88745] bg-[#101821]/80 px-3 py-2 font-mono text-[11px] leading-relaxed text-[#a6bad0]">
            {entry.linkedNote}
          </p>
        </div>

        <aside className="flex flex-col justify-between space-y-4 border-t border-[#273747] pt-4 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-5">
          <div>
            <h4 className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#8d9baa] uppercase">
              Verified Focus Areas
            </h4>
            <ul className="mt-3 space-y-2.5">
              {entry.keyFocus.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D9C9A9]"
                >
                  <span className="font-mono text-[10px] text-[#E88745]">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-mono text-[9px] text-[#78889a]">
              Verified records only · No unverified admission dates or grades are fabricated.
            </p>
          </div>

          <div className="space-y-2 border-t border-[#273747] pt-3">
            <p className="font-mono text-[9px] tracking-[0.16em] text-[#8d9baa] uppercase">
              Connected Sarthak.OS Destinations
            </p>
            <div className="flex flex-wrap gap-2">
              {entry.destinations.map((dest) => (
                <button
                  key={dest.label}
                  type="button"
                  onClick={() => onNavigateDestination(dest)}
                  className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745]/12 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
                >
                  <span>{dest.label}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
