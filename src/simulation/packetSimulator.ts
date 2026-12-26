import { runSimulationEngine } from './graphEngine';
import { validateArchitecture } from './graphValidator';
import type {
  ArchitectureEdge,
  ArchitectureNode,
  FailureConfiguration,
  SimulationRequest,
  SimulationResult,
  ValidationResult,
} from './simulationTypes';

export function simulateArchitecture(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[],
  request: SimulationRequest,
  failures: FailureConfiguration = { nodeOverrides: {}, edgeLatencyOverrides: {} }
): { validation: ValidationResult; result: SimulationResult | null } {
  const validation = validateArchitecture(
    nodes,
    edges,
    request.sourceNodeId,
    request.targetNodeId
  );

  if (!validation.canSimulate) {
    return { validation, result: null };
  }

  const result = runSimulationEngine(nodes, edges, request, failures);
  return { validation, result };
}
