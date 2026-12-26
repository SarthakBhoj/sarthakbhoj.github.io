import { create } from 'zustand';
import { ARCHITECTURE_TEMPLATES } from '../data/architectureTemplates';
import { COMPONENT_DEF_BY_TYPE } from '../simulation/componentBehaviors';
import { simulateArchitecture } from '../simulation/packetSimulator';
import { validateArchitecture } from '../simulation/graphValidator';
import type {
  ArchitectureEdge,
  ArchitectureNode,
  ComponentProperties,
  ComponentTypeId,
  ConnectionType,
  FailureConfiguration,
  SimulationResult,
  ValidationResult,
} from '../simulation/simulationTypes';

export interface SavedArchitectureRecord {
  id: string;
  name: string;
  savedAt: string;
  method: 'GET' | 'POST';
  path: string;
  sourceNodeId: string;
  targetNodeId?: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

const STORAGE_KEY = 'sarthak_os_arch_saved_v1';

function loadSavedList(): SavedArchitectureRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedList(list: SavedArchitectureRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

function cloneTemplate(templateId: string) {
  const tpl =
    ARCHITECTURE_TEMPLATES.find((t) => t.id === templateId) ??
    ARCHITECTURE_TEMPLATES[0];
  return {
    tpl,
    nodes: tpl.nodes.map((n) => ({
      ...n,
      position: { ...n.position },
      properties: { ...n.properties },
    })),
    edges: tpl.edges.map((e) => ({ ...e })),
  };
}

const initial = cloneTemplate('basic-web');
const emptyFailures: FailureConfiguration = {
  nodeOverrides: {},
  edgeLatencyOverrides: {},
};

let seqCounter = 100;
let reqCounter = 1;

interface ArchitectureStore {
  templateId: string;
  architectureName: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;

  requestMethod: 'GET' | 'POST';
  requestPath: string;
  sourceNodeId: string;
  targetNodeId?: string;

  failures: FailureConfiguration;
  validation: ValidationResult;
  simulationResult: SimulationResult | null;

  playbackPlaying: boolean;
  activeTraceIndex: number;

  savedArchitectures: SavedArchitectureRecord[];
  activeChallengeId: string | null;

  loadTemplate: (id: string) => void;
  newBlankArchitecture: () => void;
  setArchitectureName: (name: string) => void;

  addNode: (type: ComponentTypeId, position: { x: number; y: number }) => void;
  updateNodePosition: (id: string, position: { x: number; y: number }) => void;
  updateNodeProps: (id: string, patch: Partial<ComponentProperties>) => void;
  duplicateNode: (id: string) => void;
  deleteNode: (id: string) => void;

  addEdge: (source: string, target: string) => void;
  updateEdge: (id: string, patch: Partial<ArchitectureEdge>) => void;
  deleteEdge: (id: string) => void;

  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;

  setRequestConfig: (patch: {
    method?: 'GET' | 'POST';
    path?: string;
    sourceNodeId?: string;
    targetNodeId?: string | undefined;
  }) => void;

  setNodeFailure: (
    nodeId: string,
    patch: Partial<FailureConfiguration['nodeOverrides'][string]> | null
  ) => void;
  setEdgeLatencyFailure: (edgeId: string, extraMs: number) => void;
  resetFailures: () => void;

  runValidate: () => ValidationResult;
  runSimulation: () => void;
  setPlaybackPlaying: (playing: boolean) => void;
  stepTraceForward: () => void;
  stepTraceBack: () => void;
  selectTraceEvent: (index: number) => void;
  replayTrace: () => void;
  clearSimulation: () => void;

  saveCurrentArchitecture: (name?: string) => void;
  loadSavedArchitecture: (id: string) => void;
  deleteSavedArchitecture: (id: string) => void;
  importArchitectureJson: (jsonText: string) => { ok: boolean; error?: string };

  setActiveChallengeId: (id: string | null) => void;
}

export const useArchitectureStore = create<ArchitectureStore>((set, get) => {
  const revalidate = (
    nodes: ArchitectureNode[],
    edges: ArchitectureEdge[],
    sourceNodeId: string,
    targetNodeId?: string
  ) => validateArchitecture(nodes, edges, sourceNodeId, targetNodeId);

  return {
    templateId: initial.tpl.id,
    architectureName: initial.tpl.name,
    nodes: initial.nodes,
    edges: initial.edges,
    selectedNodeId: null,
    selectedEdgeId: null,

    requestMethod: initial.tpl.requestMethod,
    requestPath: initial.tpl.requestPath,
    sourceNodeId: initial.tpl.sourceNodeId,
    targetNodeId: initial.tpl.targetNodeId,

    failures: emptyFailures,
    validation: validateArchitecture(
      initial.nodes,
      initial.edges,
      initial.tpl.sourceNodeId,
      initial.tpl.targetNodeId
    ),
    simulationResult: null,
    playbackPlaying: false,
    activeTraceIndex: -1,

    savedArchitectures: loadSavedList(),
    activeChallengeId: null,

    loadTemplate: (id) => {
      const cloned = cloneTemplate(id);
      set({
        templateId: cloned.tpl.id,
        architectureName: cloned.tpl.name,
        nodes: cloned.nodes,
        edges: cloned.edges,
        selectedNodeId: null,
        selectedEdgeId: null,
        requestMethod: cloned.tpl.requestMethod,
        requestPath: cloned.tpl.requestPath,
        sourceNodeId: cloned.tpl.sourceNodeId,
        targetNodeId: cloned.tpl.targetNodeId,
        failures: { nodeOverrides: {}, edgeLatencyOverrides: {} },
        validation: validateArchitecture(
          cloned.nodes,
          cloned.edges,
          cloned.tpl.sourceNodeId,
          cloned.tpl.targetNodeId
        ),
        simulationResult: null,
        playbackPlaying: false,
        activeTraceIndex: -1,
      });
    },

    newBlankArchitecture: () => {
      const clientDef = COMPONENT_DEF_BY_TYPE.client;
      const clientNode: ArchitectureNode = {
        id: `node-${seqCounter++}`,
        type: 'client',
        position: { x: 80, y: 160 },
        properties: { label: clientDef.name, ...clientDef.defaultProps },
      };
      set({
        templateId: 'custom',
        architectureName: 'Custom Architecture',
        nodes: [clientNode],
        edges: [],
        selectedNodeId: clientNode.id,
        selectedEdgeId: null,
        requestMethod: 'GET',
        requestPath: '/api/v1/resource',
        sourceNodeId: clientNode.id,
        targetNodeId: undefined,
        failures: { nodeOverrides: {}, edgeLatencyOverrides: {} },
        validation: validateArchitecture([clientNode], [], clientNode.id),
        simulationResult: null,
        playbackPlaying: false,
        activeTraceIndex: -1,
      });
    },

    setArchitectureName: (name) => set({ architectureName: name }),

    addNode: (type, position) =>
      set((state) => {
        const def = COMPONENT_DEF_BY_TYPE[type];
        const countSame = state.nodes.filter((n) => n.type === type).length;
        const label = countSame > 0 ? `${def.name} ${countSame + 1}` : def.name;
        const newNode: ArchitectureNode = {
          id: `node-${seqCounter++}`,
          type,
          position,
          properties: { label, ...def.defaultProps },
        };
        const nodes = [...state.nodes, newNode];
        return {
          nodes,
          selectedNodeId: newNode.id,
          selectedEdgeId: null,
          validation: revalidate(nodes, state.edges, state.sourceNodeId, state.targetNodeId),
        };
      }),

    updateNodePosition: (id, position) =>
      set((state) => ({
        nodes: state.nodes.map((n) =>
          n.id === id ? { ...n, position } : n
        ),
      })),

    updateNodeProps: (id, patch) =>
      set((state) => {
        const nodes = state.nodes.map((n) =>
          n.id === id ? { ...n, properties: { ...n.properties, ...patch } } : n
        );
        return {
          nodes,
          validation: revalidate(nodes, state.edges, state.sourceNodeId, state.targetNodeId),
        };
      }),

    duplicateNode: (id) =>
      set((state) => {
        const orig = state.nodes.find((n) => n.id === id);
        if (!orig) return state;
        const copy: ArchitectureNode = {
          id: `node-${seqCounter++}`,
          type: orig.type,
          position: { x: orig.position.x + 40, y: orig.position.y + 50 },
          properties: {
            ...orig.properties,
            label: `${orig.properties.label} (Copy)`,
          },
        };
        const nodes = [...state.nodes, copy];
        return {
          nodes,
          selectedNodeId: copy.id,
          selectedEdgeId: null,
          validation: revalidate(nodes, state.edges, state.sourceNodeId, state.targetNodeId),
        };
      }),

    deleteNode: (id) =>
      set((state) => {
        const nodes = state.nodes.filter((n) => n.id !== id);
        const edges = state.edges.filter(
          (e) => e.source !== id && e.target !== id
        );
        const nextSource =
          state.sourceNodeId === id ? nodes[0]?.id ?? '' : state.sourceNodeId;
        const nextTarget =
          state.targetNodeId === id ? undefined : state.targetNodeId;
        return {
          nodes,
          edges,
          sourceNodeId: nextSource,
          targetNodeId: nextTarget,
          selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
          validation: revalidate(nodes, edges, nextSource, nextTarget),
          simulationResult: null,
          playbackPlaying: false,
          activeTraceIndex: -1,
        };
      }),

    addEdge: (source, target) =>
      set((state) => {
        if (source === target) return state;
        const exists = state.edges.some(
          (e) => e.source === source && e.target === target
        );
        if (exists) return state;

        const srcNode = state.nodes.find((n) => n.id === source);
        const tgtNode = state.nodes.find((n) => n.id === target);
        if (!srcNode || !tgtNode) return state;

        const srcDef = COMPONENT_DEF_BY_TYPE[srcNode.type];
        const tgtDef = COMPONENT_DEF_BY_TYPE[tgtNode.type];
        if (!srcDef.providesOutput || !tgtDef.acceptsInput) {
          return {
            validation: revalidate(
              state.nodes,
              [
                ...state.edges,
                {
                  id: `edge-${seqCounter++}`,
                  source,
                  target,
                  sourcePort: 'out',
                  targetPort: 'in',
                  connectionType: srcDef.defaultConnectionType,
                },
              ],
              state.sourceNodeId,
              state.targetNodeId
            ),
          };
        }

        let connType: ConnectionType = srcDef.defaultConnectionType;
        if (tgtNode.type === 'redis-cache') connType = 'Cache Lookup';
        else if (
          tgtNode.type === 'postgresql' ||
          tgtNode.type === 'mysql' ||
          tgtNode.type === 'mongodb'
        )
          connType = 'Database Query';
        else if (
          tgtNode.type === 'message-broker' ||
          tgtNode.type === 'message-queue' ||
          srcNode.type === 'message-broker' ||
          srcNode.type === 'message-queue'
        )
          connType = 'Message Event';

        const newEdge: ArchitectureEdge = {
          id: `edge-${seqCounter++}`,
          source,
          target,
          sourcePort: 'out',
          targetPort: 'in',
          connectionType: connType,
          latencyMs: 4,
        };
        const edges = [...state.edges, newEdge];
        return {
          edges,
          selectedEdgeId: newEdge.id,
          selectedNodeId: null,
          validation: revalidate(state.nodes, edges, state.sourceNodeId, state.targetNodeId),
        };
      }),

    updateEdge: (id, patch) =>
      set((state) => ({
        edges: state.edges.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      })),

    deleteEdge: (id) =>
      set((state) => {
        const edges = state.edges.filter((e) => e.id !== id);
        return {
          edges,
          selectedEdgeId: state.selectedEdgeId === id ? null : state.selectedEdgeId,
          validation: revalidate(state.nodes, edges, state.sourceNodeId, state.targetNodeId),
          simulationResult: null,
          playbackPlaying: false,
          activeTraceIndex: -1,
        };
      }),

    selectNode: (id) => set({ selectedNodeId: id, selectedEdgeId: null }),
    selectEdge: (id) => set({ selectedEdgeId: id, selectedNodeId: null }),

    setRequestConfig: (patch) =>
      set((state) => {
        const sourceNodeId = patch.sourceNodeId ?? state.sourceNodeId;
        const targetNodeId =
          'targetNodeId' in patch ? patch.targetNodeId : state.targetNodeId;
        return {
          requestMethod: patch.method ?? state.requestMethod,
          requestPath: patch.path ?? state.requestPath,
          sourceNodeId,
          targetNodeId,
          validation: revalidate(state.nodes, state.edges, sourceNodeId, targetNodeId),
        };
      }),

    setNodeFailure: (nodeId, patch) =>
      set((state) => {
        const nextOverrides = { ...state.failures.nodeOverrides };
        if (patch === null) {
          delete nextOverrides[nodeId];
        } else {
          nextOverrides[nodeId] = { ...nextOverrides[nodeId], ...patch };
        }
        return {
          failures: { ...state.failures, nodeOverrides: nextOverrides },
        };
      }),

    setEdgeLatencyFailure: (edgeId, extraMs) =>
      set((state) => {
        const nextEdges = { ...state.failures.edgeLatencyOverrides };
        if (extraMs <= 0) delete nextEdges[edgeId];
        else nextEdges[edgeId] = extraMs;
        return {
          failures: { ...state.failures, edgeLatencyOverrides: nextEdges },
        };
      }),

    resetFailures: () =>
      set({
        failures: { nodeOverrides: {}, edgeLatencyOverrides: {} },
      }),

    runValidate: () => {
      const state = get();
      const validation = validateArchitecture(
        state.nodes,
        state.edges,
        state.sourceNodeId,
        state.targetNodeId
      );
      set({ validation });
      return validation;
    },

    runSimulation: () => {
      const state = get();
      const { validation, result } = simulateArchitecture(
        state.nodes,
        state.edges,
        {
          requestId: `REQ-${String(reqCounter++).padStart(3, '0')}`,
          method: state.requestMethod,
          path: state.requestPath,
          sourceNodeId: state.sourceNodeId,
          targetNodeId: state.targetNodeId,
        },
        state.failures
      );

      set({
        validation,
        simulationResult: result,
        activeTraceIndex: result && result.trace.length > 0 ? 0 : -1,
        playbackPlaying: Boolean(result && result.trace.length > 0),
      });
    },

    setPlaybackPlaying: (playing) => set({ playbackPlaying: playing }),

    stepTraceForward: () =>
      set((state) => {
        const len = state.simulationResult?.trace.length ?? 0;
        if (len === 0) return state;
        const next = Math.min(len - 1, state.activeTraceIndex + 1);
        return {
          activeTraceIndex: next,
          playbackPlaying: next < len - 1 ? state.playbackPlaying : false,
        };
      }),

    stepTraceBack: () =>
      set((state) => {
        const len = state.simulationResult?.trace.length ?? 0;
        if (len === 0) return state;
        return {
          playbackPlaying: false,
          activeTraceIndex: Math.max(0, state.activeTraceIndex - 1),
        };
      }),

    selectTraceEvent: (index) =>
      set({ playbackPlaying: false, activeTraceIndex: index }),

    replayTrace: () =>
      set((state) => ({
        activeTraceIndex:
          state.simulationResult && state.simulationResult.trace.length > 0
            ? 0
            : -1,
        playbackPlaying: Boolean(
          state.simulationResult && state.simulationResult.trace.length > 0
        ),
      })),

    clearSimulation: () =>
      set({
        simulationResult: null,
        playbackPlaying: false,
        activeTraceIndex: -1,
      }),

    saveCurrentArchitecture: (name) => {
      const state = get();
      const rec: SavedArchitectureRecord = {
        id: `arch-${Date.now()}`,
        name: name?.trim() || state.architectureName || 'Saved Architecture',
        savedAt: new Date().toISOString(),
        method: state.requestMethod,
        path: state.requestPath,
        sourceNodeId: state.sourceNodeId,
        targetNodeId: state.targetNodeId,
        nodes: state.nodes,
        edges: state.edges,
      };
      const updated = [rec, ...state.savedArchitectures.slice(0, 14)];
      persistSavedList(updated);
      set({ savedArchitectures: updated });
    },

    loadSavedArchitecture: (id) => {
      const rec = get().savedArchitectures.find((s) => s.id === id);
      if (!rec) return;
      set({
        templateId: 'saved',
        architectureName: rec.name,
        nodes: rec.nodes,
        edges: rec.edges,
        requestMethod: rec.method,
        requestPath: rec.path,
        sourceNodeId: rec.sourceNodeId,
        targetNodeId: rec.targetNodeId,
        selectedNodeId: null,
        selectedEdgeId: null,
        failures: { nodeOverrides: {}, edgeLatencyOverrides: {} },
        validation: validateArchitecture(
          rec.nodes,
          rec.edges,
          rec.sourceNodeId,
          rec.targetNodeId
        ),
        simulationResult: null,
        playbackPlaying: false,
        activeTraceIndex: -1,
      });
    },

    deleteSavedArchitecture: (id) => {
      const updated = get().savedArchitectures.filter((s) => s.id !== id);
      persistSavedList(updated);
      set({ savedArchitectures: updated });
    },

    importArchitectureJson: (jsonText) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<SavedArchitectureRecord> & {
          requestMethod?: 'GET' | 'POST';
          requestPath?: string;
        };
        if (
          !Array.isArray(parsed.nodes) ||
          parsed.nodes.length === 0 ||
          !Array.isArray(parsed.edges)
        ) {
          return {
            ok: false,
            error: 'JSON must contain at least one valid node and an `edges` array.',
          };
        }
        for (const n of parsed.nodes) {
          if (!n.id || !n.type || !COMPONENT_DEF_BY_TYPE[n.type] || !n.position) {
            return { ok: false, error: `Invalid or unknown component node: ${n?.type}` };
          }
        }
        const nodeIds = new Set(parsed.nodes.map((n) => n.id));
        for (const e of parsed.edges) {
          if (!e.id || !nodeIds.has(e.source) || !nodeIds.has(e.target)) {
            return { ok: false, error: `Edge ${e?.id} references missing nodes.` };
          }
        }

        const src =
          parsed.sourceNodeId && nodeIds.has(parsed.sourceNodeId)
            ? parsed.sourceNodeId
            : parsed.nodes[0]?.id ?? '';
        set({
          templateId: 'imported',
          architectureName: parsed.name || 'Imported Architecture',
          nodes: parsed.nodes,
          edges: parsed.edges,
          requestMethod: parsed.requestMethod || parsed.method || 'GET',
          requestPath: parsed.requestPath || parsed.path || '/api/v1/resource',
          sourceNodeId: src,
          targetNodeId: parsed.targetNodeId,
          selectedNodeId: null,
          selectedEdgeId: null,
          failures: { nodeOverrides: {}, edgeLatencyOverrides: {} },
          validation: validateArchitecture(
            parsed.nodes,
            parsed.edges,
            src,
            parsed.targetNodeId
          ),
          simulationResult: null,
          playbackPlaying: false,
          activeTraceIndex: -1,
        });
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
        };
      }
    },

    setActiveChallengeId: (id) => set({ activeChallengeId: id }),
  };
});
