import {
  type AerobrakingMode,
  type BodyId,
  type CelestialBody,
  type CoreError,
  type MissionPlan,
  type MissionRequest,
  type OrbitalGraph,
  type Result,
  getGraphSnapshot,
  isOpmOnlyBodyId,
  listBodies,
  planMission,
} from '@core/index';
import {
  DEFAULT_MISSION_REQUEST,
  type StorageAdapter,
  type UrlSyncAdapter,
  createBrowserStorageAdapter,
  createBrowserUrlSyncAdapter,
  loadInitialMissionRequest,
  persistMissionRequest,
} from './persistence';

export interface MissionStoreSnapshot {
  readonly request: MissionRequest;
  readonly bodies: readonly CelestialBody[];
  readonly graph: OrbitalGraph;
  readonly planResult: Result<MissionPlan, CoreError>;
}

export type StoreListener = () => void;

export interface MissionStore {
  getSnapshot(): MissionStoreSnapshot;
  subscribe(listener: StoreListener): () => void;
  setOrigin(bodyId: BodyId): void;
  setDestination(bodyId: BodyId): void;
  swapBodies(): void;
  setIncludeLaunch(enabled: boolean): void;
  setIncludeLanding(enabled: boolean): void;
  setIncludeReturn(enabled: boolean): void;
  setAerobraking(mode: AerobrakingMode): void;
  setIncludeOpm(enabled: boolean): void;
  updateRequest(patch: Partial<MissionRequest>): void;
  reset(): void;
}

function buildSnapshot(request: MissionRequest): MissionStoreSnapshot {
  const bodies = listBodies({ includeOpm: request.includeOpm });
  const graph = getGraphSnapshot({ includeOpm: request.includeOpm });
  const planResult = planMission(request);
  return { request, bodies, graph, planResult };
}

function fallbackStockBody(otherBodyId: BodyId): BodyId {
  return otherBodyId === 'kerbin' ? 'mun' : 'kerbin';
}

export function createMissionStore(options?: {
  readonly storage?: StorageAdapter | null;
  readonly url?: UrlSyncAdapter | null;
  readonly initialRequest?: MissionRequest;
}): MissionStore {
  const storage =
    options && 'storage' in options
      ? options.storage
      : createBrowserStorageAdapter();
  const url =
    options && 'url' in options ? options.url : createBrowserUrlSyncAdapter();

  let snapshot = buildSnapshot(
    options?.initialRequest ?? loadInitialMissionRequest({ storage, url }),
  );

  const listeners = new Set<StoreListener>();

  const commit = (nextRequest: MissionRequest) => {
    snapshot = buildSnapshot(nextRequest);
    persistMissionRequest(nextRequest, { storage, url });
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    getSnapshot: () => snapshot,

    subscribe: (listener: StoreListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    setOrigin: (bodyId: BodyId) => {
      commit({ ...snapshot.request, originBodyId: bodyId });
    },

    setDestination: (bodyId: BodyId) => {
      commit({ ...snapshot.request, destinationBodyId: bodyId });
    },

    swapBodies: () => {
      commit({
        ...snapshot.request,
        originBodyId: snapshot.request.destinationBodyId,
        destinationBodyId: snapshot.request.originBodyId,
      });
    },

    setIncludeLaunch: (enabled: boolean) => {
      commit({ ...snapshot.request, includeLaunch: enabled });
    },

    setIncludeLanding: (enabled: boolean) => {
      commit({ ...snapshot.request, includeLanding: enabled });
    },

    setIncludeReturn: (enabled: boolean) => {
      commit({ ...snapshot.request, includeReturn: enabled });
    },

    setAerobraking: (mode: AerobrakingMode) => {
      commit({ ...snapshot.request, aerobraking: mode });
    },

    setIncludeOpm: (enabled: boolean) => {
      let originBodyId = snapshot.request.originBodyId;
      let destinationBodyId = snapshot.request.destinationBodyId;

      if (!enabled) {
        if (isOpmOnlyBodyId(originBodyId)) {
          originBodyId = fallbackStockBody(
            isOpmOnlyBodyId(destinationBodyId) ? 'mun' : destinationBodyId,
          );
        }
        if (isOpmOnlyBodyId(destinationBodyId)) {
          destinationBodyId = fallbackStockBody(originBodyId);
        }
      }

      commit({
        ...snapshot.request,
        includeOpm: enabled,
        originBodyId,
        destinationBodyId,
      });
    },

    updateRequest: (patch: Partial<MissionRequest>) => {
      commit({ ...snapshot.request, ...patch });
    },

    reset: () => {
      commit(DEFAULT_MISSION_REQUEST);
    },
  };
}
