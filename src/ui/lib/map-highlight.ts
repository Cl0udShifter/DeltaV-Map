import type {
  BodyId,
  GraphEdge,
  GraphNodeId,
  MissionPhase,
  MissionPlan,
  OrbitLayer,
  OrbitalGraph,
} from '@core/index';

export type MapFocusSelection = 'total' | 'outbound' | 'return' | string;

export interface MapHighlight {
  /** Todos os elementos SVG da rota planejada (null = mapa completo sem fade). */
  readonly path: readonly string[] | null;
  /** Elementos SVG da etapa ou fase selecionada (mais destacados que o resto). */
  readonly focus: readonly string[] | null;
  /** Fase em destaque para animacao de fluxo GPU (`stroke-dashoffset`). */
  readonly flowPhase: MissionPhase | null;
}

const SHARED_TRUNKS: Readonly<Record<string, readonly string[]>> = {
  tal: ['wal-transit', 'wal-low'],
  priax: ['priax-polta-transit'],
  polta: ['priax-polta-transit'],
};

function parseNodeId(nodeId: GraphNodeId): {
  bodyId: BodyId;
  layer: OrbitLayer;
} {
  const [bodyId, layer] = nodeId.split(':') as [BodyId, OrbitLayer];
  return { bodyId, layer };
}

function addBodyNodeElements(set: Set<string>, nodeId: GraphNodeId): void {
  const { bodyId, layer } = parseNodeId(nodeId);
  if (bodyId === 'keostationary') {
    set.add('kerbin-keostat');
    return;
  }

  set.add(bodyId);
  if (layer === 'surface') {
    set.add(`${bodyId}-ground`);
    set.add(`${bodyId}-com`);
  } else if (layer === 'low_orbit') {
    set.add(`${bodyId}-low`);
    set.add(`${bodyId}-com`);
  } else if (layer === 'elliptical_soi') {
    if (bodyId === 'kerbin') {
      set.add('hub');
    } else {
      set.add(`${bodyId}-hub`);
      set.add(`${bodyId}-com`);
    }
  } else if (layer === 'intercept') {
    set.add(`${bodyId}-transit`);
  }
}

function addEdgeElements(set: Set<string>, edge: GraphEdge): void {
  const from = parseNodeId(edge.from);
  const to = parseNodeId(edge.to);

  if (edge.id === 'kerbin:low_orbit->keostationary') {
    set.add('kerbin');
    set.add('kerbin-low');
    set.add('kerbin-keostat');
    return;
  }

  if (edge.id === 'kerbin:low_orbit->elliptical_soi') {
    set.add('kerbin');
    set.add('kerbin-low');
    set.add('kerbin-transit-low');
    set.add('hub');
    return;
  }

  if (from.bodyId === to.bodyId) {
    const body = from.bodyId;
    set.add(body);
    set.add(`${body}-com`);

    const layers = new Set<OrbitLayer>([from.layer, to.layer]);
    if (layers.has('surface') && layers.has('low_orbit')) {
      set.add(`${body}-ground`);
      set.add(`${body}-low`);
    } else if (layers.has('elliptical_soi') && layers.has('low_orbit')) {
      set.add(`${body}-hub`);
      set.add(`${body}-transit-low`);
      set.add(`${body}-low`);
    } else if (layers.has('intercept') && layers.has('elliptical_soi')) {
      set.add(`${body}-transit`);
      set.add(`${body}-hub`);
    } else if (layers.has('intercept') && layers.has('low_orbit')) {
      set.add(`${body}-transit`);
      set.add(`${body}-low`);
    }
    return;
  }

  // Aresta entre corpos distintos (transferencia interplanetaria ou para lua).
  addBodyNodeElements(set, edge.from);
  addBodyNodeElements(set, edge.to);

  const targetBody = to.bodyId;
  set.add(targetBody);
  set.add(`${targetBody}-transit`);

  const shared = SHARED_TRUNKS[targetBody];
  if (shared) {
    for (const trunk of shared) {
      set.add(trunk);
    }
  }

  if (from.bodyId === 'kerbin' && from.layer === 'elliptical_soi') {
    set.add('hub');
  }
}

function collectEdgeGroupIds(
  edgeIds: readonly string[],
  edgeById: ReadonlyMap<string, GraphEdge>,
): string[] {
  const result = new Set<string>();
  for (const edgeId of edgeIds) {
    const edge = edgeById.get(edgeId);
    if (edge) {
      addEdgeElements(result, edge);
    }
  }
  return [...result];
}

export function mapElements(root: ParentNode, name: string): Element[] {
  return [...root.querySelectorAll(`[id="${name}"], [data-map="${name}"]`)];
}

export function computeMapHighlight(
  graph: OrbitalGraph,
  plan: MissionPlan | null,
  selection: MapFocusSelection,
): MapHighlight {
  if (!plan || plan.steps.length === 0) {
    return { path: null, focus: null, flowPhase: null };
  }

  const edgeById = new Map<string, GraphEdge>(
    graph.edges.map((edge) => [edge.id, edge]),
  );

  const pathSet = new Set<string>();
  for (const nodeId of plan.highlightedNodeIds) {
    addBodyNodeElements(pathSet, nodeId);
  }
  for (const edgeId of plan.outboundEdgeIds) {
    const edge = edgeById.get(edgeId);
    if (edge) {
      addEdgeElements(pathSet, edge);
    }
  }
  for (const edgeId of plan.returnEdgeIds) {
    const edge = edgeById.get(edgeId);
    if (edge) {
      addEdgeElements(pathSet, edge);
    }
  }

  const path = [...pathSet];

  if (selection === 'total') {
    return { path, focus: null, flowPhase: 'outbound' };
  }

  if (selection === 'outbound') {
    const focus = collectEdgeGroupIds(plan.outboundEdgeIds, edgeById);
    return { path, focus, flowPhase: 'outbound' };
  }

  if (selection === 'return') {
    const focus = collectEdgeGroupIds(plan.returnEdgeIds, edgeById);
    return {
      path,
      focus: focus.length > 0 ? focus : null,
      flowPhase: 'return',
    };
  }

  const step = plan.steps.find((candidate) => candidate.id === selection);
  if (!step) {
    return { path, focus: null, flowPhase: 'outbound' };
  }

  const stepEdge = edgeById.get(step.edgeId);
  const focusSet = new Set<string>();
  if (stepEdge) {
    addEdgeElements(focusSet, stepEdge);
  } else {
    addBodyNodeElements(focusSet, step.fromNode);
    addBodyNodeElements(focusSet, step.toNode);
  }

  return {
    path,
    focus: [...focusSet],
    flowPhase: step.phase,
  };
}

export function applyHighlight(
  svg: SVGSVGElement,
  highlight: MapHighlight,
): void {
  const prevClasses = [
    'map-fade',
    'fade-soft',
    'map-phase-outbound',
    'map-phase-return',
  ];
  for (const el of svg.querySelectorAll(
    '.map-fade, .fade-soft, .map-phase-outbound, .map-phase-return',
  )) {
    el.classList.remove(...prevClasses);
  }

  if (highlight.path === null) {
    return;
  }

  for (const el of svg.querySelectorAll('.dv-map')) {
    el.classList.add('map-fade');
  }

  const hasFocus = highlight.focus !== null && highlight.focus.length > 0;
  for (const id of highlight.path) {
    for (const el of mapElements(svg, id)) {
      el.classList.remove('map-fade');
      if (hasFocus) {
        el.classList.add('fade-soft');
      } else if (highlight.flowPhase) {
        el.classList.add(
          highlight.flowPhase === 'return'
            ? 'map-phase-return'
            : 'map-phase-outbound',
        );
      }
    }
  }

  if (hasFocus && highlight.focus) {
    const flowClass =
      highlight.flowPhase === 'return'
        ? 'map-phase-return'
        : 'map-phase-outbound';
    for (const id of highlight.focus) {
      for (const el of mapElements(svg, id)) {
        el.classList.remove('fade-soft');
        el.classList.add(flowClass);
      }
    }
  }
}
