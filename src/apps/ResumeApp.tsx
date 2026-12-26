import { Download, ExternalLink, FileText } from 'lucide-react';
import { PROFILE } from '../data/profile';

export function ResumeApp() {
  const resumeUrl = PROFILE.resume;

  if (!resumeUrl) {
    return (
      <div className="studio-grid-bg flex h-full flex-col items-center justify-center bg-[#f6f3ed] p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center border border-[#161719] bg-[#ece8e0]">
          <FileText className="h-6 w-6 text-[#161719]" />
        </div>
        <p className="mt-5 font-mono text-[10px] tracking-[0.22em] text-[#d95427] uppercase">
          Document 09 / Curriculum Vitae
        </p>
        <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#161719]">
          Professional resume is being prepared.
        </h3>
        <p className="mt-2 font-mono text-[11px] font-semibold text-[#5a5751] uppercase">
          Document not available.
        </p>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#5a5751]">
          Assign a verified PDF path to{' '}
          <code className="font-mono text-[#161719]">
            src/data/profile.ts -&gt; resume
          </code>{' '}
          to activate preview, new-tab inspection, and download.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2 font-mono text-[10px] text-[#5a5751] uppercase">
          <span className="border border-[#161719]/20 bg-[#ece8e0] px-2.5 py-1">
            Preview Ready
          </span>
          <span className="border border-[#161719]/20 bg-[#ece8e0] px-2.5 py-1">
            New Tab Ready
          </span>
          <span className="border border-[#161719]/20 bg-[#ece8e0] px-2.5 py-1">
            Download Ready
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#f6f3ed]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161719] bg-[#ece8e0] px-4 py-2.5">
        <span className="font-mono text-[11px] font-medium text-[#161719]">
          {PROFILE.name} — Resume.pdf
        </span>
        <div className="flex items-center gap-2">
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#161719]/30 px-2.5 py-1 font-mono text-[10px] font-medium text-[#161719] uppercase hover:bg-[#161719] hover:text-[#f6f3ed]"
          >
            <ExternalLink className="h-3 w-3" />
            Open Tab
          </a>
          <a
            href={resumeUrl}
            download="SARTHAK CV SWE.pdf"
            className="inline-flex items-center gap-1.5 border border-[#161719] bg-[#161719] px-2.5 py-1 font-mono text-[10px] font-medium text-[#f6f3ed] uppercase hover:bg-[#d95427] hover:border-[#d95427]"
          >
            <Download className="h-3 w-3" />
            Download
          </a>
        </div>
      </div>
      <div className="flex-1 bg-[#1f2124] p-2">
        <iframe
          src={resumeUrl}
          title={`${PROFILE.name} Resume PDF`}
          className="h-full w-full border border-[#161719] bg-white"
        />
      </div>
    </div>
  );
}
