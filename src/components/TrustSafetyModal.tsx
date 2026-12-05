import { ShieldAlert, X } from 'lucide-react';

interface TrustSafetyModalProps {
  open: boolean;
  onClose: () => void;
}

const PRINCIPLES = [
  'Generated product visuals and second-life stories are clearly labeled as AI-generated imagined concepts.',
  'Imagined social-impact stories do not represent verified donations, real recipients, or confirmed partnerships.',
  'Exact chemical composition, fiber purity, contamination, weight, or safety cannot be confirmed from a photograph alone.',
  'Always sort, wash, inspect, and test materials appropriately before crafting, reusing, or donating.',
  'Avoid unsafe applications—such as unverified food-contact, electrical enclosures, structural loads, or uninspected children’s items.',
  'Suggested industries, workshops, and charities are illustrative opportunities—not confirmed buyers or recipients.',
  'Environmental diversion and CO₂e numbers are estimates based on generic material averages and transparent assumptions.',
];

export function TrustSafetyModal({ open, onClose }: TrustSafetyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trust-safety-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#1F5E4B]/20 bg-[#FAF8F4] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F5E4B]/10 text-[#1F5E4B]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 id="trust-safety-title" className="text-xl font-bold text-[#1C2421]">
                Trust & Safety Principles
              </h2>
              <p className="text-xs text-[#55615D]">
                Responsible reuse guidance built into every Reborn AI step
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#55615D] hover:bg-[#EFECE4] hover:text-[#1C2421]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="mt-5 space-y-2.5 text-sm text-[#2F3A36]">
          {PRINCIPLES.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 rounded-xl bg-[#EFECE4]/70 px-3.5 py-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F5E4B] text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#1F5E4B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#174839]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
