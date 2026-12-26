import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { LEETCODE_SNAPSHOTS } from '../data/leetcode';
import {
  EDUCATION,
  JOURNEY_MILESTONES,
  LEADERSHIP,
  PROFILE,
  STACK_LAYERS,
} from '../data/profile';
import { PROJECTS } from '../data/projects';
import { useWindowStore } from '../store/useWindowStore';

interface TerminalEntry {
  id: number;
  command?: string;
  lines: string[];
  tone?: 'default' | 'accent' | 'muted' | 'success';
}

const AVAILABLE_COMMANDS = [
  'help',
  'whoami',
  'about',
  'skills',
  'projects',
  'workbench',
  'journal',
  'github',
  'leetcode',
  'journey',
  'contact',
  'arcade',
  'clear',
  'date',
];

const INITIAL_LOG: TerminalEntry[] = [
  {
    id: 0,
    tone: 'muted',
    lines: [
      'SARTHAK.OS STUDIO SHELL  v2.0',
      'Type "help" to inspect available commands. Try hidden commands if curious.',
    ],
  },
];

export function TerminalApp() {
  const openApp = useWindowStore((s) => s.openApp);
  const pushToast = useWindowStore((s) => s.pushToast);

  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_LOG);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const counterRef = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  const append = (
    command: string,
    lines: string[],
    tone: TerminalEntry['tone'] = 'default'
  ) => {
    const id = counterRef.current++;
    setEntries((prev) => [...prev, { id, command, lines, tone }]);
  };

  const execute = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    setHistory((prev) => [...prev, cmd]);
    setHistoryIdx(-1);

    const lower = cmd.toLowerCase();

    if (lower === 'clear') {
      setEntries([]);
      return;
    }

    if (lower === 'help') {
      append(cmd, [
        'AVAILABLE COMMANDS:',
        '  help               List shell commands',
        '  whoami             Print identity summary',
        '  about              Education, leadership & philosophy',
        '  skills             Core & additional developer stack',
        '  projects           List all 6 verified repositories',
        '  workbench          Open Engineering Workbench',
        '  journal            Open Dev Journal notebook',
        '  github             GitHub profile & open window',
        '  leetcode           Separate LeetCode profile snapshots',
        '  journey            Show key milestones',
        '  contact            Show verified profiles & open desk',
        '  arcade             Launch Sarthak Arcade',
        '  date               Print local system date/time',
        '  clear              Clear terminal output',
      ]);
      return;
    }

    if (lower === 'workbench') {
      append(cmd, ['Opening Engineering Workbench...'], 'accent');
      openApp('workbench');
      return;
    }

    if (lower === 'journal') {
      append(cmd, ['Opening Dev Journal field notes...'], 'accent');
      openApp('journal');
      return;
    }

    if (lower === 'whoami') {
      append(cmd, [
        `${PROFILE.name} — ${PROFILE.title}`,
        `${PROFILE.subtitle} | ${PROFILE.location}`,
        `"${PROFILE.tagline}"`,
      ]);
      return;
    }

    if (lower === 'about') {
      append(cmd, [
        PROFILE.bio,
        '',
        'EDUCATION:',
        ...EDUCATION.map((e) => `  - ${e.degree}, ${e.institution} (${e.status})`),
        '',
        'LEADERSHIP:',
        ...LEADERSHIP.map((l) => `  - ${l.role}, ${l.organization}`),
      ]);
      return;
    }

    if (lower === 'skills') {
      const lines: string[] = [];
      STACK_LAYERS.forEach((group) => {
        lines.push(`[${group.tier}] ${group.label}`);
        lines.push(`  ${group.entries.map((e) => e.name).join(' · ')}`);
      });
      append(cmd, lines);
      return;
    }

    if (lower === 'projects') {
      append(
        cmd,
        PROJECTS.map(
          (p) =>
            `${p.number}  ${p.name.padEnd(18, ' ')} [${p.primaryLanguages.join('/')}]  ${p.url}`
        )
      );
      return;
    }

    if (lower === 'github') {
      append(cmd, [
        `GitHub: ${PROFILE.github}`,
        'Opening GitHub repository telemetry window...',
      ], 'accent');
      openApp('github');
      return;
    }

    if (lower === 'leetcode') {
      const lines = PROFILE.leetcode.flatMap((acc) => {
        const s = LEETCODE_SNAPSHOTS[acc.name];
        return [
          `• ${acc.name} (${acc.url})`,
          s
            ? `  Snapshot ${s.snapshotDate}: ${s.totalSolved} solved (E:${s.easySolved} M:${s.mediumSolved} H:${s.hardSolved}) | Acc: ${s.acceptanceRatePercent}%`
            : '  Snapshot unavailable — visit profile link.',
        ];
      });
      append(cmd, [...lines, 'Note: Accounts are kept strictly separate.']);
      return;
    }

    if (lower === 'journey') {
      append(
        cmd,
        JOURNEY_MILESTONES.map((m) => `${m.index}  [${m.phase}] ${m.title} — ${m.organization}`)
      );
      return;
    }

    if (lower === 'contact') {
      append(cmd, [
        `GitHub   : ${PROFILE.github}`,
        `LinkedIn : ${PROFILE.linkedin}`,
        `Email    : ${PROFILE.email ?? '(editable — not set yet)'}`,
        'Opening Contact desk...',
      ], 'accent');
      openApp('contact');
      return;
    }

    if (lower === 'arcade') {
      append(cmd, ['Booting SARTHAK ARCADE...'], 'accent');
      openApp('arcade');
      return;
    }

    if (lower === 'date') {
      append(cmd, [new Date().toString()]);
      return;
    }

    // Easter eggs
    if (lower === 'sudo hire-sarthak') {
      append(
        cmd,
        [
          '[sudo] password for visitor: ********',
          'Access granted. Good engineering taste detected.',
          'Opening Contact desk...',
        ],
        'success'
      );
      pushToast('sudo hire-sarthak', 'Opening Contact desk...', 'accent');
      openApp('contact');
      return;
    }

    if (lower === 'java -version') {
      append(cmd, [
        'openjdk version "17" LTS (preferred backend baseline)',
        'Runtime Environment: Spring Boot + Clean Architecture',
        'Status: Coffee-dependent.',
      ]);
      return;
    }

    if (lower === 'spring') {
      append(cmd, [
        '  .   ____          _            __ _ _',
        ' /\\\\ / ___\'_ __ _ _(_)_ __  __ _ \\ \\ \\ \\',
        '( ( )\\___ | \'_ | \'_| | \'_ \\/ _` | \\ \\ \\ \\',
        ' \\\\/  ___)| |_)| | | | | | | (_| |  ) ) ) )',
        '  \'  |____| .__|_| |_|_| |_|\\__, | / / / /',
        ' =========|_|==============|___/=/_/_/_/',
        ' :: Sarthak.OS Backend Kernel ::',
      ], 'success');
      return;
    }

    if (lower === 'ls' || lower === 'ls -la') {
      append(cmd, [
        'about.md     projects/    stack.spec   journey.log',
        'github.sh    leetcode.db  arcade.bin   resume.pdf   contact.txt',
      ]);
      return;
    }

    if (lower === 'cat coffee.log') {
      append(cmd, [
        'INFO  Brewing pour-over...',
        'INFO  No fabricated caffeine metrics recorded.',
        'INFO  Tip: try "sudo hire-sarthak" or "spring".',
      ]);
      return;
    }

    if (lower.startsWith('rm -rf')) {
      append(
        cmd,
        ['Nice try. Sarthak.OS is read-only for visitors.'],
        'accent'
      );
      return;
    }

    if (lower === 'ping sarthak.os') {
      append(cmd, [
        'PING sarthak.os (127.0.0.1): 56 data bytes',
        '64 bytes: icmp_seq=0 ttl=64 status=building_and_learning',
        '--- sarthak.os ping complete ---',
      ]);
      return;
    }

    append(
      cmd,
      [`Command not found: ${cmd}`, 'Type "help" for valid commands.'],
      'muted'
    );
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    execute(input);
    setInput('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx =
        historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = AVAILABLE_COMMANDS.find((c) =>
        c.startsWith(input.trim().toLowerCase())
      );
      if (match) setInput(match);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex h-full flex-col bg-[#121315] p-4 font-mono text-xs text-[#f6f3ed]"
    >
      <div className="os-scroll-dark flex-1 space-y-3 overflow-y-auto pr-1">
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command && (
              <p className="flex gap-2">
                <span className="shrink-0 text-[#d95427]">sarthak@studio ~ %</span>
                <span className="text-[#f6f3ed]">{entry.command}</span>
              </p>
            )}
            <div
              className={`space-y-0.5 pl-0 whitespace-pre-wrap break-words ${
                entry.tone === 'accent'
                  ? 'text-[#d95427]'
                  : entry.tone === 'success'
                    ? 'text-[#78c091]'
                    : entry.tone === 'muted'
                      ? 'text-[#f6f3ed]/55'
                      : 'text-[#f6f3ed]/85'
              }`}
            >
              {entry.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-3 flex items-center gap-2 border-t border-white/12 pt-3"
      >
        <span className="shrink-0 text-[#d95427]">sarthak@studio ~ %</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal command input"
          placeholder="type help"
          className="flex-1 bg-transparent text-[#f6f3ed] placeholder:text-[#f6f3ed]/25 outline-none"
        />
      </form>
    </div>
  );
}

