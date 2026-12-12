import { getBody } from '../data/bodies';
import { getGraphSnapshot } from '../data/graph';
import type { TraversedEdge } from '../graph/pathfinder';
import { findPath } from '../graph/pathfinder';
import type {
  CelestialBody,
  CoreError,
  GraphNodeId,
  MissionPhase,
  MissionPlan,
  MissionRequest,
  MissionStep,
  MissionWarning,
  OrbitalGraph,
  PhaseSummary,
  Result,
  StepKind,
} from '../types';
import { err, ok } from '../types';
import { evaluateEdgeAerobraking } from './aerobraking';

function bodyName(graph: OrbitalGraph, nodeId: GraphNodeId): string {
  const [bodyId] = nodeId.split(':');
  const found = graph.bodies.find((body) => body.id === bodyId);
  return found ? found.name : nodeId;
}

function layerLabel(nodeId: GraphNodeId): string {
  const [, layer] = nodeId.split(':');
  switch (layer) {
    case 'surface':
      return 'superficie';
    case 'low_orbit':
      return 'orbita baixa';
    case 'elliptical_soi':
      return 'borda da SOI';
    case 'intercept':
      return 'interceptacao';
    default:
      return '';
  }
}

function classifyStepKind(traversed: TraversedEdge): StepKind {
  const [, fromLayer] = traversed.fromNode.split(':');
  const [, toLayer] = traversed.toNode.split(':');

  if (fromLayer === 'surface' && toLayer === 'low_orbit') {
    return 'launch';
  }
  if (fromLayer === 'low_orbit' && toLayer === 'surface') {
    return 'landing';
  }
  if (traversed.edge.burnRole === 'capture_escape') {
    return 'capture';
  }
  return 'transfer';
}

function buildStepLabel(
  graph: OrbitalGraph,
  traversed: TraversedEdge,
  kind: StepKind,
): string {
  const fromName = bodyName(graph, traversed.fromNode);
  const toName = bodyName(graph, traversed.toNode);

  if (kind === 'launch') {
    return `Lancamento de ${fromName} para orbita baixa`;
  }
  if (kind === 'landing') {
    return `Pouso em ${toName}`;
  }
  if (fromName === toName) {
    return `${fromName}: ${layerLabel(traversed.fromNode)} -> ${layerLabel(traversed.toNode)}`;
  }
  return `Transferencia: ${fromName} (${layerLabel(traversed.fromNode)}) -> ${toName} (${layerLabel(traversed.toNode)})`;
}

function buildPhaseSteps(
  graph: OrbitalGraph,
  traversedEdges: readonly TraversedEdge[],
  phase: MissionPhase,
  request: MissionRequest,
): MissionStep[] {
  return traversedEdges.map((traversed, index) => {
    const { edge, fromNode, toNode, isForward } = traversed;
    const kind = classifyStepKind(traversed);
    const aero = evaluateEdgeAerobraking(edge, isForward, request.aerobraking);
    const planeChangeDv = edge.maxPlaneChangeDv ?? 0;

    const rawMin = edge.dvMin;
    const rawMax = edge.dvMax ?? edge.dvMin;

    const dvMin = Math.max(0, rawMin - aero.savedDvMin);
    const dvMax = Math.max(0, rawMax - aero.savedDvMax) + planeChangeDv;

    const step: MissionStep = {
      id: `${phase}:${index}:${edge.id}`,
      phase,
      kind,
      fromNode,
      toNode,
      edgeId: edge.id,
      dvMin,
      dvMax,
      planeChangeDv,
      aerobrakingSavedDv: aero.savedDvMin,
      aerobrakingApplied: aero.applied,
      labelPtBr: buildStepLabel(graph, traversed, kind),
      ...(edge.flightTimeLabel !== undefined && {
        flightTimeLabel: edge.flightTimeLabel,
      }),
    };

    return step;
  });
}

function summarizeSteps(steps: readonly MissionStep[]): PhaseSummary {
  let dvMin = 0;
  let dvMax = 0;
  let planeChangeDv = 0;
  let aerobrakingSavedDv = 0;

  for (const step of steps) {
    dvMin += step.dvMin;
    dvMax += step.dvMax;
    planeChangeDv += step.planeChangeDv;
    aerobrakingSavedDv += step.aerobrakingSavedDv;
  }

  return { dvMin, dvMax, planeChangeDv, aerobrakingSavedDv };
}

function resolveNodeForBody(
  body: CelestialBody,
  useSurface: boolean,
): GraphNodeId {
  return body.canLand && useSurface
    ? `${body.id}:surface`
    : `${body.id}:low_orbit`;
}

export function planMission(
  request: MissionRequest,
): Result<MissionPlan, CoreError> {
  const originRes = getBody(request.originBodyId, {
    includeOpm: request.includeOpm,
  });
  if (!originRes.ok) {
    return originRes;
  }

  const destinationRes = getBody(request.destinationBodyId, {
    includeOpm: request.includeOpm,
  });
  if (!destinationRes.ok) {
    return destinationRes;
  }

  const origin = originRes.value;
  const destination = destinationRes.value;

  const isSameBodyOrbitAscent =
    origin.id === destination.id &&
    origin.canLand &&
    request.includeLaunch &&
    !request.includeLanding;

  if (origin.id === destination.id && !isSameBodyOrbitAscent) {
    return err({
      code: 'SAME_ORIGIN_AND_DESTINATION',
      messagePtBr:
        'Origem e destino devem ser diferentes (exceto para subida da superficie ate orbita baixa).',
      details: {
        originBodyId: origin.id,
        destinationBodyId: destination.id,
      },
    });
  }

  const warnings: MissionWarning[] = [];

  if (request.includeLaunch && !origin.canLand) {
    warnings.push({
      code: 'LAUNCH_NOT_POSSIBLE_AT_ORIGIN',
      messagePtBr: `Nao e possivel decolar da superficie de ${origin.name}; a rota inicia em orbita baixa.`,
    });
  }

  if (request.includeLanding && !destination.canLand) {
    warnings.push({
      code: 'LANDING_NOT_POSSIBLE_AT_DESTINATION',
      messagePtBr: `Nao e possivel pousar em ${destination.name}; a rota termina em orbita baixa.`,
    });
  }

  if (request.includeReturn && request.includeLaunch && !origin.canLand) {
    warnings.push({
      code: 'LANDING_NOT_POSSIBLE_AT_ORIGIN_ON_RETURN',
      messagePtBr: `Nao e possivel pousar em ${origin.name} no retorno; a volta termina em orbita baixa.`,
    });
  }

  if (
    request.includeOpm &&
    (origin.id === 'eeloo' || destination.id === 'eeloo')
  ) {
    warnings.push({
      code: 'EELOO_RELOCATED_TO_SARNUS',
      messagePtBr:
        'Com o Outer Planets Mod ativo, Eeloo passa a ser lua de Sarnus.',
    });
  }

  const graph = getGraphSnapshot({ includeOpm: request.includeOpm });
  const outboundStart = resolveNodeForBody(origin, request.includeLaunch);
  const outboundEnd = resolveNodeForBody(destination, request.includeLanding);

  const outboundPathRes = findPath(graph, outboundStart, outboundEnd);
  if (!outboundPathRes.ok) {
    return outboundPathRes;
  }

  const outboundSteps = buildPhaseSteps(
    graph,
    outboundPathRes.value,
    'outbound',
    request,
  );
  const outboundSummary = summarizeSteps(outboundSteps);

  let returnSteps: MissionStep[] = [];
  let returnSummary: PhaseSummary | null = null;

  if (request.includeReturn) {
    const returnPathRes = findPath(graph, outboundEnd, outboundStart);
    if (!returnPathRes.ok) {
      return returnPathRes;
    }
    returnSteps = buildPhaseSteps(
      graph,
      returnPathRes.value,
      'return',
      request,
    );
    returnSummary = summarizeSteps(returnSteps);
  }

  const steps: readonly MissionStep[] = [...outboundSteps, ...returnSteps];
  const outboundEdgeIds = outboundSteps.map((step) => step.edgeId);
  const returnEdgeIds = returnSteps.map((step) => step.edgeId);

  const highlightedNodesSet = new Set<GraphNodeId>();
  highlightedNodesSet.add(outboundStart);
  for (const step of steps) {
    highlightedNodesSet.add(step.fromNode);
    highlightedNodesSet.add(step.toNode);
  }

  return ok({
    request,
    steps,
    outboundSummary,
    returnSummary,
    totalDvMin: outboundSummary.dvMin + (returnSummary?.dvMin ?? 0),
    totalDvMax: outboundSummary.dvMax + (returnSummary?.dvMax ?? 0),
    totalPlaneChangeDv:
      outboundSummary.planeChangeDv + (returnSummary?.planeChangeDv ?? 0),
    totalAerobrakingSavedDv:
      outboundSummary.aerobrakingSavedDv +
      (returnSummary?.aerobrakingSavedDv ?? 0),
    outboundEdgeIds,
    returnEdgeIds,
    highlightedNodeIds: [...highlightedNodesSet],
    warnings,
  });
}
