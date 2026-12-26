import { useEffect, useState } from 'react';
import {
  Award,
  Clock,
  Feather,
  GraduationCap,
  LogOut,
  Users,
  X,
} from 'lucide-react';
import { ARCHIVE_HEADER } from '../../data/personalArchive';
import type {
  DestinationJumpTarget,
  ExhibitionAreaId,
} from '../../types/personalArchive';
import {
  ARCHIVE_EXHIBITS_BY_ID,
} from '../../world/destinations/PersonalArchive/ArchiveCollisions';
import { useWorldStore } from '../../world/systems/useWorldStore';
import { BeyondPanel } from './BeyondPanel';
import { EducationPanel } from './EducationPanel';
import { LeadershipPanel } from './LeadershipPanel';
import { MilestonePanel } from './MilestonePanel';
import { TimelinePanel } from './TimelinePanel';

interface ExhibitPanelProps {
  initialExhibitId: string;
  initialTimelineStageId?: string | null;
  onCloseExhibit: () => void;
}

const AREA_TABS: Array<{
  id: ExhibitionAreaId;
  code: string;
  label: string;
  chapter: string;
  defaultExhibitId: string;
  icon: typeof GraduationCap;
}> = [
  {
    id: 'education-hall',
    code: '01',
    label: 'Education Hall',
    chapter: 'WHERE I STARTED',
    defaultExhibitId: 'edu-karad',
    icon: GraduationCap,
  },
  {
    id: 'leadership-wing',
    code: '02',
    label: 'Leadership Wing',
    chapter: 'HOW I GREW',
    defaultExhibitId: 'lead-cosa',
    icon: Users,
  },
  {
    id: 'engineering-timeline',
    code: '03',
    label: 'Engineering Timeline',
    chapter: 'WHAT I EXPLORED',
    defaultExhibitId: 'timeline-walkway',
    icon: Clock,
  },
  {
    id: 'milestone-gallery',
    code: '04',
    label: 'Milestone Gallery',
    chapter: 'WHAT I BUILT',
    defaultExhibitId: 'milestone-foundations',
    icon: Award,
  },
  {
    id: 'beyond-the-code',
    code: '05',
    label: 'Beyond the Code',
    chapter: 'WHO I AM',
    defaultExhibitId: 'beyond-hearth',
    icon: Feather,
  },
];

export function ExhibitPanel({
  initialExhibitId,
  initialTimelineStageId,
  onCloseExhibit,
}: ExhibitPanelProps) {
  const [exhibitId, setExhibitId] = useState(initialExhibitId);

  const jumpFromArchive = useWorldStore((s) => s.jumpFromArchive);

  useEffect(() => {
    setExhibitId(initialExhibitId);
  }, [initialExhibitId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onCloseExhibit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCloseExhibit]);

  const exhibit =
    ARCHIVE_EXHIBITS_BY_ID[exhibitId] ?? ARCHIVE_EXHIBITS_BY_ID['edu-karad'];

  const handleNavigateDestination = (target: DestinationJumpTarget) => {
    if (target.kind === 'external') {
      window.open(target.url, '_blank', 'noopener,noreferrer');
      return;
    }
    jumpFromArchive(target.locationId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1017]/88 p-3 backdrop-blur-xs sm:p-6"
      onKeyDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-label={`${exhibit.areaLabel} — ${exhibit.title}`}
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden border border-[#E88745]/75 bg-[#101821] text-[#D9C9A9] shadow-[0_28px_72px_rgba(0,0,0,0.72)]">
        {/* Museum Exhibition Masthead */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#273747] bg-[#141e29] px-5 py-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
              <span className="bg-[#E88745] px-1.5 py-0.5 font-bold text-[#101821]">
                {ARCHIVE_HEADER.title}
              </span>
              <span className="text-[#E88745]">{exhibit.chapterBanner}</span>
              <span className="text-[#78889a]">·</span>
              <span className="text-[#9bb0c7]">{exhibit.code}</span>
            </div>
            <h2 className="font-display mt-1 text-xl font-bold text-[#f3ebdb] sm:text-2xl">
              {exhibit.title}
            </h2>
            <p className="font-mono text-[10px] text-[#9bb0c7]">{exhibit.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onCloseExhibit}
            className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#16212e] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#D9C9A9] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Resume Museum</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </header>

        {/* Five Exhibition Hall Navigator */}
        <nav className="flex overflow-x-auto border-b border-[#273747] bg-[#0d141d]">
          {AREA_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = exhibit.area === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setExhibitId(tab.defaultExhibitId)}
                className={`flex shrink-0 items-center gap-2 border-r border-[#273747] px-4 py-2.5 text-left font-mono transition-colors ${
                  active
                    ? 'bg-[#16212e] text-[#E88745] shadow-[inset_0_-2px_0_#E88745]'
                    : 'text-[#8d9baa] hover:bg-[#131d28] hover:text-[#D9C9A9]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>
                  <span className="block text-[8px] opacity-75 uppercase">
                    {tab.code} · {tab.chapter}
                  </span>
                  <span className="block text-[10px] font-semibold uppercase">
                    {tab.label}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Exhibition Content Viewport (Specialized layout per exhibition type) */}
        <div className="os-scroll-dark flex-1 overflow-y-auto p-5 sm:p-6">
          {exhibit.area === 'education-hall' && (
            <EducationPanel
              activeExhibitId={
                exhibit.id === 'edu-rscoe' ? 'edu-rscoe' : 'edu-karad'
              }
              onSelectExhibit={(id) => setExhibitId(id)}
              onNavigateDestination={handleNavigateDestination}
            />
          )}

          {exhibit.area === 'leadership-wing' && (
            <LeadershipPanel
              activeExhibitId={
                exhibit.id === 'lead-gdg' ? 'lead-gdg' : 'lead-cosa'
              }
              onSelectExhibit={(id) => setExhibitId(id)}
              onNavigateDestination={handleNavigateDestination}
            />
          )}

          {exhibit.area === 'engineering-timeline' && (
            <TimelinePanel
              initialStageId={initialTimelineStageId}
              onNavigateDestination={handleNavigateDestination}
            />
          )}

          {exhibit.area === 'milestone-gallery' && (
            <MilestonePanel
              focusGroup={
                exhibit.id === 'milestone-systems'
                  ? 'milestone-systems'
                  : 'milestone-foundations'
              }
              onNavigateDestination={handleNavigateDestination}
            />
          )}

          {exhibit.area === 'beyond-the-code' && <BeyondPanel />}
        </div>

        {/* Footer Sequence Indicator */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#273747] bg-[#0d141d] px-5 py-2 font-mono text-[9px] text-[#78889a] uppercase">
          <span>
            Narrative Sequence: {ARCHIVE_HEADER.narrativeSequence.join(' → ')}
          </span>
          <span>[Esc] Close & Return to First-Person Exploration</span>
        </footer>
      </div>
    </div>
  );
}
