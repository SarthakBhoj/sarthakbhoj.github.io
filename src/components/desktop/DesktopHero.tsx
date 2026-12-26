import { PROFILE } from '../../data/profile';
import { useWindowStore } from '../../store/useWindowStore';

export function DesktopHero() {
  const showDesktopIntro = useWindowStore((s) => s.showDesktopIntro);

  if (!showDesktopIntro) return null;

  return (
    <section
      aria-label="Personal Introduction"
      className="pointer-events-none fixed top-14 left-5 z-10 max-w-xl pr-5 sm:top-[16vh] sm:left-10 lg:left-[5.5vw]"
    >
      <div className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.22em] text-[#45423d] uppercase">
        <span className="inline-block h-1.5 w-1.5 bg-[#d95427]" />
        <span>{PROFILE.location} / Studio 00</span>
      </div>

      <h1 className="font-display mt-3 text-[44px] leading-[0.89] font-bold tracking-[-0.045em] text-[#161719] sm:text-[62px] lg:text-[78px]">
        {PROFILE.displayName}
      </h1>

      <p className="font-display mt-4 text-lg leading-snug font-medium tracking-[-0.02em] text-[#161719]/90 sm:text-[22px]">
        &ldquo;{PROFILE.tagline}&rdquo;
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.14em] text-[#45423d] uppercase">
        <span>{PROFILE.title}</span>
        <span className="text-[#d95427]">/</span>
        <span>{PROFILE.subtitle}</span>
      </div>

      <p className="mt-2.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] text-[#5a5751]">
        <span className="inline-block h-1 w-1 rounded-full bg-[#d95427]" />
        <span>{PROFILE.statusLabel}</span>
      </p>
    </section>
  );
}
