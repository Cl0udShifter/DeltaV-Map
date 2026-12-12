import {
  type BodyId,
  type MissionRequest,
  getAerobrakingOptions,
  getBody,
  planMission,
} from '@core/index';
import { describe, expect, it } from 'vitest';

const BASE_REQUEST: MissionRequest = {
  originBodyId: 'kerbin',
  destinationBodyId: 'duna',
  includeLaunch: true,
  includeLanding: true,
  includeReturn: false,
  aerobraking: 'off',
  includeOpm: false,
};

describe('mission planner', () => {
  it('exposes the 3 canonical aerobraking options in pt-BR', () => {
    const options = getAerobrakingOptions();
    expect(options.map((item) => item.mode)).toEqual([
      'off',
      'landing',
      'capture',
    ]);
    for (const item of options) {
      expect(item.labelPtBr.length).toBeGreaterThan(0);
      expect(item.shortDescriptionPtBr.length).toBeGreaterThan(10);
    }
  });

  it('applies aerobraking modes accurately on Kerbin -> Duna', () => {
    const offRes = planMission({ ...BASE_REQUEST, aerobraking: 'off' });
    const landingRes = planMission({ ...BASE_REQUEST, aerobraking: 'landing' });
    const captureRes = planMission({ ...BASE_REQUEST, aerobraking: 'capture' });

    expect(offRes.ok && landingRes.ok && captureRes.ok).toBe(true);
    if (!offRes.ok || !landingRes.ok || !captureRes.ok) return;

    // Off: 3400 + 950 + 130 + 250 + 360 + 1450 = 6540 (+10 plane change)
    expect(offRes.value.totalDvMin).toBe(6540);
    expect(offRes.value.totalDvMax).toBe(6550);
    expect(offRes.value.totalAerobrakingSavedDv).toBe(0);

    // Landing: saves 1450 m/s landing on Duna
    expect(landingRes.value.totalDvMin).toBe(6540 - 1450);
    expect(landingRes.value.totalAerobrakingSavedDv).toBe(1450);

    // Capture: saves 1450 (landing) + 360 (low orbit) + 250 (SOI capture) = 2060 m/s
    expect(captureRes.value.totalDvMin).toBe(6540 - 2060);
    expect(captureRes.value.totalAerobrakingSavedDv).toBe(2060);
  });

  it('computes return trip with asymmetric aerobraking on Kerbin re-entry', () => {
    const res = planMission({
      originBodyId: 'kerbin',
      destinationBodyId: 'mun',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: true,
      aerobraking: 'landing',
      includeOpm: false,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    // Outbound Kerbin -> Mun: 3400 + 860 + 310 + 580 = 5150
    expect(res.value.outboundSummary.dvMin).toBe(5150);
    // Return Mun -> Kerbin with landing aerobraking: 580 + 310 + 860 + 0 (Kerbin landing saved!) = 1750
    expect(res.value.returnSummary?.dvMin).toBe(1750);
    expect(res.value.returnSummary?.aerobrakingSavedDv).toBe(3400);
    expect(res.value.totalDvMin).toBe(5150 + 1750);
    expect(res.value.outboundEdgeIds.length).toBe(4);
    expect(res.value.returnEdgeIds.length).toBe(4);
  });

  it('supports arbitrary body-to-body routes (Mun -> Minmus, Wal -> Tal, Laythe -> Pol)', () => {
    // Mun low orbit -> Minmus low orbit: 310 + 860 + 930 + 160 = 2260 (+340 plane change)
    const munToMinmus = planMission({
      originBodyId: 'mun',
      destinationBodyId: 'minmus',
      includeLaunch: false,
      includeLanding: false,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: false,
    });
    expect(munToMinmus.ok).toBe(true);
    if (munToMinmus.ok) {
      expect(munToMinmus.value.totalDvMin).toBe(2260);
      expect(munToMinmus.value.totalPlaneChangeDv).toBe(340);
      expect(munToMinmus.value.totalDvMax).toBe(2600);
    }

    // Wal surface -> Tal surface (OPM moon-of-a-moon): 1200 + 380 + 150 + 100 = 1830 (+37 plane change)
    const walToTal = planMission({
      originBodyId: 'wal',
      destinationBodyId: 'tal',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: true,
    });
    expect(walToTal.ok).toBe(true);
    if (walToTal.ok) {
      expect(walToTal.value.totalDvMin).toBe(1830);
      expect(walToTal.value.totalDvMax).toBe(1867);
    }

    // Laythe low orbit -> Pol surface: 1070 + 930 + 160 + 820 + 130 = 3110 (+700 plane change)
    const laytheToPol = planMission({
      originBodyId: 'laythe',
      destinationBodyId: 'pol',
      includeLaunch: false,
      includeLanding: true,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: false,
    });
    expect(laytheToPol.ok).toBe(true);
    if (laytheToPol.ok) {
      expect(laytheToPol.value.totalDvMin).toBe(3110);
      expect(laytheToPol.value.totalDvMax).toBe(3810);
    }
  });

  it('ignores surface landing/launch on gas giants and emits warnings', () => {
    const toJool = planMission({
      originBodyId: 'kerbin',
      destinationBodyId: 'jool',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: false,
    });

    expect(toJool.ok).toBe(true);
    if (toJool.ok) {
      // Stops at Jool low orbit (no 14000 surface edge): 3400 + 950 + 980 + 160 + 2810 = 8300
      expect(toJool.value.totalDvMin).toBe(8300);
      expect(
        toJool.value.warnings.some(
          (w) => w.code === 'LANDING_NOT_POSSIBLE_AT_DESTINATION',
        ),
      ).toBe(true);
    }

    const fromJool = planMission({
      originBodyId: 'jool',
      destinationBodyId: 'laythe',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: true,
      aerobraking: 'off',
      includeOpm: false,
    });
    expect(fromJool.ok).toBe(true);
    if (fromJool.ok) {
      expect(
        fromJool.value.warnings.some(
          (w) => w.code === 'LAUNCH_NOT_POSSIBLE_AT_ORIGIN',
        ),
      ).toBe(true);
      expect(
        fromJool.value.warnings.some(
          (w) => w.code === 'LANDING_NOT_POSSIBLE_AT_ORIGIN_ON_RETURN',
        ),
      ).toBe(true);
    }
  });

  it('relocates Eeloo to Sarnus without emitting a redundant warning when OPM is enabled', () => {
    const stockEeloo = getBody('eeloo', { includeOpm: false });
    const opmEeloo = getBody('eeloo', { includeOpm: true });

    expect(stockEeloo.ok && opmEeloo.ok).toBe(true);
    if (stockEeloo.ok && opmEeloo.ok) {
      expect(stockEeloo.value.parentId).toBe('kerbol');
      expect(opmEeloo.value.parentId).toBe('sarnus');
    }

    const plan = planMission({
      originBodyId: 'kerbin',
      destinationBodyId: 'eeloo',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: true,
    });
    expect(plan.ok).toBe(true);
    if (plan.ok) {
      expect(plan.value.totalDvMin).toBe(11130);
      expect(
        plan.value.warnings.some((w) => w.code === 'EELOO_RELOCATED_TO_SARNUS'),
      ).toBe(false);
    }
  });

  it('allows same-body surface-to-low-orbit ascent and rejects invalid same-body trips', () => {
    const orbitAscent = planMission({
      originBodyId: 'kerbin',
      destinationBodyId: 'kerbin',
      includeLaunch: true,
      includeLanding: false,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: false,
    });
    expect(orbitAscent.ok).toBe(true);
    if (orbitAscent.ok) {
      expect(orbitAscent.value.totalDvMin).toBe(3400);
      expect(orbitAscent.value.steps).toHaveLength(1);
    }

    const invalidSame = planMission({
      originBodyId: 'kerbin',
      destinationBodyId: 'kerbin',
      includeLaunch: true,
      includeLanding: true,
      includeReturn: false,
      aerobraking: 'off',
      includeOpm: false,
    });
    expect(invalidSame.ok).toBe(false);
    if (!invalidSame.ok) {
      expect(invalidSame.error.code).toBe('SAME_ORIGIN_AND_DESTINATION');
    }
  });

  it('returns explicit CoreErrors for unknown bodies and disabled OPM bodies', () => {
    const unknownRes = planMission({
      ...BASE_REQUEST,
      destinationBodyId: 'pluto' as BodyId,
    });
    expect(unknownRes.ok).toBe(false);
    if (!unknownRes.ok) {
      expect(unknownRes.error.code).toBe('INVALID_BODY_ID');
    }

    const opmDisabledRes = planMission({
      ...BASE_REQUEST,
      destinationBodyId: 'sarnus',
      includeOpm: false,
    });
    expect(opmDisabledRes.ok).toBe(false);
    if (!opmDisabledRes.ok) {
      expect(opmDisabledRes.error.code).toBe('OPM_BODY_DISABLED');
    }
  });
});
