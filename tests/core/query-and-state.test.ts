import {
  type MissionRequest,
  parseMissionFromQuery,
  serializeMissionToQuery,
} from '@core/index';
import {
  DEFAULT_MISSION_REQUEST,
  STORAGE_KEY,
  type StorageAdapter,
  type UrlSyncAdapter,
  createMissionStore,
  loadInitialMissionRequest,
} from '@state/index';
import { describe, expect, it } from 'vitest';

function createMemoryStorage(initial?: Record<string, string>): StorageAdapter {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function createMemoryUrl(initialSearch = ''): UrlSyncAdapter & {
  lastQuery: string;
} {
  const adapter = {
    lastQuery: initialSearch,
    getSearch: () => adapter.lastQuery,
    replaceSearch: (query: string) => {
      adapter.lastQuery = `?${query}`;
    },
  };
  return adapter;
}

describe('URL query codec and state persistence', () => {
  it('roundtrips MissionRequest via query string', () => {
    const request: MissionRequest = {
      originBodyId: 'kerbin',
      destinationBodyId: 'tekto',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: true,
      aerobraking: 'capture',
      includeOpm: true,
    };

    const encoded = serializeMissionToQuery(request);
    const decoded = parseMissionFromQuery(`?${encoded}`);

    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.value).toEqual(request);
    }
  });

  it('returns INVALID_QUERY_PARAM for malformed URL parameters', () => {
    const badBody = parseMissionFromQuery('?from=mars');
    expect(badBody.ok).toBe(false);
    if (!badBody.ok) {
      expect(badBody.error.code).toBe('INVALID_QUERY_PARAM');
    }

    const badAero = parseMissionFromQuery('?aero=magic');
    expect(badAero.ok).toBe(false);
    if (!badAero.ok) {
      expect(badAero.error.code).toBe('INVALID_QUERY_PARAM');
    }

    const badBool = parseMissionFromQuery('?ret=yes');
    expect(badBool.ok).toBe(false);
    if (!badBool.ok) {
      expect(badBool.error.code).toBe('INVALID_QUERY_PARAM');
    }
  });

  it('enforces precedence: URL query params > localStorage > default', () => {
    const storage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        originBodyId: 'duna',
        destinationBodyId: 'ike',
        includeReturn: true,
        aerobraking: 'off',
      }),
    });
    const url = createMemoryUrl('?to=laythe&aero=capture');

    const loaded = loadInitialMissionRequest({ storage, url });

    expect(loaded).toEqual({
      ...DEFAULT_MISSION_REQUEST,
      originBodyId: 'duna', // from localStorage
      destinationBodyId: 'laythe', // overridden by URL
      includeReturn: true, // from localStorage
      aerobraking: 'capture', // overridden by URL
    });
  });

  it('recovers gracefully from corrupt JSON in localStorage', () => {
    const storage = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' });
    const loaded = loadInitialMissionRequest({ storage, url: null });
    expect(loaded).toEqual(DEFAULT_MISSION_REQUEST);
  });

  it('syncs store mutations to storage, URL, and subscribers, with OPM fallback', () => {
    const storage = createMemoryStorage();
    const url = createMemoryUrl();
    const store = createMissionStore({ storage, url });

    let notifications = 0;
    const unsubscribe = store.subscribe(() => {
      notifications += 1;
    });

    store.setIncludeOpm(true);
    store.setDestination('sarnus');
    expect(store.getSnapshot().request.destinationBodyId).toBe('sarnus');
    expect(store.getSnapshot().planResult.ok).toBe(true);
    expect(url.lastQuery).toContain('to=sarnus');
    expect(url.lastQuery).toContain('opm=1');

    // Disabling OPM while an OPM body is selected resets it to a valid Stock body.
    store.setIncludeOpm(false);
    expect(store.getSnapshot().request.includeOpm).toBe(false);
    expect(store.getSnapshot().request.destinationBodyId).toBe('mun');
    expect(store.getSnapshot().planResult.ok).toBe(true);

    // Persisted in storage
    const rawSaved = storage.getItem(STORAGE_KEY);
    expect(rawSaved).not.toBeNull();
    expect(JSON.parse(rawSaved as string).destinationBodyId).toBe('mun');

    store.swapBodies();
    expect(store.getSnapshot().request.originBodyId).toBe('mun');
    expect(store.getSnapshot().request.destinationBodyId).toBe('kerbin');

    expect(notifications).toBe(4);
    unsubscribe();
    store.reset();
    expect(notifications).toBe(4);
    expect(store.getSnapshot().request).toEqual(DEFAULT_MISSION_REQUEST);
  });
});
