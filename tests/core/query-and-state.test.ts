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
      adapter.lastQuery = query ? `?${query}` : '';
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

  it('starts with empty destination by default and clears destination on reset for a clean map view', () => {
    const storage = createMemoryStorage();
    const url = createMemoryUrl();
    const store = createMissionStore({ storage, url });

    // Padrao inicial: Kerbin sem destino e sem rota destacada.
    expect(store.getSnapshot().request).toEqual(DEFAULT_MISSION_REQUEST);
    expect(store.getSnapshot().request.originBodyId).toBe('kerbin');
    expect(store.getSnapshot().request.destinationBodyId).toBeNull();
    expect(store.getSnapshot().planResult).toBeNull();

    // Inverter sem destino e no-op seguro.
    store.swapBodies();
    expect(store.getSnapshot().request.originBodyId).toBe('kerbin');
    expect(store.getSnapshot().request.destinationBodyId).toBeNull();

    // Selecionar destino gera rota e sincroniza URL.
    store.setDestination('duna');
    expect(store.getSnapshot().planResult?.ok).toBe(true);
    expect(url.lastQuery).toContain('to=duna');

    // Resetar limpa o destino e a URL para restaurar a visao limpa do mapa.
    store.reset();
    expect(store.getSnapshot().request.destinationBodyId).toBeNull();
    expect(store.getSnapshot().planResult).toBeNull();
    expect(url.lastQuery).toBe('');

    // Recarregar do storage preserva destino vazio.
    const reloaded = loadInitialMissionRequest({ storage, url });
    expect(reloaded.destinationBodyId).toBeNull();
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
    expect(store.getSnapshot().planResult?.ok).toBe(true);
    expect(url.lastQuery).toContain('to=sarnus');
    expect(url.lastQuery).toContain('opm=1');

    // Disabling OPM while an OPM destination is selected clears destination to null.
    store.setIncludeOpm(false);
    expect(store.getSnapshot().request.includeOpm).toBe(false);
    expect(store.getSnapshot().request.destinationBodyId).toBeNull();
    expect(store.getSnapshot().planResult).toBeNull();

    // Persisted in storage
    const rawSaved = storage.getItem(STORAGE_KEY);
    expect(rawSaved).not.toBeNull();
    expect(JSON.parse(rawSaved as string).destinationBodyId).toBeNull();

    store.setDestination('mun');
    store.swapBodies();
    expect(store.getSnapshot().request.originBodyId).toBe('mun');
    expect(store.getSnapshot().request.destinationBodyId).toBe('kerbin');

    expect(notifications).toBe(5);
    unsubscribe();
    store.reset();
    expect(notifications).toBe(5);
    expect(store.getSnapshot().request).toEqual(DEFAULT_MISSION_REQUEST);
  });
});
