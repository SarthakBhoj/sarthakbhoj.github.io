import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProjectDetailView } from '../components/projects/ProjectDetailView';
import { PROJECTS } from '../data/projects';
import { useGitHubData } from '../hooks/useGitHubData';
import { useWindowStore } from '../store/useWindowStore';
import type { ProjectCategory } from '../types/os';

type FilterKey = 'All' | ProjectCategory;

const CATEGORIES: FilterKey[] = [
  'All',
  'Full-Stack & AI',
  'Backend & Security',
  'Android & Mobile',
  'Safety & Hostel',
];

export function ProjectsApp() {
  const [category, setCategory] = useState<FilterKey>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(PROJECTS[0].id);

  const { reposByName } = useGitHubData();
  const openRepoDetail = useWindowStore((s) => s.openRepoDetail);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catOk = category === 'All' || p.category === category;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [category, query]);

  const active =
    filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="flex h-full flex-col bg-[#f6f3ed]">
      {/* File Browser / Laboratory Toolbar */}
      <div className="flex flex-col gap-2.5 border-b border-[#161719] bg-[#ece8e0] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors ${
                category === cat
                  ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                  : 'border-[#161719]/20 bg-[#f6f3ed] text-[#45423d] hover:border-[#161719]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#7f7a71]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search index..."
            aria-label="Search projects"
            className="w-full border border-[#161719]/25 bg-[#f6f3ed] py-1 pr-3 pl-8 font-mono text-[11px] text-[#161719] outline-none focus:border-[#d95427] sm:w-48"
          />
        </label>
      </div>

      {/* Editorial Index Rail + Dossier */}
      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        <aside className="os-scroll shrink-0 divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719] bg-[#ece8e0]/50 md:w-72 md:border-r md:border-b-0">
          {filtered.length === 0 ? (
            <p className="p-4 font-mono text-[11px] text-[#5a5751]">
              No matching repositories.
            </p>
          ) : (
            filtered.map((project) => {
              const isSelected = active?.id === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedId(project.id)}
                  className={`flex w-full flex-col p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#161719] text-[#f6f3ed]'
                      : 'text-[#161719] hover:bg-[#f6f3ed]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] font-semibold ${
                        isSelected ? 'text-[#d95427]' : 'text-[#5a5751]'
                      }`}
                    >
                      {project.number}
                      {project.featured ? ' · FEATURED' : ''}
                    </span>
                    <span
                      className={`font-mono text-[9px] uppercase ${
                        isSelected ? 'text-[#f6f3ed]/55' : 'text-[#7f7a71]'
                      }`}
                    >
                      {project.primaryLanguages[0]}
                    </span>
                  </div>
                  <p className="font-display mt-1 text-sm font-bold tracking-tight">
                    {project.name}
                  </p>
                  <p
                    className={`mt-0.5 line-clamp-2 text-[11px] ${
                      isSelected ? 'text-[#f6f3ed]/70' : 'text-[#5a5751]'
                    }`}
                  >
                    {project.category}
                  </p>
                </button>
              );
            })
          )}
        </aside>

        <div className="os-scroll flex-1 overflow-y-auto">
          {active ? (
            <ProjectDetailView
              project={active}
              liveRepo={reposByName[active.repoName.toLowerCase()]}
              onPopOut={() => openRepoDetail(active.id)}
            />
          ) : (
            <div className="flex h-full items-center justify-center p-6 font-mono text-xs text-[#5a5751]">
              Select a repository from the index.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
