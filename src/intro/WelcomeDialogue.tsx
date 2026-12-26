import { useEffect, useState } from 'react';
import { ArrowRight, Compass, FastForward, ChevronRight, Volume2 } from 'lucide-react';
import { useWorldStore } from '../world/systems/useWorldStore';
import { WELCOME_DIALOGUE_BEATS, WELCOME_UI_COPY } from './welcomeContent';

/**
 * Dedicated Clash-of-Clans-inspired game host presentation UI.
 * Displays character identifier (`SARTHAK`), synchronized dialogue subtitles,
 * beat progression dots, immediate SKIP INTRO, and final EXPLORE THE WORLD CTA.
 */
export function WelcomeDialogue() {
  const welcomeStage = useWorldStore((s) => s.welcomeStage);
  const welcomeBeatIndex = useWorldStore((s) => s.welcomeBeatIndex);
  const advanceWelcomeBeat = useWorldStore((s) => s.advanceWelcomeBeat);
  const completeWelcomeHandover = useWorldStore((s) => s.completeWelcomeHandover);
  const skipWelcomeIntro = useWorldStore((s) => s.skipWelcomeIntro);

  const [revealOpacity, setRevealOpacity] = useState(1);

  useEffect(() => {
    const id = window.setTimeout(() => setRevealOpacity(0), 120);
    return () => window.clearTimeout(id);
  }, []);

  const showDialogue =
    welcomeStage === 'HOST_GREETING' ||
    welcomeStage === 'DESTINATION_INTRODUCTION' ||
    welcomeStage === 'CONTROL_HANDOVER';

  const beat = WELCOME_DIALOGUE_BEATS[welcomeBeatIndex] ?? WELCOME_DIALOGUE_BEATS[0];
  const isFinalBeat = welcomeBeatIndex >= WELCOME_DIALOGUE_BEATS.length - 1;

  return (
    <>
      {/* Scene 1: Smooth Fade-From-Black Curtain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 bg-[#080d13] transition-opacity duration-1000"
        style={{ opacity: revealOpacity }}
      />

      {/* Immediate Skip Intro Pill (Available from frame 1) */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <button
          type="button"
          onClick={skipWelcomeIntro}
          className="inline-flex items-center gap-1.5 border border-[#E88745]/80 bg-[#101821]/92 px-3.5 py-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#D9C9A9] uppercase shadow-[0_10px_24px_rgba(0,0,0,0.5)] transition-colors hover:bg-[#E88745] hover:text-[#101821]"
        >
          <FastForward className="h-3.5 w-3.5" />
          <span>{WELCOME_UI_COPY.skipCta}</span>
        </button>
      </div>

      {/* World Opening Header Tag during World Reveal / Host Walk-In */}
      {!showDialogue && (
        <div className="pointer-events-none fixed bottom-8 left-1/2 z-40 -translate-x-1/2 border border-[#273747] bg-[#101821]/88 px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-[#E88745] uppercase">
          Sector 00 · Central Engineering Hub
        </div>
      )}

      {/* Synchronized Character Host Speech Box */}
      {showDialogue && (
        <div className="fixed inset-x-0 bottom-5 z-50 mx-auto w-[min(740px,calc(100vw-24px))] sm:bottom-8">
          <div className="border-2 border-[#E88745] bg-[#0f1721]/94 p-4 text-[#D9C9A9] shadow-[0_22px_54px_rgba(0,0,0,0.75)] backdrop-blur-xs sm:p-5">
            {/* Character Speaker Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273747] pb-2.5">
              <div className="flex items-center gap-2.5">
                <span className="bg-[#E88745] px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#101821] uppercase">
                  {beat.speaker}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9bb0c7] uppercase">
                  <Volume2 className="h-3 w-3 text-[#E88745]" />
                  {WELCOME_UI_COPY.speakerTag}
                </span>
              </div>

              {/* Beat Progression Dots */}
              <div className="flex items-center gap-1.5" aria-label="Introduction Progress">
                {WELCOME_DIALOGUE_BEATS.map((b, i) => (
                  <span
                    key={b.id}
                    className={`h-1.5 transition-all ${
                      i === welcomeBeatIndex
                        ? 'w-5 bg-[#E88745]'
                        : i < welcomeBeatIndex
                          ? 'w-2.5 bg-[#5cd0c3]'
                          : 'w-2 bg-[#273747]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Spoken Line (Subtitle Caption) */}
            <p className="font-display mt-3.5 text-base leading-snug font-semibold text-[#f3ebdb] sm:text-xl">
              &ldquo;{beat.text}&rdquo;
            </p>

            {/* Footer Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[9px] tracking-[0.14em] text-[#78889a] uppercase">
                First-person controls activate after introduction
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {!isFinalBeat && (
                  <button
                    type="button"
                    onClick={advanceWelcomeBeat}
                    className="inline-flex items-center gap-1 border border-[#273747] bg-[#16212e] px-3 py-2 font-mono text-[10px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {isFinalBeat ? (
                  <button
                    type="button"
                    onClick={completeWelcomeHandover}
                    className="inline-flex items-center gap-2 border border-[#E88745] bg-[#E88745] px-5 py-2 font-mono text-xs font-bold tracking-[0.14em] text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
                  >
                    <Compass className="h-4 w-4" />
                    <span>{WELCOME_UI_COPY.exploreCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={skipWelcomeIntro}
                    className="inline-flex items-center gap-1.5 border border-[#273747] px-3 py-2 font-mono text-[10px] text-[#9bb0c7] uppercase hover:border-[#E88745] hover:text-[#E88745]"
                  >
                    <span>{WELCOME_UI_COPY.skipCta}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
