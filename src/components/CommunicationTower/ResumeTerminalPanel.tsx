import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, Lock, ShieldCheck } from 'lucide-react';
import { professionalLinks } from '../../data/profile';

type ProbeState = 'none' | 'checking' | 'verified' | 'missing';

export function ResumeTerminalPanel() {
  const resumePath = professionalLinks.resume;
  const [probe, setProbe] = useState<ProbeState>(resumePath ? 'checking' : 'none');

  useEffect(() => {
    if (!resumePath) {
      setProbe('none');
      return;
    }
    let cancelled = false;
    setProbe('checking');
    fetch(resumePath, { method: 'HEAD' })
      .then((res) => {
        if (!cancelled) {
          const contentType = res.headers.get('content-type')?.toLowerCase() ?? '';
          const isRealPdf = contentType.includes('application/pdf') || !contentType;
          setProbe(res.ok && isRealPdf ? 'verified' : 'missing');
        }
      })
      .catch(() => {
        if (!cancelled) setProbe('missing');
      });
    return () => {
      cancelled = true;
    };
  }, [resumePath]);

  const ready = Boolean(resumePath && probe === 'verified');

  return (
    <div className="space-y-5">
      <div className="border-b border-[#273747] pb-4">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#E88745] uppercase">
          Station 01 // Curriculum Vitae Archive
        </p>
        <h3 className="font-display mt-1 text-2xl font-bold text-[#f3ebdb]">
          Resume Terminal
        </h3>
      </div>

      {!ready ? (
        <div className="flex flex-col items-center justify-center border border-[#273747] bg-[#141f2b] px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center border border-[#E88745]/60 bg-[#101821] text-[#E88745]">
            <FileText className="h-6 w-6" />
          </div>

          <p className="mt-5 font-mono text-[10px] tracking-[0.22em] text-[#E88745] uppercase">
            Status // Unavailable
          </p>
          <h4 className="font-display mt-2 text-2xl font-bold text-[#f3ebdb]">
            {probe === 'missing'
              ? 'Supplied resume document could not be verified.'
              : probe === 'checking'
                ? 'Verifying supplied resume document...'
                : 'Professional resume is being prepared.'}
          </h4>
          <p className="mt-2 font-mono text-xs font-semibold text-[#9bb0c7] uppercase">
            Document not available.
          </p>

          <p className="mt-4 max-w-md text-xs leading-relaxed text-[#8d9baa]">
            No fictional resume or broken download link is generated. Once a verified PDF file path is assigned to{' '}
            <code className="border border-[#273747] bg-[#101821] px-1.5 py-0.5 text-[#D9C9A9]">
              professionalLinks.resume
            </code>{' '}
            in <code className="text-[#D9C9A9]">src/data/profile.ts</code>, preview, new-tab inspection, and download activate automatically.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2 font-mono text-[10px] text-[#6d7e8f] uppercase">
            <span className="inline-flex items-center gap-1 border border-[#273747] bg-[#101821] px-3 py-1.5">
              <Lock className="h-3 w-3 text-[#78889a]" /> Preview Disabled
            </span>
            <span className="inline-flex items-center gap-1 border border-[#273747] bg-[#101821] px-3 py-1.5">
              <Lock className="h-3 w-3 text-[#78889a]" /> New Tab Disabled
            </span>
            <span className="inline-flex items-center gap-1 border border-[#273747] bg-[#101821] px-3 py-1.5">
              <Lock className="h-3 w-3 text-[#78889a]" /> Download Disabled
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#273747] bg-[#141f2b] px-4 py-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-[#D9C9A9]">
              <ShieldCheck className="h-4 w-4 text-[#5cd0c3]" />
              {professionalLinks.name} — Verified Resume PDF
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={resumePath!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#273747] bg-[#101821] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
              >
                <ExternalLink className="h-3 w-3" /> Open in New Tab
              </a>
              <a
                href={resumePath!}
                download="SARTHAK CV SWE.pdf"
                className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-3 py-1.5 font-mono text-[10px] font-bold text-[#101821] uppercase hover:bg-[#f2985c]"
              >
                <Download className="h-3 w-3" /> Download PDF
              </a>
            </div>
          </div>

          <div className="h-[420px] border border-[#273747] bg-[#0b1118] p-2">
            <iframe
              src={resumePath!}
              title={`${professionalLinks.name} Resume PDF`}
              className="h-full w-full bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
