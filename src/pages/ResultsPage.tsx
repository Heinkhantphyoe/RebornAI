import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Camera,
  Edit3,
  Leaf,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useReborn } from '../context/RebornContext';
import {
  MATERIAL_CATEGORY_LABELS,
  type ConfidenceLevel,
  type MaterialCategory,
  type QuantityUnit,
  type ReuseIdea,
} from '../types/reborn';
import { estimateEnvironmentalImpact } from '../utils/impactEstimator';

const CONFIDENCE_STYLES: Record<ConfidenceLevel, { badge: string; label: string }> = {
  high: { badge: 'bg-[#1F5E4B]/12 text-[#1F5E4B]', label: 'High Visual Confidence' },
  moderate: { badge: 'bg-amber-500/15 text-amber-800', label: 'Moderate Visual Confidence' },
  low: { badge: 'bg-[#D96B43]/15 text-[#9E3D1C]', label: 'Low Confidence — Verify Manually' },
};

export function ResultsPage() {
  const navigate = useNavigate();
  const {
    scanInput,
    analysisResult,
    updateQuantity,
    runLiveAnalysis,
    selectReuseIdea,
  } = useReborn();

  const [isEditingMaterial, setIsEditingMaterial] = useState(false);
  const [materialDraft, setMaterialDraft] = useState(
    analysisResult?.analysis.identifiedMaterial || ''
  );
  const [categoryDraft, setCategoryDraft] = useState<MaterialCategory>(
    analysisResult?.analysis.category || 'other_mixed'
  );
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [reanalyzeError, setReanalyzeError] = useState<string | null>(null);

  if (!analysisResult || !scanInput) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#E3DDD0] bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F5E4B]/10 text-[#1F5E4B]">
          <Camera className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#1C2421]">
          No Material Scanned Yet
        </h1>
        <p className="mt-2 text-sm text-[#55615D]">
          Upload a waste material photo or choose one of our 6 sample materials to discover reuse
          possibilities.
        </p>
        <Link
          to="/scan"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1F5E4B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#174839]"
        >
          Go to AI Scanner
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const { analysis, reuseIdeas, opportunities } = analysisResult;
  const confidenceStyle = CONFIDENCE_STYLES[analysis.confidenceLevel] || CONFIDENCE_STYLES.moderate;
  const impact = estimateEnvironmentalImpact(
    analysis.category,
    scanInput.quantity,
    scanInput.unit || 'kg'
  );

  async function handleSaveCorrection() {
    if (!scanInput || !materialDraft.trim()) return;
    setReanalyzeError(null);
    setIsReanalyzing(true);
    try {
      await runLiveAnalysis(scanInput, {
        materialOverride: materialDraft.trim(),
        categoryOverride: categoryDraft,
      });
      setIsEditingMaterial(false);
    } catch (err) {
      setReanalyzeError(
        err instanceof Error
          ? `${err.message} (Live Gemini re-analysis requires GEMINI_API_KEY configured.)`
          : 'Could not re-analyze with correction'
      );
    } finally {
      setIsReanalyzing(false);
    }
  }

  function handleChooseIdea(idea: ReuseIdea) {
    selectReuseIdea(idea);
    navigate('/studio');
  }

  return (
    <div className="space-y-8">
      {/* Top Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1F5E4B]">
            Step 2 — Discovery Results
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1C2421]">
            Material Analysis &amp; Reuse Possibilities
          </h1>
        </div>
        <Link
          to="/scan"
          className="rounded-xl border border-[#D8D2C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C2421] hover:bg-[#EFECE4]"
        >
          Scan Another
        </Link>
      </div>

      {/* Material Identification Card */}
      <section className="rounded-3xl border border-[#E3DDD0] bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#EFECE4]">
              <img
                src={scanInput.imageDataUrl}
                alt={analysis.identifiedMaterial}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-4 md:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#1F5E4B]/10 px-2.5 py-0.5 text-xs font-semibold text-[#1F5E4B]">
                    {MATERIAL_CATEGORY_LABELS[analysis.category]}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${confidenceStyle.badge}`}>
                    {confidenceStyle.label}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#1C2421]">
                  {analysis.identifiedMaterial}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMaterialDraft(analysis.identifiedMaterial);
                  setCategoryDraft(analysis.category);
                  setIsEditingMaterial((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#1C2421] hover:bg-[#EFECE4]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Correct Material
              </button>
            </div>

            {isEditingMaterial && (
              <div className="rounded-2xl border border-[#1F5E4B]/30 bg-[#FAF8F4] p-4 space-y-3">
                <p className="text-xs font-bold text-[#1C2421]">
                  Correct Identification &amp; Re-discover Reuse Ideas
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={materialDraft}
                    onChange={(e) => setMaterialDraft(e.target.value)}
                    placeholder="Describe the actual material"
                    className="rounded-xl border border-[#D8D2C5] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F5E4B]"
                  />
                  <select
                    value={categoryDraft}
                    onChange={(e) => setCategoryDraft(e.target.value as MaterialCategory)}
                    className="rounded-xl border border-[#D8D2C5] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F5E4B]"
                  >
                    {Object.entries(MATERIAL_CATEGORY_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                {reanalyzeError && (
                  <p className="text-xs font-medium text-[#9E3D1C]">{reanalyzeError}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isReanalyzing}
                    onClick={handleSaveCorrection}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E4B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#174839] disabled:opacity-60"
                  >
                    {isReanalyzing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Re-analyze with Gemini AI
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingMaterial(false)}
                    className="rounded-xl px-3 py-2 text-xs font-semibold text-[#55615D] hover:bg-[#EFECE4]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <p className="text-sm leading-relaxed text-[#394541]">{analysis.conditionSummary}</p>

            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#55615D]">
                Visible Characteristics
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.visibleCharacteristics.map((trait, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-[#EFECE4] px-2.5 py-1 text-xs font-medium text-[#2F3A36]"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reuse Ideas */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1C2421]">
          Practical Reuse Possibilities ({reuseIdeas.length})
        </h2>

        <div className="grid gap-5 lg:grid-cols-3">
          {reuseIdeas.map((idea, index) => (
            <div
              key={idea.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E3DDD0] bg-white p-5 shadow-sm transition hover:border-[#1F5E4B]/50"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-[#1F5E4B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1F5E4B]">
                    Option {index + 1}
                  </span>
                  <span className="rounded-full bg-[#EFECE4] px-2.5 py-0.5 text-[10px] font-semibold text-[#46524E]">
                    {idea.targetBeneficiaryHint}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#1C2421]">{idea.title}</h3>
                  <p className="mt-1 text-xs font-medium text-[#1F5E4B]">{idea.proposedProduct}</p>
                </div>

                <p className="text-xs leading-relaxed text-[#46524E]">{idea.suitabilityReason}</p>
              </div>

              <button
                type="button"
                onClick={() => handleChooseIdea(idea)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F5E4B] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#174839]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Create Second-Life Story</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Grid: Industry/Community Finder + Environmental Impact Estimator */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Industry & Community Opportunities */}
        <section className="rounded-3xl border border-[#E3DDD0] bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F5E4B]/10 text-[#1F5E4B]">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#1C2421]">
              Industry &amp; Community Opportunities
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {opportunities.map((opp, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E3DDD0] bg-[#FAF8F4] p-4"
              >
                <h3 className="text-sm font-bold text-[#1C2421]">{opp.groupType}</h3>
                <p className="mt-1 text-xs text-[#394541]">{opp.potentialRole}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {opp.examples.map((ex, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#1F5E4B] border border-[#1F5E4B]/20"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Environmental Impact Estimator */}
        <section className="rounded-3xl border border-[#E3DDD0] bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F5E4B]/10 text-[#1F5E4B]">
              <Leaf className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#1C2421]">
              Environmental Impact Estimator
            </h2>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[#FAF8F4] p-3.5 border border-[#E3DDD0]">
            <label className="text-xs font-semibold text-[#2F3A36]">Quantity:</label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={scanInput.quantity ?? ''}
              placeholder="e.g. 5"
              onChange={(e) => {
                const val = Number(e.target.value);
                updateQuantity(Number.isFinite(val) && val > 0 ? val : 0, scanInput.unit || 'kg');
              }}
              className="w-24 rounded-lg border border-[#D8D2C5] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[#1F5E4B]"
            />
            <select
              value={scanInput.unit || 'kg'}
              onChange={(e) =>
                updateQuantity(scanInput.quantity || 0, e.target.value as QuantityUnit)
              }
              className="rounded-lg border border-[#D8D2C5] bg-white px-2.5 py-1.5 text-sm outline-none focus:border-[#1F5E4B]"
            >
              <option value="kg">kg</option>
              <option value="pieces">pieces</option>
              <option value="meters">meters</option>
              <option value="bundles">bundles</option>
            </select>
          </div>

          {impact.hasQuantity ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#E6EFEA]/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1F5E4B]">
                  Waste Diverted
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#1C2421]">
                  {impact.estimatedKgMin === impact.estimatedKgMax
                    ? `${impact.estimatedKgMin} kg`
                    : `${impact.estimatedKgMin}–${impact.estimatedKgMax} kg`}
                </p>
              </div>
              <div className="rounded-2xl bg-[#EFECE4] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D96B43]">
                  CO₂e Avoided
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#1C2421]">
                  {impact.estimatedCo2eMinKg}–{impact.estimatedCo2eMaxKg} kg
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl bg-[#FAF8F4] p-4 text-xs text-[#55615D]">
              Enter a quantity above to estimate impact.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
