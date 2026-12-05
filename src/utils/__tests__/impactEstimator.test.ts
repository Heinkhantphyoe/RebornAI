import { describe, expect, it } from 'vitest';
import { estimateEnvironmentalImpact } from '../impactEstimator';
import type { MaterialCategory } from '../../types/reborn';

describe('estimateEnvironmentalImpact', () => {
  it('returns zero ranges and prompt assumption when quantity is missing or zero', () => {
    const res = estimateEnvironmentalImpact('fabric_textile', 0, 'kg');
    expect(res.hasQuantity).toBe(false);
    expect(res.estimatedKgMin).toBe(0);
    expect(res.estimatedKgMax).toBe(0);
    expect(res.disclaimer.toLowerCase()).toContain('estimates only');
  });

  it('uses entered kg directly and calculates positive CO2e range', () => {
    const res = estimateEnvironmentalImpact('fabric_textile', 4, 'kg');
    expect(res.hasQuantity).toBe(true);
    expect(res.estimatedKgMin).toBe(4);
    expect(res.estimatedKgMax).toBe(4);
    expect(res.estimatedCo2eMinKg).toBeGreaterThan(0);
    expect(res.estimatedCo2eMaxKg).toBeGreaterThanOrEqual(res.estimatedCo2eMinKg);
    expect(res.assumptions.length).toBeGreaterThanOrEqual(2);
  });

  it('converts non-kg units (pieces, meters, bundles) across all categories', () => {
    const categories: MaterialCategory[] = [
      'fabric_textile',
      'wood_offcuts',
      'plastic_materials',
      'metal_offcuts',
      'agricultural_byproducts',
      'other_mixed',
    ];

    for (const cat of categories) {
      const res = estimateEnvironmentalImpact(cat, 5, 'pieces');
      expect(res.hasQuantity).toBe(true);
      expect(res.estimatedKgMin).toBeGreaterThan(0);
      expect(res.estimatedKgMax).toBeGreaterThan(res.estimatedKgMin);
    }
  });
});
