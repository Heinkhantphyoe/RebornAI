import type { MaterialCategory, QuantityUnit } from '../types/reborn';

export interface ImpactEstimate {
  hasQuantity: boolean;
  enteredQuantity: number;
  unit: QuantityUnit;
  estimatedKgMin: number;
  estimatedKgMax: number;
  estimatedCo2eMinKg: number;
  estimatedCo2eMaxKg: number;
  assumptions: string[];
  disclaimer: string;
}

interface CategoryFactor {
  /** Average kg per unit when user specifies pieces/meters/bundles */
  kgPerUnit: Record<QuantityUnit, [number, number]>;
  /** Estimated kg CO2e potentially avoided per kg of reused material */
  co2ePerKg: [number, number];
  note: string;
}

const CATEGORY_FACTORS: Record<MaterialCategory, CategoryFactor> = {
  fabric_textile: {
    kgPerUnit: {
      kg: [1, 1],
      pieces: [0.12, 0.3],
      meters: [0.22, 0.45],
      bundles: [2.5, 5],
    },
    co2ePerKg: [2.5, 4.8],
    note: 'Assumes clean, dry textile reuse displaces part of virgin fiber production and avoids landfill disposal.',
  },
  wood_offcuts: {
    kgPerUnit: {
      kg: [1, 1],
      pieces: [0.8, 2.2],
      meters: [1.1, 2.8],
      bundles: [8, 15],
    },
    co2ePerKg: [0.6, 1.4],
    note: 'Assumes untreated solid wood or clean offcuts replace new timber purchases and avoid short-term burning or landfill.',
  },
  plastic_materials: {
    kgPerUnit: {
      kg: [1, 1],
      pieces: [0.06, 0.25],
      meters: [0.3, 0.9],
      bundles: [1.5, 4],
    },
    co2ePerKg: [1.4, 2.6],
    note: 'Assumes clean, sorted rigid plastic (e.g., HDPE/PP) is reused directly or mechanically recycled.',
  },
  metal_offcuts: {
    kgPerUnit: {
      kg: [1, 1],
      pieces: [0.35, 1.4],
      meters: [0.9, 2.5],
      bundles: [5, 12],
    },
    co2ePerKg: [1.8, 4.2],
    note: 'Assumes scrap metal offcuts displace virgin metal forming or enter verified metal recovery.',
  },
  agricultural_byproducts: {
    kgPerUnit: {
      kg: [1, 1],
      pieces: [0.2, 0.6],
      meters: [0.4, 1.0],
      bundles: [4, 10],
    },
    co2ePerKg: [0.4, 1.1],
    note: 'Assumes dry plant fibers/husks are upcycled into growing pots or mulch rather than open-burned.',
  },
  other_mixed: {
    kgPerUnit: {
      kg: [1, 1],
      pieces: [0.25, 0.75],
      meters: [0.4, 1.2],
      bundles: [3, 7],
    },
    co2ePerKg: [0.7, 1.8],
    note: 'Uses conservative general-material diversion ranges until exact composition is confirmed.',
  },
};

function roundOne(val: number): number {
  return Math.round(val * 10) / 10;
}

export function estimateEnvironmentalImpact(
  category: MaterialCategory,
  quantity?: number,
  unit: QuantityUnit = 'kg'
): ImpactEstimate {
  const safeQty = typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const factor = CATEGORY_FACTORS[category] ?? CATEGORY_FACTORS.other_mixed;

  if (safeQty === 0) {
    return {
      hasQuantity: false,
      enteredQuantity: 0,
      unit,
      estimatedKgMin: 0,
      estimatedKgMax: 0,
      estimatedCo2eMinKg: 0,
      estimatedCo2eMaxKg: 0,
      assumptions: [
        'Enter an approximate quantity to calculate an illustrative diversion range.',
        factor.note,
      ],
      disclaimer:
        'Estimates only, not verified environmental outcomes. Actual savings depend on material condition, transport, and processing.',
    };
  }

  const [kgLow, kgHigh] = factor.kgPerUnit[unit];
  const [co2Low, co2High] = factor.co2ePerKg;

  const estimatedKgMin = roundOne(safeQty * kgLow);
  const estimatedKgMax = roundOne(safeQty * kgHigh);
  const estimatedCo2eMinKg = roundOne(estimatedKgMin * co2Low);
  const estimatedCo2eMaxKg = roundOne(estimatedKgMax * co2High);

  const unitAssumption =
    unit === 'kg'
      ? `Uses your entered weight (${safeQty} kg) directly.`
      : `Approximates ${safeQty} ${unit} as ${estimatedKgMin}–${estimatedKgMax} kg (${kgLow}–${kgHigh} kg per ${unit.replace(/s$/, '')}).`;

  return {
    hasQuantity: true,
    enteredQuantity: safeQty,
    unit,
    estimatedKgMin,
    estimatedKgMax,
    estimatedCo2eMinKg,
    estimatedCo2eMaxKg,
    assumptions: [
      unitAssumption,
      `Assumes ${co2Low}–${co2High} kg CO₂e potentially avoided per kg reused instead of discarded.`,
      factor.note,
    ],
    disclaimer:
      'Estimates only — these figures are illustrative projections based on generic material averages, not verified lifecycle outcomes.',
  };
}
