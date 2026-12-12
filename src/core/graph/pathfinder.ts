import type {
  CoreError,
  GraphEdge,
  GraphNodeId,
  OrbitalGraph,
  Result,
} from '../types';
import { err, ok } from '../types';

export interface TraversedEdge {
  readonly edge: GraphEdge;
  readonly fromNode: GraphNodeId;
  readonly toNode: GraphNodeId;
  readonly isForward: boolean;
}

interface AdjacencyEntry {
  readonly neighbor: GraphNodeId;
  readonly edge: GraphEdge;
  readonly isForward: boolean;
}

function buildAdjacency(
  edges: readonly GraphEdge[],
): Map<GraphNodeId, AdjacencyEntry[]> {
  const adjacency = new Map<GraphNodeId, AdjacencyEntry[]>();

  const push = (nodeId: GraphNodeId, entry: AdjacencyEntry) => {
    const existing = adjacency.get(nodeId);
    if (existing) {
      existing.push(entry);
    } else {
      adjacency.set(nodeId, [entry]);
    }
  };

  for (const edge of edges) {
    push(edge.from, { neighbor: edge.to, edge, isForward: true });
    push(edge.to, { neighbor: edge.from, edge, isForward: false });
  }

  return adjacency;
}

export function findPath(
  graph: OrbitalGraph,
  startNode: GraphNodeId,
  endNode: GraphNodeId,
): Result<readonly TraversedEdge[], CoreError> {
  if (startNode === endNode) {
    return ok([]);
  }

  const adjacency = buildAdjacency(graph.edges);
  const visited = new Set<GraphNodeId>([startNode]);
  const parent = new Map<
    GraphNodeId,
    { readonly prev: GraphNodeId; readonly step: TraversedEdge }
  >();
  const queue: GraphNodeId[] = [startNode];

  let head = 0;
  while (head < queue.length) {
    const current = queue[head];
    head += 1;
    if (!current) {
      break;
    }

    const neighbors = adjacency.get(current);
    if (!neighbors) {
      continue;
    }

    for (const entry of neighbors) {
      if (visited.has(entry.neighbor)) {
        continue;
      }

      visited.add(entry.neighbor);
      parent.set(entry.neighbor, {
        prev: current,
        step: {
          edge: entry.edge,
          fromNode: current,
          toNode: entry.neighbor,
          isForward: entry.isForward,
        },
      });

      if (entry.neighbor === endNode) {
        const path: TraversedEdge[] = [];
        let cursor: GraphNodeId = endNode;
        while (cursor !== startNode) {
          const link = parent.get(cursor);
          if (!link) {
            break;
          }
          path.push(link.step);
          cursor = link.prev;
        }
        path.reverse();
        return ok(path);
      }

      queue.push(entry.neighbor);
    }
  }

  return err({
    code: 'ROUTE_UNREACHABLE',
    messagePtBr: `Nao foi possivel encontrar rota entre "${startNode}" e "${endNode}".`,
    details: { startNode, endNode },
  });
}
