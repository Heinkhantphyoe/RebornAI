import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Film,
  Heart,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useReborn } from '../context/RebornContext';
import { getPresetById } from '../data/demoPresets';

export function StudioPage() {
  const {
    scanInput,
    analysisResult,
    selectedIdea,
    conceptResult,
    videoState,
    generateConceptAndStory,
    startVideoGeneration,
  } = useReborn();

  const [isGeneratingConcept, setIsGeneratingConcept] = useState(false);
  const [conceptError, setConceptError] = useState<string | null>(null);

  // Interactive Storyboard Reel playback state
  const [reelPlaying, setReelPlaying] = useState(false);
  const [reelScene, setReelScene] = useState<0 | 1 | 2>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!selectedIdea || !analysisResult || conceptResult) return;

    let cancelled = false;
    setIsGeneratingConcept(true);
    setConceptError(null);

    generateConceptAndStory(selectedIdea)
      .catch((err) => {
        if (!cancelled) {
          setConceptError(err instanceof Error ? err.message : 'Failed to build concept');
        }
      })
      .finally(() => {
        if (!cancelled) setIsGeneratingConcept(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedIdea, analysisResult, conceptResult]);

  // Auto-advance storyboard reel scenes when playing
  useEffect(() => {
    if (!reelPlaying) return;
    const timer = window.setInterval(() => {
      setReelScene((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [reelPlaying]);

  // Auto-load the prepared demo video in instant demo mode on the preset's featured idea
  useEffect(() => {
    if (!analysisResult?.isDemoFallback || !selectedIdea || videoState.status !== 'idle') return;
    const preset = getPresetById(scanInput?.presetId);
    const isHeroPresetIdea = Boolean(
      preset && preset.preloadedAnalysis.reuseIdeas[0]?.id === selectedIdea.id
    );
    if (isHeroPresetIdea && preset?.fallbackVideoUrl) {
      void startVideoGeneration();
    }
  }, [analysisResult, selectedIdea, scanInput?.presetId, videoState.status]);

  if (!analysisResult || !selectedIdea || !scanInput) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#E3DDD0] bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D96B43]/15 text-[#D96B43]">
          <Sparkles className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#1C2421]">
          Choose a Reuse Idea First
        </h1>
        <p className="mt-2 text-sm text-[#55615D]">
          Pick one of the reuse ideas from your Discovery Results to open the Second Life Studio.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            to={analysisResult ? '/results' : '/scan'}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F5E4B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#174839]"
          >
            {analysisResult ? 'Back to Results' : 'Go to AI Scanner'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  async function handleRegenerateConcept() {
    if (!selectedIdea) return;
    setIsGeneratingConcept(true);
    setConceptError(null);
    try {
      await generateConceptAndStory(selectedIdea);
    } catch (err) {
      setConceptError(err instanceof Error ? err.message : 'Failed to regenerate');
    } finally {
      setIsGeneratingConcept(false);
    }
  }

  async function handlePlaySecondLifeVideo() {
    if (hasRealVideoFile && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      return;
    }
    await startVideoGeneration();
    setReelScene(0);
    setReelPlaying(true);
  }

  const storyScenes = [
    {
      label: 'Scene 1 of 3 • Saved From Disposal',
      image: scanInput.imageDataUrl,
      caption: `Starting material: ${analysisResult.analysis.identifiedMaterial}`,
    },
    {
      label: 'Scene 2 of 3 • Careful Preparation & Craft',
      image: conceptResult?.imageDataUrl || scanInput.imageDataUrl,
      caption:
        selectedIdea.preparationSteps[0] ||
        `Sorted, cleaned, and prepared for ${selectedIdea.title}`,
    },
    {
      label: 'Scene 3 of 3 • Imagined Second Life',
      image: conceptResult?.imageDataUrl || scanInput.imageDataUrl,
      caption:
        conceptResult?.socialImpactMessage ||
        selectedIdea.storySeed,
    },
  ];

  const activeScene = storyScenes[reelScene];
  const hasRealVideoFile =
    (videoState.status === 'ready-live' || videoState.mode === 'prepared-video') &&
    Boolean(videoState.videoUrl);

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/results"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5E4B] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Reuse Ideas
        </Link>
        <p className="text-xs font-bold uppercase tracking-wider text-[#D96B43]">
          Step 3 — Second Life Studio
        </p>
        <h1 className="font-display text-3xl font-bold text-[#1C2421]">
          {selectedIdea.title}
        </h1>
      </div>

      {/* Main Studio Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Visual Concept & Video Story Player */}
        <div className="space-y-6 lg:col-span-7">
          {/* Before & After Concept Panel */}
          <div className="rounded-3xl border border-[#E3DDD0] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1C2421]">
                Visual Concept: Material → Product
              </h2>
              <button
                type="button"
                disabled={isGeneratingConcept}
                onClick={handleRegenerateConcept}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#1C2421] hover:bg-[#EFECE4] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingConcept ? 'animate-spin' : ''}`} />
                Refresh Story
              </button>
            </div>

            {isGeneratingConcept ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl bg-[#FAF8F4] p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#1F5E4B]" />
                <p className="text-sm font-semibold text-[#1C2421]">
                  Crafting your Second-Life Concept &amp; Story…
                </p>
              </div>
            ) : conceptError ? (
              <div className="rounded-2xl bg-[#D96B43]/10 p-6 text-sm text-[#9E3D1C]">
                {conceptError}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#EFECE4]">
                    <img
                      src={scanInput.imageDataUrl}
                      alt="Uploaded waste material"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
                      Original Material
                    </span>
                  </div>
                  <p className="text-xs text-[#55615D]">
                    {analysisResult.analysis.identifiedMaterial}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#EFECE4]">
                    {conceptResult?.imageDataUrl ? (
                      <img
                        src={conceptResult.imageDataUrl}
                        alt={selectedIdea.proposedProduct}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-4 text-center text-xs text-[#55615D]">
                        Concept image preview ready when an external image provider key is connected.
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-lg bg-[#1F5E4B]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                      AI Concept Visual
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#1F5E4B]">
                    {selectedIdea.proposedProduct}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Second-Life Video / Animated Storyboard Player */}
          <div className="rounded-3xl border border-[#E3DDD0] bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="h-5 w-5 text-[#D96B43]" />
                <h2 className="text-base font-bold text-[#1C2421]">
                  Second-Life Visual Story Player
                </h2>
              </div>

              <button
                type="button"
                onClick={handlePlaySecondLifeVideo}
                disabled={videoState.status === 'starting' || videoState.status === 'polling'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BF5934] disabled:opacity-60"
              >
                {videoState.status === 'starting' || videoState.status === 'polling' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Generating Video ({videoState.elapsedSeconds || 0}s)…</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {videoState.status === 'idle'
                        ? 'Generate Second-Life Video Story'
                        : 'Replay Story Video'}
                    </span>
                  </>
                )}
              </button>
            </div>

            {hasRealVideoFile ? (
              <div className="space-y-2">
                <video
                  ref={videoRef}
                  src={videoState.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  onCanPlay={(e) => {
                    const el = e.currentTarget;
                    if (el.paused) {
                      el.play().catch(() => {
                        el.muted = true;
                        void el.play().catch(() => {});
                      });
                    }
                  }}
                  className="aspect-video w-full overflow-hidden rounded-2xl bg-black"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#1C2421]">
                  {activeScene.image && (
                    <img
                      key={reelScene}
                      src={activeScene.image}
                      alt={activeScene.label}
                      className={`h-full w-full object-cover opacity-90 ${
                        reelPlaying ? 'animate-kenburns' : ''
                      }`}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#1C2421]">
                      {activeScene.label}
                    </span>
                    <span className="rounded-full bg-[#D96B43] px-2.5 py-1 text-[10px] font-bold text-white">
                      AI Concept Story
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 space-y-3">
                    <p className="font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                      &ldquo;{activeScene.caption}&rdquo;
                    </p>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReelPlaying((p) => !p)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#1C2421] hover:bg-white"
                        >
                          {reelPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              Play Story Reel
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReelScene(0);
                            setReelPlaying(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-black/50 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-black/70"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restart
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {[0, 1, 2].map((idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setReelScene(idx as 0 | 1 | 2)}
                            aria-label={`Scene ${idx + 1}`}
                            className={`h-2 rounded-full transition-all ${
                              reelScene === idx ? 'w-7 bg-[#D96B43]' : 'w-2 bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Story Card & Download */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-[#E3DDD0] bg-gradient-to-b from-white to-[#FAF8F4] p-6 shadow-sm">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43]/10 px-3 py-1 text-xs font-bold text-[#D96B43]">
              <Heart className="h-3.5 w-3.5" />
              <span>Second-Life Story</span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-[#1C2421]">
              {conceptResult?.storyHeadline || selectedIdea.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#394541]">
              {conceptResult?.storyNarrative || selectedIdea.storySeed}
            </p>

            <blockquote className="mt-5 rounded-2xl border-l-4 border-[#1F5E4B] bg-[#E6EFEA]/70 p-4 text-sm font-semibold italic text-[#1C2421]">
              &ldquo;
              {conceptResult?.socialImpactMessage ||
                'Your waste could be someone else’s treasure—give materials a second life and help those in need.'}
              &rdquo;
            </blockquote>

            {/* Download Actions */}
            {(conceptResult?.imageDataUrl || (hasRealVideoFile && videoState.videoUrl)) && (
              <div className="mt-6 space-y-2.5">
                {conceptResult?.imageDataUrl && (
                  <a
                    href={conceptResult.imageDataUrl}
                    download={`reborn-ai-${selectedIdea.id}.jpg`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8D2C5] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C2421] hover:bg-[#EFECE4]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Save Visual</span>
                  </a>
                )}

                {hasRealVideoFile && videoState.videoUrl && (
                  <a
                    href={videoState.videoUrl}
                    download={`reborn-ai-${selectedIdea.id}.mp4`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1F5E4B]/30 bg-[#E6EFEA]/60 px-4 py-2.5 text-xs font-semibold text-[#1F5E4B] hover:bg-[#E6EFEA]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Video (.mp4)</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
