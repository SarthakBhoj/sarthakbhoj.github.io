import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Compass, Lock, LocateFixed, Navigation, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  LOCATIONS_BY_ID,
  WORLD_LOCATIONS,
  type LocationId,
} from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import {
  MAP_HALF_EXTENT,
  VOXEL_TREES,
  WATER_CHANNEL_POINTS,
  WORLD_BRIDGES,
  WORLD_DISTRICTS,
  WORLD_ROADS,
} from '../voxel/VoxelWorldData';

const SVG_SIZE = 520;
const SCALE = SVG_SIZE / (MAP_HALF_EXTENT * 2);

function toMap(x: number, z: number): [number, number] {
  return [SVG_SIZE / 2 + x * SCALE, SVG_SIZE / 2 + z * SCALE];
}

function getDirectionCue(
  px: number,
  pz: number,
  tx: number,
  tz: number
): { dist: number; bearing: string } {
  const dx = tx - px;
  const dz = tz - pz;
  const dist = Math.round(Math.hypot(dx, dz));
  const deg = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  const dirs = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
  const bearing = dirs[Math.round(deg / 45) % 8];
  return { dist, bearing };
}

function LandmarkIcon({ id, active, discovered }: { id: LocationId; active: boolean; discovered: boolean }) {
  const fill = active ? '#E88745' : discovered ? '#D9C9A9' : '#273747';
  const stroke = active ? '#f6f3ed' : discovered ? '#101821' : '#536c87';
  switch (id) {
    case 'central-hub':
      return <polygon points="0,-10 10,0 0,10 -10,0" fill={fill} stroke={stroke} strokeWidth="1.5" />;
    case 'project-hangar':
      return <rect x="-11" y="-8" width="22" height="16" fill={fill} stroke={stroke} strokeWidth="1.5" />;
    case 'backend-core':
      return (
        <g>
          <rect x="-9" y="-9" width="18" height="18" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <rect x="-4" y="-4" width="8" height="8" fill="#E88745" />
        </g>
      );
    case 'system-design-lab':
      return <polygon points="-9,-9 9,-9 12,5 0,11 -12,5" fill={fill} stroke={stroke} strokeWidth="1.5" />;
    case 'communication-tower':
      return (
        <g>
          <circle r="10" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <circle r="4" fill="#E88745" />
        </g>
      );
    case 'arcade-sector':
      return <rect x="-9" y="-10" width="18" height="20" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" />;
    case 'personal-archive':
      return <polygon points="-10,9 -10,-4 0,-11 10,-4 10,9" fill={fill} stroke={stroke} strokeWidth="1.5" />;
    default:
      return <rect x="-9" y="-9" width="18" height="18" fill={fill} stroke={stroke} strokeWidth="1.5" />;
  }
}

export function WorldMap() {
  const prefersReducedMotion = useReducedMotion();
  const mapOpen = useWorldStore((s) => s.mapOpen);
  const discoveredLocations = useWorldStore((s) => s.discoveredLocations);
  const currentLocationId = useWorldStore((s) => s.currentLocationId);
  const sceneArea = useWorldStore((s) => s.sceneArea);
  const playerPosition = useWorldStore((s) => s.playerPosition);
  const playerYaw = useWorldStore((s) => s.playerYaw);
  const directAccessMode = useWorldStore((s) => s.directAccessMode);

  const setMapOpen = useWorldStore((s) => s.setMapOpen);
  const toggleDirectAccess = useWorldStore((s) => s.toggleDirectAccess);
  const fastTravelTo = useWorldStore((s) => s.fastTravelTo);
  const enterHangar = useWorldStore((s) => s.enterHangar);
  const exitHangar = useWorldStore((s) => s.exitHangar);
  const enterWorkstation = useWorldStore((s) => s.enterWorkstation);
  const exitWorkstation = useWorldStore((s) => s.exitWorkstation);
  const enterSysDesignLab = useWorldStore((s) => s.enterSysDesignLab);
  const exitSysDesignLab = useWorldStore((s) => s.exitSysDesignLab);
  const enterBackendCore = useWorldStore((s) => s.enterBackendCore);
  const exitBackendCore = useWorldStore((s) => s.exitBackendCore);
  const enterArcadeSector = useWorldStore((s) => s.enterArcadeSector);
  const exitArcadeSector = useWorldStore((s) => s.exitArcadeSector);
  const enterPersonalArchive = useWorldStore((s) => s.enterPersonalArchive);
  const exitPersonalArchive = useWorldStore((s) => s.exitPersonalArchive);
  const enterCommunicationTower = useWorldStore((s) => s.enterCommunicationTower);
  const exitCommunicationTower = useWorldStore((s) => s.exitCommunicationTower);

  const [selectedId, setSelectedId] = useState<LocationId>('project-hangar');
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  const selected = LOCATIONS_BY_ID[selectedId];
  const isSelectedDiscovered = discoveredLocations.includes(selected.id);
  const canTravel = isSelectedDiscovered || selected.isSpawnHub || directAccessMode;

  const mapPlayerPos =
    sceneArea === 'hangar'
      ? LOCATIONS_BY_ID['project-hangar'].position
      : sceneArea === 'backend'
        ? LOCATIONS_BY_ID['backend-core'].position
        : sceneArea === 'workstation'
          ? LOCATIONS_BY_ID['dsa-workstation'].position
          : sceneArea === 'sysdesign'
            ? LOCATIONS_BY_ID['system-design-lab'].position
            : sceneArea === 'arcade'
              ? LOCATIONS_BY_ID['arcade-sector'].position
              : sceneArea === 'archive'
                ? LOCATIONS_BY_ID['personal-archive'].position
                : sceneArea === 'tower'
                  ? LOCATIONS_BY_ID['communication-tower'].position
                  : playerPosition;
  const [px, py] = toMap(mapPlayerPos[0], mapPlayerPos[2]);
  const arrowDeg = (-playerYaw * 180) / Math.PI;
  const cue = getDirectionCue(mapPlayerPos[0], mapPlayerPos[2], selected.position[0], selected.position[2]);

  const waterPath = WATER_CHANNEL_POINTS.map(([wx, wz], idx) => {
    const [mx, my] = toMap(wx, wz);
    return `${idx === 0 ? 'M' : 'L'}${mx.toFixed(1)},${my.toFixed(1)}`;
  }).join(' ');

  const focusOnPlayer = () => {
    setZoom(1.45);
    setPan({ x: (SVG_SIZE / 2 - px) * 0.85, y: (SVG_SIZE / 2 - py) * 0.85 });
  };

  return (
    <AnimatePresence>
      {mapOpen && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080d12]/84 p-3 backdrop-blur-xs md:p-5"
          onClick={() => setMapOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Dark Voxel Cartographic World Map"
            className="flex max-h-[93vh] w-full max-w-5xl flex-col overflow-hidden border border-[#273747] bg-[#101821] text-[#D9C9A9] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
          >
            {/* Header */}
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#273747] bg-[#15202c] px-5 py-3">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#E88745] uppercase">
                  Voxel World Atlas // 1:1 Spatial Telemetry
                </p>
                <h2 className="font-display text-lg font-bold text-[#f3ebdb]">
                  Midnight Archipelago &amp; Districts
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleDirectAccess}
                  className={`border px-3 py-1.5 font-mono text-[10px] font-medium uppercase transition-colors ${
                    directAccessMode
                      ? 'border-[#E88745] bg-[#E88745] text-[#101821] font-bold'
                      : 'border-[#3a4f66] bg-[#101821] text-[#D9C9A9] hover:border-[#E88745]'
                  }`}
                >
                  {directAccessMode ? 'Direct Access: ON' : 'Direct Access'}
                </button>
                <button
                  type="button"
                  onClick={() => setMapOpen(false)}
                  aria-label="Close map"
                  className="flex h-8 w-8 items-center justify-center border border-[#3a4f66] bg-[#101821] text-[#D9C9A9] hover:border-[#E88745] hover:text-[#E88745]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="grid flex-1 overflow-y-auto md:grid-cols-12">
              {/* Interactive Pan/Zoom Adventure Map */}
              <div className="relative flex flex-col items-center justify-between border-b border-[#273747] bg-[#0b1118] p-3 md:col-span-7 md:border-r md:border-b-0">
                {/* Zoom / Pan Toolbar */}
                <div className="z-10 flex w-full items-center justify-between gap-2 pb-2">
                  <span className="font-mono text-[9px] text-[#8ba1b8] uppercase">
                    Drag to pan · Scroll or +/- to zoom ({Math.round(zoom * 100)}%)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(2.4, z + 0.25))}
                      title="Zoom in"
                      className="border border-[#273747] bg-[#15202c] p-1 text-[#D9C9A9] hover:border-[#E88745]"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.85, z - 0.25))}
                      title="Zoom out"
                      className="border border-[#273747] bg-[#15202c] p-1 text-[#D9C9A9] hover:border-[#E88745]"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={focusOnPlayer}
                      title="Center on player"
                      className="border border-[#273747] bg-[#15202c] p-1 text-[#E88745] hover:border-[#E88745]"
                    >
                      <LocateFixed className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1);
                        setPan({ x: 0, y: 0 });
                      }}
                      title="Reset view"
                      className="border border-[#273747] bg-[#15202c] p-1 text-[#D9C9A9] hover:border-[#E88745]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  className="relative w-full max-w-[490px] cursor-grab overflow-hidden border border-[#273747] bg-[#0e151d] active:cursor-grabbing"
                  onWheel={(e) => {
                    e.preventDefault();
                    setZoom((z) =>
                      Math.max(0.85, Math.min(2.4, z + (e.deltaY < 0 ? 0.15 : -0.15)))
                    );
                  }}
                  onMouseDown={(e) => {
                    dragRef.current = { active: true, x: e.clientX - pan.x, y: e.clientY - pan.y };
                  }}
                  onMouseMove={(e) => {
                    if (!dragRef.current.active) return;
                    setPan({
                      x: Math.max(-180, Math.min(180, e.clientX - dragRef.current.x)),
                      y: Math.max(-180, Math.min(180, e.clientY - dragRef.current.y)),
                    });
                  }}
                  onMouseUp={() => {
                    dragRef.current.active = false;
                  }}
                  onMouseLeave={() => {
                    dragRef.current.active = false;
                  }}
                >
                  <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="block h-auto w-full select-none">
                    <defs>
                      <pattern id="voxelGrid" width={SCALE * 4} height={SCALE * 4} patternUnits="userSpaceOnUse">
                        <path
                          d={`M ${SCALE * 4} 0 L 0 0 0 ${SCALE * 4}`}
                          fill="none"
                          stroke="rgba(217, 201, 169, 0.05)"
                          strokeWidth="0.7"
                        />
                      </pattern>
                    </defs>

                    <g
                      transform={`translate(${SVG_SIZE / 2 + pan.x}, ${SVG_SIZE / 2 + pan.y}) scale(${zoom}) translate(${-SVG_SIZE / 2}, ${-SVG_SIZE / 2})`}
                    >
                      {/* Topographic Voxel Tile Grid */}
                      <rect x="0" y="0" width={SVG_SIZE} height={SVG_SIZE} fill="#101821" />
                      <rect x="0" y="0" width={SVG_SIZE} height={SVG_SIZE} fill="url(#voxelGrid)" />

                      {/* Terrain Contour Regions */}
                      {WORLD_DISTRICTS.map((d) => {
                        const [dx, dy] = toMap(d.x, d.z);
                        const elevColor =
                          d.elevation >= 3
                            ? '#2e4156'
                            : d.elevation >= 1.5
                              ? '#233446'
                              : d.elevation < 0
                                ? '#0a1017'
                                : '#17222f';
                        return (
                          <g key={`zone-${d.id}`}>
                            <circle
                              cx={dx}
                              cy={dy}
                              r={d.radius * SCALE}
                              fill={elevColor}
                              stroke="rgba(217,201,169,0.14)"
                              strokeWidth="1"
                              strokeDasharray={d.elevation !== 0 ? '3 3' : undefined}
                            />
                            {d.elevation !== 0 && (
                              <text
                                x={dx}
                                y={dy + d.radius * SCALE - 5}
                                textAnchor="middle"
                                fontSize="6.5"
                                fontFamily="IBM Plex Mono"
                                fill="rgba(232,135,69,0.75)"
                              >
                                {d.elevation > 0 ? `+${d.elevation}m` : `${d.elevation}m`}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {/* Meandering Midnight Water Canal */}
                      <path
                        d={waterPath}
                        fill="none"
                        stroke="#09131d"
                        strokeWidth={SCALE * 7.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={waterPath}
                        fill="none"
                        stroke="#19344d"
                        strokeWidth={SCALE * 4.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Voxel Forests (subtle canopy clusters) */}
                      {VOXEL_TREES.map(([tx, , tz], i) => {
                        const [mx, my] = toMap(tx, tz);
                        return (
                          <rect
                            key={`tree-${i}`}
                            x={mx - 3}
                            y={my - 3}
                            width="6"
                            height="6"
                            fill="#193330"
                            stroke="#0e1e1c"
                            strokeWidth="0.8"
                          />
                        );
                      })}

                      {/* Organic Cobbled Roads Network */}
                      {WORLD_ROADS.map((road) => {
                        const dPath = road.points
                          .map(([rx, rz], i) => {
                            const [mx, my] = toMap(rx, rz);
                            return `${i === 0 ? 'M' : 'L'}${mx.toFixed(1)},${my.toFixed(1)}`;
                          })
                          .join(' ');
                        return (
                          <g key={road.id}>
                            <path
                              d={dPath}
                              fill="none"
                              stroke="#273747"
                              strokeWidth={road.width * SCALE * 1.15}
                              strokeLinecap="square"
                              strokeLinejoin="round"
                            />
                            <path
                              d={dPath}
                              fill="none"
                              stroke="rgba(232, 135, 69, 0.38)"
                              strokeWidth="1.2"
                              strokeDasharray="4 4"
                            />
                          </g>
                        );
                      })}

                      {/* Bridges over the Canal */}
                      {WORLD_BRIDGES.map((b) => {
                        const [mx1, my1] = toMap(b.x1, b.z1);
                        const [mx2, my2] = toMap(b.x2, b.z2);
                        return (
                          <line
                            key={b.id}
                            x1={mx1}
                            y1={my1}
                            x2={mx2}
                            y2={my2}
                            stroke="#D9C9A9"
                            strokeWidth="5.5"
                            strokeLinecap="butt"
                          />
                        );
                      })}

                      {/* Route cue to selected undiscovered target */}
                      {!isSelectedDiscovered && (
                        <line
                          x1={px}
                          y1={py}
                          x2={toMap(selected.position[0], selected.position[2])[0]}
                          y2={toMap(selected.position[0], selected.position[2])[1]}
                          stroke="#E88745"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                      )}

                      {/* District Landmark Silhouettes & Labels */}
                      {WORLD_LOCATIONS.map((loc) => {
                        const [lx, ly] = toMap(loc.position[0], loc.position[2]);
                        const disc = discoveredLocations.includes(loc.id);
                        const isSel = selectedId === loc.id;
                        const isCurr = currentLocationId === loc.id;

                        return (
                          <g
                            key={loc.id}
                            transform={`translate(${lx}, ${ly})`}
                            className="cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(loc.id);
                            }}
                          >
                            {isSel && (
                              <circle r="17" fill="none" stroke="#E88745" strokeWidth="1.6" />
                            )}
                            <LandmarkIcon id={loc.id} active={isCurr} discovered={disc} />
                            <text
                              y="21"
                              textAnchor="middle"
                              fontSize="7"
                              fontFamily="IBM Plex Mono"
                              fontWeight="600"
                              fill={isSel ? '#f3ebdb' : disc ? '#D9C9A9' : '#6c8299'}
                            >
                              {loc.code} · {loc.districtName.toUpperCase()}
                            </text>
                          </g>
                        );
                      })}

                      {/* Live Player Direction Cone & Pin */}
                      <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
                        <polygon points="0,-17 -6.5,0 6.5,0" fill="rgba(232,135,69,0.34)" />
                        <circle r="5" fill="#E88745" stroke="#f3ebdb" strokeWidth="1.8" />
                      </g>
                    </g>

                    {/* Compass Badge */}
                    <text
                      x={SVG_SIZE - 16}
                      y={22}
                      textAnchor="middle"
                      fill="#E88745"
                      fontSize="11"
                      fontFamily="IBM Plex Mono"
                      fontWeight="700"
                    >
                      N↑
                    </text>
                  </svg>
                </div>

                {/* Legend */}
                <div className="mt-2.5 flex flex-wrap justify-center gap-4 font-mono text-[9px] text-[#8ba1b8] uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 border border-[#536c87] bg-[#273747]" /> Undiscovered
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#D9C9A9]" /> Discovered
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#E88745]" /> Current / Player
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-4 bg-[#19344d]" /> Canal
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-4 bg-[#D9C9A9]" /> Bridge
                  </span>
                </div>
              </div>

              {/* Right Panel: Selected District Details & Actions */}
              <div className="flex flex-col justify-between bg-[#131d28] p-5 md:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="bg-[#E88745] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#101821]">
                      {selected.code}
                    </span>
                    <span
                      className={`font-mono text-[9px] font-bold uppercase ${
                        isSelectedDiscovered ? 'text-[#78c091]' : 'text-[#8ba1b8]'
                      }`}
                    >
                      {isSelectedDiscovered ? 'Discovered' : 'Undiscovered'}
                    </span>
                  </div>

                  <p className="mt-3 font-mono text-[10px] tracking-wider text-[#E88745] uppercase">
                    {selected.districtName}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#f3ebdb]">
                    {selected.name}
                  </h3>
                  <p className="font-mono text-[10px] text-[#8ba1b8] uppercase">
                    {selected.category}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#D9C9A9]">
                    {selected.shortDesc}
                  </p>

                  {/* Bearing + Elevation Info */}
                  <div className="mt-4 border border-[#273747] bg-[#101821] px-3 py-2.5 font-mono text-[11px] text-[#f3ebdb]">
                    <p className="flex items-center gap-1.5 text-[9px] text-[#E88745] uppercase">
                      <Compass className="h-3 w-3" />
                      Navigation Bearing
                    </p>
                    <p className="mt-1 font-semibold">
                      Head {cue.bearing} · {cue.dist}m away
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 space-y-2">
                    {(selected.id === 'project-hangar' && sceneArea === 'campus' && canTravel) ||
                    (selected.id === 'backend-core' && sceneArea === 'campus' && canTravel) ||
                    (selected.id === 'dsa-workstation' && sceneArea === 'campus' && canTravel) ||
                    (selected.id === 'system-design-lab' && sceneArea === 'campus' && canTravel) ||
                    (selected.id === 'arcade-sector' && sceneArea === 'campus' && canTravel) ||
                    (selected.id === 'personal-archive' && sceneArea === 'campus' && canTravel) ||
                    (selected.id === 'communication-tower' && sceneArea === 'campus' && canTravel) ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => fastTravelTo(selected.id, directAccessMode)}
                          className="inline-flex items-center justify-center gap-1.5 border border-[#3a4f66] bg-[#1a2634] px-3 py-2.5 font-mono text-[10px] font-medium text-[#f3ebdb] uppercase transition-colors hover:border-[#E88745] hover:text-[#E88745]"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          <span>Approach Gate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            selected.id === 'project-hangar'
                              ? enterHangar()
                              : selected.id === 'backend-core'
                                ? enterBackendCore()
                                : selected.id === 'dsa-workstation'
                                  ? enterWorkstation()
                                  : selected.id === 'system-design-lab'
                                    ? enterSysDesignLab()
                                    : selected.id === 'arcade-sector'
                                      ? enterArcadeSector()
                                      : selected.id === 'personal-archive'
                                        ? enterPersonalArchive()
                                        : enterCommunicationTower()
                          }
                          className="border border-[#E88745] bg-[#E88745] px-3 py-2.5 font-mono text-[10px] font-bold text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
                        >
                          Enter District
                        </button>
                      </div>
                    ) : canTravel ? (
                      <button
                        type="button"
                        onClick={() => fastTravelTo(selected.id, directAccessMode)}
                        className="inline-flex w-full items-center justify-center gap-2 border border-[#E88745] bg-[#E88745] px-4 py-2.5 font-mono text-xs font-bold text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>
                          {isSelectedDiscovered ? 'Fast Travel' : 'Direct Travel (Recruiter Mode)'}
                        </span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 border border-dashed border-[#3a4f66] bg-[#101821] px-3 py-2.5 font-mono text-[10px] text-[#8ba1b8]">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#E88745]" />
                        <span>
                          Explore across bridges and roads to unlock fast travel, or enable Direct Access above.
                        </span>
                      </div>
                    )}

                    {sceneArea === 'hangar' && (
                      <button
                        type="button"
                        onClick={() => exitHangar()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit Hangar to World
                      </button>
                    )}
                    {sceneArea === 'workstation' && (
                      <button
                        type="button"
                        onClick={() => exitWorkstation()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit Workstation to World
                      </button>
                    )}
                    {sceneArea === 'sysdesign' && (
                      <button
                        type="button"
                        onClick={() => exitSysDesignLab()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit System Design Lab to World
                      </button>
                    )}
                    {sceneArea === 'backend' && (
                      <button
                        type="button"
                        onClick={() => exitBackendCore()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit Backend Core to World
                      </button>
                    )}
                    {sceneArea === 'arcade' && (
                      <button
                        type="button"
                        onClick={() => exitArcadeSector()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit Arcade to World
                      </button>
                    )}
                    {sceneArea === 'archive' && (
                      <button
                        type="button"
                        onClick={() => exitPersonalArchive()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit Archive to World
                      </button>
                    )}
                    {sceneArea === 'tower' && (
                      <button
                        type="button"
                        onClick={() => exitCommunicationTower()}
                        className="w-full border border-[#E88745] px-4 py-2 font-mono text-[11px] text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
                      >
                        Exit Tower to World
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => fastTravelTo('central-hub', true)}
                      className="w-full border border-[#3a4f66] bg-[#101821] px-4 py-2 font-mono text-[11px] text-[#D9C9A9] uppercase hover:border-[#E88745]"
                    >
                      Return to Hub (00)
                    </button>
                  </div>
                </div>

                {/* District Index */}
                <div className="mt-5 border-t border-[#273747] pt-3">
                  <p className="mb-2 font-mono text-[9px] tracking-wider text-[#8ba1b8] uppercase">
                    All Regions ({discoveredLocations.length}/8 Discovered)
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {WORLD_LOCATIONS.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setSelectedId(loc.id)}
                        className={`truncate border px-2 py-1 text-left font-mono text-[9px] uppercase ${
                          selectedId === loc.id
                            ? 'border-[#E88745] bg-[#E88745] font-bold text-[#101821]'
                            : discoveredLocations.includes(loc.id)
                              ? 'border-[#3a4f66] bg-[#1a2634] text-[#D9C9A9]'
                              : 'border-[#223040] bg-[#101821] text-[#6c8299]'
                        }`}
                      >
                        {loc.code} {loc.districtName}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
