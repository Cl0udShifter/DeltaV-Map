export type StockBodyId =
  | 'kerbol'
  | 'moho'
  | 'eve'
  | 'gilly'
  | 'kerbin'
  | 'keostationary'
  | 'mun'
  | 'minmus'
  | 'duna'
  | 'ike'
  | 'dres'
  | 'jool'
  | 'laythe'
  | 'vall'
  | 'tylo'
  | 'bop'
  | 'pol'
  | 'eeloo';

export type OpmBodyId =
  | 'sarnus'
  | 'hale'
  | 'ovok'
  | 'slate'
  | 'tekto'
  | 'urlum'
  | 'polta'
  | 'priax'
  | 'wal'
  | 'tal'
  | 'neidon'
  | 'thatmo'
  | 'nissee'
  | 'plock';

export type BodyId = StockBodyId | OpmBodyId;

export type BodyKind =
  | 'star'
  | 'planet'
  | 'gas_giant'
  | 'moon'
  | 'orbit_station';

export interface TransferWindowInfo {
  readonly fromKerbinWindowDeg: number;
  readonly fromKerbinEjectionDeg: number;
  readonly toKerbinWindowDeg: number;
  readonly toKerbinEjectionDeg: number;
}

export interface CelestialBody {
  readonly id: BodyId;
  readonly name: string;
  readonly kind: BodyKind;
  readonly parentId: BodyId | null;
  readonly opmOnly: boolean;
  readonly hasAtmosphere: boolean;
  readonly canLand: boolean;
  readonly jetEnginePossible: boolean;
  readonly lowOrbitAltitudeKm: number;
  readonly accentColor: string;
  readonly transferWindow?: TransferWindowInfo;
}

export type OrbitLayer =
  | 'surface'
  | 'low_orbit'
  | 'elliptical_soi'
  | 'intercept';

export type GraphNodeId = `${BodyId}:${OrbitLayer}`;

export interface GraphNode {
  readonly id: GraphNodeId;
  readonly bodyId: BodyId;
  readonly layer: OrbitLayer;
  readonly altitudeLabel?: string;
}

export type AerobrakingDirection = 'none' | 'to_target' | 'to_source';

export type BurnRole = 'ascent_descent' | 'capture_escape' | 'transfer';

export interface GraphEdge {
  readonly id: string;
  readonly from: GraphNodeId;
  readonly to: GraphNodeId;
  readonly bodyId: BodyId;
  readonly dvMin: number;
  readonly dvMax?: number;
  readonly maxPlaneChangeDv?: number;
  readonly aerobrakingDirection: AerobrakingDirection;
  readonly burnRole: BurnRole;
  readonly flightTimeLabel?: string;
  readonly lineGroup: string;
}

export interface OrbitalGraph {
  readonly includeOpm: boolean;
  readonly bodies: readonly CelestialBody[];
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
}

export type AerobrakingMode = 'off' | 'landing' | 'capture';

export interface AerobrakingOptionInfo {
  readonly mode: AerobrakingMode;
  readonly labelPtBr: string;
  readonly shortDescriptionPtBr: string;
}

export type GlossaryCategory = 'planner_options' | 'map_symbols' | 'comms';

export type GlossaryIconId =
  | 'aerobraking'
  | 'aerobraking_landing'
  | 'aerobraking_capture'
  | 'plane_change'
  | 'intercept'
  | 'elliptical_soi'
  | 'low_orbit'
  | 'jet_engine'
  | 'launch'
  | 'landing'
  | 'return'
  | 'relay_antenna';

export interface GlossarySubItem {
  readonly id: string;
  readonly titlePtBr: string;
  readonly descriptionPtBr: string;
  readonly iconId: GlossaryIconId;
}

export interface GlossaryEntry {
  readonly id: string;
  readonly category: GlossaryCategory;
  readonly titlePtBr: string;
  readonly descriptionPtBr: string;
  readonly iconId: GlossaryIconId;
  readonly subItems?: readonly GlossarySubItem[];
}

export interface GlossarySection {
  readonly category: GlossaryCategory;
  readonly titlePtBr: string;
  readonly entries: readonly GlossaryEntry[];
}

export interface MissionRequest {
  readonly originBodyId: BodyId;
  readonly destinationBodyId: BodyId;
  readonly includeLaunch: boolean;
  readonly includeLanding: boolean;
  readonly includeReturn: boolean;
  readonly aerobraking: AerobrakingMode;
  readonly includeOpm: boolean;
}

export type MissionPhase = 'outbound' | 'return';

export type StepKind = 'launch' | 'transfer' | 'capture' | 'landing';

export interface MissionStep {
  readonly id: string;
  readonly phase: MissionPhase;
  readonly kind: StepKind;
  readonly fromNode: GraphNodeId;
  readonly toNode: GraphNodeId;
  readonly edgeId: string;
  readonly dvMin: number;
  readonly dvMax: number;
  readonly planeChangeDv: number;
  readonly aerobrakingSavedDv: number;
  readonly aerobrakingApplied: 'none' | 'landing' | 'capture';
  readonly flightTimeLabel?: string;
  readonly labelPtBr: string;
}

export interface PhaseSummary {
  readonly dvMin: number;
  readonly dvMax: number;
  readonly planeChangeDv: number;
  readonly aerobrakingSavedDv: number;
}

export type MissionWarningCode =
  | 'LANDING_NOT_POSSIBLE_AT_DESTINATION'
  | 'LAUNCH_NOT_POSSIBLE_AT_ORIGIN'
  | 'LANDING_NOT_POSSIBLE_AT_ORIGIN_ON_RETURN'
  | 'EELOO_RELOCATED_TO_SARNUS';

export interface MissionWarning {
  readonly code: MissionWarningCode;
  readonly messagePtBr: string;
}

export interface MissionPlan {
  readonly request: MissionRequest;
  readonly steps: readonly MissionStep[];
  readonly outboundSummary: PhaseSummary;
  readonly returnSummary: PhaseSummary | null;
  readonly totalDvMin: number;
  readonly totalDvMax: number;
  readonly totalPlaneChangeDv: number;
  readonly totalAerobrakingSavedDv: number;
  readonly outboundEdgeIds: readonly string[];
  readonly returnEdgeIds: readonly string[];
  readonly highlightedNodeIds: readonly GraphNodeId[];
  readonly warnings: readonly MissionWarning[];
}

export type CoreErrorCode =
  | 'INVALID_BODY_ID'
  | 'OPM_BODY_DISABLED'
  | 'SAME_ORIGIN_AND_DESTINATION'
  | 'ROUTE_UNREACHABLE'
  | 'INVALID_QUERY_PARAM';

export interface CoreError {
  readonly code: CoreErrorCode;
  readonly messagePtBr: string;
  readonly details?: Readonly<Record<string, string>>;
}

export type Result<T, E = CoreError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E = CoreError>(error: E): Result<never, E> {
  return { ok: false, error };
}
