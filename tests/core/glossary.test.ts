import { getGlossarySections, listGlossaryEntries } from '@core/index';
import { describe, expect, it } from 'vitest';

describe('Glossary catalog', () => {
  it('exposes the 3 expected sections in order', () => {
    const sections = getGlossarySections();
    expect(sections.map((section) => section.category)).toEqual([
      'planner_options',
      'map_symbols',
      'comms',
    ]);
  });

  it('covers every required concept and Aerobraking sub-items with non-empty pt-BR text', () => {
    const entries = listGlossaryEntries();
    const ids = entries.map((entry) => entry.id);

    expect(ids).toEqual([
      'aerobraking',
      'launch',
      'landing',
      'return',
      'plane_change',
      'intercept',
      'elliptical_soi',
      'low_orbit',
      'jet_engine',
      'relay_antenna',
    ]);

    for (const entry of entries) {
      expect(entry.titlePtBr.trim().length).toBeGreaterThan(0);
      expect(entry.descriptionPtBr.trim().length).toBeGreaterThan(0);
    }

    const aero = entries.find((entry) => entry.id === 'aerobraking');
    expect(aero?.subItems?.map((sub) => sub.id)).toEqual([
      'aerobraking_landing',
      'aerobraking_capture',
    ]);
  });
});
