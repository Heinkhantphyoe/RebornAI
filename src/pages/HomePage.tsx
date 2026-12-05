import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DEMO_PRESETS } from '../data/demoPresets';
import { useReborn } from '../context/RebornContext';
import { MATERIAL_CATEGORY_LABELS } from '../types/reborn';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Upload',
    description: 'Snap or upload leftover fabric, wood, plastic, metal, or agricultural by-products.',
    icon: Camera,
  },
  {
    step: '02',
    title: 'Discover',
    description: 'AI identifies likely material traits, flags uncertainties, and suggests practical reuses.',
    icon: Compass,
  },
  {
    step: '03',
    title: 'Transform',
    description: 'Preview the possible finished product and create an uplifting second-life story.',
    icon: Sparkles,
  },
  {
    step: '04',
    title: 'Save',
    description: 'Download and save the transformation concept visual and second-life video.',
    icon: Download,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { loadInstantDemoPreset } = useReborn();
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);
  const activePreset = DEMO_PRESETS[activeShowcaseIdx] || DEMO_PRESETS[0];

  function handleLaunchPreset(presetIndex: number) {
    const preset = DEMO_PRESETS[presetIndex];
    if (!preset) return;
    loadInstantDemoPreset(preset);
    navigate('/results');
  }

  return (
    <div className="space-y-14 pb-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E3DDD0] bg-gradient-to-br from-[#EFECE4] via-[#FAF8F4] to-[#E6EFEA] p-6 sm:p-10 lg:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1F5E4B]/20 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#1F5E4B]">
              <Leaf className="h-3.5 w-3.5" />
              <span>AI Waste Transformation &amp; Social-Impact Discovery</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C2421] sm:text-5xl sm:leading-[1.12]">
                Your Waste Could Be Someone Else&apos;s Treasure.
              </h1>
              <p className="text-lg font-medium text-[#D96B43]">
                Give waste a second life. Give someone a better one.
              </p>
              <p className="max-w-xl text-sm leading-relaxed text-[#46524E] sm:text-base">
                Reusable materials are thrown away every day because it&apos;s hard to see what they
                could become. Upload a photo of leftover material—Reborn AI helps identify what it
                could be, suggests realistic products, and visualizes how reuse could help someone
                in need.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/scan"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1F5E4B] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#174839]"
              >
                <Camera className="h-4 w-4" />
                <span>Discover Your Waste&apos;s Potential</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => handleLaunchPreset(0)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#1F5E4B]/30 bg-white px-5 py-3.5 text-sm font-semibold text-[#1F5E4B] transition hover:bg-[#1F5E4B]/5"
              >
                <Sparkles className="h-4 w-4 text-[#D96B43]" />
                <span>Try Featured Demo (Fabric → Baby Shirt)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-[#55615D]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#1F5E4B]" />
                No login or signup required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#1F5E4B]" />
                Safety-first guidance
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="h-4 w-4 text-[#D96B43]" />
                Built for communities &amp; makers
              </span>
            </div>
          </div>

          {/* Interactive Before & After Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E3DDD0] bg-white p-4 shadow-xl shadow-[#1C2421]/5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#D96B43]/10 px-2.5 py-1 text-[11px] font-semibold text-[#D96B43]">
                  {activePreset.badge}
                </span>
                <span className="text-[11px] font-medium text-[#55615D]">
                  {MATERIAL_CATEGORY_LABELS[activePreset.category]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EFECE4]">
                    <img
                      src={activePreset.wasteImageUrl}
                      alt={`Before: ${activePreset.title}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Before (Waste)
                    </span>
                  </div>
                  <p className="truncate text-xs font-medium text-[#46524E]">{activePreset.title}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EFECE4]">
                    <img
                      src={activePreset.fallbackConceptImageUrl}
                      alt={`After concept: ${activePreset.shortBeforeAfter}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-[#1F5E4B]/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Second Life Concept
                    </span>
                  </div>
                  <p className="truncate text-xs font-semibold text-[#1F5E4B]">
                    {activePreset.shortBeforeAfter.split('→')[1]?.trim()}
                  </p>
                </div>
              </div>

              <p className="mt-3 rounded-xl bg-[#FAF8F4] p-3 text-xs italic leading-relaxed text-[#394541]">
                &ldquo;{activePreset.fallbackStory.socialImpactMessage}&rdquo;
              </p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleLaunchPreset(activeShowcaseIdx)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F5E4B] hover:underline"
                >
                  Explore this example
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Flow */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1F5E4B]">How It Works</p>
          <h2 className="font-display text-2xl font-bold text-[#1C2421] sm:text-3xl">
            Upload → Discover → Transform → Save
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E3DDD0] bg-white p-5 transition hover:border-[#1F5E4B]/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F5E4B]/10 text-[#1F5E4B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-lg font-bold text-[#C7BFAE]">{item.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1C2421]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55615D]">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6 Sample Transformations Gallery */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#D96B43]">
              Real Sample Transformations
            </p>
            <h2 className="font-display text-2xl font-bold text-[#1C2421]">
              Explore 6 Ready-to-Test Waste Scenarios
            </h2>
          </div>
          <Link
            to="/scan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F5E4B] hover:underline"
          >
            Or upload your own photo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_PRESETS.map((preset, idx) => (
            <div
              key={preset.id}
              onMouseEnter={() => setActiveShowcaseIdx(idx)}
              className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 transition ${
                activeShowcaseIdx === idx
                  ? 'border-[#1F5E4B] shadow-md'
                  : 'border-[#E3DDD0] hover:border-[#1F5E4B]/40'
              }`}
            >
              <div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#EFECE4]">
                    <img
                      src={preset.wasteImageUrl}
                      alt={preset.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#EFECE4]">
                    <img
                      src={preset.fallbackConceptImageUrl}
                      alt={preset.shortBeforeAfter}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#1F5E4B]">
                    {MATERIAL_CATEGORY_LABELS[preset.category]}
                  </span>
                  <span className="rounded-full bg-[#EFECE4] px-2 py-0.5 text-[10px] font-semibold text-[#46524E]">
                    {preset.badge}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-[#1C2421]">{preset.shortBeforeAfter}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#55615D]">
                  {preset.fallbackStory.storyNarrative}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleLaunchPreset(idx)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EFECE4] px-3 py-2 text-xs font-semibold text-[#1C2421] transition hover:bg-[#1F5E4B] hover:text-white"
              >
                <span>Open Demo Discovery</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Responsible AI Banner */}
      <section className="rounded-2xl border border-[#1F5E4B]/20 bg-[#E6EFEA]/70 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F5E4B] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1C2421]">
                Designed with Responsible Reuse &amp; Transparency
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#394541]">
                Reborn AI presents possible transformations and imagined second-life stories. It
                never claims exact chemical composition from a photo alone, flags inspection
                requirements before reuse, and clearly labels impact figures as estimates.
              </p>
            </div>
          </div>
          <Link
            to="/scan"
            className="shrink-0 rounded-xl bg-[#1F5E4B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#174839]"
          >
            Start Scanning
          </Link>
        </div>
      </section>
    </div>
  );
}
