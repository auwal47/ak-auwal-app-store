import { useState } from 'react';
import { ArrowRight, Smartphone } from 'lucide-react';

interface HeroSectionProps {
  onExploreApps: () => void;
  onDevelopApp: () => void;
}

export function HeroSection({ onExploreApps, onDevelopApp }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative border-b border-slate-200/80 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Value Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="flex items-center gap-3 text-xs sm:text-sm text-[#1D4ED8] font-semibold tracking-wide">
              <span>AK AUWAL APP STORE</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium">Android Marketplace &amp; Studio</span>
            </div>

            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-slate-900 text-balance">
              Discover Apps. Build Possibilities.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Welcome to AK AUWAL APP STORE—your trusted destination to discover and download practical Android applications, or partner directly with us to turn your business idea into a custom Android app.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onExploreApps}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Apps</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onDevelopApp}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Develop My App</span>
              </button>
            </div>
          </div>

          {/* Right Column: High-Fidelity Visual Anchor */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:min-h-[390px] rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-lg shadow-slate-900/5">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/modern_hero_phones_1796609892175.jpg"
                  alt="Modern Android flagship smartphones showcasing AK AUWAL APP STORE"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-100 to-slate-200 text-center gap-3">
                  <Smartphone className="w-12 h-12 text-[#1D4ED8]" />
                  <p className="font-display text-lg font-semibold text-slate-900">AK AUWAL APP STORE</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
