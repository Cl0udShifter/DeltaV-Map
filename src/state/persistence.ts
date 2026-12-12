import {
  type AerobrakingMode,
  type BodyId,
  type MissionRequest,
  isBodyId,
  parseMissionFromQuery,
  serializeMissionToQuery,
} from '@core/index';

export const STORAGE_KEY = 'deltav_map_state_v1';

export type MissionState = Omit<MissionRequest, 'destinationBodyId'> & {
  readonly destinationBodyId: BodyId | null;
};

export const DEFAULT_MISSION_REQUEST: MissionState = {
  originBodyId: 'kerbin',
  destinationBodyId: null,
  includeLaunch: true,
  includeLanding: true,
  includeReturn: false,
  aerobraking: 'landing',
  includeOpm: false,
};

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface UrlSyncAdapter {
  getSearch(): string;
  replaceSearch(query: string): void;
}

const VALID_AEROBRAKING = new Set<string>(['off', 'landing', 'capture']);

function parseStoredRequest(raw: string | null): Partial<MissionState> {
  if (!raw) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }

    const record = parsed as Record<string, unknown>;
    const result: {
      originBodyId?: BodyId;
      destinationBodyId?: BodyId | null;
      includeLaunch?: boolean;
      includeLanding?: boolean;
      includeReturn?: boolean;
      aerobraking?: AerobrakingMode;
      includeOpm?: boolean;
    } = {};

    if (
      typeof record.originBodyId === 'string' &&
      isBodyId(record.originBodyId)
    ) {
      result.originBodyId = record.originBodyId;
    }
    if (record.destinationBodyId === null) {
      result.destinationBodyId = null;
    } else if (
      typeof record.destinationBodyId === 'string' &&
      isBodyId(record.destinationBodyId)
    ) {
      result.destinationBodyId = record.destinationBodyId;
    }
    if (typeof record.includeLaunch === 'boolean') {
      result.includeLaunch = record.includeLaunch;
    }
    if (typeof record.includeLanding === 'boolean') {
      result.includeLanding = record.includeLanding;
    }
    if (typeof record.includeReturn === 'boolean') {
      result.includeReturn = record.includeReturn;
    }
    if (
      typeof record.aerobraking === 'string' &&
      VALID_AEROBRAKING.has(record.aerobraking)
    ) {
      result.aerobraking = record.aerobraking as AerobrakingMode;
    }
    if (typeof record.includeOpm === 'boolean') {
      result.includeOpm = record.includeOpm;
    }

    return result;
  } catch {
    return {};
  }
}

export function loadInitialMissionRequest(adapters?: {
  readonly storage?: StorageAdapter | null;
  readonly url?: UrlSyncAdapter | null;
}): MissionState {
  const stored = adapters?.storage
    ? parseStoredRequest(adapters.storage.getItem(STORAGE_KEY))
    : {};

  const queryRaw = adapters?.url ? adapters.url.getSearch() : '';
  const queryParsed = parseMissionFromQuery(queryRaw);
  const fromUrl = queryParsed.ok ? queryParsed.value : {};

  return {
    ...DEFAULT_MISSION_REQUEST,
    ...stored,
    ...fromUrl,
  };
}

export function persistMissionRequest(
  request: MissionState,
  adapters?: {
    readonly storage?: StorageAdapter | null;
    readonly url?: UrlSyncAdapter | null;
  },
): void {
  if (adapters?.storage) {
    try {
      adapters.storage.setItem(STORAGE_KEY, JSON.stringify(request));
    } catch {
      // Ignore storage quota or private-mode errors safely.
    }
  }

  if (adapters?.url) {
    if (request.destinationBodyId === null) {
      adapters.url.replaceSearch('');
    } else {
      adapters.url.replaceSearch(
        serializeMissionToQuery({
          ...request,
          destinationBodyId: request.destinationBodyId,
        }),
      );
    }
  }
}

export function createBrowserStorageAdapter(): StorageAdapter | null {
  if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
    return null;
  }
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function createBrowserUrlSyncAdapter(): UrlSyncAdapter | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return {
    getSearch: () => window.location.search,
    replaceSearch: (query: string) => {
      const search = query ? `?${query}` : '';
      const nextUrl = `${window.location.pathname}${search}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    },
  };
}
