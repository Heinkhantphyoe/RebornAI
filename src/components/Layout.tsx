import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Camera, Home, Leaf, ShieldCheck, Sparkles, Compass } from 'lucide-react';
import { useReborn } from '../context/RebornContext';
import { TrustSafetyModal } from './TrustSafetyModal';

const STEPS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/scan', label: '1. Scanner', icon: Camera },
  { to: '/results', label: '2. Discovery', icon: Compass },
  { to: '/studio', label: '3. Studio', icon: Sparkles },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [safetyOpen, setSafetyOpen] = useState(false);
  const { analysisResult, selectedIdea } = useReborn();
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#1C2421]">
      <header className="sticky top-0 z-40 border-b border-[#E3DDD0] bg-[#FAF8F4]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F5E4B] text-white shadow-sm transition group-hover:bg-[#174839]">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-[#1C2421]">
                Reborn AI
              </span>
              <p className="text-[11px] text-[#5B6762]">
                Your Waste Could Be Someone Else&apos;s Treasure
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-1 rounded-xl bg-[#EFECE4] p-1" aria-label="Journey steps">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const disabled =
                (step.to === '/results' && !analysisResult && location.pathname !== '/results') ||
                (step.to === '/studio' && !selectedIdea && location.pathname !== '/studio');

              return (
                <NavLink
                  key={step.to}
                  to={step.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                      isActive
                        ? 'bg-[#1F5E4B] text-white shadow-xs'
                        : disabled
                        ? 'text-[#8B9490] hover:text-[#5B6762]'
                        : 'text-[#394541] hover:bg-white/70'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{step.label}</span>
                  <span className="sm:hidden">{step.label.replace(/^\d+\.\s*/, '')}</span>
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setSafetyOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1F5E4B]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#1F5E4B] transition hover:bg-[#1F5E4B]/5"
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden md:inline">Trust & Safety</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-[#E3DDD0] bg-[#EFECE4]/60 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 text-xs text-[#55615D] sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-semibold text-[#1C2421]">
              Reborn AI — Give waste a second life. Give someone a better one.
            </p>
            <p className="mt-0.5">
              AI analyses, second-life concepts, and impact figures are illustrative possibilities—always inspect materials before reuse.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSafetyOpen(true)}
            className="font-semibold text-[#1F5E4B] underline underline-offset-2 hover:text-[#174839]"
          >
            Read Trust & Safety Pledge
          </button>
        </div>
      </footer>

      <TrustSafetyModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />
    </div>
  );
}
