import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Loader2,
  MapPin,
  Scale,
  Sparkles,
  Upload,
  Wand2,
  Zap,
} from 'lucide-react';
import { DEMO_PRESETS } from '../data/demoPresets';
import { useReborn } from '../context/RebornContext';
import type { DemoPreset, QuantityUnit, ScanInput } from '../types/reborn';
import { resizeImageFileToDataUrl } from '../utils/imageHelpers';

const PROGRESS_STAGES = [
  'Uploading & compressing material image…',
  'Analyzing visible texture, condition & likely category…',
  'Crafting practical reuse ideas & safety checks…',
  'Finding potential workshops & community matches…',
];

export function ScannerPage() {
  const navigate = useNavigate();
  const { scanInput, loadInstantDemoPreset, runLiveAnalysis } = useReborn();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>(scanInput?.imageDataUrl || '');
  const [mimeType, setMimeType] = useState<string>(scanInput?.mimeType || 'image/jpeg');
  const [selectedPresetId, setSelectedPresetId] = useState<string | undefined>(scanInput?.presetId);
  const [quantity, setQuantity] = useState<string>(
    scanInput?.quantity ? String(scanInput.quantity) : ''
  );
  const [unit, setUnit] = useState<QuantityUnit>(scanInput?.unit || 'kg');
  const [location, setLocation] = useState<string>(scanInput?.location || '');
  const [notes, setNotes] = useState<string>(scanInput?.notes || '');

  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [missingKeyError, setMissingKeyError] = useState(false);

  async function handleFileSelect(file: File) {
    setErrorMsg(null);
    setMissingKeyError(false);
    try {
      const { dataUrl, mimeType: compressedMime } = await resizeImageFileToDataUrl(file);
      setPreviewUrl(dataUrl);
      setMimeType(compressedMime);
      setSelectedPresetId(undefined);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not read image file');
    }
  }

  function handlePresetClick(preset: DemoPreset) {
    setErrorMsg(null);
    setMissingKeyError(false);
    setPreviewUrl(preset.wasteImageUrl);
    setMimeType('image/jpeg');
    setSelectedPresetId(preset.id);
    setQuantity(String(preset.defaultQuantity));
    setUnit(preset.defaultUnit);
    setLocation(preset.defaultLocation);
    setNotes(`Sample material: ${preset.title}`);
  }

  function handleRunInstantDemo(preset?: DemoPreset) {
    const target =
      preset ||
      DEMO_PRESETS.find((p) => p.id === selectedPresetId) ||
      DEMO_PRESETS[0];
    loadInstantDemoPreset(target);
    navigate('/results');
  }

  async function handleAnalyzeLive(e: React.FormEvent) {
    e.preventDefault();
    if (!previewUrl) {
      setErrorMsg('Please upload a photo or pick one of the 6 demo materials below.');
      return;
    }

    setErrorMsg(null);
    setMissingKeyError(false);
    setIsAnalyzing(true);
    setStageIndex(0);

    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % PROGRESS_STAGES.length);
    }, 1800);

    try {
      const parsedQty = quantity ? Number(quantity) : undefined;
      const input: ScanInput = {
        imageDataUrl: previewUrl,
        mimeType,
        quantity: parsedQty && Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : undefined,
        unit,
        location: location.trim() || undefined,
        notes: notes.trim() || undefined,
        presetId: selectedPresetId,
      };
      await runLiveAnalysis(input);
      navigate('/results');
    } catch (err) {
      const eWithCode = err as Error & { code?: string };
      setErrorMsg(eWithCode.message || 'Analysis failed.');
      if (eWithCode.code === 'MISSING_API_KEY') {
        setMissingKeyError(true);
      }
    } finally {
      window.clearInterval(timer);
      setIsAnalyzing(false);
    }
  }

  const activePreset = DEMO_PRESETS.find((p) => p.id === selectedPresetId);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1F5E4B]">
          Step 1 — AI Waste Scanner
        </p>
        <h1 className="font-display text-3xl font-bold text-[#1C2421]">
          Upload Leftover Material
        </h1>
        <p className="max-w-2xl text-sm text-[#55615D]">
          Upload a clear photo of fabric scraps, wood offcuts, clean plastic, metal, or
          agricultural by-products—or pick any of our 6 sample materials below.
        </p>
      </div>

      <form onSubmit={handleAnalyzeLive} className="grid gap-8 lg:grid-cols-12">
        {/* Left: Upload & Preview */}
        <div className="space-y-5 lg:col-span-7">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className={`relative flex min-h-[300px] flex-col items-center justify-center rounded-3xl border-2 border-dashed p-6 text-center transition ${
              isDragging
                ? 'border-[#1F5E4B] bg-[#1F5E4B]/5'
                : 'border-[#CFC8B8] bg-white hover:border-[#1F5E4B]/50'
            }`}
          >
            {previewUrl ? (
              <div className="w-full space-y-4">
                <div className="relative mx-auto aspect-[16/10] max-h-[320px] w-full overflow-hidden rounded-2xl bg-[#EFECE4]">
                  <img
                    src={previewUrl}
                    alt="Selected waste material preview"
                    className="h-full w-full object-contain"
                  />
                  {activePreset && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#1F5E4B] px-3 py-1 text-xs font-semibold text-white shadow">
                      Demo Sample: {activePreset.title}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#1C2421] hover:bg-[#EFECE4]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Replace Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#1C2421] hover:bg-[#EFECE4]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Take Photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-w-sm space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1F5E4B]/10 text-[#1F5E4B]">
                  <Upload className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-base font-bold text-[#1C2421]">
                    Drop a material photo here
                  </p>
                  <p className="mt-1 text-xs text-[#55615D]">
                    JPG, PNG, or WEBP. Automatically resized for fast AI analysis.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1F5E4B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#174839]"
                  >
                    <Upload className="h-4 w-4" />
                    Choose Image
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#1F5E4B]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#1F5E4B] hover:bg-[#1F5E4B]/5"
                  >
                    <Camera className="h-4 w-4" />
                    Use Camera
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
          </div>

          {/* 6 Sample Material Presets */}
          <div className="rounded-2xl border border-[#E3DDD0] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#D96B43]" />
                <h2 className="text-sm font-bold text-[#1C2421]">
                  Quick Demo Samples (6 Materials)
                </h2>
              </div>
              <span className="text-[11px] text-[#55615D]">Click to load photo</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {DEMO_PRESETS.map((preset) => {
                const selected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`group overflow-hidden rounded-xl border text-left transition ${
                      selected
                        ? 'border-[#1F5E4B] bg-[#E6EFEA]/60 ring-2 ring-[#1F5E4B]/20'
                        : 'border-[#E3DDD0] bg-[#FAF8F4] hover:border-[#1F5E4B]/40'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFECE4]">
                      <img
                        src={preset.wasteImageUrl}
                        alt={preset.title}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2">
                      <p className="truncate text-xs font-bold text-[#1C2421]">{preset.title}</p>
                      <p className="truncate text-[10px] text-[#55615D]">
                        {preset.shortBeforeAfter}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Optional Details + Action */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-[#E3DDD0] bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#1C2421]">Optional Material Details</h2>
            <p className="mt-1 text-xs text-[#55615D]">
              Helps improve reuse sizing, community ideas, and environmental impact estimates.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2F3A36]">
                  <Scale className="h-3.5 w-3.5 text-[#1F5E4B]" />
                  Approximate Quantity
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="e.g. 3"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="col-span-2 rounded-xl border border-[#D8D2C5] bg-[#FAF8F4] px-3 py-2.5 text-sm outline-none focus:border-[#1F5E4B]"
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as QuantityUnit)}
                    className="rounded-xl border border-[#D8D2C5] bg-[#FAF8F4] px-2.5 py-2.5 text-sm outline-none focus:border-[#1F5E4B]"
                  >
                    <option value="kg">kg</option>
                    <option value="pieces">pieces</option>
                    <option value="meters">meters</option>
                    <option value="bundles">bundles</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2F3A36]">
                  <MapPin className="h-3.5 w-3.5 text-[#1F5E4B]" />
                  City / Location (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kuala Lumpur, Malaysia"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-[#D8D2C5] bg-[#FAF8F4] px-3 py-2.5 text-sm outline-none focus:border-[#1F5E4B]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2F3A36]">
                  Extra Notes (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Clean garment factory offcuts, dry, kept indoors..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#D8D2C5] bg-[#FAF8F4] px-3 py-2.5 text-sm outline-none focus:border-[#1F5E4B]"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-[#D96B43]/35 bg-[#D96B43]/10 p-3.5 text-xs text-[#7D341A]">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B43]" />
                  <div className="space-y-2">
                    <p className="font-semibold">{errorMsg}</p>
                    {missingKeyError && (
                      <button
                        type="button"
                        onClick={() => handleRunInstantDemo(activePreset)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F5E4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#174839]"
                      >
                        <Zap className="h-3.5 w-3.5" />
                        Launch Instant Demo Instead
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F5E4B] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#174839] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{PROGRESS_STAGES[stageIndex]}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    <span>Analyse Material with Gemini AI</span>
                  </>
                )}
              </button>

              {activePreset && !isAnalyzing && (
                <button
                  type="button"
                  onClick={() => handleRunInstantDemo(activePreset)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1F5E4B]/30 bg-[#E6EFEA]/60 px-5 py-3 text-xs font-semibold text-[#1F5E4B] transition hover:bg-[#E6EFEA]"
                >
                  <Zap className="h-4 w-4 text-[#D96B43]" />
                  <span>Instant Demo Result (No API Wait)</span>
                </button>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-[#6B7672]">
              AI inspects visual appearance only and cannot verify exact composition, toxicity, or
              structural safety without physical inspection.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
