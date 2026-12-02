import { describe, expect, it } from 'vitest';
import { APP_IDENTITY } from '@/constants/appIdentity';

describe('bootstrap sanity check', () => {
  it('defines the official working product identity', () => {
    expect(APP_IDENTITY.fullTitle).toBe('UNARROW: THE LAST MOVE');
    expect(APP_IDENTITY.brandName).toBe('UNARROW');
    expect(APP_IDENTITY.subtitle).toBe('The Last Move');
  });
});
