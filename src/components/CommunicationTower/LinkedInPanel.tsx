import { ArrowUpRight, Briefcase, GraduationCap, MapPin, Shield } from 'lucide-react';
import { EDUCATION, LEADERSHIP, PROFILE, professionalLinks } from '../../data/profile';

export function LinkedInPanel() {
  return (
    <div className="space-y-5">
      {/* Identity & Prominent External CTA */}
      <div className="flex flex-col justify-between gap-4 border border-[#273747] bg-[#141f2b] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#E88745] uppercase">
            Station 03 // External Professional Network
          </p>
          <h3 className="font-display mt-1 text-2xl font-bold text-[#f3ebdb]">
            {professionalLinks.name}
          </h3>
          <p className="mt-1 font-mono text-xs text-[#E88745]">
            {professionalLinks.title} · {PROFILE.subtitle}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] text-[#9bb0c7]">
            <MapPin className="h-3 w-3 text-[#E88745]" /> {PROFILE.location}
          </p>
        </div>

        <a
          href={professionalLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 border border-[#E88745] bg-[#E88745] px-5 py-2.5 font-mono text-xs font-bold text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
        >
          <span>Open LinkedIn Profile</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* Introduction */}
      <div className="border-l-2 border-[#E88745] bg-[#131d28] px-4 py-3.5">
        <p className="text-sm font-medium leading-relaxed text-[#f3ebdb]">
          {PROFILE.headline}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#9bb0c7]">
          {PROFILE.bio}
        </p>
      </div>

      {/* Verified Background Snapshot */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="border border-[#273747] bg-[#131d28] p-4">
          <h4 className="flex items-center gap-1.5 border-b border-[#273747] pb-2.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E88745] uppercase">
            <GraduationCap className="h-3.5 w-3.5" /> Computer Engineering Background
          </h4>
          <div className="mt-3 divide-y divide-[#273747]">
            {EDUCATION.map((edu) => (
              <div key={edu.degree} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold text-[#f3ebdb]">
                    {edu.degree}
                  </p>
                  <span className="font-mono text-[9px] text-[#5cd0c3] uppercase">
                    {edu.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#9bb0c7]">
                  {edu.institution} · {edu.location}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-[#273747] bg-[#131d28] p-4">
          <h4 className="flex items-center gap-1.5 border-b border-[#273747] pb-2.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E88745] uppercase">
            <Briefcase className="h-3.5 w-3.5" /> Leadership Experience
          </h4>
          <div className="mt-3 divide-y divide-[#273747]">
            {LEADERSHIP.map((item) => (
              <div key={item.organization} className="py-2.5 first:pt-0 last:pb-0">
                <p className="font-display text-sm font-bold text-[#f3ebdb]">
                  {item.role}
                </p>
                <p className="mt-0.5 text-xs text-[#9bb0c7]">
                  {item.organization}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className="flex items-center gap-2 border border-[#273747] bg-[#101821] px-3.5 py-2.5 font-mono text-[10px] text-[#78889a]">
        <Shield className="h-3.5 w-3.5 shrink-0 text-[#E88745]" />
        <span>
          LinkedIn opens in a separate tab (`{professionalLinks.linkedin}`). Authenticated sessions are never embedded and no employment history is fabricated.
        </span>
      </p>
    </div>
  );
}
