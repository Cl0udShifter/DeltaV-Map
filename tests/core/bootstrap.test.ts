import { CORE_VERSION } from '@core/index';
import { describe, expect, it } from 'vitest';

describe('core bootstrap', () => {
  it('exports CORE_VERSION', () => {
    expect(CORE_VERSION).toBe('0.1.0');
  });
});
