import { ArrowUpRight, MapPin } from 'lucide-react';
import { EDUCATION, LEADERSHIP, PROFILE, STACK_LAYERS } from '../data/profile';

export function LinkedInApp() {
  return (
    <div className="studio-grid-bg min-h-full bg-[#f6f3ed] p-6 sm:p-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#161719] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#5a5751] uppercase">
            External Profile Overview / LinkedIn
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] text-[#161719]">
            {PROFILE.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#d95427]">
            {PROFILE.title} · {PROFILE.subtitle}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[#5a5751]">
            <MapPin className="h-3 w-3" />
            {PROFILE.location}
          </p>
        </div>

        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit shrink-0 items-center gap-2 border border-[#161719] bg-[#161719] px-4 py-2 font-mono text-[11px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#d95427] hover:border-[#d95427]"
        >
          <span>Open LinkedIn Profile</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </header>

      <p className="mt-5 text-sm leading-relaxed text-[#45423d]">{PROFILE.bio}</p>

      <div className="mt-7 grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="border-b border-[#161719]/25 pb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
            Education
          </h2>
          <div className="mt-3 divide-y divide-[#161719]/12">
            {EDUCATION.map((edu) => (
              <article key={edu.degree} className="py-3">
                <div className="flex justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#161719]">
                    {edu.degree}
                  </h3>
                  <span className="font-mono text-[10px] text-[#d95427] uppercase">
                    {edu.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#45423d]">
                  {edu.institution} · {edu.location}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="border-b border-[#161719]/25 pb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
            Leadership
          </h2>
          <div className="mt-3 divide-y divide-[#161719]/12">
            {LEADERSHIP.map((item) => (
              <article key={item.organization} className="py-3">
                <h3 className="font-display text-sm font-semibold text-[#161719]">
                  {item.role}
                </h3>
                <p className="mt-0.5 text-xs text-[#45423d]">
                  {item.organization}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-7 border-t border-[#161719]/25 pt-4">
        <h2 className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
          Skills
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {STACK_LAYERS.flatMap((g) => g.entries).map((entry) => (
            <span
              key={entry.name}
              className="border border-[#161719]/20 bg-[#ece8e0] px-2.5 py-1 font-mono text-[11px] text-[#161719]"
            >
              {entry.name}
            </span>
          ))}
        </div>
      </section>

      <p className="mt-6 font-mono text-[10px] text-[#7f7a71]">
        Opens externally in a new browser tab. No authenticated LinkedIn session
        is embedded.
      </p>
    </div>
  );
}
