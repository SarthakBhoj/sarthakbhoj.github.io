import { useEffect, useState } from 'react';
import {
  Compass,
  FileText,
  GitBranch,
  Home,
  Linkedin,
  LogOut,
  Mail,
  Terminal,
  X,
} from 'lucide-react';
import type { LocationId } from '../../world/data/locations';
import type { TowerStationId } from '../../world/destinations/CommunicationTower/TowerCollisions';
import { useWorldStore } from '../../world/systems/useWorldStore';
import { ContactConsolePanel } from './ContactConsolePanel';
import { GitHubUplinkPanel } from './GitHubUplinkPanel';
import { LeetCodePanel } from './LeetCodePanel';
import { LinkedInPanel } from './LinkedInPanel';
import { ObservationDeckPanel } from './ObservationDeckPanel';
import { ResumeTerminalPanel } from './ResumeTerminalPanel';

interface CommunicationTowerAppProps {
  initialStationId: TowerStationId;
  mode?: 'tower-console' | 'recruiter-quick-access';
  onClose: () => void;
}

const TABS: Array<{
  id: TowerStationId;
  code: string;
  label: string;
  icon: typeof FileText;
}> = [
  { id: 'resume', code: '01', label: 'Resume Terminal', icon: FileText },
  { id: 'github', code: '02', label: 'GitHub Uplink', icon: GitBranch },
  { id: 'linkedin', code: '03', label: 'LinkedIn', icon: Linkedin },
  { id: 'leetcode', code: '04', label: 'LeetCode Terminal', icon: Terminal },
  { id: 'contact', code: '05', label: 'Direct Contact', icon: Mail },
  { id: 'observation', code: '06', label: 'Observation Deck', icon: Compass },
];

export function CommunicationTowerApp({
  initialStationId,
  mode = 'tower-console',
  onClose,
}: CommunicationTowerAppProps) {
  const [activeTab, setActiveTab] = useState<TowerStationId>(initialStationId);
  const jumpFromTower = useWorldStore((s) => s.jumpFromTower);

  useEffect(() => {
    setActiveTab(initialStationId);
  }, [initialStationId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea') {
          e.preventDefault();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleJumpToDestination = (id: LocationId) => {
    jumpFromTower(id);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#090f16]/90 p-2 backdrop-blur-xs sm:p-5"
      onKeyDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-label="Communication Tower Console"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#E88745]/75 bg-[#101821] text-[#D9C9A9] shadow-[0_28px_72px_rgba(0,0,0,0.75)]">
        {/* Console Masthead */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#273747] bg-[#141e29] px-5 py-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
              <span className="bg-[#E88745] px-1.5 py-0.5 font-bold text-[#101821]">
                SECTOR 07 // COMMUNICATION TOWER
              </span>
              <span className="text-[#9bb0c7]">
                {mode === 'recruiter-quick-access'
                  ? 'Recruiter Quick Access Mode'
                  : 'Tower Station Interface'}
              </span>
            </div>
            <h2 className="font-display mt-1 text-xl font-bold text-[#f3ebdb] sm:text-2xl">
              {TABS.find((t) => t.id === activeTab)?.label ?? 'Communication Console'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleJumpToDestination('central-hub')}
              className="inline-flex items-center gap-1.5 border border-[#273747] bg-[#16212e] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Hub (00)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-3 py-1.5 font-mono text-[10px] font-bold text-[#101821] uppercase hover:bg-[#f2985c]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{mode === 'recruiter-quick-access' ? 'Close' : 'Exit Console'}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Station Switcher */}
        <nav className="flex overflow-x-auto border-b border-[#273747] bg-[#0c131b]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 border-r border-[#273747] px-4 py-2.5 text-left font-mono transition-colors ${
                  active
                    ? 'bg-[#16212e] text-[#E88745] shadow-[inset_0_-2px_0_#E88745]'
                    : 'text-[#8d9baa] hover:bg-[#131d28] hover:text-[#D9C9A9]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>
                  <span className="block text-[8px] opacity-75">{tab.code}</span>
                  <span className="block text-[10px] font-semibold uppercase">
                    {tab.label}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active Console Viewport */}
        <div className="os-scroll-dark flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === 'resume' && <ResumeTerminalPanel />}
          {activeTab === 'github' && <GitHubUplinkPanel />}
          {activeTab === 'linkedin' && <LinkedInPanel />}
          {activeTab === 'leetcode' && <LeetCodePanel />}
          {activeTab === 'contact' && <ContactConsolePanel />}
          {activeTab === 'observation' && (
            <ObservationDeckPanel onJumpToDestination={handleJumpToDestination} />
          )}
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#273747] bg-[#0c131b] px-5 py-2 font-mono text-[9px] text-[#78889a] uppercase">
          <span>Verified Public Contact &amp; Developer Profiles</span>
          <span>[Esc] Return to World</span>
        </footer>
      </div>
    </div>
  );
}
