import '@xyflow/react/dist/style.css';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  ConnectionMode,
  Controls,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react';
import { AlertTriangle, Cable, Maximize2, ServerOff } from 'lucide-react';
import { COMPONENT_DEF_BY_TYPE } from '../../simulation/componentBehaviors';
import type {
  ArchitectureEdge,
  ArchitectureNode,
  ComponentDefinition,
  ComponentTypeId,
} from '../../simulation/simulationTypes';
import { useArchitectureStore } from '../../store/architectureStore';
import { getCategoryIcon, getTypeBadgeColor } from './ComponentPalette';

interface FlowNodeData extends Record<string, unknown> {
  archNode: ArchitectureNode;
  def: ComponentDefinition;
  isSource: boolean;
  isTarget: boolean;
  isActiveStep: boolean;
  traceStatus: 'OK' | 'WARN' | 'ERROR' | null;
  validationIssue: 'FAIL' | 'WARN' | null;
  isUnavailable: boolean;
  extraDelayMs: number;
  connectModeSourceId: string | null;
  onStartQuickConnect: (nodeId: string) => void;
  onFinishQuickConnect: (nodeId: string) => void;
}

interface FlowEdgeData extends Record<string, unknown> {
  archEdge: ArchitectureEdge;
  isTraceActive: boolean;
  isAsync: boolean;
  isError: boolean;
  extraLatencyMs: number;
}

type ArchFlowNode = Node<FlowNodeData, 'archNode'>;
type ArchFlowEdge = Edge<FlowEdgeData, 'packetEdge'>;

function ArchitectureNodeCard({ data, selected }: NodeProps<ArchFlowNode>) {
  const {
    archNode,
    def,
    isSource,
    isTarget,
    isActiveStep,
    traceStatus,
    validationIssue,
    isUnavailable,
    extraDelayMs,
    connectModeSourceId,
    onStartQuickConnect,
    onFinishQuickConnect,
  } = data;

  const Icon = getCategoryIcon(def.category);
  const badgeStyle = getTypeBadgeColor(def.category);
  const effectiveLatency = archNode.properties.latencyMs + extraDelayMs;

  let borderClass = 'border-[#273747]';
  let ringClass = '';
  if (isActiveStep) {
    borderClass =
      traceStatus === 'ERROR'
        ? 'border-[#e05252]'
        : traceStatus === 'WARN'
          ? 'border-[#f0b45a]'
          : 'border-[#E88745]';
    ringClass =
      traceStatus === 'ERROR'
        ? 'ring-2 ring-[#e05252]/45 shadow-[0_0_18px_rgba(224,82,82,0.32)]'
        : 'ring-2 ring-[#E88745]/50 shadow-[0_0_18px_rgba(232,135,69,0.3)]';
  } else if (selected) {
    borderClass = 'border-[#E88745]';
    ringClass = 'ring-2 ring-[#E88745]/35';
  } else if (isUnavailable) {
    borderClass = 'border-[#e05252]';
  }

  const awaitingTarget = Boolean(connectModeSourceId && connectModeSourceId !== archNode.id);

  return (
    <div
      className={`relative min-w-[178px] max-w-[205px] border-2 bg-[#16212e] px-2.5 py-2 shadow-[4px_4px_0px_rgba(0,0,0,0.45)] transition-all ${borderClass} ${ringClass} ${
        isUnavailable ? 'opacity-75' : ''
      }`}
    >
      {def.acceptsInput && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-3 !w-3 !rounded-none !border-2 !border-[#D9C9A9] !bg-[#101821] hover:!bg-[#E88745]"
        />
      )}
      {def.providesOutput && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-3 !w-3 !rounded-none !border-2 !border-[#D9C9A9] !bg-[#E88745] hover:!scale-110"
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-1.5 border-b border-[#273747] pb-1">
        <span className={`inline-flex items-center gap-1 border px-1 py-0.5 font-mono text-[8px] font-bold uppercase ${badgeStyle}`}>
          <Icon className="h-2.5 w-2.5" />
          {def.category.split(' ')[0]}
        </span>
        <div className="flex items-center gap-1">
          {isSource && (
            <span className="bg-[#E88745] px-1 font-mono text-[8px] font-bold text-[#101821] uppercase">
              SRC
            </span>
          )}
          {isTarget && (
            <span className="bg-[#2c7a74] px-1 font-mono text-[8px] font-bold text-white uppercase">
              TGT
            </span>
          )}
          {isUnavailable && <ServerOff className="h-3 w-3 text-[#e05252]" />}
          {!isUnavailable && validationIssue && (
            <AlertTriangle
              className={`h-3 w-3 ${
                validationIssue === 'FAIL' ? 'text-[#e05252]' : 'text-[#f0b45a]'
              }`}
            />
          )}
        </div>
      </div>

      <p className="mt-1.5 truncate font-display text-xs font-bold text-[#D9C9A9]">
        {archNode.properties.label}
      </p>

      <div className="mt-1 flex items-center justify-between font-mono text-[9px] text-[#8d9baa]">
        <span>{isUnavailable ? 'OFFLINE' : `${effectiveLatency}ms sim`}</span>
        {archNode.type === 'redis-cache' && (
          <span className="text-[#5cd0c3] uppercase">
            {archNode.properties.forceCacheMiss ? 'Miss' : 'Cache'}
          </span>
        )}
      </div>

      {/* Quick Connect helper button for touch / click-to-wire usability */}
      <div className="mt-1.5 flex items-center justify-between border-t border-[#273747] pt-1">
        {awaitingTarget && def.acceptsInput ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFinishQuickConnect(archNode.id);
            }}
            className="w-full bg-[#E88745] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#101821] uppercase hover:bg-[#f09a5e]"
          >
            Connect Here (IN)
          </button>
        ) : def.providesOutput ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartQuickConnect(archNode.id);
            }}
            className={`inline-flex items-center gap-1 font-mono text-[8px] uppercase ${
              connectModeSourceId === archNode.id
                ? 'font-bold text-[#E88745]'
                : 'text-[#8d9baa] hover:text-[#D9C9A9]'
            }`}
          >
            <Cable className="h-2.5 w-2.5" />
            {connectModeSourceId === archNode.id ? 'Select Target...' : 'Wire Out'}
          </button>
        ) : (
          <span className="font-mono text-[8px] text-[#6d7e8f] uppercase">Terminal</span>
        )}
      </div>
    </div>
  );
}

function PacketEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  markerEnd,
}: EdgeProps<ArchFlowEdge>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 6,
  });

  const isActive = Boolean(data?.isTraceActive);
  const isError = Boolean(data?.isError);
  const isAsync = Boolean(data?.isAsync);
  const extraMs = data?.extraLatencyMs ?? 0;

  const stroke = isError
    ? '#e05252'
    : isActive
      ? '#E88745'
      : selected
        ? '#E88745'
        : isAsync
          ? '#f0b45a'
          : '#59748f';

  const baseLatency = (data?.archEdge.latencyMs ?? 0) + extraMs;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke,
          strokeWidth: isActive || selected ? 2.8 : 1.75,
          strokeDasharray: isAsync ? '6 4' : undefined,
        }}
      />

      {/* Animated data packet traveling along edge when active step matches */}
      {isActive && (
        <circle r={5.5} fill={isError ? '#b91c1c' : '#d95427'} stroke="#fff6e9" strokeWidth={1.5}>
          <animateMotion dur="0.72s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}

      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className={`border px-1.5 py-0.5 font-mono text-[8px] uppercase shadow-xs ${
            isActive
              ? 'border-[#E88745] bg-[#101821] text-[#E88745]'
              : selected
                ? 'border-[#E88745] bg-[#16212e] text-[#E88745]'
                : 'border-[#273747] bg-[#101821]/95 text-[#9aa8b8]'
          }`}
        >
          <span>{data?.archEdge.connectionType ?? 'Call'}</span>
          {extraMs > 0 && (
            <span className="ml-1 font-bold text-[#E88745]">+{extraMs}ms</span>
          )}
          {extraMs === 0 && baseLatency > 0 && (
            <span className="ml-1 text-[#78889a]">{baseLatency}ms</span>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const NODE_TYPES = { archNode: ArchitectureNodeCard };
const EDGE_TYPES = { packetEdge: PacketEdge };

function InnerCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  const archNodes = useArchitectureStore((s) => s.nodes);
  const archEdges = useArchitectureStore((s) => s.edges);
  const selectedNodeId = useArchitectureStore((s) => s.selectedNodeId);
  const selectedEdgeId = useArchitectureStore((s) => s.selectedEdgeId);
  const sourceNodeId = useArchitectureStore((s) => s.sourceNodeId);
  const targetNodeId = useArchitectureStore((s) => s.targetNodeId);
  const failures = useArchitectureStore((s) => s.failures);
  const validation = useArchitectureStore((s) => s.validation);
  const simulationResult = useArchitectureStore((s) => s.simulationResult);
  const activeTraceIndex = useArchitectureStore((s) => s.activeTraceIndex);

  const addNode = useArchitectureStore((s) => s.addNode);
  const updateNodePosition = useArchitectureStore((s) => s.updateNodePosition);
  const deleteNode = useArchitectureStore((s) => s.deleteNode);
  const addEdge = useArchitectureStore((s) => s.addEdge);
  const deleteEdge = useArchitectureStore((s) => s.deleteEdge);
  const selectNode = useArchitectureStore((s) => s.selectNode);
  const selectEdge = useArchitectureStore((s) => s.selectEdge);

  const activeTraceEvent =
    simulationResult &&
    activeTraceIndex >= 0 &&
    activeTraceIndex < simulationResult.trace.length
      ? simulationResult.trace[activeTraceIndex]
      : null;

  const rfNodes: ArchFlowNode[] = useMemo(() => {
    return archNodes.map((n) => {
      const def = COMPONENT_DEF_BY_TYPE[n.type];
      const ov = failures.nodeOverrides[n.id];
      const isUnavailable =
        ov?.unavailable !== undefined ? ov.unavailable : !n.properties.available;
      const extraDelayMs = ov?.extraDelayMs ?? 0;

      const nodeIssue = validation.checks.find(
        (c) => c.nodeId === n.id && (c.level === 'FAIL' || c.level === 'WARN')
      );

      const isActiveStep = activeTraceEvent?.nodeId === n.id;

      return {
        id: n.id,
        type: 'archNode',
        position: { x: n.position.x, y: n.position.y },
        selected: selectedNodeId === n.id,
        data: {
          archNode: n,
          def,
          isSource: sourceNodeId === n.id,
          isTarget: targetNodeId === n.id,
          isActiveStep,
          traceStatus: isActiveStep ? activeTraceEvent!.status : null,
          validationIssue: nodeIssue
            ? (nodeIssue.level as 'FAIL' | 'WARN')
            : null,
          isUnavailable,
          extraDelayMs,
          connectModeSourceId: connectSourceId,
          onStartQuickConnect: (id) =>
            setConnectSourceId((prev) => (prev === id ? null : id)),
          onFinishQuickConnect: (tgtId) => {
            if (connectSourceId && connectSourceId !== tgtId) {
              addEdge(connectSourceId, tgtId);
            }
            setConnectSourceId(null);
          },
        },
      };
    });
  }, [
    archNodes,
    failures.nodeOverrides,
    validation.checks,
    activeTraceEvent,
    selectedNodeId,
    sourceNodeId,
    targetNodeId,
    connectSourceId,
    addEdge,
  ]);

  const rfEdges: ArchFlowEdge[] = useMemo(() => {
    return archEdges.map((e) => {
      const isTraceActive = activeTraceEvent?.edgeId === e.id;
      const isAsync = e.connectionType === 'Message Event';
      const isError = isTraceActive && activeTraceEvent?.status === 'ERROR';
      const extraLatencyMs = failures.edgeLatencyOverrides[e.id] ?? 0;

      return {
        id: e.id,
        type: 'packetEdge',
        source: e.source,
        target: e.target,
        selected: selectedEdgeId === e.id,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isError
            ? '#b91c1c'
            : isTraceActive
              ? '#d95427'
              : '#383b42',
          width: 16,
          height: 16,
        },
        data: {
          archEdge: e,
          isTraceActive,
          isAsync,
          isError,
          extraLatencyMs,
        },
      };
    });
  }, [archEdges, activeTraceEvent, selectedEdgeId, failures.edgeLatencyOverrides]);

  const onNodesChange = useCallback<OnNodesChange<ArchFlowNode>>(
    (changes) => {
      for (const ch of changes) {
        if (ch.type === 'position' && ch.position) {
          updateNodePosition(ch.id, ch.position);
        } else if (ch.type === 'remove') {
          deleteNode(ch.id);
        } else if (ch.type === 'select' && ch.selected) {
          selectNode(ch.id);
        }
      }
    },
    [updateNodePosition, deleteNode, selectNode]
  );

  const onEdgesChange = useCallback<OnEdgesChange<ArchFlowEdge>>(
    (changes) => {
      for (const ch of changes) {
        if (ch.type === 'remove') {
          deleteEdge(ch.id);
        } else if (ch.type === 'select' && ch.selected) {
          selectEdge(ch.id);
        }
      }
    },
    [deleteEdge, selectEdge]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      if (connection.source === connection.target) return;
      addEdge(connection.source, connection.target);
    },
    [addEdge]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData(
        'application/sarthak-arch-component'
      ) as ComponentTypeId;
      if (!type || !COMPONENT_DEF_BY_TYPE[type]) return;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full bg-[#101821]"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {connectSourceId && (
        <div className="pointer-events-auto absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 border border-[#E88745] bg-[#16212e] px-3 py-1 font-mono text-[10px] text-[#D9C9A9] shadow-md">
          <span>Click &ldquo;Connect Here (IN)&rdquo; on any target block</span>
          <button
            type="button"
            onClick={() => setConnectSourceId(null)}
            className="bg-[#E88745] px-1.5 py-0.5 text-[9px] font-bold text-[#101821] uppercase"
          >
            Cancel
          </button>
        </div>
      )}

      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={() => {
          selectNode(null);
          selectEdge(null);
          setConnectSourceId(null);
        }}
        onNodeClick={(_e, node) => selectNode(node.id)}
        onEdgeClick={(_e, edge) => selectEdge(edge.id)}
        connectionMode={ConnectionMode.Strict}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        deleteKeyCode={['Delete', 'Backspace']}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Lines}
          gap={24}
          size={1}
          color="rgba(217, 201, 169, 0.06)"
        />
        <Controls
          showInteractive={false}
          className="!border !border-[#273747] !bg-[#16212e] !text-[#D9C9A9] !shadow-[3px_3px_0px_rgba(0,0,0,0.35)]"
        />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => {
            if (node.selected) return '#E88745';
            return '#364d63';
          }}
          maskColor="rgba(16, 24, 33, 0.72)"
          className="!border !border-[#273747] !bg-[#16212e]/95"
        />
      </ReactFlow>

      <button
        type="button"
        onClick={() => fitView({ padding: 0.22, duration: 280 })}
        title="Fit architecture to view"
        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 border border-[#273747] bg-[#16212e] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#D9C9A9] uppercase shadow-[2px_2px_0px_rgba(0,0,0,0.35)] hover:border-[#E88745] hover:text-[#E88745]"
      >
        <Maximize2 className="h-3 w-3" />
        Fit View
      </button>
    </div>
  );
}

export function ArchitectureCanvas() {
  return (
    <ReactFlowProvider>
      <InnerCanvas />
    </ReactFlowProvider>
  );
}
