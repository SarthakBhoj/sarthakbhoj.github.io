import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Copy, Mail, MessageSquare, Phone, Send } from 'lucide-react';
import { PROFILE, professionalLinks } from '../data/profile';
import { useWindowStore } from '../store/useWindowStore';

export function ContactApp() {
  const pushToast = useWindowStore((s) => s.pushToast);
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      pushToast(`Copied ${label}`, value);
    } catch {
      pushToast(label, value);
    }
  };

  const handleDraft = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      pushToast('Add a message first', 'Message body cannot be empty.');
      return;
    }

    if (PROFILE.email) {
      const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        subject || `Hello from ${senderName || 'Sarthak.OS visitor'}`
      )}&body=${encodeURIComponent(
        `${message}\n\n— ${senderName || 'Visitor'}`
      )}`;
      window.open(mailto, '_blank', 'noopener,noreferrer');
      pushToast('Opening mail client', PROFILE.email, 'accent');
    } else {
      pushToast(
        'Email not configured yet',
        'Add email in src/data/profile.ts or reach out via LinkedIn.',
        'accent'
      );
    }
  };

  const channels = [
    { label: 'GitHub', handle: `@${PROFILE.githubUsername}`, url: PROFILE.github },
    { label: 'LinkedIn', handle: 'in/sarthakbhoj', url: PROFILE.linkedin },
    ...PROFILE.leetcode.map((acc) => ({
      label: 'LeetCode',
      handle: acc.name,
      url: acc.url,
    })),
  ];

  return (
    <div className="studio-grid-bg min-h-full bg-[#f6f3ed] p-6 sm:p-8">
      <header className="border-b border-[#161719] pb-5">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#5a5751] uppercase">
          Desk 10 / Direct Communication
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#161719]">
          Contact
        </h1>
        <p className="mt-1.5 text-xs text-[#5a5751]">
          Reach out for backend engineering collaborations, internships, or
          developer community conversations.
        </p>
      </header>

      <div className="mt-7 grid gap-8 md:grid-cols-12">
        {/* Verified Channels */}
        <section className="md:col-span-5">
          <h2 className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
            Verified Profiles
          </h2>
          <div className="mt-3 divide-y divide-[#161719]/15 border-y border-[#161719]">
            {channels.map((ch) => (
              <div
                key={`${ch.label}-${ch.handle}`}
                className="flex items-center justify-between gap-2 py-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] text-[#d95427] uppercase">
                    {ch.label}
                  </p>
                  <p className="font-display truncate text-sm font-semibold text-[#161719]">
                    {ch.handle}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Copy ${ch.label} URL`}
                    onClick={() => void handleCopy(ch.label, ch.url)}
                    className="flex h-7 w-7 items-center justify-center border border-[#161719]/20 text-[#161719] transition-colors hover:bg-[#161719] hover:text-[#f6f3ed]"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${ch.label}`}
                    className="flex h-7 w-7 items-center justify-center border border-[#161719] bg-[#161719] text-[#f6f3ed] transition-colors hover:bg-[#d95427] hover:border-[#d95427]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}

            <div className="space-y-3 py-3">
              <div>
                <p className="flex items-center gap-1.5 font-mono text-[10px] text-[#d95427] uppercase">
                  <Mail className="h-3 w-3" />
                  Direct Email
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <a
                    href={professionalLinks.emailHref}
                    className="font-mono text-xs font-medium text-[#161719] select-all hover:text-[#d95427]"
                  >
                    {professionalLinks.email}
                  </a>
                  <button
                    type="button"
                    aria-label="Copy Email"
                    onClick={() => void handleCopy('Email', professionalLinks.email)}
                    className="flex h-7 w-7 items-center justify-center border border-[#161719]/20 text-[#161719] hover:bg-[#161719] hover:text-[#f6f3ed]"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div>
                <p className="flex items-center gap-1.5 font-mono text-[10px] text-[#d95427] uppercase">
                  <Phone className="h-3 w-3" />
                  Phone &amp; WhatsApp
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <a
                    href={professionalLinks.phoneHref}
                    className="font-mono text-xs font-medium text-[#161719] select-all hover:text-[#d95427]"
                  >
                    {professionalLinks.phoneDisplay}
                  </a>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Copy Phone"
                      onClick={() => void handleCopy('Phone', professionalLinks.phoneDisplay)}
                      className="flex h-7 w-7 items-center justify-center border border-[#161719]/20 text-[#161719] hover:bg-[#161719] hover:text-[#f6f3ed]"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    <a
                      href={professionalLinks.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open WhatsApp"
                      className="flex h-7 w-7 items-center justify-center border border-[#161719] bg-[#161719] text-[#f6f3ed] hover:bg-[#d95427] hover:border-[#d95427]"
                    >
                      <MessageSquare className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stationery Message Composer */}
        <section className="md:col-span-7">
          <h2 className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#5a5751] uppercase">
            Quick Note
          </h2>
          <form onSubmit={handleDraft} className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] tracking-wider text-[#5a5751] uppercase">
                  Your Name
                </span>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex"
                  className="mt-1 w-full border border-[#161719]/25 bg-white/80 px-3 py-2 text-xs text-[#161719] outline-none focus:border-[#d95427]"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] tracking-wider text-[#5a5751] uppercase">
                  Topic
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Backend role / collaboration"
                  className="mt-1 w-full border border-[#161719]/25 bg-white/80 px-3 py-2 text-xs text-[#161719] outline-none focus:border-[#d95427]"
                />
              </label>
            </div>
            <label className="block">
              <span className="font-mono text-[10px] tracking-wider text-[#5a5751] uppercase">
                Message
              </span>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a brief note..."
                className="mt-1 w-full resize-none border border-[#161719]/25 bg-white/80 px-3 py-2 text-xs text-[#161719] outline-none focus:border-[#d95427]"
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="font-mono text-[10px] text-[#7f7a71]">
                {PROFILE.email
                  ? 'Opens your default email client.'
                  : 'Best direct contact today: LinkedIn.'}
              </p>
              <button
                type="submit"
                className="inline-flex items-center gap-2 border border-[#161719] bg-[#161719] px-4 py-2 font-mono text-[11px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#d95427] hover:border-[#d95427]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{PROFILE.email ? 'Compose Email' : 'Send via Setup'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

