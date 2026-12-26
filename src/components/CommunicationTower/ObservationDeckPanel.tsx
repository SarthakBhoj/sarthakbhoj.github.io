import { CheckCircle2, Circle, Compass, Home, Navigation } from 'lucide-react';
import { LOCATIONS_BY_ID, type LocationId } from '../../world/data/locations';
import { useWorldStore } from '../../world/systems/useWorldStore';

const OBSERVATION_SECTORS: Array<{ id: LocationId; label: string }> = [
  { id: 'project-hangar', label: 'Project Hangar' },
  { id: 'backend-core', label: 'Backend Core' },
  { id: 'dsa-workstation', label: 'DSA Workstation' },
  { id: 'system-design-lab', label: 'System Design Laboratory' },
  { id: 'arcade-sector', label: 'Arcade Sector' },
  { id: 'personal-archive', label: 'Personal Archive' },
];

interface ObservationDeckPanelProps {
  onJumpToDestination: (id: LocationId) => void;
}

export function ObservationDeckPanel({ onJumpToDestination }: ObservationDeckPanelProps) {
  const discoveredLocations = useWorldStore((s) => s.discoveredLocations);
  const directAccessMode = useWorldStore((s) => s.directAccessMode);

  const discoveredCount = OBSERVATION_SECTORS.filter((s) =>
    discoveredLocations.includes(s.id)
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 border-b border-[#273747] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#E88745] uppercase">
            Station 06 // Observation Deck Overlook (+1.5m Mezzanine)
          </p>
          <h3 className="font-display mt-1 text-2xl font-bold text-[#f3ebdb]">
            World Discovery Telemetry
          </h3>
          <p className="mt-1 font-mono text-xs text-[#9bb0c7]">
            Actual exploration status tracked in browser state —{' '}
            <span className="font-bold text-[#E88745]">
              {discoveredCount} / {OBSERVATION_SECTORS.length}
            </span>{' '}
            content sectors discovered.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onJumpToDestination('central-hub')}
          className="inline-flex shrink-0 items-center gap-2 border border-[#E88745] bg-[#E88745] px-4 py-2 font-mono text-xs font-bold text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Return to Engineering Hub</span>
        </button>
      </div>

      {/* Live Destination Checklist */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {OBSERVATION_SECTORS.map((sec) => {
          const meta = LOCATIONS_BY_ID[sec.id];
          const discovered = discoveredLocations.includes(sec.id);
          const canJump = discovered || directAccessMode;

          return (
            <div
              key={sec.id}
              className={`flex flex-col justify-between border p-4 ${
                discovered
                  ? 'border-[#5cd0c3]/55 bg-[#14202b]'
                  : 'border-[#273747] bg-[#111922]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase">
                  <span className="bg-[#203042] px-1.5 py-0.5 font-bold text-[#D9C9A9]">
                    Sector {meta.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      discovered ? 'text-[#5cd0c3]' : 'text-[#6d7e8f]'
                    }`}
                  >
                    {discovered ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Discovered
                      </>
                    ) : (
                      <>
                        <Circle className="h-3 w-3" /> Undiscovered
                      </>
                    )}
                  </span>
                </div>

                <h4 className="font-display mt-2.5 text-base font-bold text-[#f3ebdb]">
                  {sec.label}
                </h4>
                <p className="mt-1 font-mono text-[10px] text-[#8d9baa]">
                  {meta.districtName}
                </p>
              </div>

              <div className="mt-3 border-t border-[#273747] pt-3">
                {canJump ? (
                  <button
                    type="button"
                    onClick={() => onJumpToDestination(sec.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 border border-[#E88745] bg-[#E88745]/12 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
                  >
                    <Navigation className="h-3 w-3" />
                    <span>{discovered ? 'Travel Here' : 'Direct Jump'}</span>
                  </button>
                ) : (
                  <p className="font-mono text-[9px] text-[#6d7e8f] uppercase">
                    Locate on World Map (`M`) or enable Direct Access to teleport.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="flex items-center gap-2 border border-[#273747] bg-[#101821] px-3.5 py-2.5 font-mono text-[10px] text-[#8d9baa]">
        <Compass className="h-3.5 w-3.5 shrink-0 text-[#E88745]" />
        <span>
          Telemetry reflects real local discovery progress only — no synthetic exploration scores or fabricated percentages are shown.
        </span>
      </p>
    </div>
  );
}
