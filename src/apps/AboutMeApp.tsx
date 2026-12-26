import { ArrowUpRight, MapPin } from 'lucide-react';
import { EDUCATION, LEADERSHIP, PROFILE } from '../data/profile';
import { useWindowStore } from '../store/useWindowStore';

export function AboutMeApp() {
  const openApp = useWindowStore((s) => s.openApp);

  return (
    <div className="studio-grid-bg min-h-full bg-[#f6f3ed] p-6 sm:p-9">
      {/* Editorial Masthead */}
      <header className="border-b border-[#161719] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] text-[#5a5751] uppercase">
          <span>Monograph 01 / Identity & Philosophy</span>
          <span className="inline-flex items-center gap-1.5 text-[#161719]">
            <MapPin className="h-3 w-3 text-[#d95427]" />
            {PROFILE.location}
          </span>
        </div>

        <h1 className="font-display mt-4 text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-[#161719] sm:text-5xl">
          {PROFILE.name}
        </h1>
        <p className="mt-2 font-mono text-xs font-medium tracking-wide text-[#d95427] uppercase">
          {PROFILE.title} · {PROFILE.subtitle}
        </p>
      </header>

      {/* Asymmetric 2-column Editorial Spread */}
      <div className="mt-7 grid gap-8 md:grid-cols-12">
        {/* Left Main Column */}
        <div className="space-y-7 md:col-span-7">
          <section>
            <p className="font-display text-lg leading-snug font-medium text-[#161719] sm:text-xl">
              {PROFILE.headline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#45423d]">
              {PROFILE.bio}
            </p>
          </section>

          <section className="border-l-2 border-[#d95427] pl-4">
            <h2 className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Engineering Philosophy
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#161719]">
              &ldquo;{PROFILE.engineeringPhilosophy}&rdquo;
            </p>
          </section>

          <section>
            <h2 className="border-b border-[#161719]/20 pb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Technical Interests
            </h2>
            <ul className="mt-3 space-y-2">
              {PROFILE.technicalInterests.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-baseline gap-3 text-sm text-[#161719]/90"
                >
                  <span className="font-mono text-[10px] text-[#d95427]">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Beyond the Code (editable, no invented hobbies) */}
          <section className="border-t border-[#161719]/20 pt-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-[#161719]">
                Beyond the Code
              </h2>
              <span className="font-mono text-[10px] tracking-wider text-[#7f7a71] uppercase">
                Editable
              </span>
            </div>
            <div className="mt-3 divide-y divide-[#161719]/12 border-y border-[#161719]/15">
              {PROFILE.beyondTheCode.map((entry) => (
                <div key={entry.label} className="py-3">
                  <p
                    className={`font-mono text-[11px] font-medium uppercase tracking-wider ${
                      entry.isEditablePlaceholder
                        ? 'text-[#7f7a71]'
                        : 'text-[#161719]'
                    }`}
                  >
                    {entry.label}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      entry.isEditablePlaceholder
                        ? 'italic text-[#7f7a71]'
                        : 'text-[#45423d]'
                    }`}
                  >
                    {entry.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Side Index Column */}
        <aside className="space-y-6 md:col-span-5">
          <section>
            <h2 className="border-b border-[#161719]/20 pb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Education
            </h2>
            <div className="mt-3 space-y-4">
              {EDUCATION.map((edu) => (
                <article key={edu.degree} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#d95427]">
                      {edu.index}
                    </span>
                    <span className="font-mono text-[10px] tracking-wider text-[#5a5751] uppercase">
                      {edu.status}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#161719]">
                    {edu.degree}
                  </h3>
                  <p className="text-xs font-medium text-[#45423d]">
                    {edu.institution}, {edu.location}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section>
            <h2 className="border-b border-[#161719]/20 pb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Leadership
            </h2>
            <div className="mt-3 space-y-4">
              {LEADERSHIP.map((item) => (
                <article key={item.organization} className="space-y-1">
                  <span className="font-mono text-[10px] text-[#d95427]">
                    {item.index}
                  </span>
                  <h3 className="font-display text-sm font-semibold text-[#161719]">
                    {item.role}
                  </h3>
                  <p className="text-xs font-medium text-[#45423d]">
                    {item.organization}
                  </p>
                  <p className="text-xs leading-relaxed text-[#5a5751]">
                    {item.scope}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Studio Shortcuts */}
          <section className="border-t border-[#161719] pt-4">
            <h2 className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
              Explore Further
            </h2>
            <div className="mt-3 flex flex-col divide-y divide-[#161719]/12 border-y border-[#161719]/15">
              {[
                { label: '02 — Project Laboratory', id: 'projects' as const },
                { label: '04 — My Journey Timeline', id: 'journey' as const },
                { label: '07 — Sarthak Arcade', id: 'arcade' as const },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => openApp(link.id)}
                  className="flex items-center justify-between py-2.5 text-left font-mono text-[11px] font-medium text-[#161719] transition-colors hover:text-[#d95427]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              ))}
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-2.5 text-left font-mono text-[11px] font-medium text-[#161719] transition-colors hover:text-[#d95427]"
              >
                <span>External — LinkedIn Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
