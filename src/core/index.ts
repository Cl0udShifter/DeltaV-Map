export const CORE_VERSION = '0.2.0';

export type {
  AerobrakingDirection,
  AerobrakingMode,
  AerobrakingOptionInfo,
  BodyId,
  BodyKind,
  BurnRole,
  CelestialBody,
  CoreError,
  CoreErrorCode,
  GlossaryCategory,
  GlossaryEntry,
  GlossaryIconId,
  GlossarySection,
  GlossarySubItem,
  GraphEdge,
  GraphNode,
  GraphNodeId,
  MissionPhase,
  MissionPlan,
  MissionRequest,
  MissionStep,
  MissionWarning,
  MissionWarningCode,
  OpmBodyId,
  OrbitalGraph,
  OrbitLayer,
  PhaseSummary,
  Result,
  StepKind,
  StockBodyId,
  TransferWindowInfo,
} from './types';

export { err, ok } from './types';
export { getBody, isBodyId, isOpmOnlyBodyId, listBodies } from './data/bodies';
export { getGlossarySections, listGlossaryEntries } from './data/glossary';
export { getGraphSnapshot } from './data/graph';
export { getAerobrakingOptions } from './planner/aerobraking';
export { planMission } from './planner/mission-planner';
export {
  parseMissionFromQuery,
  serializeMissionToQuery,
} from './planner/query';
