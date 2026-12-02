import { describe, expect, it } from 'vitest';
import { darkTheme, lightTheme } from '@/design-system/theme/themes';
import { MAX_CONTENT_WIDTH, MIN_TOUCH_TARGET, SPACING } from '@/design-system/tokens/spacing';
import { TYPOGRAPHY } from '@/design-system/tokens/typography';

describe('design system tokens and themes', () => {
  it('defines matching non-empty color tokens for dark and light themes', () => {
    const darkKeys = Object.keys(darkTheme.colors).sort();
    const lightKeys = Object.keys(lightTheme.colors).sort();

    expect(darkKeys).toEqual(lightKeys);
    for (const key of darkKeys) {
      const darkVal = darkTheme.colors[key as keyof typeof darkTheme.colors];
      const lightVal = lightTheme.colors[key as keyof typeof lightTheme.colors];
      expect(darkVal.length).toBeGreaterThan(0);
      expect(lightVal.length).toBeGreaterThan(0);
    }
    expect(darkTheme.colors.background).not.toBe(lightTheme.colors.background);
  });

  it('enforces accessible touch target and layout invariants', () => {
    expect(MIN_TOUCH_TARGET).toBeGreaterThanOrEqual(48);
    expect(MAX_CONTENT_WIDTH).toBeGreaterThanOrEqual(400);
    expect(SPACING.xxs).toBeLessThan(SPACING.xs);
    expect(SPACING.xs).toBeLessThan(SPACING.sm);
    expect(SPACING.sm).toBeLessThan(SPACING.md);
    expect(SPACING.md).toBeLessThan(SPACING.lg);
    expect(SPACING.lg).toBeLessThan(SPACING.xl);
    expect(SPACING.xl).toBeLessThan(SPACING.xxl);
  });

  it('defines all typography variants including tabular-nums mono', () => {
    expect(Object.keys(TYPOGRAPHY)).toEqual([
      'display',
      'h1',
      'h2',
      'title',
      'body',
      'label',
      'caption',
      'mono',
    ]);
    expect(TYPOGRAPHY.mono.fontVariant).toContain('tabular-nums');
  });
});
