import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useWindowStore } from '../../store/useWindowStore';

/**
 * Replaces the generic 2x5 dashboard tile grid with three hierarchically
 * distinct spatial portals + two authentic environmental artifacts grounded
 * inside the sunlit concrete gallery.
 */
export function AtelierPortals() {
  const prefersReducedMotion = useReducedMotion();
  const openApp = useWindowStore((s) => s.openApp);
  const openRepoDetail = useWindowStore((s) => s.openRepoDetail);

  const hoverLift = prefersReducedMotion ? undefined : { y: -3 };

  return (
    <>
      {/* ── DESKTOP / TABLET SPATIAL COMPOSITION ───────────────────────── */}
      <div className="pointer-events-none fixed inset-0 z-10 hidden sm:block">
        {/* 01 WORKSHOP — Mounted architectural exhibition plaque */}
        <motion.button
          type="button"
          whileHover={hoverLift}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => openApp('projects')}
          className="pointer-events-auto group fixed top-[50vh] left-[22vw] flex w-[235px] flex-col border border-[#161719] bg-[#f6f3ed]/96 p-3.5 text-left shadow-[10px_14px_28px_rgba(21,22,24,0.16)] transition-colors hover:border-[#d95427] focus-visible:ring-2 focus-visible:ring-[#d95427] focus-visible:outline-none lg:w-[270px] lg:p-4"
        >
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-bold tracking-tight text-[#161719] group-hover:text-[#d95427]">
                01
              </span>
              <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#161719] uppercase">
                Workshop
              </span>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#5a5751] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#d95427]" />
          </div>

          {/* Crisp SVG architectural floorplan miniature */}
          <svg
            viewBox="0 0 220 56"
            className="mt-3 h-12 w-full border-t border-[#161719]/15 pt-2 text-[#161719]/65"
            fill="none"
            aria-hidden="true"
          >
            <rect x="4" y="10" width="44" height="32" stroke="currentColor" strokeWidth="1" />
            <rect x="64" y="6" width="52" height="22" stroke="#d95427" strokeWidth="1.2" />
            <rect x="64" y="34" width="52" height="14" stroke="currentColor" strokeWidth="1" />
            <rect x="134" y="12" width="42" height="32" stroke="currentColor" strokeWidth="1" />
            <rect x="190" y="18" width="26" height="20" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="48" y1="26" x2="64" y2="17" stroke="currentColor" strokeWidth="1" />
            <line x1="116" y1="17" x2="134" y2="28" stroke="#d95427" strokeWidth="1" />
            <line x1="176" y1="28" x2="190" y2="28" stroke="currentColor" strokeWidth="1" />
          </svg>

          <p className="mt-2 font-mono text-[9px] tracking-[0.14em] text-[#5a5751] uppercase">
            6 Verified Repositories / Dossiers
          </p>
        </motion.button>

        {/* Pinned Tracing-Paper Blueprint Schematic (Environmental Artifact -> Trust-Match-A) */}
        <motion.button
          type="button"
          whileHover={hoverLift}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => openRepoDetail('Trust-Match-A')}
          aria-label="Inspect pinned Trust-Match-A blueprint"
          className="pointer-events-auto group fixed top-[28vh] left-[54vw] hidden w-[196px] border border-[#161719]/28 bg-[#f6f3ed]/68 p-3 text-left shadow-[6px_10px_22px_rgba(21,22,24,0.12)] backdrop-blur-[1px] transition-colors hover:border-[#161719] hover:bg-[#f6f3ed]/90 focus-visible:ring-2 focus-visible:ring-[#d95427] focus-visible:outline-none lg:block"
        >
          {/* Drafting tape corners */}
          <span className="pointer-events-none absolute -top-1.5 -left-1.5 h-2.5 w-6 -rotate-45 bg-[#dfd8c9]/90 shadow-xs" />
          <span className="pointer-events-none absolute -top-1.5 -right-1.5 h-2.5 w-6 rotate-45 bg-[#dfd8c9]/90 shadow-xs" />
          <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-2.5 w-6 rotate-45 bg-[#dfd8c9]/90 shadow-xs" />
          <span className="pointer-events-none absolute -right-1.5 -bottom-1.5 h-2.5 w-6 -rotate-45 bg-[#dfd8c9]/90 shadow-xs" />

          <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.18em] text-[#45423d] uppercase">
            <span>FIG. 01 / TRUST-MATCH</span>
            <span className="text-[#d95427]">OPEN</span>
          </div>

          <svg
            viewBox="0 0 172 132"
            className="mt-2 h-28 w-full text-[#161719]/65"
            fill="none"
            aria-hidden="true"
          >
            <rect x="6" y="6" width="160" height="120" stroke="currentColor" strokeWidth="0.7" />
            <line x1="6" y1="42" x2="166" y2="42" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="88" y1="6" x2="88" y2="126" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
            {/* Nginx -> Spring Boot -> ML + Mongo */}
            <rect x="18" y="18" width="54" height="18" stroke="currentColor" strokeWidth="0.9" />
            <rect x="98" y="18" width="56" height="18" stroke="#d95427" strokeWidth="1" />
            <rect x="18" y="54" width="56" height="30" stroke="currentColor" strokeWidth="0.9" />
            <rect x="98" y="54" width="56" height="30" stroke="currentColor" strokeWidth="0.9" />
            <rect x="52" y="96" width="72" height="20" stroke="currentColor" strokeWidth="0.9" />
            <path d="M72 27 H98 M46 36 V54 M126 36 V54 M46 84 V106 H52 M126 84 V106 H124" stroke="currentColor" strokeWidth="0.8" />
            <text x="24" y="30" fill="currentColor" fontSize="6" fontFamily="IBM Plex Mono">REACT SPA</text>
            <text x="108" y="30" fill="#d95427" fontSize="6" fontFamily="IBM Plex Mono">NGINX :80</text>
            <text x="24" y="72" fill="currentColor" fontSize="6" fontFamily="IBM Plex Mono">SPRING BOOT</text>
            <text x="108" y="72" fill="currentColor" fontSize="6" fontFamily="IBM Plex Mono">FASTAPI ML</text>
            <text x="64" y="109" fill="currentColor" fontSize="6" fontFamily="IBM Plex Mono">MONGODB + GRIDFS</text>
          </svg>
        </motion.button>

        {/* 02 WORKBENCH — Horizontal graphite drafting scale resting along floor line */}
        <motion.button
          type="button"
          whileHover={hoverLift}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => openApp('workbench')}
          className="pointer-events-auto group fixed right-[30vw] bottom-[102px] flex w-[250px] flex-col border border-[#161719] bg-[#1d1f23] px-4 pt-3 pb-2 text-left text-[#f6f3ed] shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition-colors hover:border-[#d95427] focus-visible:ring-2 focus-visible:ring-[#d95427] focus-visible:outline-none lg:right-[31vw] lg:w-[270px] xl:w-[320px]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-lg font-bold tracking-tight text-[#f6f3ed] group-hover:text-[#d95427]">
                02
              </span>
              <span className="font-mono text-[11px] font-medium tracking-[0.2em] uppercase">
                Workbench
              </span>
            </div>
            <span className="font-mono text-[9px] tracking-wider text-[#f6f3ed]/50 uppercase">
              Spring · DSA · Design
            </span>
          </div>

          {/* Real drafting ruler tick marks */}
          <div className="mt-2.5 flex h-2.5 items-end justify-between border-t border-white/15 pt-0.5" aria-hidden="true">
            {Array.from({ length: 21 }).map((_, idx) => (
              <span
                key={idx}
                className={`w-px ${
                  idx % 5 === 0
                    ? 'h-2 bg-[#d95427]'
                    : 'h-1 bg-white/35'
                }`}
              />
            ))}
          </div>
        </motion.button>

        {/* 03 ARCADE — Prominent burnt-orange architectural monolith */}
        <motion.button
          type="button"
          whileHover={hoverLift}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => openApp('arcade')}
          className="pointer-events-auto group fixed right-[8vw] bottom-[102px] flex h-[195px] w-[142px] flex-col justify-between border border-[#161719]/25 bg-[#d95427] p-4 text-left text-[#f6f3ed] shadow-[10px_14px_30px_rgba(21,22,24,0.28)] transition-colors hover:bg-[#be441c] focus-visible:ring-2 focus-visible:ring-[#161719] focus-visible:outline-none lg:right-[11vw] lg:h-[220px] lg:w-[158px] xl:right-[13.5vw]"
        >
          <div className="flex items-start justify-between">
            <span className="font-display text-3xl leading-none font-bold tracking-tight lg:text-4xl">
              03
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#f6f3ed]/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>

          <div>
            <p className="font-display text-base font-bold tracking-wide uppercase">
              Arcade
            </p>
            <div className="my-2 h-px w-full bg-[#f6f3ed]/35" />
            <p className="font-mono text-[9px] leading-relaxed tracking-[0.12em] text-[#f6f3ed]/90 uppercase">
              Stacktrace
              <br />
              Packet Run
            </p>
          </div>
        </motion.button>

        {/* Mini-Terminal Environmental Artifact (Lower-Left) */}
        <button
          type="button"
          onClick={() => openApp('terminal')}
          aria-label="Open interactive terminal"
          className="pointer-events-auto group fixed bottom-[102px] left-5 w-[212px] border border-[#161719] bg-[#151618]/94 px-3 py-2.5 text-left font-mono text-[10px] leading-relaxed text-[#f6f3ed]/85 shadow-[0_12px_26px_rgba(0,0,0,0.28)] transition-colors hover:border-[#d95427] focus-visible:ring-2 focus-visible:ring-[#d95427] focus-visible:outline-none lg:left-8"
        >
          <p className="flex items-center justify-between text-[#f6f3ed]">
            <span>
              <span className="text-[#d95427]">$</span> sys.status --ok
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#78c091]" />
          </p>
          <p className="mt-0.5 text-[9px] text-[#f6f3ed]/55">
            JAVA 17 · SPRING · DOCKER
          </p>
          <p className="text-[9px] text-[#f6f3ed]/55">
            SYS_ENG // ONLINE{' '}
            <span className="inline-block h-2.5 w-1.5 translate-y-[1px] bg-[#d95427] transition-opacity group-hover:opacity-100" />
          </p>
        </button>
      </div>

      {/* ── MOBILE INTENTIONAL LAUNCHER LAYOUT ─────────────────────────── */}
      <nav
        aria-label="Primary Studio Destinations"
        className="fixed inset-x-4 bottom-20 z-10 flex flex-col gap-2 sm:hidden"
      >
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => openApp('projects')}
            className="flex flex-col justify-between border border-[#161719] bg-[#f6f3ed]/95 p-3.5 text-left"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold text-[#161719]">
                01
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#5a5751]" />
            </div>
            <div className="mt-3">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-[#161719] uppercase">
                Workshop
              </p>
              <p className="font-mono text-[9px] text-[#5a5751]">6 Repos</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openApp('arcade')}
            className="flex flex-col justify-between border border-[#161719] bg-[#d95427] p-3.5 text-left text-[#f6f3ed]"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold">03</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
            <div className="mt-3">
              <p className="font-mono text-[11px] font-semibold tracking-wider uppercase">
                Arcade
              </p>
              <p className="font-mono text-[9px] text-[#f6f3ed]/85">2 Games</p>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => openApp('workbench')}
          className="flex items-center justify-between border border-[#161719] bg-[#1d1f23] px-3.5 py-3 text-left text-[#f6f3ed]"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-base font-bold text-[#d95427]">
              02
            </span>
            <span className="font-mono text-[11px] font-medium tracking-wider uppercase">
              Engineering Workbench
            </span>
          </div>
          <span className="font-mono text-[9px] text-[#f6f3ed]/55 uppercase">
            Open
          </span>
        </button>
      </nav>
    </>
  );
}
