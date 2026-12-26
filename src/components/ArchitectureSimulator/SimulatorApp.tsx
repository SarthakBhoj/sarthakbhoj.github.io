import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  BookOpen,
  CheckSquare,
  Download,
  FilePlus2,
  FolderOpen,
  HelpCircle,
  LogOut,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  Target,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ARCHITECTURE_TEMPLATES } from '../../data/architectureTemplates';
import { DESIGN_CHALLENGES } from '../../data/designChallenges';
import type { ComponentTypeId } from '../../simulation/simulationTypes';
import { useArchitectureStore } from '../../store/architectureStore';
import { ArchitectureCanvas } from './ArchitectureCanvas';
import { ChallengePanel } from './ChallengePanel';
import { ComponentInspector } from './ComponentInspector';
import { ComponentPalette } from './ComponentPalette';
import { ConceptInspector } from './ConceptInspector';
import { FailureInjection } from './FailureInjection';
import { PacketTrace } from './PacketTrace';

interface SimulatorAppProps {
  initialConceptId?: string | null;
  onExitConsole: () => void;
}

type SimulatorView = 'canvas' | 'concepts' | 'challenges';

export function SimulatorApp({ initialConceptId, onExitConsole }: SimulatorAppProps) {
  const [activeView, setActiveView] = useState<SimulatorView>(
    initialConceptId ? 'concepts' : 'canvas'
  );
  const [showFailureDrawer, setShowFailureDrawer] = useState(false);
  const [showPersistenceModal, setShowPersistenceModal] = useState(false);
  const [showGuideBanner, setShowGuideBanner] = useState(true);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const templateId = useArchitectureStore((s) => s.templateId);
  const architectureName = useArchitectureStore((s) => s.architectureName);
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const validation = useArchitectureStore((s) => s.validation);
  const savedArchitectures = useArchitectureStore((s) => s.savedArchitectures);
  const activeChallengeId = useArchitectureStore((s) => s.activeChallengeId);
  const requestMethod = useArchitectureStore((s) => s.requestMethod);
  const requestPath = useArchitectureStore((s) => s.requestPath);
  const sourceNodeId = useArchitectureStore((s) => s.sourceNodeId);
  const targetNodeId = useArchitectureStore((s) => s.targetNodeId);

  const loadTemplate = useArchitectureStore((s) => s.loadTemplate);
  const newBlankArchitecture = useArchitectureStore((s) => s.newBlankArchitecture);
  const setArchitectureName = useArchitectureStore((s) => s.setArchitectureName);
  const addNode = useArchitectureStore((s) => s.addNode);
  const runValidate = useArchitectureStore((s) => s.runValidate);
  const runSimulation = useArchitectureStore((s) => s.runSimulation);
  const clearSimulation = useArchitectureStore((s) => s.clearSimulation);
  const saveCurrentArchitecture = useArchitectureStore((s) => s.saveCurrentArchitecture);
  const loadSavedArchitecture = useArchitectureStore((s) => s.loadSavedArchitecture);
  const deleteSavedArchitecture = useArchitectureStore((s) => s.deleteSavedArchitecture);
  const importArchitectureJson = useArchitectureStore((s) => s.importArchitectureJson);

  const activeChallenge = DESIGN_CHALLENGES.find((c) => c.id === activeChallengeId);

  useEffect(() => {
    if (initialConceptId) {
      setActiveView('concepts');
    }
  }, [initialConceptId]);

  const handleAddComponent = (type: ComponentTypeId) => {
    const offset = (nodes.length % 5) * 45;
    addNode(type, { x: 260 + offset, y: 120 + offset });
  };

  const handleExportJson = () => {
    const payload = {
      name: architectureName,
      requestMethod,
      requestPath,
      sourceNodeId,
      targetNodeId,
      nodes,
      edges,
      exportedAt: new Date().toISOString(),
    };
    const text = JSON.stringify(payload, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${architectureName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'architecture'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = () => {
    const res = importArchitectureJson(importText);
    if (res.ok) {
      setImportStatus('Imported valid architecture configuration onto canvas.');
      setImportText('');
      setActiveView('canvas');
    } else {
      setImportStatus(`Import error: ${res.error}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0b1118]/94 p-2 backdrop-blur-xs md:p-4"
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="voxel-dark-console flex h-full w-full flex-col overflow-hidden border-2 border-[#273747] bg-[#101821] text-[#D9C9A9] shadow-[0_28px_72px_rgba(0,0,0,0.65)]">
        {/* Top Console Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719] bg-[#161719] px-3.5 py-2 text-[#f6f3ed]">
          <div className="flex items-center gap-3">
            <span className="bg-[#d95427] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#f6f3ed] uppercase">
              SECTOR 04
            </span>
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-[#ff865c] uppercase">
                Architecture Simulator — Design, Connect, Trace
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="Architecture Name"
                  value={architectureName}
                  onChange={(e) => setArchitectureName(e.target.value)}
                  className="w-56 border-b border-transparent bg-transparent font-display text-sm font-bold text-[#f6f3ed] focus:border-[#d95427] focus:outline-none sm:w-72"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Primary Console Tabs */}
            <button
              type="button"
              onClick={() => setActiveView('canvas')}
              className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                activeView === 'canvas'
                  ? 'border-[#d95427] bg-[#d95427] text-white'
                  : 'border-[#f6f3ed]/25 bg-[#23262b] text-[#d6d1c7] hover:border-[#f6f3ed]/60'
              }`}
            >
              Simulator Canvas
            </button>
            <button
              type="button"
              onClick={() => setActiveView('concepts')}
              className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                activeView === 'concepts'
                  ? 'border-[#d95427] bg-[#d95427] text-white'
                  : 'border-[#f6f3ed]/25 bg-[#23262b] text-[#d6d1c7] hover:border-[#f6f3ed]/60'
              }`}
            >
              <BookOpen className="h-3 w-3" /> Concepts (13)
            </button>
            <button
              type="button"
              onClick={() => setActiveView('challenges')}
              className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                activeView === 'challenges'
                  ? 'border-[#d95427] bg-[#d95427] text-white'
                  : 'border-[#f6f3ed]/25 bg-[#23262b] text-[#d6d1c7] hover:border-[#f6f3ed]/60'
              }`}
            >
              <Target className="h-3 w-3" /> Challenges (5)
            </button>
            <button
              type="button"
              onClick={() => setShowPersistenceModal(true)}
              className="inline-flex items-center gap-1 border border-[#f6f3ed]/25 bg-[#23262b] px-2.5 py-1 font-mono text-[10px] text-[#f6f3ed] uppercase hover:border-[#d95427]"
            >
              <FolderOpen className="h-3 w-3" /> Save / JSON ({savedArchitectures.length})
            </button>
            <button
              type="button"
              onClick={() => setShowGuideBanner((v) => !v)}
              title="Toggle Quick Guide"
              className="border border-[#f6f3ed]/25 bg-[#23262b] p-1 text-[#d6d1c7] hover:border-[#f6f3ed]/60"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onExitConsole}
              className="inline-flex items-center gap-1.5 border border-[#f6f3ed] bg-[#f6f3ed] px-2.5 py-1 font-mono text-[10px] font-bold text-[#161719] uppercase hover:border-[#d95427] hover:bg-[#d95427] hover:text-white"
            >
              <LogOut className="h-3 w-3" />
              Exit Console
            </button>
          </div>
        </header>

            {/* Secondary Simulation Toolbar (Canvas View) */}
        {activeView === 'canvas' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273747] bg-[#141f2b] px-3 py-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={newBlankArchitecture}
                className="inline-flex items-center gap-1 border border-[#273747] bg-[#16212e] px-2 py-1 font-mono text-[10px] text-[#D9C9A9] hover:border-[#E88745]"
              >
                <FilePlus2 className="h-3 w-3" /> New
              </button>

              <div className="flex items-center gap-1 border-l border-[#273747] pl-2">
                <span className="font-mono text-[9px] font-bold text-[#8d9baa] uppercase">
                  Templates:
                </span>
                {ARCHITECTURE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => loadTemplate(tpl.id)}
                    title={tpl.description}
                    className={`border px-2 py-1 font-mono text-[10px] transition-colors ${
                      templateId === tpl.id
                        ? 'border-[#E88745] bg-[#E88745] font-semibold text-[#101821]'
                        : 'border-[#273747] bg-[#16212e] text-[#D9C9A9] hover:border-[#E88745]'
                    }`}
                  >
                    {tpl.code} {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowFailureDrawer((v) => !v)}
                className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${
                  showFailureDrawer
                    ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                    : 'border-[#161719]/40 bg-[#f6f3ed] text-[#161719] hover:border-[#b91c1c] hover:text-[#b91c1c]'
                }`}
              >
                <AlertOctagon className="h-3 w-3" />
                Failure Lab
              </button>

              <button
                type="button"
                onClick={runValidate}
                className="inline-flex items-center gap-1 border border-[#161719]/40 bg-[#f6f3ed] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#161719] uppercase hover:border-[#161719]"
              >
                <ShieldCheck className="h-3 w-3 text-[#0f766e]" />
                Validate
              </button>

              <button
                type="button"
                onClick={runSimulation}
                disabled={!validation.canSimulate}
                title={
                  validation.canSimulate
                    ? 'Execute deterministic packet trace'
                    : 'Fix validation failures before running simulation'
                }
                className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-1 font-mono text-[10px] font-bold text-white uppercase hover:bg-[#b8421b] disabled:cursor-not-allowed disabled:border-[#8c877c] disabled:bg-[#8c877c]"
              >
                <Play className="h-3 w-3" />
                Run Simulation
              </button>

              <button
                type="button"
                onClick={clearSimulation}
                title="Clear trace & return to editing"
                className="inline-flex items-center gap-1 border border-[#161719]/40 bg-[#f6f3ed] px-2 py-1 font-mono text-[10px] text-[#161719] hover:border-[#161719]"
              >
                <RotateCcw className="h-3 w-3" /> Reset Trace
              </button>
            </div>
          </div>
        )}

        {/* Quick Visitor Intro / Challenge Strip */}
        {showGuideBanner && activeView === 'canvas' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/25 bg-[#fbf9f4] px-3 py-1.5 font-mono text-[10px] text-[#3a3833]">
            <span>
              <strong className="text-[#d95427]">WORKFLOW:</strong> Drag components from the left palette → Wire OUT port to IN port → Configure latency/timeouts on right → Click <strong>RUN SIMULATION</strong> → Inject faults in Failure Lab.
            </span>
            <button
              type="button"
              onClick={() => setShowGuideBanner(false)}
              className="text-[#6d6960] hover:text-[#161719]"
              aria-label="Dismiss guide"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {activeChallenge && activeView === 'canvas' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d95427]/40 bg-[#d95427]/10 px-3 py-1.5 font-mono text-[10px]">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-3.5 w-3.5 text-[#d95427]" />
              <span>
                <strong>Challenge {activeChallenge.number}:</strong> {activeChallenge.objective}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('challenges')}
              className="bg-[#161719] px-2 py-0.5 text-[9px] text-[#f6f3ed] uppercase"
            >
              Inspect Result
            </button>
          </div>
        )}

        {/* Optional Collapsible Failure Injection Panel */}
        {showFailureDrawer && activeView === 'canvas' && (
          <div className="border-b border-[#161719] bg-[#eae5db] p-2.5">
            <FailureInjection />
          </div>
        )}

        {/* Main Content Switcher */}
        {activeView === 'concepts' ? (
          <ConceptInspector
            initialConceptId={initialConceptId}
            onAppliedTemplate={() => setActiveView('canvas')}
          />
        ) : activeView === 'challenges' ? (
          <ChallengePanel onReturnToCanvas={() => setActiveView('canvas')} />
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* 3-Column Editor Workspace */}
            <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
              <div className="hidden h-full overflow-hidden md:col-span-3 md:block lg:col-span-2">
                <ComponentPalette
                  onAddComponent={handleAddComponent}
                  allowedTypes={activeChallenge?.allowedTypes ?? null}
                />
              </div>

              <div className="relative h-full min-h-[260px] overflow-hidden md:col-span-6 lg:col-span-7">
                <ArchitectureCanvas />
                {/* Mobile quick-add strip */}
                <div className="absolute bottom-2 left-2 z-10 flex flex-wrap gap-1 md:hidden">
                  {(['client', 'api-gateway', 'backend-service', 'redis-cache', 'postgresql'] as ComponentTypeId[]).map(
                    (t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleAddComponent(t)}
                        className="border border-[#161719] bg-[#f6f3ed] px-1.5 py-0.5 font-mono text-[9px] uppercase"
                      >
                        +{t.split('-')[0]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="hidden h-full overflow-hidden md:col-span-3 md:block lg:col-span-3">
                <ComponentInspector />
              </div>
            </div>

            {/* Bottom Synchronized Packet Trace Panel */}
            <div className="h-44 shrink-0 overflow-hidden sm:h-48">
              <PacketTrace />
            </div>
          </div>
        )}
      </div>

      {/* Save / Load / JSON Import-Export Dialog */}
      {showPersistenceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151618]/65 p-4"
          onClick={() => setShowPersistenceModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border-2 border-[#161719] bg-[#f6f3ed] shadow-[0_24px_60px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center justify-between border-b border-[#161719] bg-[#eae5db] px-4 py-2.5">
              <div>
                <p className="font-mono text-[9px] text-[#d95427] uppercase">
                  Browser Local Storage (No Remote Account Sync)
                </p>
                <h3 className="font-display text-sm font-bold text-[#161719]">
                  Save, Load & JSON Configuration Exchange
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPersistenceModal(false)}
                className="border border-[#161719]/40 bg-[#f6f3ed] p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border border-[#161719]/25 bg-[#fbf9f4] p-3">
                <div>
                  <p className="font-mono text-[10px] font-bold text-[#161719] uppercase">
                    Current: {architectureName}
                  </p>
                  <p className="font-mono text-[9px] text-[#5a5751]">
                    {nodes.length} nodes · {edges.length} connections
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => saveCurrentArchitecture(architectureName)}
                    className="inline-flex items-center gap-1 border border-[#161719] bg-[#161719] px-2.5 py-1 font-mono text-[10px] text-[#f6f3ed] uppercase hover:border-[#d95427] hover:bg-[#d95427]"
                  >
                    <Save className="h-3 w-3" /> Save Locally
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1 border border-[#161719]/40 bg-[#f6f3ed] px-2.5 py-1 font-mono text-[10px] text-[#161719] uppercase hover:border-[#161719]"
                  >
                    <Download className="h-3 w-3" /> Export JSON
                  </button>
                </div>
              </div>

              <div>
                <p className="mb-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
                  Saved Architectures ({savedArchitectures.length})
                </p>
                {savedArchitectures.length === 0 ? (
                  <p className="border border-[#161719]/15 bg-[#fbf9f4] p-3 font-mono text-[10px] text-[#6d6960]">
                    No locally saved architectures yet. Click &ldquo;Save Locally&rdquo; above to snapshot your design.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {savedArchitectures.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between border border-[#161719]/25 bg-[#fbf9f4] px-3 py-2"
                      >
                        <div>
                          <p className="font-display text-xs font-bold text-[#161719]">
                            {rec.name}
                          </p>
                          <p className="font-mono text-[9px] text-[#5a5751]">
                            {rec.nodes.length} nodes · {rec.edges.length} edges ·{' '}
                            {new Date(rec.savedAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              loadSavedArchitecture(rec.id);
                              setShowPersistenceModal(false);
                              setActiveView('canvas');
                            }}
                            className="border border-[#161719] bg-[#161719] px-2 py-0.5 font-mono text-[9px] text-[#f6f3ed] uppercase hover:bg-[#d95427] hover:border-[#d95427]"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSavedArchitecture(rec.id)}
                            className="border border-[#b91c1c]/40 p-1 text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#161719]/20 pt-3">
                <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
                  <Upload className="h-3.5 w-3.5 text-[#d95427]" />
                  Import Architecture JSON
                </p>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='Paste exported architecture JSON ({ "nodes": [...], "edges": [...] })'
                  className="w-full border border-[#161719]/35 bg-white p-2 font-mono text-[10px] text-[#161719]"
                />
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] text-[#5a5751]">
                    {importStatus ?? 'JSON schema is strictly validated before loading.'}
                  </span>
                  <button
                    type="button"
                    onClick={handleImportSubmit}
                    disabled={!importText.trim()}
                    className="border border-[#161719] bg-[#161719] px-2.5 py-1 font-mono text-[10px] text-[#f6f3ed] uppercase hover:bg-[#d95427] hover:border-[#d95427] disabled:opacity-40"
                  >
                    Validate & Import
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
