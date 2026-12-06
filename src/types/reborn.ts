export type MaterialCategory =
  | 'fabric_textile'
  | 'wood_offcuts'
  | 'plastic_materials'
  | 'metal_offcuts'
  | 'agricultural_byproducts'
  | 'other_mixed';

export type ConfidenceLevel = 'high' | 'moderate' | 'low';

export type QuantityUnit = 'kg' | 'pieces' | 'meters' | 'bundles';

export interface ScanInput {
  imageDataUrl: string;
  mimeType: string;
  quantity?: number;
  unit?: QuantityUnit;
  location?: string;
  notes?: string;
  presetId?: string;
}

export interface MaterialAnalysis {
  identifiedMaterial: string;
  category: MaterialCategory;
  confidenceLevel: ConfidenceLevel;
  uncertaintyNote: string;
  visibleCharacteristics: string[];
  conditionSummary: string;
  inspectionRequiredNotice: string;
}

export interface ReuseIdea {
  id: string;
  title: string;
  proposedProduct: string;
  suitabilityReason: string;
  preparationSteps: string[];
  toolsOrSkills: string[];
  safetyConsiderations: string[];
  practicalNextStep: string;
  targetBeneficiaryHint: string;
  storySeed: string;
  fallbackVideoUrl?: string;
}

export interface OpportunitySuggestion {
  groupType: string;
  examples: string[];
  potentialRole: string;
  disclaimer: string;
}

export interface AnalysisResponse {
  analysis: MaterialAnalysis;
  reuseIdeas: ReuseIdea[];
  opportunities: OpportunitySuggestion[];
  generatedAt: string;
  isDemoFallback?: boolean;
  sourceLabel?: string;
  modelUsed?: string;
}

export interface ConceptResult {
  imageDataUrl: string;
  promptUsed: string;
  storyHeadline: string;
  storyNarrative: string;
  socialImpactMessage: string;
  safetyLabel: string;
  providerMode: 'live-ai' | 'preset-visual' | 'storyboard-card';
  providerNote?: string;
}

export interface VideoGenerationState {
  status: 'idle' | 'starting' | 'polling' | 'ready-live' | 'ready-fallback' | 'error';
  mode?: 'live' | 'prepared-video' | 'storyboard-reel';
  videoUrl?: string;
  operationName?: string;
  reason?: string;
  elapsedSeconds?: number;
}

export interface DemoPreset {
  id: string;
  title: string;
  shortBeforeAfter: string;
  badge: string;
  category: MaterialCategory;
  wasteImageUrl: string;
  fallbackConceptImageUrl: string;
  fallbackVideoUrl?: string;
  defaultQuantity: number;
  defaultUnit: QuantityUnit;
  defaultLocation: string;
  preloadedAnalysis: AnalysisResponse;
  fallbackStory: {
    storyHeadline: string;
    storyNarrative: string;
    socialImpactMessage: string;
  };
}

export const MATERIAL_CATEGORY_LABELS: Record<MaterialCategory, string> = {
  fabric_textile: 'Fabric & Textile Scraps',
  wood_offcuts: 'Wood Offcuts',
  plastic_materials: 'Plastic Materials',
  metal_offcuts: 'Metal Offcuts',
  agricultural_byproducts: 'Agricultural By-Products',
  other_mixed: 'Other / Mixed Materials',
};
