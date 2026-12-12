import {
  type AerobrakingMode,
  type BodyId,
  type CelestialBody,
  type CoreError,
  type MissionPlan,
  type OrbitalGraph,
  type Result,
  getGraphSnapshot,
  isOpmOnlyBodyId,
  listBodies,
  planMission,
} from '@core/index';
import {
  DEFAULT_MISSION_REQUEST,
  type MissionState,
  type StorageAdapter,
  type UrlSyncAdapter,
  createBrowserStorageAdapter,
  createBrowserUrlSyncAdapter,
  loadInitialMissionRequest,
  persistMissionRequest,
} from './persistence';

export interface MissionStoreSnapshot {
  readonly request: MissionState;
  readonly bodies: readonly CelestialBody[];
  readonly graph: OrbitalGraph;
  readonly planResult: Result<MissionPlan, CoreError> | null;
}

export type StoreListener = () => void;

export interface MissionStore {
  getSnapshot(): MissionStoreSnapshot;
  subscribe(listener: StoreListener): () => void;
  setOrigin(bodyId: BodyId): void;
  setDestination(bodyId: BodyId | null): void;
  swapBodies(): void;
  setIncludeLaunch(enabled: boolean): void;
  setIncludeLanding(enabled: boolean): void;
  setIncludeReturn(enabled: boolean): void;
  setAerobraking(mode: AerobrakingMode): void;
  setIncludeOpm(enabled: boolean): void;
  updateRequest(patch: Partial<MissionState>): void;
  reset(): void;
}

function buildSnapshot(request: MissionState): MissionStoreSnapshot {
  const bodies = listBodies({ includeOpm: request.includeOpm });
  const graph = getGraphSnapshot({ includeOpm: request.includeOpm });
  const planResult =
    request.destinationBodyId === null
      ? null
      : planMission({
          ...request,
          destinationBodyId: request.destinationBodyId,
        });
  return { request, bodies, graph, planResult };
}

export function createMissionStore(options?: {
  readonly storage?: StorageAdapter | null;
  readonly url?: UrlSyncAdapter | null;
  readonly initialRequest?: MissionState;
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

  const commit = (nextRequest: MissionState) => {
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

    setDestination: (bodyId: BodyId | null) => {
      commit({ ...snapshot.request, destinationBodyId: bodyId });
    },

    swapBodies: () => {
      if (snapshot.request.destinationBodyId === null) {
        return;
      }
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
          originBodyId = 'kerbin';
        }
        if (destinationBodyId !== null && isOpmOnlyBodyId(destinationBodyId)) {
          destinationBodyId = null;
        }
      }

      commit({
        ...snapshot.request,
        includeOpm: enabled,
        originBodyId,
        destinationBodyId,
      });
    },

    updateRequest: (patch: Partial<MissionState>) => {
      commit({ ...snapshot.request, ...patch });
    },

    reset: () => {
      commit(DEFAULT_MISSION_REQUEST);
    },
  };
}
