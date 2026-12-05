import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AnalysisResponse,
  ConceptResult,
  DemoPreset,
  MaterialCategory,
  QuantityUnit,
  ReuseIdea,
  ScanInput,
  VideoGenerationState,
} from '../types/reborn';
import { getPresetById } from '../data/demoPresets';
import { urlToCompressedDataUrl } from '../utils/imageHelpers';

const STORAGE_KEY = 'reborn_ai_session_v1';

interface StoredState {
  scanInput: ScanInput | null;
  analysisResult: AnalysisResponse | null;
  selectedIdea: ReuseIdea | null;
  conceptResult: ConceptResult | null;
}

interface RebornContextValue extends StoredState {
  videoState: VideoGenerationState;
  setScanInput: React.Dispatch<React.SetStateAction<ScanInput | null>>;
  updateQuantity: (quantity: number, unit: QuantityUnit) => void;
  loadInstantDemoPreset: (preset: DemoPreset) => void;
  runLiveAnalysis: (input: ScanInput, overrides?: { materialOverride?: string; categoryOverride?: MaterialCategory }) => Promise<AnalysisResponse>;
  selectReuseIdea: (idea: ReuseIdea) => void;
  generateConceptAndStory: (idea: ReuseIdea) => Promise<ConceptResult>;
  startVideoGeneration: () => Promise<void>;
  resetSession: () => void;
}

const RebornContext = createContext<RebornContextValue | null>(null);

function readInitialState(): StoredState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { scanInput: null, analysisResult: null, selectedIdea: null, conceptResult: null };
    }
    return JSON.parse(raw) as StoredState;
  } catch {
    return { scanInput: null, analysisResult: null, selectedIdea: null, conceptResult: null };
  }
}

export function RebornProvider({ children }: { children: React.ReactNode }) {
  const initial = readInitialState();
  const [scanInput, setScanInput] = useState<ScanInput | null>(initial.scanInput);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(initial.analysisResult);
  const [selectedIdea, setSelectedIdea] = useState<ReuseIdea | null>(initial.selectedIdea);
  const [conceptResult, setConceptResult] = useState<ConceptResult | null>(initial.conceptResult);
  const [videoState, setVideoState] = useState<VideoGenerationState>({ status: 'idle' });

  useEffect(() => {
    try {
      const payload: StoredState = { scanInput, analysisResult, selectedIdea, conceptResult };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors for large custom images
    }
  }, [scanInput, analysisResult, selectedIdea, conceptResult]);

  function updateQuantity(quantity: number, unit: QuantityUnit) {
    setScanInput((prev) => (prev ? { ...prev, quantity, unit } : prev));
  }

  function loadInstantDemoPreset(preset: DemoPreset) {
    const nextScan: ScanInput = {
      imageDataUrl: preset.wasteImageUrl,
      mimeType: 'image/jpeg',
      quantity: preset.defaultQuantity,
      unit: preset.defaultUnit,
      location: preset.defaultLocation,
      notes: `Demo preset: ${preset.shortBeforeAfter}`,
      presetId: preset.id,
    };
    setScanInput(nextScan);
    setAnalysisResult({
      ...preset.preloadedAnalysis,
      generatedAt: new Date().toISOString(),
    });
    setSelectedIdea(null);
    setConceptResult(null);
    setVideoState({ status: 'idle' });
  }

  async function runLiveAnalysis(
    input: ScanInput,
    overrides?: { materialOverride?: string; categoryOverride?: MaterialCategory }
  ): Promise<AnalysisResponse> {
    let imageDataUrl = input.imageDataUrl;
    let mimeType = input.mimeType;

    // If imageDataUrl is a relative URL (like /demo/images/fabric.jpg), compress to base64 before sending
    if (!imageDataUrl.startsWith('data:')) {
      const compressed = await urlToCompressedDataUrl(imageDataUrl);
      imageDataUrl = compressed.dataUrl;
      mimeType = compressed.mimeType;
    }

    const resp = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageDataUrl,
        mimeType,
        quantity: input.quantity,
        unit: input.unit,
        location: input.location,
        notes: input.notes,
        materialOverride: overrides?.materialOverride,
        categoryOverride: overrides?.categoryOverride,
      }),
    });

    const data = await resp.json();
    if (!resp.ok) {
      const err = new Error(data.error || 'Analysis failed');
      (err as Error & { code?: string }).code = data.code;
      throw err;
    }

    const result = data as AnalysisResponse;
    setScanInput(input);
    setAnalysisResult(result);
    if (!overrides) {
      setSelectedIdea(null);
      setConceptResult(null);
      setVideoState({ status: 'idle' });
    }
    return result;
  }

  function selectReuseIdea(idea: ReuseIdea) {
    setSelectedIdea(idea);
    setConceptResult(null);
    setVideoState({ status: 'idle' });
  }

  async function generateConceptAndStory(idea: ReuseIdea): Promise<ConceptResult> {
    if (!analysisResult) {
      throw new Error('No analysis result available');
    }
    const preset = getPresetById(scanInput?.presetId);
    const isHeroPresetIdea =
      preset && preset.preloadedAnalysis.reuseIdeas[0]?.id === idea.id;

    // In instant demo mode on the preset's featured idea, skip unnecessary latency if offline
    if (analysisResult.isDemoFallback && isHeroPresetIdea && preset) {
      const instantConcept: ConceptResult = {
        imageDataUrl: preset.fallbackConceptImageUrl,
        promptUsed: `Concept visual for ${idea.proposedProduct} from ${analysisResult.analysis.identifiedMaterial}`,
        storyHeadline: preset.fallbackStory.storyHeadline,
        storyNarrative: preset.fallbackStory.storyNarrative,
        socialImpactMessage: preset.fallbackStory.socialImpactMessage,
        safetyLabel: 'AI-generated concept • Imagined second-life story',
        providerMode: 'preset-visual',
        providerNote:
          'Showing prepared transformation concept image. Connect IMAGE_PROVIDER + IMAGE_API_KEY anytime for live custom image generation.',
      };
      setConceptResult(instantConcept);
      return instantConcept;
    }

    const resp = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifiedMaterial: analysisResult.analysis.identifiedMaterial,
        visibleCharacteristics: analysisResult.analysis.visibleCharacteristics,
        reuseTitle: idea.title,
        proposedProduct: idea.proposedProduct,
        targetBeneficiaryHint: idea.targetBeneficiaryHint,
        storySeed: idea.storySeed,
        location: scanInput?.location,
        sourceImageUrl: scanInput?.imageDataUrl,
        presetFallbackImageUrl: isHeroPresetIdea ? preset?.fallbackConceptImageUrl : undefined,
        presetFallbackStory: isHeroPresetIdea ? preset?.fallbackStory : undefined,
      }),
    });

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || 'Failed to generate concept');
    }

    const concept = data as ConceptResult;
    setConceptResult(concept);
    return concept;
  }

  async function startVideoGeneration() {
    if (!selectedIdea || !analysisResult) return;

    const preset = getPresetById(scanInput?.presetId);
    const isHeroPresetIdea =
      Boolean(preset && preset.preloadedAnalysis.reuseIdeas[0]?.id === selectedIdea.id);

    // In instant demo mode on the preset's featured idea, play the prepared demo video immediately
    if (analysisResult.isDemoFallback && isHeroPresetIdea && preset?.fallbackVideoUrl) {
      setVideoState({
        status: 'ready-fallback',
        mode: 'prepared-video',
        videoUrl: preset.fallbackVideoUrl,
        reason: 'Playing prepared demo transformation video.',
      });
      return;
    }

    const prompt = `Warm hopeful short social-impact story showing ${selectedIdea.proposedProduct} crafted from upcycled ${analysisResult.analysis.identifiedMaterial} in everyday use.`;

    setVideoState({ status: 'starting', elapsedSeconds: 0 });

    try {
      const resp = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          presetFallbackVideoUrl: preset?.fallbackVideoUrl,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Video request failed');
      }

      if (data.mode === 'prepared-video' && data.videoUrl) {
        setVideoState({
          status: 'ready-fallback',
          mode: 'prepared-video',
          videoUrl: data.videoUrl,
          reason: data.reason,
        });
        return;
      }

      if (data.mode !== 'live' || !data.operationName) {
        setVideoState({
          status: 'ready-fallback',
          mode: 'storyboard-reel',
          reason: data.reason,
        });
        return;
      }

      const opName = data.operationName as string;
      const providerParam =
        typeof data.provider === 'string' && data.provider
          ? `&provider=${encodeURIComponent(data.provider)}`
          : '';
      setVideoState({ status: 'polling', operationName: opName, elapsedSeconds: 0 });

      const startedAt = Date.now();
      const pollTimeoutMs = 120_000;

      while (Date.now() - startedAt < pollTimeoutMs) {
        await new Promise((r) => setTimeout(r, 4000));
        const elapsed = Math.round((Date.now() - startedAt) / 1000);
        setVideoState((prev) =>
          prev.status === 'polling' ? { ...prev, elapsedSeconds: elapsed } : prev
        );

        const pollResp = await fetch(
          `/api/video-status?op=${encodeURIComponent(opName)}${providerParam}`
        );
        const pollData = await pollResp.json();
        if (pollData.done) {
          if (pollData.mode === 'live' && pollData.videoUrl) {
            setVideoState({
              status: 'ready-live',
              mode: 'live',
              videoUrl: pollData.videoUrl,
            });
          } else {
            setVideoState({
              status: 'ready-fallback',
              mode: 'storyboard-reel',
              reason: pollData.reason,
            });
          }
          return;
        }
      }

      setVideoState({
        status: 'ready-fallback',
        mode: 'storyboard-reel',
        reason: 'Live video generation timed out; switched to interactive Storyboard Reel.',
      });
    } catch (err) {
      setVideoState({
        status: 'ready-fallback',
        mode: 'storyboard-reel',
        reason:
          err instanceof Error
            ? `${err.message} — playing interactive Storyboard Reel instead.`
            : 'Playing interactive Storyboard Reel.',
      });
    }
  }

  function resetSession() {
    setScanInput(null);
    setAnalysisResult(null);
    setSelectedIdea(null);
    setConceptResult(null);
    setVideoState({ status: 'idle' });
    sessionStorage.removeItem(STORAGE_KEY);
  }

  return (
    <RebornContext.Provider
      value={{
        scanInput,
        analysisResult,
        selectedIdea,
        conceptResult,
        videoState,
        setScanInput,
        updateQuantity,
        loadInstantDemoPreset,
        runLiveAnalysis,
        selectReuseIdea,
        generateConceptAndStory,
        startVideoGeneration,
        resetSession,
      }}
    >
      {children}
    </RebornContext.Provider>
  );
}

export function useReborn() {
  const ctx = useContext(RebornContext);
  if (!ctx) {
    throw new Error('useReborn must be used inside RebornProvider');
  }
  return ctx;
}
