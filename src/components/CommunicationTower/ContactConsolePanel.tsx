import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { professionalLinks } from '../../data/profile';

async function copyTextSafe(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = value;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function ContactConsolePanel() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [name, setName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [mailtoLaunched, setMailtoLaunched] = useState(false);

  const handleCopy = async (field: 'email' | 'phone', value: string) => {
    const ok = await copyTextSafe(value);
    if (ok) {
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2200);
    }
  };

  const handleDraftSubmit = (e: FormEvent) => {
    e.preventDefault();
    setMailtoLaunched(false);

    if (!name.trim()) {
      setValidationError('Please enter your name.');
      return;
    }
    if (!visitorEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail.trim())) {
      setValidationError('Please enter a valid reply email address.');
      return;
    }
    if (!subject.trim()) {
      setValidationError('Please add a brief subject line.');
      return;
    }
    if (message.trim().length < 5) {
      setValidationError('Please write a brief message (at least 5 characters).');
      return;
    }

    setValidationError(null);
    const body = `${message.trim()}\n\nFrom: ${name.trim()} (${visitorEmail.trim()})`;
    const href = `${professionalLinks.emailHref}?subject=${encodeURIComponent(
      subject.trim()
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setMailtoLaunched(true);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="border-b border-[#273747] pb-4">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#E88745] uppercase">
          Station 05 // Direct Communication Console
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-2xl font-bold text-[#f3ebdb]">
            Connect Directly with {professionalLinks.name}
          </h3>
          <span className="inline-flex items-center gap-1.5 border border-[#273747] bg-[#141f2b] px-2.5 py-1 font-mono text-[10px] text-[#9bb0c7]">
            <User className="h-3 w-3 text-[#E88745]" /> {professionalLinks.title}
          </span>
        </div>
      </div>

      {/* Primary Verified Channels */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-6">
          {/* Email Card */}
          <div className="border border-[#273747] bg-[#141f2b] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#E88745] uppercase">
                <Mail className="h-3.5 w-3.5" /> Public Email
              </span>
              <button
                type="button"
                onClick={() => void handleCopy('email', professionalLinks.email)}
                className="inline-flex items-center gap-1 border border-[#273747] bg-[#101821] px-2.5 py-1 font-mono text-[9px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-3 w-3 text-[#5cd0c3]" />
                    <span className="text-[#5cd0c3]">Copied Email</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-2 font-mono text-base font-bold text-[#f3ebdb] select-all">
              {professionalLinks.email}
            </p>

            <div className="mt-3">
              <a
                href={professionalLinks.emailHref}
                className="inline-flex w-full items-center justify-center gap-2 border border-[#E88745] bg-[#E88745] px-4 py-2 font-mono text-[11px] font-bold text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>SEND EMAIL</span>
              </a>
            </div>
          </div>

          {/* Phone & WhatsApp Card */}
          <div className="border border-[#273747] bg-[#141f2b] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#E88745] uppercase">
                <Phone className="h-3.5 w-3.5" /> Direct Phone (+91) &amp; WhatsApp
              </span>
              <button
                type="button"
                onClick={() => void handleCopy('phone', professionalLinks.phoneDisplay)}
                className="inline-flex items-center gap-1 border border-[#273747] bg-[#101821] px-2.5 py-1 font-mono text-[9px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="h-3 w-3 text-[#5cd0c3]" />
                    <span className="text-[#5cd0c3]">Copied Phone</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Phone</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-2 font-mono text-base font-bold text-[#f3ebdb] select-all">
              {professionalLinks.phoneDisplay}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <a
                href={professionalLinks.phoneHref}
                className="inline-flex items-center justify-center gap-1.5 border border-[#E88745] bg-[#16212e] px-3 py-2 font-mono text-[11px] font-bold text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>CALL</span>
              </a>

              <a
                href={professionalLinks.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 border border-[#5cd0c3]/75 bg-[#5cd0c3]/15 px-3 py-2 font-mono text-[11px] font-bold text-[#5cd0c3] uppercase transition-colors hover:bg-[#5cd0c3] hover:text-[#101821]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>WHATSAPP</span>
              </a>
            </div>
          </div>

          <p className="border border-[#273747] bg-[#101821] px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-[#78889a]">
            <code className="text-[#9bb0c7]">mailto:</code> and{' '}
            <code className="text-[#9bb0c7]">tel:</code> actions open your device&apos;s configured email or phone handler. WhatsApp links open externally without sending automated messages.
          </p>
        </section>

        {/* Optional Draft Composer (Transparent non-connected state) */}
        <section className="flex flex-col justify-between border border-[#273747] bg-[#141f2b] p-4 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273747] pb-2.5">
              <h4 className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9C9A9] uppercase">
                Message Draft Helper
              </h4>
              <span className="border border-[#f0b45a]/50 bg-[#f0b45a]/10 px-2 py-0.5 font-mono text-[9px] text-[#f0b45a] uppercase">
                Backend Form Not Connected
              </span>
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-[#8d9baa]">
              No form submission backend is connected, so nothing is stored on a server or faked. Submitting validates fields locally and prepares a working email client draft to{' '}
              <span className="font-mono text-[#D9C9A9]">{professionalLinks.email}</span>.
            </p>

            <form onSubmit={handleDraftSubmit} className="mt-3.5 space-y-3" noValidate>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono text-[9px] text-[#8d9baa] uppercase">
                    Name *
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full border border-[#273747] bg-[#101821] px-2.5 py-2 text-xs text-[#f3ebdb] outline-none focus:border-[#E88745]"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[9px] text-[#8d9baa] uppercase">
                    Email *
                  </span>
                  <input
                    type="email"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1 w-full border border-[#273747] bg-[#101821] px-2.5 py-2 text-xs text-[#f3ebdb] outline-none focus:border-[#E88745]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-mono text-[9px] text-[#8d9baa] uppercase">
                  Subject *
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Backend internship / collaboration"
                  className="mt-1 w-full border border-[#273747] bg-[#101821] px-2.5 py-2 text-xs text-[#f3ebdb] outline-none focus:border-[#E88745]"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[9px] text-[#8d9baa] uppercase">
                  Message *
                </span>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your note..."
                  className="mt-1 w-full resize-none border border-[#273747] bg-[#101821] px-2.5 py-2 text-xs text-[#f3ebdb] outline-none focus:border-[#E88745]"
                />
              </label>

              {validationError && (
                <p className="flex items-center gap-1.5 border border-[#e05252]/60 bg-[#e05252]/12 px-2.5 py-1.5 font-mono text-[10px] text-[#f07b7b]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {validationError}
                </p>
              )}

              {mailtoLaunched && (
                <p className="border border-[#5cd0c3]/50 bg-[#5cd0c3]/10 px-2.5 py-1.5 font-mono text-[10px] text-[#5cd0c3]">
                  Handed draft to your device&apos;s mail client for {professionalLinks.email}. Review and send from your email app.
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 border border-[#273747] bg-[#1b2838] px-4 py-2 font-mono text-[10px] font-bold text-[#D9C9A9] uppercase transition-colors hover:border-[#E88745] hover:bg-[#E88745] hover:text-[#101821]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Validate &amp; Open Email Client (mailto)</span>
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
