import {
  type BodyId,
  getGraphSnapshot,
  listBodies,
  planMission,
} from '@core/index';
import { describe, expect, it } from 'vitest';

function assertTreeIntegrity(includeOpm: boolean) {
  const graph = getGraphSnapshot({ includeOpm });
  const nodeIds = new Set(graph.nodes.map((node) => node.id));
  const edgeIds = new Set(graph.edges.map((edge) => edge.id));

  expect(nodeIds.size).toBe(graph.nodes.length);
  expect(edgeIds.size).toBe(graph.edges.length);

  for (const edge of graph.edges) {
    expect(nodeIds.has(edge.from)).toBe(true);
    expect(nodeIds.has(edge.to)).toBe(true);
    expect(edge.dvMin).toBeGreaterThan(0);
    if (edge.dvMax !== undefined) {
      expect(edge.dvMax).toBeGreaterThanOrEqual(edge.dvMin);
    }
  }

  // A connected tree has exactly N - 1 edges.
  expect(graph.edges.length).toBe(graph.nodes.length - 1);

  // Every active body must be reachable from Kerbin.
  for (const body of listBodies({ includeOpm })) {
    if (body.id === 'kerbin') continue;
    const result = planMission({
      originBodyId: 'kerbin',
      destinationBodyId: body.id,
      includeLaunch: true,
      includeLanding: body.canLand,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm,
    });
    expect(result.ok).toBe(true);
  }
}

describe('orbital graph integrity and docs/map.png numerical fidelity', () => {
  it('forms a valid connected tree in Stock mode', () => {
    assertTreeIntegrity(false);
  });

  it('forms a valid connected tree in OPM mode', () => {
    assertTreeIntegrity(true);
  });

  it('matches all Stock total Delta-v values printed on docs/map.png', () => {
    const expectedStockTotals: ReadonlyArray<readonly [BodyId, number]> = [
      ['keostationary', 4515],
      ['mun', 5150],
      ['minmus', 4670],
      ['moho', 8390],
      ['eve', 13850],
      ['gilly', 5020],
      ['duna', 6540],
      ['ike', 5330],
      ['dres', 6680],
      ['laythe', 10390],
      ['vall', 7880],
      ['tylo', 9260],
      ['pol', 6600],
      ['eeloo', 7480],
    ];

    for (const [bodyId, expectedDv] of expectedStockTotals) {
      const res = planMission({
        originBodyId: 'kerbin',
        destinationBodyId: bodyId,
        includeLaunch: true,
        includeLanding: true,
        includeReturn: false,
        aerobraking: 'off',
        includeOpm: false,
      });

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.value.totalDvMin).toBe(expectedDv);
      }
    }
  });

  it('matches all OPM total Delta-v values printed on docs/map.png', () => {
    const expectedOpmTotals: ReadonlyArray<readonly [BodyId, number, number?]> =
      [
        ['hale', 10010],
        ['ovok', 10100],
        ['eeloo', 11130],
        ['slate', 13480],
        ['tekto', 13470],
        ['polta', 10080],
        ['priax', 9720],
        ['wal', 11290],
        ['tal', 10720],
        ['thatmo', 10760],
        ['nissee', 10640],
        ['plock', 7840, 8640 + 500], // 7840 min; 8640 eccentric + 500 plane change
      ];

    for (const [bodyId, expectedMin, expectedMax] of expectedOpmTotals) {
      const res = planMission({
        originBodyId: 'kerbin',
        destinationBodyId: bodyId,
        includeLaunch: true,
        includeLanding: true,
        includeReturn: false,
        aerobraking: 'off',
        includeOpm: true,
      });

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.value.totalDvMin).toBe(expectedMin);
        if (expectedMax !== undefined) {
          expect(res.value.totalDvMax).toBe(expectedMax);
        }
      }
    }
  });
});
